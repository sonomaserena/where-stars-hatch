#!/usr/bin/env node
// Studio agent: compose Concept Art Studio sheets from a job file and a batch of supplied artwork, check them in
// the Studio itself, and deliver one editable project file. One engine for Codex and Claude Code.
// Contract and job format: studio-agent/README.md. Exit codes: 0 done, 1 refused (nothing written), 2 failure.
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { basename, dirname, isAbsolute, join, relative, resolve } from 'node:path';
import { serializeProject, parseProject } from '../concept-art/studio/src/model.js';
import { loadLibrary, libraryFreshness, resolveSubject, REPO, TOOL_VERSION, readJson, refOf, template as loadTemplate } from './lib/studio.mjs';
import { describe, startingSheet } from './lib/context.mjs';
import { scaffoldJob, validateJob, validateAgainstTemplate } from './lib/job.mjs';
import { composeJob, openIntake, Refusal, staticChecks, stampOf } from './lib/compose.mjs';
import { playwright, analyzeIntake, inspectProject, deviceOpenCheck } from './lib/inspect.mjs';
import { verdict, reportMarkdown } from './lib/report.mjs';
import { workspaceConfig, workspaceStatus, publishProject, pullProject } from './lib/workspace.mjs';

const USAGE = `studio-agent ${TOOL_VERSION}: compose Concept Art Studio sheets from supplied artwork

  node studio-agent/cli.mjs context  <plan | assignment | code> [--layout JSON] [--out FILE]
  node studio-agent/cli.mjs scaffold <plan | assignment | code> [--intake PATH] [--out JOB.json]
  node studio-agent/cli.mjs intake   <folder | file.zip> [--out DIR] [--no-browser]
  node studio-agent/cli.mjs validate <JOB.json> [--intake PATH]
  node studio-agent/cli.mjs compose  <JOB.json> [--intake PATH] [--out DIR] [--actor NAME]
  node studio-agent/cli.mjs inspect  <PROJECT.json> [--out DIR] [--exports] [--package] [--devices]
  node studio-agent/cli.mjs run      <JOB.json> [--intake PATH] [--out DIR] [--actor NAME] [--exports] [--package] [--devices] [--no-browser] [--publish]

Shared workspace (needs --workspace URL or STUDIO_WORKSPACE_URL, and an Access service token):
  node studio-agent/cli.mjs publish  <PROJECT.json> [--note TEXT] [--base ID@REV]
  node studio-agent/cli.mjs pull     <PROJECT ID> [--rev N] [--out FILE]
  node studio-agent/cli.mjs status

run = intake analysis + compose + inspect: the normal path; --publish also delivers the draft into Projects.
Exit 0 done, 1 refused (nothing written or sent), 2 failure.`;

function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const k = a.slice(2);
      if (['no-browser', 'exports', 'package', 'devices', 'json', 'help', 'publish'].includes(k)) out[k] = true;
      else out[k] = argv[++i];
    } else out._.push(a);
  }
  return out;
}

const write = (path, data) => { mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, data); };
const rel = (p) => relative(process.cwd(), p) || '.';
const say = (s) => process.stderr.write(s + '\n');

function requireFreshLibrary() {
  const f = libraryFreshness();
  if (!f.current) throw new Refusal([`The Studio library index is not current with the canonical plans and register: ${f.message}`,
    'Run `node concept-art/studio/tools/build-library.mjs` in this checkout first. It rewrites files under concept-art/, and a push of those to main deploys the Studio: do not commit them without deployment authorization.']);
  return f;
}

function subjectFor(lib, name) {
  if (!name) throw new Refusal(['Name a plan id, a register assignment or an asset code.']);
  const isPlan = lib.plans.some((p) => p.id === name);
  const isAssignment = lib.register.assignments.some((a) => a.id === name);
  const s = resolveSubject(lib, isPlan ? { plan: name } : isAssignment ? { assignment: name } : { code: name });
  if (s.error) throw new Refusal([s.error]);
  if (!s.family) throw new Refusal([`No Studio template family serves ${name}.`]);
  return s;
}

