// Plan-linking integrity (G5): which Concept Engine plans belong to a sheet. A plan fits when its register
// assignment is the sheet's assignment, so a collection, group or system sheet takes its own plan and a
// single-asset sheet takes its own. A sheet without an assignment yet fits a plan for its asset code, or a
// plan whose assignment covers that asset; linking then gives the sheet the plan's assignment. A plan that
// names no assignment fits a sheet whose subjects include its code. Anything else is refused, and a link
// that no longer fits (from an older Studio, a restored backup or a changed identity) is reported and
// blocks generation until the founder corrects it. Pure and DOM-free.
import { registerAssignment, identityOf, APPROVED_PLAN } from './production.js';

export function planState(plan, plans = []) {
  const s = String(plan?.status ?? '').toLowerCase();
  const newer = plans.find((p) => p !== plan && p.id !== plan?.id && p.assignment && p.assignment === plan?.assignment && (p.revision ?? 0) > (plan?.revision ?? 0));
  if (/supersed|withdrawn|retired/.test(s)) return { state: 'superseded', label: 'superseded', by: newer?.id ?? null };
  if (newer) return { state: 'superseded', label: `superseded by r${String(newer.revision).padStart(2, '0')}`, by: newer.id };
  if (APPROVED_PLAN.test(s)) return { state: 'approved', label: 'approved', by: null };
  if (/propos|draft|review|pending|await|unrecorded/.test(s)) return { state: 'proposed', label: s || 'proposed', by: null };
  return { state: 'other', label: s || 'no status', by: null };
}

const subjectsOfPlan = (plan, register) => registerAssignment(register, plan?.assignment)?.subjects ?? (plan?.code ? [plan.code] : []);

// Does this plan fit this sheet? Returns { ok, basis, text } where basis says why it fits
// (assignment, asset, collection, unassigned) and text is a plain sentence for the founder.
export function planCompatibility(plan, { project, register = null }) {
  if (!plan) return { ok: false, basis: 'none', text: 'No plan.' };
  const prod = project?.production ?? {};
  const own = prod.identity?.assignment ?? null; // the sheet's own assignment, not one borrowed from its current link
  const code = project?.asset?.code || '';
  const subjects = prod.identity?.subjects ?? registerAssignment(register, own)?.subjects ?? (code ? [code] : []);
  const planSubjects = subjectsOfPlan(plan, register);
  const planFor = plan.assignment ? `${plan.assignment}${planSubjects.length > 1 ? ` (${planSubjects.join(', ')})` : ''}` : plan.code;
  if (own) {
    if (plan.assignment === own) return { ok: true, basis: 'assignment', text: `Plan ${plan.id} is for this sheet, ${own}.` };
    if (!plan.assignment && (subjects.includes(plan.code) || plan.code === code)) return { ok: true, basis: 'asset', text: `Plan ${plan.id} names no assignment; its code ${plan.code} is a subject of this sheet.` };
    return { ok: false, basis: 'mismatch', text: `Plan ${plan.id} is for ${planFor}; this sheet is ${own}.` };
  }
  if (!code && !(prod.identity?.subjects ?? []).length) return { ok: true, basis: 'unassigned', text: `This sheet has no identity yet; linking gives it ${plan.assignment ?? plan.code}.` };
  if (plan.code === code) return { ok: true, basis: 'asset', text: `Plan ${plan.id} is for ${code}.` };
  if (planSubjects.some((s) => subjects.includes(s))) return { ok: true, basis: 'collection', text: `Plan ${plan.id} covers ${planSubjects.filter((s) => subjects.includes(s)).join(', ')} as part of ${plan.assignment}.` };
  return { ok: false, basis: 'mismatch', text: `Plan ${plan.id} is for ${planFor}; this sheet is ${code}.` };
}

// The plan list for the Handoff selector: compatible first (approved, proposed, then superseded), with the
// rest kept apart so they can be shown but never linked.
export function planChoices(plans, { project, register = null }) {
  const order = { approved: 0, proposed: 1, other: 2, superseded: 3 };
  const rows = (plans ?? []).map((p) => ({ plan: p, fit: planCompatibility(p, { project, register }), state: planState(p, plans) }));
  const sort = (a, b) => order[a.state.state] - order[b.state.state] || String(a.plan.id).localeCompare(String(b.plan.id));
  return { compatible: rows.filter((r) => r.fit.ok).sort(sort), other: rows.filter((r) => !r.fit.ok).sort(sort) };
}

// The sheet's current link checked against its identity. null when there is no link or it fits.
export function linkMismatch(project, register = null) {
  const link = project?.production?.plan;
  if (!link) return null;
  const fit = planCompatibility(link, { project, register });
  if (fit.ok) return null;
  return { id: 'plan-mismatch', plan: link.id, text: `The linked plan does not belong to this sheet. ${fit.text} Generation is blocked until you link this sheet's own plan or unlink it under Handoff.` };
}

// Link a plan to a sheet: refuses a plan that does not fit and leaves the sheet as it was. A sheet without an
// assignment takes the plan's. Returns { project, fit } or { error, fit }.
export function linkPlan(project, plan, link, register = null) {
  const fit = planCompatibility(plan, { project, register });
  if (!fit.ok) return { error: fit.text, fit };
  const prod = { ...(project.production ?? {}), plan: link };
  const assignment = prod.identity?.assignment ?? plan.assignment ?? null;
  if (assignment) prod.identity = { ...(prod.identity ?? {}), assignment };
  const id = identityOf({ ...project, production: prod }, register);
  return { project: { ...project, production: prod, asset: { ...project.asset, code: project.asset?.code || id.code || plan.code, plan: plan.markdown ?? '' } }, fit };
}
