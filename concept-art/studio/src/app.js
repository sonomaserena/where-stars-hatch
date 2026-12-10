// Concept Art Studio page: projects, sheet composer, asset library and plans.
// Views share one state object; every project change goes through commit()/setProject() so the
// sheet re-renders, checks rerun and the local draft is autosaved.
import { renderSheet, placeImage } from './compose.js';
import { FONT_FILES, fontFaceCss } from './fonts.js';
import { CATALOG, layoutEntries, resolveTemplate } from './catalog.js';
import { layoutControls } from './layout.js';
import { fillPlaceholders, clearPlaceholders } from './placeholders.js';
import { validateTemplate, validateProject, updateSlot, addSource, serializeProject, parseProject, sha256Hex, rasterReport, provenance,
  coverageStatus, reconcileSlots, newProject } from './model.js';
import * as store from './store.js';

const STUDIO = new URL('../', import.meta.url);
const REPO_ROOT = new URL('../../', STUDIO); // repository root as served by serve.mjs
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const state = {
  view: 'projects', template: null, layout: null, project: null, page: null, sources: {}, sourceStatus: {}, selected: null,
  guides: false, zoom: 'fit', library: null, libFilter: { folder: '', q: '' }, libPick: null, plan: null,
  checks: { overflow: [], raster: [], errors: [], coverage: [] }, saveState: '', storage: 'unknown',
};
window.studio = state; // inspection hook for local tests

function toast(msg) {
  const t = $('toast'); t.textContent = msg; t.style.display = 'block';
  clearTimeout(toast.h); toast.h = setTimeout(() => { t.style.display = 'none'; }, 2800);
}

async function loadJson(path) {
  const r = await fetch(new URL(path, STUDIO), { cache: 'no-store' });
  if (!r.ok) throw Error(`${path}: ${r.status}`);
  return r.json();
}

function imageSize(blob) {
  return new Promise((ok, fail) => {
    const img = new Image();
    const url = URL.createObjectURL(blob);
    img.onload = () => { ok({ width: img.naturalWidth, height: img.naturalHeight }); URL.revokeObjectURL(url); };
    img.onerror = () => { fail(Error('Not a readable image')); URL.revokeObjectURL(url); };
    img.src = url;
  });
}
const toDataUrl = (blob) => new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(blob); });

// ---------- sources ----------

const sourceCache = new Map(); // sha256 -> { href, blob, status }
async function resolveSource(id, s) {
  let c = sourceCache.get(s.sha256);
  if (!c) {
    try {
      const href = s.data ?? new URL(s.path, REPO_ROOT).href;
      const blob = await (await fetch(href, { cache: 'no-store' })).blob();
      const hash = await sha256Hex(await blob.arrayBuffer());
      c = { href, blob, status: hash === s.sha256 ? 'verified' : 'checksum mismatch' };
    } catch (e) { c = { status: 'missing: ' + e.message }; }
    if (c.status === 'verified') sourceCache.set(s.sha256, c);
  }
  if (c.blob) state.sources[id] = { href: c.href, width: s.width, height: s.height, blob: c.blob };
  state.sourceStatus[id] = c.status;
}
async function resolveSources(project) {
  state.sources = {}; state.sourceStatus = {};
  await Promise.all(Object.entries(project.sources).map(([id, s]) => resolveSource(id, s)));
}

// ---------- project lifecycle ----------

const pageSlots = () => state.template.slots.filter((s) => !s.page || s.page === state.page);
const slotById = (id) => state.template.slots.find((s) => s.id === id);

async function openProject(project, { note } = {}) {
  const { template, layout } = await resolveTemplate(project.template, loadJson);
  const errors = validateTemplate(template);
  if (errors.length) throw Error('Template invalid: ' + errors.join('; '));
  state.template = template; state.layout = layout;
  state.project = reconcileSlots(project, template);
  state.page = template.pages?.[0]?.id ?? null;
  state.selected = null;
  await resolveSources(state.project);
  showView('sheet');
  refresh();
  if (note) toast(note);
}

// Replace the whole project (layout change, placeholders, restore) and keep everything in step.
async function setProject(project, { resolve = false } = {}) {
  state.project = project;
  if (resolve) {
    const missing = Object.entries(project.sources).filter(([id]) => !state.sourceStatus[id]);
    await Promise.all(missing.map(([id, s]) => resolveSource(id, s)));
  }
  refresh(); scheduleSave();
}

function refresh() {
  state.checks.errors = validateProject(state.project, state.template);
  render(); renderPages(); renderLists(); renderEditor(); renderLayoutPanel(); renderProjectPanel();
  const a = state.project.asset ?? {};
  $('project-name').textContent = `${[a.code, a.title].filter(Boolean).join(' ') || state.project.id} · ${CATALOG[`${state.template.id}@${state.template.revision}`]?.title ?? state.template.id} r${state.template.revision}`;
}

async function setOptions(options) {
  const ref = { ...state.project.template, options };
  const { template } = await resolveTemplate(ref, loadJson);
  state.template = template;
  if (state.page && !template.pages.some((p) => p.id === state.page)) state.page = template.pages[0].id;
  if (state.selected && !slotById(state.selected)) state.selected = null;
  await setProject(reconcileSlots({ ...state.project, template: { ...ref, options: template.options } }, template));
}

