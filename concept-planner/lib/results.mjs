// Portable results: what an agent without repository access returns for a batch. One JSON file, checked as data
// against a strict shape and then against the same deliverable checks as files on disk. Paths come from the batch
// record, never from the results, so imported text can only ever land on the batch's own target files. Nothing in
// a results file can approve, generate, spend, widen scope or overwrite: an import writes plan, brief and guide
// files for "drafted" results that pass every check, records blockers for "blocked" ones, and refuses the rest.
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { abs, exists, sha256, git, SHARED_SOURCES } from './evidence.mjs';
import { checkAssignment, transition, listBatches, checkSelection, createBatch, Refusal } from './batch.mjs';
import { inputsFor } from './context.mjs';
import { readFileSync } from 'node:fs';

// The format, its shape check and the exact bytes written are shared with the Studio.
import { RESULTS_FORMAT, RESULTS_VERSION, RESULTS_MAX, checkResultsShape, serialize } from '../../concept-art/studio/src/planner-core.js';
export { RESULTS_FORMAT, RESULTS_VERSION, RESULTS_MAX, checkResultsShape, serialize };

export async function importResults(b, r, { ev, now, dryRun = false }) {
  const shape = checkResultsShape(r);
  if (shape.length) return { refused: shape, outcomes: [] };
  const refused = [];
  if (r.batch !== b.id) refused.push(`These results are for ${r.batch}, not ${b.id}.`);
  if (r.sourceCommit !== b.source.commit) refused.push(`These results were written against ${r.sourceCommit.slice(0, 12)}, but the batch froze ${b.source.commit.slice(0, 12)}. Regenerate them from the batch's request.`);
  if (refused.length) return { refused, outcomes: [] };
  const outcomes = [];
  for (const x of r.results) {
    const a = b.assignments.find((y) => y.id === x.assignment);
    if (!a) { outcomes.push({ id: x.assignment, result: 'refused', reasons: [`${x.assignment} is not in ${b.id}.`] }); continue; }
    if (['on-main', 'approved', 'saved'].includes(a.state)) { outcomes.push({ id: a.id, result: 'skipped', reasons: [`${a.id} is already ${a.state}; completed work is not replaced.`] }); continue; }
    if (['withdrawn', 'conflict', 'stale'].includes(a.state)) { outcomes.push({ id: a.id, result: 'refused', reasons: [`${a.id} is ${a.state}; resolve that first.`] }); continue; }
    if (x.outcome === 'blocked') {
      if (!dryRun) { a.blockers = x.blockers.map((t) => ({ code: 'author', text: t, source: `results from ${r.author}` })); transition(a, 'blocked', `Author reported: ${x.blockers.join(' ')}`, now); }
      outcomes.push({ id: a.id, result: 'blocked', reasons: x.blockers });
      continue;
    }
    const extra = ['plan', 'brief', 'guide'].filter((k) => x[k] !== undefined && !a.deliverables.includes(k));
    const missing = a.deliverables.filter((k) => x[k] === undefined);
    if (extra.length || missing.length) { outcomes.push({ id: a.id, result: 'refused', reasons: [...extra.map((k) => `${k} is not a deliverable of this assignment.`), ...missing.map((k) => `${k} is missing.`)] }); continue; }
    const bytes = Object.fromEntries(a.deliverables.map((k) => [k, Buffer.from(serialize[k](x[k]))]));
    // Never overwrite: a target that exists must already hold exactly these bytes.
    const clash = a.deliverables.filter((k) => exists(a.paths[k]) && sha256(readFileSync(abs(a.paths[k]))) !== sha256(bytes[k]));
    if (clash.length) { outcomes.push({ id: a.id, result: 'refused', reasons: clash.map((k) => `${a.paths[k]} already exists with different content.`) }); continue; }
    const check = await checkAssignment(a, bytes, ev);
    if (check.errors.length) { outcomes.push({ id: a.id, result: 'refused', reasons: check.errors }); continue; }
    if (!dryRun) {
      for (const k of a.deliverables) { mkdirSync(dirname(abs(a.paths[k])), { recursive: true }); writeFileSync(abs(a.paths[k]), bytes[k]); }
      // A draft for an assignment its earlier author reported blocked keeps that report, marked resolved.
      if (a.state === 'blocked' && a.blockers?.length) { a.resolvedBlockers = [...(a.resolvedBlockers ?? []), ...a.blockers.map((y) => ({ ...y, resolvedBy: r.author, resolvedAt: now, resolution: x.notes ?? null }))]; delete a.blockers; }
      transition(a, 'drafted', `Imported from results by ${r.author}; run validate.`, now);
      if (x.notes) a.authorNotes = x.notes;
    }
    outcomes.push({ id: a.id, result: dryRun ? 'would write' : 'written', paths: a.deliverables.map((k) => a.paths[k]), warnings: check.warnings });
  }
  return { refused: [], outcomes };
}

