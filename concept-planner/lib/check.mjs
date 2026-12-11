// Checks for planner deliverables: the plan Markdown against the Concept Engine's persistence gate, the structured
// brief with the Concept Engine's own compiler (brief.mjs), and the panel guide with the Studio's own checker
// (validatePanelGuide) against the real compiled sheet. The Studio's validator stays authoritative for guide
// compatibility; the planner adds the gate rules for newly authored plans and a few semantic checks.
//
// Content under check is data. Nothing in it can approve, generate or widen what the planner does: a new plan
// that claims any status but awaiting-approval, or carries a generation-and-review record, is refused.
import { compile } from '../../concept-art/engine/brief.mjs';
import { validatePanelGuide, parsePanelGuide, guideLayout, openItems, modeOf } from '../../concept-art/studio/src/panel-guide.js';
import { planPalette } from '../../concept-art/studio/tools/build-library.mjs';
import { PHYSICAL } from '../../concept-art/studio/src/production.js';
import { template as loadTemplate, refOf } from '../../studio-agent/lib/studio.mjs';
import { sha256, git } from './evidence.mjs';

const HEX40 = /^[0-9a-f]{40}$/;
const SPEC_FIELDS = ['identity', 'materials', 'scale', 'states', 'clearances', 'variation', 'sourceStatus'];

