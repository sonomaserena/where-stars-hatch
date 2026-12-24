#!/usr/bin/env node
// Plan kit command line. Run from anywhere; paths are relative to the repository root.
//
//   node concept-planner/plan-kit/kit.mjs family FAMILY [--counts k=n,...] [--hide-pages a,b] [--hide-sections a,b]
//   node concept-planner/plan-kit/kit.mjs guide PLAN_ID          writes PLAN.guide.json (and PLAN.json) from the plan + configs/PLAN.json
//   node concept-planner/plan-kit/kit.mjs check PLAN_ID          the Studio's own checks on the saved plan, brief and guide
//   node concept-planner/plan-kit/kit.mjs register PLAN_ID [ENTRY_ID]   adds the plan to the entry's planPaths in the asset register
//   node concept-planner/plan-kit/kit.mjs finish PLAN_ID [ENTRY_ID]     guide + check + register + Studio library + layout test
//   node concept-planner/plan-kit/kit.mjs config-from-guide PLAN_ID     writes configs/PLAN.json from an existing guide
//
// Exit codes: 0 done, 1 refused or failed a check (reasons on stderr), 2 usage.
import { writeFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import {
  ROOT, PLANS, CONFIGS, readText, readJson, gitCommit, hasCommit, jsonText, buildGuide, buildBrief, configFromGuide, registerPlan,
  sheet, swatchSlotsOf, textSlotsOf, parseArrangement,
} from './lib.mjs';

const [cmd, ...rest] = process.argv.slice(2);
const flags = {}, args = [];
for (let i = 0; i < rest.length; i++) rest[i].startsWith('--') ? (flags[rest[i].slice(2)] = rest[++i]) : args.push(rest[i]);
const fail = (msg, code = 1) => { console.error(msg); process.exit(code); };
const write = (p, s) => writeFileSync(path.join(ROOT, p), s);
const planPath = (id, ext) => `${PLANS}/${id}${ext}`;

async function family(key) {
  if (!key) fail('family needs a family key, e.g. character-turnaround@1', 2);
  if (!key.includes('@')) key += '@1';
  const options = {};
  if (flags.counts) options.counts = Object.fromEntries(flags.counts.split(',').map((kv) => { const [k, v] = kv.split('='); return [k, Number(v)]; }));
  if (flags['hide-pages']) options.hiddenPages = flags['hide-pages'].split(',');
  if (flags['hide-sections']) options.hiddenSections = flags['hide-sections'].split(',');
  const { S, template, layout } = await sheet(key, options);
  const c = S.layoutControls(layout);
  const out = [`${key}: ${template.title ?? ''}`];
  out.push(`Pages: ${layout.pages.map((p) => `${p.id}${p.optional ? ' (optional: can go in layout.hiddenPages)' : ' (always shown)'}`).join('; ')}`);
  out.push(`Optional sections (layout.hiddenSections): ${c.sections.map((s) => `${s.page}.${s.id}`).join(', ') || 'none'}`);
  out.push('Counts (layout.counts): ' + (c.counts.map((x) => `${x.id} ${x.min}-${x.max}, default ${x.default}${c.sections.some((s) => s.id === x.id) ? '' : ', cannot be hidden'}`).join('; ') || 'none'));
  const hidden = new Set(options.hiddenPages ?? []);
  for (const page of layout.pages) {
    if (hidden.has(page.id)) { out.push(`\nPage ${page.id}: hidden`); continue; }
    out.push(`\nPage ${page.id} — ${page.title ?? ''}`);
    for (const s of template.slots.filter((x) => x.page === page.id && !x.contentFrom)) {
      if (s.kind === 'image') out.push(`  picture ${s.id}  [${s.role}${s.required ? ', required' : ''}${s.lettering ? ', may carry lettering' : ''}]  ${s.placeholder ?? ''}`);
      else if (s.kind === 'swatch') out.push(`  swatch  ${s.id}`);
      else if (s.kind === 'text' && /(-text|\.text|header\.title|\.kicker|\.status|\.note)$/.test(s.id) && !/\.(label|sublabel)$/.test(s.id)) out.push(`  text    ${s.id}  "${String(s.default ?? '').slice(0, 60)}"`);
    }
  }
  out.push('\nRoles: art and detail panels are usually generated; diagram panels are usually supplied vector drawings.');
  console.log(out.join('\n'));
}

async function guide(id) {
  if (!id) fail('guide needs a plan id', 2);
  const cfgPath = `${CONFIGS}/${id}.json`;
  if (!existsSync(path.join(ROOT, cfgPath))) fail(`No config at ${cfgPath}. Write one (see configs/README.md) or run config-from-guide for an existing guide.`);
  const config = readJson(cfgPath);
  if (config.plan !== id) fail(`${cfgPath} is for ${config.plan}, not ${id}`);
  const md = readText(planPath(id, '.md'));
  const { template } = await sheet(config.family, pickLayout(config.layout));
  const { guide: g, errors } = buildGuide(md, config, { swatchSlots: swatchSlotsOf(template), textSlots: textSlotsOf(template) });
  if (errors.length) fail(errors.map((e) => `guide: ${e}`).join('\n'));
  write(planPath(id, '.guide.json'), jsonText(g));
  console.log(`wrote ${planPath(id, '.guide.json')}: ${Object.keys(g.panels).length} panels, planSha256 ${g.planSha256.slice(0, 12)}…`);
  if (config.brief) {
    let commit;
    try { commit = gitCommit(config.brief.sourceCommit ?? 'HEAD'); } catch (e) { fail(`brief: ${e.message}`); }
    const b = buildBrief(config, commit);
    delete b.sourceCommit;
    write(planPath(id, '.json'), jsonText(b));
    console.log(`wrote ${planPath(id, '.json')}: ${b.references.length} pinned references`);
  }
}
const pickLayout = (l = {}) => Object.fromEntries(['counts', 'hiddenSections', 'hiddenPages', 'rowWeights'].filter((k) => l[k] !== undefined).map((k) => [k, l[k]]));

async function check(id) {
  if (!id) fail('check needs a plan id', 2);
  const problems = [];
  const md = readText(planPath(id, '.md'));
  const g = readJson(planPath(id, '.guide.json'));
  const { S, template, layout } = await sheet(g.family, pickLayout(g.layout));
  const { errors: parseErrors } = S.parsePanelGuide(readText(planPath(id, '.guide.json')));
  problems.push(...parseErrors.map((e) => `parse: ${e}`));
  if (existsSync(path.join(ROOT, planPath(id, '.json')))) {
    const { compile } = await import(path.join(ROOT, 'concept-art/engine/brief.mjs'));
    try { compile(readJson(planPath(id, '.json'))); } catch (e) { problems.push(`brief: ${e.message}`); }
    for (const r of readJson(planPath(id, '.json')).references ?? []) {
      if (!hasCommit(r.commit)) { console.log(`warning: brief reference commit ${r.commit.slice(0, 7)} is not in this clone (shallow?), so ${r.path} was not checked`); continue; }
      try { execFileSync('git', ['cat-file', '-e', `${r.commit}:${r.path}`], { cwd: ROOT, stdio: 'ignore' }); } catch { problems.push(`brief: ${r.path} does not exist at ${r.commit.slice(0, 7)}`); }
    }
  } else console.log('brief: none (fine for a plan whose sources are attachments, as the engine README allows)');
  problems.push(...parseArrangement(md).errors.map((e) => `plan: ${e}`));
  const library = S.buildLibrary();
  const plan = library.plans.find((p) => p.id === id);
  if (!plan) problems.push(`library: ${id} is not indexed; is the file name CODE-purpose-rNN.md?`);
  else {
    if (!/^approved/.test(plan.status ?? '')) problems.push(`plan status is "${plan.status}", not approved; check the Status line`);
    if (plan.sha256?.markdown && plan.sha256.markdown !== g.planSha256) problems.push('guide planSha256 does not match the plan; run `kit.mjs guide` again after every Markdown edit');
  }
  const famKey = `${template.id}@${template.revision}`;
  const r = S.validatePanelGuide(g, { template, layout, plan, family: famKey, artwork: library.artwork, planText: md });
  problems.push(...r.errors.map((e) => `guide: ${e}`));
  for (const w of r.warnings) console.log(`warning: ${w}`);
  let state = '(not reached)';
  if (plan && !r.errors.length) {
    const project = S.applyPanelGuide(S.newProject({ id: template.id, revision: template.revision, options: S.guideLayout(g) }, { id: 'kit-check' }), template, g, { plan, register: library.register, at: '2026-01-01T00:00:00Z' });
    const st = S.guideStatus(template, project, { plan });
    state = st.state;
    if (st.state !== 'generation-ready') problems.push(`status ${st.state}: ${st.why.join(' ')}`);
    const gp = S.generationPlan(template, project);
    console.log(`generation plan: ${gp.items?.length ?? gp.length} items`);
  }
  console.log(`${id}: plan ${plan?.status ?? 'missing'}, guide ${r.errors.length} errors / ${r.warnings.length} warnings, ${state}`);
  if (problems.length) fail(problems.join('\n'));
}

function register(id, entry) {
  if (!id) fail('register needs a plan id', 2);
  entry ??= id.replace(/-r\d+$/, '');
  // The register points at the plan's Markdown only; the Studio finds the brief and guide beside it.
  const paths = [planPath(id, '.md')];
  if (!existsSync(path.join(ROOT, paths[0]))) fail(`register: ${paths[0]} does not exist`);
  const file = 'design/asset-register.json';
  const before = readText(file);
  let after;
  try { after = registerPlan(before, entry, paths); } catch (e) { fail(`register: ${e.message}`); }
  if (after === before) return console.log(`${entry} already lists ${id}`);
  write(file, after);
  console.log(`${entry}: planPaths now include ${paths.map((p) => path.basename(p)).join(', ')}`);
}

// The whole finishing routine short of the commit: guide, check, register, Studio library, layout test.
async function finish(id, entry) {
  if (!id) fail('finish needs a plan id', 2);
  await guide(id);
  await check(id);
  register(id, entry);
  const run = (cmd, a) => execFileSync(cmd, a, { cwd: ROOT, stdio: 'inherit', env: { ...process.env, NODE_NO_WARNINGS: '1' } });
  try {
    run('node', ['concept-art/studio/tools/build-library.mjs']);
    run('node', ['--test', 'concept-art/studio/test/layout.test.mjs', 'concept-art/studio/test/approvals.test.mjs']);
  } catch { fail('finish: the Studio library build or layout test failed; see above. New artwork also needs python3 concept-art/studio/tools/build-thumbs.py.'); }
  console.log(`${id}: finished. Commit the plan, brief, guide, config, register and library index together, push, and verify with git ls-remote.`);
}

function fromGuide(id) {
  const g = readJson(planPath(id, '.guide.json'));
  const briefFile = planPath(id, '.json');
  const brief = existsSync(path.join(ROOT, briefFile)) ? readJson(briefFile) : null;
  const cfg = configFromGuide(g, brief, readText(planPath(id, '.md')));
  const out = `${CONFIGS}/${id}.json`;
  if (existsSync(path.join(ROOT, out)) && !flags.force) fail(`${out} exists; pass --force 1 to replace it`);
  write(out, jsonText(cfg));
  console.log(`wrote ${out}`);
}

const commands = { family, guide, check, register, finish, 'config-from-guide': fromGuide };
if (!commands[cmd]) fail(readText('concept-planner/plan-kit/kit.mjs').split('\n').slice(1, 11).map((l) => l.replace(/^\/\/ ?/, '')).join('\n'), 2);
await commands[cmd](...args);
