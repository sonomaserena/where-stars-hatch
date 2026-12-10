// The Generate tool (M5, D-036): one panel beside Handoff. The generation package (context, references,
// prompt) works with any image tool and never needs Sunburst; Sunburst is an optional paid provider shown
// only when the hosted Studio reports it configured and turned on. Generated or imported artwork is kept on
// this device with its full record and enters the ordinary panel review unreviewed.
import { assemblePackage, referenceCandidates, artworkRecord, promptMarkdown, PROVIDERS } from './generation.js';
import { QUALITY, COMPLEXITY, DEFAULTS, MODEL, estimate, sizeOptions, defaultSize, experimental, remaining, money, moneyLeft } from './sunburst-cost.js';
import { panels } from './production.js';
import { helpTip } from './help.js';
import * as store from './store.js';

const API = 'api/sunburst/';
const PENDING = 'wsh-sunburst-pending';
const STATUS_WORDS = { pending: 'running', charged: 'charged', released: 'not charged', unconfirmed: 'unconfirmed: counted at the estimate' };

export function createGenerateView(ctx) {
  const { state, $, esc, toast, STUDIO, REPO_ROOT } = ctx;
  const ui = { projectId: null, mode: 'generate', target: 'sheet', refs: [], disabled: [], promptOverride: null, instruction: '', editBase: '',
    quality: DEFAULTS.quality, complexity: DEFAULTS.complexity, size: null, status: null, statusError: null, busy: false, phase: '', started: 0,
    last: null, error: null, showAll: false, generated: [], pkg: null, context: null, plans: new Map(), repository: undefined, confirm: null };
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
  const code = () => state.project.production?.identity?.assignment ?? state.project.asset?.code ?? '';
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
    const all = (await store.listLibrary('generation').catch(() => [])).reverse();
    ui.generated = all;
    return all;
  }
  const mine = () => ui.generated.filter((g) => ui.showAll || g.projectId === state.project.id || (g.record?.asset?.code && g.record.asset.code === state.project.asset?.code));

  async function assemble() {
    const lib = await ctx.loadLibrary();
    if (ui.projectId !== state.project.id) {
      Object.assign(ui, { projectId: state.project.id, refs: [], disabled: [], promptOverride: null, instruction: '', editBase: '', size: null, last: null, error: null, mode: 'generate', target: 'sheet' });
      ui.refs = referenceCandidates({ project: state.project, register: lib.register, artwork: lib.artwork, plan: currentPlan(),
        generated: (await loadGenerated()).filter((g) => g.record?.asset?.code && g.record.asset.code === state.project.asset?.code) });
    }
    const plan = currentPlan();
    ui.pkg = assemblePackage({ template: state.template, project: state.project, register: lib.register, plan,
      planMarkdown: await planText(state.project.production?.plan?.markdown), context: await context(), target: target(), mode: ui.mode,
      references: ui.refs.filter((r) => r.selected), instruction: ui.instruction, disabled: ui.disabled, promptOverride: ui.promptOverride, repository: await repository(), holds: lib.production?.holds ?? [] });
    if (!ui.size || !ui.sizeTouched) ui.size = defaultSize(ui.pkg.target.aspect);
    return ui.pkg;
  }

  // ---------- images ----------

  async function blobOfRef(r) {
    if (r.path) return (await fetch(new URL(r.path, REPO_ROOT), { cache: 'no-store' })).blob();
    if (r.sourceId) return state.sources[r.sourceId]?.blob ?? Promise.reject(Error('That sheet image is not loaded'));
    if (r.generatedId) { const g = ui.generated.find((x) => x.id === r.generatedId); return (await fetch(g.data)).blob(); }
    throw Error('Unknown reference');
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
  function editBases() {
    const out = [];
    const p = selectedPanel();
    if (p?.source) out.push({ key: 'panel', label: `Selected panel: ${p.label}` });
    for (const g of mine()) out.push({ key: 'gen:' + g.id, label: `${g.record.providerLabel} · ${g.record.generatedAt.slice(0, 16).replace('T', ' ')}` });
    for (const [id, s] of Object.entries(state.project.sources)) if (s.status !== 'placeholder') out.push({ key: 'src:' + id, label: `Sheet source: ${s.path?.split('/').pop() ?? s.name ?? id}` });
    return out;
  }
  async function editBaseBlob() {
    const k = ui.editBase || editBases()[0]?.key;
    if (!k) throw Error('Choose the artwork to edit');
    if (k === 'panel') return ctx.panelPng(selectedPanel());
    if (k.startsWith('gen:')) return (await fetch(ui.generated.find((g) => g.id === k.slice(4)).data)).blob();
    if (k.startsWith('src:')) return state.sources[k.slice(4)].blob;
    throw Error('Choose the artwork to edit');
  }
  async function thumbOf(blob) { return ctx.toDataUrl(await shrink(blob, 360, 'image/jpeg', 0.8)); }

  // Keep a generated or imported image with its record on this device. Returns the stored item.
  async function keep(blob, record) {
    const item = { id: 'gen-' + record.sha256.slice(0, 16), kind: 'generation', projectId: state.project.id, record,
      data: await ctx.toDataUrl(blob), thumb: await thumbOf(blob), createdAt: record.generatedAt };
    await store.putLibrary(item);
    await loadGenerated();
    return item;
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
  const imagesFor = () => ui.refs.filter((r) => r.selected).length + (ui.mode === 'edit' ? 1 : 0);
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
      for (const r of ui.refs.filter((x) => x.selected)) files.push(new File([await shrink(await blobOfRef(r), 1536, 'image/jpeg')], `reference-${++i}.jpg`, { type: 'image/jpeg' }));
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

  async function packageZip(withPackage = true) {
    const pkg = await assemble();
    const files = [];
    const refs = ui.refs.filter((r) => r.selected);
    let n = ui.mode === 'edit' ? 1 : 0;
    if (ui.mode === 'edit') files.push({ name: 'references/01-artwork-to-edit.png', data: await editBaseBlob() });
    for (const r of refs) {
      const b = await blobOfRef(r);
      const ext = b.type === 'image/jpeg' ? 'jpg' : b.type === 'image/webp' ? 'webp' : 'png';
      files.push({ name: `references/${String(++n).padStart(2, '0')}-${r.title.replace(/[^A-Za-z0-9-]+/g, '-').slice(0, 40)}.${ext}`, data: b });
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

  async function importFile(file, provider, model) {
    if (!file.type.startsWith('image/')) return toast(`${file.name} is not an image`);
    const pkg = await assemble();
    const bytes = new Uint8Array(await file.arrayBuffer());
    const blob = new Blob([bytes], { type: file.type });
    const { width, height } = await ctx.imageSize(blob);
    const record = artworkRecord(pkg, { provider, model: model || null, settings: { note: 'settings as used in the external tool; not recorded by the Studio' },
      sha256: await ctx.sha256Hex(bytes), width, height, title: file.name });
    record.importedFile = file.name;
    const item = await keep(blob, record);
    ui.last = item.id;
    toast(`Imported ${file.name} from ${PROVIDERS[provider]?.label ?? provider}, unreviewed`);
    render();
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
    return `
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

  function generatedHtml() {
    const list = mine();
    return `<div class="row"><label class="row muted"><input type="checkbox" id="gen-all" ${ui.showAll ? 'checked' : ''}> every sheet</label></div>
      <div class="gen-list">${list.map((g) => { const r = g.record; return `<div class="gen-item ${ui.last === g.id ? 'gen-last' : ''}" data-gen="${esc(g.id)}">
        <img src="${g.thumb}" alt="${esc(r.title)}"><div><b>${esc(r.providerLabel)}</b>${r.model ? ` <span class="muted">${esc(r.model)}</span>` : ''}<br>
        <span class="muted">${esc(r.generatedAt.slice(0, 16).replace('T', ' '))} · ${r.width} × ${r.height}${r.cost?.actualUsd != null ? ` · ${money(r.cost.actualUsd)}` : r.cost?.estimateUsd != null ? ` · up to ${money(r.cost.estimateUsd)}` : ''} · <span class="st st-draft">unreviewed</span></span>
        <div class="row wrap"><button data-place="${esc(g.id)}">Place in selected panel</button><button data-save="${esc(g.id)}">Save</button><button class="ghost" data-info="${esc(g.id)}">Record</button><button class="ghost" data-forget="${esc(g.id)}">Remove</button></div></div></div>`; }).join('') || '<p class="muted">Nothing generated or imported for this sheet yet.</p>'}</div>`;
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
    const wasOpen = new Set([...root.querySelectorAll('details[id]')].filter((d) => d.open).map((d) => d.id));
    const p = selectedPanel();
    const bases = editBases();
    const selected = ui.refs.filter((r) => r.selected).length;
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

      <h3 class="ph">References <span class="muted">${selected} of ${ui.refs.length} chosen</span></h3>
      <p class="muted">The images the approved plan names start chosen. Each one is sent as an image, numbered in this order; check them against the reference roles in the plan's brief.</p>
      <div class="ref-list">${ui.refs.map((r, i) => `<label class="ref"><input type="checkbox" data-ref="${i}" ${r.selected ? 'checked' : ''}>${r.thumb ? `<img src="${esc(new URL(r.thumb, STUDIO).href)}" alt="">` : '<span class="ref-ph" aria-hidden="true"></span>'}<span><b>${esc(r.title)}</b><span class="muted">${esc(r.role)}${r.path ? ' · ' + esc(r.path) : ''}</span></span></label>`).join('') || '<p class="muted">No candidate references found for this sheet.</p>'}</div>
      <div class="row"><select id="gen-add-ref" aria-label="Add a reference from the library" style="flex:1"><option value="">Add a reference from the library…</option>${(state.library?.artwork ?? []).filter((a) => !ui.refs.some((r) => r.path === a.path)).map((a) => `<option value="${esc(a.path)}">${esc([a.code, a.title].filter(Boolean).join(' '))}</option>`).join('')}</select></div>

      <details id="gen-context"><summary>What goes into the prompt <span class="muted">(${pkg.sections.filter((s) => s.on).length} of ${pkg.sections.length} parts)</span></summary>
        ${pkg.sections.map((s) => `<div class="ctx"><label class="row"><input type="checkbox" data-section="${esc(s.id)}" ${s.on ? 'checked' : ''}><b>${esc(s.title)}</b></label><div class="muted">${esc(s.source ?? '')}</div><details><summary class="muted">Read</summary><pre>${esc(s.text)}</pre></details></div>`).join('')}
      </details>
      <details id="gen-prompt-box"><summary>Prompt <span class="muted">${pkg.prompt.length.toLocaleString()} characters${pkg.promptEdited ? ' · edited by you' : ''}</span></summary>
        <textarea id="gen-prompt" aria-label="Prompt" spellcheck="true">${esc(pkg.prompt)}</textarea>
        <div class="row"><button id="gen-prompt-reset" ${ui.promptOverride == null ? 'disabled' : ''}>Back to the assembled prompt</button></div>
      </details>
      <div class="row wrap"><button id="gen-copy">Copy prompt</button><button id="gen-refs">References (ZIP)</button><button id="gen-package" class="primary">Generation package (ZIP)</button></div>
      <p class="muted">For ChatGPT: download the package or references, attach the images in order, paste the prompt, then import the result below.</p>

      <h3 class="ph">Import artwork made elsewhere</h3>
      <div class="row"><select id="gen-provider" aria-label="Made with">${Object.entries(PROVIDERS).filter(([k]) => k !== 'sunburst').map(([k, v]) => `<option value="${k}">${esc(v.label)}</option>`).join('')}</select><input type="text" id="gen-model" placeholder="model (optional)" style="flex:1;min-width:90px"></div>
      <div class="row"><label class="filebtn">Import artwork<input type="file" id="gen-import" accept="image/png,image/jpeg,image/webp"></label></div>

      <h3 class="ph">Sunburst <span class="muted">optional, paid</span>${helpTip('sunburst-spend')}</h3>
      ${ui.error ? `<p class="warn" role="alert">${esc(ui.error)}</p>` : ''}
      ${sunburstHtml()}

      <h3 class="ph">Generated and imported artwork</h3>
      <p class="muted">Kept on this device and in backups, each with its record. Placing one in a panel starts its review as a draft; it is never approved for you.</p>
      ${generatedHtml()}`;
    for (const id of wasOpen) { const d = $(id); if (d) d.open = true; }
  }

  // ---------- events ----------

  function bind() {
    const root = el();
    root.addEventListener('click', async (e) => {
      const t = e.target.closest('button');
      if (!t) return;
      if (t.classList.contains('hint')) { const h = $(t.getAttribute('aria-controls')); h.hidden = !h.hidden; t.setAttribute('aria-expanded', String(!h.hidden)); return; }
      if (t.dataset.mode) { ui.mode = t.dataset.mode; ui.promptOverride = null; return render(); }
      if (t.id === 'gen-copy') return ctx.copyText(ui.pkg.prompt, 'Prompt');
      if (t.id === 'gen-package' || t.id === 'gen-refs') return ctx.runExport(t, () => packageZip(t.id === 'gen-package'));
      if (t.id === 'gen-prompt-reset') { ui.promptOverride = null; return render(); }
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
      const g = ui.generated.find((x) => x.id === (t.dataset.place ?? t.dataset.save ?? t.dataset.info ?? t.dataset.forget));
      if (!g) return;
      if (t.dataset.place) return ctx.placeGenerated(g);
      if (t.dataset.save) return ctx.deliver(`${(g.record.asset?.code || 'artwork').replace(/[^A-Za-z0-9-]/g, '_')}-${g.record.provider}-${g.record.generatedAt.slice(0, 10)}-${g.record.sha256.slice(0, 8)}.png`, await (await fetch(g.data)).blob());
      if (t.dataset.info) return ctx.deliver(`${g.id}.record.json`, new Blob([JSON.stringify(g.record, null, 2) + '\n'], { type: 'application/json' }));
      if (t.dataset.forget && confirm('Remove this artwork from this device? Sheets that already use it keep their copy.')) { await store.deleteLibrary(g.id); await loadGenerated(); render(); }
    });
    root.addEventListener('change', async (e) => {
      const t = e.target;
      if (t.dataset.ref !== undefined) { ui.refs[Number(t.dataset.ref)].selected = t.checked; ui.promptOverride = null; }
      else if (t.dataset.section) { ui.disabled = t.checked ? ui.disabled.filter((x) => x !== t.dataset.section) : [...ui.disabled, t.dataset.section]; ui.promptOverride = null; }
      else if (t.id === 'gen-target') { ui.target = t.value; ui.sizeTouched = false; ui.promptOverride = null; }
      else if (t.id === 'gen-base') ui.editBase = t.value;
      else if (t.id === 'gen-instruction') { ui.instruction = t.value; ui.promptOverride = null; }
      else if (t.id === 'gen-prompt') ui.promptOverride = t.value;
      else if (t.id === 'sb-quality') ui.quality = t.value;
      else if (t.id === 'sb-complexity') ui.complexity = t.value;
      else if (t.id === 'sb-size') { ui.size = t.value; ui.sizeTouched = true; }
      else if (t.id === 'gen-all') { ui.showAll = t.checked; }
      else if (t.id === 'gen-add-ref' && t.value) {
        const a = state.library.artwork.find((x) => x.path === t.value);
        ui.refs.push({ key: a.path, path: a.path, sha256: a.sha256, width: a.width, height: a.height, title: [a.code, a.title].filter(Boolean).join(' '), thumb: a.thumb, role: 'Added by the founder from the library', kind: 'library', selected: true });
        ui.promptOverride = null;
      } else if (t.id === 'gen-import' && t.files[0]) { await importFile(t.files[0], $('gen-provider').value, $('gen-model').value.trim()); t.value = ''; return; }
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
  return { ui, open, render, refreshStatus, recover, importFile, keep, assemble, submit, askConfirm };
}
