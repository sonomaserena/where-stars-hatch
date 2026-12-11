// Reconciliation: one primary disposition per registered sheet assignment, with independent blockers, the evidence
// behind it and the next legitimate action. Pure and deterministic over the evidence object from evidence.mjs.
//
// The planning unit is the register's sheet assignment id, never an asset identity or a filename. Stages come from
// the Studio's own stage model (concept-art/studio/src/register.js) so the planner and the Studio cannot disagree
// about plans, outputs, holds or dependencies; accepted scope and reference custody come from the D-045 audit and
// its D-046 overlay; active work comes from verified pointers. Nothing is inferred: a status no record establishes
// is reported as such.
import { indexes, stateOf, STAGE } from '../../concept-art/studio/src/register.js';
import { layoutForAssignment } from '../../concept-art/studio/src/catalog.js';

export const DISPOSITIONS = {
  'active-writer': { label: 'Active writer or hold', who: 'nobody here', planner: false },
  deferred: { label: 'Deferred conditional or optional', who: 'founder', planner: false },
  'preserve-accepted': { label: 'Preserve accepted scope', who: 'nobody', planner: false },
  'artwork-correction': { label: 'Artwork correction', who: 'founder', planner: false },
  'resume-plan': { label: 'Resume existing plan', who: 'founder', planner: false },
  'add-guide': { label: 'Add missing guide', who: 'agent', planner: true },
  'verify-reference': { label: 'Verify or await reference', who: 'founder', planner: false },
  'await-dependency': { label: 'Await dependency', who: 'nobody yet', planner: false },
  'new-plan': { label: 'New plan eligible', who: 'agent', planner: true },
};
export const ORDER = Object.keys(DISPOSITIONS);
const APPROVED = /^(approved|plan-approved)$/;
// Audit reference findings that mean "check custody or identity before relying on it".
const REFERENCE_UNVERIFIED = new Set(['external-individual-sheet-unverified', 'external-material-sheets-unverified',
  'identity-equivalence-unverified', 'original-master-custody-to-confirm']);

const rev = (n) => `r${String(n).padStart(2, '0')}`;

// The file stem a new revision of this assignment would take, after every existing revision.
export function nextPlanId(assignment, plans) {
  const n = Math.max(0, ...plans.filter((p) => p.assignment === assignment.id).map((p) => p.revision)) + 1;
  return `${assignment.code}-${assignment.purpose}-${rev(n)}`;
}

