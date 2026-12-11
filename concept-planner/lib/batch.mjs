// Batch records: the planner's resumable execution record. Noncanonical: plans, guides and approvals stay in the
// Concept Engine; a batch only says what was selected, from which frozen inputs, what each assignment produced,
// how it validated, where it was saved and what remains. State is kept per assignment so one failure never
// invalidates independent results, and a retry skips work already verified.
import { readFileSync, writeFileSync, renameSync, mkdirSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { PLANNER, REPO, PLANS_DIR, SHARED_SOURCES, fingerprint, sha256, blobAt, readText, exists, abs, commitOf } from './evidence.mjs';
import { inputsFor, deliverablesFor, targetPaths, productionFor } from './context.mjs';
import { checkPlan, checkBrief, checkGuide, planEntry } from './check.mjs';

export const BATCH_FORMAT = 'wsh-concept-planner-batch';
export const BATCH_VERSION = 1;
export const RUNS = join(PLANNER, 'runs');
export const MAX_BATCH = 10; // D-045: batches of roughly 5–10 assignments
// States in lifecycle order. "on-main" is as far as the planner goes; approval is the founder's, read from the plan.
export const STATES = ['prepared', 'drafted', 'invalid', 'validated', 'saved', 'on-main', 'approved', 'stale', 'conflict', 'blocked', 'withdrawn'];
const DONE = new Set(['on-main', 'approved']);
const RELEASED = new Set(['blocked', 'withdrawn']); // no longer holds the assignment

export class Refusal extends Error { constructor(reasons) { super(reasons.join('\n')); this.reasons = reasons; } }

const runDir = (id) => join(RUNS, id);
export const batchPath = (id) => join(runDir(id), 'batch.json');

export function listBatches() {
  if (!existsSync(RUNS)) return [];
  return readdirSync(RUNS).filter((d) => /^PB-\d{8}-\d{2}$/.test(d) && existsSync(batchPath(d))).sort().map(loadBatch);
}
export function loadBatch(id) {
  if (!/^PB-\d{8}-\d{2}$/.test(id)) throw new Refusal([`${id} is not a batch id (PB-YYYYMMDD-NN).`]);
  if (!existsSync(batchPath(id))) throw new Refusal([`No batch ${id} under concept-planner/runs/.`]);
  const b = JSON.parse(readFileSync(batchPath(id), 'utf8'));
  if (b.format !== BATCH_FORMAT || b.version !== BATCH_VERSION) throw new Refusal([`${id}/batch.json is not a ${BATCH_FORMAT} v${BATCH_VERSION} record.`]);
  return b;
}
// Checkpoint: write beside, then rename, so an interruption never leaves a half-written record.
export function saveBatch(b, files = {}) {
  mkdirSync(runDir(b.id), { recursive: true });
  for (const [name, text] of Object.entries({ 'batch.json': JSON.stringify(b, null, 1) + '\n', ...files })) {
    const p = join(runDir(b.id), name);
    writeFileSync(p + '.tmp', text);
    renameSync(p + '.tmp', p);
  }
}
export function nextBatchId(date) {
  const day = date.slice(0, 10).replace(/-/g, '');
  const used = existsSync(RUNS) ? readdirSync(RUNS).filter((d) => d.startsWith(`PB-${day}-`)).map((d) => Number(d.slice(-2))) : [];
  return `PB-${day}-${String(Math.max(0, ...used) + 1).padStart(2, '0')}`;
}

// Which batches still hold an assignment (any state but blocked or withdrawn).
export function holders(batches, id, except = null) {
  return batches.filter((b) => b.id !== except && b.assignments.some((a) => a.id === id && !RELEASED.has(a.state))).map((b) => b.id);
}

// Refuses, with every reason, anything that is not a clean selection of eligible, unheld, distinct assignments.
export function checkSelection(rows, ids, batches) {
  const reasons = [];
  const byId = new Map(rows.map((r) => [r.id, r]));
  const seen = new Set();
  if (!ids.length) reasons.push('Name at least one assignment.');
  if (ids.length > MAX_BATCH) reasons.push(`A batch holds at most ${MAX_BATCH} assignments (D-045 batches of about 5–10); this selection has ${ids.length}.`);
  for (const id of ids) {
    if (seen.has(id)) { reasons.push(`${id} is listed twice.`); continue; }
    seen.add(id);
    const r = byId.get(id);
    if (!r) { reasons.push(`${id} is not a sheet assignment in the Master Asset Register.`); continue; }
    if (!r.eligible) reasons.push(`${id} is not eligible: ${r.disposition}. ${r.blockers.map((b) => b.text).join(' ') || r.next.text}`.trim());
    const held = holders(batches, id);
    if (held.length) reasons.push(`${id} is already held by ${held.join(', ')}.`);
    if (r.eligible && r.disposition === 'new-plan') for (const [k, p] of Object.entries(targetPaths(r.target))) if (exists(p)) reasons.push(`${id}: ${p} already exists; a new plan never overwrites a file (${k}).`);
  }
  if (reasons.length) throw new Refusal(reasons);
}

export function createBatch({ rows, ids, ev, actor, now, predecessor = null, purpose = '' }) {
  const id = nextBatchId(now);
  const byId = new Map(rows.map((r) => [r.id, r]));
  return {
    format: BATCH_FORMAT, version: BATCH_VERSION, id, created: now, actor, purpose, predecessor,
    source: { commit: ev.commit, register: { path: ev.register.path, sha256: ev.register.sha256, version: ev.register.version }, shared: fingerprint(SHARED_SOURCES) },
    assignments: ids.map((aid) => {
      const r = byId.get(aid);
      return {
        id: aid, code: r.code, category: r.category, family: r.family, disposition: r.disposition, target: r.target,
        revision: Number(/-r(\d+)$/.exec(r.target)[1]), deliverables: deliverablesFor(r.disposition), paths: targetPaths(r.target),
        priority: r.priority, inputs: inputsFor(r, ev), state: 'prepared', artifacts: {}, validation: null, blockers: [], open: [],
        next: r.disposition === 'add-guide' ? `Author the guide at ${targetPaths(r.target).guide}.` : `Author ${r.target}: plan, structured brief and guide.`,
        history: [{ at: now, state: 'prepared', note: `Selected as ${r.disposition}.` }],
      };
    }),
    reviewNotes: [], metrics: {},
  };
}

export function transition(a, state, note, now) {
  if (!STATES.includes(state)) throw Error(`unknown state ${state}`);
  if (a.state !== state || note) a.history.push({ at: now, state, note: note ?? '' });
  a.state = state;
}

// What changed since the batch froze its inputs: shared sources (all unfinished work) and each assignment's own.
export function staleness(b, ev, rowsById) {
  const sharedNow = fingerprint(Object.keys(b.source.shared));
  const shared = Object.keys(b.source.shared).filter((k) => b.source.shared[k] !== sharedNow[k]);
  const per = {};
  for (const a of b.assignments) {
    const row = rowsById.get(a.id);
    const now = row ? inputsFor(row, ev) : {};
    per[a.id] = [...new Set([...Object.keys(a.inputs), ...Object.keys(now)])].filter((k) => a.inputs[k] !== now[k]);
  }
  return { shared, per };
}

const readBytes = (p) => (exists(p) ? readFileSync(abs(p)) : null);

// Validate every assignment that is not finished or released, advancing or holding its state. Pure apart from
// reading files and git objects. remote: a ref (normally origin/main, freshly fetched) to verify saved bytes on.
export async function validateBatch(b, { ev, rows, now, remote = null, libPlans = null }) {
  const byId = new Map(rows.map((r) => [r.id, r]));
  const stale = staleness(b, ev, byId);
  const report = [];
  for (const a of b.assignments) {
    if (RELEASED.has(a.state)) { report.push({ id: a.id, state: a.state, skipped: 'released' }); continue; }
    const present = Object.fromEntries(a.deliverables.map((k) => [k, readBytes(a.paths[k])]));
    const shas = Object.fromEntries(Object.entries(present).map(([k, v]) => [k, v ? sha256(v) : null]));
    const unchanged = a.deliverables.every((k) => a.artifacts[k] && a.artifacts[k] === shas[k]);

    // Finished work whose bytes are unchanged is skipped; a plan whose only news is a recorded approval advances.
    if (DONE.has(a.state) && unchanged) { report.push({ id: a.id, state: a.state, skipped: 'verified earlier' }); continue; }
    // Recording an approval changes the plan's bytes, so its guide's planSha256 is re-pinned too; that edit, with an
    // explanatory note, is the only other change allowed here.
    const rePinned = (k) => k === 'guide' && guideRePinOnly(a.verifiedOn?.commit && blobAt(a.verifiedOn.commit, a.paths.guide), present.guide, present.plan);
    if (DONE.has(a.state) && a.deliverables.every((k) => k === 'plan' || a.artifacts[k] === shas[k] || rePinned(k)) && present.plan) {
      const status = /^- Status: `([^`]+)`/m.exec(present.plan.toString('utf8'))?.[1];
      if (/^(approved|plan-approved)$/.test(status ?? '')) {
        transition(a, 'approved', 'Approval recorded in the plan file by the existing mechanism.', now);
        for (const k of a.deliverables) if (k === 'plan' || rePinned(k)) a.artifacts[k] = shas[k];
        report.push({ id: a.id, state: a.state }); continue;
      }
    }

    // Concurrent or stale evidence stops the write path before anything else.
    const row = byId.get(a.id);
    const ownPlan = row?.plan?.id === a.target;
    if (row?.disposition === 'active-writer') { transition(a, 'blocked', `Another writer now holds ${a.id}: ${row.blockers.map((x) => x.text).join(' ')}`, now); report.push({ id: a.id, state: a.state }); continue; }
    if (row?.plan && !ownPlan && a.disposition === 'new-plan') { transition(a, 'conflict', `Plan ${row.plan.id} appeared for ${a.id} outside this batch.`, now); report.push({ id: a.id, state: a.state }); continue; }
    const changed = [...stale.shared, ...stale.per[a.id]];
    if (changed.length && !DONE.has(a.state)) { transition(a, 'stale', `Inputs changed since the batch froze them: ${changed.join(', ')}. Run refresh, then re-read before continuing.`, now); a.staleInputs = changed; report.push({ id: a.id, state: a.state, changed }); continue; }

    const missing = a.deliverables.filter((k) => !present[k]);
    if (missing.length === a.deliverables.length) { if (a.state !== 'prepared') transition(a, 'prepared', 'No deliverables on disk.', now); report.push({ id: a.id, state: a.state, missing }); continue; }
    if (missing.length) { transition(a, 'drafted', `Missing ${missing.join(', ')}.`, now); report.push({ id: a.id, state: a.state, missing }); continue; }

    const result = await checkAssignment(a, present, ev, libPlans);
    a.validation = { at: now, errors: result.errors, warnings: result.warnings, studioLibrary: result.library };
    a.open = result.open;
    a.proposals = result.proposals;
    if (result.errors.length) { transition(a, 'invalid', `${result.errors.length} problem(s).`, now); report.push({ id: a.id, state: a.state, errors: result.errors }); continue; }
    a.artifacts = shas;
    let state = 'validated';
    const at = (ref) => a.deliverables.every((k) => { const blob = blobAt(ref, a.paths[k]); return blob && sha256(blob) === shas[k]; });
    if (at('HEAD')) state = 'saved';
    if (state === 'saved' && remote && at(remote)) { state = 'on-main'; a.verifiedOn = { ref: remote, commit: commitOf(remote), at: now }; }
    transition(a, state, state === 'on-main' ? `Verified byte for byte on ${remote}.` : state === 'saved' ? 'Committed; not yet verified on remote main.' : 'Valid; not yet committed.', now);
    a.next = state === 'on-main'
      ? (a.open.some((o) => o.blocking) ? 'Saved and verified, but a blocking open item stops it being approval-ready; resolve it first.' : `Present ${a.target} for the founder's approval of that exact revision.`)
      : state === 'saved' ? 'Push to main, fetch, and validate with --remote.' : 'Commit the deliverables together, push to main and validate with --remote.';
    report.push({ id: a.id, state: a.state, warnings: result.warnings.length });
  }
  return report;
}

