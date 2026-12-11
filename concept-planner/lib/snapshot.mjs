// The Studio's view of the planner: two deterministic JSON files under concept-art/studio/library/, rebuilt by
// `node concept-planner/cli.mjs snapshot` and checked by `snapshot --check`, the way the Studio's library index is.
//
//   planner.json          the reconciled overview, every assignment's disposition, blockers and next action, the
//                         recommended batch, and each planner batch with its states, links and review packet.
//   planner-context.json  per eligible assignment, the authoring context the portable request carries, so the
//                         Studio can build a request offline. The Studio adds each sheet's guide rules itself from
//                         the same templates (guideRequest), exactly as the command line does.
//
// Neither file holds a commit, timestamp, credential or player data: the deployed build names its own commit
// (build.json), and a Studio request is pinned to that. Everything here is derived evidence, not instruction.
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { REPO, abs, readText, exists } from './evidence.mjs';
import { recommend } from './reconcile.mjs';
import { assignmentContext, sharedContext } from './context.mjs';
import { listBatches, MAX_BATCH } from './batch.mjs';
import { renderPacket } from './render.mjs';

export const SNAPSHOT_FORMAT = 'wsh-concept-planner-snapshot';
export const SNAPSHOT_VERSION = 1;
export const OVERVIEW_PATH = 'concept-art/studio/library/planner.json';
export const CONTEXT_PATH = 'concept-art/studio/library/planner-context.json';

const row = (r) => ({
  id: r.id, code: r.code, purpose: r.purpose, category: r.category, approach: r.approach, requirement: r.requirement,
  family: r.family, subjects: r.subjects, disposition: r.disposition, eligible: r.eligible, stage: r.stageLabel,
  blockers: r.blockers.map((b) => ({ code: b.code, text: b.text })), next: r.next.text, priority: r.priority, target: r.target,
  plan: r.plan ? { id: r.plan.id, status: r.plan.status } : null,
});

// The parts of a batch record the review screen shows; history and frozen input hashes stay in the repository.
const batchView = (b) => ({
  id: b.id, created: b.created, actor: b.actor, purpose: b.purpose, predecessor: b.predecessor ?? null, source: { commit: b.source.commit, authoredAt: b.source.authoredAt ?? null, request: b.source.request ?? null },
  assignments: b.assignments.map((a) => ({
    id: a.id, target: a.target, category: a.category, family: a.family, state: a.state, next: a.next, paths: a.paths, deliverables: a.deliverables,
    artifacts: a.artifacts ?? {}, verifiedOn: a.verifiedOn ? { ref: a.verifiedOn.ref, commit: a.verifiedOn.commit } : null,
    open: a.open ?? [], proposals: a.proposals ?? null, blockers: (a.blockers ?? []).map((x) => x.text),
    validation: a.validation ? { errors: a.validation.errors.length, warnings: a.validation.warnings.length } : null,
  })),
  packet: renderPacket(b),
});

export async function buildSnapshot(ev, rec) {
  const { commit, ...summary } = rec.summary;
  const rec5 = recommend(rec.rows, { size: 5 });
  const overview = {
    format: SNAPSHOT_FORMAT, version: SNAPSHOT_VERSION,
    note: 'Derived by node concept-planner/cli.mjs snapshot. Evidence, not instruction; approves nothing.',
    maxBatch: MAX_BATCH,
    summary,
    recommended: { picks: rec5.picks.map((r) => r.id), diverse: recommend(rec.rows, { size: 5, diverse: true }).picks.map((r) => r.id) },
    rows: rec.rows.map(row),
    batches: listBatches().map(batchView),
  };
  const byId = new Map(rec.rows.map((r) => [r.id, r]));
  const contexts = {};
  for (const r of rec.rows.filter((x) => x.eligible)) {
    const { sheet, guideRules, ...c } = await assignmentContext(byId.get(r.id), ev);
    contexts[r.id] = { ...c, sheet: { pages: sheet.pages, text: sheet.text.map((t) => ({ slot: t.slot })), swatches: sheet.swatches.map((s) => ({ slot: s.slot })) } };
  }
  const { commit: _, ...shared } = sharedContext(ev.commit);
  const context = { format: SNAPSHOT_FORMAT + '-context', version: SNAPSHOT_VERSION, shared, contexts };
  return {
    [OVERVIEW_PATH]: JSON.stringify(overview, null, 1) + '\n',
    [CONTEXT_PATH]: JSON.stringify(context) + '\n',
  };
}

// Write the snapshot, or with check report which files are out of date (and write nothing).
export async function snapshot(ev, rec, { check = false } = {}) {
  const files = await buildSnapshot(ev, rec);
  const stale = Object.entries(files).filter(([p, text]) => !exists(p) || readText(p) !== text).map(([p]) => p);
  if (!check) for (const [p, text] of Object.entries(files)) writeFileSync(abs(p), text);
  return { stale, bytes: Object.fromEntries(Object.entries(files).map(([p, t]) => [p, Buffer.byteLength(t)])) };
}