export function reconcile(ev) {
  const prod = ev.production;
  const ix = indexes(prod);
  const order = new Map(ev.register.assignments.map((s, i) => [s.id, i]));
  const libPlan = new Map(ev.plans.map((p) => [p.id, p]));
  const states = new Map(ev.register.assignments.map((s) => [s.id, stateOf(prod, ix, s.id)]));
  const accepted = (id) => {
    const a = ev.audit.rows.get(id);
    return states.get(id)?.underlying === 'art-approved' || ['preserve', 'reuse'].includes(a?.applicability);
  };

  const rows = ev.register.assignments.map((s) => {
    const st = states.get(s.id);
    const a = ev.audit.rows.get(s.id) ?? null;
    const blockers = [], evidence = [];
    const block = (code, text, source) => blockers.push({ code, text, source });
    const note = (text, source) => evidence.push({ text, source });

    // ---- plans and guides (live repository evidence) ----
    const plan = st.plan ? libPlan.get(st.plan.id) ?? null : null;
    const guide = plan?.guide ?? null;
    const guideValid = !!guide && !guide.errors?.length;
    const approved = !!plan && APPROVED.test(plan.status);
    if (plan) note(`Plan ${plan.id} is ${plan.status}${plan.statusDate ? ` (${plan.statusDate})` : ''}.`, plan.markdown);
    for (const p of st.plans.filter((x) => x.id !== plan?.id)) note(`Earlier or inactive revision ${p.id} (${p.status}) is kept.`, p.path);
    if (guide) note(guideValid ? `Panel guide ${guide.path} is present and passes the shape check.` : `Panel guide ${guide.path} fails the shape check: ${guide.errors.join('; ')}`, guide.path);
    if (st.output.length) note(`Registered output: ${st.output.join(', ')}.`, 'concept-art/manifest.tsv');

    // ---- holds and other writers ----
    if (st.hold) block('hold', `Founder hold: ${st.hold.title}.`, st.hold.source?.path ?? 'concept-art/studio/holds.json');
    const writer = ev.active.find((e) => e.codes.includes(s.code)) ?? null;
    if (writer) block('active-writer', `${writer.title} is held by another writer (${writer.writer}).${writer.verified ? '' : ' Its cited source no longer shows the recorded wording; the entry stays in force until someone verifies it.'}`, writer.source.path);

    // ---- accepted scope ----
    const isAccepted = accepted(s.id);
    if (isAccepted) note(a?.acceptanceEvidence ? `Accepted scope: ${a.acceptanceEvidence}.` : st.underlying === 'art-approved' ? 'Founder artistic approval recorded in the plan.' : `Audit disposition ${a?.applicability}: ${(a?.resolutions ?? [])[0] ?? ''}`.trim(), a?.acceptanceEvidence ? ([...a.acceptanceEvidence.matchAll(/[\w./-]+\.md/g)].map((m) => m[0]).join(', ') || ev.audit.meta?.audit.path) : (a ? ev.audit.meta?.audit.path : plan?.markdown));

    // ---- references that must be verified before planning ----
    const verify = [];
    if (!plan && !isAccepted && s.status === 'reference-registered') verify.push(`Registered reference art (${(s.referencePaths ?? []).join(', ')}) must be checked against the required coverage and its acceptance scope recorded; plan only the missing coverage.`);
    if (/verify external holdings/i.test(s.note ?? '')) verify.push(`Register note: ${s.note}`);
    if (a?.planPreparation === 'verify-external-references-first' && !plan) verify.push(`Coverage audit: ${(a.resolutions ?? [])[0] ?? 'verify external references first.'}`);
    if (a && REFERENCE_UNVERIFIED.has(a.referenceStatus)) verify.push(`Coverage audit reference status ${a.referenceStatus}.`);
    const verifyText = [...new Set(verify)];
    if (verifyText.length && !isAccepted) block('reference', verifyText.join(' '), a ? ev.audit.meta.audit.path : 'design/asset-register.json');

    // ---- dependencies: the Studio's rules plus the audit's recorded chains ----
    const deps = [...new Set([...(st.blockedBy ?? []), ...((a?.dependencies ?? []).filter((d) => states.has(d) && !accepted(d)))])];
    if (deps.length) block('dependency', `Waits for ${deps.join(', ')}.${st.dependencyNote ? ' ' + st.dependencyNote : ''}`, a?.dependencies?.length ? ev.audit.meta.audit.path : 'design/asset-register.md');

    // ---- primary disposition, first that applies ----
    let disposition;
    if (st.hold || writer) disposition = 'active-writer';
    else if (s.requirement !== 'required' && !plan) disposition = 'deferred';
    else if (isAccepted) disposition = 'preserve-accepted';
    else if (st.underlying === 'needs-correction') disposition = 'artwork-correction';
    else if (plan && approved && !guideValid) disposition = 'add-guide';
    else if (plan) disposition = 'resume-plan';
    else if (verifyText.length) disposition = 'verify-reference';
    else if (deps.length) disposition = 'await-dependency';
    else disposition = 'new-plan';

    // Eligible for planner work now: a new plan with nothing blocking it, or a guide for an approved plan that no
    // other writer holds. A reference blocker on an approved plan travels into the guide as a blocking open item.
    const stops = disposition === 'add-guide' ? ['hold', 'active-writer'] : ['hold', 'active-writer', 'reference', 'dependency'];
    const eligible = DISPOSITIONS[disposition].planner && !blockers.some((b) => stops.includes(b.code));

    const target = disposition === 'new-plan' ? nextPlanId(s, ev.plans) : plan?.id ?? null;
    return {
      id: s.id, code: s.code, purpose: s.purpose, category: s.category, approach: s.approach, requirement: s.requirement,
      registerStatus: s.status, subjects: s.subjects, collectionId: s.collectionId ?? null,
      family: layoutForAssignment(s)?.key ?? null,
      disposition, eligible, blockers, evidence,
      stage: st.stage, stageLabel: STAGE[st.stage]?.label ?? st.stage,
      plan: plan ? { id: plan.id, status: plan.status, statusDate: plan.statusDate, markdown: plan.markdown, json: plan.json, sha256: plan.sha256 } : null,
      guide: guide ? { path: guide.path, valid: guideValid, sha256: guide.sha256 } : null,
      target,
      priority: { batch: a?.batch ?? null, order: order.get(s.id) },
      audit: a ? { applicability: a.applicability, referenceStatus: a.referenceStatus, generationModes: a.generationModes ?? [], resolutions: a.resolutions ?? [] } : null,
      next: withBlockers(nextAction(disposition, { s, st, plan, writer, deps, verifyText, target, guideValid, a }), disposition, blockers),
    };
  });
  return { rows, summary: summarize(ev, rows) };
}

// An approved plan can still wait on a reference or dependency: say that before the routine next step.
function withBlockers(next, d, blockers) {
  if (!['resume-plan', 'artwork-correction', 'add-guide'].includes(d)) return next;
  const first = blockers.filter((b) => b.code === 'reference' || b.code === 'dependency');
  return first.length ? { ...next, text: `Resolve first: ${first.map((b) => b.text).join(' ')} Then: ${next.text}` } : next;
}

