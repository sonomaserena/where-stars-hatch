// Batch work (M4c): splitting a multi-panel plate into derived crops, filling a section's panels in order,
// shared palettes, layout presets, every outstanding brief at once and duplicate checks. Pure and DOM-free so
// Node tests and the browser share it. Nothing here overwrites approved or locked content: a fill reports what
// it skipped and why, and the caller commits the result as one undoable step.
import { updateSlot } from './model.js';
import { panelBrief } from './production.js';

const r1 = (n) => Math.round(n);

// Equal grid cells over a plate, optionally trimming the outer margin (fraction of each side) and the gutter
// between cells (pixels). Cells are listed row by row, left to right, named r1c1, r1c2, …
export function gridRects(width, height, { rows = 1, cols = 1, trim = 0, gap = 0 } = {}) {
  rows = Math.max(1, Math.min(12, Math.round(rows)));
  cols = Math.max(1, Math.min(12, Math.round(cols)));
  trim = Math.max(0, Math.min(0.25, Number(trim) || 0));
  gap = Math.max(0, Number(gap) || 0);
  const x0 = width * trim, y0 = height * trim, w = width - 2 * x0, h = height - 2 * y0;
  const cw = (w - gap * (cols - 1)) / cols, ch = (h - gap * (rows - 1)) / rows;
  if (cw < 8 || ch < 8) throw Error('Cells would be smaller than 8 pixels; use fewer rows or columns');
  const out = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    out.push({ name: `r${r + 1}c${c + 1}`, x: r1(x0 + c * (cw + gap)), y: r1(y0 + r * (ch + gap)), w: r1(cw), h: r1(ch) });
  }
  return out;
}

export const isEmptyImage = (project, id) => { const a = project.slots[id]; return !a?.source || !!a.placeholder; };

// The image panels of one section, in sheet order, starting at `from` when given.
export function sectionImageSlots(template, project, { page, section, from } = {}) {
  const hidden = (id) => project.slots[id]?.visible === false;
  let list = template.slots.filter((s) => s.kind === 'image' && s.section === section && (page === undefined || s.page === page) && !hidden(s.id));
  const i = from ? list.findIndex((s) => s.id === from) : 0;
  if (i > 0) list = list.slice(i);
  return list;
}

// Pair items with slots in order. Filled, locked or approved panels are skipped unless overwrite is set, and
// locked panels are never touched. Returns what would happen; nothing is applied here.
export function planFill(slots, items, project, { overwrite = false } = {}) {
  const placements = [], skipped = [];
  let k = 0;
  for (const s of slots) {
    if (k >= items.length) break;
    const a = project.slots[s.id];
    if (a?.locked) { skipped.push({ slot: s.id, reason: 'locked' }); continue; }
    if (!overwrite && !isEmptyImage(project, s.id)) { skipped.push({ slot: s.id, reason: 'already has artwork' }); continue; }
    placements.push({ slot: s.id, item: items[k++] });
  }
  return { placements, skipped, leftover: items.slice(k) };
}

// Apply placements as slot assignments. assign(item) returns the slot patch (source id, crop, fit…).
export function applyFill(project, placements, assign, note = 'batch fill') {
  let p = project;
  for (const { slot, item } of placements) p = updateSlot(p, slot, { ...assign(item), placeholder: false }, note);
  return p;
}

// ---------- palettes and presets ----------