function commit(patch, note, id = state.selected) {
  const a = state.project.slots[id];
  if (a?.locked && !('locked' in patch)) { toast('This slot is locked. Unlock it to edit.'); renderEditor(); return; }
  state.project = updateSlot(state.project, id, patch, note);
  refresh(); scheduleSave();
}

async function newSheet(key) {
  const entry = CATALOG[key];
  const [id, rev] = key.split('@');
  const stamp = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 12);
  const project = newProject({ id, revision: Number(rev) }, { id: `${id}-${stamp}`, asset: { code: '', title: '', category: entry.title } });
  await openProject(project, { note: `New blank ${entry.title.toLowerCase()} sheet` });
  scheduleSave();
}

// ---------- autosave ----------

let saveTimer;
function scheduleSave() {
  clearTimeout(saveTimer);
  state.saveState = 'unsaved changes';
  renderSaveState();
  saveTimer = setTimeout(saveNow, 500);
}
async function saveNow() {
  clearTimeout(saveTimer);
  if (!state.project) return;
  try {
    await store.saveDraft(state.project);
    state.saveState = 'saved on this device ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch (e) { state.saveState = 'not saved locally: ' + e.message; }
  renderSaveState();
}
state.saved = () => saveNow();
function renderSaveState() { $('save-state').textContent = state.saveState; }

// ---------- rendering ----------

function render() {
  const svg = renderSheet(state.template, state.project, state.sources, { guides: state.guides, highlight: state.selected, page: state.page });
  $('stage').innerHTML = svg;
  const el = $('stage').querySelector('svg');
  if (state.zoom !== 'fit') el.style.width = `${state.template.canvas.width * Number(state.zoom)}px`;
  runChecks();
}

let checksRun = 0;
async function runChecks() {
  const run = ++checksRun;
  await document.fonts.ready;
  if (run !== checksRun) return;
  const overflow = [];
  for (const el of $('stage').querySelectorAll('text[data-box]')) {
    const [x, y, w, h] = el.dataset.box.split(' ').map(Number);
    const bb = el.getBBox();
    if (bb.width === 0) continue;
    const tol = 1.5;
    if (bb.x < x - tol || bb.x + bb.width > x + w + tol || bb.y < y - tol - 2 || bb.y + bb.height > y + h + tol + 2) overflow.push(el.closest('[data-slot]')?.dataset.slot ?? '?');
  }
  state.checks.overflow = [...new Set(overflow)];
  state.checks.raster = rasterReport(state.template, state.project, placeImage, Number($('export-scale').value));
  state.checks.coverage = coverageStatus(state.template, state.project);
  renderChecks();
}

function renderChecks() {
  const c = state.checks;
  const up = c.raster.filter((r) => r.upsampled);
  const missing = Object.entries(state.sourceStatus).filter(([, s]) => s !== 'verified');
  const req = c.coverage.reduce((n, g) => n + g.required, 0);
  const real = c.coverage.reduce((n, g) => n + g.filled, 0);
  const open = c.coverage.filter((g) => !g.complete).map((g) => `${g.label} ${g.filled}/${g.required}`);
  const items = [];
  items.push(c.errors.length ? `<li class="warn">Project: ${c.errors.map(esc).join('; ')}</li>` : '<li class="ok">Project matches its template.</li>');
  items.push(c.overflow.length ? `<li class="warn">Text outside its box (this page): ${c.overflow.map(esc).join(', ')}</li>` : '<li class="ok">No text outside its box on this page.</li>');
  items.push(missing.length ? `<li class="warn">Sources: ${missing.map(([k, v]) => `${esc(k)} ${esc(v)}`).join('; ')}</li>` : '<li class="ok">All sources present and checksums verified.</li>');
  if (req) items.push(real === req ? `<li class="ok">Required coverage: all ${req} required slots hold real content.</li>`
    : `<li class="warn">Required coverage: ${real} of ${req} required slots hold real content (placeholders do not count). Open: ${open.map(esc).join(', ')}</li>`);
  items.push(up.length ? `<li class="warn">At PNG ${$('export-scale').value}× these panels are enlarged beyond their source pixels (no added detail): ${up.map((r) => `${esc(r.slot)} ×${r.outputPxPerSourcePx}`).join(', ')}</li>`
    : `<li class="ok">At PNG ${$('export-scale').value}× no raster panel is enlarged beyond its source pixels.</li>`);
  $('checks').innerHTML = `<ul class="checks">${items.join('')}</ul>`;
}

function renderPages() {
  const pages = state.template.pages ?? [];
  $('pages').innerHTML = pages.length > 1 ? pages.map((p, i) => `<button data-page="${p.id}" class="${p.id === state.page ? 'sel' : ''}" role="tab" aria-selected="${p.id === state.page}">${i + 1}. ${esc(p.title)}</button>`).join('') : '';
}

function renderLists() {
  const f = $('slot-filter').value.trim().toLowerCase();
  $('slot-list').innerHTML = pageSlots().filter((s) => !s.contentFrom && (!f || s.id.toLowerCase().includes(f))).map((s) => {
    const a = state.project.slots[s.id];
    const tags = [s.kind, a?.visible === false && 'hidden', a?.locked && 'locked', a?.placeholder && 'placeholder', s.kind === 'image' && !a?.source && 'empty'].filter(Boolean).join(' · ');
    return `<button data-pick="${esc(s.id)}" class="${s.id === state.selected ? 'sel' : ''}">${esc(s.id)}<span class="kind">${tags}</span></button>`;
  }).join('');
  const hidden = new Set(state.project.hiddenLayers ?? []);
  $('layers').innerHTML = state.template.layers.map((l) => `<label class="row"><input type="checkbox" data-layer="${l}" ${hidden.has(l) ? '' : 'checked'}> ${l}</label>`).join('');
  $('sources').innerHTML = Object.entries(state.project.sources).map(([id, s]) =>
    `<div class="row"><strong>${esc(id)}</strong> <span class="${state.sourceStatus[id] === 'verified' ? 'ok' : 'warn'}">${esc(state.sourceStatus[id] ?? '')}</span></div>
     <div class="muted">${esc(s.path ?? s.name ?? '')} · ${s.width}×${s.height} · ${s.sha256.slice(0, 12)}…<br>${esc(s.status)}</div>`).join('') || '<p class="muted">No sources yet. Import an image or choose one from the library.</p>';
}

function field(label, id, value, type = 'number', extra = '') {
  return `<div class="row"><label for="${id}">${label}</label><input type="${type}" id="${id}" value="${esc(value ?? '')}" ${extra}></div>`;
}

function renderEditor() {
  const id = state.selected;
  if (!id) { $('editor').innerHTML = '<p class="muted">Tap a panel, label or swatch on the sheet, or pick one from the slot list.</p>'; return; }
  const slot = slotById(id);
  const a = state.project.slots[id] ?? {};
  const lock = a.locked ? 'disabled' : '';
  let html = `<div class="row"><strong>${esc(id)}</strong><span class="muted">${slot.kind} · rev ${a.rev ?? 0}${slot.required ? ' · required' : ''}${a.placeholder ? ' · placeholder' : ''}</span></div>`;
  if (slot.kind === 'image') {
    const opts = ['<option value="">(empty: show placeholder panel)</option>', ...Object.keys(state.project.sources).map((k) => `<option value="${esc(k)}" ${k === a.source ? 'selected' : ''}>${esc(k)}</option>`)].join('');
    html += `<div class="row"><label>Source</label><select id="ed-source" ${lock}>${opts}</select></div>
      <div class="row"><label class="filebtn">Import image<input type="file" id="ed-import" accept="image/png,image/jpeg,image/webp" ${lock}></label><button id="ed-library" ${lock}>Choose from library</button></div>`;
    if (a.source) {
      html += `<div class="muted" style="margin-top:6px">Crop on source (x, y, w, h)</div>
      <div class="grid4">${['x', 'y', 'w', 'h'].map((k) => `<input type="number" id="ed-crop-${k}" value="${a.crop?.[k] ?? 0}" aria-label="crop ${k}" ${lock}>`).join('')}</div>
      <div class="row"><label>Fit</label><select id="ed-fit" ${lock}><option ${a.fit !== 'cover' ? 'selected' : ''}>contain</option><option ${a.fit === 'cover' ? 'selected' : ''}>cover</option></select></div>
      ${field('Ground y', 'ed-ground', a.groundY ?? '', 'number', `placeholder="${slot.baseline ? 'baseline: ' + esc(slot.baseline) : 'no shared baseline'}" ${lock}`)}
      ${field('Zoom', 'ed-zoom', a.zoom ?? 1, 'number', `step="0.05" min="0.1" ${lock}`)}
      ${field('Offset x', 'ed-ox', a.offset?.x ?? 0, 'number', lock)}${field('Offset y', 'ed-oy', a.offset?.y ?? 0, 'number', lock)}
      ${field('Feather', 'ed-feather', a.feather ?? 0, 'number', `min="0" max="30" ${lock}`)}`;
    } else html += `<p class="muted">${esc(slot.placeholder ?? '')}</p>`;
  } else if (slot.kind === 'text') {
    html += `<textarea id="ed-text" ${lock}>${esc(a.text ?? slot.default ?? '')}</textarea><div class="muted">Style ${esc(slot.style)}; ${slot.wrap ? 'wraps automatically, line breaks start a new paragraph' : 'one line per line break'}.</div>`;
  } else {
    const hex = a.hex ?? '';
    html += `<div class="row"><label>Name</label></div><textarea id="ed-name" style="min-height:48px" ${lock}>${esc(a.name ?? slot.default?.name ?? '')}</textarea>
      <div class="row"><label for="ed-hex">Hex</label><input type="text" id="ed-hex" value="${esc(hex)}" placeholder="#RRGGBB" style="width:110px" ${lock}><input type="color" id="ed-color" value="${(hex || '#cccccc').toLowerCase()}" ${lock}></div>
      ${field('Value from', 'ed-vsrc', a.valueSource ?? 'entered in Studio', 'text', `style="flex:1" ${lock}`)}`;
  }
  const canRevert = state.project.history?.some((h) => h.slot === id);
  html += `<label class="row"><input type="checkbox" id="ed-visible" ${a.visible === false ? '' : 'checked'} ${lock}> visible</label>
    <label class="row"><input type="checkbox" id="ed-locked" ${a.locked ? 'checked' : ''}> locked (protects approved content from edits)</label>
    <div class="row"><button id="ed-revert" ${canRevert && !a.locked ? '' : 'disabled'}>Restore previous revision</button></div>`;
  $('editor').innerHTML = html;
}

function renderLayoutPanel() {
  const panel = $('layout-panel');
  if (!state.layout) { panel.innerHTML = '<p class="muted">This is a fixed M1 template; its layout cannot be adjusted.</p>'; return; }
  const c = layoutControls(state.layout);
  const o = state.template.options ?? {};
  const hs = new Set(o.hiddenSections ?? []), hp = new Set(o.hiddenPages ?? []);
  let html = '';
  if (c.pages.length) html += `<div class="muted">Optional pages</div>` + c.pages.map((p) => `<label class="row"><input type="checkbox" data-opt-page="${p.id}" ${hp.has(p.id) ? '' : 'checked'}> ${esc(p.title)}</label>`).join('');
  if (c.sections.length) html += `<div class="muted">Optional sections</div>` + c.sections.map((s) => `<label class="row"><input type="checkbox" data-opt-section="${s.id}" ${hs.has(s.id) ? '' : 'checked'}> ${esc(s.title)}</label>`).join('');
  if (c.counts.length) html += `<div class="muted">Panel counts</div>` + c.counts.map((s) => `<div class="row"><label for="cnt-${s.id}" style="flex:1">${esc(s.title)}</label><input type="number" id="cnt-${s.id}" data-opt-count="${s.id}" min="${s.min}" max="${s.max}" value="${o.counts?.[s.id] ?? s.default}" style="width:70px"><span class="muted">${s.min}–${s.max}</span></div>`).join('');
  const rows = c.rows.filter((r) => !state.template.pages || state.template.pages.some((p) => p.id === r.page)).filter((r) => r.page === state.page);
  if (rows.length) html += `<div class="muted">Row heights on this page</div>` + rows.map((r) => `<div class="row"><label for="row-${r.id}" style="flex:1">${esc(r.id)}</label><input type="range" id="row-${r.id}" data-opt-row="${r.id}" min="0.4" max="2" step="0.05" value="${o.rowWeights?.[r.id] ?? r.weight}"></div>`).join('');
  html += `<div class="row"><button id="layout-reset">Reset layout</button></div>`;
  panel.innerHTML = html;
}

async function renderProjectPanel() {
  const p = state.project;
  const a = p.asset ?? {};
  let html = `${field('Asset code', 'pj-code', a.code ?? '', 'text', 'style="flex:1"')}${field('Asset name', 'pj-title', a.title ?? '', 'text', 'style="flex:1"')}
    ${field('Plan', 'pj-plan', a.plan ?? '', 'text', 'style="flex:1" placeholder="concept-art/engine/plans/…"')}
    <div class="row"><label>Status</label></div><textarea id="pj-status" style="min-height:48px">${esc(p.status ?? '')}</textarea>
    <div class="row"><button id="placeholders-fill">Fill empty slots with placeholders</button><button id="placeholders-clear">Clear placeholders</button></div>
    <div class="row"><button id="snapshot-save">Save named revision</button></div><div id="snapshots" class="muted">…</div>`;
  $('project-panel').innerHTML = html;
  try {
    const snaps = await store.listSnapshots(p.id);
    $('snapshots').innerHTML = snaps.length ? snaps.map((s) => `<div class="row"><span style="flex:1">${esc(s.label)} · ${new Date(s.at).toLocaleString()}</span><button data-restore="${s.key}">Restore</button></div>`).join('') : 'No named revisions yet.';
  } catch (e) { $('snapshots').textContent = 'Revisions unavailable: ' + e.message; }
}

// ---------- imports and library ----------

async function importIntoSlot(file) {
  const bytes = await file.arrayBuffer();
  const sha = await sha256Hex(bytes);
  const blob = new Blob([bytes], { type: file.type });
  const { width, height } = await imageSize(blob);
  const id = 'import-' + sha.slice(0, 10);
  if (!state.project.sources[id]) {
    const data = await toDataUrl(blob);
    state.project = addSource(state.project, id, { name: file.name, mime: file.type, sha256: sha, width, height, data,
      status: 'imported in Studio, unreviewed; not approved artwork', importedAt: new Date().toISOString() });
    state.sources[id] = { href: data, width, height, blob };
    state.sourceStatus[id] = 'verified';
  }
  commit({ source: id, crop: { x: 0, y: 0, w: width, h: height }, fit: 'contain', groundY: undefined, align: 'center', zoom: 1, offset: { x: 0, y: 0 }, feather: 0, placeholder: false }, 'imported ' + file.name);
  toast(`Imported ${file.name} (${width}×${height}) into ${state.selected}`);
}

async function useArtwork(path, slotId = state.libPick ?? state.selected) {
  const art = state.library.artwork.find((x) => x.path === path);
  const slot = slotId && slotById(slotId);
  if (!art || !slot || slot.kind !== 'image') throw Error('Select an image slot on the sheet first');
  const id = 'art-' + art.sha256.slice(0, 10);
  if (!state.project.sources[id]) {
    state.project = addSource(state.project, id, { path: art.path, sha256: art.sha256, width: art.width, height: art.height,
      status: 'registered concept art used as reference material; approval scope as recorded in its own plan or inventory entry' });
    await resolveSource(id, state.project.sources[id]);
  }
  state.selected = slotId; state.libPick = null;
  commit({ source: id, crop: { x: 0, y: 0, w: art.width, h: art.height }, fit: 'contain', groundY: undefined, align: 'center', zoom: 1, offset: { x: 0, y: 0 }, feather: 0, placeholder: false }, 'library ' + art.path);
  showView('sheet');
  toast(`${art.code ?? ''} ${art.title} placed in ${slotId}. Set its crop in the slot editor.`);
}

async function loadLibrary() {
  if (!state.library) state.library = await loadJson('library/index.json');
  return state.library;
}

function renderLibrary() {
  const lib = state.library;
  if (!lib) { $('library-grid').innerHTML = '<p class="muted">Loading…</p>'; return; }
  const folders = [...new Set(lib.artwork.map((a) => a.folder))].sort();
  const sel = $('lib-folder');
  if (sel.options.length <= 1) sel.innerHTML = '<option value="">All folders</option>' + folders.map((f) => `<option>${esc(f)}</option>`).join('');
  const q = state.libFilter.q.toLowerCase();
  const items = lib.artwork.filter((a) => (!state.libFilter.folder || a.folder === state.libFilter.folder) && (!q || `${a.code} ${a.title} ${a.path}`.toLowerCase().includes(q)));
  $('lib-pick').innerHTML = state.libPick ? `Choosing artwork for <strong>${esc(state.libPick)}</strong>. <button id="lib-cancel">Cancel</button>` : '';
  $('library-grid').innerHTML = items.map((a) => `<button class="card" data-art="${esc(a.path)}"><img src="${esc(new URL(a.thumb, STUDIO).href)}" alt="" loading="lazy" width="180" height="${Math.round(180 * a.height / a.width)}"><span><strong>${esc(a.code ?? '')}</strong> ${esc(a.title)}</span></button>`).join('') || '<p class="muted">Nothing matches.</p>';
}

function renderArtworkDetail(path) {
  const a = state.library.artwork.find((x) => x.path === path);
  const canUse = state.project && (state.libPick || (state.selected && slotById(state.selected)?.kind === 'image'));
  $('library-detail').innerHTML = `<img src="${esc(new URL(a.thumb, STUDIO).href)}" alt="${esc(a.title)}" style="width:100%">
    <h3>${esc(a.code ?? '')} ${esc(a.title)}</h3>
    <div class="muted">${esc(a.path)}<br>${a.width}×${a.height} · ${(a.bytes / 1e6).toFixed(2)} MB · SHA-256 ${a.sha256.slice(0, 16)}…</div>
    <p class="muted">Registered reference. Being in the library is not approval: check the sheet's own plan or inventory record.</p>
    ${a.plans.length ? `<div class="row">Plans: ${a.plans.map((p) => `<button data-open-plan="${esc(p)}">${esc(p)}</button>`).join('')}</div>` : ''}
    <div class="row"><a class="filebtn" href="${esc(new URL(a.path, REPO_ROOT).href)}" target="_blank" rel="noopener">Open full image</a>
    <button data-use-art="${esc(a.path)}" ${canUse ? '' : 'disabled title="Open a sheet and select an image slot first"'}>Use in ${esc(state.libPick ?? state.selected ?? 'selected slot')}</button></div>`;
}

function renderPlans() {
  const lib = state.library;
  if (!lib) return;
  $('plan-list').innerHTML = lib.plans.map((p) => `<button data-plan="${esc(p.id)}" class="${state.plan === p.id ? 'sel' : ''}"><strong>${esc(p.code)} r${String(p.revision).padStart(2, '0')}</strong> ${esc(p.title)}<span class="kind">${esc(p.status)}</span></button>`).join('');
  const p = lib.plans.find((x) => x.id === state.plan);
  if (!p) { $('plan-detail').innerHTML = '<p class="muted">Choose a plan. Plans stay authoritative in the Concept Engine; the Studio shows them read-only.</p>'; return; }
  const cov = lib.coverage[p.category];
  const art = lib.artwork.filter((a) => a.plans.includes(p.id));
  $('plan-detail').innerHTML = `<h3>${esc(p.code)} r${String(p.revision).padStart(2, '0')} · ${esc(p.title)}</h3>
    <div class="row"><span class="pill">${esc(p.status)}${p.statusDate ? ' · ' + esc(p.statusDate) : ''}</span><span class="muted">category ${esc(p.category)}${cov ? ' · ' + esc(cov.category) : ''}</span></div>
    <p class="muted">Plan approval is not artistic acceptance of any output. <a href="${esc(new URL(p.markdown, REPO_ROOT).href)}" target="_blank" rel="noopener">Plan text</a> · <a href="${esc(new URL(p.json, REPO_ROOT).href)}" target="_blank" rel="noopener">Brief JSON</a></p>
    ${cov ? `<h4>Required panels for this category</h4><p>${esc(cov.panels)}</p>` : ''}
    <h4>Generation brief</h4>${p.brief ? `<pre id="plan-brief">${esc(p.brief)}</pre><div class="row"><button id="copy-brief">Copy brief</button></div>` : `<p class="warn">${esc(p.briefError)}</p>`}
    <h4>References</h4><ul>${p.references.map((r) => `<li class="muted">${esc(r.path)} @ ${esc(r.commit.slice(0, 10))}</li>`).join('')}</ul>
    ${art.length ? `<h4>Registered artwork</h4><div class="grid-mini">${art.map((a) => `<button class="card" data-art="${esc(a.path)}"><img src="${esc(new URL(a.thumb, STUDIO).href)}" alt="" width="160"><span>${esc(a.title)}</span></button>`).join('')}</div>` : ''}
    <div class="row"><button data-new-for-plan="${esc(p.id)}">New sheet for this plan</button></div>`;
}

async function renderHome() {
  const layouts = layoutEntries();
  $('home-templates').innerHTML = layouts.map((e) => {
    const [id] = e.key.split('@');
    return `<div class="tcard"><img src="${esc(new URL(`previews/${id}-${firstPage[id] ?? ''}.png`, STUDIO).href)}" alt="" loading="lazy" onerror="this.remove()"><div><strong>${esc(e.title)}</strong><br><button data-new="${e.key}">New blank sheet</button></div></div>`;
  }).join('');
  try {
    const drafts = await store.listDrafts();
    $('home-drafts').innerHTML = drafts.length ? `<table><tr><th>Sheet</th><th>Template</th><th>Saved</th><th></th></tr>${drafts.map((d) => `<tr><td>${esc(d.title)}</td><td class="muted">${esc(d.template)}</td><td class="muted">${new Date(d.updatedAt).toLocaleString()}</td><td><button data-draft="${esc(d.id)}">Open</button> <button data-delete-draft="${esc(d.id)}">Delete</button></td></tr>`).join('')}</table>`
      : '<p class="muted">No drafts on this device yet. Every change you make is saved here automatically.</p>';
  } catch (e) { $('home-drafts').innerHTML = `<p class="warn">Local storage unavailable: ${esc(e.message)}</p>`; }
  const lib = await loadLibrary().catch(() => null);
  $('home-repo').innerHTML = lib ? lib.projects.map((p) => `<div class="row"><button data-repo-project="${esc(p.path)}">Open</button><span><strong>${esc([p.asset?.code, p.asset?.title].filter(Boolean).join(' ') || p.id)}</strong> <span class="muted">${esc(p.template.id)} r${p.template.revision} · ${esc(p.status)}</span></span></div>`).join('') : '';
  $('storage-note').textContent = state.storage;
}
const firstPage = { 'environment-tree': 'identity', 'ground-cover': 'patch', 'character-turnaround': 'identity', 'object-turnaround': 'object' };

function showView(v) {
  state.view = v;
  for (const id of ['projects', 'sheet', 'library', 'plans']) {
    $('view-' + id).hidden = id !== v;
    document.querySelector(`[data-view="${id}"]`).classList.toggle('sel', id === v);
  }
  document.querySelector('[data-view="sheet"]').disabled = !state.project;
  if (v === 'projects') renderHome();
  if (v === 'library') loadLibrary().then(renderLibrary).catch((e) => toast(e.message));
  if (v === 'plans') loadLibrary().then(renderPlans).catch((e) => toast(e.message));
}

// ---------- export ----------

function download(name, blob) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

let fontCssCache;
async function embeddedFontCss() {
  if (fontCssCache) return fontCssCache;
  const urls = {};
  for (const f of FONT_FILES) urls[f.file] = await toDataUrl(await (await fetch(new URL('fonts/' + f.file, STUDIO))).blob());
  return (fontCssCache = fontFaceCss(urls));
}

// Self-contained SVG of one page: embedded fonts and images, provenance metadata, no UI layers.
export async function exportSvgString(scale = 1, page = state.page) {
  const sources = {};
  for (const [id, s] of Object.entries(state.sources)) sources[id] = { ...s, href: s.href.startsWith('data:') ? s.href : await toDataUrl(s.blob) };
  return renderSheet(state.template, state.project, sources, { page, fontCss: await embeddedFontCss(), metadata: provenance(state.template, state.project, scale, placeImage, page) });
}

export async function exportPngBlob(scale, page = state.page) {
  const svg = await exportSvgString(scale, page);
  const { width, height } = state.template.canvas;
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const c = document.createElement('canvas');
    c.width = Math.round(width * scale); c.height = Math.round(height * scale);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return await new Promise((ok, fail) => c.toBlob((b) => (b ? ok(b) : fail(Error('PNG encoding failed'))), 'image/png'));
  } finally { URL.revokeObjectURL(url); }
}