function nextAction(d, { s, st, plan, writer, deps, verifyText, target, a }) {
  switch (d) {
    case 'active-writer':
      return { who: 'nobody here', text: writer ? `Leave to the active writer: ${writer.title}. Continue independent assignments.` : `On hold: ${st.hold.title}. ${st.hold.next ?? ''}`.trim() };
    case 'deferred': return { who: 'founder', text: `${s.requirement[0].toUpperCase() + s.requirement.slice(1)} assignment. Include only when its condition or a founder selection is recorded.` };
    case 'preserve-accepted': return { who: 'nobody', text: 'Preserve the accepted scope; no new plan for this assignment. Its supplemental assignments stay separately eligible.' };
    case 'artwork-correction': return { who: 'founder', text: `Keep approved plan ${plan?.id ?? ''}. Correct only the affected art when separately authorized.${st.next?.text ? ' ' + st.next.text : ''}`.trim() };
    case 'add-guide': return { who: 'agent', text: `Write the missing panel guide for approved plan ${plan.id}, organizing only what it says (no new approval needed). Record anything new or uncertain in "open".` };
    case 'resume-plan':
      if (!APPROVED.test(plan.status)) return { who: 'founder', text: `Review and approve exact saved revision ${plan.id}, or ask for a new revision.` };
      return { who: st.next?.who ?? 'founder', text: st.next?.text ?? `Continue from approved plan ${plan.id}.` };
    case 'verify-reference': return { who: 'founder', text: `Verify before planning: ${verifyText[0]}` };
    case 'await-dependency': return { who: 'nobody yet', text: `Plan after ${deps.join(', ')} ${deps.length > 1 ? 'are' : 'is'} accepted.` };
    case 'new-plan': return { who: 'agent', text: `Prepare ${target} (plan, structured brief and panel guide), save to main and verify before presenting for approval.` };
    default: return { who: 'nobody', text: '' };
  }
}

// Every figure is a count of records at the evidence commit. Nothing is estimated.
export function summarize(ev, rows) {
  const count = (list, key) => list.reduce((m, r) => ((m[key(r)] = (m[key(r)] ?? 0) + 1), m), {});
  const required = rows.filter((r) => r.requirement === 'required');
  const blockers = {};
  for (const r of rows) for (const b of r.blockers) blockers[b.code] = (blockers[b.code] ?? 0) + 1;
  return {
    commit: ev.commit,
    register: { path: ev.register.path, sha256: ev.register.sha256, version: ev.register.version,
      identities: ev.register.assets.length, collections: ev.register.collections.length, assignments: rows.length,
      requirement: count(rows, (r) => r.requirement), approach: count(rows, (r) => r.approach), status: count(rows, (r) => r.registerStatus) },
    plans: { saved: ev.plans.length, approved: ev.plans.filter((p) => APPROVED.test(p.status)).length,
      guides: ev.plans.filter((p) => p.guide).length, validGuides: ev.plans.filter((p) => p.guide && !p.guide.errors?.length).length,
      assignmentsWithPlan: rows.filter((r) => r.plan).length },
    dispositions: Object.fromEntries(ORDER.map((d) => [d, rows.filter((r) => r.disposition === d).length])),
    requiredDispositions: Object.fromEntries(ORDER.map((d) => [d, required.filter((r) => r.disposition === d).length])),
    eligible: { total: rows.filter((r) => r.eligible).length, newPlan: rows.filter((r) => r.eligible && r.disposition === 'new-plan').length,
      addGuide: rows.filter((r) => r.eligible && r.disposition === 'add-guide').length },
    requiredWithoutPlan: required.filter((r) => !r.plan && r.disposition !== 'preserve-accepted').length,
    blockers,
    sources: { audit: ev.audit.meta, active: ev.active.map((e) => ({ id: e.id, codes: e.codes, verified: e.verified, source: e.source.path })),
      studioValidation: ev.production.validation?.counts ?? null },
  };
}

// A recommended batch: eligible assignments in priority order (the D-045 backlog batch, then register order), so
// assignments that share a backlog batch and its context travel together. diverse takes at most one assignment per
// category, for pilots that must exercise several kinds of sheet. Returns the picks and the next alternatives.
export function recommend(rows, { size = 5, diverse = false, exclude = [] } = {}) {
  const pool = rows.filter((r) => r.eligible && !exclude.includes(r.id))
    .sort((a, b) => (a.priority.batch ?? 99) - (b.priority.batch ?? 99) || a.priority.order - b.priority.order);
  const picks = [], cats = new Set();
  for (const r of pool) {
    if (picks.length >= size) break;
    if (diverse && cats.has(r.category)) continue;
    picks.push(r); cats.add(r.category);
  }
  return { picks, alternatives: pool.filter((r) => !picks.includes(r)).slice(0, 8), eligible: pool.length };
}
