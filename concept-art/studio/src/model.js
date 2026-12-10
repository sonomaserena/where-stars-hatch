// Project records: validation, immutable slot edits, portable serialization and checksums.
// No DOM use, so Node tests and the browser share it.

export const PROJECT_FORMAT = 'wsh-studio-project';
export const TEMPLATE_FORMAT = 'wsh-studio-template';
const HEX = /^#[0-9A-F]{6}$/;

export async function sha256Hex(bytes) {
  const buf = await globalThis.crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

// Stable JSON (sorted keys) for hashing and deterministic files.
export function stableStringify(v, indent = 0) {
  const sort = (x) => Array.isArray(x) ? x.map(sort) : x && typeof x === 'object'
    ? Object.fromEntries(Object.keys(x).sort().map((k) => [k, sort(x[k])])) : x;
  return JSON.stringify(sort(v), null, indent);
}

export function validateTemplate(t) {
  const errors = [];
  if (t.format !== TEMPLATE_FORMAT) errors.push('template format must be ' + TEMPLATE_FORMAT);
  const { width, height } = t.canvas ?? {};
  const ids = new Set();
  for (const s of t.slots ?? []) {
    if (ids.has(s.id)) errors.push('duplicate slot ' + s.id);
    ids.add(s.id);
    if (!['image', 'text', 'swatch'].includes(s.kind)) errors.push(`${s.id}: bad kind`);
    if (!t.layers.includes(s.layer)) errors.push(`${s.id}: unknown layer ${s.layer}`);
    const b = s.box;
    if (!b || b.x < 0 || b.y < 0 || b.x + b.w > width || b.y + b.h > height || b.w <= 0 || b.h <= 0) errors.push(`${s.id}: box outside canvas`);
    if (s.baseline && t.baselines[s.baseline] === undefined) errors.push(`${s.id}: unknown baseline ${s.baseline}`);
    if (s.kind === 'text' && !t.theme.styles[s.style]) errors.push(`${s.id}: unknown style ${s.style}`);
    if (s.page && !(t.pages ?? []).some((p) => p.id === s.page)) errors.push(`${s.id}: unknown page ${s.page}`);
  }
  for (const s of t.slots ?? []) if (s.contentFrom && !ids.has(s.contentFrom)) errors.push(`${s.id}: shares content with missing slot ${s.contentFrom}`);
  if (t.minTextSize) {
    for (const [name, st] of Object.entries(t.theme.styles)) if (st.size < t.minTextSize) errors.push(`style ${name}: ${st.size} pt is below the ${t.minTextSize} pt minimum`);
  }
  const art = (t.slots ?? []).filter((s) => s.kind !== 'text');
  for (let i = 0; i < art.length; i++) for (let j = i + 1; j < art.length; j++) {
    if ((art[i].page ?? '') !== (art[j].page ?? '')) continue;
    const a = art[i].box, b = art[j].box;
    if (a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h) errors.push(`art slots overlap: ${art[i].id} / ${art[j].id}`);
  }
  for (const c of t.coverage ?? []) for (const id of c.slots) if (!ids.has(id)) errors.push(`coverage ${c.id} names missing slot ${id}`);
  return errors;
}

export function validateProject(p, t) {
  const errors = [];
  if (p.format !== PROJECT_FORMAT) errors.push('project format must be ' + PROJECT_FORMAT);
  if (p.template?.id !== t.id || p.template?.revision !== t.revision) errors.push('project template does not match ' + t.id + ' r' + t.revision);
  for (const [id, s] of Object.entries(p.sources ?? {})) {
    if (!/^[a-z0-9-]+$/.test(id)) errors.push(`source id ${id} must be lowercase letters, digits and hyphens`);
    if (!/^[0-9a-f]{64}$/.test(s.sha256 ?? '')) errors.push(`source ${id}: sha256 missing`);
    if (!(s.width > 0 && s.height > 0)) errors.push(`source ${id}: dimensions missing`);
    if (!s.path && !s.data) errors.push(`source ${id}: needs a repository path or embedded data`);
    if (!s.status) errors.push(`source ${id}: status missing`);
  }
  const bySlot = Object.fromEntries(t.slots.map((s) => [s.id, s]));
  for (const id of Object.keys(p.slots ?? {})) if (!bySlot[id]) errors.push(`assignment for unknown slot ${id}`);
  for (const s of t.slots) {
    const a = p.slots?.[s.id];
    if (s.contentFrom) { if (a) errors.push(`${s.id}: shares ${s.contentFrom}, assign that slot instead`); continue; }
    if (!a) { if (!t.allowEmpty) errors.push(`slot ${s.id} unassigned`); continue; }
    if (t.allowEmpty && (s.kind === 'image' ? !a.source : s.kind === 'swatch' ? !a.hex : false)) continue; // still a placeholder
    if (s.kind === 'image') {
      const src = p.sources?.[a.source];
      if (!src) { errors.push(`${s.id}: missing source ${a.source}`); continue; }
      const c = a.crop;
      if (!c || c.x < 0 || c.y < 0 || c.w <= 0 || c.h <= 0 || c.x + c.w > src.width || c.y + c.h > src.height) errors.push(`${s.id}: crop outside source`);
    }
    if (s.kind === 'text' && typeof a.text !== 'string') errors.push(`${s.id}: text missing`);
    if (s.kind === 'swatch') {
      if (!HEX.test(a.hex ?? '')) errors.push(`${s.id}: hex must be #RRGGBB uppercase`);
      if (!a.name) errors.push(`${s.id}: name missing`);
      if (!a.valueSource) errors.push(`${s.id}: valueSource missing`);
      if (a.texture && !p.sources?.[a.texture.source]) errors.push(`${s.id}: missing texture source`);
    }
  }
  return errors;
}

// How much of the sheet's required coverage is filled with real content. Placeholder art counts as
// filled only when the caller asks (placeholder sources carry status "placeholder").
export function coverageStatus(t, p, { countPlaceholders = false } = {}) {
  const bySlot = Object.fromEntries(t.slots.map((s) => [s.id, s]));
  const filled = (id) => {
    const a = p.slots?.[id];
    if (!a || a.visible === false) return false;
    if (bySlot[id]?.kind === 'swatch' && !a.hex) return false;
    if (a.placeholder && !countPlaceholders) return false;
    if (bySlot[id]?.kind === 'swatch') return true;
    const src = p.sources?.[a.source];
    return !!src && (countPlaceholders || src.status !== 'placeholder');
  };
  return (t.coverage ?? []).map((c) => {
    const done = c.slots.filter(filled).length;
    return { id: c.id, page: c.page ?? null, label: c.label ?? c.id, optional: !!c.optional, required: c.slots.length, filled: done, complete: done === c.slots.length };
  });
}

// After a layout change (an optional section hidden, a repeat count lowered), park assignments
// whose slots no longer exist instead of dropping them, and bring them back when the slot returns.
export function reconcileSlots(project, template) {
  const ids = new Set(template.slots.map((s) => s.id));
  const slots = {};
  const parked = { ...(project.parked ?? {}) };
  for (const [id, a] of Object.entries(project.slots ?? {})) (ids.has(id) ? slots : parked)[id] = a;
  for (const id of ids) if (!slots[id] && parked[id]) { slots[id] = parked[id]; delete parked[id]; }
  return { ...project, slots, parked };
}

export function newProject(ref, { id, asset } = {}) {
  return { format: PROJECT_FORMAT, id: id ?? `${ref.id}-draft`, revision: 1, template: { id: ref.id, revision: ref.revision, options: ref.options ?? {} },
    asset: asset ?? { code: '', title: '' }, status: 'draft', sources: {}, slots: {}, parked: {}, history: [] };
}

// Replace one slot's assignment, keeping the previous one in history. Returns a new project.
export function updateSlot(project, slotId, patch, note = '') {
  const prev = project.slots[slotId];
  const next = { ...prev, ...patch, rev: (prev?.rev ?? 1) + 1 };
  return {
    ...project,
    slots: { ...project.slots, [slotId]: next },
    history: [...(project.history ?? []), { slot: slotId, rev: prev?.rev ?? 1, assignment: prev, replacedAt: new Date().toISOString(), note }],
  };
}

export function addSource(project, id, source) {
  if (project.sources[id]) throw Error('source id exists: ' + id);
  return { ...project, sources: { ...project.sources, [id]: source } };
}

export function serializeProject(p) {
  return JSON.stringify(p, null, 2) + '\n';
}

export function parseProject(text) {
  const p = JSON.parse(text);
  if (p.format !== PROJECT_FORMAT) throw Error('Not a Studio project file');
  return p;
}

// Per-slot raster honesty: how many output pixels each source pixel covers at a given export scale.
export function rasterReport(template, project, placeImage, exportScale = 1) {
  const rows = [];
  for (const s of template.slots) {
    const a = project.slots[s.id];
    if (s.kind !== 'image' || !a || !a.crop || !a.source || a.visible === false) continue;
    const p = placeImage(s, a, template);
    const density = p.scale * exportScale;
    const vector = project.sources?.[a.source]?.mime === 'image/svg+xml'; // vector sources scale without loss
    rows.push({ slot: s.id, source: a.source, displayScale: +p.scale.toFixed(3), outputPxPerSourcePx: +density.toFixed(3), vector, upsampled: !vector && density > 1.001 });
  }
  return rows;
}

export function provenance(template, project, exportScale, placeImage, page = null) {
  return {
    format: 'wsh-studio-export',
    page,
    exportedAt: new Date().toISOString(),
    template: { id: template.id, revision: template.revision, options: template.options ?? null, tokensRevision: template.tokensRevision ?? null },
    project: { id: project.id, asset: project.asset, status: project.status },
    exportScale,
    sources: Object.fromEntries(Object.entries(project.sources).map(([id, s]) => [id, { path: s.path ?? null, name: s.name ?? null, sha256: s.sha256, revision: s.revision ?? null, status: s.status }])),
    slots: Object.fromEntries(template.slots.map((s) => {
      const a = project.slots[s.id] ?? {};
      return [s.id, { kind: s.kind, rev: a.rev ?? 1, visible: a.visible !== false, source: a.source ?? a.texture?.source ?? null, crop: a.crop ?? a.texture?.crop ?? null, hex: a.hex ?? null }];
    })),
    raster: rasterReport(template, project, placeImage, exportScale),
  };
}
