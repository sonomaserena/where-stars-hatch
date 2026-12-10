// Concept Art Studio M1 page: preview, slot inspector, import, save/open and export.
import { renderSheet, placeImage } from './compose.js';
import { FONT_FILES, fontFaceCss } from './fonts.js';
import { validateTemplate, validateProject, updateSlot, addSource, serializeProject, parseProject, sha256Hex, rasterReport, provenance } from './model.js';

const TEMPLATES = { 'tree-species@1': 'templates/tree-species-v1.json' };
const REPO_ROOT = new URL('../../', location.href); // repository root as served by serve.mjs
const $ = (id) => document.getElementById(id);

const state = { template: null, project: null, sources: {}, sourceStatus: {}, selected: null, guides: false, checks: { overflow: [], raster: [], errors: [] } };
window.studio = state; // inspection hook for local tests

function toast(msg) {
  const t = $('toast'); t.textContent = msg; t.style.display = 'block';
  clearTimeout(toast.h); toast.h = setTimeout(() => { t.style.display = 'none'; }, 2600);
}

async function loadJson(url) {
  const r = await fetch(url, { cache: 'no-store' });
  if (!r.ok) throw Error(`${url}: ${r.status}`);
  return r.json();
}

async function loadTemplate(ref) {
  const path = TEMPLATES[`${ref.id}@${ref.revision}`];
  if (!path) throw Error(`No template ${ref.id} r${ref.revision} in this Studio build`);
  const t = await loadJson(new URL(path, new URL('../', import.meta.url)));
  const errors = validateTemplate(t);
  if (errors.length) throw Error('Template invalid: ' + errors.join('; '));
  return t;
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

// Resolve each source to an href and check its bytes against the recorded checksum.
async function resolveSources(project) {
  state.sources = {}; state.sourceStatus = {};
  for (const [id, s] of Object.entries(project.sources)) {
    try {
      const blob = s.data ? await (await fetch(s.data)).blob() : await (await fetch(new URL(s.path, REPO_ROOT), { cache: 'no-store' })).blob();
      const hash = await sha256Hex(await blob.arrayBuffer());
      const href = s.data ?? new URL(s.path, REPO_ROOT).href;
      state.sources[id] = { href, width: s.width, height: s.height, blob };
      state.sourceStatus[id] = hash === s.sha256 ? 'verified' : 'checksum mismatch';
    } catch (e) {
      state.sourceStatus[id] = 'missing: ' + e.message;
    }
  }
}

async function openProject(project) {
  const template = await loadTemplate(project.template);
  const errors = validateProject(project, template);
  state.template = template; state.project = project; state.selected = null;
  await resolveSources(project);
  state.checks.errors = errors;
  render(); renderLists(); renderEditor();
  $('project-name').textContent = `${project.asset?.code ?? ''} ${project.asset?.title ?? project.id} · template ${template.id} r${template.revision}`;
}

function render() {
  const svg = renderSheet(state.template, state.project, state.sources, { guides: state.guides, highlight: state.selected });
  $('stage').innerHTML = svg;
  runChecks();
}

async function runChecks() {
  await document.fonts.ready;
  const overflow = [];
  for (const el of $('stage').querySelectorAll('text[data-box]')) {
    const [x, y, w, h] = el.dataset.box.split(' ').map(Number);
    const bb = el.getBBox();
    if (bb.width === 0) continue;
    const tol = 1.5;
    if (bb.x < x - tol || bb.x + bb.width > x + w + tol || bb.y < y - tol - 2 || bb.y + bb.height > y + h + tol + 2) {
      overflow.push(el.closest('[data-slot]')?.dataset.slot ?? '?');
    }
  }
  state.checks.overflow = [...new Set(overflow)];
  state.checks.raster = rasterReport(state.template, state.project, placeImage, Number($('export-scale').value));
  renderChecks();
}

function renderChecks() {
  const c = state.checks;
  const up = c.raster.filter((r) => r.upsampled);
  const missing = Object.entries(state.sourceStatus).filter(([, s]) => s !== 'verified');
  const items = [];
  items.push(c.errors.length ? `<li class="warn">Project: ${c.errors.map(escapeHtml).join('; ')}</li>` : '<li class="ok">Project matches template; every slot assigned.</li>');
  items.push(c.overflow.length ? `<li class="warn">Text outside its box: ${c.overflow.join(', ')}</li>` : '<li class="ok">No text outside its box.</li>');
  items.push(missing.length ? `<li class="warn">Sources: ${missing.map(([k, v]) => `${k} ${v}`).join('; ')}</li>` : '<li class="ok">All sources present and checksums verified.</li>');
  items.push(up.length ? `<li class="warn">At PNG ${$('export-scale').value}× these panels are enlarged beyond their source pixels (no added detail): ${up.map((r) => `${r.slot} ×${r.outputPxPerSourcePx}`).join(', ')}</li>` : `<li class="ok">At PNG ${$('export-scale').value}× no panel is enlarged beyond its source pixels.</li>`);
  $('checks').innerHTML = `<ul class="checks">${items.join('')}</ul>`;
}

const escapeHtml = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function renderLists() {
  const t = state.template;
  const f = $('slot-filter').value.trim().toLowerCase();
  $('slot-list').innerHTML = t.slots.filter((s) => !f || s.id.includes(f)).map((s) =>
    `<button data-pick="${s.id}" class="${s.id === state.selected ? 'sel' : ''}">${s.id}<span class="kind">${s.kind}${state.project.slots[s.id]?.visible === false ? ' · hidden' : ''}</span></button>`).join('');
  const hidden = new Set(state.project.hiddenLayers ?? []);
  $('layers').innerHTML = t.layers.map((l) => `<label class="row"><input type="checkbox" data-layer="${l}" ${hidden.has(l) ? '' : 'checked'}> ${l}</label>`).join('');
  $('sources').innerHTML = Object.entries(state.project.sources).map(([id, s]) =>
    `<div class="row"><strong>${escapeHtml(id)}</strong> <span class="${state.sourceStatus[id] === 'verified' ? 'ok' : 'warn'}">${escapeHtml(state.sourceStatus[id] ?? '')}</span></div>
     <div class="muted">${escapeHtml(s.path ?? s.name ?? '')} · ${s.width}×${s.height} · ${s.sha256.slice(0, 12)}…<br>${escapeHtml(s.status)}</div>`).join('');
}

function field(label, id, value, type = 'number', extra = '') {
  return `<div class="row"><label for="${id}">${label}</label><input type="${type}" id="${id}" value="${escapeHtml(value ?? '')}" ${extra}></div>`;
}

function renderEditor() {
  const id = state.selected;
  if (!id) { $('editor').innerHTML = '<p class="muted">Tap a panel, label or swatch on the sheet, or pick one below.</p>'; return; }
  const slot = state.template.slots.find((s) => s.id === id);
  const a = state.project.slots[id];
  const vis = `<label class="row"><input type="checkbox" id="ed-visible" ${a.visible === false ? '' : 'checked'}> visible</label>`;
  let html = `<div class="row"><strong>${id}</strong><span class="muted">${slot.kind} · rev ${a.rev ?? 1}</span></div>`;
  if (slot.kind === 'image') {
    const opts = Object.keys(state.project.sources).map((k) => `<option value="${k}" ${k === a.source ? 'selected' : ''}>${k}</option>`).join('');
    html += `<div class="row"><label>Source</label><select id="ed-source">${opts}</select></div>
      <label class="filebtn">Import image into this slot<input type="file" id="ed-import" accept="image/png,image/jpeg,image/webp"></label>
      <div class="muted" style="margin-top:6px">Crop on source (x, y, w, h)</div>
      <div class="grid4">${['x', 'y', 'w', 'h'].map((k) => `<input type="number" id="ed-crop-${k}" value="${a.crop?.[k] ?? 0}" aria-label="crop ${k}">`).join('')}</div>
      <div class="row"><label>Fit</label><select id="ed-fit"><option ${a.fit !== 'cover' ? 'selected' : ''}>contain</option><option ${a.fit === 'cover' ? 'selected' : ''}>cover</option></select></div>
      ${field('Ground y', 'ed-ground', a.groundY ?? '', 'number', `placeholder="${slot.baseline ? 'baseline: ' + slot.baseline : 'no shared baseline'}"`)}
      ${field('Zoom', 'ed-zoom', a.zoom ?? 1, 'number', 'step="0.05" min="0.1"')}
      ${field('Offset x', 'ed-ox', a.offset?.x ?? 0)}${field('Offset y', 'ed-oy', a.offset?.y ?? 0)}
      ${field('Feather', 'ed-feather', a.feather ?? 0, 'number', 'min="0" max="30"')}`;
  } else if (slot.kind === 'text') {
    html += `<textarea id="ed-text">${escapeHtml(a.text)}</textarea><div class="muted">Style ${slot.style}; one line per line break.</div>`;
  } else {
    html += `<div class="row"><label>Name</label></div><textarea id="ed-name" style="min-height:48px">${escapeHtml(a.name)}</textarea>
      <div class="row"><label for="ed-hex">Hex</label><input type="text" id="ed-hex" value="${a.hex}" style="width:110px"><input type="color" id="ed-color" value="${a.hex.toLowerCase()}"></div>
      ${field('Value from', 'ed-vsrc', a.valueSource, 'text', 'style="flex:1"')}`;
  }
  html += vis + `<div class="row"><button id="ed-revert" ${state.project.history?.some((h) => h.slot === id) ? '' : 'disabled'}>Restore previous revision</button></div>`;
  $('editor').innerHTML = html;
}

function commit(patch, note) {
  state.project = updateSlot(state.project, state.selected, patch, note);
  render(); renderLists(); renderEditor();
}

function readImageEditor() {
  const n = (id) => Number($(id).value);
  const ground = $('ed-ground').value === '' ? undefined : n('ed-ground');
  const patch = { source: $('ed-source').value, crop: { x: n('ed-crop-x'), y: n('ed-crop-y'), w: n('ed-crop-w'), h: n('ed-crop-h') },
    fit: $('ed-fit').value, zoom: n('ed-zoom') || 1, offset: { x: n('ed-ox'), y: n('ed-oy') }, feather: n('ed-feather') };
  patch.groundY = ground;
  return patch;
}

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
  commit({ source: id, crop: { x: 0, y: 0, w: width, h: height }, fit: 'contain', groundY: undefined, zoom: 1, offset: { x: 0, y: 0 }, feather: 0 }, 'imported ' + file.name);
  toast(`Imported ${file.name} (${width}×${height}) into ${state.selected}`);
}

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
  for (const f of FONT_FILES) urls[f.file] = await toDataUrl(await (await fetch(new URL('../fonts/' + f.file, import.meta.url))).blob());
  return (fontCssCache = fontFaceCss(urls));
}

