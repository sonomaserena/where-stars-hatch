// Production integration (M3): asset identity, plan link, requirements, panel review, readiness, the
// machine-readable asset spec, the Asset Foundry seed record and image-generation briefs. Pure and
// DOM-free so Node tests and the browser share it. Nothing here accepts art, validates geometry or
// approves anything: it records what the founder entered and reports documentation completeness.
import { wrapText } from './compose.js';
import { coverageStatus } from './model.js';
import { destinationOf, DESTINATION_TEXT } from './register.js';
import { recordedReview, sheetApproval } from './approvals.js';

export const SPEC_FORMAT = 'wsh-studio-asset-spec';
export const PACKAGE_FORMAT = 'wsh-studio-package';
export const REVIEW_STATES = ['draft', 'approved', 'needs-changes'];
export const REQUIREMENT_KINDS = ['scale', 'negative-space', 'articulation', 'material', 'state', 'construction', 'variation'];
// Categories built as meshes in Asset Foundry (register destination '3d'); they carry the Negative Space and
// Articulation statements. Light, sky, effects, materials, expressions and 2D work have other destinations.
export const PHYSICAL = new Set(['tree', 'ground', 'botanical', 'people', 'companion', 'wardrobe', 'natural', 'terrain', 'wildlife',
  'architecture', 'furniture', 'prop', 'food', 'decor']);
export const KNOWN_CATEGORIES = new Set([...PHYSICAL, 'expression', 'material', 'effect', 'cosmos', 'lighting', 'branding', 'interface']);
export const IMPLEMENTATION_FORMAT = 'wsh-studio-implementation';
export const APPROVED_PLAN = /^(approved|plan-approved)$/;
export const DISCLAIMER = 'Documentation completeness only. Not artistic acceptance, not geometry or runtime validation, and not founder approval of the asset. Asset Foundry gates start pending.';

// What each basis label means; every value in a spec carries one.
export const BASIS = {
  'artistic-reference': 'Illustration for look and intent. Not a measurement and not a model to trace.',
  proposed: 'A written or sampled technical proposal from the plan or the sheet. Unverified until measured.',
  verified: 'A production measurement or decision with recorded evidence (a path in the repository).',
  'studio-review': 'The founder\'s panel review as entered in the Studio. Covers this sheet\'s panel only.',
  'recorded-approval': 'The founder\'s approval of the finished sheet, recorded in its plan. Covers this picture in this panel.',
  'register-pointer': 'Master Asset Register identity and planning status (D-026). A pointer, not an approval.',
  'plan-record': 'Concept Engine plan file; its own status line records whether and when it was approved.',
};

export const SPEC_FOR_SECTION = {
  turnaround: ['identity', 'scale', 'variation'], seasons: ['states', 'identity'], states: ['states', 'identity'], overlays: ['states'],
  'look-closer': ['materials', 'identity'], details: ['materials', 'clearances'], modules: ['clearances', 'materials'], structure: ['clearances', 'scale'],
  scale: ['scale'], contact: ['clearances', 'scale'], materials: ['materials'], variations: ['variation', 'states'], expressions: ['identity', 'variation'],
};

const today = () => new Date().toISOString();
const firstSentences = (s, max) => {
  const out = [];
  const provenance = /\b(SHA-?256|checksum|attach|byte-identical|repository|source|sediment)/i; // custody notes stay in the spec, not on the sheet
  for (const part of String(s ?? '').split(/(?<=[.;])\s+/).filter((x) => !provenance.test(x))) { if ((out.join(' ') + ' ' + part).length > max && out.length) break; out.push(part); }
  return out.join(' ').replace(/;$/, '.');
};
// Shorten text to what fits a wrapped text box, ending on a whole word with an ellipsis.
export function fitText(text, slot, theme) {
  const st = theme.styles[slot.style];
  const lh = st.lineHeight ?? Math.round(st.size * 1.2);
  const maxLines = Math.max(1, Math.floor((slot.box.h - st.size) / lh) + 1);
  if (wrapText(text, slot.box.w, st).length <= maxLines) return text;
  const words = String(text).split(/\s+/);
  while (words.length > 1 && wrapText(words.join(' ') + '…', slot.box.w, st).length > maxLines) words.pop();
  return words.join(' ').replace(/[,;:.]$/, '') + '…';
}

// ---------- identity ----------

export function registerAssignment(register, id) { return register?.assignments?.find((a) => a.id === id) ?? null; }
export function registerAsset(register, id) { return register?.assets?.find((a) => a.id === id) ?? null; }

// Resolve the project's register identity: an explicit assignment, else the linked plan's code and purpose.
export function identityOf(project, register) {
  const prod = project.production ?? {};
  const id = prod.identity?.assignment ?? (prod.plan?.assignment ?? null);
  const assignment = id ? registerAssignment(register, id) : null;
  const subjects = prod.identity?.subjects ?? assignment?.subjects ?? (project.asset?.code ? [project.asset.code] : []);
  return {
    assignment: id, record: assignment, subjects,
    assets: subjects.map((s) => ({ id: s, record: registerAsset(register, s) })),
    code: assignment?.code ?? project.asset?.code ?? '', purpose: assignment?.purpose ?? prod.plan?.purpose ?? null,
  };
}

