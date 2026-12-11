// The Generate tool (M5, D-036): one panel beside Handoff. The generation package (context, references,
// prompt) works with any image tool and never needs Sunburst; Sunburst is an optional paid provider shown
// only when the hosted Studio reports it configured and turned on. Generated or imported artwork is kept on
// this device with its full record and enters the ordinary panel review unreviewed.
import { assemblePackage, referenceCandidates, defaultSelection, replaceReferenceLines, artworkRecord, promptMarkdown, PROVIDERS } from './generation.js';
import { displayName, suggestName, uniqueName, niceLabel, placementsOf, whereText, fileNameFor, extensionOf, cleanName, shortId } from './artwork-names.js';
import { QUALITY, COMPLEXITY, DEFAULTS, MODEL, estimate, sizeOptions, defaultSize, experimental, remaining, money, moneyLeft } from './sunburst-cost.js';
import { panels, identityOf } from './production.js';
import { helpTip } from './help.js';
import * as store from './store.js';

const API = 'api/sunburst/';
const PENDING = 'wsh-sunburst-pending';
const STATUS_WORDS = { pending: 'running', charged: 'charged', released: 'not charged', unconfirmed: 'unconfirmed: counted at the estimate' };

export function createGenerateView(ctx) {
  const { state, $, esc, toast, STUDIO, REPO_ROOT } = ctx;
  const ui = { projectId: null, mode: 'generate', target: 'sheet', refs: [], disabled: [], promptOverride: null, promptReferences: null, instruction: '', editBase: '',
    quality: DEFAULTS.quality, complexity: DEFAULTS.complexity, size: null, status: null, statusError: null, busy: false, phase: '', started: 0,
    last: null, error: null, generated: [], generatedLoaded: false, pkg: null, context: null, plans: new Map(), repository: undefined, confirm: null,
    // G5: references by stable identity (the image checksum), in the order they are sent.
    order: null, customized: false, planId: null, added: [], known: new Map(), missing: [], candidates: [],
    scope: 'sheet', search: '', closed: new Set(['refg-related']),
    genScope: 'sheet', genSearch: '', renaming: null, importPanel: null, importName: '', importNameTouched: false };
  // What each sheet keeps while the founder works on another one.
  const PER_PROJECT = ['mode', 'target', 'disabled', 'promptOverride', 'promptReferences', 'instruction', 'editBase', 'size', 'sizeTouched', 'last', 'error',
    'order', 'customized', 'planId', 'added', 'known', 'scope', 'search', 'closed', 'genScope', 'genSearch', 'importPanel', 'importName', 'importNameTouched'];
  const saved = new Map();
  const fresh = () => ({ mode: 'generate', target: 'sheet', disabled: [], promptOverride: null, promptReferences: null, instruction: '', editBase: '', size: null, sizeTouched: false,
    last: null, error: null, order: null, customized: false, planId: null, added: [], known: new Map(), scope: 'sheet', search: '', closed: new Set(['refg-related']),
    genScope: 'sheet', genSearch: '', importPanel: null, importName: '', importNameTouched: false });
  function switchProject() {
    if (ui.projectId) saved.set(ui.projectId, Object.fromEntries(PER_PROJECT.map((k) => [k, ui[k]])));
    Object.assign(ui, fresh(), saved.get(state.project.id) ?? {}, { projectId: state.project.id, renaming: null });
  }
  const el = () => $('generate');
  const api = (path, init = {}) => fetch(new URL(API + path, STUDIO), { cache: 'no-store', ...init,
    headers: { ...(init.method === 'POST' ? { 'X-Studio-Request': '1' } : {}), ...(init.headers ?? {}) } });

  // ---------- inputs ----------

  async function context() {
    if (!ui.context) ui.context = await (await fetch(new URL('concept-art/engine/generation-context.json', REPO_ROOT), { cache: 'no-store' })).json();
    return ui.context;
  }
  async function repository() {
    if (ui.repository === undefined) {
      try { const r = await fetch(new URL('build.json', STUDIO), { cache: 'no-store' }); ui.repository = r.ok ? (await r.json()).commit ?? null : null; }
      catch { ui.repository = null; }
    }
    return ui.repository ?? 'local working copy (no build record)';
  }
  async function planText(path) {
    if (!path) return '';
    if (!ui.plans.has(path)) {
      try { const r = await fetch(new URL(path, REPO_ROOT), { cache: 'no-store' }); ui.plans.set(path, r.ok ? await r.text() : ''); } catch { ui.plans.set(path, ''); }
    }
    return ui.plans.get(path);
  }
  const currentPlan = () => state.library?.plans.find((x) => x.id === state.project.production?.plan?.id) ?? null;
  const code = () => state.project.asset?.code || identityOf(state.project, state.library?.register).code || '';
  const selectedPanel = () => {
    const s = state.selected && state.template.slots.find((x) => x.id === state.selected);
    return s?.kind === 'image' ? panels(state.template, state.project).find((p) => p.id === s.id) ?? null : null;
  };
  function target() {
    const p = selectedPanel();
    if (ui.target === 'panel' && p) return { kind: 'panels', ids: [p.id] };
    if (ui.target === 'section' && p) return { kind: 'panels', ids: panels(state.template, state.project).filter((x) => x.section === p.section && x.page === p.page && x.status !== 'hidden').map((x) => x.id) };
    return { kind: 'sheet' };
  }

  async function loadGenerated() {
    ui.generated = (await store.listLibrary('generation').catch(() => [])).reverse();
    ui.generatedLoaded = true;
    return ui.generated;
  }
  const pageLabels = () => Object.fromEntries((state.template.pages ?? []).map((p, i) => [p.id, `Page ${i + 1}`]));
  const panelList = () => panels(state.template, state.project);
  const placed = (sha) => placementsOf(sha, { sources: state.project.sources, slots: state.project.slots, panelList: panelList(), pageLabels: pageLabels() });
  const nameOf = (g) => displayName(g, { panels: placed(g.record?.sha256), code: code() });

  // Rebuild the candidate references from the sheet as it is now, keeping the founder's choices and their order.
  // A chosen reference that has gone stays in the order as missing, so nothing is sent without it by accident.
  function sync(lib) {
    const cands = referenceCandidates({ project: state.project, template: state.template, register: lib.register, artwork: lib.artwork, plan: currentPlan(),
      generated: ui.generated, added: ui.added, pageLabels: pageLabels() });
    const linked = state.project.production?.plan?.id ?? null;
    if (!ui.order) { ui.order = defaultSelection(cands); ui.planId = linked; }
    else if (ui.planId !== linked) {
      // A newly linked plan brings its own named references, unless the founder has already made choices.
      if (!ui.customized) ui.order = defaultSelection(cands);
      ui.planId = linked;
    }
    const byKey = new Map(cands.map((c) => [c.key, c]));
    for (const c of cands) ui.known.set(c.key, { name: c.name, where: c.placements.map((p) => p.label).join(', ') });
    ui.missing = ui.order.map((k, i) => ({ key: k, number: i + (ui.mode === 'edit' ? 2 : 1), name: ui.known.get(k)?.name ?? 'an earlier reference' })).filter((m) => !byKey.has(m.key));
    for (const c of cands) c.selected = ui.order.includes(c.key);
    ui.candidates = cands;
    ui.refs = cands;
    return cands;
  }
  const chosen = () => { const byKey = new Map(ui.candidates.map((c) => [c.key, c])); return ui.order.map((k) => byKey.get(k)).filter(Boolean); };
  const numberOf = (key) => { const i = chosen().findIndex((c) => c.key === key); return i < 0 ? null : i + (ui.mode === 'edit' ? 2 : 1); };

  async function assemble() {
    const lib = await ctx.loadLibrary();
    if (ui.projectId !== state.project.id) switchProject();
    if (!ui.generatedLoaded) await loadGenerated();
    sync(lib);
    const plan = currentPlan();
    ui.pkg = assemblePackage({ template: state.template, project: state.project, register: lib.register, plan,
      planMarkdown: await planText(state.project.production?.plan?.markdown), context: await context(), target: target(), mode: ui.mode,
      references: chosen(), instruction: ui.instruction, disabled: ui.disabled, promptOverride: ui.promptOverride, promptReferences: ui.promptReferences,
      missingReferences: ui.missing, repository: await repository(), holds: lib.production?.holds ?? [] });
    if (!ui.size || !ui.sizeTouched) ui.size = defaultSize(ui.pkg.target.aspect);
    return ui.pkg;
  }
  // The things that make an assembled package unsafe to hand to any tool, by hand or paid.
  const UNSAFE = new Set(['reference-missing', 'prompt-references', 'plan-mismatch']);
  const unsafe = () => ui.pkg?.blockers.find((b) => UNSAFE.has(b.id)) ?? null;

  // ---------- images ----------

  // The exact bytes of a chosen reference, checked against its checksum: a different picture is never sent in its place.
  async function blobOfRef(r) {
    let blob = null;
    if (r.path) blob = await (await fetch(new URL(r.path, REPO_ROOT), { cache: 'no-store' })).blob().catch(() => null);
    if (!blob && r.sourceId) blob = state.sources[r.sourceId]?.blob ?? null;
    if (!blob && r.generatedId) { const g = ui.generated.find((x) => x.id === r.generatedId); if (g) blob = await (await fetch(g.data)).blob(); }
    if (!blob) throw Error(`Reference "${r.name ?? r.title}" is not available on this device; nothing was made`);
    if (r.sha256 && await ctx.sha256Hex(new Uint8Array(await blob.arrayBuffer())) !== r.sha256) throw Error(`Reference "${r.name ?? r.title}" does not match its checksum; nothing was made`);
    return blob;
  }
  async function shrink(blob, maxEdge, type, quality = 0.9) {
    const url = URL.createObjectURL(blob);
    try {
      const img = new Image(); img.src = url; await img.decode();
      const k = Math.min(1, maxEdge / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      return await new Promise((ok, fail) => c.toBlob((b) => (b ? ok(b) : fail(Error('Image encoding failed'))), type, quality));
    } finally { URL.revokeObjectURL(url); }
  }
  // Pictures that can be edited, each once, named and placed: the selected panel's crop, then this sheet's and
  // this asset's generated, imported and sheet artwork.
  function editBases() {
    const out = [];
    const p = selectedPanel();
    if (p?.source) out.push({ key: 'panel', label: `Selected panel as cropped: ${p.label}` });
    for (const c of ui.candidates) {
      if (c.scope === 'all' || (!c.generatedId && !c.sourceId) || c.kind === 'plan') continue;
      const where = c.placements.length ? c.placements.map((x) => `${x.label}${x.pageLabel ? ' (' + x.pageLabel + ')' : ''}`).join(', ') : 'not placed';
      out.push({ key: c.generatedId ? 'gen:' + c.generatedId : 'src:' + c.sourceId, label: `${c.name} · ${where} · ${c.review}` });
    }
    return out;
  }
  async function editBaseBlob() {
    const k = ui.editBase || editBases()[0]?.key;
    if (!k) throw Error('Choose the artwork to edit');
    if (k === 'panel') return ctx.panelPng(selectedPanel());
    if (k.startsWith('gen:')) { const g = ui.generated.find((x) => x.id === k.slice(4)); if (!g) throw Error('That artwork is no longer on this device'); return (await fetch(g.data)).blob(); }
    if (k.startsWith('src:')) { const b = state.sources[k.slice(4)]?.blob; if (!b) throw Error('That sheet artwork is not loaded'); return b; }
    throw Error('Choose the artwork to edit');
  }
  async function thumbOf(blob) { return ctx.toDataUrl(await shrink(blob, 360, 'image/jpeg', 0.8)); }

  // Keep a generated or imported image with its record on this device. Returns the stored item. A display name,
  // when given, sits beside the record: it is metadata and never changes the record or the bytes.
  async function keep(blob, record, name = '') {
    const id = 'gen-' + record.sha256.slice(0, 16);
    const prior = ui.generated.find((g) => g.id === id);
    const item = { id, kind: 'generation', projectId: prior?.projectId ?? state.project.id, record: prior?.record ?? record,
      data: prior?.data ?? await ctx.toDataUrl(blob), thumb: prior?.thumb ?? await thumbOf(blob), createdAt: prior?.createdAt ?? record.generatedAt,
      ...(cleanName(name) || prior?.name ? { name: cleanName(name) || prior.name } : {}) };
    await store.putLibrary(item);
    await loadGenerated();
    return item;
  }

  // ---------- thumbnails and preview ----------

  // Small previews, made once and kept as object URLs: Studio thumbnails for registered art, the stored thumbnail
  // for generated and imported art, and one made from the bytes for a sheet source that has neither.
  const thumbs = new Map(); // key -> { url, state: 'ready' | 'failed', why }
  function dataUrlBlob(dataUrl) {
    const [head, body] = dataUrl.split(',');
    const mime = /^data:([^;,]+)/.exec(head)?.[1] ?? 'image/jpeg';
    const bin = /;base64/.test(head) ? atob(body) : decodeURIComponent(body);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new Blob([bytes], { type: mime });
  }
  function thumbUrl(c) {
    const hit = thumbs.get(c.key);
    if (hit) return hit.state === 'ready' ? hit.url : null;
    if (c.thumb && c.thumbKind === 'studio') return new URL(c.thumb, STUDIO).href;
    if (c.thumb?.startsWith('data:')) {
      try { const url = URL.createObjectURL(dataUrlBlob(c.thumb)); thumbs.set(c.key, { url, state: 'ready' }); return url; }
      catch { thumbs.set(c.key, { state: 'failed', why: 'its stored preview could not be read' }); return null; }
    }
    return null;
  }
  async function makeThumb(c) {
    try {
      let blob = c.sourceId ? state.sources[c.sourceId]?.blob : null;
      if (!blob && c.generatedId) { const g = ui.generated.find((x) => x.id === c.generatedId); if (g) blob = await (await fetch(g.data)).blob(); }
      if (!blob && c.path) blob = await (await fetch(new URL(c.path, REPO_ROOT))).blob();
      if (!blob) throw Error('its image is not loaded on this device');
      thumbs.set(c.key, { url: URL.createObjectURL(await shrink(blob, 240, 'image/jpeg', 0.8)), state: 'ready' });
    } catch (e) { thumbs.set(c.key, { state: 'failed', why: e.message.replace(/^[A-Z]/, (x) => x.toLowerCase()) }); }
  }
  // Fill in previews still being made, one at a time so a phone is never asked to decode dozens at once.
  let filling = false;
  async function fillThumbs() {
    if (filling) return;
    filling = true;
    try {
      for (;;) {
        const ph = el()?.querySelector('[data-thumb-pending]');
        if (!ph) break;
        const key = ph.dataset.thumbPending;
        const c = ui.candidates.find((x) => x.key === key);
        if (!c) { ph.removeAttribute('data-thumb-pending'); continue; }
        if (!thumbs.has(key)) await makeThumb(c);
        for (const n of el().querySelectorAll(`[data-thumb-pending="${CSS.escape(key)}"]`)) n.outerHTML = thumbHtml(c);
      }
    } finally { filling = false; }
  }
  function thumbHtml(c) {
    const url = thumbUrl(c);
    if (url) return `<img class="thumb-img" src="${esc(url)}" alt="" loading="lazy" decoding="async" data-thumb-key="${esc(c.key)}">`;
    const hit = thumbs.get(c.key);
    if (hit?.state === 'failed') return `<span class="thumb-na" data-thumb-key="${esc(c.key)}">Preview unavailable</span>`;
    return `<span class="thumb-ph" data-thumb-pending="${esc(c.key)}" aria-hidden="true"></span>`;
  }
  function failThumb(img) {
    const key = img.dataset.thumbKey;
    thumbs.set(key, { state: 'failed', why: 'the preview file could not be loaded' });
    img.outerHTML = `<span class="thumb-na" data-thumb-key="${esc(key)}">Preview unavailable</span>`;
    const card = el()?.querySelector(`[data-card="${CSS.escape(key)}"] .ref-why`);
    if (card) { card.hidden = false; card.innerHTML = retryHtml({ key }, 'the preview file could not be loaded'); }
  }
  const retryHtml = (c, why) => `<span class="warn">Preview unavailable: ${esc(why)}.</span> <button class="ghost small" data-thumb-retry="${esc(c.key)}">Try the preview again</button>`;
  async function retryThumb(key) {
    const old = thumbs.get(key);
    if (old?.url) URL.revokeObjectURL(old.url);
    thumbs.delete(key);
    const c = ui.candidates.find((x) => x.key === key);
    if (c?.sourceId && !state.sources[c.sourceId]?.blob) await ctx.reloadSource?.(c.sourceId).catch(() => {});
    if (c && !c.thumb) await makeThumb(c);
    return render();
  }

  // A larger look at one picture. Opening it never changes which references are chosen.
  let previewUrl = null, previewFrom = null;
  async function openPreview(key, from) {
    const c = ui.candidates.find((x) => x.key === key);
    if (!c) return;
    previewFrom = from ?? null;
    const box = previewBox();
    box.hidden = false;
    box.innerHTML = `<div class="bd-card ap-card" role="document"><header><b>${esc(c.name)}</b><span class="muted">${esc(metaLine(c))}</span></header>
      <div class="ap-body"><div class="ap-img"><span class="muted">Loading…</span></div>${detailsHtml(c, true)}</div>
      <footer><button id="ap-close" class="primary">Close</button></footer></div>`;
    $('ap-close').focus();
    try {
      let src = null;
      if (c.generatedId) src = ui.generated.find((g) => g.id === c.generatedId)?.data ?? null;
      if (!src && c.sourceId && state.sources[c.sourceId]?.blob) src = previewUrl = URL.createObjectURL(state.sources[c.sourceId].blob);
      if (!src && c.path) src = new URL(c.path, REPO_ROOT).href;
      if (!src) throw Error('its image is not loaded on this device');
      const img = new Image(); img.alt = c.name; img.src = src; await img.decode();
      box.querySelector('.ap-img').replaceChildren(img);
    } catch (e) { box.querySelector('.ap-img').innerHTML = `<p class="warn">Preview unavailable: ${esc(e.message)}. Its name and record are above; reopen the sheet or restore a backup to bring the image back.</p>`; }
  }
  function closePreview() {
    const box = $('art-preview');
    if (!box || box.hidden) return;
    box.hidden = true; box.innerHTML = '';
    if (previewUrl) { URL.revokeObjectURL(previewUrl); previewUrl = null; }
    previewFrom?.focus?.();
  }
  function previewBox() {
    let box = $('art-preview');
    if (!box) {
      box = document.createElement('div');
      box.id = 'art-preview'; box.hidden = true;
      box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Artwork preview');
      document.body.appendChild(box);
      box.addEventListener('click', (e) => { if (e.target === box || e.target.closest('#ap-close')) closePreview(); });
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !box.hidden) { e.stopPropagation(); closePreview(); } }, true);
    }
    return box;
  }

  // ---------- Sunburst ----------

  async function refreshStatus() {
    try {
      const r = await api('status');
      if (!r.ok) throw Error(r.status === 404 ? 'not-hosted' : `status ${r.status}`);
      ui.status = await r.json(); ui.statusError = null;
    } catch (e) { ui.status = null; ui.statusError = e.message === 'not-hosted' || e instanceof TypeError ? 'not-hosted' : e.message; }
    return ui.status;
  }
  const imagesFor = () => chosen().length + (ui.mode === 'edit' ? 1 : 0);
  const currentEstimate = () => estimate({ quality: ui.quality, size: ui.size, promptChars: ui.pkg?.prompt.length ?? 0, images: imagesFor() }, ui.status?.calibration ?? {});
  const pending = () => { try { return JSON.parse(localStorage.getItem(PENDING) ?? 'null'); } catch { return null; } };

  function askConfirm() {
    if (ui.busy) return toast('A Sunburst request is already running');
    if (ui.pkg.blockers.length) return toast(ui.pkg.blockers[0].text);
    const est = currentEstimate();
    const left = remaining(ui.status.budgetUsd, ui.status.spentUsd, ui.status.reservedUsd, est.usd);
    if (est.usd > left.usd) return toast(`This needs up to ${money(est.usd)}; the Studio budget has ${moneyLeft(left.usd)} left`);
    ui.confirm = { est, key: crypto.randomUUID(), at: Date.now() };
    const t = ui.pkg.target;
    $('sb-dialog').hidden = false;
    $('sb-dialog').innerHTML = `<div class="bd-card" role="document">
      <header><b>${ui.mode === 'edit' ? 'Edit with Sunburst' : 'Generate with Sunburst'}</b><span class="muted">${esc([ui.pkg.asset.code, ui.pkg.asset.title].filter(Boolean).join(' — '))}</span></header>
      <div class="sb-body">
        <p>${ui.mode === 'edit' ? 'Edits one picture' : t.kind === 'sheet' ? 'Makes one full concept sheet' : `Makes artwork for ${t.ids.length} panel${t.ids.length === 1 ? '' : 's'}`} at ${esc(ui.size.replace('x', ' × '))}, quality ${esc(QUALITY.find((q) => q.value === ui.quality).label)}, complexity ${esc(COMPLEXITY.find((c) => c.value === ui.complexity).label)}, with ${imagesFor()} image${imagesFor() === 1 ? '' : 's'} sent.</p>
        <p class="sb-cost"><b>Up to ${money(est.usd)}</b> <span class="muted">prompt ${money(est.parts.text)} · images in ${money(est.parts.references)} · picture out ${money(est.parts.output)} · ${est.basis === 'measured' ? 'from measured use' : 'estimated before any measured use'}</span></p>
        <p>Studio budget after this: at least ${moneyLeft(left.usd - est.usd)} left of ${money(ui.status.budgetUsd)}.</p>
        <p class="muted">This spends real money from the OpenAI account. The Studio budget is the Studio's own limit, not an OpenAI account limit. One request, sent once; the Studio never retries on its own. The result arrives unreviewed.</p>
      </div>
      <footer><button id="sb-cancel">Cancel</button><button id="sb-go" class="primary">Spend up to ${money(est.usd)}</button></footer></div>`;
    $('sb-go').focus();
  }

  async function submit() {
    const c = ui.confirm;
    $('sb-dialog').hidden = true;
    if (!c || ui.busy) return;
    ui.confirm = null; ui.busy = true; ui.error = null; ui.last = null; ui.phase = 'Preparing images'; ui.started = Date.now();
    render();
    const pkg = ui.pkg;
    const settings = { quality: ui.quality, complexity: ui.complexity, size: ui.size, output_format: 'png', n: 1 };
    try {
      const files = [];
      if (ui.mode === 'edit') files.push(new File([await shrink(await editBaseBlob(), 2048, 'image/png')], 'artwork.png', { type: 'image/png' }));
      let i = 0;
      for (const r of pkgRefs(pkg)) files.push(new File([await shrink(await blobOfRef(r), 1536, 'image/jpeg')], `reference-${++i}.jpg`, { type: 'image/jpeg' }));
      const meta = { asset: pkg.asset.code, assignment: pkg.asset.assignment ?? '', plan: pkg.plan?.id ?? '', planApproved: !!pkg.plan?.approved, target: pkg.target.kind === 'sheet' ? 'sheet' : pkg.target.ids.join(','), project: pkg.asset.project };
      const body = new FormData();
      body.append('request', JSON.stringify({ key: c.key, mode: ui.mode, prompt: pkg.prompt, ...settings, confirmedUsd: c.est.usd, meta }));
      for (const f of files) body.append('image', f, f.name);
      localStorage.setItem(PENDING, JSON.stringify({ key: c.key, projectId: state.project.id, pkg, settings, estimateUsd: c.est.usd, at: new Date().toISOString() }));
      ui.phase = 'Waiting for Sunburst'; render();
      let res;
      try { res = await api('submit', { method: 'POST', body }); }
      catch { ui.error = 'The connection dropped before an answer came back. Nothing is resent. If Sunburst finished, its picture is kept on the server: use Check for a result.'; return; }
      if (res.ok) {
        await receive(await res.text(), JSON.parse(res.headers.get('X-Sunburst-Ledger') ?? '{}'), { key: c.key, pkg, settings, estimateUsd: c.est.usd });
      } else {
        const e = await res.json().catch(() => ({ plain: `The Studio server answered ${res.status}.` }));
        ui.error = e.plain ?? e.error;
        if (e.error === 'estimate-changed') ui.error += ` New estimate: up to ${money(e.estimateUsd)}.`;
        if (e.error !== 'unconfirmed') localStorage.removeItem(PENDING);
      }
    } catch (err) { ui.error = err.message; localStorage.removeItem(PENDING); }
    finally { ui.busy = false; ui.phase = ''; await refreshStatus(); render(); }
  }

  // A finished response: keep the image with its record, then let the server forget its copy.
  async function receive(text, ledger, p) {
    const out = JSON.parse(text);
    const b64 = out.data?.[0]?.b64_json;
    if (!b64) throw Error('The answer had no picture');
    const bytes = Uint8Array.from(atob(b64), (ch) => ch.charCodeAt(0));
    const blob = new Blob([bytes], { type: 'image/png' });
    const { width, height } = await ctx.imageSize(blob);
    const record = artworkRecord(p.pkg, { provider: 'sunburst', model: out.model ?? MODEL, settings: p.settings, sha256: await ctx.sha256Hex(bytes), width, height,
      cost: { estimateUsd: ledger.estimateUsd ?? p.estimateUsd, actualUsd: ledger.actualUsd ?? null, basis: ledger.actualUsd != null ? 'measured from the usage OpenAI returned' : 'estimate (no usage returned)' },
      requestId: ledger.requestId ?? null, ledgerKey: p.key });
    record.usage = out.usage ?? null;
    const item = await keep(blob, record);
    localStorage.removeItem(PENDING);
    await api(`result/${p.key}/ack`, { method: 'POST' }).catch(() => {});
    ui.last = item.id;
    toast('Sunburst artwork kept on this device, unreviewed');
    return item;
  }

  async function recover() {
    const p = pending();
    if (!p) return;
    const r = await api(`result/${p.key}`).catch(() => null);
    if (r?.ok) {
      const entry = ui.status?.entries?.find((e) => e.key === p.key);
      await receive(await r.text(), { estimateUsd: entry?.estimateUsd, actualUsd: entry?.actualUsd, requestId: entry?.requestId }, p);
      ui.error = null;
    } else {
      const entry = ui.status?.entries?.find((e) => e.key === p.key);
      if (!entry || entry.status === 'released') { localStorage.removeItem(PENDING); ui.error = 'No result was kept for that request, and it was not charged.'; }
      else if (entry.status === 'pending') ui.error = 'That request is still running on the server. Check again in a minute.';
      else { localStorage.removeItem(PENDING); ui.error = 'No picture was kept for that request. Its estimate stays counted until you reconcile it with the OpenAI usage page.'; }
    }
    await refreshStatus(); render();
  }

  // ---------- packages ----------

  // The chosen references exactly as numbered in the package. Refuses if the package and the list disagree.
  function pkgRefs(pkg) {
    const list = chosen();
    if (list.length !== pkg.references.length || list.some((r, i) => r.key !== pkg.references[i].key)) throw Error('The chosen references changed while the package was being made; nothing was made. Try again.');
    return list;
  }
  function refuseUnsafe() {
    const b = unsafe();
    if (b) { toast(b.text); throw Error(b.text); }
  }

  async function packageZip(withPackage = true) {
    const pkg = await assemble();
    refuseUnsafe();
    const files = [];
    const refs = pkgRefs(pkg);
    let n = ui.mode === 'edit' ? 1 : 0;
    if (ui.mode === 'edit') files.push({ name: 'references/01-artwork-to-edit.png', data: await editBaseBlob() });
    for (const r of refs) {
      const b = await blobOfRef(r);
      files.push({ name: `references/${fileNameFor(r.name, extensionOf(b.type)).replace(/^/, String(++n).padStart(2, '0') + '-')}`, data: b });
    }
    const root = `${(pkg.asset.code || pkg.asset.project).replace(/[^A-Za-z0-9-]/g, '_')}-generation-${pkg.createdAt.slice(0, 10)}`;
    if (withPackage) {
      files.push({ name: 'README.md', data: promptMarkdown(pkg) }, { name: 'prompt.txt', data: pkg.prompt + '\n' }, { name: 'package.json', data: JSON.stringify(pkg, null, 2) + '\n' });
      const md = await planText(pkg.plan?.markdown);
      if (md) files.push({ name: `plan/${pkg.plan.markdown.split('/').pop()}`, data: md });
    }
    const zip = await ctx.makeZip(files.map((f) => ({ name: `${root}/${f.name}`, data: f.data })), { date: new Date() });
    ctx.deliver(`${root}${withPackage ? '' : '-references'}.zip`, zip);
  }

  // Panels on this sheet, for the import's "For panel" choice.
  const importPanelId = () => (ui.importPanel ?? selectedPanel()?.id ?? '');
  const importSuggestion = () => { const p = panelList().find((x) => x.id === importPanelId()); return p ? suggestName(code(), p.label) : ''; };

  // Import pictures made elsewhere. One file takes the name shown (the suggestion for its panel, or the founder's
  // own); several files keep their own filenames. The original filename is always kept in the record.
  async function importFile(fileOrFiles, provider, model, { name = null, panelId = undefined } = {}) {
    const files = [...(fileOrFiles?.length !== undefined && !(fileOrFiles instanceof Blob) ? fileOrFiles : [fileOrFiles])].filter(Boolean);
    if (!files.length) return;
    const pkg = await assemble();
    const pid = panelId === undefined ? importPanelId() : panelId;
    const p = pid ? panelList().find((x) => x.id === pid) : null;
    const intended = p ? [{ id: p.id, label: niceLabel(p.label), page: p.page, pageLabel: pageLabels()[p.page] ?? null, section: p.section }] : null;
    const typed = name ?? (ui.importNameTouched ? ui.importName : (p ? suggestName(code(), p.label) : ''));
    let last = null;
    for (const file of files) {
      if (!file.type.startsWith('image/')) { toast(`${file.name} is not an image`); continue; }
      const bytes = new Uint8Array(await file.arrayBuffer());
      const blob = new Blob([bytes], { type: file.type });
      const { width, height } = await ctx.imageSize(blob);
      const record = artworkRecord(pkg, { provider, model: model || null, settings: { note: 'settings as used in the external tool; not recorded by the Studio' },
        sha256: await ctx.sha256Hex(bytes), width, height, title: file.name, importedFile: file.name, intendedPanels: files.length === 1 ? intended : null, mime: file.type });
      const taken = ui.candidates.filter((c) => c.generatedId && c.sha256 !== record.sha256).map((c) => ui.generated.find((g) => g.id === c.generatedId)).filter(Boolean).map(nameOf);
      last = await keep(blob, record, files.length === 1 ? uniqueName(typed, taken) : '');
      await assemble();
    }
    if (!last) return;
    ui.last = last.id;
    Object.assign(ui, { importName: '', importNameTouched: false });
    toast(files.length === 1 ? `Imported "${nameOf(last)}" from ${PROVIDERS[provider]?.label ?? provider}, unreviewed` : `Imported ${files.length} pictures from ${PROVIDERS[provider]?.label ?? provider}, unreviewed`);
    render();
  }

  // Rename: metadata only. The bytes, checksum, record, placements and reviews stay exactly as they were.
  async function rename(key, value) {
    const c = ui.candidates.find((x) => x.key === key);
    const name = cleanName(value);
    if (!c || !name) return toast('Give the artwork a name');
    if (c.generatedId) {
      const g = ui.generated.find((x) => x.id === c.generatedId);
      await store.putLibrary({ ...g, name });
      await loadGenerated();
    }
    if (c.sha256) await ctx.nameSources?.(c.sha256, name);
    ui.renaming = null;
    toast(`Renamed to "${name}"`);
    return render();
  }

  // ---------- render ----------

  const hint = (id, text) => `<button type="button" class="hint" aria-expanded="false" aria-controls="h-${id}" aria-label="What is this?">?</button><span class="hint-text" id="h-${id}" hidden>${esc(text)}</span>`;

  function sunburstHtml() {
    if (ui.statusError === 'not-hosted') return '<p class="muted">Sunburst runs only on the private hosted Studio. Everything else here works without it.</p>';
    if (ui.statusError) return `<p class="muted">Sunburst status could not be read (${esc(ui.statusError)}). Everything else here works without it.</p>`;
    const s = ui.status;
    if (!s) return '<p class="muted">Checking Sunburst…</p>';
    if (!s.configured) return '<p class="muted">Sunburst is not set up on this Studio (no OpenAI key), so no requests can be made. Everything else here works without it.</p>';
    if (!s.enabled) return '<p class="muted">Sunburst is turned off. No requests are made while it is off.</p><div class="row"><button id="sb-on">Turn Sunburst on</button></div>';
    const est = currentEstimate();
    const left = remaining(s.budgetUsd, s.spentUsd, s.reservedUsd, est.usd);
    const blocked = ui.pkg.blockers.length || ui.busy || !!s.inFlight || est.usd > left.usd;
    const p = pending();
    const whyBlocked = () => ui.pkg.blockers.length ? '#generate-gate' : ui.busy || s.inFlight ? 'A Sunburst request is already running. It stays locked so nothing is sent twice; wait for it to finish.'
      : 'Not enough Studio budget left for these settings. A lower Quality, smaller Size or fewer references cost less.';
    const elapsed = ui.busy ? Math.round((Date.now() - ui.started) / 1000) : 0;
    const pk = ui.pkg;
    const promptLine = ui.mode === 'edit' ? ''
      : `<div class="sb-prompt"><p>Sends ${pk.promptEdited ? 'your edited prompt' : pk.guided ? `the panel guide's prompt for <b>${esc(pk.guided.panel)}</b>` : 'a prompt built from the approved plan'} (${pk.prompt.length.toLocaleString()} characters).</p>
        <div class="row"><button id="sb-see-prompt">See or change the prompt</button></div>
        ${!pk.guided && state.project.production?.guide ? '<p class="muted">To send a panel\'s guided prompt, tap the panel on the sheet, then set For to Selected panel at the top of Generate.</p>' : ''}</div>`;
    return `
      ${promptLine}
      <div class="row"><label for="sb-quality">Quality</label><select id="sb-quality">${QUALITY.map((q) => `<option value="${q.value}" ${q.value === ui.quality ? 'selected' : ''}>${q.label}</option>`).join('')}</select>${hint('quality', QUALITY.find((q) => q.value === ui.quality).hint + ' Higher quality costs more.')}</div>
      <div class="row"><label for="sb-complexity">Complexity</label><select id="sb-complexity">${COMPLEXITY.map((q) => `<option value="${q.value}" ${q.value === ui.complexity ? 'selected' : ''}>${q.label}</option>`).join('')}</select>${hint('complexity', COMPLEXITY.find((q) => q.value === ui.complexity).hint)}</div>
      <div class="row"><label for="sb-size">Size</label><select id="sb-size" style="flex:1">${sizeOptions(ui.pkg.target.aspect).map(([v, l]) => `<option value="${v}" ${v === ui.size ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>${hint('size', 'The shape and pixel size of the picture. Larger pictures cost more. The first choice matches the sheet or panel you are making.')}</div>
      ${experimental(ui.size) ? '<p class="muted warn">Above 2560 × 1440 the model calls its output experimental.</p>' : ''}
      <div class="sb-estimate" aria-live="polite"><b>Up to ${money(est.usd)} each</b><span>prompt ${money(est.parts.text)} · ${imagesFor()} image${imagesFor() === 1 ? '' : 's'} in ${money(est.parts.references)} · picture out ${money(est.parts.output)}</span>
        <span>Studio budget ${money(s.budgetUsd)} · spent ${money(s.spentUsd)}${s.reservedUsd ? ` · running ${money(s.reservedUsd)}` : ''} · left ${moneyLeft(left.usd)}, about ${left.generations} more at these settings</span>
        <span class="muted">${est.basis === 'measured' ? 'Estimated from the usage of earlier Sunburst requests, with headroom.' : 'An upper estimate: no Sunburst request has been measured yet.'} This is the Studio's own budget, not an OpenAI account limit.</span></div>
      <div class="row">${ui.mode === 'edit' ? `<button id="sb-edit" class="primary" ${blocked ? `disabled data-why="${esc(whyBlocked())}"` : ''}>Edit with Sunburst</button>` : `<button id="sb-generate" class="primary" ${blocked ? `disabled data-why="${esc(whyBlocked())}"` : ''}>Generate with Sunburst</button>`}</div>
      ${ui.busy ? `<p class="sb-status" role="status">${esc(ui.phase)}… ${elapsed}s. It can take a couple of minutes; keep this page open.</p>` : ''}
      ${!ui.busy && s.inFlight ? '<p class="sb-status" role="status">A Sunburst request is running from another page or device.</p>' : ''}
      ${est.usd > left.usd ? `<p class="warn">Not enough Studio budget left for these settings. A lower quality, smaller size or fewer reference images costs less.</p>` : ''}
      ${p && !ui.busy ? `<div class="row"><button id="sb-recover">Check for a result</button><span class="muted">from ${esc(p.at.slice(0, 16).replace('T', ' '))}</span></div>` : ''}
      <details id="sb-history"><summary class="muted">Sunburst history (${s.entries.length})</summary>
        <ul class="checks sb-ledger">${s.entries.map((e) => `<li><b>${esc(e.asset || '—')}</b> ${esc(e.createdAt.slice(0, 16).replace('T', ' '))} · ${esc(e.mode)} ${esc(e.quality)} ${esc(e.size)} · estimate ${money(e.estimateUsd)}${e.actualUsd != null ? ` · actual ${money(e.actualUsd)}` : ''}${e.reconciledUsd != null ? ` · reconciled ${money(e.reconciledUsd)}` : ''} · ${esc(STATUS_WORDS[e.status] ?? e.status)}${e.status === 'unconfirmed' ? ` <button class="ghost" data-reconcile="${esc(e.key)}">Reconcile</button>` : ''}</li>`).join('') || '<li class="muted">No requests yet.</li>'}</ul></details>
      <div class="row"><button id="sb-off" class="ghost">Turn Sunburst off</button></div>`;
  }

  // ---------- reference selector (G5) ----------

  const when = (at) => String(at ?? '').slice(0, 16).replace('T', ' ');
  function metaLine(c) {
    return [c.provider, c.model, c.width && c.height ? `${c.width} × ${c.height}` : '', when(c.at)].filter(Boolean).join(' · ');
  }
  // Where the picture is: "Page 1 · Turnaround: Front, Side" for each page and section it is placed in.
  function placesText(c) {
    if (!c.placements.length) return '';
    const groups = new Map();
    for (const p of c.placements) { const k = whereText(p) || 'This sheet'; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(p.label); }
    return [...groups].map(([k, labels]) => `${k}: ${labels.join(', ')}`).join(' · ');
  }
  const STATUS_WORDS_PANEL = { approved: 'approved', draft: 'draft', 'needs-changes': 'needs changes' };
  // The artwork's own review (always unreviewed for a record) kept apart from each panel's review.
  function reviewHtml(c) {
    const own = c.review === 'registered' ? '<span class="st st-reg">registered</span>' : `<span class="st st-draft">${esc(c.review)}</span>`;
    const panelReviews = c.placements.filter((p) => STATUS_WORDS_PANEL[p.status]).map((p) => `<span class="st st-${esc(p.status)}">${esc(p.label)} ${esc(STATUS_WORDS_PANEL[p.status])}</span>`);
    return [own, ...panelReviews].join(' ');
  }
  function detailsHtml(c, open = false) {
    const rows = [
      ['Name', c.name], ['Role', c.role], ['Panels', placesText(c) || 'Not placed on this sheet'], ['Made with', [c.provider, c.model].filter(Boolean).join(' · ')],
      ['Original file', c.file], ['Repository path', c.path], ['Date', when(c.at)], ['Size', c.width && c.height ? `${c.width} × ${c.height} px` : ''],
      ['Identity', c.sha256 ? `SHA-256 ${c.sha256.slice(0, 16)}…` : ''], ['Also kept as', c.also.length ? c.also.join(', ') : ''],
    ].filter(([, v]) => v);
    return `<dl class="ref-dl ${open ? '' : 'compact'}">${rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>`;
  }
  function refCard(c) {
    const n = numberOf(c.key);
    const thumb = thumbs.get(c.key);
    const renaming = ui.renaming === c.key;
    const canRename = !!(c.generatedId || c.sourceId) && c.review !== 'registered';
    return `<div class="ref ref-card ${n ? 'chosen' : ''}" data-card="${esc(c.key)}">
      <label class="ref-check"><input type="checkbox" data-refkey="${esc(c.key)}" ${n ? 'checked' : ''} aria-label="Use ${esc(c.name)} as a reference"></label>
      <button type="button" class="ref-thumb" data-preview="${esc(c.key)}" aria-label="Preview ${esc(c.name)}">${thumbHtml(c)}</button>
      <div class="ref-body">
        ${renaming ? renameForm(c) : `<b class="ref-name">${esc(c.name)}</b>`}
        ${c.placements.length ? `<span class="ref-where">${esc(placesText(c))}</span>` : ''}
        <span class="ref-meta">${esc(c.role)}</span>
        <span class="ref-status">${reviewHtml(c)}</span>
        <span class="ref-why" ${thumb?.state === 'failed' ? '' : 'hidden'}>${thumb?.state === 'failed' ? retryHtml(c, thumb.why) : ''}</span>
        <details class="ref-more"><summary class="muted">Details</summary>${detailsHtml(c)}${canRename && !renaming ? `<div class="row"><button class="ghost small" data-rename="${esc(c.key)}">Rename</button></div>` : ''}</details>
      </div>
      ${n ? `<span class="ref-num" aria-label="Sent as image ${n}">${n}</span>` : ''}
    </div>`;
  }
  const renameForm = (c) => `<form class="rename-form" data-rename-form="${esc(c.key)}"><label class="sr" for="rn-${esc(shortId(c.sha256) || 'x')}">New name</label>
    <input type="text" id="rn-${esc(shortId(c.sha256) || 'x')}" name="name" value="${esc(c.name)}" maxlength="120" autocomplete="off">
    <button type="submit" class="primary small">Save name</button><button type="button" class="ghost small" data-rename-cancel>Cancel</button></form>`;

  function visible(c) {
    const q = ui.search.trim().toLowerCase();
    if (q) {
      const hay = [c.name, c.file, c.path, c.role, c.provider, c.model, code(), ...c.placements.flatMap((p) => [p.label, p.section, p.pageLabel])].filter(Boolean).join(' ').toLowerCase();
      if (!q.split(/\s+/).every((w) => hay.includes(w))) return false;
    }
    if (c.group === 'plan') return true;
    if (ui.scope === 'all') return true;
    if (ui.scope === 'asset') return c.scope !== 'all';
    if (ui.scope.startsWith('page:')) return c.placements.some((p) => p.page === ui.scope.slice(5));
    return c.scope === 'sheet' || c.placements.length > 0;
  }
  function referencesHtml() {
    const pages = state.template.pages ?? [];
    const scopes = [['sheet', 'This sheet'], ...(pages.length > 1 ? pages.map((p, i) => [`page:${p.id}`, `Page ${i + 1}`]) : []), ['asset', 'This asset'], ['all', 'All']];
    const list = chosen();
    const groups = [
      ['plan', 'Approved plan references', 'The images the approved plan names. They start chosen.'],
      ['sheet', `On this sheet${code() ? ' · ' + code() : ''}`, 'Artwork placed in panels, with its page, section and panel.'],
      ['asset', `Imported and generated for ${code() || 'this asset'}`, 'Kept on this device. Not placed in a panel on this sheet yet.'],
      ['related', 'Related registered and library artwork', 'Register pointers, registered art of this asset and artwork from other sheets.'],
    ];
    const first = ui.mode === 'edit' ? 2 : 1;
    return `
      <h3 class="ph">References <span class="muted">${list.length} of ${ui.candidates.length} chosen</span>${helpTip('generate-references')}</h3>
      <p class="muted">Each chosen picture is sent as an image, numbered in the order below; that order is the same in the prompt, both ZIPs and Sunburst. Tap a picture to look at it closely; only the checkbox chooses.</p>
      ${ui.missing.length ? `<div class="ref-missing" role="alert">${ui.missing.map((m) => `<div class="row"><span class="warn" style="flex:1">Unavailable: "${esc(m.name)}" (was image ${m.number}). Nothing is made until you remove it or bring it back.</span><button class="small" data-unchoose="${esc(m.key)}">Remove from chosen</button></div>`).join('')}</div>` : ''}
      <ol class="ref-order" aria-label="Chosen references, in the order they are sent">
        ${ui.mode === 'edit' ? `<li class="ref-row base"><span class="ref-num">1</span><span class="ref-row-name">The artwork to edit</span></li>` : ''}
        ${list.map((c, i) => `<li class="ref-row" data-row="${esc(c.key)}"><span class="ref-num">${i + first}</span><button type="button" class="ref-thumb mini" data-preview="${esc(c.key)}" aria-label="Preview ${esc(c.name)}">${thumbHtml(c)}</button>
          <span class="ref-row-name">${esc(c.name)}${c.placements.length ? `<span class="muted"> · ${esc(c.placements.map((p) => p.label).join(', '))}</span>` : ''}</span>
          <span class="ref-row-tools"><button type="button" class="ghost small" data-move="up" data-key="${esc(c.key)}" ${i === 0 ? 'disabled' : ''} aria-label="Move ${esc(c.name)} earlier">↑</button><button type="button" class="ghost small" data-move="down" data-key="${esc(c.key)}" ${i === list.length - 1 ? 'disabled' : ''} aria-label="Move ${esc(c.name)} later">↓</button><button type="button" class="ghost small" data-unchoose="${esc(c.key)}" aria-label="Stop using ${esc(c.name)}">✕</button></span></li>`).join('')
          || (ui.mode === 'edit' ? '' : '<li class="muted ref-row-empty">No reference chosen. Tick pictures below.</li>')}
      </ol>
      <div class="ref-tools">
        <input type="search" id="ref-search" value="${esc(ui.search)}" placeholder="Search artwork, panel or filename" aria-label="Search references" autocomplete="off">
        <div class="chip-row" role="group" aria-label="Show references from">${scopes.map(([id, label]) => `<button type="button" class="chip ${ui.scope === id ? 'sel' : ''}" data-scope="${esc(id)}" aria-pressed="${ui.scope === id}">${esc(label)}</button>`).join('')}</div>
      </div>
      ${groups.map(([gid, title, note]) => {
        const all = ui.candidates.filter((c) => c.group === gid);
        if (!all.length) return '';
        const shown = all.filter(visible);
        const did = `refg-${gid}`;
        return `<details class="ref-group" id="${did}" ${ui.closed.has(did) ? '' : 'open'}><summary><b>${esc(title)}</b> <span class="muted">${shown.length}${shown.length !== all.length ? ` of ${all.length}` : ''}</span></summary>
          <p class="muted ref-note">${esc(note)}</p>
          <div class="ref-list">${shown.map(refCard).join('') || `<p class="muted">Nothing here matches${ui.search ? ` "${esc(ui.search)}"` : ''} in this view. ${ui.scope !== 'all' ? 'Try All.' : ''}</p>`}</div></details>`;
      }).join('') || '<p class="muted">No candidate references found for this sheet.</p>'}
      <div class="row"><select id="gen-add-ref" aria-label="Add a reference from the library" style="flex:1"><option value="">Add a reference from the library…</option>${(state.library?.artwork ?? []).filter((a) => !ui.candidates.some((r) => r.path === a.path)).map((a) => `<option value="${esc(a.path)}">${esc([a.code, a.title].filter(Boolean).join(' '))}</option>`).join('')}</select></div>`;
  }

  // ---------- generated and imported collection (G5) ----------

  function genVisible(c) {
    if (!c.generatedId) return false;
    const q = ui.genSearch.trim().toLowerCase();
    if (q) {
      const hay = [c.name, c.file, c.provider, c.model, c.role, ...c.placements.flatMap((p) => [p.label, p.section, p.pageLabel])].filter(Boolean).join(' ').toLowerCase();
      if (!q.split(/\s+/).every((w) => hay.includes(w))) return false;
    }
    if (ui.genScope === 'all') return true;
    if (ui.genScope === 'asset') return c.scope !== 'all';
    if (ui.genScope === 'placed') return c.placements.length > 0;
    if (ui.genScope === 'unplaced') return c.scope !== 'all' && !c.placements.length;
    return c.scope === 'sheet' || c.placements.length > 0;
  }
  function generatedHtml() {
    const all = ui.candidates.filter((c) => c.generatedId).sort((a, b) => String(b.at).localeCompare(String(a.at)));
    const list = all.filter(genVisible);
    const scopes = [['sheet', 'This sheet'], ['placed', 'Placed'], ['unplaced', 'Not placed'], ['asset', 'This asset'], ['all', 'Every sheet']];
    return `<div class="ref-tools"><input type="search" id="gen-search" value="${esc(ui.genSearch)}" placeholder="Search names, panels or filenames" aria-label="Search generated and imported artwork" autocomplete="off">
      <div class="chip-row" role="group" aria-label="Show artwork from">${scopes.map(([id, label]) => `<button type="button" class="chip ${ui.genScope === id ? 'sel' : ''}" data-genscope="${esc(id)}" aria-pressed="${ui.genScope === id}">${esc(label)}</button>`).join('')}</div></div>
      <div class="gen-list">${list.map((c) => { const g = ui.generated.find((x) => x.id === c.generatedId); const r = g.record; const renaming = ui.renaming === c.key;
        const intended = !c.placements.length && r.intendedPanels?.length ? `Imported for ${r.intendedPanels.map((p) => [p.label, p.pageLabel].filter(Boolean).join(', ')).join('; ')}` : '';
        return `<div class="gen-item ${ui.last === g.id ? 'gen-last' : ''}" data-gen="${esc(g.id)}" data-card="${esc(c.key)}">
        <button type="button" class="ref-thumb gen-thumb" data-preview="${esc(c.key)}" aria-label="Preview ${esc(c.name)}">${thumbHtml(c)}</button><div>
        ${renaming ? renameForm(c) : `<b class="gen-name">${esc(c.name)}</b>`}
        <span class="muted gen-sub">${esc([r.providerLabel, r.model].filter(Boolean).join(' · '))}</span>
        <span class="ref-where">${esc(placesText(c) || intended || (c.scope === 'all' ? `From ${r.asset?.code || 'another sheet'}` : 'Not placed on this sheet'))}</span>
        <span class="muted gen-sub">${esc(when(r.generatedAt))} · ${r.width} × ${r.height}${r.cost?.actualUsd != null ? ` · ${money(r.cost.actualUsd)}` : r.cost?.estimateUsd != null ? ` · up to ${money(r.cost.estimateUsd)}` : ''}${r.importedFile ? ' · ' + esc(r.importedFile) : ''}</span>
        <span class="ref-status">${reviewHtml(c)}</span>
        <span class="ref-why" ${thumbs.get(c.key)?.state === 'failed' ? '' : 'hidden'}>${thumbs.get(c.key)?.state === 'failed' ? retryHtml(c, thumbs.get(c.key).why) : ''}</span>
        <div class="row wrap"><button data-place="${esc(g.id)}">Place in selected panel</button><button data-rename="${esc(c.key)}" aria-label="Rename ${esc(c.name)}">Rename</button><button data-save="${esc(g.id)}">Save</button><button class="ghost" data-info="${esc(g.id)}">Record</button><button class="ghost" data-forget="${esc(g.id)}">Remove</button></div></div></div>`; }).join('')
        || `<p class="muted">${all.length ? 'Nothing here matches this view.' : 'Nothing generated or imported for this sheet yet.'}</p>`}</div>`;
  }

  function importHtml() {
    const ps = panelList().filter((p) => p.status !== 'hidden');
    const labels = pageLabels();
    const byPage = new Map();
    for (const p of ps) { const k = p.page ?? ''; if (!byPage.has(k)) byPage.set(k, []); byPage.get(k).push(p); }
    const pid = importPanelId();
    const opt = (p) => `<option value="${esc(p.id)}" ${p.id === pid ? 'selected' : ''}>${esc(niceLabel(p.label))}${p.section ? ' · ' + esc(p.section.replace(/-/g, ' ')) : ''}</option>`;
    const options = byPage.size > 1 ? [...byPage].map(([pg, list]) => `<optgroup label="${esc(labels[pg] ?? 'Sheet')}">${list.map(opt).join('')}</optgroup>`).join('') : ps.map(opt).join('');
    const value = ui.importNameTouched ? ui.importName : importSuggestion();
    return `<h3 class="ph">Import artwork made elsewhere${helpTip('generate-import')}</h3>
      <div class="row"><select id="gen-provider" aria-label="Made with">${Object.entries(PROVIDERS).filter(([k]) => k !== 'sunburst').map(([k, v]) => `<option value="${k}">${esc(v.label)}</option>`).join('')}</select><input type="text" id="gen-model" placeholder="model (optional)" aria-label="Model used (optional)" style="flex:1;min-width:90px"></div>
      <div class="row"><label for="gen-import-panel">For panel</label><select id="gen-import-panel" style="flex:1"><option value="">No particular panel</option>${options}</select></div>
      <div class="row"><label for="gen-import-name">Name</label><input type="text" id="gen-import-name" value="${esc(value)}" placeholder="the original filename" maxlength="120" autocomplete="off" style="flex:1"></div>
      <p class="muted">The name is suggested from the panel; change it or leave it. The original filename is kept as well, and you can rename the artwork later.</p>
      <div class="row"><label class="filebtn">Import artwork<input type="file" id="gen-import" accept="image/png,image/jpeg,image/webp" multiple></label></div>`;
  }

  async function render() {
    const root = el();
    if (!root || !state.project) return;
    let pkg;
    try { pkg = await assemble(); } catch (e) { root.innerHTML = `<p class="warn">The generation package could not be assembled: ${esc(e.message)}</p>`; return; }
    if (pkg.blockers.some((b) => b.id === 'hold')) {
      root.innerHTML = `<div class="ready-card rc-incomplete"><b>On hold</b><span>${esc(pkg.blockers.find((b) => b.id === 'hold').text)}</span></div>
        <p class="muted">Nothing is assembled, copied or generated for this sheet until the founder explicitly releases the hold.</p>`;
      return;
    }
    const focus = document.activeElement && root.contains(document.activeElement) && document.activeElement.id ? { id: document.activeElement.id, start: document.activeElement.selectionStart } : null;
    const wasOpen = new Set([...root.querySelectorAll('details[id]:not(.ref-group)')].filter((d) => d.open).map((d) => d.id));
    const scrollTop = root.closest('.tp')?.scrollTop ?? 0;
    const p = selectedPanel();
    const bases = editBases();
    const reconcile = pkg.blockers.some((b) => b.id === 'prompt-references');
    const assembledMoved = ui.promptOverride != null && !reconcile && pkg.promptEdited && ui.promptBase != null && ui.promptBase !== pkg.assembledPrompt;
    root.innerHTML = `
      ${pkg.blockers.length ? `<ul class="checks">${pkg.blockers.map((b) => `<li class="warn">${esc(b.text)}</li>`).join('')}</ul><p class="muted">Why Generate waits ${helpTip('generate-gate')}</p>` : ''}
      ${pkg.warnings.length ? `<ul class="checks">${pkg.warnings.map((w) => `<li>${esc(w.text)}</li>`).join('')}</ul>` : ''}
      <div class="seg" role="group" aria-label="What to make"><button data-mode="generate" class="${ui.mode === 'generate' ? 'sel' : ''}">New artwork</button><button data-mode="edit" class="${ui.mode === 'edit' ? 'sel' : ''}">Edit artwork</button></div>
      ${ui.mode === 'generate' ? `<div class="row"><label for="gen-target">For</label><select id="gen-target" style="flex:1">
        <option value="sheet" ${ui.target === 'sheet' ? 'selected' : ''}>The whole sheet</option>
        <option value="panel" ${ui.target === 'panel' ? 'selected' : ''} ${p ? '' : 'disabled'}>${p ? `Selected panel: ${esc(p.label)}` : 'Selected panel (select one on the sheet)'}</option>
        <option value="section" ${ui.target === 'section' ? 'selected' : ''} ${p ? '' : 'disabled'}>${p ? `Its section: ${esc(p.section ?? 'sheet')}` : 'Its section'}</option></select></div>`
      : `<div class="row"><label for="gen-base">Artwork to edit</label><select id="gen-base" style="flex:1">${bases.map((b) => `<option value="${esc(b.key)}" ${b.key === ui.editBase ? 'selected' : ''}>${esc(b.label)}</option>`).join('') || '<option value="">Nothing to edit yet</option>'}</select></div>
        <label for="gen-instruction" class="muted">What to change (everything else stays)</label><textarea id="gen-instruction" placeholder="e.g. Change only the winter panel: add a thin frost edge to the whips.">${esc(ui.instruction)}</textarea>`}

      ${referencesHtml()}

      <details id="gen-context"><summary>What goes into the prompt <span class="muted">(${pkg.sections.filter((s) => s.on).length} of ${pkg.sections.length} parts)</span></summary>
        ${pkg.sections.map((s) => `<div class="ctx"><label class="row"><input type="checkbox" data-section="${esc(s.id)}" ${s.on ? 'checked' : ''}><b>${esc(s.title)}</b></label><div class="muted">${esc(s.source ?? '')}</div><details><summary class="muted">Read</summary><pre>${esc(s.text)}</pre></details></div>`).join('')}
      </details>
      ${reconcile ? `<div class="ref-missing" role="alert"><p class="warn">Your edited prompt was written for different references. Its image numbers no longer match what will be sent.</p>
        <div class="row wrap"><button id="gen-prompt-fix" class="primary">Update the reference lines in my prompt</button><button id="gen-prompt-reset2">Use the assembled prompt</button></div></div>` : ''}
      ${assembledMoved ? '<p class="muted">The assembled prompt has changed since you edited yours. Your edit is kept; open Prompt to compare, or go back to the assembled prompt.</p>' : ''}
      <details id="gen-prompt-box"><summary>Prompt <span class="muted">${pkg.prompt.length.toLocaleString()} characters${pkg.promptEdited ? ' · edited by you' : pkg.guided ? ` · from the panel guide for ${esc(pkg.guided.panel)}` : ''} · used by Copy prompt and Sunburst</span></summary>
        <textarea id="gen-prompt" aria-label="Prompt" spellcheck="true">${esc(pkg.prompt)}</textarea>
        <div class="row"><button id="gen-prompt-reset" ${ui.promptOverride == null ? 'disabled' : ''}>Back to the assembled prompt</button></div>
      </details>
      <div class="row wrap"><button id="gen-copy">Copy prompt</button><button id="gen-refs">References (ZIP)</button><button id="gen-package" class="primary">Generation package (ZIP)</button></div>
      <p class="muted">For ChatGPT: download the package or references, attach the images in the numbered order, paste the prompt, then import the result below.</p>

      ${importHtml()}

      <h3 class="ph">Sunburst <span class="muted">optional, paid</span>${helpTip('sunburst-spend')}</h3>
      ${ui.error ? `<p class="warn" role="alert">${esc(ui.error)}</p>` : ''}
      ${sunburstHtml()}

      <h3 class="ph">Generated and imported artwork</h3>
      <p class="muted">Kept on this device and in backups, each with its record. Placing one in a panel starts that panel's review as a draft; the artwork itself stays unreviewed and is never approved for you.</p>
      ${generatedHtml()}`;
    for (const id of wasOpen) { const d = $(id); if (d) d.open = true; }
    const tp = root.closest('.tp'); if (tp) tp.scrollTop = scrollTop;
    if (focus) { const f = $(focus.id); if (f) { f.focus({ preventScroll: true }); if (focus.start != null && f.setSelectionRange) try { f.setSelectionRange(focus.start, focus.start); } catch { /* not a text field */ } } }
    fillThumbs();
  }

  // Live updates (G5D): the sheet changed while Generate is open. Wait while the founder is typing here.
  let scheduled = null;
  function schedule() {
    clearTimeout(scheduled);
    scheduled = setTimeout(() => {
      if (state.tool !== 'generate' || !el()?.offsetParent && !el()?.closest('.tp:not([hidden])')) return;
      const a = document.activeElement;
      if (a && el().contains(a) && /^(TEXTAREA|INPUT)$/.test(a.tagName) && !['checkbox', 'file'].includes(a.type)) {
        a.addEventListener('blur', schedule, { once: true });
        return;
      }
      render();
    }, 120);
  }
  // The device collection changed (import, rename, removal, a restored backup).
  async function reload() { await loadGenerated(); return schedule(); }

  // ---------- events ----------

  const choose = (key, on) => {
    ui.customized = true;
    ui.order = on ? (ui.order.includes(key) ? ui.order : [...ui.order, key]) : ui.order.filter((k) => k !== key);
  };
  function move(key, dir) {
    const live = new Set(ui.candidates.map((c) => c.key));
    const list = ui.order.filter((k) => live.has(k));
    const i = list.indexOf(key), j = i + (dir === 'up' ? -1 : 1);
    if (i < 0 || j < 0 || j >= list.length) return;
    [list[i], list[j]] = [list[j], list[i]];
    // Missing entries keep their place among the rest, so their warning still names the right number.
    let k = 0;
    ui.order = ui.order.map((x) => (live.has(x) ? list[k++] : x));
    ui.customized = true;
  }
  const genOf = (id) => ui.generated.find((x) => x.id === id);

  function bind() {
    const root = el();
    root.addEventListener('click', async (e) => {
      const t = e.target.closest('button');
      if (!t) return;
      if (t.classList.contains('hint')) { const h = $(t.getAttribute('aria-controls')); h.hidden = !h.hidden; t.setAttribute('aria-expanded', String(!h.hidden)); return; }
      if (t.dataset.preview) return openPreview(t.dataset.preview, t);
      if (t.dataset.thumbRetry) return retryThumb(t.dataset.thumbRetry);
      if (t.dataset.move) { move(t.dataset.key, t.dataset.move); await render(); return $(`[data-row="${CSS.escape(t.dataset.key)}"] [data-move="${t.dataset.move}"]`)?.focus(); }
      if (t.dataset.unchoose) { choose(t.dataset.unchoose, false); return render(); }
      if (t.dataset.scope) { ui.scope = t.dataset.scope; return render(); }
      if (t.dataset.genscope) { ui.genScope = t.dataset.genscope; return render(); }
      if (t.dataset.rename) { ui.renaming = t.dataset.rename; await render(); const f = root.querySelector(`[data-rename-form="${CSS.escape(t.dataset.rename)}"] input`); f?.focus(); f?.select(); return; }
      if ('renameCancel' in t.dataset) { ui.renaming = null; return render(); }
      if (t.dataset.mode) { ui.mode = t.dataset.mode; return render(); }
      if (t.id === 'gen-copy') { if (unsafe()) return toast(unsafe().text); return ctx.copyText(ui.pkg.prompt, 'Prompt'); }
      if (t.id === 'gen-package' || t.id === 'gen-refs') { if (unsafe()) return toast(unsafe().text); return ctx.runExport(t, () => packageZip(t.id === 'gen-package')); }
      if (t.id === 'sb-see-prompt') {
        const box = $('gen-prompt-box');
        if (box) { box.open = true; box.scrollIntoView({ block: 'start', behavior: 'smooth' }); }
        return;
      }
      if (t.id === 'gen-prompt-reset' || t.id === 'gen-prompt-reset2') { ui.promptOverride = null; ui.promptReferences = null; ui.promptBase = null; return render(); }
      if (t.id === 'gen-prompt-fix') {
        const next = replaceReferenceLines(ui.promptOverride, ui.pkg.referenceLines.split('\n'));
        if (next == null) return toast('Your prompt has no REFERENCE IMAGES section to update. Edit it by hand, or use the assembled prompt.');
        ui.promptOverride = next; ui.promptReferences = ui.pkg.referenceLines;
        toast('Reference lines updated; the rest of your prompt is unchanged');
        return render();
      }
      if (t.id === 'sb-generate' || t.id === 'sb-edit') return askConfirm();
      if (t.id === 'sb-recover') return recover();
      if (t.id === 'sb-on' || t.id === 'sb-off') {
        const r = await api('settings', { method: 'POST', body: JSON.stringify({ enabled: t.id === 'sb-on' }), headers: { 'Content-Type': 'application/json' } }).catch(() => null);
        if (!r?.ok) toast('Could not change the Sunburst setting');
        else toast(t.id === 'sb-on' ? 'Sunburst is on' : 'Sunburst is off: no requests will be made');
        await refreshStatus(); return render();
      }
      if (t.dataset.reconcile) {
        const v = prompt('Actual cost in US dollars, from the OpenAI usage page (0 if it was not charged):');
        if (v == null) return;
        const r = await api('reconcile', { method: 'POST', body: JSON.stringify({ key: t.dataset.reconcile, actualUsd: Number(v) }), headers: { 'Content-Type': 'application/json' } }).then((x) => x.json()).catch(() => ({}));
        toast(r.ok ? 'Reconciled' : 'That entry could not be reconciled');
        await refreshStatus(); return render();
      }
      const g = genOf(t.dataset.place ?? t.dataset.save ?? t.dataset.info ?? t.dataset.forget);
      if (!g) return;
      const name = nameOf(g);
      if (t.dataset.place) return ctx.placeGenerated(g, name);
      if (t.dataset.save) return ctx.deliver(fileNameFor(name, extensionOf(g.record.mime ?? g.data), shortId(g.record.sha256)), await (await fetch(g.data)).blob());
      if (t.dataset.info) return ctx.deliver(fileNameFor(name, 'json', 'record'), new Blob([JSON.stringify({ displayName: name, id: g.id, record: g.record }, null, 2) + '\n'], { type: 'application/json' }));
      if (t.dataset.forget && confirm(`Remove "${name}" from this device? Sheets that already use it keep their copy.`)) { await store.deleteLibrary(g.id); await loadGenerated(); render(); }
    });
    root.addEventListener('submit', (e) => {
      const f = e.target.closest('[data-rename-form]');
      if (!f) return;
      e.preventDefault();
      rename(f.dataset.renameForm, f.elements.name.value);
    });
    root.addEventListener('toggle', (e) => {
      const d = e.target;
      if (d.classList?.contains('ref-group')) { if (d.open) ui.closed.delete(d.id); else ui.closed.add(d.id); }
    }, true);
    root.addEventListener('error', (e) => { if (e.target.classList?.contains('thumb-img')) failThumb(e.target); }, true);
    root.addEventListener('input', (e) => {
      const t = e.target;
      if (t.id === 'ref-search' || t.id === 'gen-search') {
        ui[t.id === 'ref-search' ? 'search' : 'genSearch'] = t.value;
        clearTimeout(ui.searchTimer);
        ui.searchTimer = setTimeout(render, 180);
      } else if (t.id === 'gen-import-name') { ui.importName = t.value; ui.importNameTouched = true; }
    });
    root.addEventListener('change', async (e) => {
      const t = e.target;
      if (t.dataset.refkey !== undefined) choose(t.dataset.refkey, t.checked);
      else if (t.dataset.section) ui.disabled = t.checked ? ui.disabled.filter((x) => x !== t.dataset.section) : [...ui.disabled, t.dataset.section];
      else if (t.id === 'gen-target') { ui.target = t.value; ui.sizeTouched = false; }
      else if (t.id === 'gen-base') ui.editBase = t.value;
      else if (t.id === 'gen-instruction') ui.instruction = t.value;
      else if (t.id === 'gen-prompt') {
        // Keep the founder's words; remember what the references were when they wrote them.
        if (t.value === ui.pkg.assembledPrompt) { ui.promptOverride = null; ui.promptReferences = null; ui.promptBase = null; }
        else { if (ui.promptOverride == null) { ui.promptReferences = ui.pkg.referenceLines; ui.promptBase = ui.pkg.assembledPrompt; } ui.promptOverride = t.value; }
      }
      else if (t.id === 'sb-quality') ui.quality = t.value;
      else if (t.id === 'sb-complexity') ui.complexity = t.value;
      else if (t.id === 'sb-size') { ui.size = t.value; ui.sizeTouched = true; }
      else if (t.id === 'gen-import-panel') { ui.importPanel = t.value; if (!ui.importNameTouched) ui.importName = ''; }
      else if (t.id === 'gen-import-name') { ui.importName = t.value; ui.importNameTouched = true; return; }
      else if (t.id === 'gen-add-ref' && t.value) {
        const a = state.library.artwork.find((x) => x.path === t.value);
        if (!ui.added.includes(a.path)) ui.added.push(a.path);
        choose(a.sha256 ? 'sha:' + a.sha256 : a.path, true);
      } else if (t.id === 'gen-import' && t.files.length) { await importFile(t.files, $('gen-provider').value, $('gen-model').value.trim()); t.value = ''; return; }
      else return;
      render();
    });
    $('sb-dialog').addEventListener('click', (e) => {
      const t = e.target.closest('button');
      if (t?.id === 'sb-cancel') { ui.confirm = null; $('sb-dialog').hidden = true; }
      if (t?.id === 'sb-go') { t.disabled = true; submit(); }
    });
    setInterval(() => { if (ui.busy && state.tool === 'generate') { const s = root.querySelector('.sb-status'); if (s) s.textContent = `${ui.phase}… ${Math.round((Date.now() - ui.started) / 1000)}s. It can take a couple of minutes; keep this page open.`; } }, 1000);
  }

  async function open() {
    await refreshStatus();
    await loadGenerated();
    await render();
  }

  bind();
  return { ui, open, render, schedule, reload, refreshStatus, recover, importFile, keep, rename, assemble, submit, askConfirm, chosen, openPreview, closePreview };
}
