// Concept Art Studio page: projects, sheet composer, asset library and plans.
// Views share one state object; every project change goes through commit()/setProject() so the
// sheet re-renders, checks rerun and the local draft is autosaved.
import { renderSheet, placeImage, panelPlaceholder } from './compose.js';
import { FONT_FILES, fontFaceCss } from './fonts.js';
import { CATALOG, CATEGORY_LAYOUTS, PURPOSE_LAYOUTS, layoutEntries, layoutForAssignment, resolveTemplate } from './catalog.js';
import { createAssetsView, categoryName } from './assets-view.js';
import { createPlannerView } from './planner-view.js';
import { layoutControls } from './layout.js';
import { fillPlaceholders, clearPlaceholders } from './placeholders.js';
import { validateTemplate, validateProject, updateSlot, addSource, serializeProject, parseProject, sha256Hex, rasterReport, provenance,
  coverageStatus, reconcileSlots, newProject } from './model.js';
import * as store from './store.js';
import { gridRects, sectionImageSlots, planFill, applyFill, paletteOf, applyPalette, presetOf, presetFits, allBriefs, registeredMatch, batchName } from './batch.js';
import { indexes, stateOf } from './register.js';
import { createBatchUI } from './batch-ui.js';
import { createLibraryView } from './library-view.js';
import { createGenerateView } from './generate-view.js';
import { displayName, sourceName, placementsOf, extensionOf } from './artwork-names.js';
import { planChoices, planState, linkMismatch, linkPlan } from './plan-link.js';
import { createHelp, helpTip } from './help.js';
import { createWorkspace } from './workspace.js';
import { createGuideUI } from './guide-ui.js';
import { copyToClipboard } from './clipboard.js';
import { createTextViewer } from './text-viewer.js';
import { applyPanelGuide, validatePanelGuide, parsePanelGuide, guideLayout, letteringPlanText } from './panel-guide.js';
import { svgPagesToPdf } from './pdf.js';
import { makeZip } from './zip.js';
import { REVIEW_STATES, REQUIREMENT_KINDS, PACKAGE_FORMAT, panels, panelBasis, setReview, readinessReview, identityOf, registerAssignment, planLink, inheritFromPlan,
  requirementsFromPlan, setRequirements, assetSpec, foundrySeeds, implementationPlan, panelBrief, panelFile, packageRoot, packageReadme, revisionHistory, KNOWN_CATEGORIES } from './production.js';
import { setRecordedApprovals, sheetApproval, approvedProject } from './approvals.js';

const STUDIO = new URL('../', import.meta.url);
const REPO_ROOT = new URL('../../', STUDIO); // repository root as served by serve.mjs
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const state = {
  view: 'projects', template: null, layout: null, project: null, page: null, sources: {}, sourceStatus: {}, selected: null,
  guides: false, zoom: 'fit', library: null, libPick: null, plan: null,
  checks: { overflow: [], raster: [], errors: [], coverage: [] }, saveState: '', storage: 'unknown',
  tool: 'artwork', toolOpen: false, cam: { s: 1, x: 0, y: 0 }, fitView: true, undo: [], redo: [], outbox: [],
};
const narrow = () => matchMedia('(max-width: 900px)').matches;
const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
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
  if (c.blob) {
    if (!c.view) c.view = c.href.startsWith('data:') ? URL.createObjectURL(c.blob) : c.href;
    state.sources[id] = { href: c.view, width: s.width, height: s.height, blob: c.blob };
  }
  state.sourceStatus[id] = c.status;
}
async function resolveSources(project) {
  state.sources = {}; state.sourceStatus = {};
  await Promise.all(Object.entries(project.sources).map(([id, s]) => resolveSource(id, s)));
}

// ---------- project lifecycle ----------

const pageSlots = () => state.template.slots.filter((s) => !s.page || s.page === state.page);
const slotById = (id) => state.template.slots.find((s) => s.id === id);

async function openProject(project, { note, stay = false } = {}) {
  // Save the sheet being left first: its pending autosave must not be cancelled by the switch.
  if (state.project && state.saveState === 'Unsaved changes') await saveNow();
  const { template, layout } = await resolveTemplate(project.template, loadJson);
  const errors = validateTemplate(template);
  if (errors.length) throw Error('Template invalid: ' + errors.join('; '));
  state.template = template; state.layout = layout;
  state.project = reconcileSlots(project, template);
  state.page = template.pages?.[0]?.id ?? null;
  state.selected = null; state.undo = []; state.redo = []; state.fitView = true;
  state.saveState = 'No changes yet'; clearTimeout(saveTimer);
  await resolveSources(state.project);
  await generate.reload().catch(() => {});
  if (!stay) showView('sheet'); // stay: the shared workspace swapped the open sheet while you were elsewhere
  refresh(); renderSaveState();
  if (!stay) fitStage(); else state.fitView = true;
  if (!state.library) { await loadLibrary().catch(() => null); refresh(); } // the library brings the founder's recorded approvals
  const mismatch = linkMismatch(state.project, state.library?.register);
  if (mismatch) toast(`${mismatch.text.split('. ')[0]}. See Handoff → Plan.`);
  else if (note) toast(note);
}

// Replace the whole project (layout change, placeholders, restore) and keep everything in step.
async function setProject(project, { resolve = false, history = true } = {}) {
  if (history && state.project && project !== state.project) remember();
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
  if (state.tool === 'handoff') renderHandoff();
  if (state.tool === 'generate') generate.schedule();
  const a = state.project.asset ?? {};
  $('project-name').textContent = `${[a.code, a.title].filter(Boolean).join(' — ') || state.project.id}`;
  $('project-name').title = `${CATALOG[`${state.template.id}@${state.template.revision}`]?.title ?? state.template.id} r${state.template.revision}`;
  renderPageState();
}
function renderPageState() {
  const pages = state.template?.pages ?? [];
  const i = Math.max(0, pages.findIndex((p) => p.id === state.page));
  $('page-state').textContent = pages.length ? `Page ${i + 1} of ${pages.length}` : 'One page';
  $('undo').disabled = !state.undo.length; $('redo').disabled = !state.redo.length;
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
  remember();
  state.project = updateSlot(state.project, id, patch, note);
  refresh(); scheduleSave();
}

// ---------- undo / redo (whole-project states; a gesture is one step) ----------

function remember() {
  state.undo.push(state.project);
  if (state.undo.length > 100) state.undo.shift();
  state.redo = [];
}
async function applyProject(p) {
  if (JSON.stringify(p.template) !== JSON.stringify(state.project.template)) {
    const { template } = await resolveTemplate(p.template, loadJson);
    state.template = template;
    if (state.page && !template.pages.some((x) => x.id === state.page)) state.page = template.pages[0].id;
  }
  if (state.selected && !slotById(state.selected)) state.selected = null;
  await setProject(p, { resolve: true, history: false });
}
async function undo() { if (!state.undo.length) return; state.redo.push(state.project); await applyProject(state.undo.pop()); toast('Undone'); }
async function redo() { if (!state.redo.length) return; state.undo.push(state.project); await applyProject(state.redo.pop()); toast('Redone'); }

// A draft id no draft on this device already uses: two sheets started in the same minute must never share one.
async function freshDraftId(base) {
  const stamp = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 12);
  const taken = new Set((await store.listDrafts().catch(() => [])).map((d) => d.id));
  let id = `${base}-${stamp}`;
  for (let n = 2; taken.has(id) || id === state.project?.id; n++) id = `${base}-${stamp}-${n}`;
  return id;
}

async function newSheet(key) {
  const entry = CATALOG[key];
  const [id, rev] = key.split('@');
  const project = newProject({ id, revision: Number(rev) }, { id: await freshDraftId(id), asset: { code: '', title: '', category: entry.title } });
  await openProject(project, { note: `New blank ${entry.title.toLowerCase()} sheet` });
  scheduleSave();
}

// ---------- autosave ----------

let saveTimer;
function scheduleSave() {
  clearTimeout(saveTimer);
  state.saveState = 'Unsaved changes';
  renderSaveState();
  saveTimer = setTimeout(saveNow, 500);
}
async function saveNow() {
  clearTimeout(saveTimer);
  if (!state.project) return;
  try {
    await store.saveDraft(state.project);
    state.saveState = 'Draft saved on this device ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    workspace.edited(state.project.id).catch(() => {});
  } catch (e) { state.saveState = 'not saved locally: ' + e.message; }
  renderSaveState();
}

// ---------- shared workspace (M6 Stage 2) ----------
// Hidden unless the hosted Studio has it switched on; drafts on this device work exactly as before without it.

const workspace = createWorkspace({ base: STUDIO, hooks: {
  currentId: () => state.project?.id ?? null,
  unsaved: (id) => state.project?.id === id && state.saveState === 'Unsaved changes',
  reopen: async (project, note) => {
    let carried = false;
    if (state.saveState === 'Unsaved changes') {
      if (state.project?.id === project.id) return; // never replace unsaved work; its next save keeps both versions
      project = { ...state.project, id: project.id }; carried = true; // carry the latest edits into the kept copy
    }
    state.saveState = 'No changes yet'; clearTimeout(saveTimer);
    await openProject(project, { note, stay: state.view !== 'sheet' });
    if (carried) await saveNow();
  },
  changed: () => {
    if (state.view !== 'projects') return;
    renderShared();
    clearTimeout(renderDrafts.t); renderDrafts.t = setTimeout(() => renderDrafts({ onlyIfChanged: true }), 120);
  },
  toast,
} });

const when = (iso) => (iso ? new Date(iso).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '');
const mb = (n) => `${(n / 1e6).toLocaleString(undefined, { maximumFractionDigits: n < 1e7 ? 1 : 0 })} MB`;
function syncChip(id) {
  const w = workspace.state;
  if (w.available !== true) return '';
  const r = w.records.get(id);
  const text = !r ? (workspace.sharing() ? 'Waiting to share' : 'On this device only')
    : r.keptFrom ? 'Your edits, kept beside a change made elsewhere'
    : r.state === 'removed' ? 'On this device only'
    : r.state === 'trashed' ? 'In the shared trash · kept here'
    : r.error && r.dirty ? 'Not shared yet: will try again'
    : r.dirty ? 'Waiting to share'
    : r.rev ? `Shared · revision ${r.rev}` : 'Waiting to share';
  return ` <span class="chips"><i class="sync-chip">${esc(text)}</i></span>`;
}
function renderShared() {
  const w = workspace.state, box = $('home-shared');
  if (!box) return;
  box.hidden = w.available === false || w.available === null;
  if (box.hidden) return;
  $('share-toggle').checked = workspace.sharing();
  $('shared-status').textContent = w.available === 'signed-out' ? 'Sign in again to reach the shared workspace. Your drafts on this device are safe.'
    : !navigator.onLine ? 'Offline. Changes wait on this device and are shared when you reconnect.'
    : w.busy || w.message || (w.status ? `Shared between your signed-in devices · ${mb(w.status.usedBytes)} of ${mb(w.status.limitBytes)} used` : '');
  const onDevice = (id) => w.records.has(id) && w.records.get(id).rev != null;
  $('shared-list').innerHTML = w.projects.length ? w.projects.map((p) => {
    const from = p.origin === 'agent' ? `<i class="sync-chip agent">From ${esc(p.createdBy)}</i>` : '';
    const here = onDevice(p.id) ? '<i class="sync-chip">On this device</i>' : '<i class="sync-chip new">Not on this device yet</i>';
    return `<div class="draft shared-row" data-shared-row="${esc(p.id)}"><div class="t"><strong>${esc(p.title)}</strong> <span class="chips">${approvedChip(p.id)}${from}${here}</span>
      <div class="muted">${esc(p.template)} · revision ${p.head} · ${esc(when(p.headAt))} · by ${esc(p.headRole === 'agent' ? p.headBy : 'you')}</div></div>
      <button data-shared-open="${esc(p.id)}">Open</button><button class="ghost" data-shared-history="${esc(p.id)}">History</button><button class="ghost" data-shared-trash="${esc(p.id)}">Move to shared trash</button>
      <div class="shared-history" data-history-for="${esc(p.id)}" ${state.sharedHistory?.id === p.id ? '' : 'hidden'}>${state.sharedHistory?.id === p.id ? state.sharedHistory.html : ''}</div></div>`;
  }).join('') : '<p class="muted">Nothing shared yet. Drafts you edit here, and drafts your agents deliver, appear in this list on every device.</p>';
  $('shared-trash').hidden = !w.trash.length;
  $('shared-trash-list').innerHTML = w.trash.map((p) => `<div class="draft"><div class="t"><strong>${esc(p.title)}</strong><div class="muted">revision ${p.head} · moved to the trash ${esc(when(p.trashedAt))}</div></div>
    <button data-shared-untrash="${esc(p.id)}">Take out of trash</button><button class="ghost danger" data-shared-purge="${esc(p.id)}">Delete forever</button></div>`).join('');
  for (const el of document.querySelectorAll('[data-sync-chip]')) el.innerHTML = syncChip(el.dataset.syncChip);
}
async function showHistory(id, { refresh = false } = {}) {
  const box = document.querySelector(`[data-history-for="${CSS.escape(id)}"]`);
  if (!box) return;
  if (!box.hidden && !refresh) { box.hidden = true; state.sharedHistory = null; return; }
  box.hidden = false; box.innerHTML = '<p class="muted">Reading the history…</p>';
  const { project: p, revisions } = await workspace.history(id);
  state.sharedHistory = { id, html: '' };
  state.sharedHistory.html = `<p class="muted">Every revision is kept. Opening one makes a separate copy; making one the newest adds it as a new revision, so nothing is lost.</p>`
    + revisions.slice(0, 40).map((r) => `<div class="row hist"><span><b>Revision ${r.n}</b> <span class="muted">${esc(when(r.at))} · ${esc(r.role === 'agent' ? r.by : 'you')}${r.note ? ` · ${esc(r.note)}` : ''}${r.n === p.head ? ' · newest' : ''}</span></span>
      <button class="ghost" data-shared-copy="${esc(id)}" data-rev="${r.n}">Open a copy</button>${r.n === p.head ? '' : `<button class="ghost" data-shared-restore="${esc(id)}" data-rev="${r.n}">Make this the newest</button>`}</div>`).join('')
    + (revisions.length > 40 ? `<p class="muted">${revisions.length - 40} older revisions are kept too.</p>` : '');
  const now = document.querySelector(`[data-history-for="${CSS.escape(id)}"]`); // the list may have been redrawn meanwhile
  if (now) { now.hidden = false; now.innerHTML = state.sharedHistory.html; }
}
async function onShared(t) {
  const id = t.dataset.sharedOpen ?? t.dataset.sharedHistory ?? t.dataset.sharedTrash ?? t.dataset.sharedUntrash ?? t.dataset.sharedPurge ?? t.dataset.sharedCopy ?? t.dataset.sharedRestore;
  if (!id) return false;
  if (t.dataset.sharedOpen) await openProject(await workspace.open(id), { note: 'Opened from the shared workspace' });
  if (t.dataset.sharedHistory) await showHistory(id);
  if (t.dataset.sharedCopy) { const c = await workspace.copyOf(id, Number(t.dataset.rev)); await openProject(c, { note: `Opened a copy of revision ${t.dataset.rev}` }); }
  if (t.dataset.sharedRestore && confirm(`Make revision ${t.dataset.rev} the newest? The current newest stays in the history.`)) { await workspace.restore(id, Number(t.dataset.rev)); toast(`Revision ${t.dataset.rev} is the newest again`); await showHistory(id, { refresh: true }); }
  if (t.dataset.sharedTrash) { await workspace.trash(id, true); toast('Moved to the shared trash. Drafts on your devices are kept.'); }
  if (t.dataset.sharedUntrash) { await workspace.trash(id, false); toast('Taken out of the shared trash'); }
  if (t.dataset.sharedPurge && confirm('Delete this project and its whole history from the shared workspace for good? Drafts already on your devices stay there, and a picture another project uses is kept.')) {
    const r = await workspace.purge(id); toast(`Deleted for good: ${r.revisions} revisions, ${mb(r.freedBytes)} freed`);
  }
  renderHome();
  return true;
}
state.saved = () => saveNow();
function renderSaveState() { $('save-state').textContent = state.saveState; if (state.template) renderPageState(); }