const pageSuffix = (page) => (page && (state.template.pages?.length ?? 0) > 1 ? '-' + page : '');

async function saveProjectFile() {
  const p = structuredClone(state.project);
  if ($('embed-sources').checked) {
    for (const [id, s] of Object.entries(p.sources)) if (!s.data && state.sources[id]?.blob) s.data = await toDataUrl(state.sources[id].blob);
  }
  p.savedAt = new Date().toISOString();
  download(`${p.id}.wsh-studio.json`, new Blob([serializeProject(p)], { type: 'application/json' }));
  toast('Project file saved' + ($('embed-sources').checked ? ' with embedded images' : ' (images by repository path)'));
}

// ---------- events ----------

function bind() {
  document.querySelector('header nav').addEventListener('click', (e) => { const b = e.target.closest('[data-view]'); if (b && !b.disabled) showView(b.dataset.view); });
  $('stage').addEventListener('click', (e) => {
    const g = e.target.closest('[data-slot]');
    if (!g) return;
    const slot = slotById(g.dataset.slot);
    select(slot.contentFrom ?? slot.id);
  });
  $('pages').addEventListener('click', (e) => { const b = e.target.closest('[data-page]'); if (b) setPage(b.dataset.page); });
  $('zoom').addEventListener('change', (e) => { state.zoom = e.target.value; render(); });
  $('slot-list').addEventListener('click', (e) => { const b = e.target.closest('[data-pick]'); if (b) select(b.dataset.pick); });
  $('slot-filter').addEventListener('input', renderLists);
  $('layers').addEventListener('change', (e) => {
    const l = e.target.dataset.layer;
    const hidden = new Set(state.project.hiddenLayers ?? []);
    e.target.checked ? hidden.delete(l) : hidden.add(l);
    setProject({ ...state.project, hiddenLayers: [...hidden] });
  });
  $('guides').addEventListener('change', (e) => { state.guides = e.target.checked; render(); });
  $('export-scale').addEventListener('change', runChecks);

  $('editor').addEventListener('change', async (e) => {
    const id = e.target.id;
    const slot = slotById(state.selected);
    if (id === 'ed-locked') return commit({ locked: e.target.checked }, e.target.checked ? 'locked' : 'unlocked');
    if (id === 'ed-import') { if (e.target.files[0]) await importIntoSlot(e.target.files[0]); return; }
    if (id === 'ed-visible') return commit({ visible: e.target.checked }, e.target.checked ? 'shown' : 'hidden');
    if (slot.kind === 'image') {
      if (id === 'ed-source') {
        const src = e.target.value;
        if (!src) return commit({ source: null, crop: null, placeholder: false }, 'emptied');
        const s = state.project.sources[src];
        return commit({ source: src, crop: { x: 0, y: 0, w: s.width, h: s.height }, fit: 'contain', groundY: undefined, align: 'center', zoom: 1, offset: { x: 0, y: 0 }, feather: 0, placeholder: s.status === 'placeholder' }, 'source ' + src);
      }
      const n = (k) => Number($(k).value);
      return commit({ crop: { x: n('ed-crop-x'), y: n('ed-crop-y'), w: n('ed-crop-w'), h: n('ed-crop-h') }, fit: $('ed-fit').value, zoom: n('ed-zoom') || 1,
        offset: { x: n('ed-ox'), y: n('ed-oy') }, feather: n('ed-feather'), groundY: $('ed-ground').value === '' ? undefined : n('ed-ground') }, 'edited ' + state.selected);
    }
    if (slot.kind === 'text' && id === 'ed-text') return commit({ text: e.target.value }, 'text edited');
    if (slot.kind === 'swatch') {
      if (id === 'ed-color') $('ed-hex').value = e.target.value.toUpperCase();
      const hex = $('ed-hex').value.trim().toUpperCase();
      if (!/^#[0-9A-F]{6}$/.test(hex)) { if (id !== 'ed-name') toast('Hex must be #RRGGBB'); return; }
      return commit({ name: $('ed-name').value, hex, valueSource: $('ed-vsrc').value || 'entered in Studio', placeholder: false }, 'swatch edited');
    }
  });
  $('editor').addEventListener('click', (e) => {
    if (e.target.id === 'ed-library') { state.libPick = state.selected; showView('library'); return; }
    if (e.target.id !== 'ed-revert') return;
    const h = [...(state.project.history ?? [])].reverse().find((x) => x.slot === state.selected);
    if (h) commit({ ...(h.assignment ?? { source: null, crop: null, text: undefined, hex: undefined }) }, 'restored rev ' + h.rev);
  });

  $('layout-panel').addEventListener('change', (e) => {
    const o = structuredClone(state.template.options ?? {});
    const t = e.target;
    const toggle = (key, id, on) => { const s = new Set(o[key] ?? []); on ? s.delete(id) : s.add(id); o[key] = [...s]; };
    if (t.dataset.optPage) toggle('hiddenPages', t.dataset.optPage, t.checked);
    else if (t.dataset.optSection) toggle('hiddenSections', t.dataset.optSection, t.checked);
    else if (t.dataset.optCount) o.counts = { ...(o.counts ?? {}), [t.dataset.optCount]: Number(t.value) };
    else if (t.dataset.optRow) o.rowWeights = { ...(o.rowWeights ?? {}), [t.dataset.optRow]: Number(t.value) };
    else return;
    setOptions(o);
  });
  $('layout-panel').addEventListener('click', (e) => { if (e.target.id === 'layout-reset') setOptions({}); });

  $('project-panel').addEventListener('change', (e) => {
    const p = state.project;
    const asset = { ...(p.asset ?? {}) };
    if (e.target.id === 'pj-code') asset.code = e.target.value.trim();
    else if (e.target.id === 'pj-title') asset.title = e.target.value.trim();
    else if (e.target.id === 'pj-plan') asset.plan = e.target.value.trim();
    else if (e.target.id === 'pj-status') return setProject({ ...p, status: e.target.value });
    else return;
    setProject({ ...p, asset });
  });
  $('project-panel').addEventListener('click', async (e) => {
    if (e.target.id === 'placeholders-fill') { await setProject(await fillPlaceholders(state.project, state.template), { resolve: true }); toast('Empty slots filled with placeholder art'); }
    if (e.target.id === 'placeholders-clear') { await setProject(clearPlaceholders(state.project)); toast('Placeholders cleared'); }
    if (e.target.id === 'snapshot-save') {
      const label = prompt('Name this revision', `revision ${new Date().toLocaleString()}`);
      if (label === null) return;
      await saveNow(); await store.addSnapshot(state.project, label || 'unnamed revision'); renderProjectPanel(); toast('Revision saved on this device');
    }
    const key = e.target.dataset.restore;
    if (key) {
      const snap = await store.getSnapshot(Number(key));
      await store.addSnapshot(state.project, 'before restoring ' + snap.label);
      await openProject(snap.project, { note: 'Restored ' + snap.label });
      scheduleSave();
    }
  });

  $('save-project').addEventListener('click', saveProjectFile);
  $('open-project').addEventListener('change', async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    try { await openProject(parseProject(await f.text()), { note: 'Opened ' + f.name }); } catch (err) { toast('Could not open: ' + err.message); }
    e.target.value = '';
  });
  $('export-svg').addEventListener('click', async () => download(`${state.project.id}${pageSuffix(state.page)}.svg`, new Blob([await exportSvgString(1)], { type: 'image/svg+xml' })));
  $('export-png').addEventListener('click', async () => {
    const scale = Number($('export-scale').value);
    const pages = $('export-all').checked && state.template.pages ? state.template.pages.map((p) => p.id) : [state.page];
    try { for (const pg of pages) download(`${state.project.id}${pageSuffix(pg)}@${scale}x.png`, await exportPngBlob(scale, pg)); } catch (err) { toast('PNG export failed: ' + err.message); }
  });

  $('view-projects').addEventListener('click', async (e) => {
    const t = e.target;
    try {
      if (t.dataset.new) await newSheet(t.dataset.new);
      if (t.dataset.draft) { const d = await store.getDraft(t.dataset.draft); await openProject(d.project, { note: 'Opened local draft' }); }
      if (t.dataset.deleteDraft && confirm('Delete this local draft? Download a project file first if you need it.')) { await store.deleteDraft(t.dataset.deleteDraft); renderHome(); }
      if (t.dataset.repoProject) await openProject(await loadJson(t.dataset.repoProject), { note: 'Opened repository project' });
    } catch (err) { toast(err.message); }
  });
  $('lib-folder').addEventListener('change', (e) => { state.libFilter.folder = e.target.value; renderLibrary(); });
  $('lib-search').addEventListener('input', (e) => { state.libFilter.q = e.target.value; renderLibrary(); });
  for (const id of ['view-library', 'view-plans']) $(id).addEventListener('click', async (e) => {
    const t = e.target.closest('button,a');
    if (!t) return;
    try {
      if (t.id === 'lib-cancel') { state.libPick = null; showView('sheet'); }
      if (t.dataset.art) { if (state.view !== 'library') showView('library'); renderArtworkDetail(t.dataset.art); }
      if (t.dataset.useArt) await useArtwork(t.dataset.useArt);
      if (t.dataset.openPlan) { state.plan = t.dataset.openPlan; showView('plans'); }
      if (t.dataset.plan) { state.plan = t.dataset.plan; renderPlans(); }
      if (t.id === 'copy-brief') { await navigator.clipboard.writeText($('plan-brief').textContent); toast('Brief copied'); }
      if (t.dataset.newForPlan) {
        const p = state.library.plans.find((x) => x.id === t.dataset.newForPlan);
        const key = Object.keys(CATALOG).find((k) => CATALOG[k].kind === 'layout' && k.startsWith({ tree: 'environment-tree', ground: 'ground-cover', people: 'character-turnaround', companion: 'character-turnaround' }[p.category] ?? 'object-turnaround'));
        await newSheet(key);
        await setProject({ ...state.project, asset: { ...state.project.asset, code: p.code, title: p.title.split(' — ')[0], plan: p.markdown } });
      }
    } catch (err) { toast(err.message); }
  });
  window.addEventListener('beforeunload', () => { if (state.saveState === 'unsaved changes') saveNow(); });
}

