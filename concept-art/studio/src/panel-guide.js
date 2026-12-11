// Panel guides (D-044): the per-panel organization of an approved Concept Engine plan, kept beside the plan as
// CODE-purpose-rNN.guide.json or pasted from any chat. A guide says, for each picture panel, what it is for, what
// it shows, how it is made and what it must match. The Studio adds what only it knows (geometry, generator canvas,
// palette, canonical context) and compiles every prompt the same way on every device and in the agent.
// Pure and DOM-free. A guide is data: it is parsed as JSON and never executed. It cannot approve, lock or review.
import { panels, identityOf, sheetDestination, APPROVED_PLAN, inheritFromPlan, BRIEF_STYLE, textRule, quoteLettering } from './production.js';
import { paletteOf } from './batch.js';
import { layoutControls } from './layout.js';
import { sizeOptions, parseSize } from './sunburst-cost.js';

export const PANEL_GUIDE_FORMAT = 'wsh-studio-panel-guide';
export const PANEL_GUIDE_VERSION = 1;
export const MODES = ['generate', 'plate', 'drawn', 'supplied', 'hidden'];
export const DRAWN_KINDS = ['ruler', 'none'];
export const EXPORT_SCALE = 3; // the Studio's sharp export scale; minimum source pixels are 3× the panel box
export const GUIDE_MAX = 256 * 1024;
export const PROVIDERS = { chatgpt: 'ChatGPT', sunburst: 'Sunburst', other: 'Another generator' };
// What ChatGPT's in-chat generator makes. Another generator is assumed to make the same until known otherwise.
const FIXED_CANVASES = [[1024, 1024], [1536, 1024], [1024, 1536]];
export const STATES = {
  'needs-guidance': 'Needs guidance', 'generation-ready': 'Generation ready', 'artwork-in-progress': 'Artwork in progress', 'review-ready': 'Review ready',
};

// ---------- shape ----------

const STR = 'string', NUM = 'number', BOOL = 'boolean', OBJ = 'object', ARR = 'array';
const SHAPE = {
  top: { format: STR, version: NUM, plan: STR, planSha256: STR, family: STR, layout: OBJ, author: STR, notes: STR, consistency: STR,
    text: OBJ, swatches: 'swatches', references: ARR, groups: OBJ, panels: OBJ, open: ARR },
  layout: { counts: OBJ, hiddenSections: ARR, hiddenPages: ARR, rowWeights: OBJ },
  reference: { id: STR, path: STR, role: STR, required: BOOL, note: STR },
  group: { subject: STR, purpose: STR, from: STR, panels: ARR },
  panel: { label: STR, sublabel: STR, required: BOOL, mode: STR, group: STR, drawn: OBJ, purpose: STR, from: STR, subject: STR,
    match: ARR, references: ARR, exclude: STR, order: NUM, note: STR, lettering: ARR },
  drawn: { kind: STR, marks: ARR, unit: STR, text: STR },
  open: { text: STR, blocking: BOOL },
  swatch: { name: STR, hex: STR, valueSource: STR },
};
export const LETTERING_MAX = { strings: 12, length: 80 };
const LIMIT = { label: 60, sublabel: 90, subject: 3000, purpose: 600, consistency: 2000, other: 4000 };
const kindOf = (v) => (Array.isArray(v) ? ARR : v === null ? 'null' : typeof v);

function fields(obj, shape, path, errors) {
  if (kindOf(obj) !== OBJ) { errors.push(`${path} must be an object`); return false; }
  for (const [k, v] of Object.entries(obj)) {
    const want = shape[k];
    if (!want) { errors.push(`${path}.${k} is not a guide field`); continue; }
    if (want === 'swatches') { if (v !== 'plan' && kindOf(v) !== OBJ) errors.push(`${path}.${k} must be "plan" or an object of swatches`); continue; }
    if (kindOf(v) !== want) { errors.push(`${path}.${k} must be ${want === ARR ? 'a list' : want === OBJ ? 'an object' : 'a ' + want}`); continue; }
    if (want === STR) {
      const max = LIMIT[k] ?? LIMIT.other;
      if (v.length > max) errors.push(`${path}.${k} is ${v.length} characters; the limit is ${max}`);
    }
  }
  return true;
}

// Structure only: field names, types and lengths. Unknown fields are refused so a typo never silently does nothing.
export function checkGuideShape(g) {
  const errors = [];
  if (!fields(g, SHAPE.top, 'guide', errors)) return errors;
  if (g.format !== PANEL_GUIDE_FORMAT) errors.push(`guide.format must be "${PANEL_GUIDE_FORMAT}"`);
  if (g.version !== PANEL_GUIDE_VERSION) errors.push(`guide.version must be ${PANEL_GUIDE_VERSION}`);
  if (!g.plan) errors.push('guide.plan must name the approved plan, for example "COL-008-overview-r01"');
  if (!g.panels || !Object.keys(g.panels).length) errors.push('guide.panels must describe at least one panel');
  if (g.layout) fields(g.layout, SHAPE.layout, 'guide.layout', errors);
  (g.references ?? []).forEach((r, i) => { if (fields(r, SHAPE.reference, `guide.references[${i}]`, errors) && (!r.id || !r.path)) errors.push(`guide.references[${i}] needs an id and a path`); });
  for (const [id, gr] of Object.entries(g.groups ?? {})) fields(gr, SHAPE.group, `guide.groups.${id}`, errors);
  for (const [id, p] of Object.entries(g.panels ?? {})) {
    if (!fields(p, SHAPE.panel, `guide.panels.${id}`, errors)) continue;
    if (p.mode && !MODES.includes(p.mode)) errors.push(`guide.panels.${id}.mode must be one of ${MODES.join(', ')}`);
    if (p.drawn) fields(p.drawn, SHAPE.drawn, `guide.panels.${id}.drawn`, errors);
    if (Array.isArray(p.lettering)) {
      if (p.lettering.length > LETTERING_MAX.strings) errors.push(`guide.panels.${id}.lettering has ${p.lettering.length} entries; the limit is ${LETTERING_MAX.strings}`);
      p.lettering.forEach((t, i) => { if (typeof t !== STR || !t.trim() || t.length > LETTERING_MAX.length) errors.push(`guide.panels.${id}.lettering[${i}] must be text of 1 to ${LETTERING_MAX.length} characters`); });
    }
  }
  (g.open ?? []).forEach((o, i) => { if (typeof o !== STR) fields(o, SHAPE.open, `guide.open[${i}]`, errors); });
  if (kindOf(g.swatches) === OBJ) for (const [id, s] of Object.entries(g.swatches)) fields(s, SHAPE.swatch, `guide.swatches.${id}`, errors);
  for (const [id, t] of Object.entries(g.text ?? {})) if (typeof t !== STR) errors.push(`guide.text.${id} must be text`);
  return errors;
}