// ---------- panels and review ----------

const sublabelOf = (template, project, slot) => {
  const t = project.slots[`${slot.id}.sublabel`]?.text ?? template.slots.find((s) => s.id === `${slot.id}.sublabel`)?.default;
  return String(t ?? '').replace(/\s+/g, ' ').trim();
};
const labelOf = (template, project, slot) => {
  const t = project.slots[`${slot.id}.label`]?.text ?? template.slots.find((s) => s.id === `${slot.id}.label`)?.default;
  return String(t ?? String(slot.placeholder ?? slot.id).split(' · ').pop()).replace(/\s+/g, ' ').trim();
};

export function reviewOf(project, slotId) {
  const r = project.production?.review?.[slotId];
  const a = project.slots[slotId];
  if (!r) return recordedReview(project, slotId); // her recorded approval of the finished sheet (D-110), if any
  return { ...r, stale: !!a && (a.rev ?? 1) !== r.rev };
}

// Every image panel with its production status: missing, empty (optional), placeholder, draft, approved,
// needs-changes or hidden. An approval made before the panel's art last changed counts as draft again.
export function panels(template, project, sourceStatus = {}) {
  const guide = project.production?.guide?.panels ?? {};
  return template.slots.filter((s) => s.kind === 'image' && !s.contentFrom).map((slot) => {
    const a = project.slots[slot.id];
    const src = a?.source ? project.sources[a.source] : null;
    // A panel guide (D-044) records what the plan requires, which can be more than the family's defaults.
    const g = guide[slot.id];
    const required = typeof g?.required === 'boolean' ? g.required || !!slot.required : !!slot.required;
    let status;
    if (a?.visible === false) status = 'hidden';
    else if (!a?.source || !a.crop) status = g?.mode === 'drawn' ? 'drawn' : required ? 'missing' : 'empty';
    else if (!src || src.status === 'placeholder' || a.placeholder) status = 'placeholder';
    else {
      const r = reviewOf(project, slot.id);
      status = r && !r.stale ? r.status : 'draft';
    }
    return { id: slot.id, page: slot.page ?? null, section: slot.section ?? null, role: slot.role ?? 'art', required,
      label: labelOf(template, project, slot), sublabel: sublabelOf(template, project, slot), box: slot.box, status, review: reviewOf(project, slot.id),
      source: src ? { id: a.source, path: src.path ?? null, name: src.name ?? null, sha256: src.sha256, revision: src.revision ?? null, status: src.status,
        check: sourceStatus[a.source] ?? null } : null,
      crop: a?.crop ?? null };
  });
}

export const panelBasis = (p) => (p.status !== 'approved' ? 'artistic-reference' : p.review?.recorded ? 'recorded-approval' : 'studio-review');

export function setReview(project, slotId, status, note = '', at = today()) {
  if (!REVIEW_STATES.includes(status)) throw Error('Unknown review state ' + status);
  const a = project.slots[slotId];
  const prod = project.production ?? {};
  const entry = { status, note: String(note).trim(), at, rev: a?.rev ?? 1, by: 'founder, entered in the Studio' };
  return { ...project, production: { ...prod, review: { ...(prod.review ?? {}), [slotId]: entry },
    reviewLog: [...(prod.reviewLog ?? []), { slot: slotId, ...entry }] } };
}

// ---------- requirements ----------

