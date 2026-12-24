// Production management (M4a): reads the Master Asset Register (design/asset-register.json, D-026) together
// with the evidence the build links to it (Concept Engine plans, registered artwork, Studio projects, Asset
// Foundry records, founder holds) and answers: where does each sheet assignment stand, what is its next
// legitimate step, and what should be worked on next. Pure and DOM-free so Node tests and the browser share it.
//
// Rules: the register stays the only identity and assignment source. Nothing here writes to it or infers an
// approval. A status that no record establishes is reported as "not recorded", never guessed.
import { CATALOG, layoutForAssignment } from './catalog.js';

export const PRODUCTION_FORMAT = 'wsh-studio-production';

// Pipeline stages in production order. Each assignment sits at exactly one, derived from evidence.
export const STAGES = [
  { id: 'paused', label: 'Paused', tone: 'hold', text: 'Held by a founder instruction. Nothing advances until the founder releases it.' },
  { id: 'not-started', label: 'Not started', tone: 'todo', text: 'No plan saved in the Concept Engine yet.' },
  { id: 'plan-draft', label: 'Plan awaiting approval', tone: 'wait', text: 'A plan is saved and waits for the founder\'s approval of that exact revision.' },
  { id: 'awaiting-generation', label: 'Awaiting artwork', tone: 'todo', text: 'The plan is approved; no artwork from it is registered yet.' },
  { id: 'awaiting-review', label: 'Awaiting review', tone: 'wait', text: 'Artwork from the approved plan is registered; the founder\'s artistic verdict is not recorded.' },
  { id: 'needs-correction', label: 'Needs correction', tone: 'fix', text: 'A recorded review asks for corrections.' },
  { id: 'art-approved', label: 'Artwork approved', tone: 'done', text: 'The founder\'s artistic approval is recorded.' },
];
export const STAGE = Object.fromEntries(STAGES.map((s) => [s.id, s]));

// Where an asset's production goes after the sheet. 2D categories never get a mesh record.
export const DESTINATION = {
  branding: '2d', interface: '2d', expression: 'reference', lighting: 'scene', effect: 'scene', cosmos: 'scene', material: 'material',
};
export const destinationOf = (category) => DESTINATION[category] ?? '3d';
export const DESTINATION_TEXT = {
  '3d': 'Asset Foundry: 3D construction and validation (mesh record, Negative Space and Articulation Protocol)',
  '2d': 'Two-dimensional implementation: layered art, vectors and responsive layouts. No mesh record',
  scene: 'Scene, lighting or effect implementation in the game\'s visual systems. No single mesh record',
  material: 'Material library recipe and baked maps (asset-foundry/materials). No mesh record',
  reference: 'Character reference for animation and expression work on an existing model',
};

const norm = (s) => String(s ?? '').toLowerCase();
const planRev = (id) => Number(/-r(\d+)$/.exec(id)?.[1] ?? 0);

// ---------- indexes ----------

// prod: the parsed library/production.json. Returns lookup maps built once per load.
export function indexes(prod) {
  const reg = prod.register;
  const assets = new Map(reg.assets.map((a) => [a.id, a]));
  const assignments = new Map(reg.assignments.map((a) => [a.id, a]));
  const collections = new Map(reg.collections.map((c) => [c.id, c]));
  const children = new Map(), bySubject = new Map(), byCollection = new Map(), memberOf = new Map();
  for (const a of reg.assets) if (a.parentId) (children.get(a.parentId) ?? children.set(a.parentId, []).get(a.parentId)).push(a.id);
  for (const s of reg.assignments) {
    for (const id of s.subjects) (bySubject.get(id) ?? bySubject.set(id, []).get(id)).push(s.id);
    if (s.collectionId) (byCollection.get(s.collectionId) ?? byCollection.set(s.collectionId, []).get(s.collectionId)).push(s.id);
  }
  for (const c of reg.collections) for (const m of c.members) (memberOf.get(m) ?? memberOf.set(m, []).get(m)).push(c.id);
  const aliases = new Map(); // legacy art codes and display names that point at an identity
  for (const a of reg.assets) {
    for (const t of [a.displayName, a.planCode && a.purposePrefix ? `${a.planCode} ${a.purposePrefix.replace(/-$/, '')}` : null]) if (t) (aliases.get(a.id) ?? aliases.set(a.id, []).get(a.id)).push(t);
  }
  for (const l of reg.legacyReferences ?? []) if (assets.has(l.code)) (aliases.get(l.code) ?? aliases.set(l.code, []).get(l.code)).push(l.name);
  return { assets, assignments, collections, children, bySubject, byCollection, memberOf, aliases };
}