// Read a guide from pasted or downloaded text. Chats often wrap JSON in a code fence or a sentence; both are
// tolerated. Nothing in the text is ever run.
export function parsePanelGuide(text) {
  let s = String(text ?? '').trim();
  if (s.length > GUIDE_MAX) return { guide: null, errors: [`The guide is ${s.length.toLocaleString()} characters; the limit is ${GUIDE_MAX.toLocaleString()}.`] };
  const fence = /```[a-z]*\s*([\s\S]*?)```/i.exec(s);
  if (fence) s = fence[1].trim();
  const a = s.indexOf('{'), b = s.lastIndexOf('}');
  if (a < 0 || b < a) return { guide: null, errors: ['No guide found. Paste the whole guide, from its first { to its last }.'] };
  let guide;
  try { guide = JSON.parse(s.slice(a, b + 1)); } catch (e) { return { guide: null, errors: [`The guide is not valid JSON: ${e.message}. Ask the chat to send it again as one JSON block.`] }; }
  return { guide, errors: checkGuideShape(guide) };
}

// The approved plan's full text, fetched only when a guide quotes lettering, so validation can check it word for word.
// fetchText(path) returns the text or throws; offline, validation falls back to the plan's indexed brief and spec.
export async function letteringPlanText(g, plan, fetchText) {
  if (!plan?.markdown || !Object.values(g?.panels ?? {}).some((p) => Array.isArray(p?.lettering) && p.lettering.length)) return '';
  try { return (await fetchText(plan.markdown)) ?? ''; } catch { return ''; }
}

export const openItems = (g) => (g?.open ?? []).map((o) => (typeof o === 'string' ? { text: o, blocking: false } : { blocking: !!o.blocking, text: o.text ?? '' }));
export const modeOf = (gp) => gp?.mode ?? 'generate';
export const guideOf = (project) => project?.production?.guide ?? null;

// The sheet's layout options a guide asks for (template options).
export function guideLayout(g) {
  const l = g?.layout ?? {};
  return Object.fromEntries(['counts', 'hiddenSections', 'hiddenPages', 'rowWeights'].filter((k) => l[k] !== undefined).map((k) => [k, structuredClone(l[k])]));
}

// ---------- validation against the sheet ----------

// template: compiled with the guide's layout options; layout: the family's layout source (for its controls);
// plan: the library's plan entry; family: the family key the plan's assignment resolves to; artwork: library art.
// Every string in a plan entry, for checking that lettering quotes the approved plan exactly.
const planStrings = (v) => (typeof v === STR ? [v] : Array.isArray(v) ? v.flatMap(planStrings) : v && typeof v === OBJ ? Object.values(v).flatMap(planStrings) : []);