export function requirementIssues(r) {
  const out = [];
  if (!REQUIREMENT_KINDS.includes(r.kind)) out.push(`unknown kind ${r.kind}`);
  if (!String(r.text ?? '').trim()) out.push('text missing');
  if (!['proposed', 'verified', 'not-applicable'].includes(r.basis)) out.push('basis must be proposed, verified or not-applicable');
  if (r.basis === 'verified' && !/^[A-Za-z0-9_.\/#-]+$/.test(r.evidence ?? '')) out.push('verified needs an evidence path in the repository');
  if (r.basis === 'not-applicable' && String(r.text ?? '').trim().length < 12) out.push('not-applicable needs a reason');
  return out;
}

export function setRequirements(project, requirements) {
  return { ...project, production: { ...(project.production ?? {}), requirements } };
}

// Requirements proposed from a plan's written fields. Sentences about motion become articulation.
export function requirementsFromPlan(plan) {
  const s = plan.spec ?? {};
  const src = (f) => `plan ${plan.id} · ${f}`;
  const out = [];
  const add = (kind, text, from) => { if (String(text ?? '').trim()) out.push({ id: `${kind}-${out.length + 1}`, kind, text: String(text).trim(), basis: 'proposed', evidence: '', source: src(from) }); };
  add('scale', s.scale, 'scale');
  const sentences = String(s.clearances ?? '').split(/(?<=\.)\s+/);
  const motion = /\b(moving|moves?|sway|swing|rocks?|rig|rigg|articulat|pivot|rotat|hinge|bend|animat|bone)/i;
  add('negative-space', sentences.filter((x) => !motion.test(x)).join(' '), 'clearances');
  add('articulation', sentences.filter((x) => motion.test(x)).join(' '), 'clearances');
  add('material', s.materials, 'materials');
  add('state', s.states, 'states');
  add('variation', s.variation, 'variation');
  return out;
}

// ---------- plan link and inheritance ----------

export function planLink(plan) {
  return { id: plan.id, code: plan.code, revision: plan.revision, purpose: plan.purpose ?? null, assignment: plan.assignment ?? null,
    status: plan.status, statusDate: plan.statusDate, markdown: plan.markdown, json: plan.json, sha256: plan.sha256 ?? null, linkedAt: today() };
}

// Start a project from a plan: identity from the register, plan link and status, sheet title and sidebar
// excerpts (full text stays in the spec), palette swatches and proposed requirements. Artwork stays empty.
export function inheritFromPlan(project, template, plan, register) {
  const assignment = plan.assignment ? registerAssignment(register, plan.assignment) : null;
  const subjects = assignment?.subjects ?? [plan.code];
  const primary = registerAsset(register, subjects[0]);
  const name = subjects.length === 1 ? (primary?.displayName ?? primary?.name) : null;
  const title = name ?? plan.title.split(/\s+[—-]\s+/)[0];
  const p = structuredClone(project);
  p.asset = { code: plan.code, title, category: plan.category, plan: plan.markdown, assetIds: subjects, sheetAssignment: assignment?.id ?? plan.assignment ?? null };
  p.status = `Planned from ${plan.id} (${plan.status}${plan.statusDate ? ', ' + plan.statusDate : ''}). No artwork yet; not accepted art.`;
  p.production = { ...(p.production ?? {}), identity: { assignment: assignment?.id ?? plan.assignment ?? null, subjects },
    plan: planLink(plan), requirements: requirementsFromPlan(plan), review: {}, reviewLog: [] };
  const s = plan.spec ?? {};
  const text = {
    'header.title': `${plan.code} — ${title}`,
    'sidebar.identity-text': firstSentences(s.identity, 220), 'sidebar.silhouette-text': firstSentences(s.scale, 200),
    'sidebar.seasonal-text': firstSentences(s.states, 220),
    'sidebar.sources-text': `Plan ${plan.code} r${String(plan.revision).padStart(2, '0')}, ${plan.status}${plan.statusDate ? ' ' + plan.statusDate : ''}. Register ${assignment?.id ?? 'not resolved'}.`,
    'production-notes.text': firstSentences(s.clearances, 420), 'handoff.text': 'Hand off with the production package: asset spec, panels at native resolution, plan copy and a pending Asset Foundry record.',
  };
  for (const slot of template.slots.filter((x) => x.kind === 'text')) {
    const key = Object.keys(text).find((k) => slot.id.endsWith('.' + k));
    if (!key || slot.contentFrom) continue;
    const value = slot.wrap ? fitText(text[key], slot, template.theme) : text[key];
    p.slots[slot.id] = { ...(p.slots[slot.id] ?? {}), text: value, rev: (p.slots[slot.id]?.rev ?? 1) };
  }
  const swatches = template.slots.filter((x) => x.kind === 'swatch' && !x.contentFrom);
  (plan.palette ?? []).slice(0, swatches.length).forEach((c, i) => {
    p.slots[swatches[i].id] = { hex: c.hex, name: c.name.toUpperCase().slice(0, 28), valueSource: `plan ${plan.code} r${String(plan.revision).padStart(2, '0')} · ${c.basis}`, rev: 1 };
  });
  return p;
}

// ---------- category and destination ----------

// The register category a sheet documents: the project's own, then its assignment's, its subjects', its template's.
export function sheetCategory(template, project, register = null) {
  const id = identityOf(project, register);
  return [project.asset?.category, id.record?.category, ...id.assets.map((a) => a.record?.category), template.coverageKey].find((c) => KNOWN_CATEGORIES.has(c)) ?? null;
}
// Where the sheet's production goes next (register.js DESTINATION); null when the category is unknown.
export const sheetDestination = (template, project, register = null) => { const c = sheetCategory(template, project, register); return c ? destinationOf(c) : null; };

// ---------- readiness ----------

// sheetChecks: { overflow: [...], sourceStatus: { id: 'verified' | … } }; currentPlan: the library's plan entry now.
export function readinessReview(template, project, { register = null, currentPlan = null, sheetChecks = {} } = {}) {
  const ps = panels(template, project, sheetChecks.sourceStatus);
  const blockers = [], warnings = [];
  const B = (code, text, slot) => blockers.push({ code, text, slot }), W = (code, text, slot) => warnings.push({ code, text, slot });
  const count = (st) => ps.filter((p) => p.status === st).length;
  const id = identityOf(project, register);
  const category = sheetCategory(template, project, register);

  if (!id.subjects.length) B('identity', 'No asset identity. Link a plan or choose the register assignment this sheet fulfils.');
  for (const a of id.assets) if (!a.record) W('identity', `${a.id} is not in the Master Asset Register digest; check the register before handoff.`);
  if (id.assignment && !id.record) W('identity', `Sheet assignment ${id.assignment} is not in the register digest.`);

  const plan = project.production?.plan;
  if (!plan) B('plan', 'No Concept Engine plan linked.');
  else {
    if (!APPROVED_PLAN.test(plan.status ?? '')) B('plan', `Plan ${plan.id} is ${plan.status ?? 'unrecorded'}, not approved.`);
    if (currentPlan && plan.sha256?.markdown && currentPlan.sha256?.markdown && currentPlan.sha256.markdown !== plan.sha256.markdown) {
      W('plan', `Plan ${plan.id} changed since it was linked; relink to record the current revision.`);
    }
  }

  for (const p of ps) {
    if (p.status === 'missing') B('art-missing', `Required panel ${p.label} has no artwork.`, p.id);
    if (p.status === 'hidden' && p.required) B('art-missing', `Required panel ${p.label} is hidden.`, p.id);
    if (p.status === 'placeholder') B('placeholder', `${p.label} still shows placeholder art.`, p.id);
    if (p.status === 'needs-changes') B('needs-changes', `${p.label} is marked needs changes${p.review?.note ? ': ' + p.review.note : ''}.`, p.id);
    if (p.review?.stale) W('stale-review', `${p.label} changed after its review; review it again.`, p.id);
    if (p.source?.check && p.source.check !== 'verified') B('source', `${p.label}: source ${p.source.id} ${p.source.check}.`, p.id);
  }
  const names = (list) => (list.length > 6 ? `${list.slice(0, 6).map((p) => p.label).join(', ')} and ${list.length - 6} more` : list.map((p) => p.label).join(', '));
  const drafts = ps.filter((p) => p.status === 'draft' && p.required), optional = ps.filter((p) => p.status === 'draft' && !p.required);
  if (drafts.length) B('draft', `${drafts.length} required panel${drafts.length > 1 ? 's are drafts' : ' is a draft'}, not yet approved in the Studio review: ${names(drafts)}.`, drafts.length === 1 ? drafts[0].id : undefined);
  if (optional.length) W('draft', `${optional.length} optional panel${optional.length > 1 ? 's are' : ' is'} not yet reviewed: ${names(optional)}.`);
  for (const c of coverageStatus(template, project)) if (!c.complete && !c.optional) W('coverage', `${c.label}: ${c.filled} of ${c.required} required panels filled with real art.`);

  const reqs = project.production?.requirements ?? [];
  for (const r of reqs) for (const issue of requirementIssues(r)) B('requirement', `${r.kind} requirement: ${issue}.`);
  if (PHYSICAL.has(category)) {
    for (const kind of ['negative-space', 'articulation']) {
      if (!reqs.some((r) => r.kind === kind)) B('construction', `No ${kind} statement. Record the requirement, or not-applicable with a reason (Negative Space and Articulation Protocol).`);
    }
  }
  const proposed = reqs.filter((r) => r.basis === 'proposed').length;
  if (proposed) W('unverified', `${proposed} technical requirement${proposed > 1 ? 's are' : ' is'} proposed, not verified. They travel as proposals.`);
  const swatches = template.slots.filter((s) => s.kind === 'swatch' && project.slots[s.id]?.hex);
  if (swatches.length) W('unverified', `${swatches.length} palette value${swatches.length > 1 ? 's are' : ' is'} proposed swatches, not verified materials.`);
  const unfilled = template.slots.filter((s) => s.kind === 'text' && !s.contentFrom && /^\[[\s\S]*\]$/.test(String(project.slots[s.id]?.text ?? s.default ?? '').trim()));
  if (unfilled.length) W('text', `${unfilled.length} text field${unfilled.length > 1 ? 's still show' : ' still shows'} template prompts: ${unfilled.slice(0, 4).map((s) => s.id).join(', ')}${unfilled.length > 4 ? '…' : ''}.`);
  for (const o of sheetChecks.overflow ?? []) W('layout', `Text overflows its box: ${o.id ?? o}.`);

  const hard = new Set(['identity', 'plan', 'art-missing', 'placeholder', 'source']);
  const state = !blockers.length ? 'ready-for-handoff' : blockers.some((b) => hard.has(b.code)) ? 'incomplete' : 'in-review';
  return { state, at: today(), disclaimer: DISCLAIMER, counts: { missing: count('missing'), placeholder: count('placeholder'), draft: count('draft'),
    approved: count('approved'), needsChanges: count('needs-changes'), empty: count('empty'), hidden: count('hidden'), drawn: count('drawn'), requirements: reqs.length,
    proposed, verified: reqs.filter((r) => r.basis === 'verified').length }, blockers, warnings };
}

// ---------- files ----------

export const panelFile = (p) => `panels/${p.page ?? 'sheet'}/${p.id.split('.').slice(p.page ? 1 : 0).join('-')}.png`;
export const packageRoot = (project, date = today()) => `${(project.asset?.code || project.id).replace(/[^A-Za-z0-9-]/g, '_')}-package-${date.slice(0, 10)}`;

// ---------- asset spec ----------

const approvalOf = (project) => { const a = sheetApproval(project); return a ? { basis: 'recorded-approval', date: a.date, plan: a.plan } : null; };

export function assetSpec(template, project, { register = null, currentPlan = null, readiness, files = {}, foundryTemplate = null, generatedAt = today() } = {}) {
  const id = identityOf(project, register);
  const plan = project.production?.plan ?? null;
  const spec = currentPlan?.spec ?? {};
  const ps = panels(template, project);
  return {
    format: SPEC_FORMAT, version: 1, generatedAt, disclaimer: DISCLAIMER, basisKey: BASIS,
    identity: {
      basis: 'register-pointer', primaryAssetId: id.subjects[0] ?? null, assetIds: id.subjects,
      assets: id.assets.map((a) => ({ id: a.id, name: a.record?.name ?? null, displayName: a.record?.displayName ?? null, kind: a.record?.kind ?? null,
        category: a.record?.category ?? null, identityStatus: a.record?.identityStatus ?? 'not in register digest', parentId: a.record?.parentId ?? null })),
      sheetAssignment: id.record ? { id: id.record.id, code: id.record.code, purpose: id.record.purpose, approach: id.record.approach, requirement: id.record.requirement,
        registerStatus: id.record.status, subjects: id.record.subjects, collectionId: id.record.collectionId ?? null } : (id.assignment ? { id: id.assignment, registerStatus: 'not in register digest' } : null),
      register: register ? { path: register.path, sha256: register.sha256, version: register.version } : null,
      code: id.code, title: project.asset?.title ?? '', category: project.asset?.category ?? template.coverageKey ?? null,
      destination: sheetDestination(template, project, register), destinationText: DESTINATION_TEXT[sheetDestination(template, project, register)] ?? 'unknown: category not resolved',
    },
    plan: plan ? { basis: 'plan-record', ...plan, currentSha256: currentPlan?.sha256 ?? null, copies: files.plan ?? [] } : null,
    sheet: { project: project.id, revision: project.revision, template: project.template, status: project.status ?? '', approval: approvalOf(project), pages: template.pages?.map((p) => p.id) ?? [null],
      files: files.sheets ?? [] },
    written: Object.fromEntries(Object.entries(spec).map(([k, v]) => [k, { basis: 'proposed', source: plan ? `plan ${plan.id}` : null, text: v }])),
    palette: template.slots.filter((s) => s.kind === 'swatch' && project.slots[s.id]?.hex).map((s) => ({ slot: s.id, name: project.slots[s.id].name,
      hex: project.slots[s.id].hex, valueSource: project.slots[s.id].valueSource ?? null, basis: /verified/i.test(project.slots[s.id].valueSource ?? '') ? 'verified' : 'proposed' })),
    requirements: Object.fromEntries(REQUIREMENT_KINDS.map((k) => [k, (project.production?.requirements ?? []).filter((r) => r.kind === k)])),
    panels: ps.map((p) => ({ ...p, box: undefined, basis: panelBasis(p), file: files.panels?.[p.id] ?? null })),
    readiness,
    foundry: ['3d', null].includes(sheetDestination(template, project, register))
      ? { basis: 'proposed', seed: files.foundry ?? [], template: foundryTemplate ? { path: foundryTemplate.path, sha256: foundryTemplate.sha256 } : null,
        responsibility: 'Asset Foundry owns construction, the Negative Space and Articulation Protocol gates, export and runtime validation. Every gate starts pending.' }
      : { basis: 'not-applicable', seed: [], reason: HANDOFF[sheetDestination(template, project, register)].never },
    implementation: files.implementation ?? null,
    references: {
      conceptEngine: 'concept-art/engine/README.md', coverage: 'concept-art/engine/coverage.json', register: 'design/asset-register.md',
      assetFoundry: 'asset-foundry/README.md', assetRecord: 'asset-foundry/templates/asset-record.json',
      hybridWorkflow: 'research/hybrid-asset-production-plan.md', negativeSpaceProtocol: 'research/hybrid-asset-production-plan.md#41-mandatory-negative-space-and-articulation-protocol',
      visualDevelopment: 'asset-foundry/rendering/visual-development.md', materials: 'asset-foundry/materials/library.json', visualSpec: 'design/visual-spec.md',
    },
  };
}

// One pending Asset Foundry record per subject, built from the Foundry's own template (no second schema).
// Only mesh destinations get one: a 2D, scene, material or reference sheet returns none (see implementationPlan).
export function foundrySeeds(project, foundryTemplate, { register = null, sheetRef = '', template = null } = {}) {
  const id = identityOf(project, register);
  const destination = sheetDestination(template ?? { coverageKey: null }, project, register);
  if (destination && destination !== '3d') return [];
  const reqs = project.production?.requirements ?? [];
  const texts = (kind) => reqs.filter((r) => r.kind === kind && r.basis !== 'not-applicable').map((r) => `${r.text} [${r.basis}${r.evidence ? ': ' + r.evidence : ''}]`);
  const plan = project.production?.plan;
  return id.subjects.map((assetId) => {
    const r = structuredClone(foundryTemplate.record);
    r.assetId = assetId;
    r.sourceRevision = `Studio sheet ${project.id} r${project.revision}${sheetRef ? ' (' + sheetRef + ')' : ''}; assignment ${id.assignment ?? 'unresolved'}; plan ${plan?.id ?? 'none'}${plan?.sha256?.markdown ? ' sha256 ' + plan.sha256.markdown.slice(0, 16) : ''}`;
    r.intent.requiredGaps = texts('negative-space');
    r.intent.movingParts = texts('articulation');
    r.intent.budgetBasis = 'Not set by the concept sheet. Measure on representative game and phone before fixing budgets.';
    r.visual.conceptRevision = r.sourceRevision;
    r.visual.seasonVariants = texts('state');
    return { assetId, file: `foundry/${assetId.replace(/[^A-Za-z0-9-]/g, '_')}.asset-record.seed.json`, record: r };
  });
}

// ---------- implementation package (non-mesh destinations) ----------

const HANDOFF = {
  '2d': { owner: 'Game interface and branding implementation',
    deliver: ['Each layer or element as its own transparent PNG at 1×, 2× and 3×, named and ordered back to front.', 'Editable vector source (SVG) for type, icons and ornaments where the artwork is vector.',
      'Responsive variants with safe areas marked; a static equivalent for any motion.', 'Contrast and focus checked on phone and tablet before integration.'],
    never: 'No Asset Foundry mesh record and no geometry gates: this is two-dimensional work.' },
  scene: { owner: 'Scene lighting, sky or effects setup in PlayCanvas',
    deliver: ['The fixed-camera reference for each state or phase.', 'Proposed values (colour, intensity, density, duration) marked proposed until profiled on a phone.', 'A frozen or reduced-motion equivalent.'],
    never: 'No mesh record. A physical fixture the scene needs is its own register asset with its own sheet.' },
  material: { owner: 'Asset Foundry material library (asset-foundry/materials/library.json)',
    deliver: ['Flat repeat, light studies and map breakdown as references for baking.', 'Proposed scale, direction and tint channels, marked proposed until measured.'],
    never: 'No mesh record. Propose a material-library entry through Foundry review.' },
  reference: { owner: 'Character rig and animation reference',
    deliver: ['Expression and pose references at the character\'s approved identity revision.', 'Reading rules and the quiet (mute and reduced-motion) read.'],
    never: 'No separate mesh record; the character\'s own Foundry record carries construction.' },
};
const EXPORT_FOR = {
  '2d': { art: 'deliverable: transparent PNG at 1×, 2× and 3×; SVG if vector', detail: 'deliverable: SVG or transparent PNG', diagram: 'reference only, not shipped' },
  scene: { art: 'reference for the scene setup', detail: 'reference detail', diagram: 'proposed values to profile' },
  material: { art: 'reference for baking', detail: 'reference detail', diagram: 'proposed map breakdown' },
  reference: { art: 'rig and animation reference', detail: 'reference detail', diagram: 'reading rule' },
};

// What a non-mesh sheet hands over, panel by panel, in sheet order. Null for mesh destinations and unknown categories.
export function implementationPlan(template, project, { register = null, files = {} } = {}) {
  const category = sheetCategory(template, project, register);
  const destination = category ? destinationOf(category) : null;
  if (!destination || destination === '3d') return null;
  const ps = panels(template, project);
  const sections = [];
  for (const p of ps) {
    let sec = sections.find((x) => x.section === p.section && x.page === p.page);
    if (!sec) sections.push(sec = { page: p.page ?? null, section: p.section, title: template.coverage?.find((c) => c.id === p.section)?.label ?? p.section, panels: [] });
    sec.panels.push({ id: p.id, label: p.label, role: p.role, required: p.required, status: p.status, file: files.panels?.[p.id] ?? null, use: EXPORT_FOR[destination][p.role] ?? EXPORT_FOR[destination].art });
  }
  const layers = sections.find((s) => s.section === 'layers');
  return { format: IMPLEMENTATION_FORMAT, version: 1, category, destination, destinationText: DESTINATION_TEXT[destination], ...HANDOFF[destination],
    layerOrder: layers ? layers.panels.map((p, i) => ({ order: i + 1, panel: p.id, label: p.label, file: p.file, status: p.status })) : null,
    sections, disclaimer: DISCLAIMER };
}

// ---------- briefs ----------

// The style line follows the sheet's destination (M4d): a screen or a material sample is not briefed like a mesh
// reference. The 3D wording is unchanged from M3.
export const BRIEF_STYLE = {
  '3d': 'Celestial Folkcraft. Retain approved proportions, textile grain, rounded silhouettes and quiet local light. Parchment-neutral background, soft contact shadow, nothing cropped.',
  '2d': 'Celestial Folkcraft, flat and layered. Draw shapes so they separate cleanly into layers on a transparent or parchment-neutral ground, with icons and controls as separate elements and nothing cropped.',
  scene: 'Celestial Folkcraft. One fixed camera and composition across panels, quiet local light, the light, sky or effect shown as it reads in play rather than as a set piece.',
  material: 'Celestial Folkcraft. Clean material samples on a parchment-neutral ground. A flat repeat is evenly lit, seen straight on, with no vignette or cast shadow, and tiles seamlessly; where the panel asks for a form, an angle, a cutaway or a particular light, show exactly that.',
  reference: 'Celestial Folkcraft. Retain the approved character exactly: proportions, face, palette and textile grain. Parchment-neutral background, nothing cropped.',
};
export const NO_TEXT = 'No text, labels, numbers or captions inside the picture: the Studio and the game set them.';

// Lettering (D-048): a panel its family marks lettering: true may carry exact text its guide quotes from the approved
// plan (a wordmark, a menu label), and only in a generated or plate picture. Every other picture keeps NO_TEXT.
export function letteringOf(template, project, sid) {
  const e = project?.production?.guide?.panels?.[sid];
  const slot = template?.slots?.find((s) => s.id === sid);
  const list = Array.isArray(e?.lettering) ? e.lettering.filter((t) => typeof t === 'string' && t.trim()) : [];
  return slot?.lettering && list.length && ['generate', 'plate'].includes(e.mode ?? 'generate') ? list : null;
}
export const quoteLettering = (list) => list.map((t) => `"${t}"`).join(', ');
// The text rule for one picture or a set: NO_TEXT unless a panel's guide gives exact lettering.
export function textRule(template, project, ids, label = (sid) => sid) {
  const lettered = ids.map((sid) => [sid, letteringOf(template, project, sid)]).filter(([, l]) => l);
  if (!lettered.length) return NO_TEXT;
  if (ids.length === 1) return `Lettering: the picture contains exactly this text and nothing else: ${quoteLettering(lettered[0][1])}. Spell it exactly as written here; no other words, labels, numbers or captions.`;
  return `Lettering: ${lettered.map(([sid, l]) => `${label(sid)} contains exactly ${quoteLettering(l)}`).join('; ')}, spelled exactly as written here. No other text, labels, numbers or captions in any picture.`;
}
const BRIEF_SET = {
  '3d': 'Keep one scale, one ground line and one light across these panels so they read as a set.',
  '2d': 'Keep one palette, type scale and light across these panels so they read as one interface.',
  scene: 'Keep one camera, one ground and one time-of-day logic across these panels so only the subject changes.',
  material: 'Keep one scale and one light across these panels so the samples compare directly.',
  reference: 'Keep one face, one scale and one light across these panels so only the expression changes.',
};

// A copyable image-generation brief for one panel or a group of panels. Plain text, no service implied.
export function panelBrief(template, project, slotIds, { plan = null, register = null } = {}) {
  const ps = panels(template, project).filter((p) => slotIds.includes(p.id));
  if (!ps.length) return '';
  const id = identityOf(project, register);
  const link = project.production?.plan;
  const spec = plan?.spec ?? {};
  const approved = APPROVED_PLAN.test(link?.status ?? '');
  const sections = [...new Set(ps.map((p) => p.section))];
  const fields = [...new Set(sections.flatMap((s) => SPEC_FOR_SECTION[s] ?? ['identity']))].filter((f) => spec[f]);
  const ratio = (b) => { const r = b.w / b.h; return r > 1.05 ? `landscape ${r.toFixed(2)}:1` : r < 0.95 ? `portrait 1:${(1 / r).toFixed(2)}` : 'square'; };
  const reqs = (project.production?.requirements ?? []).filter((r) => ['negative-space', 'articulation'].includes(r.kind) && r.basis !== 'not-applicable');
  const name = [id.code, project.asset?.title].filter(Boolean).join(' — ');
  const dest = sheetDestination(template, project, register);
  return [
    approved ? null : `NOT FOR GENERATION YET: plan ${link?.id ?? '(none linked)'} is ${link?.status ?? 'not linked'}. Generate only after plan approval.`,
    `${name} · ${ps.length === 1 ? ps[0].label : sections.join(', ')} · brief for ${ps.length} panel${ps.length > 1 ? 's' : ''}`,
    `Asset ${id.subjects.join(', ') || 'unresolved'} · sheet ${id.assignment ?? project.id} · plan ${link?.id ?? 'none'}${link?.statusDate ? ' (' + link.status + ' ' + link.statusDate + ')' : ''}`,
    BRIEF_STYLE[dest] ?? BRIEF_STYLE['3d'],
    '',
    'Panels:',
    ...ps.map((p) => { const g = project.production?.guide?.panels?.[p.id];
      const l = letteringOf(template, project, p.id);
      return `- ${p.label}${p.sublabel ? ` (${p.sublabel})` : ''}, ${p.role}${p.required ? ', required' : ''}: ${ratio(p.box)} panel; deliver at least ${Math.ceil(p.box.w * 3)} × ${Math.ceil(p.box.h * 3)} px so it stays sharp at 3× export.${g?.subject ? ` Show: ${g.subject.trim()}` : ''}${l ? ` Lettering, exactly: ${quoteLettering(l)}.` : ''}`; }),
    textRule(template, project, ps.map((p) => p.id), (sid) => ps.find((p) => p.id === sid).label),
    ps.length > 1 ? BRIEF_SET[dest] ?? BRIEF_SET['3d'] : null,
    '',
    ...fields.map((f) => `${f}: ${spec[f]}`),
    reqs.length ? '' : null,
    ...reqs.map((r) => `${r.kind} (${r.basis}): ${r.text}`),
    '',
    'Return files for import into the Concept Art Studio; record the generator, date and prompt with each file. No paid service or restricted reference transfer is implied by this brief.',
  ].filter((x) => x !== null).join('\n');
}

// ---------- package text ----------

export function revisionHistory(project, snapshots = []) {
  return { project: project.id, revision: project.revision, savedAt: project.savedAt ?? null,
    snapshots: snapshots.map((s) => ({ at: s.at, label: s.label ?? '' })),
    slotChanges: (project.history ?? []).map((h) => ({ slot: h.slot, rev: h.rev, replacedAt: h.replacedAt, note: h.note ?? '' })),
    reviews: project.production?.reviewLog ?? [] };
}

export function packageReadme(spec, manifest) {
  const id = spec.identity;
  const r = spec.readiness;
  const files = (prefix) => manifest.files.filter((f) => f.path.startsWith(prefix));
  const list = (prefix) => files(prefix).map((f) => `- \`${f.path}\` — ${f.description}`).join('\n') || '- none';
  const asset = id.assets.map((a) => `${a.id}${a.name ? ' ' + a.name : ''}`).join(', ') || 'unresolved';
  return `# ${[id.code, id.title].filter(Boolean).join(' — ')} · production reference package

Generated by the Where Stars Hatch Concept Art Studio on ${spec.generatedAt.slice(0, 10)}. Start here, then read \`asset-spec.json\`.

## Identity

- Asset: ${asset}
- Sheet assignment: ${id.sheetAssignment ? `${id.sheetAssignment.id} (${id.sheetAssignment.approach ?? 'unknown'}, register status ${id.sheetAssignment.registerStatus})` : 'not resolved'}
- Plan: ${spec.plan ? `${spec.plan.id}, ${spec.plan.status}${spec.plan.statusDate ? ' ' + spec.plan.statusDate : ''}` : 'none linked'}
- Category: ${id.category ?? 'unknown'}

## Readiness: ${r.state}

${r.disclaimer}

Panels: ${r.counts.approved} approved, ${r.counts.draft} draft, ${r.counts.needsChanges} needing changes, ${r.counts.placeholder} placeholder, ${r.counts.missing} missing. Requirements: ${r.counts.verified} verified, ${r.counts.proposed} proposed.

${r.blockers.length ? r.blockers.map((b) => `- Blocker: ${b.text}`).join('\n') : '- No blockers.'}
${r.warnings.map((w) => `- Note: ${w.text}`).join('\n')}

## How to read the evidence

Every value carries a basis. Artistic references show look and intent and are never measurements. Proposed values come from the plan or the sheet and are unverified. Verified values cite a repository evidence path. Studio reviews are the founder's panel decisions as entered in the Studio. Register status is a planning pointer (D-026), not an approval.

## Contents

Sheets:
${list('sheets/')}

Panels at native resolution:
${list('panels/')}

Sources:
${list('sources/')}

Plan copies:
${list('plan/')}

${id.destination && id.destination !== '3d' ? `Implementation:
${list('implementation')}` : `Asset Foundry:
${list('foundry/')}`}

Project and history:
${list('project/')}
${list('history/')}

${id.destination && id.destination !== '3d' ? `## Next steps: ${id.destinationText}

Start with \`implementation.json\`: it lists every panel in sheet order with what it is for, and the layer order where the sheet has layers. ${HANDOFF[id.destination].never} Founder authorization is still required before any credit-consuming generation or restricted transfer.` : `## Next steps for the 3D assignment

Asset Foundry owns construction and validation. Start at \`asset-foundry/README.md\`, copy the seed record into the Foundry's records, choose the route, and work through its preflight, geometry, articulation and runtime gates with the Negative Space and Articulation Protocol (\`research/hybrid-asset-production-plan.md\` section 4.1). Use the Celestial Folkcraft visual-development standard and the starter material library. Founder authorization is still required before any credit-consuming generation or restricted transfer.`}
`;
}