async function intakeStep(location, outDir, { browser = true } = {}) {
  const intake = openIntake(location);
  const summary = { location: rel(location), kind: intake.kind, accepted: intake.inv.items.length, refused: intake.inv.refused, totalBytes: intake.inv.totalBytes,
    files: intake.inv.items.map(({ file, bytes, sha256, mime, width, height, duplicateOf }) => ({ file, bytes, sha256, mime, width, height, ...(duplicateOf ? { duplicateOf } : {}) })) };
  let analysis = null;
  if (browser && playwright() && intake.inv.items.length) {
    analysis = await analyzeIntake(intake.inv.items, (it) => intake.byName.get(it.file), { outDir: outDir ? join(outDir, 'intake') : null });
    summary.contactSheets = analysis.contactSheets.map((s) => ({ ...s, file: `intake/${s.file}` }));
    summary.numbering = analysis.numbering;
    for (const f of summary.files) { const a = analysis.analysis[f.sha256]; if (a) Object.assign(f, { decoded: a.decoded, contentBox: a.contentBox ?? null, touchesEdge: a.touchesEdge ?? null, background: a.background ?? null, ...(a.error ? { decodeError: a.error } : {}) }); }
  } else summary.browser = browser ? 'Playwright not available: no decode check, content boxes or contact sheet' : 'skipped (--no-browser)';
  if (outDir) write(join(outDir, 'intake', 'intake.json'), JSON.stringify(summary, null, 2) + '\n');
  return { intake, summary, analysis };
}

async function inspectStep(bytes, project, outDir, opts) {
  const inspection = await inspectProject(bytes, project, { outDir, exports: opts.exports, packageZip: opts.package });
  if (opts.devices) inspection.devices = await deviceOpenCheck(bytes, project);
  return inspection;
}

