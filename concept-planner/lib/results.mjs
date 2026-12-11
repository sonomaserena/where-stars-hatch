// Portable results: what an agent without repository access returns for a batch. One JSON file, checked as data
// against a strict shape and then against the same deliverable checks as files on disk. Paths come from the batch
// record, never from the results, so imported text can only ever land on the batch's own target files. Nothing in
// a results file can approve, generate, spend, widen scope or overwrite: an import writes plan, brief and guide
// files for "drafted" results that pass every check, records blockers for "blocked" ones, and refuses the rest.
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { abs, exists, sha256 } from './evidence.mjs';
import { checkAssignment, transition } from './batch.mjs';
import { readFileSync } from 'node:fs';

export const RESULTS_FORMAT = 'wsh-concept-planner-results';
export const RESULTS_VERSION = 1;
export const RESULTS_MAX = 2 * 1024 * 1024;
const TOP = ['format', 'version', 'batch', 'sourceCommit', 'author', 'results'];
const ITEM = ['assignment', 'outcome', 'plan', 'brief', 'guide', 'blockers', 'notes'];
const kind = (v) => (Array.isArray(v) ? 'array' : v === null ? 'null' : typeof v);

export function checkResultsShape(r) {
  const errors = [];
  if (kind(r) !== 'object') return ['The results file is not a JSON object.'];
  for (const k of Object.keys(r)) if (!TOP.includes(k)) errors.push(`Unknown field "${k}". Allowed: ${TOP.join(', ')}.`);
  if (r.format !== RESULTS_FORMAT) errors.push(`format must be "${RESULTS_FORMAT}".`);
  if (r.version !== RESULTS_VERSION) errors.push(`version must be ${RESULTS_VERSION}.`);
  if (!/^PB-\d{8}-\d{2}$/.test(r.batch ?? '')) errors.push('batch must name the batch id (PB-YYYYMMDD-NN).');
  if (!/^[0-9a-f]{40}$/.test(r.sourceCommit ?? '')) errors.push('sourceCommit must be the batch\'s 40-character source commit.');
  if (typeof r.author !== 'string' || !r.author.trim()) errors.push('author says who wrote the results.');
  if (kind(r.results) !== 'array' || !r.results.length) { errors.push('results is a non-empty list.'); return errors; }
  r.results.forEach((x, i) => {
    const at = `results[${i}]`;
    if (kind(x) !== 'object') { errors.push(`${at} is not an object.`); return; }
    for (const k of Object.keys(x)) if (!ITEM.includes(k)) errors.push(`${at}: unknown field "${k}". Allowed: ${ITEM.join(', ')}.`);
    if (typeof x.assignment !== 'string') errors.push(`${at}.assignment names a batch assignment.`);
    if (!['drafted', 'blocked'].includes(x.outcome)) errors.push(`${at}.outcome is "drafted" or "blocked".`);
    if (x.plan !== undefined && typeof x.plan !== 'string') errors.push(`${at}.plan is the plan Markdown as one string.`);
    for (const k of ['brief', 'guide']) if (x[k] !== undefined && kind(x[k]) !== 'object') errors.push(`${at}.${k} is a JSON object.`);
    if (x.blockers !== undefined && (kind(x.blockers) !== 'array' || x.blockers.some((b) => typeof b !== 'string'))) errors.push(`${at}.blockers is a list of strings.`);
    if (x.notes !== undefined && typeof x.notes !== 'string') errors.push(`${at}.notes is a string.`);
    if (x.outcome === 'blocked' && (x.plan || x.brief || x.guide)) errors.push(`${at}: a blocked result carries no files.`);
    if (x.outcome === 'blocked' && !x.blockers?.length) errors.push(`${at}: a blocked result says what blocks it.`);
  });
  const ids = r.results.map((x) => x.assignment);
  for (const id of new Set(ids.filter((x, i) => ids.indexOf(x) !== i))) errors.push(`${id} appears more than once.`);
  return errors;
}

// The exact bytes the planner writes for each deliverable (Markdown as given; JSON pretty-printed, newline-ended).
export const serialize = { plan: (t) => (t.endsWith('\n') ? t : t + '\n'), brief: (o) => JSON.stringify(o, null, 2) + '\n', guide: (o) => JSON.stringify(o, null, 2) + '\n' };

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
      transition(a, 'drafted', `Imported from results by ${r.author}; run validate.`, now);
      if (x.notes) a.authorNotes = x.notes;
    }
    outcomes.push({ id: a.id, result: dryRun ? 'would write' : 'written', paths: a.deliverables.map((k) => a.paths[k]), warnings: check.warnings });
  }
  return { refused: [], outcomes };
}