// Check one assignment's deliverables from their bytes. For a guide-only assignment the approved plan is the
// Studio's own library entry; for a new plan it is built from the files beside it.
// True when a guide differs from its earlier bytes only by a planSha256 that now matches the plan, and notes.
export function guideRePinOnly(before, after, plan) {
  if (!before || !after || !plan) return false;
  try {
    const b = JSON.parse(before.toString('utf8')), g = JSON.parse(after.toString('utf8'));
    if (g.planSha256 !== sha256(plan)) return false;
    for (const x of [b, g]) { delete x.planSha256; delete x.notes; }
    return JSON.stringify(b) === JSON.stringify(g);
  } catch { return false; }
}

export async function checkAssignment(a, present, ev, libPlans = null) {
  const s = ev.register.assignments.find((x) => x.id === a.id);
  const errors = [], warnings = [];
  let plan = null, planText = '', open = [], proposals = null, library = null;
  if (a.deliverables.includes('plan')) {
    planText = present.plan.toString('utf8');
    const assets = new Map(ev.register.assets.map((x) => [x.id, x]));
    const production = productionFor(s.subjects.map((id) => assets.get(id)));
    const p = checkPlan(planText, { assignment: s, target: a.target, category: s.category, newPlan: true, production });
    errors.push(...p.errors.map((e) => `plan: ${e}`)); warnings.push(...p.warnings.map((e) => `plan: ${e}`));
    proposals = p.proposals;
    let json = null;
    try { json = JSON.parse(present.brief.toString('utf8')); } catch (e) { errors.push(`brief: not readable JSON: ${e.message}`); }
    if (json) {
      const r = checkBrief(json, { assignment: s, revision: a.revision });
      errors.push(...r.errors.map((e) => `brief: ${e}`));
      plan = planEntry(a.target, planText, present.brief.toString('utf8'));
    }
  } else {
    plan = ev.plans.find((p) => p.id === a.target) ?? null;
    if (!plan) errors.push(`plan: approved plan ${a.target} is not in the Studio library.`);
    else planText = readText(plan.markdown);
  }
  if (present.guide && plan) {
    const g = await checkGuide(present.guide.toString('utf8'), { family: a.family, plan, planText, newPlan: a.deliverables.includes('plan') });
    errors.push(...g.errors.map((e) => `guide: ${e}`)); warnings.push(...g.warnings.map((e) => `guide: ${e}`));
    open = g.open;
  }
  // The Studio's library builder must index the plan the same way (status, assignment, guide attached cleanly).
  const entry = libPlans?.find((p) => p.id === a.target);
  if (libPlans && a.deliverables.includes('plan')) {
    if (!entry) errors.push('studio: the Studio library builder did not index this plan.');
    else {
      library = { status: entry.status, assignment: entry.assignment, guideErrors: entry.guide?.errors ?? null, briefError: entry.briefError };
      if (entry.assignment !== a.id) errors.push(`studio: the library reads the plan as assignment ${entry.assignment}, not ${a.id}.`);
      if (entry.status !== 'awaiting-approval') errors.push(`studio: the library reads status ${entry.status}.`);
      if (entry.briefError) errors.push(`studio: ${entry.briefError}`);
      if (entry.guide?.errors?.length) errors.push(`studio: guide shape: ${entry.guide.errors.join('; ')}`);
    }
  }
  return { errors, warnings, open, proposals, library };
}

// Re-freeze the inputs of stale assignments after someone re-read the changed sources. Finished work is untouched;
// an assignment that is no longer eligible is blocked with the reason.
export function refreshBatch(b, { ev, rows, now }) {
  const byId = new Map(rows.map((r) => [r.id, r]));
  const out = [];
  b.source.shared = fingerprint(Object.keys(b.source.shared));
  b.source.refreshedAt = now;
  b.source.refreshedCommit = ev.commit;
  for (const a of b.assignments) {
    if (a.state !== 'stale') continue;
    const r = byId.get(a.id);
    const ours = r?.plan?.id === a.target;
    if (!r || (!r.eligible && !ours)) { transition(a, 'blocked', `No longer eligible after refresh: ${r ? `${r.disposition}. ${r.blockers.map((x) => x.text).join(' ')}` : 'not in the register'}`, now); out.push(a.id); continue; }
    a.inputs = inputsFor(r, ev);
    delete a.staleInputs;
    transition(a, 'prepared', 'Inputs re-frozen after refresh; re-read the changed sources before continuing.', now);
    out.push(a.id);
  }
  return out;
}

export const repoRelative = (p) => p.startsWith(REPO) ? p.slice(REPO.length) : p;
export { PLANS_DIR };