// ---------- rendering ----------

function render() {
  const svg = renderSheet(state.template, state.project, state.sources, { guides: state.guides, highlight: state.selected, page: state.page });
  $('stage').innerHTML = svg;
  applyCam();
  $('stage-wrap').classList.toggle('art-mode', artTarget() !== null);
  $('art-hint').textContent = artTarget() ? (matchMedia('(pointer: coarse)').matches ? 'Drag to move · pinch to scale · Artwork for crop' : 'Drag to move · scroll with ⌥ to scale · Artwork for crop') : '';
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
    const tol = 1.5; // the left edge allows 2.5 more: italic capitals overhang their start point by a few units
    if (bb.x < x - tol - 2.5 || bb.x + bb.width > x + w + tol || bb.y < y - tol - 2 || bb.y + bb.height > y + h + tol + 2) overflow.push(el.closest('[data-slot]')?.dataset.slot ?? '?');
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
  $('pages').innerHTML = pages.length > 1 ? pages.map((p, i) => `<button data-page="${p.id}" class="${p.id === state.page ? 'sel' : ''}" role="tab" aria-selected="${p.id === state.page}" title="${esc(p.title)}"><span class="dot"></span>Page ${i + 1}</button>`).join('') : '';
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
    `<div class="row"><strong>${esc(sourceLabel(id))}</strong> <span class="muted">${esc(id)}</span> <span class="${state.sourceStatus[id] === 'verified' ? 'ok' : 'warn'}">${esc(state.sourceStatus[id] ?? '')}</span></div>
     <div class="muted">${esc(s.path ?? s.name ?? '')} · ${s.width}×${s.height} · ${s.sha256.slice(0, 12)}…<br>${esc(s.status)}</div>`).join('') || '<p class="muted">No sources yet. Import an image or choose one from the library.</p>';
}

function field(label, id, value, type = 'number', extra = '') {
  return `<div class="row"><label for="${id}">${label}</label><input type="${type}" id="${id}" value="${esc(value ?? '')}" ${extra}></div>`;
}