export function paletteOf(template, project) {
  return template.slots.filter((s) => s.kind === 'swatch' && /^#[0-9A-F]{6}$/i.test(project.slots[s.id]?.hex ?? ''))
    .map((s) => ({ name: project.slots[s.id].name ?? '', hex: project.slots[s.id].hex.toUpperCase(), valueSource: project.slots[s.id].valueSource ?? null }));
}

// Fill swatches in sheet order (one section, or the whole sheet). Locked swatches keep their values.
export function applyPalette(template, project, colors, { section, from = 'shared palette' } = {}) {
  const swatches = template.slots.filter((s) => s.kind === 'swatch' && (!section || s.section === section));
  let p = project, applied = 0;
  const locked = [];
  for (const s of swatches) {
    if (applied >= colors.length) break;
    if (p.slots[s.id]?.locked) { locked.push(s.id); continue; }
    const c = colors[applied++];
    p = updateSlot(p, s.id, { name: c.name, hex: c.hex.toUpperCase(), valueSource: c.valueSource ? `${c.valueSource} (via ${from})` : from, placeholder: false }, `palette ${from}`);
  }
  return { project: p, applied, locked, unused: colors.length - applied, available: swatches.length - locked.length };
}

// A layout preset is the layout options a sheet uses: hidden sections and pages, counts and row weights.
export const presetOf = (template) => structuredClone(template.options ?? {});
export function presetFits(preset, layoutControls) {
  const known = new Set([...layoutControls.sections.map((s) => s.id), ...layoutControls.counts.map((c) => c.id)]);
  const pages = new Set(layoutControls.pages.map((p) => p.id)), rows = new Set(layoutControls.rows.map((r) => r.id));
  const unknown = [...(preset.hiddenSections ?? []).filter((x) => !known.has(x)), ...Object.keys(preset.counts ?? {}).filter((x) => !known.has(x)),
    ...(preset.hiddenPages ?? []).filter((x) => !pages.has(x)), ...Object.keys(preset.rowWeights ?? {}).filter((x) => !rows.has(x))];
  return { fits: !unknown.length, unknown };
}

// ---------- briefs ----------

// One brief per section for every panel still without real artwork (or every panel), joined for one copy.
export function allBriefs(template, project, { plan = null, register = null, emptyOnly = true } = {}) {
  const ids = template.slots.filter((s) => s.kind === 'image' && project.slots[s.id]?.visible !== false && (!emptyOnly || isEmptyImage(project, s.id)));
  const groups = new Map();
  for (const s of ids) { const k = `${s.page ?? ''}|${s.section ?? ''}`; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(s.id); }
  const parts = [...groups.values()].map((list) => panelBrief(template, project, list, { plan, register })).filter(Boolean);
  return { sections: parts.length, panels: ids.length, text: parts.join('\n\n----------\n\n') };
}

// ---------- duplicates ----------

export const cropKey = (c) => `${c.source.sha256}#${c.rect.x},${c.rect.y},${c.rect.w},${c.rect.h}`;
// The registered artwork with these bytes, if any: an import of a registered file should use the registered entry.
export const registeredMatch = (artwork, sha256) => artwork.find((a) => a.sha256 === sha256) ?? null;
// Crops that repeat one another exactly (same source bytes and rectangle).
export function duplicateCrops(crops) {
  const seen = new Map(), dup = [];
  for (const c of crops) { const k = cropKey(c); if (seen.has(k)) dup.push({ crop: c.id, sameAs: seen.get(k) }); else seen.set(k, c.id); }
  return dup;
}

// Safe, consistent file names for batch packages: CODE-purpose, then the sheet id.
export const batchName = (project) => [project.production?.identity?.assignment ?? project.asset?.sheetAssignment ?? project.asset?.code, project.id]
  .filter(Boolean).join('__').replace(/[^A-Za-z0-9._-]+/g, '_').slice(0, 120);

// ---------- artwork status, from records only ----------

// What the records say about one registered artwork: produced from which plan, the founder's recorded verdict,
// the register's pointers and the plans for its code. Never infers an approval the records do not state.
export function artworkStatus(art, lib) {
  const links = lib.production?.links ?? {};
  const produced = Object.entries(links).filter(([, l]) => l.output?.includes(art.path)).map(([assignment, l]) => {
    const plan = l.plans.find((p) => art.path.includes(p.id)) ?? l.plans.at(-1) ?? null;
    return { assignment, plan: plan?.id ?? null, founder: plan?.review?.founder ?? null, agent: plan?.review?.agent ?? null, hold: l.hold };
  });
  const plans = (art.plans ?? []).map((id) => lib.plans?.find((p) => p.id === id)).filter(Boolean).map((p) => ({ id: p.id, status: p.status, statusDate: p.statusDate }));
  let verdict;
  if (produced.length) {
    const f = produced.find((x) => x.founder)?.founder;
    verdict = f ? `Founder verdict: ${f}` : 'Generated from an approved plan; the founder\'s verdict is not recorded';
  } else if (art.registerRefs?.length) verdict = 'Registered reference cited by the Master Asset Register (a planning pointer, not an approval)';
  else verdict = 'Registered artwork; no approval record links to it';
  return { verdict, produced, plans, registerRefs: art.registerRefs ?? [] };
}