// ---------- adopting a Studio request ----------
// The Studio's Batch planning workspace builds a portable request from the deployed evidence, pinned to the
// deployed commit, before any batch exists. Results for it name the request (SR-…), not a batch. Adopting them
// creates the batch the command line would have prepared, but only when nothing those assignments depend on has
// changed since the request's commit: the shared sources, each assignment's own files and its plan folder entries.
// Then the results are imported exactly as for any batch. Nothing here can approve, generate or overwrite.
export function changedSince(commit, rows, ids, ev) {
  if (git('cat-file', '-e', `${commit}^{commit}`) === null) return { missing: true, paths: [] };
  if (git('merge-base', '--is-ancestor', commit, 'HEAD') === null) return { missing: false, notAncestor: true, paths: [] };
  const byId = new Map(rows.map((r) => [r.id, r]));
  const paths = new Set(SHARED_SOURCES);
  for (const id of ids) {
    const r = byId.get(id);
    if (!r) continue;
    for (const k of Object.keys(inputsFor(r, ev))) if (!/^(register|coverage|plans):/.test(k)) paths.add(k.split('#')[0]);
    paths.add(`:(glob)concept-art/engine/plans/${id}-r*`);
  }
  const out = git('diff', '--name-only', commit, 'HEAD', '--', ...paths);
  if (out === null) return { missing: false, failed: true, paths: [] };
  return { missing: false, paths: out.split('\n').filter(Boolean) };
}

export async function adoptResults(r, { ev, rows, now, dryRun = false }) {
  const shape = checkResultsShape(r);
  if (shape.length) return { refused: shape, outcomes: [] };
  if (!/^SR-/.test(r.batch)) return { refused: [`${r.batch} is a planner batch; import it with: import ${r.batch} results.json`], outcomes: [] };
  const ids = r.results.map((x) => x.assignment);
  const since = changedSince(r.sourceCommit, rows, ids, ev);
  if (since.missing) return { refused: [`Commit ${r.sourceCommit.slice(0, 12)} is not in this repository; fetch main and try again.`], outcomes: [] };
  if (since.failed) return { refused: ['git could not compare the request commit with HEAD; nothing was adopted.'], outcomes: [] };
  if (since.notAncestor) return { refused: [`Commit ${r.sourceCommit.slice(0, 12)} is not an ancestor of HEAD; the request was not built from this repository's main.`], outcomes: [] };
  if (since.paths.length) return { refused: [`These inputs changed since the Studio request's commit ${r.sourceCommit.slice(0, 12)}, so the drafts may rest on old evidence: ${since.paths.join(', ')}. Prepare the batch again (Studio or prepare) and redo the affected drafts.`], outcomes: [] };
  const batches = listBatches();
  try { checkSelection(rows, ids, batches); } catch (e) { if (e instanceof Refusal) return { refused: e.reasons, outcomes: [] }; throw e; }
  const b = createBatch({ rows, ids, ev, actor: r.author, now, purpose: `Adopted from Studio request ${r.batch}.` });
  b.source.authoredAt = r.sourceCommit;
  b.source.request = r.batch;
  const out = await importResults(b, { ...r, batch: b.id, sourceCommit: b.source.commit }, { ev, now, dryRun });
  return { ...out, batch: b };
}
