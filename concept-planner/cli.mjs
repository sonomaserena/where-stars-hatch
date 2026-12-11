#!/usr/bin/env node
// Batch Concept Planner: reconcile the register, select a batch, prepare its context and portable request, import
// portable results, validate deliverables, refresh stale inputs, resume, and write the review packet.
// Deterministic preparation and checking only; an authorized agent writes the plans. See concept-planner/README.md.
// Exit codes: 0 done, 1 refused (reasons on stderr, nothing written), 2 tool or environment failure.
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadEvidence, git, REPO } from './lib/evidence.mjs';
import { reconcile, recommend, DISPOSITIONS, ORDER } from './lib/reconcile.mjs';
import { assignmentContext, sharedContext } from './lib/context.mjs';
import { listBatches, loadBatch, saveBatch, checkSelection, createBatch, validateBatch, refreshBatch, transition, Refusal, MAX_BATCH } from './lib/batch.mjs';
import { importResults, adoptResults, RESULTS_MAX } from './lib/results.mjs';
import { snapshot, OVERVIEW_PATH, CONTEXT_PATH } from './lib/snapshot.mjs';
import { renderRequest, renderPacket, renderReconciliation } from './lib/render.mjs';

const USAGE = `Usage: node concept-planner/cli.mjs <command> [options]

  reconcile [--json] [--report FILE] [--list DISPOSITION|eligible]
      Derive every sheet assignment's disposition, blockers and next action from current evidence.
  recommend [--size N] [--diverse] [--exclude ID,ID]
      Rank eligible assignments by backlog priority; --diverse takes one per category.
  prepare ID [ID ...] [--actor NAME] [--purpose TEXT] [--predecessor BATCH]
      Freeze the inputs, write runs/<batch>/batch.json, context.json and request.md. Refuses ineligible,
      duplicate or already-held assignments and never overwrites an existing plan file.
  import BATCH RESULTS.json [--dry-run]
      Check portable results as data and write only the batch's own deliverables that pass every check.
  import --adopt RESULTS.json [--dry-run]
      Results for a request made in the Studio (SR-…): create the batch, if nothing those assignments depend on
      changed since the request's commit, then import exactly as above.
  validate BATCH [--remote [REF]] [--fetch]
      Check the deliverables on disk; detect stale inputs and concurrent writers; mark saved (in HEAD) and
      on-main (byte for byte on REF, default origin/main). --fetch fetches origin main first.
  refresh BATCH        Re-freeze the inputs of stale assignments after the changed sources were re-read.
  resume [BATCH]       What is done, what remains and the next command (all open batches without BATCH).
  packet BATCH         Write runs/<batch>/review-packet.md for the founder's consolidated decision.
  note BATCH ID --text TEXT [--by NAME]
      Record a review note on an assignment (for example a reference inspection); the review packet prints it.
  withdraw BATCH ID --reason TEXT
      Release an assignment from a batch (founder exclusion or an abandoned draft). Files stay where they are.
  snapshot [--check]
      Write the Studio's planner snapshot (concept-art/studio/library/planner.json and planner-context.json);
      --check writes nothing and fails if either is out of date.`;

function parse(argv) {
  const pos = [], opt = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const k = a.slice(2), v = argv[i + 1];
      if (['json', 'diverse', 'dry-run', 'fetch', 'check'].includes(k)) opt[k] = true;
      else if (k === 'remote') { if (v && !v.startsWith('--') && !/^PB-/.test(v)) { opt.remote = v; i++; } else opt.remote = 'origin/main'; }
      else { opt[k] = v; i++; }
    } else pos.push(a);
  }
  return { cmd: pos.shift(), pos, opt };
}

const now = () => new Date().toISOString();
const say = (s = '') => process.stdout.write(s + '\n');

