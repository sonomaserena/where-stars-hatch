// The panel guide in the Studio (D-044): the panel card, the generation order with Copy all prompts and Import in
// order, pasting and copying a guide, and the request that asks any chat to write one. The logic lives in
// panel-guide.js; this module only draws it and wires the buttons. Nothing here approves, locks or reviews.
import { guideOf, generationPlan, itemPrompt, promptManifest, guideStatus, parsePanelGuide, validatePanelGuide, attachPanelGuide,
  guideRequest, modeOf, openItems, letteringPlanText, PROVIDERS, EXPORT_SCALE } from './panel-guide.js';
import { gridRects } from './batch.js';
import { panels } from './production.js';
import { helpTip } from './help.js';

const PROVIDER_KEY = 'wsh-studio-guide-provider';

export function createGuideUI(ctx) {
  const { $, esc, toast, copyText, textViewer, batchUI, REPO_ROOT } = ctx;
  const fetchPlanText = async (path) => { const res = await fetch(new URL(path, REPO_ROOT), { cache: 'no-store' }); if (!res.ok) throw Error(res.status); return res.text(); };
  let context = null, contextLoad = null;
  const provider = () => { try { return localStorage.getItem(PROVIDER_KEY) || 'chatgpt'; } catch { return 'chatgpt'; } };
  const S = () => ctx.state();

  function ensureContext() {
    if (context || contextLoad) return;
    contextLoad = fetch(new URL('concept-art/engine/generation-context.json', REPO_ROOT), { cache: 'no-store' }).then((r) => r.json())
      .then((c) => { context = c; ctx.rerender(); }).catch(() => {}).finally(() => { contextLoad = null; });
  }
  const opts = () => ({ plan: ctx.currentPlan(), register: S().library?.register ?? null, context, provider: provider() });
  const plan = () => generationPlan(S().template, S().project, { provider: provider() });
  const status = () => guideStatus(S().template, S().project, { plan: ctx.currentPlan(), sheetChecks: S().checks.overflow ? { overflow: S().checks.overflow } : null });
  const hasArt = (id) => !!S().project.slots[id]?.source && !S().project.slots[id]?.placeholder;
  const pct = (s) => `${Math.round((Math.min(s, EXPORT_SCALE) / EXPORT_SCALE) * 100)}%`;

  // ---------- the generation order (Artwork tool, nothing selected) ----------

  function overviewHtml() {
    const s = S();
    if (!s.project) return '';
    const g = guideOf(s.project);
    const link = s.project.production?.plan;
    if (!g) {
      if (!link) return '';
      warmRequest(link.id);
      return `<section class="guide-box"><div class="row"><b>No panel guide yet</b></div>
        <p class="muted">A panel guide says what each panel shows and how it is made, so the Studio can write every prompt. Ask any chat for one, then paste its reply here.</p>
        <div class="row"><button data-guide-request="${esc(link.id)}">Copy guide request</button><button data-guide-view="${esc(link.id)}">View guide request</button></div>${pasteBox('Attach to this sheet')}</section>`;
    }
    ensureContext();
    const st = status();
    const p = plan();
    const rows = p.items.map((it) => {
      const done = it.ids.every(hasArt), some = it.ids.some(hasArt);
      return `<li class="${done ? 'done' : ''}"><button class="ghost" data-pick="${esc(it.ids[0])}"><span class="t"><b>${it.n}. ${esc(it.labels.join(' + '))}</b>
        <span class="muted">${it.canvas.width} × ${it.canvas.height}${it.kind === 'plate' ? ` · ${it.ids.length} panels, split by the Studio` : ''}${it.after.length ? ` · after ${it.after.join(', ')}` : ''}${it.short ? ` · about ${pct(it.minScale)} sharp` : ''}</span></span>
        <span class="kind">${done ? 'placed' : some ? 'partly placed' : 'waiting'}</span></button></li>`;
    }).join('');
    return `<section class="guide-box">
      <div class="row"><b>Production guide ${helpTip('panel-guide')}</b><span class="pill">${esc(st.label)}</span></div>
      <p class="muted">${esc(st.why[0] ?? '')}</p>
      <div class="row"><label for="guide-provider">Generator</label><select id="guide-provider">${Object.entries(PROVIDERS).map(([k, v]) => `<option value="${k}" ${k === provider() ? 'selected' : ''}>${esc(v)}</option>`).join('')}</select></div>
      ${p.warnings.map((w) => `<p class="warn">${esc(w)}</p>`).join('')}
      <div class="row"><button class="primary" data-guide-copy-all>Copy all prompts in order</button>
        <label class="filebtn">Import in order<input type="file" id="guide-import" accept="image/png,image/jpeg,image/webp" multiple></label></div>
      <p class="muted">Make the pictures in one chat, in this order. Import in order fills the next pictures still waiting, plates split automatically, after you confirm.</p>
      <ol class="guide-order">${rows}</ol>
      ${p.skipped.length ? `<p class="muted">Not generated: ${p.skipped.map((k) => `${esc(k.label)} (${esc(k.why)})`).join(', ')}.</p>` : ''}
      ${openItems(g).map((o) => `<p class="${o.blocking ? 'warn' : 'muted'}">Open: ${esc(o.text)}</p>`).join('')}
      <details><summary>The guide</summary>
        <p class="muted">For ${esc(g.plan)}${g.author ? ` · ${esc(g.author)}` : ''}${g.applied?.source ? ` · ${esc(g.applied.source)}` : ''}.</p>
        <div class="row"><button data-guide-copy-guide>Copy the guide</button><button data-guide-request="${esc(g.plan)}">Copy guide request</button><button data-guide-view="${esc(g.plan)}">View guide request</button></div>
        ${pasteBox('Replace with a pasted guide')}</details></section>`;
  }

  const pasteBox = (label) => `<details class="guide-paste"><summary>Paste a panel guide</summary>
    <textarea id="guide-paste-text" placeholder="Paste the chat's whole reply" style="min-height:90px"></textarea>
    <div class="row"><button data-guide-attach class="primary">${esc(label)}</button></div></details>`;

  // ---------- the panel card (one picture panel selected) ----------

  function cardHtml(id) {
    const s = S();
    const g = guideOf(s.project);
    if (!g) return '';
    ensureContext();
    const gp = g.panels?.[id];
    const label = panels(s.template, s.project).find((p) => p.id === id)?.label ?? id;
    if (!gp) return `<section class="guide-card"><div class="row"><b>${esc(label)}</b></div><p class="muted">The panel guide says nothing about this panel.</p></section>`;
    const m = modeOf(gp);
    const p = plan();
    const it = p.items.find((x) => x.ids.includes(id));
    const refs = (gp.references ?? []).map((r) => (g.references ?? []).find((x) => x.id === r)).filter(Boolean);
    let how = '';
    if (m === 'drawn') how = '<p class="muted">Drawn by the Studio: no artwork needed.</p>';
    else if (m === 'supplied') how = '<p class="muted">Supplied artwork: choose it from the Library or import it.</p>';
    else if (m === 'hidden') how = '<p class="muted">Hidden on this sheet.</p>';
    else if (it) how = `<p class="muted">Picture ${it.n} of ${p.items.length} · ${it.canvas.width} × ${it.canvas.height}${it.kind === 'plate' ? ` · one picture with ${esc(it.labels.filter((l) => l !== label).join(', '))}, split by the Studio` : ''}${it.after.length ? ` · make it after ${it.after.join(', ')}` : ''}${it.short ? ` · about ${pct(it.minScale)} of full export sharpness on this generator` : ''}</p>`;
    const prompt = it ? itemPrompt(s.template, s.project, it, opts()) : '';
    const lock = s.project.slots[id]?.locked ? 'disabled' : '';
    return `<section class="guide-card">
      <div class="row"><b>${esc(label)}</b>${gp.required ? '<span class="pill">required</span>' : ''}</div>
      ${gp.purpose ? `<p>${esc(gp.purpose)}</p>` : ''}${how}
      ${refs.length ? `<p class="muted">Attach: ${refs.map((r) => esc(r.path.split('/').pop())).join(', ')}</p>` : ''}
      ${gp.from ? `<p class="muted">From ${esc(gp.from)}</p>` : ''}
      ${it ? `<details><summary>Prompt</summary><pre class="guide-prompt">${esc(prompt)}</pre></details>
      <div class="row"><button class="primary" data-guide-copy="${esc(id)}">Copy prompt</button>
        <label class="filebtn">${it.kind === 'plate' ? 'Add the picture here' : 'Add artwork here'}<input type="file" data-guide-add="${esc(id)}" accept="image/png,image/jpeg,image/webp" ${lock}></label></div>` : ''}
    </section>`;
  }

  // ---------- placing pictures ----------

  // Where each panel of an item goes inside its picture: the whole picture, or its grid cell, cropped to the
  // panel's shape around the centre.
  function rectsFor(item, width, height) {
    const all = panels(S().template, S().project);
    const boxOf = (sid) => all.find((p) => p.id === sid).box;
    const cells = item.kind === 'plate'
      ? gridRects(width, height, { rows: item.grid.rows, cols: item.grid.cols, gap: (item.grid.gap * width) / item.canvas.width })
      : [{ x: 0, y: 0, w: width, h: height }];
    return item.ids.map((sid, k) => {
      const c = cells[k], b = boxOf(sid), a = b.w / b.h;
      const w = c.w / c.h > a ? c.h * a : c.w, h = w / a;
      return { slot: sid, rect: { x: Math.round(c.x + (c.w - w) / 2), y: Math.round(c.y + (c.h - h) / 2), w: Math.round(w), h: Math.round(h) } };
    });
  }
  const placeable = (sid) => !S().project.slots[sid]?.locked && panels(S().template, S().project).find((p) => p.id === sid)?.status !== 'approved';

  async function place(pairs, title) {
    const label = (sid) => panels(S().template, S().project).find((p) => p.id === sid)?.label ?? sid;
    const thumbs = pairs.map(({ file }) => URL.createObjectURL(file));
    const rows = pairs.map(({ file, item }, k) => ({ thumb: thumbs[k], label: `${file.name} → ${item.n}. ${item.labels.join(' + ')}`,
      detail: [item.kind === 'plate' ? `split into ${item.ids.length} panels` : '', ...item.ids.filter((sid) => !placeable(sid)).map((sid) => `${label(sid)} is locked or approved and keeps its art`), ...item.ids.filter((sid) => placeable(sid) && hasArt(sid)).map((sid) => `replaces the draft in ${label(sid)}`)].filter(Boolean).join(' · ') }));
    const ok = await batchUI.confirm(title, rows, { ok: pairs.length === 1 ? 'Place it' : `Place ${pairs.length}`, note: 'Check each picture goes to the right panel. One undo reverses it all.' });
    thumbs.forEach((u) => URL.revokeObjectURL(u));
    if (!ok) return;
    const ready = [], applied = new Set();
    const steps = pairs.map(({ file, item }) => ({ label: `${item.n}. ${item.labels.join(' + ')}`, run: async () => {
      const r = await ctx.prepareImport(file);
      ready.push(...rectsFor(item, r.width, r.height).filter((x) => placeable(x.slot)).map((x) => ({ ...x, source: r.id, note: file.name })));
      return r.note;
    } }));
    await batchUI.run(title, steps, { finish: (all) => {
      const fresh = ready.filter((x) => !applied.has(x));
      if (fresh.length) { ctx.placeAll(fresh, 'panel guide import'); fresh.forEach((x) => applied.add(x)); }
      const failed = all.filter((x) => x.state === 'failed').length;
      return `${applied.size} panel${applied.size === 1 ? '' : 's'} placed as drafts in one undoable step. Review them on the sheet.${failed ? ` ${failed} failed; Retry failed tries them again.` : ''}`;
    } });
  }

  async function importInOrder(files) {
    const waiting = plan().items.filter((it) => !it.ids.some(hasArt));
    if (!waiting.length) throw Error('Every picture in the guide already has artwork. Use Add artwork here on a panel to replace one.');
    const pairs = files.slice(0, waiting.length).map((file, k) => ({ file, item: waiting[k] }));
    if (files.length > waiting.length) toast(`${files.length - waiting.length} extra file${files.length - waiting.length === 1 ? '' : 's'} ignored: only ${waiting.length} picture${waiting.length === 1 ? ' is' : 's are'} waiting.`);
    await place(pairs, 'Import in order');
  }

  // ---------- guides in and out ----------

  // The guide request for a plan, built once per plan and kept: the plan text and sheet layout are fetched, so the
  // Plans view starts building it as soon as a plan opens. Copy must never await before handing it to copyText:
  // Safari allows the clipboard only inside the tap (diagnosed December 11, 2026 on the founder's iPhone).
  const requests = new Map();
  function buildRequest(planId) {
    let r = requests.get(planId);
    if (r) return r;
    r = { text: null, promise: null };
    r.promise = (async () => {
      const lib = await ctx.loadLibrary();
      const p = lib.plans.find((x) => x.id === planId);
      if (!p) throw Error(`Plan ${planId} is not in this Studio build`);
      const { template, layout, family } = await ctx.familyFor(p);
      let planText = '';
      try { const res = await fetch(new URL(p.markdown, REPO_ROOT), { cache: 'no-store' }); if (res.ok) planText = await res.text(); } catch { /* the request names the plan's path instead */ }
      return (r.text = guideRequest(template, layout, p, { family, planText }));
    })();
    r.promise.catch(() => requests.delete(planId));
    requests.set(planId, r);
    return r;
  }
  const requestFile = (planId) => `${planId}-guide-request.txt`;
  function warmRequest(planId) { buildRequest(planId).promise.catch(() => {}); }
  function request(planId) {
    const r = buildRequest(planId);
    return copyText(r.text ?? r.promise, 'Guide request', { filename: requestFile(planId) });
  }
  async function viewRequest(planId) {
    const r = buildRequest(planId);
    textViewer.show('Guide request', r.text ?? await r.promise, { filename: requestFile(planId),
      note: 'Copy all and paste it into any chat, or save it as a file and attach it. Then paste the chat’s reply into Paste a panel guide.' });
  }

  async function attachPasted() {
    const s = S();
    const { guide, errors } = parsePanelGuide($('guide-paste-text')?.value ?? '');
    if (!guide || errors.length) throw Error(errors.slice(0, 3).join(' '));
    const link = s.project.production?.plan;
    const linked = ctx.currentPlan() ?? (link ? { id: link.id, status: link.status } : null);
    const planText = await letteringPlanText(guide, linked, fetchPlanText);
    const r = validatePanelGuide(guide, { template: s.template, layout: s.layout, plan: linked, artwork: s.library?.artwork, planText });
    if (r.errors.length) throw Error(`The guide does not fit this sheet: ${r.errors.slice(0, 3).join(' ')}${r.errors.length > 3 ? ` (and ${r.errors.length - 3} more)` : ''}`);
    ctx.setProject(attachPanelGuide(s.project, s.template, guide, { source: 'pasted' }));
    toast(`Panel guide attached${r.warnings.length ? `; ${r.warnings.length} note${r.warnings.length === 1 ? '' : 's'}: ${r.warnings[0]}` : ''}`);
  }

  // ---------- events ----------

  async function onClick(e) {
    const t = e.target.closest('button');
    if (!t) return false;
    const s = S();
    if (t.dataset.guideCopy) {
      const it = plan().items.find((x) => x.ids.includes(t.dataset.guideCopy));
      if (it) await copyText(itemPrompt(s.template, s.project, it, opts()), 'Prompt');
    } else if ('guideCopyAll' in t.dataset) await copyText(promptManifest(s.template, s.project, opts()), 'All prompts');
    else if ('guideCopyGuide' in t.dataset) { const { applied, ...g } = guideOf(s.project); await copyText(JSON.stringify(g, null, 1), 'Panel guide'); }
    else if (t.dataset.guideRequest) await request(t.dataset.guideRequest);
    else if (t.dataset.guideView) await viewRequest(t.dataset.guideView);
    else if ('guideAttach' in t.dataset) await attachPasted();
    else return false;
    return true;
  }
  async function onChange(e) {
    const t = e.target;
    if (t.id === 'guide-provider') { try { localStorage.setItem(PROVIDER_KEY, t.value); } catch { /* private mode keeps the default */ } ctx.rerender(); return true; }
    if (t.id === 'guide-import') { const files = [...t.files]; t.value = ''; if (files.length) await importInOrder(files); return true; }
    if (t.dataset?.guideAdd) {
      const file = t.files[0]; t.value = '';
      const it = plan().items.find((x) => x.ids.includes(t.dataset.guideAdd));
      if (file && it) await place([{ file, item: it }], it.kind === 'plate' ? 'Add the picture and split it' : 'Add artwork');
      return true;
    }
    return false;
  }

  return { overviewHtml, cardHtml, onClick, onChange, request, viewRequest, warmRequest, buildRequest };
}