export function validatePanelGuide(g, { template, layout = null, plan = null, family = null, artwork = null, planText = '' } = {}) {
  const errors = checkGuideShape(g), warnings = [];
  if (errors.length && kindOf(g) !== OBJ) return { errors, warnings };
  if (!plan) errors.push(`Plan ${g.plan} is not in this Studio build.`);
  else {
    if (g.plan !== plan.id) errors.push(`This guide is for ${g.plan}, not ${plan.id}.`);
    if (!APPROVED_PLAN.test(plan.status ?? '')) warnings.push(`Plan ${plan.id} is ${plan.status}; its prompts stay marked not for generation until the founder approves it.`);
    if (g.planSha256 && plan.sha256?.markdown && g.planSha256 !== plan.sha256.markdown) warnings.push(`Plan ${plan.id} has changed since this guide was written (its text checksum differs). Check the guide still matches it.`);
  }
  const key = template ? `${template.id}@${template.revision}` : null;
  if (g.family && family && g.family !== family) errors.push(`The guide is for the ${g.family} family; this plan's sheet uses ${family}.`);
  else if (g.family && key && g.family !== key) errors.push(`The guide is for the ${g.family} family; this sheet uses ${key}.`);

  if (layout && g.layout) {
    const c = layoutControls(layout);
    for (const [id, n] of Object.entries(g.layout.counts ?? {})) {
      const ctl = c.counts.find((x) => x.id === id);
      if (!ctl) errors.push(`layout.counts.${id}: this family has no repeating section called ${id} (it has ${c.counts.map((x) => x.id).join(', ') || 'none'}).`);
      else if (!Number.isInteger(n) || n < ctl.min || n > ctl.max) errors.push(`layout.counts.${id} must be a whole number from ${ctl.min} to ${ctl.max}.`);
    }
    for (const id of g.layout.hiddenSections ?? []) if (!c.sections.some((x) => x.id === id)) errors.push(`layout.hiddenSections: ${id} is not an optional section of this family.`);
    for (const id of g.layout.hiddenPages ?? []) if (!c.pages.some((x) => x.id === id)) errors.push(`layout.hiddenPages: ${id} is not an optional page of this family.`);
    for (const [id, w] of Object.entries(g.layout.rowWeights ?? {})) {
      if (!c.rows.some((x) => x.id === id)) errors.push(`layout.rowWeights: this family has no row called ${id}.`);
      else if (typeof w !== NUM || w < 0.2 || w > 5) errors.push(`layout.rowWeights.${id} must be a number from 0.2 to 5.`);
    }
  }
  if (!template) return { errors, warnings };

  const images = new Map(template.slots.filter((s) => s.kind === 'image' && !s.contentFrom).map((s) => [s.id, s]));
  const texts = new Set(template.slots.filter((s) => s.kind === 'text' && !s.contentFrom).map((s) => s.id));
  const swatchIds = new Set(template.slots.filter((s) => s.kind === 'swatch' && !s.contentFrom).map((s) => s.id));
  const refIds = new Set((g.references ?? []).map((r) => r.id));
  const gp = g.panels ?? {};
  const sample = [...images.keys()].slice(0, 4).join(', ');
  for (const [id, p] of Object.entries(gp)) {
    const slot = images.get(id);
    if (!slot) { errors.push(`panels.${id} is not a picture panel on this sheet (panels look like ${sample}).`); continue; }
    const m = modeOf(p);
    if (m === 'generate' && !p.subject?.trim()) errors.push(`panels.${id}: a generated panel needs a subject saying what it shows.`);
    if (m === 'plate') {
      if (!p.group) errors.push(`panels.${id}: a plate panel names its group.`);
      else if (!g.groups?.[p.group]) errors.push(`panels.${id}: group ${p.group} is not in guide.groups.`);
      else if (!(g.groups[p.group].panels ?? []).includes(id)) errors.push(`panels.${id}: group ${p.group} does not list this panel.`);
      if (!p.subject?.trim()) errors.push(`panels.${id}: a plate panel needs a subject saying what its cell shows.`);
    } else if (p.group) warnings.push(`panels.${id}: group is ignored unless the mode is plate.`);
    if (m === 'drawn' && !DRAWN_KINDS.includes(p.drawn?.kind)) errors.push(`panels.${id}: a drawn panel needs drawn.kind, one of ${DRAWN_KINDS.join(', ')}.`);
    if (m !== 'drawn' && p.drawn) warnings.push(`panels.${id}: drawn is ignored unless the mode is drawn.`);
    if (m === 'hidden' && (slot.required || p.required)) errors.push(`panels.${id} is required, so it cannot be hidden.`);
    for (const t of p.match ?? []) {
      if (t === id) errors.push(`panels.${id} cannot match itself.`);
      else if (!images.has(t)) errors.push(`panels.${id}: match ${t} is not a picture panel on this sheet.`);
      else if (!gp[t]) warnings.push(`panels.${id}: matches ${t}, which has no guidance.`);
    }
    for (const r of p.references ?? []) if (!refIds.has(r)) errors.push(`panels.${id}: reference ${r} is not in guide.references.`);
    if (p.label !== undefined && !texts.has(`${id}.label`)) warnings.push(`panels.${id}: this panel has no caption on the sheet, so its label is kept only as guidance.`);
    if (p.sublabel !== undefined && !texts.has(`${id}.sublabel`)) warnings.push(`panels.${id}: this panel has no second caption line, so its sublabel is kept only as guidance.`);
    if (p.lettering?.length) {
      if (!slot.lettering) errors.push(`panels.${id}: this picture stays unlettered; lettering is allowed only on the panels this family marks for it (${[...images.values()].filter((s) => s.lettering).map((s) => s.id).slice(0, 4).join(', ') || 'none on this sheet'}).`);
      else {
        const source = [planText, ...planStrings(plan ?? {})].join('\n');
        for (const t of p.lettering) if (typeof t === STR && t.trim() && !source.includes(t)) errors.push(`panels.${id}: lettering "${t}" is not in the approved plan word for word; quote the plan exactly.`);
        if (!['generate', 'plate'].includes(m)) warnings.push(`panels.${id}: lettering is used only in generated and plate prompts; for ${m} panels it is kept as guidance.`);
      }
    }
  }
  for (const [gid, gr] of Object.entries(g.groups ?? {})) {
    const list = gr.panels ?? [];
    if (list.length < 2) errors.push(`groups.${gid} needs at least two panels.`);
    for (const id of list) if (modeOf(gp[id]) !== 'plate' || gp[id]?.group !== gid) errors.push(`groups.${gid} lists ${id}, which is not a plate panel of this group.`);
  }
  for (const id of Object.keys(g.text ?? {})) if (!texts.has(id)) errors.push(`text.${id} is not a text field on this sheet.`);
  if (kindOf(g.swatches) === OBJ) for (const [id, s] of Object.entries(g.swatches)) {
    if (!swatchIds.has(id)) errors.push(`swatches.${id} is not a swatch on this sheet.`);
    if (!/^#[0-9A-F]{6}$/.test(s.hex ?? '')) errors.push(`swatches.${id}.hex must be #RRGGBB in capitals.`);
    if (!s.name) errors.push(`swatches.${id} needs a name.`);
  }
  // Every panel the sheet shows should say how it is made.
  for (const [id, slot] of images) if (!gp[id]) (slot.required ? errors : warnings).push(`${id} has no guidance${slot.required ? ', and the sheet requires it' : ''}.`);
  const cycle = matchCycle(gp);
  if (cycle) errors.push(`Panels match each other in a circle (${cycle.join(' → ')}); one of them has to come first.`);
  if (artwork) for (const r of g.references ?? []) if (!artwork.some((a) => a.path === r.path)) warnings.push(`Reference ${r.id} (${r.path}) is not registered artwork in this Studio build; attach it by hand if you have it.`);
  for (const o of openItems(g)) if (o.blocking) warnings.push(`Unresolved: ${o.text}`);
  return { errors, warnings };
}

function matchCycle(gp) {
  const state = {}, stack = [];
  const visit = (id) => {
    if (state[id] === 2) return null;
    if (state[id] === 1) return [...stack.slice(stack.indexOf(id)), id];
    state[id] = 1; stack.push(id);
    for (const t of gp[id]?.match ?? []) { if (t === id) continue; const c = gp[t] ? visit(t) : null; if (c) return c; }
    stack.pop(); state[id] = 2; return null;
  };
  for (const id of Object.keys(gp)) { const c = visit(id); if (c) return c; }
  return null;
}

// ---------- applying a guide ----------

// A new sheet from a plan and its guide. template must already be compiled with guideLayout(g); project is a
// fresh project for that template. Artwork stays empty: a guide never places, approves or locks anything.
export function applyPanelGuide(project, template, g, { plan, register = null, source = 'repository', path = null, at = new Date().toISOString() } = {}) {
  let p = inheritFromPlan(project, template, plan, register);
  p.template = { ...p.template, options: guideLayout(g) };
  const has = new Set(template.slots.map((s) => s.id));
  const set = (id, patch) => { if (has.has(id)) p.slots[id] = { ...(p.slots[id] ?? {}), ...patch, rev: p.slots[id]?.rev ?? 1 }; };
  for (const [id, gp] of Object.entries(g.panels ?? {})) {
    if (gp.label !== undefined) set(`${id}.label`, { text: gp.label });
    if (gp.sublabel !== undefined) set(`${id}.sublabel`, { text: gp.sublabel });
    if (modeOf(gp) === 'hidden') set(id, { visible: false });
  }
  for (const [id, text] of Object.entries(g.text ?? {})) set(id, { text });
  if (kindOf(g.swatches) === OBJ) for (const [id, s] of Object.entries(g.swatches)) set(id, { hex: s.hex, name: s.name, valueSource: s.valueSource ?? `guide for ${plan.id}` });
  p.production = { ...p.production, guide: { ...structuredClone(g), applied: { source, path, at } } };
  p.status = `Prepared from ${plan.id} (${plan.status}${plan.statusDate ? ', ' + plan.statusDate : ''}) and its panel guide. No artwork yet; not accepted art.`;
  return p;
}

// A guide for a sheet that already exists (pasted later, or revised). Captions, texts and swatches come from
// the guide; artwork, crops, reviews and locked slots are untouched. The sheet's layout must already match.
export function attachPanelGuide(project, template, g, { source = 'pasted', path = null, at = new Date().toISOString() } = {}) {
  const inSection = (k) => template.slots.filter((s) => (s.kind === 'image' || s.kind === 'swatch') && !s.contentFrom && s.id.split('.').length === 3 && s.id.split('.')[1] === k).length;
  const changed = Object.entries(guideLayout(g).counts ?? {}).filter(([k, n]) => inSection(k) !== n);
  if (changed.length) throw Error(`The guide sets ${changed.map(([k, n]) => `${k} to ${n}`).join(', ')}; this sheet differs. Set the panel counts under Layout first, or prepare a new sheet from the plan.`);
  const has = new Set(template.slots.map((s) => s.id));
  let p = structuredClone(project);
  const set = (id, patch) => { if (has.has(id) && !p.slots[id]?.locked) p.slots[id] = { ...(p.slots[id] ?? {}), ...patch, rev: (p.slots[id]?.rev ?? 0) + 1 }; };
  for (const [id, gp] of Object.entries(g.panels ?? {})) {
    if (gp.label !== undefined && p.slots[`${id}.label`]?.text !== gp.label) set(`${id}.label`, { text: gp.label });
    if (gp.sublabel !== undefined && p.slots[`${id}.sublabel`]?.text !== gp.sublabel) set(`${id}.sublabel`, { text: gp.sublabel });
  }
  for (const [id, text] of Object.entries(g.text ?? {})) if (p.slots[id]?.text !== text) set(id, { text });
  if (kindOf(g.swatches) === OBJ) for (const [id, s] of Object.entries(g.swatches)) set(id, { hex: s.hex, name: s.name, valueSource: s.valueSource ?? `guide for ${g.plan}` });
  p.production = { ...p.production, guide: { ...structuredClone(g), applied: { source, path, at } } };
  return p;
}

// ---------- canvases, plates and the generation order ----------

export function canvasesFor(provider = 'chatgpt', aspect = 1) {
  if (provider !== 'sunburst') return FIXED_CANVASES.map(([width, height]) => ({ width, height }));
  return sizeOptions(aspect).map(([v]) => parseSize(v)).filter(Boolean).map((s) => ({ width: s.w, height: s.h }));
}
// The largest crop of a panel's shape inside a cell.
const cropIn = (cw, ch, aspect) => (cw / ch > aspect ? { w: ch * aspect, h: ch } : { w: cw, h: cw / aspect });
const shapeName = (w, h) => { const r = w / h; return Math.abs(r - 1) < 0.03 ? 'square' : r > 1 ? `landscape ${r.toFixed(2)}:1` : `portrait 1:${(1 / r).toFixed(2)}`; };

// The best canvas for one panel: the one whose panel-shaped crop has the most pixels across.
export function soloCanvas(box, provider = 'chatgpt') {
  const aspect = box.w / box.h;
  let best = null;
  for (const c of canvasesFor(provider, aspect)) {
    const crop = cropIn(c.width, c.height, aspect);
    if (!best || crop.w > best.crop.w + 0.5 || (Math.abs(crop.w - best.crop.w) <= 0.5 && c.width * c.height < best.width * best.height)) best = { ...c, crop };
  }
  return { width: best.width, height: best.height, crop: { w: Math.floor(best.crop.w), h: Math.floor(best.crop.h) }, scale: best.crop.w / box.w };
}

// The best plate for several panels: every grid that leaves no empty row, on every canvas. A plate is usable
// only when every panel in it keeps at least the sharpness it would get alone (capped at the 3× export target).
export function plateCanvas(boxes, provider = 'chatgpt') {
  const n = boxes.length;
  const solo = boxes.map((b) => Math.min(EXPORT_SCALE, soloCanvas(b, provider).scale));
  let best = null;
  for (const c of canvasesFor(provider, boxes[0].w / boxes[0].h)) for (let cols = 1; cols <= n; cols++) {
    const rows = Math.ceil(n / cols);
    if (rows * cols - n >= cols) continue;
    const gap = Math.round(0.02 * Math.min(c.width, c.height));
    const cw = (c.width - gap * (cols - 1)) / cols, ch = (c.height - gap * (rows - 1)) / rows;
    const scales = boxes.map((b) => cropIn(cw, ch, b.w / b.h).w / b.w);
    const worst = Math.min(...scales.map((s, i) => s / solo[i]));
    if (!best || worst > best.worst + 1e-9) best = { width: c.width, height: c.height, rows, cols, gap, scales, worst };
  }
  return { ...best, usable: best.worst >= 0.999 };
}

// The ordered list of generations for a prepared sheet: one item per generated panel or plate. A panel that
// matches another comes after it; explicit order numbers come first; then sheet order.
export function generationPlan(template, project, { provider = 'chatgpt' } = {}) {
  const g = guideOf(project);
  const warnings = [], skipped = [];
  if (!g) return { items: [], skipped, warnings: ['This sheet has no panel guide.'] };
  const ps = panels(template, project).filter((p) => p.status !== 'hidden');
  const byId = new Map(ps.map((p) => [p.id, p]));
  const pos = new Map(ps.map((p, i) => [p.id, i]));
  const gp = g.panels ?? {};
  const items = [];
  const seenGroups = new Set();
  const solo = (p) => { const c = soloCanvas(p.box, provider); return { kind: 'panel', ids: [p.id], canvas: { width: c.width, height: c.height }, grid: null, scales: [c.scale] }; };
  for (const p of ps) {
    const e = gp[p.id];
    const m = modeOf(e);
    if (!e) { skipped.push({ id: p.id, label: p.label, why: 'no guidance' }); continue; }
    if (m === 'drawn') { skipped.push({ id: p.id, label: p.label, why: 'drawn by the Studio' }); continue; }
    if (m === 'supplied') { skipped.push({ id: p.id, label: p.label, why: 'supplied artwork, not generated' }); continue; }
    if (m === 'hidden') continue;
    if (m === 'plate' && g.groups?.[e.group]) {
      if (seenGroups.has(e.group)) continue;
      seenGroups.add(e.group);
      const members = (g.groups[e.group].panels ?? []).map((id) => byId.get(id)).filter(Boolean);
      if (members.length < 2) { members.forEach((x) => items.push(solo(x))); continue; }
      const plate = plateCanvas(members.map((x) => x.box), provider);
      if (!plate.usable) {
        warnings.push(`Plate ${e.group} would leave ${members.map((x) => x.label).join(' and ')} less sharp than alone on ${PROVIDERS[provider] ?? provider}, so they are generated one by one.`);
        members.forEach((x) => items.push(solo(x)));
        continue;
      }
      items.push({ kind: 'plate', group: e.group, ids: members.map((x) => x.id), canvas: { width: plate.width, height: plate.height }, grid: { rows: plate.rows, cols: plate.cols, gap: plate.gap }, scales: plate.scales });
      continue;
    }
    items.push(solo(p));
  }
  // order: explicit numbers, then sheet position, then dependencies first
  const rank = (it) => Math.min(...it.ids.map((id) => gp[id]?.order ?? Infinity));
  const first = (it) => Math.min(...it.ids.map((id) => pos.get(id)));
  const pending = [...items].sort((a, b) => rank(a) - rank(b) || first(a) - first(b));
  const owner = new Map(); items.forEach((it) => it.ids.forEach((id) => owner.set(id, it)));
  const ordered = [];
  while (pending.length) {
    const i = pending.findIndex((it) => it.ids.every((id) => (gp[id]?.match ?? []).every((t) => !owner.has(t) || owner.get(t) === it || ordered.includes(owner.get(t)))));
    ordered.push(...pending.splice(i < 0 ? 0 : i, 1));
  }
  ordered.forEach((it, k) => {
    it.n = k + 1;
    it.labels = it.ids.map((id) => byId.get(id).label);
    it.after = [...new Set(it.ids.flatMap((id) => gp[id]?.match ?? []).map((t) => owner.get(t)).filter((o) => o && o !== it).map((o) => o.n))].sort((a, b) => a - b);
    it.minScale = Math.min(...it.scales);
    it.short = it.minScale < EXPORT_SCALE - 1e-9;
  });
  return { items: ordered, skipped, warnings };
}

// ---------- prompts ----------

// Swatch names as words: 'MIDNIGHT INDIGO' reads as 'Midnight indigo'; names already in mixed case stay.
export const swatchName = (n) => { const t = String(n || 'unnamed').replace(/\s+/g, ' ').trim(); return t === t.toUpperCase() ? t.charAt(0) + t.slice(1).toLowerCase() : t; };
const sentence = (s) => { const t = String(s ?? '').trim(); return !t ? '' : /[.!?)]$/.test(t) ? t : t + '.'; };
const pct = (s) => `${Math.round((s / EXPORT_SCALE) * 100)}%`;