// ---------- search ----------

// One lowercase haystack per asset: id, names, aliases, category, kind and the ids of its assignments.
export function searchText(ix, asset) {
  return norm([asset.id, asset.name, asset.displayName, asset.category, asset.kind, ...(ix.aliases.get(asset.id) ?? []),
    ...(ix.bySubject.get(asset.id) ?? []), asset.planCode, asset.parentId].filter(Boolean).join(' '));
}
// Every word of the query must appear (so "fox hatch" finds CH-04:Hatchling). Exact id or code matches first.
export function searchAssets(ix, q, list = [...ix.assets.values()]) {
  const words = norm(q).split(/\s+/).filter(Boolean);
  if (!words.length) return list;
  const hits = list.filter((a) => { const t = searchText(ix, a); return words.every((w) => t.includes(w)); });
  const exact = (a) => (norm(a.id) === norm(q) ? 0 : norm(a.id).startsWith(norm(q)) ? 1 : 2);
  return hits.sort((a, b) => exact(a) - exact(b));
}
export function searchAssignments(ix, q, list = [...ix.assignments.values()]) {
  const words = norm(q).split(/\s+/).filter(Boolean);
  if (!words.length) return list;
  return list.filter((s) => {
    const t = norm([s.id, s.category, s.approach, s.requirement, s.collectionId, ...s.subjects, ...s.subjects.map((id) => ix.assets.get(id)?.name)].join(' '));
    return words.every((w) => t.includes(w));
  });
}

// ---------- state of one assignment ----------

const APPROVED_VERDICT = /^(founder-)?approved(, [a-z]+ \d{1,2}, \d{4})?$/; // as the plan's review record words it
// local: [{ id, title, updatedAt, assignment }] drafts on this device (from IndexedDB), may be empty.
export function assignmentState(prod, ix, id, local = []) {
  const s = ix.assignments.get(id);
  const link = prod.links[id] ?? { plans: [], output: [], projects: [], hold: null, dependsOn: [] };
  const plans = [...link.plans].sort((a, b) => b.revision - a.revision);
  const plan = plans.find((p) => !/superseded|rejected/.test(p.status)) ?? null;
  const hold = link.hold ? prod.holds.find((h) => h.id === link.hold) ?? null : null;
  const output = link.output ?? [];
  const review = plan?.review ?? null; // from the plan's own generation and review record
  const approvedPlan = plan && /^(approved|plan-approved)$/.test(plan.status);
  let stage;
  if (s.status === 'needs-correction' || review?.agent === 'needs correction' || /correction/.test(review?.founder ?? '')) stage = 'needs-correction';
  else if (APPROVED_VERDICT.test(review?.founder ?? '') || /^(founder-approved|art-approved)$/.test(s.status)) stage = 'art-approved';
  else if (output.length) stage = 'awaiting-review';
  else if (approvedPlan) stage = 'awaiting-generation';
  else if (plan) stage = 'plan-draft';
  else stage = 'not-started';
  const held = !!hold;
  const blockedBy = (link.dependsOn ?? []).filter((d) => !['art-approved'].includes(derivedStage(prod, ix, d)));
  const drafts = local.filter((d) => d.assignment === id);
  const projects = (link.projects ?? []).map((p) => prod.projects.find((x) => x.path === p)).filter(Boolean);
  const foundry = s.subjects.flatMap((sub) => prod.foundry.filter((f) => f.assetId === sub));
  const dependencyNote = blockedBy.length ? (prod.dependencyRules ?? []).map((r) => r.text).join(' ') : null;
  return { id, assignment: s, stage: held ? 'paused' : stage, underlying: stage, hold, plan, plans, output, review, references: s.referencePaths ?? [],
    projects, drafts, foundry, blockedBy, dependencyNote, destination: destinationOf(s.category), next: null };
}
function derivedStage(prod, ix, id) {
  const s = ix.assignments.get(id);
  if (!s) return 'not-started';
  const link = prod.links[id] ?? {};
  if (s.status === 'needs-correction') return 'needs-correction';
  if ((link.output ?? []).length) return 'awaiting-review';
  const p = (link.plans ?? []).find((x) => /^(approved|plan-approved)$/.test(x.status));
  return p ? 'awaiting-generation' : (link.plans ?? []).length ? 'plan-draft' : 'not-started';
}