// Send one composed draft to the shared workspace. Nothing in it is approved or locked by sending it.
async function deliver(project, cfg, args) {
  const r = await publishProject(project, cfg, { note: args.note ?? '', base: args.base ?? null, say });
  say(`Delivered ${project.id} to the shared workspace as revision ${r.revision.n}${r.revision.base ? ` (continuing ${r.revision.base.id} revision ${r.revision.base.rev})` : ''}. It is in the Studio under Projects → Shared workspace, marked From ${r.project.createdBy}.`);
  return 0;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const [cmd, target] = args._;
  if (!cmd || args.help) { console.log(USAGE); return 0; }
  const actor = args.actor ?? process.env.STUDIO_AGENT_ACTOR ?? 'agent';

  if (cmd === 'context') {
    requireFreshLibrary();
    const lib = loadLibrary();
    const s = subjectFor(lib, target);
    const out = await describe(lib, s, args.layout ? JSON.parse(args.layout) : {});
    const text = JSON.stringify(out, null, 2) + '\n';
    if (args.out) { write(resolve(args.out), text); say(`Wrote ${rel(resolve(args.out))}`); } else process.stdout.write(text);
    return 0;
  }

  if (cmd === 'scaffold') {
    requireFreshLibrary();
    const lib = loadLibrary();
    const s = subjectFor(lib, target);
    if (s.hold) throw new Refusal([`${s.assignment} is on hold (${s.hold.title}).`]);
    const { template, project, guide } = await startingSheet(lib, s);
    let intake = null;
    if (args.intake) {
      const i = openIntake(resolve(args.intake));
      const where = args.out ? relative(dirname(resolve(args.out)), resolve(args.intake)) : args.intake;
      intake = { location: where.split('\\').join('/'), items: i.inv.items };
    }
    const { job, ambiguous } = scaffoldJob({ subject: s, template, project, intake, guide });
    const text = JSON.stringify(job, null, 2) + '\n';
    if (args.out) { write(resolve(args.out), text); say(`Wrote ${rel(resolve(args.out))}: ${Object.keys(job.panels).length} panels, ${job.artwork.length} artwork files, ${Object.values(job.panels).filter((p) => p.art).length} mapped by file name.`); }
    else process.stdout.write(text);
    if (ambiguous.length) say(`Not mapped (ambiguous names): ${ambiguous.map((a) => `${a.file} → ${a.panels.join(' | ')}`).join('; ')}`);
    return 0;
  }

  if (cmd === 'intake') {
    if (!target) throw new Refusal(['Name a folder or ZIP of artwork.']);
    const out = resolve(args.out ?? join(REPO, 'studio-agent/out/intake'));
    const { summary } = await intakeStep(resolve(target), out, { browser: !args['no-browser'] });
    say(`${summary.accepted} picture${summary.accepted === 1 ? '' : 's'} accepted, ${summary.refused.length} refused. ${rel(join(out, 'intake', 'intake.json'))}${summary.contactSheets?.length ? `; contact sheets in ${rel(join(out, 'intake'))}` : ''}`);
    for (const r of summary.refused) say(`  refused ${r.file}: ${r.reason}`);
    return 0;
  }

  if (cmd === 'status') {
    const st = await workspaceStatus(workspaceConfig(args));
    if (!st.available) throw new Refusal(['The shared workspace is not switched on for this Studio yet.']);
    say(`Signed in as ${st.role === 'agent' ? `agent "${st.actor}"` : st.role}. ${st.projects} shared project${st.projects === 1 ? '' : 's'}, ${(st.usedBytes / 1e6).toFixed(0)} of ${(st.limitBytes / 1e6).toFixed(0)} MB used.`);
    return 0;
  }

  if (cmd === 'publish') {
    if (!target) throw new Refusal(['Name a project file.']);
    const cfg = workspaceConfig(args);
    const project = parseProject(readFileSync(resolve(target), 'utf8'));
    return deliver(project, cfg, args);
  }

  if (cmd === 'pull') {
    if (!target) throw new Refusal(['Name a shared project id.']);
    const cfg = workspaceConfig(args);
    const { project, revision } = await pullProject(target, cfg, { rev: args.rev ? Number(args.rev) : null });
    const file = resolve(args.out ?? join(REPO, 'studio-agent/out', `${project.id}@r${revision.n}.wsh-studio.json`));
    write(file, serializeProject(project));
    say(`Wrote ${rel(file)}: ${project.id} revision ${revision.n} (${revision.by}, ${revision.at}). To continue it, use it as a job's base and publish with --base ${project.id}@${revision.n}.`);
    return 0;
  }

  if (cmd === 'validate' || cmd === 'compose' || cmd === 'run') {
    if (!target) throw new Refusal(['Name a job file.']);
    const cfg = args.publish ? workspaceConfig(args) : null; // checked before any work, so a bad address refuses at once
    const jobPath = resolve(target);
    let job;
    try { job = readJson(jobPath); } catch (e) { throw new Refusal([`${rel(jobPath)} is not readable JSON: ${e.message}`]); }
    const errors = validateJob(job);
    if (errors.length) throw new Refusal(errors);
    requireFreshLibrary();
    const lib = loadLibrary();
    const jobDir = dirname(jobPath);
    const intakePath = args.intake ? resolve(args.intake) : null;

    if (cmd === 'validate') {
      const s = resolveSubject(lib, { plan: job.plan, assignment: job.assignment });
      if (s.error) throw new Refusal([s.error]);
      const family = job.family ?? s.family;
      const { template, layout } = await loadTemplate({ ...refOf(family), options: job.layout ?? {} }, job.layout ?? {});
      const t = validateAgainstTemplate(job, template, layout);
      if (t.length) throw new Refusal(t);
      say(`${rel(jobPath)} is valid for ${family}${s.hold ? ` (but ${s.assignment} is on hold)` : ''}.`);
      return 0;
    }

    // The output folder: one per project, under studio-agent/out unless named.
    const browser = !args['no-browser'] && cmd === 'run' && !!playwright();
    const now = new Date().toISOString();
    const subj = resolveSubject(lib, { plan: job.plan, assignment: job.assignment });
    const projectId = job.projectId ?? (job.base || subj.error ? undefined : `${subj.assignment ?? subj.plan?.code}-agent-${stampOf(now)}`);
    const outDir = args.out ? resolve(args.out) : join(REPO, 'studio-agent/out', projectId ?? `${basename(jobPath, '.json')}-${stampOf(now)}`);
    let analysis = {}, intakeSummary = null, intakeAnalysis = null;
    const where = intakePath ?? (job.intake ? (isAbsolute(job.intake) ? job.intake : resolve(jobDir, job.intake)) : null);
    if (cmd === 'run' && where && (job.artwork ?? []).length) {
      if (!existsSync(where)) throw new Refusal([`The intake ${rel(where)} does not exist.`]);
      const r = await intakeStep(where, outDir, { browser });
      intakeSummary = r.summary; intakeAnalysis = r.analysis;
      analysis = r.analysis?.analysis ?? {};
      const undecodable = Object.values(analysis).filter((a) => !a.decoded).length;
      if (undecodable) say(`${undecodable} supplied picture${undecodable > 1 ? 's' : ''} could not be decoded; see intake/intake.json.`);
    }
    const result = await composeJob(job, { lib, jobDir, intake: intakePath, analysis, actor, now });
    const { project, template, subject, findings } = result;
    const projectFile = join(outDir, `${project.id}.wsh-studio.json`);
    const bytes = Buffer.from(serializeProject(project));
    write(projectFile, bytes);

    let inspection = null;
    if (cmd === 'run' && browser) {
      inspection = await inspectStep(bytes, project, outDir, args);
    }
    const v = verdict(findings, inspection);
    const files = { project: rel(projectFile), projectBytes: bytes.length };
    const record = { format: 'wsh-studio-agent-findings', tool: TOOL_VERSION, project: project.id, file: files.project, bytes: bytes.length, verdict: v,
      plan: subject.plan?.id ?? null, assignment: subject.assignment, family: `${template.id}@${template.revision}`,
      missing: findings.missing, warnings: findings.warnings, notes: findings.notes, coverage: findings.coverage, panels: findings.panels,
      readiness: inspection?.readiness ?? findings.readiness, inspection: inspection ? { pages: inspection.pages, sourceStatus: inspection.sourceStatus, errors: inspection.errors,
        roundTrip: inspection.roundTrip, devices: inspection.devices ?? null, files: inspection.files, browserErrors: inspection.browserErrors, device: inspection.device } : null,
      intake: intakeSummary };
    write(join(outDir, 'findings.json'), JSON.stringify(record, null, 2) + '\n');
    write(join(outDir, 'report.md'), reportMarkdown({ project, template, subject, findings, inspection, verdict: v, files, intakeAnalysis }) + '\n');
    say(`${v.composition === 'complete' ? 'Complete' : v.composition === 'incomplete' ? `Incomplete (${v.missingRequired} required panel${v.missingRequired > 1 ? 's' : ''} without art)` : 'Needs attention'}; browser check ${v.visual}${v.issues.length ? ': ' + v.issues.join('; ') : ''}.`);
    say(`Deliverable: ${files.project} (${(bytes.length / 1048576).toFixed(1)} MB). Report: ${rel(join(outDir, 'report.md'))}`);
    if (cfg) return deliver(project, cfg, { ...args, note: args.note ?? `${v.composition}; browser check ${v.visual}` });
    return 0;
  }

  if (cmd === 'inspect') {
    if (!target) throw new Refusal(['Name a project file.']);
    if (!playwright()) throw new Refusal(['Playwright is not available, so inspection cannot run here. See studio-agent/README.md, Environment.']);
    const path = resolve(target);
    const bytes = readFileSync(path);
    const project = parseProject(bytes.toString('utf8'));
    const outDir = resolve(args.out ?? join(dirname(path), 'inspect'));
    const inspection = await inspectStep(bytes, project, outDir, args);
    const lib = loadLibrary();
    const { template } = await loadTemplate(project.template, project.template.options ?? {});
    const subject = resolveSubject(lib, { plan: project.production?.plan?.id ?? null, assignment: project.production?.identity?.assignment ?? null });
    const findings = { warnings: [], notes: [] };
    staticChecks({ template, project, subject: subject.error ? {} : subject, lib, findings, expectations: project.agent?.expectations ?? {} });
    const v = verdict(findings, inspection);
    const files = { project: rel(path), projectBytes: bytes.length };
    write(join(outDir, 'findings.json'), JSON.stringify({ format: 'wsh-studio-agent-findings', tool: TOOL_VERSION, project: project.id, verdict: v, missing: findings.missing, warnings: findings.warnings, inspection }, null, 2) + '\n');
    if (project.agent) write(join(outDir, 'report.md'), reportMarkdown({ project, template, subject: subject.error ? {} : subject, findings, inspection, verdict: v, files }) + '\n');
    say(`Browser check ${v.visual}${v.issues.length ? ': ' + v.issues.join('; ') : ''}. Findings: ${rel(join(outDir, 'findings.json'))}`);
    return 0;
  }

  throw new Refusal([`Unknown command ${cmd}.`, USAGE]);
}

main().then((code) => process.exit(code ?? 0)).catch((e) => {
  if (e instanceof Refusal) { say('Refused; nothing was written.'); for (const r of e.reasons) say('  - ' + r); process.exit(1); }
  say('Failed: ' + (e.stack ?? e.message));
  process.exit(2);
});