// Self-contained SVG: embedded fonts, embedded source images, provenance metadata, no UI layers.
export async function exportSvgString(scale = 1) {
  const sources = {};
  for (const [id, s] of Object.entries(state.sources)) sources[id] = { ...s, href: s.href.startsWith('data:') ? s.href : await toDataUrl(s.blob) };
  return renderSheet(state.template, state.project, sources, { fontCss: await embeddedFontCss(), metadata: provenance(state.template, state.project, scale, placeImage) });
}

export async function exportPngBlob(scale) {
  const svg = await exportSvgString(scale);
  const { width, height } = state.template.canvas;
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const c = document.createElement('canvas');
    c.width = Math.round(width * scale); c.height = Math.round(height * scale);
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0, c.width, c.height);
    return await new Promise((ok, fail) => c.toBlob((b) => (b ? ok(b) : fail(Error('PNG encoding failed'))), 'image/png'));
  } finally { URL.revokeObjectURL(url); }
}

async function saveProject() {
  const p = structuredClone(state.project);
  if ($('embed-sources').checked) {
    for (const [id, s] of Object.entries(p.sources)) if (!s.data && state.sources[id]?.blob) s.data = await toDataUrl(state.sources[id].blob);
  }
  p.savedAt = new Date().toISOString();
  download(`${p.id}.wsh-studio.json`, new Blob([serializeProject(p)], { type: 'application/json' }));
  toast('Project saved' + ($('embed-sources').checked ? ' with embedded images' : ' (images by repository path)'));
}