// The next legitimate production step, phrased for the founder, with who acts.
export function nextStep(st) {
  const s = st.assignment, rev = st.plan ? `r${String(st.plan.revision).padStart(2, '0')}` : null;
  const nextRev = `r${String(Math.max(0, ...st.plans.map((p) => p.revision)) + 1).padStart(2, '0')}`;
  if (st.hold) return { who: 'founder', action: 'hold', text: `On hold: ${st.hold.title}. ${st.hold.next} Nothing in the Studio advances it until you release the hold.` };
  if (st.blockedBy.length) return { who: 'agent', action: 'blocked', text: `Waits for ${st.blockedBy.join(', ')}. ${st.dependencyNote ?? ''}`.trim() };
  switch (st.stage) {
    case 'not-started':
      if (s.status === 'reference-registered') return { who: 'founder', action: 'verify-reference', text: `Reference art is registered (${(s.referencePaths ?? []).map((r) => r.split('/').pop()).join(', ')}). Check it against the required coverage and record its acceptance scope; plan only the missing coverage.` };
      if (/verify external holdings/i.test(s.note ?? '')) return { who: 'founder', action: 'verify', text: `Check whether you already hold artwork for ${s.subjects.join(', ')}; then plan ${s.id} ${nextRev} (save before approval).` };
      return { who: 'agent', action: 'plan', text: `Prepare plan ${s.code}-${s.purpose}-${nextRev}, saved to main before it is shown for approval.` };
    case 'plan-draft': return { who: 'founder', action: 'approve-plan', text: `Review and approve plan ${st.plan.id} (or ask for a new revision).` };
    case 'awaiting-generation': return { who: 'founder', action: 'generate', text: `Generate artwork from approved plan ${st.plan.id}, then register it for review.` };
    case 'awaiting-review': return { who: 'founder', action: 'review-art', text: `Give your artistic verdict on ${st.output.map((o) => o.split('/').pop()).join(', ')}.` };
    case 'needs-correction':
      if (!st.review?.founder || /pending/.test(st.review.founder)) return { who: 'founder', action: 'review-art', text: `Give your artistic verdict on ${st.output.map((o) => o.split('/').pop()).join(', ') || st.plan?.id || s.id}. The agent review found panels needing correction; your verdict is not recorded.` };
      return { who: 'founder', action: 'correct', text: `Correct the flagged panels of ${st.plan?.id ?? s.id}, then review again.` };
    case 'art-approved': return { who: 'agent', action: 'handoff', text: st.destination === '3d' ? 'Assemble the sheet in the Studio, review readiness and hand off to Asset Foundry.' : 'Assemble the sheet in the Studio, review readiness and prepare the implementation package.' };
    default: return { who: 'agent', action: 'none', text: '' };
  }
}

export function stateOf(prod, ix, id, local) { const st = assignmentState(prod, ix, id, local); st.next = nextStep(st); return st; }

// ---------- whole-register summaries ----------

export function allStates(prod, ix, local = []) { return prod.register.assignments.map((s) => stateOf(prod, ix, s.id, local)); }

// Dashboard figures. Every number is a count of records; nothing is estimated.
export function dashboard(prod, ix, states) {
  const req = (r) => states.filter((s) => s.assignment.requirement === r);
  const by = (stage, list = states) => list.filter((s) => s.stage === stage);
  const required = req('required'), optional = states.filter((s) => s.assignment.requirement !== 'required');
  const assets = prod.register.assets;
  return {
    identities: { total: assets.length, legacy: assets.filter((a) => a.identityStatus === 'legacy').length, reserved: assets.filter((a) => a.identityStatus === 'reserved').length,
      collections: prod.register.collections.length },
    assignments: { total: states.length, required: required.length, optional: req('optional').length, conditional: req('conditional').length },
    stages: Object.fromEntries(STAGES.map((s) => [s.id, by(s.id).length])),
    requiredStages: Object.fromEntries(STAGES.map((s) => [s.id, by(s.id, required).length])),
    optionalStages: Object.fromEntries(STAGES.map((s) => [s.id, by(s.id, optional).length])),
    plans: { none: states.filter((s) => !s.plans.length).length, draft: states.filter((s) => s.plan && !/^(approved|plan-approved)$/.test(s.plan.status)).length,
      approved: states.filter((s) => s.plan && /^(approved|plan-approved)$/.test(s.plan.status)).length },
    referenceRegistered: states.filter((s) => s.assignment.status === 'reference-registered').length,
    handoff: { projects: prod.projects.length, ready: prod.projects.filter((p) => p.readiness?.state === 'ready-for-handoff').length,
      inReview: prod.projects.filter((p) => p.readiness?.state === 'in-review').length, incomplete: prod.projects.filter((p) => p.readiness?.state === 'incomplete').length },
    foundry: { records: prod.foundry.length, matched: prod.foundry.filter((f) => f.matched).length,
      accepted: prod.foundry.filter((f) => f.matched && f.gates?.accept === 'pass').length },
    paused: by('paused').length, blocked: states.filter((s) => s.blockedBy.length && s.stage !== 'paused').length,
  };
}