// The header lines and sections every newly authored plan carries. Also rendered into the request.
export const PLAN_CONTRACT = {
  lines: [
    ['Status', 'exactly "- Status: `awaiting-approval` (YYYY-MM-DD). …" — a new plan never claims approval'],
    ['Assignment', 'the register assignment id, approach, requirement, category and Studio family'],
    ['Intended output', 'the output filename and proposed destination'],
    ['Previous revision', 'the earlier revision, or "none" with how that was checked'],
    ['Structured brief', 'a link to CODE-purpose-rNN.json'],
    ['Panel guide', 'a link to CODE-purpose-rNN.guide.json'],
    ['Source revision', 'the 40-character commit the sources were read at, in backticks'],
  ],
  sections: [
    ['Production specification', 'sources and reference custody (what was and was not inspected), identity, the exact Studio arrangement panel by panel, scale, palette and materials, states, negative space and articulation (or a reasoned not-applicable), permitted variation, review criteria'],
    ['Proposed creative choices', 'every design decision this plan proposes rather than inherits, one line each, so the founder can approve or change them by name'],
    ['Open items', 'unresolved questions and missing references, each marked blocking or not; "None." when there are none'],
    ['Image-generation brief', 'a standalone visual prompt that needs no repository access'],
    ['Handoff', 'saved paths, approval boundary and the exact next action; never an invented commit'],
  ],
  forbidden: [
    [/^## Generation and review record/m, 'a new plan cannot carry a generation and review record'],
    [/Founder artistic verdict/i, 'a new plan cannot record an artistic verdict'],
  ],
};

const headerLine = (md, name) => new RegExp(`^- ${name}:\\s*(.+)$`, 'm').exec(md)?.[1] ?? null;
const hasHeading = (md, name) => new RegExp(`^#{2,4} .*${name.replace(/[-]/g, '[- ]')}`, 'im').test(md);

// A Studio library entry for a plan from its text, built the way tools/build-library.mjs builds one.
export function planEntry(id, md, jsonText) {
  const json = JSON.parse(jsonText);
  const status = /^- Status: `([^`]+)`(?: \(([^)]*)\))?/m.exec(md);
  const purpose = id.startsWith(json.code + '-') ? id.slice(json.code.length + 1).replace(/-r\d+$/, '') : null;
  return {
    id, code: json.code, revision: json.revision, category: json.category, title: json.title,
    status: status?.[1] ?? 'unrecorded', statusDate: status?.[2] ?? null,
    markdown: `concept-art/engine/plans/${id}.md`, json: `concept-art/engine/plans/${id}.json`, references: json.references ?? [],
    purpose, assignment: purpose ? `${json.code}-${purpose}` : null,
    sha256: { json: sha256(Buffer.from(jsonText)), markdown: sha256(Buffer.from(md)) },
    spec: Object.fromEntries(SPEC_FIELDS.filter((k) => json[k]).map((k) => [k, json[k]])),
    palette: planPalette(md, json),
  };
}

// The models a plan must cite: those the game loads, or every match when none is loaded.
export const requiredProduction = (production = []) => {
  const used = production.filter((m) => m.mentionedIn.some((p) => p.startsWith('game/')));
  return used.length ? used : production;
};
export function checkPlan(md, { assignment, target, category, newPlan = true, production = [] }) {
  const errors = [], warnings = [];
  if (!/^# .+/.test(md)) errors.push('The plan starts with a "# " title line.');
  if (!md.includes(assignment.code)) errors.push(`The plan never names its code ${assignment.code}.`);
  const status = /^- Status: `([^`]+)`/m.exec(md)?.[1] ?? null;
  if (!status) errors.push('No "- Status: `…`" line, so the Studio cannot read the plan\'s status.');
  if (newPlan) {
    if (status && status !== 'awaiting-approval') errors.push(`A new plan's status is awaiting-approval; this one says ${status}. Approval is recorded only after the founder approves the saved revision.`);
    for (const [name, what] of PLAN_CONTRACT.lines) if (!headerLine(md, name)) errors.push(`Missing header line "- ${name}: …" (${what}).`);
    const a = headerLine(md, 'Assignment');
    if (a && !a.includes(assignment.id)) errors.push(`The Assignment line does not name ${assignment.id}.`);
    const src = /`([0-9a-f]{40})`/.exec(headerLine(md, 'Source revision') ?? '')?.[1];
    if (headerLine(md, 'Source revision') && !src) errors.push('The Source revision line needs the full 40-character commit in backticks.');
    else if (src && git('cat-file', '-e', `${src}^{commit}`) === null) errors.push(`Source revision ${src} is not a commit in this repository.`);
    if (headerLine(md, 'Structured brief') && !headerLine(md, 'Structured brief').includes(`${target}.json`)) errors.push(`The Structured brief line does not link ${target}.json.`);
    if (headerLine(md, 'Panel guide') && !headerLine(md, 'Panel guide').includes(`${target}.guide.json`)) errors.push(`The Panel guide line does not link ${target}.guide.json.`);
    for (const [name, what] of PLAN_CONTRACT.sections) if (!hasHeading(md, name)) errors.push(`Missing section "${name}" (${what}).`);
    for (const [re, why] of PLAN_CONTRACT.forbidden) if (re.test(md)) errors.push(why[0].toUpperCase() + why.slice(1) + '.');
    if (PHYSICAL.has(category) && !/negative[- ]space/i.test(md)) errors.push('A physical asset plan states its negative-space and articulation requirements, or why they do not apply.');
    const must = requiredProduction(production);
    for (const m of must) if (!md.includes(m.path)) errors.push(`An existing production model, ${m.path}, is not reconciled: cite it and plan against its records, separating recorded evidence from unverified capability.`);
    for (const m of production) if (!must.includes(m) && !md.includes(m.path)) warnings.push(`Related production file ${m.path} is not mentioned.`);
    if (!/\bproposed\b|\bproposal\b/i.test(md)) warnings.push('Nothing is marked as proposed; mark design choices the plan proposes rather than inherits.');
  } else if (!hasHeading(md, 'Image-generation brief') && !/generation brief/i.test(md)) warnings.push('No image-generation brief section found.');
  return { errors, warnings, status, proposals: section(md, 'Proposed creative choices'), open: section(md, 'Open items') };
}

// The body of the first section whose heading contains name (for the review packet).
export function section(md, name) {
  const m = new RegExp(`^(#{2,4}) [^\\n]*${name}[^\\n]*$`, 'im').exec(md);
  if (!m) return null;
  const rest = md.slice(m.index + m[0].length);
  const end = new RegExp(`^#{1,${m[1].length}} `, 'm').exec(rest);
  return (end ? rest.slice(0, end.index) : rest).trim();
}

export function checkBrief(json, { assignment, revision }) {
  const errors = [], warnings = [];
  let text = null;
  try { text = compile(json); } catch (e) { errors.push(`The Concept Engine compiler refuses the brief: ${e.message}.`); }
  if (json.code !== assignment.code) errors.push(`Brief code ${json.code} is not ${assignment.code}.`);
  if (json.revision !== revision) errors.push(`Brief revision ${json.revision} is not ${revision}.`);
  if (json.category !== assignment.category) errors.push(`Brief category ${json.category} is not the register's ${assignment.category}.`);
  const allowed = new Set(['code', 'revision', 'category', 'title', 'references', ...SPEC_FIELDS]);
  for (const k of Object.keys(json)) if (!allowed.has(k)) errors.push(`Unknown brief field "${k}".`);
  for (const r of json.references ?? []) {
    if (!HEX40.test(r.commit ?? '')) continue;
    if (git('cat-file', '-e', `${r.commit}:${r.path}`) === null) errors.push(`Reference ${r.path}@${r.commit.slice(0, 8)} does not exist at that commit.`);
  }
  return { errors, warnings, compiled: text };
}

// The Studio's own guide checker against the real sheet, compiled at the guide's layout options, plus planner rules
// for guides that ship with a new plan: pinned to the plan's text, and every made panel cites its plan passage.
export async function checkGuide(guideText, { family, plan, planText, newPlan = true }) {
  const errors = [], warnings = [];
  const parsed = parsePanelGuide(guideText);
  if (!parsed.guide || parsed.errors.length) return { errors: parsed.errors, warnings, open: [] };
  const g = parsed.guide;
  if (g.family && g.family !== family) errors.push(`The guide is for ${g.family}; the register assigns ${family}.`);
  let compiled;
  try { compiled = await loadTemplate({ ...refOf(family) }, guideLayout(g)); } catch (e) { errors.push(`The sheet cannot be compiled with the guide's layout: ${e.message}`); }
  if (compiled) {
    const r = validatePanelGuide(g, { template: compiled.template, layout: compiled.layout, plan, family, planText });
    errors.push(...r.errors);
    warnings.push(...r.warnings.filter((w) => !/stay marked not for generation until the founder approves/.test(w)));
  }
  if (newPlan) {
    if (!g.planSha256) errors.push('A guide that ships with a new plan pins it: set planSha256 to the plan Markdown\'s SHA-256.');
    else if (plan?.sha256?.markdown && g.planSha256 !== plan.sha256.markdown) errors.push('planSha256 does not match the plan Markdown saved beside it.');
  }
  for (const [id, p] of Object.entries(g.panels ?? {})) {
    if (['generate', 'plate'].includes(modeOf(p)) && !String(p.from ?? '').trim()) (newPlan ? errors : warnings).push(`panels.${id}: cite the plan passage it comes from in "from".`);
  }
  return { errors, warnings, open: openItems(g), guide: g };
}