// The prompt for one item of generationPlan. context: engine/generation-context.json.
export function itemPrompt(template, project, item, { plan = null, register = null, context = null, provider = 'chatgpt' } = {}) {
  const g = guideOf(project);
  const gp = g?.panels ?? {};
  const id = identityOf(project, register);
  const link = project.production?.plan ?? null;
  const approved = !!link && APPROVED_PLAN.test(link.status ?? '') && (!plan || APPROVED_PLAN.test(plan.status ?? ''));
  const dest = sheetDestination(template, project, register) ?? '3d';
  const ctx = context?.sections ?? {};
  const all = panels(template, project);
  const label = (sid) => all.find((p) => p.id === sid)?.label ?? sid;
  const name = [id.code || project.asset?.code, project.asset?.title].filter(Boolean).join(' ');
  const page = template.pages?.find((x) => x.id === all.find((p) => p.id === item.ids[0])?.page)?.title;
  const { width: W, height: H } = item.canvas;
  // Sunburst sends each request on its own, with the references chosen in Generate: no conversation to lean on.
  const sb = provider === 'sunburst';
  const e0 = gp[item.ids[0]];
  const shared = sb && item.kind === 'panel' && modeOf(e0) === 'plate' && g?.groups?.[e0.group] ? g.groups[e0.group] : null;
  const lines = [];
  if (!approved) lines.push(`NOT FOR GENERATION YET: plan ${link?.id ?? '(none linked)'} is ${link?.status ?? 'not linked'}. Generate only after the founder approves it.`, '');
  lines.push(`Where Stars Hatch · ${name} · ${item.kind === 'plate' ? `${item.ids.length} panels in one picture` : `panel ${label(item.ids[0])}`}${page ? ` (${page})` : ''}.`, '');
  if (item.kind === 'plate') {
    const gr = g.groups[item.group];
    const { rows, cols } = item.grid;
    lines.push(`Make one picture divided into ${rows > 1 ? `${rows} rows of ` : ''}${cols} equal ${rows > 1 ? 'cells' : 'side-by-side cells'} with thin, even parchment gutters, one subject per cell, read left to right${rows > 1 ? ', top to bottom' : ''}. Every cell uses the same camera, scale and framing; only what each cell says changes.`);
    if (gr.subject) lines.push(sentence(gr.subject));
    item.ids.forEach((sid, k) => lines.push(`${k + 1}. ${label(sid)}: ${sentence(gp[sid]?.subject)}`));
    if (rows * cols > item.ids.length) lines.push('Leave the last cell as plain parchment.');
    const purposes = [gr.purpose, ...item.ids.map((sid) => gp[sid]?.purpose)].filter(Boolean);
    if (purposes.length) lines.push('', `Purpose: ${purposes.map(sentence).join(' ')}`);
  } else {
    const e = gp[item.ids[0]] ?? {};
    lines.push(`Make: ${sentence(e.subject)}`);
    if (shared?.subject) lines.push(sentence(shared.subject));
    const purposes = [shared?.purpose, e.purpose].filter(Boolean);
    if (purposes.length) lines.push('', `Purpose: ${purposes.map(sentence).join(' ')}`);
  }
  // A plate panel made on its own keeps its plate's matches and matches its plate partners.
  const partners = shared ? (shared.panels ?? []).filter((x) => x !== item.ids[0]) : [];
  const matches = [...new Set([...item.ids, ...(shared?.panels ?? [])].flatMap((sid) => gp[sid]?.match ?? []).concat(partners))].filter((t) => !item.ids.includes(t));
  if (matches.length) lines.push('', sb
    ? `Match: keep exactly the same subjects, order, scale, colours and materials as the ${matches.map(label).join(' and ')} picture${matches.length > 1 ? 's' : ''}; where ${matches.length > 1 ? 'they are' : 'it is'} among the reference images, follow ${matches.length > 1 ? 'them' : 'it'} closely.`
    : `Match: keep exactly the same subjects, order, scale, colours and materials as the ${matches.map(label).join(' and ')} picture${matches.length > 1 ? 's' : ''} made earlier in this conversation. If this is a new conversation, attach ${matches.length > 1 ? 'them' : 'it'} first.`);
  if (g?.consistency) lines.push('', `Across the whole sheet: ${sentence(g.consistency)}`);
  const refIds = [...new Set(item.ids.flatMap((sid) => gp[sid]?.references ?? []))];
  const refs = refIds.map((r) => (g.references ?? []).find((x) => x.id === r)).filter(Boolean);
  if (refs.length && !sb) lines.push('', 'Reference images to attach, in this order (a filename alone does not load a picture):', ...refs.map((r, k) => `Image ${k + 1}: ${r.path.split('/').pop()}${r.role ? ` — ${r.role}` : ''}${r.required ? '' : ' (optional; use if you have it)'}.`));
  lines.push('', `Style: ${BRIEF_STYLE[dest] ?? BRIEF_STYLE['3d']}`);
  if (ctx.folkcraft?.text) lines.push(ctx.folkcraft.text);
  const pal = paletteOf(template, project).filter((c) => c.hex);
  if (pal.length) lines.push(`Palette: ${pal.map((c) => `${swatchName(c.name)} ${c.hex}`).join(', ')}.`);
  if (dest === '3d' && ctx.negative?.text) lines.push(ctx.negative.text);
  // The identity-matching rule needs a picture to match; Sunburst's references are added with the package.
  const keep = refs.length && !sb ? ctx.preserve : ctx['preserve-unreferenced'] ?? ctx.preserve;
  if (keep?.text) lines.push(keep.text);
  const exclude = item.ids.map((sid) => gp[sid]?.exclude).filter(Boolean);
  lines.push(`Avoid: ${[ctx.avoid?.text?.replace(/^(No|Avoid)\s/i, '').replace(/\.$/, ''), ...exclude].filter(Boolean).map((s) => s.replace(/\.$/, '')).join('; ')}.`);
  lines.push(textRule(template, project, item.ids, (sid) => (item.kind === 'plate' ? `cell ${item.ids.indexOf(sid) + 1}` : `the ${label(sid)} picture`)));
  const shape = (sid) => { const b = all.find((p) => p.id === sid).box; return shapeName(b.w, b.h); };
  const box0 = all.find((p) => p.id === item.ids[0]).box;
  const full = item.kind === 'panel' && Math.abs((W / H) / (box0.w / box0.h) - 1) < 0.03;
  if (sb && item.kind === 'panel') lines.push('', `Picture: the shape of a ${shape(item.ids[0])} panel. Fill the picture; the Studio crops lightly.`);
  else lines.push('', `Picture: ${W} × ${H} (${shapeName(W, H)}). ${item.kind === 'plate' ? `Each cell is cropped to a ${shape(item.ids[0])} panel, so keep each subject centred in its cell with an even margin.` : full ? 'Fill the picture; the Studio crops lightly.' : `The Studio crops it to a ${shape(item.ids[0])} panel, so keep the subject centred inside that shape with an even margin.`}`);
  return lines.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

// The prompt for the panel a founder taps: its own item, or the plate it belongs to.
export function panelPrompt(template, project, slotId, opts = {}) {
  const plan = generationPlan(template, project, { provider: opts.provider });
  const item = plan.items.find((it) => it.ids.includes(slotId)) ?? null;
  return item ? { item, prompt: itemPrompt(template, project, item, opts), warnings: plan.warnings } : { item: null, prompt: '', warnings: plan.warnings, skipped: plan.skipped.find((s) => s.id === slotId) ?? null };
}

// The guided prompt for one panel made on its own (a Sunburst request): null when the panel has no generated guidance.
export function soloPanelPrompt(template, project, slotId, opts = {}) {
  const g = guideOf(project);
  const e = g?.panels?.[slotId];
  const p = panels(template, project).find((x) => x.id === slotId);
  if (!e || !p || !['generate', 'plate'].includes(modeOf(e))) return null;
  const c = soloCanvas(p.box, opts.provider ?? 'sunburst');
  const item = { kind: 'panel', ids: [slotId], canvas: { width: c.width, height: c.height }, grid: null, scales: [c.scale] };
  return { label: p.label, prompt: itemPrompt(template, project, item, { ...opts, provider: opts.provider ?? 'sunburst' }), open: openItems(g) };
}

// Every prompt in order, as one plain-text document the founder can keep beside one chat conversation.
export function promptManifest(template, project, opts = {}) {
  const plan = generationPlan(template, project, { provider: opts.provider });
  const a = project.asset ?? {};
  const rule = '────────────────────';
  const out = [`${[a.code, a.title].filter(Boolean).join(' — ')} · prompts in order`, `${plan.items.length} picture${plan.items.length === 1 ? '' : 's'} for ${PROVIDERS[opts.provider ?? 'chatgpt'] ?? opts.provider}. Make them in one conversation, in this order. Bring each picture back to the panel named.`];
  for (const w of plan.warnings) out.push(`Note: ${w}`);
  for (const it of plan.items) {
    out.push('', rule, `${it.n}. ${it.labels.join(' + ')}${it.after.length ? ` · after ${it.after.join(', ')}` : ''} · ${it.canvas.width} × ${it.canvas.height}${it.short ? ` · about ${pct(it.minScale)} of full export sharpness` : ''}`, rule, itemPrompt(template, project, it, opts));
  }
  if (plan.skipped.length) out.push('', rule, 'Not generated', rule, ...plan.skipped.map((s) => `${s.label}: ${s.why}.`));
  return out.join('\n');
}

// ---------- status ----------

// The production state over the existing readiness record: Needs guidance, Generation ready, Artwork in progress,
// Review ready. sheetChecks.overflow is the browser's text check; until it has run, Review ready waits.
export function guideStatus(template, project, { sheetChecks = null, plan = null } = {}) {
  const g = guideOf(project);
  const why = [];
  const ps = panels(template, project);
  if (!g) return { state: 'needs-guidance', label: STATES['needs-guidance'], why: ['This sheet has no panel guide.'] };
  const link = project.production?.plan;
  if (link && g.plan !== link.id) why.push(`The guide is for ${g.plan}, but the sheet is linked to ${link.id}.`);
  if (!link || !APPROVED_PLAN.test(link.status ?? '') || (plan && !APPROVED_PLAN.test(plan.status ?? ''))) why.push(`Plan ${link?.id ?? '(none)'} is not approved yet.`);
  for (const o of openItems(g)) if (o.blocking) why.push(`Unresolved: ${o.text}`);
  for (const p of ps) if (p.required && p.status !== 'hidden' && !g.panels?.[p.id]) why.push(`${p.label} has no guidance.`);
  if (why.length) return { state: 'needs-guidance', label: STATES['needs-guidance'], why };
  const art = ps.filter((p) => ['draft', 'approved', 'needs-changes'].includes(p.status));
  const missing = ps.filter((p) => p.status === 'missing');
  if (!art.length) return { state: 'generation-ready', label: STATES['generation-ready'], why: [`${missing.length} required panel${missing.length === 1 ? '' : 's'} waiting for artwork.`] };
  if (missing.length) return { state: 'artwork-in-progress', label: STATES['artwork-in-progress'], why: [`${missing.length} required panel${missing.length === 1 ? '' : 's'} still to come: ${missing.slice(0, 3).map((p) => p.label).join(', ')}${missing.length > 3 ? ` and ${missing.length - 3} more` : ''}.`] };
  if (!sheetChecks) return { state: 'artwork-in-progress', label: STATES['artwork-in-progress'], why: ['Every required panel has artwork; the visual check has not run yet.'] };
  if (sheetChecks.overflow?.length) return { state: 'artwork-in-progress', label: STATES['artwork-in-progress'], why: [`Text overflows: ${sheetChecks.overflow.map((o) => o.id ?? o).join(', ')}.`] };
  return { state: 'review-ready', label: STATES['review-ready'], why: ['Every required panel has artwork and the sheet passes its checks. Your review and approval come next.'] };
}

// ---------- asking a chat for a guide ----------

// Everything an ordinary chat needs to write a guide for a plan, as one message to paste: the rules, the
// sheet's panels and text fields from the Studio, and the plan text itself. template is compiled at the
// layout the chat should assume (normally the family default); layout gives the count controls.
export function guideRequest(template, layout, plan, { family, planText = '' } = {}) {
  const images = template.slots.filter((s) => s.kind === 'image' && !s.contentFrom);
  const texts = new Set(template.slots.filter((s) => s.kind === 'text' && !s.contentFrom).map((s) => s.id));
  const fields = template.slots.filter((s) => s.kind === 'text' && !s.contentFrom && !/\.(sub)?label$/.test(s.id)).map((s) => s.id);
  const swatches = template.slots.filter((s) => s.kind === 'swatch' && !s.contentFrom).map((s) => s.id);
  const controls = layout ? layoutControls(layout) : { counts: [], sections: [], pages: [] };
  const counts = controls.counts;
  const lettered = images.filter((s) => s.lettering);
  const optSections = new Set(controls.sections.map((x) => x.id)), optPages = new Set(controls.pages.map((x) => x.id));
  const row = (s) => {
    const r = s.box.w / s.box.h;
    const shape = Math.abs(r - 1) < 0.03 ? 'square' : r > 1 ? `landscape ${r.toFixed(2)}:1` : `portrait 1:${(1 / r).toFixed(2)}`;
    return `- ${s.id} · ${shape} · needs ${Math.ceil(s.box.w * EXPORT_SCALE)} × ${Math.ceil(s.box.h * EXPORT_SCALE)} px${s.required ? ' · required by the sheet' : ''}${texts.has(`${s.id}.label`) ? '' : ' · no caption'}${texts.has(`${s.id}.sublabel`) ? ' · has a second caption line' : ''}${s.lettering ? ' · lettering allowed' : ''}${s.role === 'diagram' ? ' · diagram' : ''}${optSections.has(s.section) ? ` · in optional section ${s.section}` : optPages.has(s.page) ? ` · on optional page ${s.page}` : ''}`;
  };
  return [
    `Please write a Where Stars Hatch panel guide for plan ${plan.id} (${plan.title}, status ${plan.status}).`,
    '',
    'A panel guide organizes an approved plan panel by panel so the Concept Art Studio can prepare the sheet and write every image prompt. Organize only what the plan says. Do not invent subjects, change the design, approve anything or add artwork. Where the plan is silent or unclear, say so in "open" instead of guessing.',
    '',
    'Reply with one JSON block and nothing else, in exactly this shape:',
    '{',
    `  "format": "${PANEL_GUIDE_FORMAT}", "version": ${PANEL_GUIDE_VERSION}, "plan": "${plan.id}", "family": "${family}",`,
    '  "author": "who wrote it and when",',
    `  "layout": { "counts": { ${counts.map((c) => `"${c.id}": ${c.default}`).join(', ')} }${controls.sections.length ? ', "hiddenSections": []' : ''}${controls.pages.length ? ', "hiddenPages": []' : ''} },`,
    '  "consistency": "what must stay identical across every picture (subjects, order, scale, materials)",',
    '  "references": [ { "id": "short-id", "path": "concept-art/…png from the plan", "role": "what it shows", "required": false } ],',
    '  "text": { "<text field id>": "sheet text taken from the plan" },',
    '  "swatches": "plan",',
    '  "groups": { "<group id>": { "purpose": "why these panels share one picture", "panels": ["<panel id>", "<panel id>"] } },',
    '  "panels": { "<panel id>": { "label": "CAPTION", "sublabel": "second caption line", "required": true, "mode": "generate",',
    '      "purpose": "what this panel proves", "from": "the plan passage it comes from", "subject": "what the picture shows, in plain words",',
    `      "match": ["<panel id made earlier that this must match>"], "references": ["short-id"], "exclude": "anything to keep out", "order": 1${lettered.length ? ', "lettering": ["exact text from the plan"]' : ''} } },`,
    '  "open": [ "questions the plan leaves open; use { \\"text\\": \\"…\\", \\"blocking\\": true } if it stops generation" ]',
    '}',
    '',
    'Rules:',
    '- Every picture panel below gets an entry. Mark it required when the plan needs it, even if the sheet does not.',
    '- mode is generate (its own picture), plate (several panels made as one picture and split by the Studio: give them the same group, list them in groups, and give each a subject), drawn (the Studio draws it: "drawn": { "kind": "ruler", "marks": ["0", "0.5", "1"], "unit": "W" } or { "kind": "none", "text": "None" }), supplied (existing artwork) or hidden (an optional panel the plan does not use).',
    '- Plate only panels of the same shape that must match closely, two or three at a time. The Studio checks sharpness and makes them separately if a plate would lose any.',
    '- The first picture that sets the look gets "order": 1; panels that must match it list it in "match". Never match in a circle.',
    ...(lettered.length
      ? ['- No text, labels or numbers in any picture; captions go in label and sublabel. The one exception: a panel marked "lettering allowed" below may list in "lettering" the exact words its picture carries (a wordmark, a menu or button label), each copied from the plan word for word. Leave "lettering" out everywhere else; the Studio refuses it on other panels and refuses any words the plan does not contain.']
      : ['- No text, labels or numbers in any picture; captions go in label and sublabel.']),
    '- Use supplied for panels made outside image generation: vector lettering and geometry, construction grids, measured diagrams, UI mockups drawn to exact dimensions, timing charts, and accepted artwork brought in from earlier sheets. Use generate only where an illustration is wanted. Diagrams below are usually supplied or drawn.',
    ...(controls.sections.length || controls.pages.length ? ['- An optional section or page the plan does not use goes in layout.hiddenSections or layout.hiddenPages; its panels then disappear, so give them no entries. Hide nothing the plan asks for.'] : []),
    '- If you change a count in layout.counts, panel ids follow it (…-1 to …-N).',
    '',
    `Picture panels at the default layout (${template.id} r${template.revision}):`,
    ...images.map(row),
    '',
    counts.length ? `Count controls: ${counts.map((c) => `${c.id} ${c.min}–${c.max} (default ${c.default})`).join('; ')}.` : 'This sheet has no count controls.',
    ...(controls.sections.length ? [`Optional sections (hide with layout.hiddenSections): ${controls.sections.map((c) => `${c.id} (${c.title}, page ${c.page})`).join('; ')}.`] : []),
    ...(controls.pages.length ? [`Optional pages (hide with layout.hiddenPages): ${controls.pages.map((c) => `${c.id} (${c.title})`).join('; ')}.`] : []),
    ...(lettered.length ? [`Panels that may carry lettering: ${lettered.map((s) => s.id).join(', ')}.`] : []),
    `Text fields you may fill: ${fields.join(', ') || 'none'}.`,
    `Swatches: ${swatches.join(', ') || 'none'} ("plan" uses the plan's palette).`,
    '',
    planText ? `The plan (${plan.markdown}):\n\n${planText.trim()}` : `Read the plan at ${plan.markdown} in the sonomaserena/where-stars-hatch repository.`,
  ].join('\n');
}