// Coverage per category or collection: required/optional split and how many are complete (art approved).
export function coverage(states, key = (s) => s.assignment.category) {
  const groups = new Map();
  for (const s of states) {
    const k = key(s);
    if (k == null) continue;
    const g = groups.get(k) ?? groups.set(k, { key: k, required: 0, optional: 0, complete: 0, started: 0, paused: 0, outstanding: 0 }).get(k);
    if (s.assignment.requirement === 'required') g.required++; else g.optional++;
    if (s.underlying === 'art-approved') g.complete++;
    else if (s.assignment.requirement === 'required') g.outstanding++;
    if (s.underlying !== 'not-started') g.started++;
    if (s.stage === 'paused') g.paused++;
  }
  return [...groups.values()];
}

// ---------- next recommended assignment ----------

// Ranked by: work already in motion that an agent or the founder can act on now (corrections, reviews,
// approved plans waiting for art), then required unstarted assignments in register order (the order Concept
// Art Roadmap v2 lists them), skipping holds, unmet dependencies and optional or conditional rows.
// Returns { pick, reasons, alternatives, skipped } with every exclusion explained.
export function recommend(prod, ix, states) {
  const order = new Map(prod.register.assignments.map((s, i) => [s.id, i]));
  const skipped = [];
  const eligible = states.filter((s) => {
    if (s.stage === 'paused') { skipped.push({ id: s.id, why: `held: ${s.hold.title}` }); return false; }
    if (s.blockedBy.length) { skipped.push({ id: s.id, why: `waits for ${s.blockedBy.join(', ')}` }); return false; }
    if (s.assignment.requirement !== 'required') return false;
    return s.stage !== 'art-approved';
  });
  const rank = { 'needs-correction': 0, 'awaiting-review': 1, 'awaiting-generation': 2, 'plan-draft': 3, 'not-started': 4 };
  const r = (s) => (s.stage === 'not-started' && s.next.action === 'verify-reference' ? 5 : rank[s.stage]);
  eligible.sort((a, b) => r(a) - r(b) || order.get(a.id) - order.get(b.id));
  const pick = eligible[0] ?? null;
  const reasons = [];
  if (pick) {
    const subj = pick.assignment.subjects.map((id) => `${id} ${ix.assets.get(id)?.name ?? ''}`.trim()).join(', ');
    reasons.push(`${pick.id} covers ${subj}; it is required (${pick.assignment.approach}).`);
    reasons.push(`Stage: ${STAGE[pick.stage].label.toLowerCase()}. ${pick.next.text}`);
    if (pick.stage === 'not-started') {
      const ahead = eligible.filter((s) => s.stage !== 'not-started');
      reasons.push(ahead.length ? '' : 'No assignment is part-way through and actionable, so the next unstarted required assignment in roadmap order comes first.');
    }
    if (pick.assignment.note) reasons.push(`Register note: ${pick.assignment.note}`);
  }
  const held = skipped.filter((x) => x.why.startsWith('held'));
  const founderActions = eligible.filter((s) => s.next.who === 'founder');
  const nextPlanning = eligible.find((s) => s.stage === 'not-started' && s.next.action !== 'verify-reference') ?? null;
  return { pick, reasons: reasons.filter(Boolean), alternatives: eligible.slice(1, 6), skipped, founderActions, nextPlanning,
    holdsRespected: [...new Set(held.map((x) => x.why))], heldCount: held.length };
}

// ---------- start a concept plan (portable assignment) ----------