async function main() {
  const { cmd, pos, opt } = parse(process.argv.slice(2));
  if (!cmd || cmd === 'help' || opt.help) { say(USAGE); return 0; }
  if (!['reconcile', 'recommend', 'prepare', 'import', 'validate', 'refresh', 'resume', 'packet', 'withdraw', 'note', 'snapshot'].includes(cmd)) { process.stderr.write(`Unknown command ${cmd}.\n${USAGE}\n`); return 1; }

  if (cmd === 'resume' && !pos[0]) {
    const open = listBatches().filter((b) => b.assignments.some((a) => !['approved', 'blocked', 'withdrawn'].includes(a.state)));
    if (!open.length) { say('No open batches.'); return 0; }
    for (const b of open) say(`${b.id} (${b.created.slice(0, 10)}): ${b.assignments.map((a) => `${a.id} ${a.state}`).join(', ')}`);
    return 0;
  }
  if (cmd === 'withdraw') {
    const b = loadBatch(pos[0]); const a = b.assignments.find((x) => x.id === pos[1]);
    if (!a) throw new Refusal([`${pos[1]} is not in ${b.id}.`]);
    if (!opt.reason) throw new Refusal(['Say why with --reason.']);
    transition(a, 'withdrawn', opt.reason, now()); a.next = 'Withdrawn; select it again in a new batch when wanted.';
    saveBatch(b); say(`${a.id} withdrawn from ${b.id}.`); return 0;
  }
  if (cmd === 'note') {
    const b = loadBatch(pos[0]); const a = b.assignments.find((x) => x.id === pos[1]);
    if (!a) throw new Refusal([`${pos[1]} is not in ${b.id}.`]);
    if (!opt.text || opt.text === true) throw new Refusal(['Give the note with --text.']);
    (a.reviewNotes ??= []).push({ at: now(), by: opt.by ?? process.env.PLANNER_ACTOR ?? 'unnamed agent', text: String(opt.text) });
    saveBatch(b); say(`Noted on ${a.id} in ${b.id}.`); return 0;
  }
  if (cmd === 'packet') {
    const b = loadBatch(pos[0]);
    saveBatch(b, { 'review-packet.md': renderPacket(b) });
    say(`wrote concept-planner/runs/${b.id}/review-packet.md`);
    return 0;
  }

  if (cmd === 'validate' && opt.fetch && git('fetch', 'origin', 'main') === null) { process.stderr.write('git fetch origin main failed; validating against the last fetched origin/main.\n'); }
  const ev = await loadEvidence();
  const rec = reconcile(ev);

  if (cmd === 'reconcile') {
    if (opt.report) { writeFileSync(resolve(opt.report), renderReconciliation(rec, { limit: 40 })); say(`wrote ${opt.report}`); }
    if (opt.json) { say(JSON.stringify(opt.list ? rec.rows.filter((r) => (opt.list === 'eligible' ? r.eligible : r.disposition === opt.list)) : rec, null, 1)); return 0; }
    if (opt.list) {
      if (opt.list !== 'eligible' && !DISPOSITIONS[opt.list]) throw new Refusal([`--list takes eligible or one of ${ORDER.join(', ')}.`]);
      for (const r of rec.rows.filter((x) => (opt.list === 'eligible' ? x.eligible : x.disposition === opt.list))) say(`${r.id}\t${r.disposition}\t${r.next.text}`);
      return 0;
    }
    const s = rec.summary;
    say(`Evidence at ${s.commit}: ${s.register.identities} identities, ${s.register.collections} collections, ${s.register.assignments} sheet assignments (${s.register.requirement.required} required).`);
    say(`Plans ${s.plans.saved} (${s.plans.approved} approved), guides ${s.plans.validGuides}. Required without a plan, excluding preserved scope: ${s.requiredWithoutPlan}.`);
    for (const [d, n] of Object.entries(s.dispositions)) say(`  ${DISPOSITIONS[d].label.padEnd(32)} ${String(n).padStart(4)}`);
    say(`Eligible now: ${s.eligible.total} (${s.eligible.newPlan} new plans, ${s.eligible.addGuide} guides). Blockers: ${Object.entries(s.blockers).map(([k, n]) => `${k} ${n}`).join(', ') || 'none'}.`);
    for (const a of s.sources.active) if (!a.verified) say(`  Active-work entry ${a.id} no longer matches ${a.source}: kept in force; verify it.`);
    return 0;
  }

  if (cmd === 'recommend') {
    const r = recommend(rec.rows, { size: Math.min(Number(opt.size ?? 5), MAX_BATCH), diverse: !!opt.diverse, exclude: String(opt.exclude ?? '').split(',').filter(Boolean) });
    if (opt.json) { say(JSON.stringify({ picks: r.picks.map((x) => x.id), alternatives: r.alternatives.map((x) => x.id), eligible: r.eligible })); return 0; }
    say(`${r.eligible} eligible. Recommended batch:`);
    for (const x of r.picks) say(`  ${x.id.padEnd(34)} batch ${String(x.priority.batch ?? '—').padStart(2)}  ${x.category.padEnd(12)} ${x.approach.padEnd(6)} → ${x.target}`);
    if (r.alternatives.length) say(`Next: ${r.alternatives.map((x) => x.id).join(', ')}`);
    say(`Prepare with: node concept-planner/cli.mjs prepare ${r.picks.map((x) => x.id).join(' ')}`);
    return 0;
  }

  if (cmd === 'prepare') {
    const batches = listBatches();
    checkSelection(rec.rows, pos, batches);
    const dirty = git('status', '--porcelain', '--', 'design/asset-register.json', 'concept-art/engine', 'concept-art/studio/src', 'concept-art/studio/templates');
    if (dirty) throw new Refusal([`Canonical sources have uncommitted changes; a batch freezes a commit:\n${dirty}`]);
    const b = createBatch({ rows: rec.rows, ids: pos, ev, actor: opt.actor ?? process.env.PLANNER_ACTOR ?? 'unnamed agent', now: now(), predecessor: opt.predecessor ?? null, purpose: opt.purpose ?? '' });
    const byId = new Map(rec.rows.map((r) => [r.id, r]));
    const contexts = [];
    for (const a of b.assignments) contexts.push(await assignmentContext(byId.get(a.id), ev));
    const shared = sharedContext(ev.commit);
    saveBatch(b, { 'context.json': JSON.stringify({ shared, assignments: contexts }, null, 1) + '\n', 'request.md': renderRequest(b, shared, contexts) });
    say(`Prepared ${b.id}: ${b.assignments.map((a) => a.target).join(', ')}`);
    say(`  concept-planner/runs/${b.id}/request.md   (give this to the authoring agent or chat)`);
    say(`  concept-planner/runs/${b.id}/batch.json   (the resumable record)`);
    return 0;
  }

  if (cmd === 'snapshot') {
    const { stale, bytes } = await snapshot(ev, rec, { check: !!opt.check });
    if (opt.check) {
      if (stale.length) { process.stderr.write(`Out of date: ${stale.join(', ')}. Run: node concept-planner/cli.mjs snapshot\n`); return 1; }
      say('Planner snapshot is current.'); return 0;
    }
    say(`wrote ${OVERVIEW_PATH} (${bytes[OVERVIEW_PATH]} bytes), ${CONTEXT_PATH} (${bytes[CONTEXT_PATH]} bytes)${stale.length ? '' : ', unchanged'}`);
    return 0;
  }

  const readResults = (file) => {
    if (!file) throw new Refusal(['Name the results file.']);
    const text = readFileSync(resolve(file));
    if (text.length > RESULTS_MAX) throw new Refusal([`The results file is larger than ${RESULTS_MAX} bytes.`]);
    try { return JSON.parse(text.toString('utf8')); } catch (e) { throw new Refusal([`Not readable JSON: ${e.message}`]); }
  };
  const report = (outcomes) => { for (const o of outcomes) say(`${o.id}: ${o.result}${o.paths ? ' → ' + o.paths.join(', ') : ''}${o.reasons?.length ? '\n    ' + o.reasons.join('\n    ') : ''}`); };

  if (cmd === 'import' && opt.adopt) {
    const r = readResults(opt.adopt);
    const out = await adoptResults(r, { ev, rows: rec.rows, now: now(), dryRun: !!opt['dry-run'] });
    if (out.refused.length) throw new Refusal(out.refused);
    report(out.outcomes);
    const kept = out.outcomes.some((o) => ['written', 'blocked'].includes(o.result));
    if (!opt['dry-run'] && kept) {
      const byId = new Map(rec.rows.map((x) => [x.id, x]));
      const contexts = [];
      for (const a of out.batch.assignments) contexts.push(await assignmentContext(byId.get(a.id), ev));
      const shared = sharedContext(ev.commit);
      saveBatch(out.batch, { 'context.json': JSON.stringify({ shared, assignments: contexts }, null, 1) + '\n', 'request.md': renderRequest(out.batch, shared, contexts) });
      say(`Adopted ${r.batch} as ${out.batch.id}. Next: node concept-planner/cli.mjs validate ${out.batch.id}`);
    } else if (!kept) say('Nothing passed, so no batch was created.');
    return out.outcomes.some((o) => o.result === 'refused') ? 1 : 0;
  }

  const b = loadBatch(pos[0]);

  if (cmd === 'import') {
    const r = readResults(pos[1]);
    const out = await importResults(b, r, { ev, now: now(), dryRun: !!opt['dry-run'] });
    if (out.refused.length) throw new Refusal(out.refused);
    report(out.outcomes);
    if (!opt['dry-run']) saveBatch(b);
    return out.outcomes.some((o) => o.result === 'refused') ? 1 : 0;
  }
  if (cmd === 'validate') {
    const report = await validateBatch(b, { ev, rows: rec.rows, now: now(), remote: opt.remote ?? null, libPlans: ev.lib.plans });
    saveBatch(b);
    for (const r of report) {
      say(`${r.id}: ${r.state}${r.skipped ? ` (${r.skipped})` : ''}${r.missing ? ` — missing ${r.missing.join(', ')}` : ''}${r.changed ? ` — changed: ${r.changed.join(', ')}` : ''}`);
      for (const e of r.errors ?? []) say(`    ✗ ${e}`);
    }
    const a = b.assignments;
    say(`${a.filter((x) => x.state === 'on-main').length} on main, ${a.filter((x) => x.state === 'saved').length} saved, ${a.filter((x) => x.state === 'validated').length} validated, ${a.filter((x) => ['invalid', 'stale', 'conflict'].includes(x.state)).length} need attention.`);
    return report.some((r) => ['invalid', 'stale', 'conflict'].includes(r.state)) ? 1 : 0;
  }

  if (cmd === 'refresh') {
    const ids = refreshBatch(b, { ev, rows: rec.rows, now: now() });
    saveBatch(b);
    say(ids.length ? `Refreshed ${ids.join(', ')}: ${ids.map((id) => b.assignments.find((a) => a.id === id).state).join(', ')}.` : 'Nothing was stale.');
    return 0;
  }

  if (cmd === 'resume') {
    say(`${b.id} from ${b.source.commit.slice(0, 12)} (${b.created.slice(0, 10)}, ${b.actor}).`);
    for (const a of b.assignments) say(`  ${a.target.padEnd(40)} ${a.state.padEnd(10)} ${a.next}`);
    const todo = b.assignments.filter((a) => !['on-main', 'approved', 'blocked', 'withdrawn'].includes(a.state));
    say(todo.length ? `Remaining: ${todo.map((a) => a.id).join(', ')}. Completed work is skipped on retry; run validate after each change.` : 'Nothing remains for the planner. Present the review packet, or record the founder\'s decision in each plan file.');
    return 0;
  }
  return 0;
}

// Set exitCode rather than calling process.exit, which would cut off a large report still flushing to a pipe.
main().then((code) => { process.exitCode = code; }, (e) => {
  if (e instanceof Refusal) { process.stderr.write(e.reasons.map((r) => `refused: ${r}`).join('\n') + '\n'); process.exitCode = 1; return; }
  process.stderr.write(`${e.stack ?? e}\n`); process.exitCode = 2;
});