function bind() {
  $('stage').addEventListener('click', (e) => {
    const g = e.target.closest('[data-slot]');
    if (!g) return;
    state.selected = g.dataset.slot; render(); renderLists(); renderEditor();
  });
  $('slot-list').addEventListener('click', (e) => {
    const b = e.target.closest('[data-pick]');
    if (!b) return;
    state.selected = b.dataset.pick; render(); renderLists(); renderEditor();
  });
  $('slot-filter').addEventListener('input', renderLists);
  $('layers').addEventListener('change', (e) => {
    const l = e.target.dataset.layer;
    const hidden = new Set(state.project.hiddenLayers ?? []);
    e.target.checked ? hidden.delete(l) : hidden.add(l);
    state.project = { ...state.project, hiddenLayers: [...hidden] };
    render();
  });
  $('guides').addEventListener('change', (e) => { state.guides = e.target.checked; render(); });
  $('export-scale').addEventListener('change', runChecks);
  $('editor').addEventListener('change', async (e) => {
    const id = e.target.id;
    const slot = state.template.slots.find((s) => s.id === state.selected);
    if (id === 'ed-import') { if (e.target.files[0]) await importIntoSlot(e.target.files[0]); return; }
    if (id === 'ed-visible') return commit({ visible: e.target.checked }, e.target.checked ? 'shown' : 'hidden');
    if (slot.kind === 'image') return commit(readImageEditor(), 'edited ' + id);
    if (slot.kind === 'text' && id === 'ed-text') return commit({ text: e.target.value }, 'text edited');
    if (slot.kind === 'swatch') {
      if (id === 'ed-color') $('ed-hex').value = e.target.value.toUpperCase();
      const hex = $('ed-hex').value.trim().toUpperCase();
      if (!/^#[0-9A-F]{6}$/.test(hex)) { toast('Hex must be #RRGGBB'); return; }
      return commit({ name: $('ed-name').value, hex, valueSource: $('ed-vsrc').value }, 'swatch edited');
    }
  });
  $('editor').addEventListener('click', (e) => {
    if (e.target.id !== 'ed-revert') return;
    const h = [...(state.project.history ?? [])].reverse().find((x) => x.slot === state.selected);
    if (h) commit({ ...h.assignment }, 'restored rev ' + h.rev);
  });
  $('save-project').addEventListener('click', saveProject);
  $('open-project').addEventListener('change', async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    try { await openProject(parseProject(await f.text())); toast('Opened ' + f.name); } catch (err) { toast('Could not open: ' + err.message); }
    e.target.value = '';
  });
  $('export-svg').addEventListener('click', async () => {
    download(`${state.project.id}.svg`, new Blob([await exportSvgString(1)], { type: 'image/svg+xml' }));
  });
  $('export-png').addEventListener('click', async () => {
    const scale = Number($('export-scale').value);
    try { download(`${state.project.id}@${scale}x.png`, await exportPngBlob(scale)); } catch (err) { toast('PNG export failed: ' + err.message); }
  });
}

bind();
state.ready = (async () => {
  const q = new URLSearchParams(location.search).get('project') ?? 'projects/T01-cloudblossom-pilot.json';
  if (/^[a-z][a-z0-9+.-]*:|^\/\//i.test(q)) throw Error('project must be a path inside the Studio');
  try { await openProject(await loadJson(new URL(q, new URL('../', import.meta.url)))); } catch (e) { $('project-name').textContent = 'Error: ' + e.message; throw e; }
})();
state.api = { exportSvgString, exportPngBlob, openProject, render, select: (id) => { state.selected = id; render(); renderLists(); renderEditor(); } };