// A planning assignment an agent can act on. It is text, not a plan: nothing is saved to the Concept Engine.
export function planningAssignment(prod, ix, st, { today = new Date().toISOString().slice(0, 10) } = {}) {
  const s = st.assignment;
  if (st.hold) {
    return { allowed: false, text: `${s.id} is covered by a founder hold: ${st.hold.title}.\n\n${st.hold.summary}\n\n${st.hold.next}\n\nSource: ${st.hold.source.path}${st.hold.source.heading ? ' § ' + st.hold.source.heading : ''}. No planning assignment is prepared while the hold stands; release it explicitly first.` };
  }
  const nextRev = Math.max(0, ...st.plans.map((p) => p.revision)) + 1;
  const file = `${s.code}-${s.purpose}-r${String(nextRev).padStart(2, '0')}`;
  const cov = prod.coverage[s.category] ?? {};
  const subjects = s.subjects.map((id) => {
    const a = ix.assets.get(id) ?? {};
    return `- ${id} ${a.name ?? '(not in register)'}${a.displayName ? ` ("${a.displayName}")` : ''} · ${a.kind ?? ''} · ${a.identityStatus ?? ''}${a.parentId ? ` · parent ${a.parentId}` : ''}${a.note ? `\n  Note: ${a.note}` : ''}`;
  }).join('\n');
  const refs = [...new Set([...(s.referencePaths ?? []), ...s.subjects.flatMap((id) => ix.assets.get(id)?.referencePaths ?? [])])];
  const coll = s.collectionId ? ix.collections.get(s.collectionId) : null;
  const specs = [...new Set([s.specification, ...s.subjects.map((id) => ix.assets.get(id)?.specification)].filter(Boolean))];
  const text = `# Planning assignment: ${s.id}

Prepared ${today} in the Concept Art Studio from the Master Asset Register (${prod.register.path} v${prod.register.version}, SHA-256 ${prod.register.sha256.slice(0, 16)}…).
This is an agent-ready assignment, not a plan. Nothing has been saved to the Concept Engine. A canonical plan exists only once it is committed to main under concept-art/engine/plans/.

## Identity

- Sheet assignment: ${s.id} (${s.approach}, ${s.requirement}, register status ${s.status}, register revision ${s.revision})
- Code and purpose: ${s.code} · ${s.purpose}
- Category: ${s.category}${cov.category ? ` (${cov.category})` : ''}
${coll ? `- Collection: ${coll.id} ${coll.name}, document code ${coll.planCode ?? s.code}; members ${coll.members.join(', ')}\n` : ''}- Subjects:
${subjects.replace(/^- /gm, '  - ').replace(/^  Note:/gm, '    Note:')}
${s.note ? `- Register note: ${s.note}\n` : ''}- Production destination: ${DESTINATION_TEXT[st.destination]}
- Studio sheet family: ${(() => { const l = layoutForAssignment(s); return l ? `${CATALOG[l.key].title} (${l.key}; ${l.reason})` : 'none yet'; })()}

## Files to create

- concept-art/engine/plans/${file}.md (production specification and image-generation brief)
- concept-art/engine/plans/${file}.json (structured brief, if used)
- Existing revisions: ${st.plans.length ? st.plans.map((p) => `${p.id} (${p.status})`).join(', ') : 'none found in the Studio build'}. Check main for newer files before choosing the revision.

## Required coverage (concept-art/engine/coverage.json → ${s.category})

${cov.panels ?? 'No coverage entry for this category; resolve before planning.'}

Required scope: ${cov.required ?? 'see coverage.json'}

## Sources to read

- AGENTS.md, concept-art/engine/README.md (mandatory plan persistence and approval gate)
- design/asset-register.md and ${prod.register.path}
${specs.map((p) => `- ${p}`).join('\n')}${specs.length ? '\n' : ''}- design/visual-spec.md (Celestial Folkcraft)
${refs.length ? `- Registered references (verify approval scope before use):\n${refs.map((r) => `  - ${r}`).join('\n')}\n` : '- No registered reference artwork; ask the founder for the approved identity reference.\n'}
## Gate

Save the complete plan to main before presenting it, verify it on remote main, and present it with its path and commit for the founder's approval of that exact revision. Plan approval is not artwork acceptance. No generation, spending or external transfer is authorized by this assignment.
`;
  return { allowed: true, file, text };
}

// ---------- local drafts ----------

// The assignment a local draft belongs to, from its production identity or plan link.
export const draftAssignment = (p) => p?.production?.identity?.assignment ?? p?.production?.plan?.assignment ?? null;