function renderEditor() {
  const id = state.selected;
  const slot0 = id && slotById(id);
  const want = state.tool === 'text' ? ['text', 'swatch'] : state.tool === 'artwork' ? ['image'] : null;
  if (!id || (want && !want.includes(slot0.kind))) { $('editor').innerHTML = ''; renderEditPicker(); return; }
  $('edit-picker').innerHTML = '';
  const slot = slot0;
  const a = state.project.slots[id] ?? {};
  const lock = a.locked ? 'disabled' : '';
  let html = `<div class="row"><strong>${esc(id)}</strong><span class="muted">${slot.kind} · rev ${a.rev ?? 0}${slot.required ? ' · required' : ''}${a.placeholder ? ' · placeholder' : ''}</span></div>`;
  if (slot.kind === 'image') {
    html += guide.cardHtml(id);
    const opts = ['<option value="">(empty: show placeholder panel)</option>', ...Object.keys(state.project.sources).map((k) => `<option value="${esc(k)}" ${k === a.source ? 'selected' : ''}>${esc(sourceLabel(k))}</option>`)].join('');
    html += `<div class="row"><label>Source</label><select id="ed-source" ${lock}>${opts}</select></div>
      <div class="row"><label class="filebtn">Import image<input type="file" id="ed-import" accept="image/png,image/jpeg,image/webp" ${lock}></label><button id="ed-library" ${lock}>Choose from library</button>${helpTip('import-artwork')}</div>`;
    const sectionCount = sectionImageSlots(state.template, state.project, { page: slot.page, section: slot.section }).length;
    if (sectionCount > 1) html += `<details class="batchbox"><summary>Fill several panels ${helpTip('batch-fill')}</summary>
      <p class="muted">One image per empty panel in ${esc(slot.section)}, in sheet order from this one. Panels with art or locked are skipped and listed. One undo reverses it.</p>
      <div class="row"><label class="filebtn">Choose files<input type="file" id="ed-batch-files" accept="image/png,image/jpeg,image/webp" multiple></label><button id="ed-batch-plate">Split a plate from the Library</button></div></details>`;
    if (a.source) {
      const z = a.zoom ?? 1;
      html += `<div class="row"><button id="ed-crop" class="primary" ${lock}>Crop…</button><button id="ed-reset" ${lock}>Reset position</button>${helpTip('crop')}</div>
      <div class="row"><label for="ed-zoom-range">Scale</label><input type="range" id="ed-zoom-range" min="0.2" max="4" step="0.01" value="${z}" ${lock}><span class="muted" style="min-width:44px">${Math.round(z * 100)}%</span></div>
      <p class="muted">On the sheet: drag the picture to move it, pinch to scale it.</p>
      <h3 class="ph">Precise values</h3>
      <div class="muted">Crop on source (x, y, w, h)</div>
      <div class="grid4">${['x', 'y', 'w', 'h'].map((k) => `<input type="number" id="ed-crop-${k}" value="${a.crop?.[k] ?? 0}" aria-label="crop ${k}" ${lock}>`).join('')}</div>
      <div class="row"><label>Fit</label><select id="ed-fit" ${lock}><option value="contain" ${a.fit !== 'cover' ? 'selected' : ''}>Fit whole crop</option><option value="cover" ${a.fit === 'cover' ? 'selected' : ''}>Fill the panel</option></select></div>
      ${field('Ground y', 'ed-ground', a.groundY ?? '', 'number', `placeholder="${slot.baseline ? 'baseline: ' + esc(slot.baseline) : 'no shared baseline'}" ${lock}`)}
      ${field('Zoom', 'ed-zoom', a.zoom ?? 1, 'number', `step="0.05" min="0.1" ${lock}`)}
      ${field('Offset x', 'ed-ox', a.offset?.x ?? 0, 'number', lock)}${field('Offset y', 'ed-oy', a.offset?.y ?? 0, 'number', lock)}
      ${field('Feather', 'ed-feather', a.feather ?? 0, 'number', `min="0" max="30" ${lock}`)}`;
    } else html += `<p class="muted">${esc(panelPlaceholder(slot, state.project))}</p>`;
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
    <div class="row"><button id="ed-revert" ${canRevert && !a.locked ? '' : `disabled data-why="${a.locked ? 'This slot is locked. Untick locked to edit or restore it.' : 'This slot has no earlier revision yet. One appears after its content changes.'}"`}>Restore previous revision</button></div>`;
  if (slot.kind === 'image') html = html.includes('<h3 class="ph">Precise values</h3>') ? html.replace('<h3 class="ph">Precise values</h3>', reviewControls(id) + '<h3 class="ph">Precise values</h3>') : html + reviewControls(id);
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
  html += `<div class="row"><button id="layout-reset">Reset layout</button></div>
    <h3 class="ph">Layout presets <span class="muted">(this device)</span></h3><div id="preset-box" class="muted">…</div>`;
  panel.innerHTML = html;
  renderPresets();
}

// Reusable panel configurations: a layout's options saved by name and applied to any sheet of the same family.
async function renderPresets() {
  const box = $('preset-box');
  if (!box || !state.layout) return;
  try {
    const mine = (await store.listLibrary('preset')).filter((x) => x.template === state.project.template.id);
    box.innerHTML = `${mine.length ? `<div class="row"><select id="preset-pick" style="flex:1">${mine.map((x) => `<option value="${esc(x.id)}">${esc(x.name)}</option>`).join('')}</select><button id="preset-apply">Apply</button><button class="ghost" id="preset-delete">Delete</button></div>` : '<p class="muted">No presets for this family yet.</p>'}
      <div class="row"><button id="preset-save">Save this layout as a preset</button></div>`;
  } catch (e) { box.textContent = 'Presets unavailable: ' + e.message; }
}

// Shared palettes: a sheet's swatches saved by name, or a plan's palette, applied to swatches in sheet order.
async function renderPalettes() {
  const box = $('palette-box');
  if (!box) return;
  try {
    const mine = await store.listLibrary('palette');
    const plans = (state.library?.plans ?? []).filter((p) => p.palette?.length);
    const opts = [...mine.map((x) => `<option value="${esc(x.id)}">${esc(x.name)} · ${x.colors.length} colours</option>`),
      ...plans.map((p) => `<option value="plan:${esc(p.id)}">Plan ${esc(p.id)} · ${p.palette.length} proposed</option>`)].join('');
    box.innerHTML = `${opts ? `<div class="row"><select id="palette-pick" style="flex:1">${opts}</select><button id="palette-apply">Apply to swatches</button></div>` : ''}
      <div class="row"><button id="palette-save">Save this sheet's palette</button>${mine.length ? '<button class="ghost" id="palette-delete">Delete selected</button>' : ''}</div>
      <p class="muted">Applies in sheet order; locked swatches keep their values. Plan colours stay proposed.</p>`;
  } catch (e) { box.textContent = 'Palettes unavailable: ' + e.message; }
}

// Her recorded approval (D-110), wherever an older "draft" note would otherwise have the last word.
const approvedOn = (a) => new Date(`${a.date}T12:00:00`).toLocaleDateString([], { year: 'numeric', month: 'long', day: 'numeric' });
const approvedNote = (p) => { const a = sheetApproval(p); return a ? `<p class="approved-note"><span class="st st-approved">approved</span> You approved this sheet on ${esc(approvedOn(a))}. The note above is from when it was made.</p>` : ''; };
const approvedChip = (id) => (approvedProject(id) ? '<i class="sync-chip approved">Approved</i>' : '');
async function renderProjectPanel() {
  const p = state.project;
  const a = p.asset ?? {};
  let html = `${field('Asset code', 'pj-code', a.code ?? '', 'text', 'style="flex:1"')}${field('Asset name', 'pj-title', a.title ?? '', 'text', 'style="flex:1"')}
    ${field('Plan', 'pj-plan', a.plan ?? '', 'text', 'style="flex:1" placeholder="concept-art/engine/plans/…"')}
    <div class="row"><label>Status</label></div><textarea id="pj-status" style="min-height:48px">${esc(p.status ?? '')}</textarea>${approvedNote(p)}
    <div class="row"><button id="placeholders-fill">Fill empty slots with placeholders</button><button id="placeholders-clear">Clear placeholders</button></div>
    <div class="row"><input type="text" id="snapshot-label" placeholder="Name this revision" style="flex:1"><button id="snapshot-save">Save revision</button></div><div id="snapshots" class="muted">…</div>
    <h3 class="ph">Shared palettes <span class="muted">(this device)</span></h3><div id="palette-box" class="muted">…</div>`;
  $('project-panel').innerHTML = html;
  renderPalettes();
  try {
    const snaps = await store.listSnapshots(p.id);
    $('snapshots').innerHTML = snaps.length ? snaps.map((s) => `<div class="row"><span style="flex:1">${esc(s.label)} · ${new Date(s.at).toLocaleString()}</span><button data-restore="${s.key}">Restore</button></div>`).join('') : 'No named revisions yet.';
  } catch (e) { $('snapshots').textContent = 'Revisions unavailable: ' + e.message; }
}

// ---------- imports and library ----------

// Read one image file into the project as a source. A file whose bytes match registered artwork uses the
// registered entry (its path and checksum), so the library keeps one record per image.
async function prepareImport(file) {
  if (file.type && !file.type.startsWith('image/')) throw Error(`${file.name} is not an image`);
  const bytes = await file.arrayBuffer();
  const sha = await sha256Hex(bytes);
  await loadLibrary().catch(() => null);
  const reg = state.library ? registeredMatch(state.library.artwork, sha) : null;
  if (reg) return { id: await registeredSource(reg), width: reg.width, height: reg.height, note: `same bytes as registered ${reg.path}; used the registered entry` };
  const blob = new Blob([bytes], { type: file.type });
  const { width, height } = await imageSize(blob).catch(() => { throw Error(`${file.name} could not be decoded as an image`); });
  const id = 'import-' + sha.slice(0, 10);
  if (!state.project.sources[id]) {
    const data = await toDataUrl(blob);
    state.project = addSource(state.project, id, { name: file.name, mime: file.type, sha256: sha, width, height, data,
      status: 'imported in Studio, unreviewed; not approved artwork', importedAt: new Date().toISOString() });
    const view = URL.createObjectURL(blob);
    sourceCache.set(sha, { href: data, view, blob, status: 'verified' });
    state.sources[id] = { href: view, width, height, blob };
    state.sourceStatus[id] = 'verified';
  }
  return { id, width, height, note: `${width} × ${height}` };
}

async function importIntoSlot(file) {
  const r = await prepareImport(file);
  commit(slotPatch(r.id, { x: 0, y: 0, w: r.width, h: r.height }), 'imported ' + file.name);
  toast(`Imported ${file.name} (${r.note}) into ${state.selected}`);
}

// The image panel a library choice goes to: the one being picked for, else the selected image panel.
function imageTarget() {
  if (!state.project) return null;
  const id = state.libPick ?? state.selected;
  return id && slotById(id)?.kind === 'image' ? id : null;
}

// Add a registered artwork as a project source once (by checksum) and return its source id.
async function registeredSource(art) {
  const id = 'art-' + art.sha256.slice(0, 10);
  if (!state.project.sources[id]) {
    state.project = addSource(state.project, id, { path: art.path, sha256: art.sha256, width: art.width, height: art.height,
      status: 'registered concept art used as reference material; approval scope as recorded in its own plan or inventory entry' });
    await resolveSource(id, state.project.sources[id]);
  }
  return id;
}
const slotPatch = (source, rect) => ({ source, crop: { ...rect }, fit: 'contain', groundY: undefined, align: 'center', zoom: 1, offset: { x: 0, y: 0 }, feather: 0, placeholder: false });

// crop: { rect, name } places a derived crop; the source stays the whole registered file.
async function useArtwork(path, slotId = imageTarget(), crop = null) {
  const art = state.library.artwork.find((x) => x.path === path);
  const slot = slotId && slotById(slotId);
  if (!art || !slot || slot.kind !== 'image') throw Error('Select an image slot on the sheet first');
  const id = await registeredSource(art);
  state.selected = slotId; state.libPick = null;
  commit(slotPatch(id, crop?.rect ?? { x: 0, y: 0, w: art.width, h: art.height }), crop ? `library crop ${crop.name}` : 'library ' + art.path);
  showView('sheet');
  toast(`${crop?.name ?? `${art.code ?? ''} ${art.title}`} placed in ${slotId}.${crop ? '' : ' Set its crop in the slot editor.'}`);
}

// ---------- batch fill (M4c) ----------

// Fill the selected panel's section, in sheet order from that panel, with derived crops or files. Filled,
// approved or locked panels are skipped and listed; everything placed is one undoable change.
function fillTargets() {
  const from = imageTarget();
  if (!from) throw Error('Open a sheet and select the first image panel to fill');
  const slot = slotById(from);
  return { from, slots: sectionImageSlots(state.template, state.project, { page: slot.page, section: slot.section, from }) };
}
async function fillFromCrops(crops) {
  const { slots } = fillTargets();
  const plan = planFill(slots, crops.filter(Boolean), state.project);
  const steps = plan.placements.map(({ slot, item }) => ({ label: `${item.name.split(' · ').pop()} → ${slotById(slot).placeholder?.split(' · ').pop() ?? slot}`, item, slot,
    run: async () => { const art = state.library.artwork.find((a) => a.sha256 === item.source.sha256); if (!art) throw Error('Source artwork is not in this build'); item.sourceId = await registeredSource(art); } }));
  await runFill('Place crops in order', steps, plan, (st) => slotPatch(st.item.sourceId, st.item.rect), 'batch crops');
}
async function fillFromFiles(files) {
  const { slots } = fillTargets();
  const plan = planFill(slots, [...files], state.project);
  const steps = plan.placements.map(({ slot, item }) => ({ label: `${item.name} → ${slotById(slot).placeholder?.split(' · ').pop() ?? slot}`, item, slot,
    run: async () => { const r = await prepareImport(item); item.prepared = r; return r.note; } }));
  await runFill('Fill section from files', steps, plan, (st) => slotPatch(st.item.prepared.id, { x: 0, y: 0, w: st.item.prepared.width, h: st.item.prepared.height }), 'batch import');
}
async function runFill(title, steps, plan, patchOf, note) {
  const applied = new Set();
  await batchUI.run(title, steps, { finish: async (all) => {
    const ready = all.filter((s) => s.state === 'done' && !applied.has(s));
    if (ready.length) {
      remember();
      state.project = applyFill(state.project, ready.map((s) => ({ slot: s.slot, item: s })), patchOf, note);
      for (const s of ready) applied.add(s);
      refresh(); scheduleSave();
    }
    const failed = all.filter((s) => s.state === 'failed').length;
    return [`${applied.size} panel${applied.size === 1 ? '' : 's'} filled in one undoable step.`,
      plan.skipped.length ? `Skipped ${plan.skipped.length}: ${plan.skipped.map((k) => `${slotById(k.slot).placeholder?.split(' · ').pop() ?? k.slot} (${k.reason})`).join(', ')}.` : '',
      plan.leftover.length ? `${plan.leftover.length} left over: the section has no more empty panels.` : '',
      failed ? `${failed} failed; Retry failed tries them again.` : ''].filter(Boolean).join(' ');
  } });
}

// The library index and the production index load together; the register copy lives once, in the index.
let libraryLoad;
async function loadLibrary() {
  if (state.library) return state.library;
  libraryLoad ??= Promise.all([loadJson('library/index.json'), loadJson('library/production.json')]).then(([lib, prod]) => {
    prod.register = lib.register;
    lib.production = prod;
    setRecordedApprovals(lib.approvals);
    return (state.library = lib);
  }).finally(() => { libraryLoad = null; });
  return libraryLoad;
}

function renderPlans() {
  const lib = state.library;
  if (!lib) return;
  $('plan-list').innerHTML = lib.plans.map((p) => `<button data-plan="${esc(p.id)}" class="${state.plan === p.id ? 'sel' : ''}"><strong>${esc(p.code)} r${String(p.revision).padStart(2, '0')}</strong> ${esc(p.title)}<span class="kind">${esc(p.status)}</span></button>`).join('');
  const p = lib.plans.find((x) => x.id === state.plan);
  $('plan-detail').classList.toggle('open', !!p);
  if (!p) { $('plan-detail').innerHTML = '<p class="muted">Choose a plan. Plans stay authoritative in the Concept Engine; the Studio shows them read-only.</p>'; return; }
  const cov = lib.coverage[p.category];
  const art = lib.artwork.filter((a) => a.plans.includes(p.id));
  $('plan-detail').innerHTML = `<button class="close ghost" data-close-detail>Close</button><h3>${esc(p.code)} r${String(p.revision).padStart(2, '0')} · ${esc(p.title)}</h3>
    <div class="row"><span class="pill">${esc(p.status)}${p.statusDate ? ' · ' + esc(p.statusDate) : ''}</span>${helpTip('plan-gate')}<span class="muted">category ${esc(p.category)}${cov ? ' · ' + esc(cov.category) : ''}</span></div>
    ${(() => { const a = p.assignment && state.library.register?.assignments.find((x) => x.id === p.assignment); return a ? `<p class="muted">Register: <b>${esc(a.id)}</b> · ${esc(a.approach)} · assets ${esc(a.subjects.join(', '))} · status ${esc(a.status)}</p>` : ''; })()}
    <p class="muted">Plan approval is not artistic acceptance of any output. <a href="${esc(new URL(p.markdown, REPO_ROOT).href)}" target="_blank" rel="noopener">Plan text</a> · <a href="${esc(new URL(p.json, REPO_ROOT).href)}" target="_blank" rel="noopener">Brief JSON</a></p>
    ${cov ? `<h4>Required panels for this category</h4><p>${esc(cov.panels)}</p>` : ''}
    <h4>Generation brief</h4>${p.brief ? `<pre id="plan-brief">${esc(p.brief)}</pre><div class="row"><button id="copy-brief">Copy brief</button></div>` : `<p class="warn">${esc(p.briefError)}</p>`}
    <h4>References</h4><ul>${p.references.map((r) => `<li class="muted">${esc(r.path)} @ ${esc(r.commit.slice(0, 10))}</li>`).join('')}</ul>
    ${art.length ? `<h4>Registered artwork</h4><div class="grid-mini">${art.map((a) => `<button class="card" data-art="${esc(a.path)}"><img src="${esc(new URL(a.thumb, STUDIO).href)}" alt="" width="160"><span>${esc(a.title)}</span></button>`).join('')}</div>` : ''}
    <h4>Panel guide</h4><p class="muted">${p.guide?.guide ? `This plan has a panel guide, so a new sheet arrives prepared: captions, notes and every panel's prompt. <a href="${esc(new URL(p.guide.path, REPO_ROOT).href)}" target="_blank" rel="noopener">Guide</a>` : p.guide ? `Its panel guide has problems: ${esc(p.guide.errors.slice(0, 2).join(' '))}` : 'No panel guide yet. Copy the guide request into any chat, then paste its reply below.'}</p>
    <div class="row"><button data-new-for-plan="${esc(p.id)}" class="primary">New sheet for this plan</button><button data-guide-request="${esc(p.id)}">Copy guide request</button><button data-guide-view="${esc(p.id)}">View guide request</button></div>
    <details class="guide-paste"><summary>Paste a panel guide</summary><textarea id="plan-guide-text" placeholder="Paste the chat's whole reply" style="min-height:90px"></textarea>
      <div class="row"><button data-guide-new="${esc(p.id)}">New sheet from this guide</button></div></details>`;
  guide.warmRequest(p.id); // ready before a tap, so Copy guide request copies at once
}

// The drafts on this device. The shared workspace redraws it when it adds or updates a draft in the background,
// and only then, so ticked boxes in the batch list are not lost to an unrelated refresh.
async function renderDrafts({ onlyIfChanged = false } = {}) {
  try {
    const drafts = await store.listDrafts();
    const sig = drafts.map((d) => `${d.id}@${d.updatedAt}`).join('|');
    if (onlyIfChanged && sig === renderDrafts.sig) return;
    renderDrafts.sig = sig;
    const last = drafts[0];
    $('home-continue').innerHTML = last ? `<div class="t"><div class="muted">Continue where you left off</div><b>${esc(last.title)}</b><div class="muted">${esc(last.template)} · saved ${new Date(last.updatedAt).toLocaleString()}</div></div><button class="primary" data-draft="${esc(last.id)}">Continue</button>` : '';
    $('home-drafts').innerHTML = drafts.length ? drafts.map((d) => `<div class="draft"><div class="t"><strong>${esc(d.title)}</strong>${approvedChip(d.id)}<span data-sync-chip="${esc(d.id)}">${syncChip(d.id)}</span><div class="muted">${esc(d.template)} · ${new Date(d.updatedAt).toLocaleString()}</div></div><button data-draft="${esc(d.id)}">Open</button><button class="ghost" data-delete-draft="${esc(d.id)}">Delete</button></div>`).join('')
      : '<p class="muted">No drafts on this device yet. Every change you make is saved here automatically.</p>';
    $('home-batch').hidden = drafts.length < 2;
    $('home-batch-list').innerHTML = drafts.map((d) => `<label class="row"><input type="checkbox" data-batch-draft="${esc(d.id)}"> <span><b>${esc(d.title)}</b> <span class="muted">${esc(d.assignment ?? d.template)}</span></span></label>`).join('');
  } catch (e) { $('home-drafts').innerHTML = `<p class="warn">Local storage unavailable: ${esc(e.message)}</p>`; }
}

async function renderHome() {
  // Template shelves render at once; each thumbnail fills in when its layout's first page is known.
  const layouts = layoutEntries();
  const CROSS = { 'collection-lineup@1': 'group sheets from any category', 'system-study@1': 'system sheets from any category' };
  const serves = (key) => [...new Set([...Object.entries(CATEGORY_LAYOUTS).filter(([, k]) => k === key).map(([c]) => categoryName(c)),
    ...Object.entries(PURPOSE_LAYOUTS).filter(([, k]) => k === key).map(([cp]) => cp.split(':')[1].replace(/-/g, ' ')), ...(CROSS[key] ? [CROSS[key]] : [])])];
  const shelves = new Map();
  for (const e of layouts) { const g = e.group ?? 'Other'; if (!shelves.has(g)) shelves.set(g, []); shelves.get(g).push(e); }
  const narrow = matchMedia('(max-width: 700px)').matches; // phones open the first shelf only
  const cards = (list) => list.map((e) => {
    const s = serves(e.key);
    return `<div class="tcard"><img data-preview="${esc(e.key)}" alt="" loading="lazy" width="768" height="512"><div><span class="t"><strong>${esc(e.title)}</strong>${s.length ? `<span class="muted">${esc(s.join(', '))}</span>` : ''}</span><button data-new="${e.key}">New sheet</button></div></div>`;
  }).join('');
  $('experience-types').innerHTML = cards(shelves.get('Experience design') ?? []);
  shelves.delete('Experience design');
  $('home-templates').innerHTML = [...shelves].map(([g, list], i) => `<details class="shelf" ${!narrow || i === 0 ? 'open' : ''}><summary><b>${esc(g)}</b> <span class="muted">${list.length}</span></summary><div class="tgrid">${cards(list)}</div></details>`).join('');
  for (const e of layouts) loadJson(e.path).then((l) => {
    const img = document.querySelector(`img[data-preview="${CSS.escape(e.key)}"]`);
    if (img) { img.onerror = () => img.remove(); img.src = new URL(`previews/${l.id}-${l.pages[0].id}.jpg`, STUDIO).href; }
  }).catch(() => document.querySelector(`img[data-preview="${CSS.escape(e.key)}"]`)?.remove());
  await renderDrafts();
  const first = !state.library, lib = await loadLibrary().catch(() => null);
  if (first && lib) await renderDrafts(); // now the approved sheets are known
  const plans = lib?.plans.filter((p) => ['BRD-001', 'BRD-002', 'BRD-003'].includes(p.code)) ?? [];
  $('experience-plans').innerHTML = plans.length
    ? plans.map((p) => `<button data-open-plan="${esc(p.id)}">${esc(p.title)}</button>`).join('')
    : '<p class="muted">The plan library is unavailable.</p>';
  $('home-repo').innerHTML = lib ? lib.projects.map((p) => `<div class="row"><button data-repo-project="${esc(p.path)}">Open</button><span><strong>${esc([p.asset?.code, p.asset?.title].filter(Boolean).join(' ') || p.id)}</strong> <span class="muted">${esc(p.template.id)} r${p.template.revision} · ${esc(p.status)}</span></span></div>`).join('') : '';
  $('storage-note').textContent = state.storage;
  renderShared();
  renderReady();
}

function showView(v) {
  // Leaving the sheet saves it, so the home screen and batch packaging see the latest draft.
  const saved = v !== 'sheet' && state.saveState === 'Unsaved changes' ? saveNow() : Promise.resolve();
  state.view = v;
  for (const id of ['projects', 'sheet', 'assets', 'library', 'plans']) {
    $('view-' + id).hidden = id !== v;
    document.querySelector(`[data-view="${id}"]`).classList.toggle('sel', id === v);
  }
  document.querySelector('[data-view="sheet"]').disabled = !state.project;
  if (v === 'sheet') requestAnimationFrame(() => { if (state.fitView) fitStage(); });
  if (v !== 'sheet') closeTool();
  if (v === 'projects') saved.then(() => { renderHome(); workspace.flush().then(() => workspace.pull()); });
  if (v === 'library') loadLibrary().then(() => library.show()).catch((e) => toast(e.message));
  if (v === 'plans') setPlansMode(state.plansMode ?? 'saved').catch((e) => toast(e.message));
  if (v === 'assets') assets.show().catch((e) => toast(e.message));
}

// ---------- canvas: camera, gestures, artwork manipulation ----------
// The sheet keeps its true size (template canvas units = CSS px) and a camera transform places it in the
// viewport, so zooming never re-renders. One finger pans (or, on the selected artwork, moves it); two fingers
// pinch the view (or scale the selected artwork). A tap selects a slot. A whole gesture is one undo step.

function applyCam() {
  const c = state.cam;
  $('stage').style.transform = `translate(${c.x}px, ${c.y}px) scale(${c.s})`;
}
function fitScale() {
  const r = $('stage-wrap').getBoundingClientRect();
  const { width, height } = state.template.canvas;
  return { s: Math.max(0.05, Math.min((r.width - 20) / width, (r.height - 20) / height)), r };
}
function fitStage() {
  if (!state.template || $('view-sheet').hidden) return;
  const { s, r } = fitScale();
  const { width, height } = state.template.canvas;
  state.cam = { s, x: (r.width - width * s) / 2, y: (r.height - height * s) / 2 };
  state.fitView = true;
  applyCam(); renderZoom();
}
function zoomAt(factor, px, py) {
  const c = state.cam;
  const min = fitScale().s * 0.5;
  const s = Math.min(8, Math.max(min, c.s * factor));
  state.cam = { s, x: px - (px - c.x) * (s / c.s), y: py - (py - c.y) * (s / c.s) };
  state.fitView = false;
  applyCam(); renderZoom();
}
function zoomBy(factor) { const r = $('stage-wrap').getBoundingClientRect(); zoomAt(factor, r.width / 2, r.height / 2); }
function renderZoom() { $('zoom-fit').textContent = state.fitView ? 'Fit to screen' : `${Math.round(state.cam.s * 100)}% · Fit`; }

// The selected image slot can be moved and scaled directly when it holds artwork and is not locked.
function artTarget() {
  const id = state.selected;
  if (!id || !state.project) return null;
  const slot = slotById(id);
  const a = state.project.slots[id];
  if (slot?.kind !== 'image' || !a?.source || a.locked || !state.sources[a.source]) return null;
  return { id, slot: pageSlots().find((s) => s.id === id || s.contentFrom === id) ?? slot, a };
}
function previewArt(id, a) {
  for (const g of $('stage').querySelectorAll('[data-slot]')) {
    const slot = slotById(g.dataset.slot);
    if ((slot.contentFrom ?? slot.id) !== id) continue;
    const el = g.querySelector('g[clip-path] > svg');
    if (!el) continue;
    const p = placeImage(slot, a, state.template);
    el.setAttribute('x', p.x); el.setAttribute('y', p.y); el.setAttribute('width', p.w); el.setAttribute('height', p.h);
  }
}

const pointers = new Map();
let gesture = null;
let wheelArt = null;
function stagePoint(e) { const r = $('stage-wrap').getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
function twoFinger() {
  const [a, b] = [...pointers.values()];
  return { cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) || 1 };
}
function startGesture(e) {
  const t = artTarget();
  // Grab by panel area, not painted pixels, so a picture moved partly out of its panel can still be caught.
  const pt = stagePoint(e), c = state.cam, sx = (pt.x - c.x) / c.s, sy = (pt.y - c.y) / c.s;
  const onArt = !!t && pageSlots().some((sl) => (sl.contentFrom ?? sl.id) === t.id && sx >= sl.box.x && sx <= sl.box.x + sl.box.w && sy >= sl.box.y && sy <= sl.box.y + sl.box.h);
  gesture = { mode: onArt ? 'art' : 'pan', cam: { ...state.cam }, art: t && onArt ? { zoom: t.a.zoom ?? 1, offset: { x: t.a.offset?.x ?? 0, y: t.a.offset?.y ?? 0 } } : null,
    id: t?.id, start: stagePoint(e), t0: performance.now(), moved: false, target: e.target, pinch: null, live: null };
}
function bindCanvas() {
  const wrap = $('stage-wrap');
  wrap.addEventListener('gesturestart', (e) => e.preventDefault()); // Safari page zoom
  wrap.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    wrap.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, stagePoint(e));
    if (pointers.size === 1) startGesture(e);
    if (pointers.size === 2 && gesture) {
      const f = twoFinger();
      gesture.pinch = { ...f, cam: { ...state.cam }, art: gesture.live ? { ...gesture.live, offset: { ...gesture.live.offset } } : gesture.art && { ...gesture.art, offset: { ...gesture.art.offset } } };
      gesture.moved = true;
    }
  });
  wrap.addEventListener('pointermove', (e) => {
    if (!pointers.has(e.pointerId) || !gesture) return;
    pointers.set(e.pointerId, stagePoint(e));
    const p = stagePoint(e);
    if (!gesture.moved && Math.hypot(p.x - gesture.start.x, p.y - gesture.start.y) > 6) gesture.moved = true;
    if (!gesture.moved) return;
    if (pointers.size >= 2 && gesture.pinch) {
      const f = twoFinger(), k = f.d / gesture.pinch.d, pc = gesture.pinch.cam;
      if (gesture.mode === 'art') {
        const base = gesture.pinch.art;
        const zoom = Math.min(8, Math.max(0.1, base.zoom * k));
        gesture.live = { zoom, offset: { x: base.offset.x + (f.cx - gesture.pinch.cx) / state.cam.s, y: base.offset.y + (f.cy - gesture.pinch.cy) / state.cam.s } };
        previewArt(gesture.id, { ...state.project.slots[gesture.id], ...gesture.live });
      } else {
        const s = Math.min(8, Math.max(fitScale().s * 0.5, pc.s * k));
        state.cam = { s, x: f.cx - (gesture.pinch.cx - pc.x) * (s / pc.s), y: f.cy - (gesture.pinch.cy - pc.y) * (s / pc.s) };
        state.fitView = false; applyCam(); renderZoom();
      }
      return;
    }
    const dx = p.x - gesture.start.x, dy = p.y - gesture.start.y;
    if (gesture.mode === 'art') {
      const base = gesture.art;
      gesture.live = { zoom: gesture.live?.zoom ?? base.zoom, offset: { x: base.offset.x + dx / state.cam.s, y: base.offset.y + dy / state.cam.s } };
      previewArt(gesture.id, { ...state.project.slots[gesture.id], ...gesture.live });
    } else {
      state.cam = { ...state.cam, x: gesture.cam.x + dx, y: gesture.cam.y + dy };
      state.fitView = false; applyCam(); renderZoom();
    }
  });
  const end = (e) => {
    if (!pointers.has(e.pointerId)) return;
    pointers.delete(e.pointerId);
    if (pointers.size === 1 && gesture?.pinch) { // lift one finger of a pinch: carry on as a one-finger drag
      const [rest] = pointers.values();
      gesture.start = rest; gesture.cam = { ...state.cam }; if (gesture.live) gesture.art = { ...gesture.live, offset: { ...gesture.live.offset } };
      gesture.pinch = null; return;
    }
    if (pointers.size || !gesture) return;
    const g = gesture; gesture = null;
    if (!g.moved && e.type === 'pointerup') {
      const el = document.elementFromPoint(e.clientX, e.clientY)?.closest('#stage [data-slot]');
      if (el) { const slot = slotById(el.dataset.slot); select(slot.contentFrom ?? slot.id, { fromCanvas: true }); }
      return;
    }
    if (g.mode === 'art' && g.live) {
      const r = (n) => Math.round(n * 1000) / 1000;
      commit({ zoom: r(g.live.zoom), offset: { x: r(g.live.offset.x), y: r(g.live.offset.y) } }, 'moved on canvas', g.id);
    }
  };
  wrap.addEventListener('pointerup', end);
  wrap.addEventListener('pointercancel', end);
  wrap.addEventListener('wheel', (e) => {
    e.preventDefault();
    const p = stagePoint(e);
    const t = artTarget();
    if (e.altKey && t) { // desktop: scale the selected artwork; the burst of wheel events is one undo step
      const a = state.project.slots[t.id];
      const w = wheelArt && wheelArt.id === t.id ? wheelArt : (wheelArt = { id: t.id, zoom: a.zoom ?? 1 });
      w.zoom = Math.min(8, Math.max(0.1, w.zoom * Math.exp(-e.deltaY * 0.002)));
      previewArt(t.id, { ...a, zoom: w.zoom });
      clearTimeout(w.timer);
      w.timer = setTimeout(() => { wheelArt = null; commit({ zoom: Math.round(w.zoom * 1000) / 1000 }, 'scaled on canvas', t.id); }, 350);
      return;
    }
    if (e.ctrlKey || e.metaKey) zoomAt(Math.exp(-e.deltaY * 0.01), p.x, p.y);
    else { state.cam = { ...state.cam, x: state.cam.x - e.deltaX, y: state.cam.y - e.deltaY }; state.fitView = false; applyCam(); renderZoom(); }
  }, { passive: false });
  new ResizeObserver(() => { if (state.fitView) fitStage(); }).observe(wrap);
  $('zoom-in').addEventListener('click', () => zoomBy(1.25));
  $('zoom-out').addEventListener('click', () => zoomBy(0.8));
  $('zoom-fit').addEventListener('click', fitStage);
}

// ---------- contextual tools ----------

const TOOL_TITLES = { artwork: 'Artwork', text: 'Text', layers: 'Layers', layout: 'Layout', sheet: 'Sheet', handoff: 'Production handoff', generate: 'Generate artwork', export: 'Export and save' };
function showTool(tool, { open = true } = {}) {
  state.tool = tool;
  const panel = tool === 'artwork' || tool === 'text' ? 'edit' : tool;
  for (const el of document.querySelectorAll('#tool-panels .tp')) el.hidden = el.dataset.panel !== panel;
  for (const b of document.querySelectorAll('#tools [data-tool]')) b.classList.toggle('sel', b.dataset.tool === tool);
  $('panel-title').textContent = TOOL_TITLES[tool];
  if (open) state.toolOpen = true;
  $('tools-wrap').classList.toggle('open', state.toolOpen);
  if (panel === 'edit' && state.project) { renderEditPicker(); renderEditor(); }
  if (panel === 'handoff' && state.project) loadLibrary().then(renderHandoff).catch((e) => toast('Library unavailable: ' + e.message));
  if (panel === 'generate' && state.project) loadLibrary().then(() => generate.open()).catch((e) => toast('Generate unavailable: ' + e.message));
}
function closeTool() { state.toolOpen = false; $('tools-wrap').classList.remove('open'); }
function renderEditPicker() {
  const want = state.tool === 'text' ? ['text', 'swatch'] : ['image'];
  const sel = state.selected && slotById(state.selected);
  if (sel && want.includes(sel.kind)) { $('edit-picker').innerHTML = ''; return; }
  const items = pageSlots().filter((s) => !s.contentFrom && want.includes(s.kind));
  const label = (s) => { const a = state.project.slots[s.id]; return s.kind === 'image' ? (a?.source ? (a.placeholder ? 'placeholder' : 'artwork') : 'empty') : s.kind === 'swatch' ? (a?.hex ?? 'swatch') : (a?.text ?? s.default ?? '').slice(0, 28); };
  $('edit-picker').innerHTML = `${state.tool === 'text' ? '' : guide.overviewHtml()}<p class="muted">${state.tool === 'text' ? 'Tap a label, note or swatch on the sheet, or choose one here.' : 'Tap a picture panel on the sheet, or choose one here.'}</p>
    <div class="pick-list">${items.map((s) => `<button data-pick="${esc(s.id)}">${esc(s.id)}<span class="kind">${esc(label(s))}</span></button>`).join('') || '<p class="muted" style="padding:8px">Nothing of this kind on this page.</p>'}</div>`;
}

// ---------- crop editor ----------
// Shows the whole source with a frame in source pixels. Drag inside to move, drag a corner to resize;
// "panel shape" keeps the frame at the panel's proportions so Fill and Fit agree.

const crop = { id: null, src: null, rect: null, scale: 1, ox: 0, oy: 0, drag: null };
function openCrop() {
  const t = state.selected && state.project.slots[state.selected];
  if (!t?.source || t.locked) return;
  const s = state.project.sources[t.source];
  crop.id = state.selected; crop.src = s; crop.rect = { ...(t.crop ?? { x: 0, y: 0, w: s.width, h: s.height }) };
  $('crop-img').src = state.sources[t.source].href;
  $('crop-lock').checked = false;
  $('crop-dialog').hidden = false;
  requestAnimationFrame(layoutCrop);
}
function layoutCrop() {
  const area = $('crop-area').getBoundingClientRect();
  const { width, height } = crop.src;
  crop.scale = Math.min(area.width / width, area.height / height);
  crop.ox = (area.width - width * crop.scale) / 2; crop.oy = (area.height - height * crop.scale) / 2;
  Object.assign($('crop-img').style, { left: crop.ox + 'px', top: crop.oy + 'px', width: width * crop.scale + 'px', height: height * crop.scale + 'px' });
  drawCrop();
}
function drawCrop() {
  const r = crop.rect, k = crop.scale;
  Object.assign($('crop-box').style, { left: crop.ox + r.x * k + 'px', top: crop.oy + r.y * k + 'px', width: r.w * k + 'px', height: r.h * k + 'px' });
}
function panelAspect() { const b = slotById(crop.id).box; return b.w / b.h; }
function clampCrop(r) {
  const { width: W, height: H } = crop.src;
  r.w = Math.max(16, Math.min(W, r.w)); r.h = Math.max(16, Math.min(H, r.h));
  r.x = Math.max(0, Math.min(W - r.w, r.x)); r.y = Math.max(0, Math.min(H - r.h, r.y));
  return r;
}
function lockAspect(r, anchor = 'se') {
  const a = panelAspect();
  let { x, y, w, h } = r;
  if (w / h > a) w = h * a; else h = w / a;
  if (anchor.includes('w')) x = r.x + r.w - w;
  if (anchor.includes('n')) y = r.y + r.h - h;
  return { x, y, w, h };
}
function bindCrop() {
  const box = $('crop-box');
  box.addEventListener('pointerdown', (e) => {
    box.setPointerCapture(e.pointerId);
    crop.drag = { h: e.target.dataset.h ?? 'move', x: e.clientX, y: e.clientY, r: { ...crop.rect } };
  });
  box.addEventListener('pointermove', (e) => {
    const d = crop.drag; if (!d) return;
    const dx = (e.clientX - d.x) / crop.scale, dy = (e.clientY - d.y) / crop.scale;
    let r = { ...d.r };
    if (d.h === 'move') { r.x += dx; r.y += dy; }
    else {
      if (d.h.includes('e')) r.w += dx;
      if (d.h.includes('s')) r.h += dy;
      if (d.h.includes('w')) { r.x += dx; r.w -= dx; }
      if (d.h.includes('n')) { r.y += dy; r.h -= dy; }
      if (r.w < 16) { if (d.h.includes('w')) r.x -= 16 - r.w; r.w = 16; }
      if (r.h < 16) { if (d.h.includes('n')) r.y -= 16 - r.h; r.h = 16; }
      if ($('crop-lock').checked) r = lockAspect(r, d.h);
    }
    crop.rect = clampCrop(r); drawCrop();
  });
  const up = () => { crop.drag = null; };
  box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
  $('crop-lock').addEventListener('change', (e) => { if (e.target.checked) { crop.rect = clampCrop(lockAspect(crop.rect)); drawCrop(); } });
  $('crop-full').addEventListener('click', () => { crop.rect = { x: 0, y: 0, w: crop.src.width, h: crop.src.height }; if ($('crop-lock').checked) crop.rect = clampCrop(lockAspect(crop.rect)); drawCrop(); });
  $('crop-cancel').addEventListener('click', () => { $('crop-dialog').hidden = true; });
  $('crop-apply').addEventListener('click', () => {
    const r = crop.rect, R = Math.round;
    $('crop-dialog').hidden = true;
    commit({ crop: { x: R(r.x), y: R(r.y), w: R(r.w), h: R(r.h) }, zoom: 1, offset: { x: 0, y: 0 } }, 'cropped', crop.id);
  });
  addEventListener('resize', () => { if (!$('crop-dialog').hidden) layoutCrop(); });
}

// ---------- delivering files (downloads, or the share sheet on iPhone and iPad) ----------
// iOS needs a fresh tap to open the share sheet, so a file prepared there waits as a "Save or share" row.

function deliver(name, blob, where = 'ready') {
  if (!isIOS() || !navigator.canShare) { download(name, blob); return; }
  const file = new File([blob], name, { type: blob.type || 'application/octet-stream' });
  if (!navigator.canShare({ files: [file] })) { download(name, blob); return; }
  state.outbox.push({ name, file, where });
  renderReady();
  toast(`${name} is ready: tap Save or share`);
}
function renderReady() {
  for (const where of ['ready', 'home-ready', 'assets-ready', 'gen-ready', 'plans-ready']) {
    $(where).innerHTML = state.outbox.map((r, i) => r.where === where ? `<div class="row"><span>${esc(r.name)} · ${(r.file.size / 1e6).toFixed(2)} MB</span><button class="primary" data-share="${i}">Save or share</button><button data-unready="${i}">✕</button></div>` : '').join('');
  }
}
function bindReady() {
  for (const where of ['ready', 'home-ready', 'assets-ready', 'gen-ready', 'plans-ready']) $(where).addEventListener('click', async (e) => {
    const i = e.target.closest('[data-share],[data-unready]');
    if (!i) return;
    const k = Number(i.dataset.share ?? i.dataset.unready);
    const r = state.outbox[k];
    if (i.dataset.share !== undefined) {
      try { await navigator.share({ files: [r.file], title: r.name }); } catch (err) { if (err.name !== 'AbortError') { toast('Sharing failed, downloading instead'); download(r.name, r.file); } }
    }
    state.outbox.splice(k, 1); renderReady();
  });
}

// ---------- whole-device backup ----------

async function backupAll() {
  const bundle = await store.exportAll();
  const day = new Date().toISOString().slice(0, 10);
  deliver(`wsh-studio-backup-${day}.json`, new Blob([JSON.stringify(bundle)], { type: 'application/json' }), 'home-ready');
  toast(`Backup holds ${bundle.drafts.length} drafts and ${bundle.snapshots.length} named revisions`);
}
async function restoreBackup(file) {
  const r = await store.importAll(JSON.parse(await file.text()));
  await generate.reload().catch(() => {});
  for (const id of r.ids) await workspace.edited(id).catch(() => {});
  await renderHome();
  toast(`Restored: ${r.added} new, ${r.updated} updated, ${r.keptNewer} kept (newer here), ${r.revisions} revisions, ${r.libraryItems} library items`);
  return r;
}

function renderNet() { $('net-state').textContent = navigator.onLine ? '' : 'Offline · saving on this device'; }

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
  for (const [id, s] of Object.entries(state.sources)) sources[id] = { ...s, href: await toDataUrl(s.blob) };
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
    const g = c.getContext('2d');
    g.drawImage(img, 0, 0, c.width, c.height);
    await new Promise((r) => setTimeout(r, isIOS() || /Safari/.test(navigator.userAgent) && !/Chrome/.test(navigator.userAgent) ? 250 : 0));
    g.clearRect(0, 0, c.width, c.height);
    g.drawImage(img, 0, 0, c.width, c.height); // second pass: WebKit may paint embedded images only after the first
    return await new Promise((ok, fail) => c.toBlob((b) => (b ? ok(b) : fail(Error('PNG encoding failed'))), 'image/png'));
  } finally { URL.revokeObjectURL(url); }
}

// Vector PDF of one or more pages: shapes and type stay vector (embedded fonts), artwork panels are embedded at
// their sources' native resolution. Pages render off-screen in this document so the walker can read layout.
let pdfFonts;
async function loadPdfFonts() {
  if (pdfFonts) return pdfFonts;
  const metrics = await loadJson('fonts/pdf/metrics.json');
  const fontBytes = {};
  for (const [family, m] of Object.entries(metrics)) fontBytes[family] = new Uint8Array(await (await fetch(new URL('fonts/' + m.file, STUDIO))).arrayBuffer());
  return (pdfFonts = { metrics, fontBytes });
}
export async function exportPdfBlob(pages = [state.page]) {
  const { metrics, fontBytes } = await loadPdfFonts();
  await document.fonts.ready;
  const host = document.createElement('div');
  host.setAttribute('aria-hidden', 'true');
  host.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;overflow:hidden;opacity:0;pointer-events:none;z-index:-1';
  document.body.appendChild(host);
  try {
    const rendered = pages.map((pg) => {
      const holder = document.createElement('div');
      holder.innerHTML = renderSheet(state.template, state.project, state.sources, { page: pg });
      host.appendChild(holder);
      const label = state.template.pages?.find((x) => x.id === pg)?.title ?? pg ?? 'Sheet';
      return { svg: holder.firstElementChild, label, page: pg };
    });
    const prov = pages.map((pg) => provenance(state.template, state.project, 1, placeImage, pg));
    const asset = state.project.asset ?? {};
    const { bytes, warnings, images } = await svgPagesToPdf(rendered, {
      metrics, fontBytes, title: [asset.code, asset.title ?? state.project.id].filter(Boolean).join(' '),
      subject: `Concept sheet ${state.project.id}, template ${state.project.template?.id ?? state.project.template}`, keywords: 'Where Stars Hatch; concept sheet; Concept Art Studio',
      attachments: [{ name: 'provenance.json', text: JSON.stringify(pages.length === 1 ? prov[0] : prov, null, 2), description: 'Concept Art Studio provenance' }],
    });
    state.lastPdf = { warnings, images, pages: pages.length, bytes: bytes.length };
    return new Blob([bytes], { type: 'application/pdf' });
  } finally { host.remove(); }
}

const pageSuffix = (page) => (page && (state.template.pages?.length ?? 0) > 1 ? '-' + page : '');

async function saveProjectFile() {
  const p = structuredClone(state.project);
  if ($('embed-sources').checked) {
    for (const [id, s] of Object.entries(p.sources)) if (!s.data && state.sources[id]?.blob) s.data = await toDataUrl(state.sources[id].blob);
  }
  p.savedAt = new Date().toISOString();
  deliver(`${p.id}.wsh-studio.json`, new Blob([serializeProject(p)], { type: 'application/json' }));
  toast('Project file saved' + ($('embed-sources').checked ? ' with embedded images' : ' (images by repository path)'));
}

// ---------- production handoff (M3) ----------
// Identity, plan link, requirements and panel reviews live in project.production. The readiness review reports
// documentation completeness only; it never accepts art, validates geometry or stands in for founder approval.

const STATUS_TEXT = { missing: 'missing', empty: 'empty (optional)', placeholder: 'placeholder', draft: 'draft', approved: 'approved', 'needs-changes': 'needs changes', hidden: 'hidden' };
const READY_TEXT = { incomplete: 'Incomplete', 'in-review': 'In review', 'ready-for-handoff': 'Ready for handoff' };
const currentPlan = () => state.library?.plans.find((x) => x.id === state.project.production?.plan?.id) ?? null;
function readiness() {
  const r = readinessReview(state.template, state.project, { register: state.library?.register, currentPlan: currentPlan(),
    sheetChecks: { overflow: state.checks.overflow, sourceStatus: state.sourceStatus } });
  const mismatch = linkMismatch(state.project, state.library?.register);
  if (mismatch) { r.blockers.unshift({ id: mismatch.id, text: mismatch.text }); if (r.state === 'ready-for-handoff') r.state = 'incomplete'; }
  return r;
}
// Every Copy button comes here. source is the text, or a promise of it when it still has to be fetched: call this
// before any await, so the copy happens inside the tap as Safari requires (src/clipboard.js). If the browser
// refuses, the whole text opens in the text viewer, selectable, with Copy all and Save or share.
const textViewer = createTextViewer({ esc, toast: (m) => toast(m) });
async function copyText(source, what = 'Brief', { filename = null } = {}) {
  const r = await copyToClipboard(source);
  if (r.ok) return toast(`${what} copied`);
  if (r.text == null) return toast(`${what} could not be prepared: ${r.error?.message ?? 'unknown error'}`);
  textViewer.show(what, r.text, { filename: filename ?? `${what.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'studio-text'}.txt`,
    note: 'This browser did not allow copying. Everything is here: tap Copy all, select what you need, or save it as a file.' });
}

function reviewControls(id) {
  const p = panels(state.template, state.project, state.sourceStatus).find((x) => x.id === id);
  if (!p) return '';
  const r = p.review;
  const canReview = !['missing', 'empty', 'placeholder', 'hidden'].includes(p.status);
  return `<h3 class="ph">Review ${helpTip('review')}</h3>
    <div class="row"><span class="st st-${p.status}">${esc(STATUS_TEXT[p.status])}</span>${r ? `<span class="muted">${esc(r.status)} ${new Date(r.at).toLocaleDateString()}${r.recorded ? ' · you approved the finished sheet' : ''}${r.stale ? ' · art changed since' : ''}</span>` : ''}</div>
    ${canReview ? `<div class="row"><select id="rv-status" aria-label="Review decision">${REVIEW_STATES.map((s) => `<option value="${s}" ${(r && !r.stale ? r.status : 'draft') === s ? 'selected' : ''}>${esc(STATUS_TEXT[s])}</option>`).join('')}</select>
      <input type="text" id="rv-note" placeholder="Note (optional)" value="${esc(r?.note ?? '')}" style="flex:1"></div>
      <div class="row"><button id="rv-save">Record review</button></div>
      <p class="muted">Your panel decision for this sheet, recorded with the date. Changing the art reopens it.</p>` : '<p class="muted">Add real artwork to review this panel.</p>'}
    <div class="row"><button id="rv-brief">Copy generation brief</button></div>`;
}

function renderHandoff() {
  const el = $('handoff');
  if (!el || !state.project) return;
  const lib = state.library;
  const r = readiness();
  // Her approval settles the pictures (D-110); what is left is for whoever builds from the sheet.
  const artSettled = r.state === 'in-review' && sheetApproval(state.project) && !r.counts.draft && !r.counts.needsChanges;
  const id = identityOf(state.project, lib?.register);
  const link = state.project.production?.plan;
  const cur = currentPlan();
  const ps = panels(state.template, state.project, state.sourceStatus);
  const reqs = state.project.production?.requirements ?? [];
  const sections = [...new Set(ps.filter((p) => p.status !== 'hidden').map((p) => `${p.page ?? ''}|${p.section ?? ''}`))];
  // Plans (G5): only the plans that belong to this sheet can be linked; the rest are shown on request, never linkable.
  const choices = planChoices(lib?.plans ?? [], { project: state.project, register: lib?.register });
  const mismatch = linkMismatch(state.project, lib?.register);
  const planOpt = (r, ok) => `<option value="${esc(r.plan.id)}" ${link?.id === r.plan.id ? 'selected' : ''} ${ok ? '' : 'disabled'}>${esc(r.plan.id)} · r${String(r.plan.revision).padStart(2, '0')} · ${esc(r.state.label)}${ok ? '' : ' · not for this sheet'}</option>`;
  const groupOf = (rows, label, ok) => rows.length ? `<optgroup label="${esc(label)}">${rows.map((r) => planOpt(r, ok)).join('')}</optgroup>` : '';
  const byState = (st) => choices.compatible.filter((r) => (st === 'other' ? !['approved', 'proposed', 'superseded'].includes(r.state.state) : r.state.state === st));
  const planOpts = [groupOf(byState('approved'), 'Approved', true), groupOf(byState('proposed'), 'Proposed', true), groupOf(byState('other'), 'Other status', true), groupOf(byState('superseded'), 'Superseded', true),
    state.showAllPlans ? groupOf(choices.other, 'Other sheets\' plans (cannot be linked here)', false) : '',
    link && !choices.compatible.some((r) => r.plan.id === link.id) && !(state.showAllPlans && choices.other.some((r) => r.plan.id === link.id)) ? `<option value="${esc(link.id)}" selected disabled>${esc(link.id)} · linked, does not fit</option>` : ''].join('');
  const linkedState = cur ? planState(cur, lib?.plans ?? []) : null;
  const family = `${state.project.template.id}@${state.project.template.revision}`;
  const assignOpts = (lib?.register?.assignments ?? []).filter((a) => layoutForAssignment(a)?.key === family || a.id === id.assignment)
    .map((a) => `<option value="${esc(a.id)}"></option>`).join('');
  el.innerHTML = `
    <div class="ready-card rc-${r.state}"><b>${esc(artSettled ? 'Artwork approved, build notes to finish' : READY_TEXT[r.state])} ${helpTip('readiness')}</b><span>${r.counts.approved} approved · ${r.counts.draft} draft · ${r.counts.needsChanges} to change · ${r.counts.placeholder} placeholder · ${r.counts.missing} missing</span></div>
    ${sheetApproval(state.project) ? `<p class="muted">You approved this sheet on ${esc(approvedOn(sheetApproval(state.project)))}, so its pictures count as approved here.</p>` : ''}
    <p class="muted">${esc(r.disclaimer)}</p>
    ${r.blockers.length ? `<ul class="checks">${r.blockers.map((b) => `<li class="warn">${b.slot ? `<a href="#" data-goto="${esc(b.slot)}">${esc(b.text)}</a>` : esc(b.text)}</li>`).join('')}</ul>` : '<ul class="checks"><li class="ok">No blockers.</li></ul>'}
    ${r.warnings.length ? `<details><summary class="muted">${r.warnings.length} note${r.warnings.length > 1 ? 's' : ''}</summary><ul class="checks">${r.warnings.map((w) => `<li>${w.slot ? `<a href="#" data-goto="${esc(w.slot)}">${esc(w.text)}</a>` : esc(w.text)}</li>`).join('')}</ul></details>` : ''}

    <h3 class="ph">Identity</h3>
    <div class="row"><label for="ho-assign">Sheet</label><input type="text" id="ho-assign" list="ho-assign-list" value="${esc(id.assignment ?? '')}" placeholder="register assignment, e.g. T03-species-turnaround" style="flex:1"><datalist id="ho-assign-list">${assignOpts}</datalist></div>
    <p class="muted">${id.record ? `${esc(id.record.approach)} · ${esc(id.record.requirement)} · register status ${esc(id.record.status)} · ` : ''}assets ${id.assets.map((a) => `<b>${esc(a.id)}</b>${a.record ? ' ' + esc(a.record.displayName ?? a.record.name) : ' (not in register)'}`).join(', ') || 'none'}</p>

    <h3 class="ph">Plan</h3>
    ${mismatch ? `<div class="ready-card rc-incomplete" role="alert"><b>Linked plan does not fit this sheet</b><span>${esc(mismatch.text)}</span>
      <div class="row wrap"><button id="ho-unlink">Unlink ${esc(link.id)}</button>${choices.compatible.length ? `<span class="muted">or choose this sheet's plan below and press Link.</span>` : ''}</div></div>` : ''}
    <div class="row"><select id="ho-plan" style="flex:1" aria-label="Concept plan"><option value="">No plan linked</option>${planOpts}</select><button id="ho-link">${link ? 'Relink' : 'Link'}</button></div>
    <div class="row"><label class="row muted"><input type="checkbox" id="ho-all-plans" ${state.showAllPlans ? 'checked' : ''}> Show other sheets' plans too</label></div>
    ${!choices.compatible.length ? `<p class="muted">No plan in the library belongs to ${esc(id.assignment ?? state.project.asset?.code ?? 'this sheet')} yet.</p>` : ''}
    ${link ? `<p class="muted">Linked: <b>${esc(link.id)}</b>, revision ${esc(String(link.revision ?? '?'))}, ${esc(link.status)}${link.statusDate ? ' ' + esc(link.statusDate) : ''}${linkedState && linkedState.state === 'superseded' ? ` · <span class="warn">${esc(linkedState.label)}</span>` : ''}, for ${esc(link.assignment ?? link.code ?? '?')}, linked ${new Date(link.linkedAt).toLocaleDateString()}${cur && cur.sha256?.markdown !== link.sha256?.markdown ? ' · <span class="warn">plan changed since; relink</span>' : ''}</p>` : ''}

    <h3 class="ph">Panels</h3>
    <div class="pick-list">${ps.map((p) => `<button data-goto="${esc(p.id)}">${esc(p.label)}<span class="st st-${p.status}">${esc(STATUS_TEXT[p.status])}</span></button>`).join('')}</div>

    <h3 class="ph">Briefs for groups of panels</h3>
    <div class="row wrap">${sections.map((k) => { const [pg, sec] = k.split('|'); return `<button data-group-brief="${esc(k)}">${esc(sec || pg || 'sheet')}</button>`; }).join('')}</div>
    <div class="row"><button id="ho-all-briefs">Every panel still without art</button></div>

    <h3 class="ph">Construction requirements</h3>
    <p class="muted">Proposed until measured. Verified needs an evidence path in the repository. Not-applicable needs a reason.</p>
    ${reqs.map((q, i) => `<div class="req" data-req="${i}">
      <div class="row"><select data-rq="kind">${REQUIREMENT_KINDS.map((k) => `<option ${q.kind === k ? 'selected' : ''}>${k}</option>`).join('')}</select>
      <select data-rq="basis">${['proposed', 'verified', 'not-applicable'].map((k) => `<option ${q.basis === k ? 'selected' : ''}>${k}</option>`).join('')}</select><button class="ghost" data-rq-remove>Remove</button></div>
      <textarea data-rq="text" style="min-height:54px">${esc(q.text)}</textarea>
      ${q.basis === 'verified' ? `<input type="text" data-rq="evidence" value="${esc(q.evidence ?? '')}" placeholder="evidence path, e.g. asset-foundry/records/…" style="width:100%">` : ''}
      ${q.source ? `<div class="muted">from ${esc(q.source)}</div>` : ''}</div>`).join('')}
    <div class="row"><button id="rq-add">Add requirement</button><button id="rq-plan" ${cur ? '' : 'disabled data-why="Link the approved plan under Plan above first; its proposed requirements come from it."'}>Propose from plan</button></div>

    <h3 class="ph">Deliver</h3>
    <div class="row"><button id="ho-package" class="primary">Production package (ZIP)</button></div>
    <p class="muted">${r.state === 'ready-for-handoff' ? 'Documentation is complete for handoff.' : 'You can still export: the package records this readiness state and its blockers.'}</p>`;
}

function bindHandoff() {
  const el = $('handoff');
  el.addEventListener('click', async (e) => {
    const t = e.target.closest('button,a');
    if (!t) return;
    if (t.dataset.goto) {
      e.preventDefault();
      const slot = slotById(t.dataset.goto);
      if (slot?.page && slot.page !== state.page) setPage(slot.page);
      select(t.dataset.goto); showTool(slot?.kind === 'image' ? 'artwork' : 'text');
      return;
    }
    if (t.dataset.groupBrief) {
      const [pg, sec] = t.dataset.groupBrief.split('|');
      const ids = panels(state.template, state.project).filter((p) => (p.page ?? '') === pg && (p.section ?? '') === sec && p.status !== 'hidden').map((p) => p.id);
      return copyText(panelBrief(state.template, state.project, ids, { plan: currentPlan(), register: state.library?.register }));
    }
    if (t.id === 'ho-link' || t.id === 'ho-unlink') {
      const plan = t.id === 'ho-link' ? state.library.plans.find((p) => p.id === $('ho-plan').value) : null;
      if (!plan) {
        const prod = { ...(state.project.production ?? {}) };
        delete prod.plan;
        await setProject({ ...state.project, production: prod, asset: { ...state.project.asset, plan: '' } });
        return toast('Plan unlinked');
      }
      // Refused plans leave the sheet exactly as it was.
      const r = linkPlan(state.project, plan, planLink(plan), state.library.register);
      if (r.error) { renderHandoff(); return toast(`Not linked: ${r.error}`); }
      await setProject(r.project);
      toast(`Linked ${plan.id} (${plan.status})`);
    }
    if (t.id === 'rq-add') await setProject(setRequirements(state.project, [...(state.project.production?.requirements ?? []), { id: 'r' + Date.now(), kind: 'negative-space', text: '', basis: 'proposed', evidence: '' }]));
    if (t.id === 'rq-plan') {
      const fresh = requirementsFromPlan(currentPlan());
      const have = new Set((state.project.production?.requirements ?? []).map((q) => q.kind + '|' + q.text));
      await setProject(setRequirements(state.project, [...(state.project.production?.requirements ?? []), ...fresh.filter((q) => !have.has(q.kind + '|' + q.text))]));
    }
    if (t.dataset.rqRemove !== undefined) {
      const i = Number(t.closest('[data-req]').dataset.req);
      await setProject(setRequirements(state.project, (state.project.production?.requirements ?? []).filter((_, k) => k !== i)));
    }
    if (t.id === 'ho-package') await runExport(t, buildPackage);
    if (t.id === 'ho-all-briefs') {
      const b = allBriefs(state.template, state.project, { plan: currentPlan(), register: state.library?.register });
      if (!b.panels) return toast('Every panel already has artwork');
      return copyText(b.text, `${b.sections} brief${b.sections === 1 ? '' : 's'} for ${b.panels} panels`);
    }
  });
  el.addEventListener('change', async (e) => {
    const t = e.target;
    if (t.id === 'ho-all-plans') { state.showAllPlans = t.checked; return renderHandoff(); }
    if (t.id === 'ho-assign') {
      await assignIdentity(t.value.trim());
      return;
    }
    const box = t.closest('[data-req]');
    if (box && t.dataset.rq) {
      const list = structuredClone(state.project.production?.requirements ?? []);
      list[Number(box.dataset.req)][t.dataset.rq] = t.value;
      await setProject(setRequirements(state.project, list));
    }
  });
}

// ---------- production exports ----------

async function runExport(button, fn) {
  const label = button.textContent;
  button.disabled = true; button.textContent = 'Preparing…';
  try { await fn(); } catch (err) { console.error(err); toast('Export failed: ' + err.message); }
  finally { button.disabled = false; button.textContent = label; }
}
const allPages = () => state.template.pages?.map((p) => p.id) ?? [null];
const extOf = (mime) => ({ 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/svg+xml': 'svg' }[mime] ?? 'bin');
const blobOf = (text, type = 'application/json') => new Blob([text], { type });
const json = (v) => JSON.stringify(v, null, 2) + '\n';

// One panel's artwork exactly as cropped from its source, at the source's own pixels (no sheet scaling, no feather).
async function panelPng(p) {
  const s = state.sources[p.source.id];
  if (!s?.blob || !p.crop) return null;
  const img = new Image();
  const url = URL.createObjectURL(s.blob);
  try {
    img.src = url; await img.decode();
    const kx = img.naturalWidth / s.width, ky = img.naturalHeight / s.height;
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(p.crop.w * kx)); c.height = Math.max(1, Math.round(p.crop.h * ky));
    c.getContext('2d').drawImage(img, p.crop.x * kx, p.crop.y * ky, p.crop.w * kx, p.crop.h * ky, 0, 0, c.width, c.height);
    return await new Promise((ok, fail) => c.toBlob((b) => (b ? ok(b) : fail(Error('PNG encoding failed'))), 'image/png'));
  } finally { URL.revokeObjectURL(url); }
}

async function collectPanels() {
  const out = [];
  for (const p of panels(state.template, state.project, state.sourceStatus)) {
    if (!p.source || p.status === 'placeholder' || p.status === 'hidden') continue;
    const blob = await panelPng(p);
    if (blob) out.push({ p, blob, path: panelFile(p) });
  }
  return out;
}

async function sheetSnapshots() { try { return await store.listSnapshots(state.project.id); } catch { return []; } }

// The production reference package: everything an authorized agent needs, each file with its checksum and basis.
async function buildPackage({ deliverTo = 'ready' } = {}) {
  await loadLibrary();
  await saveNow();
  const p = state.project;
  const generatedAt = new Date().toISOString();
  const root = packageRoot(p, generatedAt);
  const files = [];
  const add = async (path, data, kind, basis, description) => {
    const blob = data instanceof Blob ? data : blobOf(data);
    files.push({ path, blob, kind, basis, description });
  };
  const pages = allPages();
  for (const pg of pages) {
    const suffix = pageSuffix(pg);
    await add(`sheets/${p.id}${suffix}@2x.png`, await exportPngBlob(2, pg), 'sheet', 'artistic-reference', `Finished sheet${pg ? ', page ' + pg : ''}, PNG at 2×`);
    await add(`sheets/${p.id}${suffix}.svg`, blobOf(await exportSvgString(1, pg), 'image/svg+xml'), 'sheet', 'artistic-reference', `Finished sheet${pg ? ', page ' + pg : ''}, self-contained SVG`);
  }
  await add(`sheets/${p.id}.pdf`, await exportPdfBlob(pages), 'sheet', 'artistic-reference', `All ${pages.length} page${pages.length > 1 ? 's' : ''}, vector PDF with embedded fonts`);
  const panelFiles = {};
  for (const x of await collectPanels()) {
    panelFiles[x.p.id] = x.path;
    await add(x.path, x.blob, 'panel', panelBasis(x.p), `${x.p.label} (${x.p.status}), ${x.p.crop.w} × ${x.p.crop.h} source pixels from ${x.p.source.id}`);
  }
  for (const [id, s] of Object.entries(p.sources)) {
    const b = state.sources[id]?.blob;
    if (b && s.status !== 'placeholder') await add(`sources/${id}.${extOf(s.mime ?? b.type)}`, b, 'source', 'artistic-reference', `Original source ${s.path ?? s.name ?? id}: ${s.status}`);
  }
  await add('sources/provenance.json', json(Object.fromEntries(Object.entries(p.sources).map(([id, s]) => [id, { ...s, data: undefined, check: state.sourceStatus[id] ?? null }]))), 'provenance', 'artistic-reference', 'Source paths, checksums, revisions and status');
  const link = p.production?.plan;
  const planFiles = [];
  if (link) for (const [kind, path] of [['markdown', link.markdown], ['json', link.json]]) {
    try {
      const buf = new Uint8Array(await (await fetch(new URL(path, REPO_ROOT), { cache: 'no-store' })).arrayBuffer());
      const sha = await sha256Hex(buf);
      const name = `plan/${path.split('/').pop()}`;
      planFiles.push({ path: name, repositoryPath: path, sha256: sha, matchesLink: sha === link.sha256?.[kind] });
      await add(name, new Blob([buf]), 'plan', 'plan-record', `Copy of ${path}${sha === link.sha256?.[kind] ? '' : ' (changed since linked)'}`);
    } catch { /* recorded below as missing */ }
  }
  const lib = state.library;
  const seeds = lib?.foundry ? foundrySeeds(p, lib.foundry, { register: lib.register, sheetRef: `package ${root}`, template: state.template }) : [];
  for (const s of seeds) await add(s.file, json(s.record), 'foundry', 'proposed', `Pending Asset Foundry record for ${s.assetId}, from ${lib.foundry.path}`);
  const impl = implementationPlan(state.template, p, { register: lib?.register, files: { panels: panelFiles } });
  if (impl) await add('implementation.json', json(impl), 'implementation', 'mixed: proposed values and artistic references', `Implementation handoff: ${impl.destinationText}`);
  const r = readiness();
  const spec = assetSpec(state.template, p, { register: lib?.register, currentPlan: currentPlan(), readiness: r, foundryTemplate: lib?.foundry, generatedAt,
    files: { sheets: files.filter((f) => f.kind === 'sheet').map((f) => f.path), panels: panelFiles, plan: planFiles, foundry: seeds.map((s) => s.file), implementation: impl ? 'implementation.json' : null } });
  await add('asset-spec.json', json(spec), 'spec', 'mixed: see basis on each value', 'Machine-readable asset specification');
  await add('readiness.json', json(r), 'readiness', 'documentation completeness', 'Production-readiness review at export');
  await add('palette.json', json(spec.palette), 'palette', 'proposed', 'Palette values on the sheet with their sources');
  const full = structuredClone(p);
  for (const [id, s] of Object.entries(full.sources)) if (!s.data && state.sources[id]?.blob) s.data = await toDataUrl(state.sources[id].blob);
  await add(`project/${p.id}.wsh-studio.json`, serializeProject(full), 'project', 'editable source', 'Editable Studio project with embedded images; opens in the Studio on any device');
  await add('history/revisions.json', json(revisionHistory(p, await sheetSnapshots())), 'history', 'record', 'Named revisions, slot changes and panel reviews');
  const manifest = { format: PACKAGE_FORMAT, version: 1, root, generatedAt, project: p.id, assetIds: spec.identity.assetIds, sheetAssignment: spec.identity.sheetAssignment?.id ?? null,
    readiness: r.state, disclaimer: r.disclaimer, files: [] };
  for (const f of files) manifest.files.push({ path: f.path, bytes: f.blob.size, sha256: await sha256Hex(await f.blob.arrayBuffer()), kind: f.kind, basis: f.basis, description: f.description });
  const readme = packageReadme(spec, manifest);
  const zip = await makeZip([{ name: `${root}/README.md`, data: readme }, { name: `${root}/manifest.json`, data: json(manifest) },
    ...files.map((f) => ({ name: `${root}/${f.path}`, data: f.blob }))], { date: new Date(generatedAt) });
  state.lastPackage = { root, files: manifest.files.length + 2, bytes: zip.size, readiness: r.state };
  if (deliverTo) {
    deliver(`${root}.zip`, zip, deliverTo);
    toast(`Package ready: ${manifest.files.length + 2} files, ${(zip.size / 1e6).toFixed(1)} MB, ${READY_TEXT[r.state].toLowerCase()}`);
  }
  return { root, zip, readiness: r.state, files: manifest.files.length + 2 };
}

// Several drafts' production packages in one ZIP (M4c). Each draft is opened, packaged and closed in turn; a
// failure is listed and the rest continue. On iPhone and iPad the single result waits under Save or share.
async function packageDrafts(ids) {
  if (!ids.length) return toast('Choose at least one draft');
  const results = new Map();
  const before = state.project ? structuredClone(state.project) : null;
  const steps = [];
  for (const id of ids) {
    const meta = (await store.listDrafts()).find((d) => d.id === id);
    steps.push({ label: meta?.title ?? id, run: async () => {
      const d = await store.getDraft(id);
      if (!d) throw Error('Draft is no longer on this device');
      await openProject(d.project, { note: 'Packaging' });
      const r = await buildPackage({ deliverTo: null });
      results.set(id, { name: `${batchName(d.project)}.zip`, zip: r.zip });
      return `${r.files} files · ${(r.zip.size / 1e6).toFixed(1)} MB · ${READY_TEXT[r.readiness].toLowerCase()}`;
    } });
  }
  await batchUI.run(`Package ${ids.length} draft${ids.length === 1 ? '' : 's'}`, steps, { finish: async () => {
    if (before) await openProject(before, { note: 'Back to your sheet' }).catch(() => {});
    showView('projects');
    if (!results.size) return 'Nothing was packaged.';
    const date = new Date().toISOString().slice(0, 10);
    const zip = results.size === 1 ? [...results.values()][0].zip : await makeZip([...results.values()].map((r) => ({ name: `studio-packages-${date}/${r.name}`, data: r.zip })), { date: new Date() });
    deliver(results.size === 1 ? [...results.values()][0].name : `studio-packages-${date}.zip`, zip, 'home-ready');
    return `${results.size} package${results.size === 1 ? '' : 's'} in one file, ${(zip.size / 1e6).toFixed(1)} MB. ${isIOS() ? 'Tap Save or share on the home screen.' : 'Downloaded.'}`;
  } });
}

async function exportPanelsZip() {
  const list = await collectPanels();
  if (!list.length) { toast('No real artwork panels to export yet'); return; }
  const root = `${state.project.id}-panels`;
  deliver(`${root}.zip`, await makeZip(list.map((x) => ({ name: `${root}/${x.path}`, data: x.blob }))));
}
async function exportSpecJson() {
  await loadLibrary();
  const spec = assetSpec(state.template, state.project, { register: state.library?.register, currentPlan: currentPlan(), readiness: readiness(), foundryTemplate: state.library?.foundry });
  deliver(`${state.project.id}.asset-spec.json`, blobOf(json(spec)));
}

// ---------- events ----------

function bind() {
  bindCanvas(); bindCrop(); bindReady(); bindHandoff();
  $('export-pdf').addEventListener('click', (e) => runExport(e.target, async () => deliver(`${state.project.id}${pageSuffix(state.page)}.pdf`, await exportPdfBlob([state.page]))));
  $('export-pdf-all').addEventListener('click', (e) => runExport(e.target, async () => deliver(`${state.project.id}.pdf`, await exportPdfBlob(allPages()))));
  $('export-package').addEventListener('click', (e) => runExport(e.target, buildPackage));
  $('export-panels').addEventListener('click', (e) => runExport(e.target, exportPanelsZip));
  $('export-spec').addEventListener('click', (e) => runExport(e.target, exportSpecJson));
  $('tools').addEventListener('click', (e) => {
    const b = e.target.closest('[data-tool]'); if (!b) return;
    if (narrow() && state.toolOpen && state.tool === b.dataset.tool) closeTool(); else showTool(b.dataset.tool);
  });
  $('panel-close').addEventListener('click', closeTool);
  $('export-open').addEventListener('click', () => { if (narrow() && state.toolOpen && state.tool === 'export') closeTool(); else showTool('export'); });
  $('undo').addEventListener('click', undo); $('redo').addEventListener('click', redo);
  document.addEventListener('keydown', (e) => {
    if (state.view !== 'sheet' || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)) return;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); redo(); }
  });
  $('edit-picker').addEventListener('click', async (e) => {
    try { if (await guide.onClick(e)) return; } catch (err) { toast(err.message); return; }
    const b = e.target.closest('[data-pick]'); if (b) select(b.dataset.pick);
  });
  $('edit-picker').addEventListener('change', (e) => guide.onChange(e).catch((err) => toast(err.message)));
  $('backup-all').addEventListener('click', () => backupAll().catch((err) => toast('Backup failed: ' + err.message)));
  $('restore-backup').addEventListener('change', async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try { await restoreBackup(f); } catch (err) { toast('Could not restore: ' + err.message); }
    e.target.value = '';
  });
  addEventListener('online', () => { renderNet(); workspace.pull(); }); addEventListener('offline', () => { renderNet(); renderShared(); }); renderNet();
  // iOS can suspend a backgrounded page before a pending autosave fires: save as the page is hidden.
  document.addEventListener('visibilitychange', async () => {
    if (document.visibilityState === 'hidden') { if (state.saveState === 'Unsaved changes') await saveNow(); workspace.flush(); }
    else if (Date.now() - workspace.state.lastPull > 30000) workspace.pull(); // back from another device: catch up
  });
  $('share-toggle').addEventListener('change', (e) => workspace.setSharing(e.target.checked));
  for (const id of ['library-detail', 'plan-detail']) $(id).addEventListener('click', (e) => { if (e.target.closest('[data-close-detail]')) $(id).classList.remove('open'); });
  document.querySelector('header nav').addEventListener('click', (e) => { const b = e.target.closest('[data-view]'); if (b && !b.disabled) showView(b.dataset.view); });
  $('pages').addEventListener('click', (e) => { const b = e.target.closest('[data-page]'); if (b) setPage(b.dataset.page); });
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
    try { if (await guide.onChange(e)) return; } catch (err) { toast(err.message); return; }
    const id = e.target.id;
    const slot = slotById(state.selected);
    if (id.startsWith('rv-')) return;
    if (id === 'ed-locked') return commit({ locked: e.target.checked }, e.target.checked ? 'locked' : 'unlocked');
    if (id === 'ed-import') { if (e.target.files[0]) await importIntoSlot(e.target.files[0]); return; }
    if (id === 'ed-batch-files') { const files = [...e.target.files]; e.target.value = ''; if (files.length) await fillFromFiles(files).catch((err) => toast(err.message)); return; }
    if (id === 'ed-visible') return commit({ visible: e.target.checked }, e.target.checked ? 'shown' : 'hidden');
    if (slot.kind === 'image') {
      if (id === 'ed-source') {
        const src = e.target.value;
        if (!src) return commit({ source: null, crop: null, placeholder: false }, 'emptied');
        const s = state.project.sources[src];
        return commit({ source: src, crop: { x: 0, y: 0, w: s.width, h: s.height }, fit: 'contain', groundY: undefined, align: 'center', zoom: 1, offset: { x: 0, y: 0 }, feather: 0, placeholder: s.status === 'placeholder' }, 'source ' + src);
      }
      if (id === 'ed-zoom-range') $('ed-zoom').value = e.target.value;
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
  $('editor').addEventListener('input', (e) => {
    if (e.target.id !== 'ed-zoom-range' || !state.selected) return;
    previewArt(state.selected, { ...state.project.slots[state.selected], zoom: Number(e.target.value) });
    e.target.nextElementSibling.textContent = Math.round(Number(e.target.value) * 100) + '%';
  });
  $('editor').addEventListener('click', (e) => {
    if (e.target.closest('.guide-card')) { guide.onClick(e).catch((err) => toast(err.message)); return; }
    if (e.target.id === 'ed-library') { state.libPick = state.selected; showView('library'); return; }
    if (e.target.id === 'ed-batch-plate') { state.libPick = state.selected; showView('library'); toast('Open a multi-panel plate, then Split into panels and Place in order'); return; }
    if (e.target.id === 'ed-crop') { openCrop(); return; }
    if (e.target.id === 'ed-reset') { commit({ zoom: 1, offset: { x: 0, y: 0 } }, 'position reset'); return; }
    if (e.target.id === 'rv-save') {
      setProject(setReview(state.project, state.selected, $('rv-status').value, $('rv-note').value));
      toast('Review recorded'); return;
    }
    if (e.target.id === 'rv-brief') {
      copyText(loadLibrary().then(() => panelBrief(state.template, state.project, [state.selected], { plan: currentPlan(), register: state.library?.register })), 'Brief');
      return;
    }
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
  $('layout-panel').addEventListener('click', async (e) => {
    const id = e.target.id;
    try {
      if (id === 'layout-reset') setOptions({});
      if (id === 'preset-save') {
        const name = (prompt('Name this layout preset', `${state.template.title} preset`) ?? '').trim();
        if (!name) return;
        await store.putLibrary({ id: 'preset:' + Date.now().toString(36), kind: 'preset', name, template: state.project.template.id, revision: state.project.template.revision, options: presetOf(state.template) });
        renderPresets(); toast(`Preset ${name} saved on this device`);
      }
      if (id === 'preset-apply' || id === 'preset-delete') {
        const preset = (await store.listLibrary('preset')).find((x) => x.id === $('preset-pick').value);
        if (!preset) return;
        if (id === 'preset-delete') { if (confirm(`Delete preset ${preset.name}?`)) { await store.deleteLibrary(preset.id); renderPresets(); } return; }
        const fit = presetFits(preset.options, layoutControls(state.layout));
        if (!fit.fits) toast(`Preset names parts this layout does not have (${fit.unknown.join(', ')}); applying the rest`);
        await setOptions(preset.options);
        toast(`Applied ${preset.name}. Undo reverses it.`);
      }
    } catch (err) { toast(err.message); }
  });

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
    if (e.target.id === 'palette-save') {
      const colors = paletteOf(state.template, state.project);
      if (!colors.length) return toast('This sheet has no swatch values yet');
      const name = (prompt('Name this palette', [state.project.asset?.code, state.project.asset?.title].filter(Boolean).join(' ') || 'Palette') ?? '').trim();
      if (!name) return;
      await store.putLibrary({ id: 'palette:' + Date.now().toString(36), kind: 'palette', name, colors, from: state.project.id });
      renderPalettes(); toast(`Palette ${name} saved: ${colors.length} colours`);
    }
    if (e.target.id === 'palette-apply' || e.target.id === 'palette-delete') {
      const v = $('palette-pick')?.value ?? '';
      if (e.target.id === 'palette-delete') { if (!v.startsWith('plan:') && confirm('Delete this palette from this device?')) { await store.deleteLibrary(v); renderPalettes(); } return; }
      const plan = v.startsWith('plan:') ? state.library.plans.find((p) => p.id === v.slice(5)) : null;
      const pal = plan ? { name: `plan ${plan.id}`, colors: plan.palette.map((c) => ({ name: c.name, hex: c.hex, valueSource: `plan ${plan.id}: ${c.basis}` })) }
        : (await store.listLibrary('palette')).find((x) => x.id === v);
      if (!pal) return;
      const r = applyPalette(state.template, state.project, pal.colors, { from: pal.name });
      if (!r.applied) return toast(r.locked.length ? 'Every swatch is locked' : 'This sheet has no swatches');
      remember(); state.project = r.project; refresh(); scheduleSave();
      toast(`${r.applied} swatches from ${pal.name}${r.locked.length ? `; ${r.locked.length} locked kept` : ''}${r.unused ? `; ${r.unused} colours unused` : ''}. Undo reverses it.`);
    }
    if (e.target.id === 'snapshot-save') {
      const label = $('snapshot-label').value.trim() || `revision ${new Date().toLocaleString()}`;
      await saveNow(); await store.addSnapshot(state.project, label); renderProjectPanel(); toast('Revision saved on this device');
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
  $('export-svg').addEventListener('click', async () => deliver(`${state.project.id}${pageSuffix(state.page)}.svg`, new Blob([await exportSvgString(1)], { type: 'image/svg+xml' })));
  $('export-png').addEventListener('click', async () => {
    const scale = Number($('export-scale').value);
    const pages = $('export-all').checked && state.template.pages ? state.template.pages.map((p) => p.id) : [state.page];
    $('export-png').disabled = true; $('export-png').textContent = 'Rendering…';
    try { for (const pg of pages) deliver(`${state.project.id}${pageSuffix(pg)}@${scale}x.png`, await exportPngBlob(scale, pg)); } catch (err) { toast('PNG export failed: ' + err.message); }
    finally { $('export-png').disabled = false; $('export-png').textContent = 'Export PNG'; }
  });

  $('view-projects').addEventListener('click', async (e) => {
    const t = e.target;
    try {
      if (t.dataset.openPlan) { state.plan = t.dataset.openPlan; state.plansMode = 'saved'; showView('plans'); return; }
      if (t.id === 'home-batch-run') return await packageDrafts([...document.querySelectorAll('[data-batch-draft]:checked')].map((x) => x.dataset.batchDraft));
      if (t.dataset.new) await newSheet(t.dataset.new);
      if (t.dataset.draft) { const d = await store.getDraft(t.dataset.draft); await openProject(d.project, { note: 'Opened local draft' }); }
      if (t.dataset.deleteDraft && confirm(workspace.state.records.get(t.dataset.deleteDraft)?.rev ? 'Delete this draft from this device? Its shared copy stays in the shared workspace.' : 'Delete this local draft? Download a project file first if you need it.')) { await store.deleteDraft(t.dataset.deleteDraft); await workspace.forget(t.dataset.deleteDraft); renderHome(); }
      if (await onShared(t)) return;
      if (t.dataset.repoProject) await openProject(await loadJson(t.dataset.repoProject), { note: 'Opened repository project' });
    } catch (err) { toast(err.message); }
  });
  library.bind();
  for (const id of ['view-library', 'view-plans']) $(id).addEventListener('click', async (e) => {
    const t = e.target.closest('button,a');
    if (!t) return;
    try {
      if (t.id === 'lib-cancel') { state.libPick = null; showView('sheet'); }
      if (t.dataset.art && id === 'view-plans') { showView('library'); await library.openArtwork(t.dataset.art); }
      if (id === 'view-library' && t.dataset.draft) { const d = await store.getDraft(t.dataset.draft); await openProject(d.project, { note: 'Opened local draft' }); }
      if (id === 'view-library' && t.dataset.repoProject) await openProject(await loadJson(t.dataset.repoProject), { note: 'Opened repository project' });
      if (t.dataset.openPlan) { state.plan = t.dataset.openPlan; showView('plans'); }
      if (t.dataset.plan) { state.plan = t.dataset.plan; renderPlans(); }
      if (t.id === 'copy-brief') await copyText($('plan-brief').textContent, 'Brief');
      if (t.dataset.newForPlan) await newSheetForPlan(t.dataset.newForPlan);
      if (t.dataset.guideRequest) await guide.request(t.dataset.guideRequest);
      if (t.dataset.guideView) await guide.viewRequest(t.dataset.guideView);
      if (t.dataset.guideNew) {
        const { guide: g, errors } = parsePanelGuide($('plan-guide-text').value);
        if (!g || errors.length) throw Error(errors.slice(0, 3).join(' '));
        if (g.plan !== t.dataset.guideNew) throw Error(`This guide is for ${g.plan}, not ${t.dataset.guideNew}.`);
        await newSheetForPlan(t.dataset.guideNew, { guide: g, source: 'pasted' });
      }
    } catch (err) { toast(err.message); }
  });
  window.addEventListener('beforeunload', () => { if (state.saveState === 'Unsaved changes') saveNow(); });
}

// A new sheet from a plan, on the layout family that serves the plan's sheet assignment (or its category).
// Tie the open sheet to a register sheet assignment. A register category replaces a blank sheet's family title.
async function assignIdentity(v) {
  const rec = registerAssignment(state.library?.register, v);
  const prod = { ...(state.project.production ?? {}), identity: v ? { assignment: v, subjects: rec?.subjects ?? state.project.production?.identity?.subjects ?? [] } : undefined };
  const known = KNOWN_CATEGORIES.has(state.project.asset?.category);
  await setProject({ ...state.project, production: prod, asset: { ...state.project.asset, ...(rec ? { code: state.project.asset?.code || rec.code, assetIds: rec.subjects, sheetAssignment: v, category: known ? state.project.asset.category : rec.category } : { sheetAssignment: v }) } });
  if (v && !rec) toast(`${v} is not in the Master Asset Register; check design/asset-register.json`);
}

// A blank sheet of the assignment's family, already tied to it (M4d). It carries no plan, so its briefs keep the
// plan gate and readiness reports the missing plan; held assignments get no sheet.
async function newSheetForAssignment(assignmentId) {
  await loadLibrary();
  const a = state.library.register?.assignments.find((x) => x.id === assignmentId);
  if (!a) throw Error(`${assignmentId} is not in the Master Asset Register`);
  const hold = state.library.production.links[assignmentId]?.hold;
  if (hold) throw Error(`${assignmentId} is on hold (${state.library.production.holds.find((h) => h.id === hold)?.title}). Release the hold first.`);
  const waits = stateOf(state.library.production, indexes(state.library.production), assignmentId).blockedBy;
  if (waits.length) throw Error(`${assignmentId} waits for ${waits.join(', ')}; start that sheet first`);
  const key = layoutForAssignment(a)?.key;
  if (!key) throw Error(`No Studio layout family serves ${a.category} yet`);
  await newSheet(key);
  await assignIdentity(assignmentId);
  toast(`Blank ${CATALOG[key].title.toLowerCase()} sheet for ${assignmentId}. Link an approved plan before generating art.`);
}

// A new sheet from a plan. With a panel guide (the plan's own, or one pasted) the sheet arrives prepared:
// layout, captions, notes and every panel's prompt; without one, identity, palette and requirements carry over.
async function newSheetForPlan(planId, { guide: pasted = null, source = 'repository' } = {}) {
  await loadLibrary();
  const p = state.library.plans.find((x) => x.id === planId);
  if (!p) throw Error(`Plan ${planId} is not in this Studio build`);
  const hold = state.library.production.links[p.assignment]?.hold;
  if (hold) throw Error(`${p.assignment} is on hold (${state.library.production.holds.find((h) => h.id === hold)?.title}). Release the hold first.`);
  const { family } = await familyFor(p);
  const g = pasted ?? p.guide?.guide ?? null;
  if (!g) {
    await newSheet(family);
    await setProject(inheritFromPlan(state.project, state.template, p, state.library.register), { history: false });
    toast(`New sheet from ${p.id}: identity, palette and requirements carried over`);
    return;
  }
  const [id, rev] = family.split('@');
  const ref = { id, revision: Number(rev), options: guideLayout(g) };
  const { template, layout } = await resolveTemplate(ref, loadJson);
  const planText = await letteringPlanText(g, p, async (path) => { const res = await fetch(new URL(path, REPO_ROOT), { cache: 'no-store' }); if (!res.ok) throw Error(res.status); return res.text(); });
  const r = validatePanelGuide(g, { template, layout, plan: p, family, artwork: state.library.artwork, planText });
  if (r.errors.length) throw Error(`The panel guide does not fit: ${r.errors.slice(0, 3).join(' ')}${r.errors.length > 3 ? ` (and ${r.errors.length - 3} more)` : ''}`);
  const project = newProject(ref, { id: await freshDraftId(p.id), asset: { code: '', title: '', category: CATALOG[family]?.title ?? '' } });
  await openProject(project, {});
  await setProject(applyPanelGuide(state.project, state.template, g, { plan: p, register: state.library.register, source, path: pasted ? null : p.guide.path }), { history: false });
  showTool('artwork');
  toast(`Prepared from ${p.id} and its panel guide${r.warnings.length ? ` (${r.warnings.length} note${r.warnings.length === 1 ? '' : 's'})` : ''}. The generation order is under Artwork.`);
}

// The layout family a plan's sheet uses, compiled at its defaults.
async function familyFor(p) {
  const a = state.library.register?.assignments.find((x) => x.id === p.assignment);
  const key = (a ? layoutForAssignment(a)?.key : null) ?? CATEGORY_LAYOUTS[p.category];
  if (!key) throw Error(`No Studio layout family serves category ${p.category} yet`);
  const [id, rev] = key.split('@');
  const { template, layout } = await resolveTemplate({ id, revision: Number(rev) }, loadJson);
  return { template, layout, family: key };
}

const assets = createAssetsView({ $, esc, toast, store, STUDIO, REPO_ROOT, loadLibrary, copyText, newSheetForPlan, newSheetForAssignment,
  deliver: (name, blob) => deliver(name, blob, 'assets-ready'),
  currentView: () => state.view,
  layoutFor: (assignment) => { const l = layoutForAssignment(assignment); return l ? { key: l.key, title: CATALOG[l.key]?.title ?? l.key, reason: l.reason } : null; },
  newSheet: async (key) => { await newSheet(key); },
  openDraft: async (id) => { const d = await store.getDraft(id); await openProject(d.project, { note: 'Opened local draft' }); },
  openRepoProject: async (path) => openProject(await loadJson(path), { note: 'Opened repository project' }),
  openPlan: (id) => { state.plan = id; state.plansMode = 'saved'; showView('plans'); },
  openArtwork: (path) => { showView('library'); loadLibrary().then(() => library.openArtwork(path)); },
});

// Plans has two modes: the saved plans (read-only, as before) and Batch planning (the planner workspace).
const planner = createPlannerView({ $, esc, toast, copyText, textViewer, STUDIO, loadJson,
  deliver: (name, blob) => deliver(name, blob, 'plans-ready'),
  newSheetForPlan: async (id) => { await loadLibrary(); await newSheetForPlan(id); },
});
function setPlansMode(mode) {
  state.plansMode = mode;
  const batch = mode === 'batch';
  for (const b of document.querySelectorAll('[data-plans-mode]')) { b.classList.toggle('sel', b.dataset.plansMode === mode); b.setAttribute('aria-pressed', String(b.dataset.plansMode === mode)); }
  $('plan-list').hidden = batch; $('planner-root').hidden = !batch;
  $('view-plans').classList.toggle('batch', batch);
  if (batch) $('plan-detail').classList.remove('open');
  return batch ? planner.show() : loadLibrary().then(renderPlans);
}
document.querySelector('.plans-mode').addEventListener('click', (e) => { const b = e.target.closest('[data-plans-mode]'); if (b) setPlansMode(b.dataset.plansMode).catch((err) => toast(err.message)); });

const batchUI = createBatchUI({ $, esc });
const guide = createGuideUI({ $, esc, toast, copyText, textViewer, batchUI, REPO_ROOT, loadLibrary, prepareImport, currentPlan, familyFor,
  state: () => state,
  rerender: () => { if (state.project) { renderEditPicker(); renderEditor(); } },
  setProject: (p) => setProject(p),
  placeAll: (list, note) => {
    remember();
    for (const x of list) state.project = updateSlot(state.project, x.slot, slotPatch(x.source, x.rect), `${note}: ${x.note}`);
    refresh(); scheduleSave();
  },
});
const library = createLibraryView({ $, esc, toast, store, STUDIO, REPO_ROOT,
  library: () => state.library, state: () => state, imageTarget, useArtwork, fillFromCrops,
  openAsset: async (id) => { showView('assets'); await assets.show(); assets.openAsset(id); },
  openAssignment: async (id) => { showView('assets'); await assets.show(); assets.openAssignment(id); },
});

// Generated or imported artwork into the selected picture panel (M5). An approved panel is never replaced;
// the placed picture becomes a project source with its full generation record and starts as a draft.
async function placeGenerated(g) {
  const slotId = imageTarget();
  if (!slotId) return toast('Select the picture panel to place it in');
  const p = panels(state.template, state.project).find((x) => x.id === slotId);
  if (p?.status === 'approved') return toast(`${p.label} has approved art; it is not replaced. Choose another panel, or change its review first.`);
  const r = g.record;
  const id = 'gen-' + r.sha256.slice(0, 10);
  if (!state.project.sources[id]) {
    const blob = await (await fetch(g.data)).blob();
    const mime = r.mime ?? /^data:([^;,]+)/.exec(g.data)?.[1] ?? 'image/png';
    state.project = addSource(state.project, id, { name: r.importedFile ?? `${r.providerLabel} ${r.generatedAt.slice(0, 10)}`, ...(g.name ? { displayName: g.name } : {}),
      mime, sha256: r.sha256, width: r.width, height: r.height, data: g.data,
      status: `generated with ${r.providerLabel}${r.model ? ' (' + r.model + ')' : ''}, unreviewed; not approved artwork`, importedAt: new Date().toISOString(), generation: r });
    const view = URL.createObjectURL(blob);
    sourceCache.set(r.sha256, { href: g.data, view, blob, status: 'verified' });
    state.sources[id] = { href: view, width: r.width, height: r.height, blob };
    state.sourceStatus[id] = 'verified';
  }
  state.selected = slotId;
  commit(slotPatch(id, { x: 0, y: 0, w: r.width, h: r.height }), `${r.provider} artwork ${r.sha256.slice(0, 8)}`);
  toast(`"${displayName(g, { panels: [p].filter(Boolean), code: state.project.asset?.code })}" placed in ${p?.label ?? slotId} as a draft. Set its crop, then review it.`);
}

// A source's display name (G5): registered art by its register title, generated and imported art by the name on
// this device's collection, else by its own name, panel or filename.
function sourceLabel(id) {
  const s = state.project?.sources[id];
  if (!s) return id;
  if (s.path) { const a = state.library?.artwork.find((x) => x.path === s.path); if (a) return [a.code, a.title].filter(Boolean).join(' — '); }
  const pageLabels = Object.fromEntries((state.template.pages ?? []).map((p, i) => [p.id, `Page ${i + 1}`]));
  const ps = placementsOf(s.sha256, { sources: state.project.sources, slots: state.project.slots, panelList: panels(state.template, state.project), pageLabels });
  const code = state.project.asset?.code ?? '';
  const g = generate.ui.generated.find((x) => x.record?.sha256 && x.record.sha256 === s.sha256);
  return g ? displayName(g, { panels: ps, code }) : sourceName(s, { panels: ps, code });
}
// Renaming is metadata: every source of this sheet with these bytes takes the name; nothing else changes and
// it is not an undo step (the bytes, crops and reviews are untouched).
async function nameSources(sha256, name) {
  const ids = Object.entries(state.project.sources).filter(([, s]) => s.sha256 === sha256).map(([id]) => id);
  if (!ids.length) { renderLists(); return; }
  const sources = { ...state.project.sources };
  for (const id of ids) sources[id] = { ...sources[id], displayName: name };
  await setProject({ ...state.project, sources }, { history: false });
}
const help = createHelp({ STUDIO, toast, state, store, showView, showTool,
  openDraft: async (id) => { const d = await store.getDraft(id); if (!d) throw Error('That draft is no longer on this device'); await openProject(d.project, { note: 'Opened local draft' }); } });
const generate = createGenerateView({ state, $, esc, toast, STUDIO, REPO_ROOT, loadLibrary, panelPng, toDataUrl, imageSize, sha256Hex, makeZip, copyText, runExport, placeGenerated, nameSources,
  reloadSource: async (id) => { const s = state.project.sources[id]; if (s) { sourceCache.delete(s.sha256); await resolveSource(id, s); } },
  deliver: (name, blob) => deliver(name, blob, 'gen-ready') });

function select(id, { fromCanvas = false } = {}) {
  state.selected = id;
  const kind = id && slotById(id)?.kind;
  // While generating, picking a picture panel chooses the generation target instead of opening its editor.
  const tool = kind === 'image' ? (state.tool === 'generate' ? 'generate' : 'artwork') : kind ? 'text' : state.tool;
  // On a phone, tapping a picture on the canvas keeps the canvas clear for dragging; anything else opens its editor.
  const open = !narrow() || !(fromCanvas && kind === 'image') || (state.toolOpen && state.tool === tool);
  render(); renderLists();
  showTool(tool, { open });
  if (!open) closeTool();
}
function setPage(page) { state.page = page; state.selected = null; render(); renderPages(); renderLists(); renderEditor(); renderLayoutPanel(); renderPageState(); if (state.tool === 'artwork' || state.tool === 'text') renderEditPicker(); }

bind();
showTool('artwork', { open: false });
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
  workspace.probe().then((on) => on === true && workspace.pull()).catch(() => {});
})();
state.api = { assets, library, batchUI, generate, help, placeGenerated, fillFromFiles, fillFromCrops, packageDrafts, newSheetForPlan, newSheetForAssignment, assignIdentity, loadLibrary, exportSvgString, exportPngBlob, exportPdfBlob, buildPackage, readiness, renderHandoff, exportPanelsZip, exportSpecJson, openProject, newSheet, setOptions, setPage, select, useArtwork, showView, render,
  showTool, closeTool, undo, redo, fitStage, zoomBy, openCrop, backupAll, restoreBackup, commit: (patch, note, id) => commit(patch, note, id),
  fillPlaceholders: async () => setProject(await fillPlaceholders(state.project, state.template), { resolve: true }),
  clearPlaceholders: () => setProject(clearPlaceholders(state.project)), store, workspace };