function select(id) { state.selected = id; render(); renderLists(); renderEditor(); }
function setPage(page) { state.page = page; state.selected = null; render(); renderPages(); renderLists(); renderEditor(); renderLayoutPanel(); }

bind();
state.ready = (async () => {
  store.requestPersistence().then((ok) => { state.storage = ok ? 'This browser has agreed to keep Studio storage.' : 'This browser may clear Studio storage under pressure: keep project files as backups.'; });
  if ('serviceWorker' in navigator && location.protocol.startsWith('http') && !new URLSearchParams(location.search).has('nosw')) {
    navigator.serviceWorker.register(new URL('sw.js', STUDIO)).catch(() => {});
  }
  const params = new URLSearchParams(location.search);
  const q = params.get('project');
  try {
    if (q) {
      if (/^[a-z][a-z0-9+.-]*:|^\/\/|\.\./i.test(q)) throw Error('project must be a path inside the Studio');
      await openProject(await loadJson(q));
    } else showView(params.get('view') ?? 'projects');
  } catch (e) { $('project-name').textContent = 'Error: ' + e.message; throw e; }
})();
state.api = { exportSvgString, exportPngBlob, openProject, newSheet, setOptions, setPage, select, useArtwork, showView, render,
  fillPlaceholders: async () => setProject(await fillPlaceholders(state.project, state.template), { resolve: true }),
  clearPlaceholders: () => setProject(clearPlaceholders(state.project)), store };
