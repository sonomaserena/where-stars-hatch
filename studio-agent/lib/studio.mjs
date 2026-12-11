// Node bindings to the Concept Art Studio. Everything that decides what a sheet is comes from the Studio's own
// modules and data (catalog, layout compiler, tokens, library index, register digest, holds): this file only loads
// them from the repository the way the browser loads them from the hosted copy.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CATALOG, CATEGORY_LAYOUTS, layoutForAssignment, resolveTemplate } from '../../concept-art/studio/src/catalog.js';
import { validateTemplate } from '../../concept-art/studio/src/model.js';
import { indexes, stateOf } from '../../concept-art/studio/src/register.js';
import { holdFor } from '../../concept-art/studio/src/holds.js';
import { planState } from '../../concept-art/studio/src/plan-link.js';

export const REPO = fileURLToPath(new URL('../../', import.meta.url));
export const STUDIO = join(REPO, 'concept-art/studio');
export const TOOL_VERSION = '1.0.0';

export const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'));
export const studioJson = (p) => readJson(join(STUDIO, p));

// The library index and production index, joined as app.js joins them.
export function loadLibrary() {
  const lib = studioJson('library/index.json');
  const prod = studioJson('library/production.json');
  prod.register = lib.register;
  lib.production = prod;
  return lib;
}

// Are the derived indexes current with the canonical plans, register, inventory and holds? Uses the Studio's own check.
export function libraryFreshness() {
  try {
    const out = execFileSync(process.execPath, [join(STUDIO, 'tools/build-library.mjs'), '--check'], { cwd: REPO, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    return { current: true, message: out.trim() };
  } catch (e) {
    return { current: false, message: String(e.stdout || e.stderr || e.message).trim().split('\n').slice(-3).join(' ') };
  }
}

// The commit the canonical sources were read at, and whether any of them have uncommitted changes.
export function repoRevision() {
  const git = (...a) => { try { return execFileSync('git', a, { cwd: REPO, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { return null; } };
  const commit = git('rev-parse', 'HEAD');
  const dirty = git('status', '--porcelain', '--', 'concept-art/engine', 'concept-art/studio/src', 'concept-art/studio/templates',
    'concept-art/studio/design-system', 'concept-art/studio/library', 'concept-art/studio/holds.json', 'design/asset-register.json');
  return { commit, canonicalSourcesClean: dirty === null ? null : dirty === '' };
}

export async function template(ref, options = ref.options ?? {}) {
  const { template: t, layout } = await resolveTemplate(ref, (p) => studioJson(p), options);
  const errors = validateTemplate(t);
  if (errors.length) throw Error(`template ${ref.id} r${ref.revision} is invalid: ${errors.join('; ')}`);
  return { template: t, layout };
}

export const refOf = (key) => { const [id, rev] = key.split('@'); return { id, revision: Number(rev) }; };

// What a job names (a plan id, an assignment id or an asset code), resolved against the library and register.
// Returns { plan, assignment, record, family, hold, blockedBy, planState, candidates } without refusing anything;
// the caller decides what is a refusal.
export function resolveSubject(lib, { plan: planId = null, assignment: assignmentId = null, code = null } = {}) {
  const reg = lib.register;
  const prod = lib.production;
  let plan = planId ? lib.plans.find((p) => p.id === planId) ?? null : null;
  if (planId && !plan) return { error: `Plan ${planId} is not in the Studio library index. Plans available: ${lib.plans.map((p) => p.id).join(', ')}.` };
  let id = assignmentId ?? plan?.assignment ?? null;
  if (!id && code) {
    const own = reg.assignments.filter((a) => a.code === code || a.subjects?.includes(code));
    const focus = own.filter((a) => a.code === code);
    if (focus.length === 1) id = focus[0].id;
    else if (own.length === 1) id = own[0].id;
    else return { error: `${code} has ${own.length} sheet assignments; name one: ${own.map((a) => a.id).join(', ')}`, candidates: own.map((a) => a.id) };
  }
  const record = id ? reg.assignments.find((a) => a.id === id) ?? null : null;
  if (id && !record) return { error: `${id} is not in the Master Asset Register digest.` };
  if (!plan && record) {
    const plans = lib.plans.filter((p) => p.assignment === record.id).sort((a, b) => b.revision - a.revision);
    plan = plans.find((p) => planState(p, lib.plans).state === 'approved') ?? null;
  }
  if (plan && record && plan.assignment && plan.assignment !== record.id) return { error: `Plan ${plan.id} is for ${plan.assignment}, not ${record.id}.` };
  const family = (record ? layoutForAssignment(record)?.key : null) ?? (plan ? CATEGORY_LAYOUTS[plan.category] : null) ?? null;
  const holdId = record ? prod.links[record.id]?.hold : null;
  const hold = (holdId ? prod.holds.find((h) => h.id === holdId) : null) ?? holdFor(prod.holds, record?.id, record?.code, plan?.code);
  let blockedBy = [], stage = null;
  if (record) { const st = stateOf(prod, indexes(prod), record.id); blockedBy = st.blockedBy; stage = st.stage; }
  return { plan, assignment: record?.id ?? plan?.assignment ?? null, record, family, familyEntry: family ? CATALOG[family] : null, hold, blockedBy, stage,
    planState: plan ? planState(plan, lib.plans) : null };
}
