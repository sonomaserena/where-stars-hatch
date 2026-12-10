// The Library (M4c): registered artwork from the repository index, plus a personal layer kept on this device
// (favourites, tags, collections and derived crops). Registered masters are never altered: a derived crop is a
// rectangle on its source, named and linked to the source's path and SHA-256, and composing always reads the
// checksummed original. Repository facts and device-only items are labelled as such wherever they appear.
import { gridRects, cropKey, duplicateCrops, artworkStatus } from './batch.js';

const PAGE = 60;

export function createLibraryView(ctx) {
  const { $, esc, toast, store, STUDIO, REPO_ROOT } = ctx;
  const ui = { folder: '', q: '', show: 'all', limit: PAGE, detail: null, split: { rows: 2, cols: 3, trim: 0, gap: 0 } };
  const local = { fav: new Set(), tags: new Map(), collections: [], crops: [] };

  const href = (p) => new URL(p, STUDIO).href;
  const lib = () => ctx.library();
  const artOf = (path) => lib().artwork.find((a) => a.path === path);
  const isCrop = (id) => id?.startsWith('crop:');
  const cropOf = (id) => local.crops.find((c) => c.id === id);

  async function loadLocal() {
    try {
      const items = await store.listLibrary();
      local.fav = new Set(items.filter((i) => i.kind === 'fav').map((i) => i.path));
      local.tags = new Map(items.filter((i) => i.kind === 'tags').map((i) => [i.path, i.tags]));
      local.collections = items.filter((i) => i.kind === 'collection');
      local.crops = items.filter((i) => i.kind === 'crop');
    } catch (e) { local.error = e.message; }
  }

  // A crop drawn from its source's thumbnail: no new image files, and always the same rectangle as the source.
  function cropPreview(c, width = 180) {
    const a = artOf(c.source.path);
    const k = width / c.rect.w;
    const h = Math.round(c.rect.h * k);
    if (!a) return `<div class="cropthumb missing" style="width:${width}px;height:${h}px">source not in this build</div>`;
    return `<div class="cropthumb" role="img" aria-label="${esc(c.name)}" style="width:${width}px;height:${Math.min(h, 2 * width)}px;background-image:url('${esc(href(a.thumb))}');background-size:${(a.width * k).toFixed(1)}px auto;background-position:${(-c.rect.x * k).toFixed(1)}px ${(-c.rect.y * k).toFixed(1)}px"></div>`;
  }

  const tagsOf = (key) => local.tags.get(key) ?? [];
  const inCollection = (key) => local.collections.filter((c) => c.members.includes(key));

  function items() {
    const L = lib();
    const q = ui.q.trim().toLowerCase();
    const match = (text) => !q || q.split(/\s+/).every((w) => text.includes(w));
    if (ui.show === 'crops' || ui.show.startsWith('col:')) {
      const col = ui.show.startsWith('col:') ? local.collections.find((c) => c.id === ui.show.slice(4)) : null;
      const arts = col ? L.artwork.filter((a) => col.members.includes(a.path)) : [];
      const crops = col ? local.crops.filter((c) => col.members.includes(c.id)) : local.crops;
      return [...arts.map((a) => ({ type: 'art', a })), ...crops.map((c) => ({ type: 'crop', c }))]
        .filter((x) => match(x.type === 'art' ? `${x.a.code} ${x.a.title} ${x.a.path} ${tagsOf(x.a.path).join(' ')}`.toLowerCase() : `${x.c.name} ${x.c.source.path} ${tagsOf(x.c.id).join(' ')}`.toLowerCase()));
    }
    return L.artwork.filter((a) => (!ui.folder || a.folder === ui.folder)
      && (ui.show !== 'fav' || local.fav.has(a.path)) && (ui.show !== 'used' || a.usedBy?.length) && (ui.show !== 'register' || a.registerRefs?.length)
      && (ui.show !== 'dup' || a.duplicates?.length || a.similar?.length)
      && match(`${a.code ?? ''} ${a.title} ${a.path} ${tagsOf(a.path).join(' ')}`.toLowerCase())).map((a) => ({ type: 'art', a }));
  }

  function card(x) {
    if (x.type === 'crop') {
      const c = x.c;
      return `<button class="card crop" data-lib-crop="${esc(c.id)}">${cropPreview(c)}<span><strong>${esc(c.name)}</strong><span class="muted"> crop · this device</span></span></button>`;
    }
    const a = x.a;
    const tags = tagsOf(a.path);
    return `<button class="card" data-art="${esc(a.path)}"><img src="${esc(href(a.thumb))}" alt="" loading="lazy" decoding="async" width="180" height="${Math.round(180 * a.height / a.width)}"><span>${local.fav.has(a.path) ? '<b class="fav" title="Favourite">★</b> ' : ''}<strong>${esc(a.code ?? '')}</strong> ${esc(a.title)}${tags.length ? `<span class="chips">${tags.slice(0, 3).map((t) => `<i>${esc(t)}</i>`).join('')}</span>` : ''}</span></button>`;
  }

  // Filters redraw the grid only, so an open detail keeps its scroll position and anything half-typed.
  function render(withDetail = true) {
    const L = lib();
    if (!L) { $('library-grid').innerHTML = '<p class="muted">Loading…</p>'; return; }
    const folders = [...new Set(L.artwork.map((a) => a.folder))].sort();
    const sel = $('lib-folder');
    if (sel.options.length <= 1) sel.innerHTML = '<option value="">All folders</option>' + folders.map((f) => `<option>${esc(f)}</option>`).join('');
    sel.value = ui.folder;
    sel.disabled = ui.show === 'crops' || ui.show.startsWith('col:');
    const show = $('lib-show');
    show.innerHTML = [['all', 'All registered artwork'], ['fav', `Favourites (${local.fav.size})`], ['crops', `Crops on this device (${local.crops.length})`],
      ['used', 'Used in repository sheets'], ['register', 'Cited by the register'], ['dup', 'Duplicates to check'],
      ...local.collections.map((c) => [`col:${c.id}`, `Collection: ${c.name} (${c.members.length})`])].map(([v, t]) => `<option value="${esc(v)}" ${ui.show === v ? 'selected' : ''}>${esc(t)}</option>`).join('');
    const st = ctx.state();
    $('lib-pick').innerHTML = st.libPick ? `Choosing artwork for <strong>${esc(st.libPick)}</strong>. <button id="lib-cancel">Cancel</button>` : '';
    const list = items();
    const shown = list.slice(0, ui.limit);
    $('library-grid').innerHTML = (shown.map(card).join('') || `<p class="muted">${ui.show === 'crops' ? 'No crops yet. Open a multi-panel plate and choose Split into panels.' : ui.show === 'fav' ? 'No favourites yet. Open an artwork and tap Favourite.' : 'Nothing matches.'}</p>`)
      + (list.length > shown.length ? `<div class="more"><button id="lib-more">Show ${Math.min(PAGE, list.length - shown.length)} more (${list.length - shown.length} left)</button></div>` : '')
      + (local.error ? `<p class="warn">This device's library layer is unavailable: ${esc(local.error)}</p>` : '');
    if (withDetail && ui.detail) renderDetail(ui.detail);
  }

  // ---------- detail ----------

  function collectionsBlock(key) {
    const mine = inCollection(key);
    return `<h4>Collections <span class="muted">(this device)</span></h4>
      <div class="chips">${mine.map((c) => `<i>${esc(c.name)} <button class="lnk" data-col-remove="${esc(c.id)}" aria-label="Remove from ${esc(c.name)}">✕</button></i>`).join('') || '<span class="muted">In no collection.</span>'}</div>
      <div class="row"><select id="lib-col-add" aria-label="Add to collection"><option value="">Add to collection…</option>${local.collections.filter((c) => !c.members.includes(key)).map((c) => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join('')}<option value="__new">New collection…</option></select></div>`;
  }
  const tagsBlock = (key) => `<h4>Tags <span class="muted">(this device)</span></h4><div class="row"><input type="text" id="lib-tags" value="${esc(tagsOf(key).join(', '))}" placeholder="e.g. bark, moonlight, reference" style="flex:1" aria-label="Tags, separated by commas"><button id="lib-tags-save">Save tags</button></div>`;

  const panelName = (id) => id ? `the ${id.split('.').pop().replace(/-/g, ' ')} panel` : 'the selected panel';
  function useButton(label) {
    const st = ctx.state();
    const target = ctx.imageTarget();
    return `<button data-lib-use ${target ? '' : 'disabled title="Open a sheet and select an image panel first" data-why="Open a sheet and select the picture panel to fill first. Then come back here through Artwork → Choose from library."'} class="primary">${esc(label)} ${esc(panelName(target))}</button>`;
  }

  async function renderDetail(key) {
    ui.detail = key;
    const L = lib();
    const el = $('library-detail');
    el.classList.add('open');
    if (isCrop(key)) {
      const c = cropOf(key);
      if (!c) { el.innerHTML = '<p class="muted">This crop is no longer on this device.</p>'; return; }
      const dup = duplicateCrops(local.crops).filter((d) => d.crop === c.id || d.sameAs === c.id);
      el.innerHTML = `<button class="close ghost" data-close-detail>Close</button>${cropPreview(c, 300)}
        <h3>${esc(c.name)}</h3>
        <p class="muted">Derived crop on this device. The original stays intact; composing reads the checksummed source.</p>
        <div class="kv small"><div><span>Source</span><button class="lnk" data-art="${esc(c.source.path)}">${esc(c.source.path)}</button></div>
        <div><span>Rectangle</span>${c.rect.x}, ${c.rect.y} · ${c.rect.w} × ${c.rect.h} px of ${c.source.width} × ${c.source.height}</div>
        <div><span>Source SHA-256</span>${esc(c.source.sha256.slice(0, 16))}…${artOf(c.source.path)?.sha256 === c.source.sha256 ? ' · matches the registered file' : ' · <span class="warn">does not match the registered file now</span>'}</div>
        <div><span>Made</span>${esc(c.origin ?? '')} · ${esc(new Date(c.createdAt).toLocaleString())}</div></div>
        ${dup.length ? `<p class="warn">Same rectangle as ${dup.map((d) => esc(cropOf(d.crop === c.id ? d.sameAs : d.crop)?.name ?? '')).join(', ')}.</p>` : ''}
        ${tagsBlock(c.id)}${collectionsBlock(c.id)}
        <div class="row">${useButton('Use in')}<button class="ghost" data-crop-delete>Delete crop</button></div>`;
      return;
    }
    const a = artOf(key);
    if (!a) return;
    const s = artworkStatus(a, L);
    let localUse = [];
    try { localUse = await store.draftsUsingSource(a.sha256); } catch { /* storage unavailable: shown as unknown */ }
    if (ui.detail !== key) return;
    const crops = local.crops.filter((c) => c.source.path === a.path);
    const sp = ui.split;
    let grid = [];
    try { grid = gridRects(a.width, a.height, sp); } catch { /* reported below */ }
    el.innerHTML = `<button class="close ghost" data-close-detail>Close</button>
      <div class="splitview"><img src="${esc(href(a.thumb))}" alt="${esc(a.title)}">${ui.splitOpen ? grid.map((r) => `<span style="left:${(100 * r.x / a.width).toFixed(2)}%;top:${(100 * r.y / a.height).toFixed(2)}%;width:${(100 * r.w / a.width).toFixed(2)}%;height:${(100 * r.h / a.height).toFixed(2)}%">${r.name}</span>`).join('') : ''}</div>
      <h3>${local.fav.has(a.path) ? '<b class="fav">★</b> ' : ''}${esc(a.code ?? '')} ${esc(a.title)}</h3>
      <div class="row">${useButton('Use whole image in')}<button id="lib-fav">${local.fav.has(a.path) ? 'Remove favourite' : 'Favourite'}</button></div>
      <h4>Status <span class="muted">(repository records)</span></h4>
      <div class="kv small">
        <div><span>Approval</span>${esc(s.verdict)}</div>
        ${s.produced.map((p) => `<div><span>Made for</span><button class="lnk" data-lib-assignment="${esc(p.assignment)}">${esc(p.assignment)}</button> · plan ${esc(p.plan ?? '?')}${p.agent ? ` · agent review: ${esc(p.agent)}` : ''}</div>`).join('')}
        ${s.plans.length ? `<div><span>Plans for ${esc(a.code)}</span>${s.plans.map((p) => `<button class="lnk" data-open-plan="${esc(p.id)}">${esc(p.id)}</button> ${esc(p.status)}`).join(', ')} <span class="muted">(plan approval is not artwork approval)</span></div>` : ''}
        ${s.registerRefs.length ? `<div><span>Register</span>${s.registerRefs.slice(0, 8).map((r) => r.kind === 'asset' ? `<button class="lnk" data-lib-asset="${esc(r.id)}">${esc(r.id)}</button>` : r.kind === 'assignment' ? `<button class="lnk" data-lib-assignment="${esc(r.id)}">${esc(r.id)}</button>` : esc(r.id)).join(', ')}${s.registerRefs.length > 8 ? ` and ${s.registerRefs.length - 8} more` : ''}</div>` : ''}
        <div><span>Used in</span>${a.usedBy?.length ? a.usedBy.map((p) => `<button class="lnk" data-repo-project="${esc(p)}">${esc(p.split('/').pop())}</button>`).join(', ') + ' <span class="muted">(repository)</span>' : 'no repository sheet'}${localUse.length ? ` · ${localUse.map((d) => `<button class="lnk" data-draft="${esc(d.id)}">${esc(d.title)}</button>`).join(', ')} <span class="muted">(this device)</span>` : ''}</div>
        ${a.duplicates?.length ? `<div><span>Duplicate</span><span class="warn">Identical bytes at ${a.duplicates.map(esc).join(', ')}</span></div>` : ''}
        ${a.similar?.length ? `<div><span>Looks similar</span>${a.similar.map((p) => `<button class="lnk" data-art="${esc(p)}">${esc(p.split('/').pop())}</button>`).join(', ')} <span class="muted">(visual hash: check by eye)</span></div>` : ''}
      </div>
      <h4>Provenance</h4>
      <div class="kv small"><div><span>Path</span>${esc(a.path)}</div><div><span>Original name</span>${esc(a.origin?.originalName ?? 'not recorded')} · ${esc(a.origin?.manifest ?? '')}</div>
        <div><span>File</span>${a.width} × ${a.height} · ${(a.bytes / 1e6).toFixed(2)} MB</div><div><span>SHA-256</span>${esc(a.sha256.slice(0, 24))}…</div></div>
      <div class="row"><a class="filebtn" href="${esc(new URL(a.path, REPO_ROOT).href)}" target="_blank" rel="noopener">Open full image</a></div>
      ${tagsBlock(a.path)}${collectionsBlock(a.path)}
      <details class="splitbox" ${ui.splitOpen ? 'open' : ''}><summary><b>Split into panels</b> <span class="muted">for multi-panel plates</span></summary>
        <p class="muted">Cuts equal cells as derived crops on this device. The registered file is not changed. Adjust any crop afterwards in the slot's crop editor.</p>
        <div class="row wrap"><label>Rows <input type="number" id="sp-rows" min="1" max="12" value="${sp.rows}" style="width:60px"></label><label>Columns <input type="number" id="sp-cols" min="1" max="12" value="${sp.cols}" style="width:60px"></label>
          <label>Trim edges % <input type="number" id="sp-trim" min="0" max="25" step="0.5" value="${(sp.trim * 100).toFixed(1).replace(/\.0$/, '')}" style="width:64px"></label><label>Gutter px <input type="number" id="sp-gap" min="0" max="200" value="${sp.gap}" style="width:64px"></label></div>
        <p class="muted">${grid.length ? `${grid.length} cells of about ${grid[0].w} × ${grid[0].h} px.` : '<span class="warn">Cells too small; use fewer rows or columns.</span>'}</p>
        <div class="row wrap"><button id="sp-save" ${grid.length ? '' : 'disabled'}>Save ${grid.length} crops to this device</button><button id="sp-place" ${grid.length && ctx.imageTarget() ? '' : 'disabled title="Open a sheet and select the first image panel to fill" data-why="Open a sheet and select the first empty picture panel to fill, then come back to this plate."'}>Place in order from ${esc(panelName(ctx.imageTarget()))}</button></div>
      </details>
      ${crops.length ? `<h4>Crops from this image <span class="muted">(this device)</span></h4><div class="cropgrid">${crops.map((c) => `<button class="card crop" data-lib-crop="${esc(c.id)}">${cropPreview(c, 110)}<span>${esc(c.name.split(' · ').pop())}</span></button>`).join('')}</div>` : ''}`;
  }

  // ---------- actions ----------

  async function setTags(key, text) {
    const tags = [...new Set(text.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean))].slice(0, 20);
    if (tags.length) await store.putLibrary({ id: `tags:${key}`, kind: 'tags', path: key, tags }); else await store.deleteLibrary(`tags:${key}`);
    local.tags.set(key, tags);
    toast(tags.length ? `Tags saved: ${tags.join(', ')}` : 'Tags cleared');
  }
  async function toggleFav(path) {
    if (local.fav.has(path)) { await store.deleteLibrary(`fav:${path}`); local.fav.delete(path); }
    else { await store.putLibrary({ id: `fav:${path}`, kind: 'fav', path }); local.fav.add(path); }
  }
  async function addToCollection(key, colId) {
    let col = local.collections.find((c) => c.id === colId);
    if (colId === '__new') {
      const name = (prompt('Name the new collection') ?? '').trim();
      if (!name) return;
      col = { id: 'col:' + Date.now().toString(36), kind: 'collection', name, members: [] };
      local.collections.push(col);
    }
    if (!col || col.members.includes(key)) return;
    col.members = [...col.members, key];
    await store.putLibrary(col);
    toast(`Added to ${col.name}`);
  }
  async function removeFromCollection(key, colId) {
    const col = local.collections.find((c) => c.id === colId);
    if (!col) return;
    col.members = col.members.filter((m) => m !== key);
    await store.putLibrary(col);
  }

  function makeCrops(a) {
    const existing = new Set(local.crops.map(cropKey));
    const cells = gridRects(a.width, a.height, ui.split);
    const made = [], same = [];
    for (const r of cells) {
      const c = { id: `crop:${a.sha256.slice(0, 10)}:${r.x}-${r.y}-${r.w}-${r.h}`, kind: 'crop', name: `${a.code ?? ''} ${a.title} · ${r.name}`.trim(),
        source: { path: a.path, sha256: a.sha256, width: a.width, height: a.height }, rect: { x: r.x, y: r.y, w: r.w, h: r.h },
        origin: `split ${ui.split.rows} × ${ui.split.cols}${ui.split.trim ? `, trim ${(ui.split.trim * 100).toFixed(1)}%` : ''}${ui.split.gap ? `, gutter ${ui.split.gap}px` : ''}` };
      if (existing.has(cropKey(c))) same.push(local.crops.find((x) => cropKey(x) === cropKey(c))); else made.push(c);
    }
    return { cells, made, same };
  }

  async function saveCrops(list) {
    for (const c of list) { await store.putLibrary(c); local.crops.push(c); }
  }

  function bind() {
    $('lib-folder').addEventListener('change', (e) => { ui.folder = e.target.value; ui.limit = PAGE; render(false); });
    $('lib-search').addEventListener('input', (e) => { ui.q = e.target.value; ui.limit = PAGE; render(false); });
    $('lib-show').addEventListener('change', (e) => { ui.show = e.target.value; ui.limit = PAGE; render(false); });
    const view = $('view-library');
    view.addEventListener('click', async (e) => {
      const t = e.target.closest('button,a');
      if (!t) return;
      try {
        if (t.id === 'lib-more') { ui.limit += PAGE; render(false); return; }
        if (t.dataset.closeDetail !== undefined) { ui.detail = null; return; }
        if (t.dataset.libCrop) { ui.splitOpen = false; await renderDetail(t.dataset.libCrop); return; }
        if (t.dataset.art && t.closest('#view-library')) { e.stopPropagation(); ui.splitOpen = false; await renderDetail(t.dataset.art); return; }
        if (t.dataset.libAsset) { ctx.openAsset(t.dataset.libAsset); return; }
        if (t.dataset.libAssignment) { ctx.openAssignment(t.dataset.libAssignment); return; }
        const key = ui.detail;
        if (t.id === 'lib-fav') { await toggleFav(key); render(); return; }
        if (t.id === 'lib-tags-save') { await setTags(key, $('lib-tags').value); render(); return; }
        if (t.dataset.colRemove) { await removeFromCollection(key, t.dataset.colRemove); render(); return; }
        if (t.dataset.cropDelete !== undefined) {
          if (!confirm('Delete this crop from this device? The registered artwork is not affected.')) return;
          await store.deleteLibrary(key);
          local.crops = local.crops.filter((c) => c.id !== key);
          for (const col of local.collections.filter((c) => c.members.includes(key))) await removeFromCollection(key, col.id);
          ui.detail = null; $('library-detail').classList.remove('open'); $('library-detail').innerHTML = '<p class="muted">Crop deleted.</p>'; render(); return;
        }
        if (t.dataset.libUse !== undefined) {
          if (isCrop(key)) { const c = cropOf(key); await ctx.useArtwork(c.source.path, undefined, { rect: c.rect, name: c.name }); }
          else await ctx.useArtwork(key);
          return;
        }
        if (t.id === 'sp-save' || t.id === 'sp-place') {
          const a = artOf(key);
          const { cells, made, same } = makeCrops(a);
          await saveCrops(made);
          if (t.id === 'sp-save') { toast(`${made.length} crop${made.length === 1 ? '' : 's'} saved${same.length ? `; ${same.length} already existed` : ''}`); render(); return; }
          const all = cells.map((r) => local.crops.find((c) => c.source.sha256 === a.sha256 && c.rect.x === r.x && c.rect.y === r.y && c.rect.w === r.w && c.rect.h === r.h));
          await ctx.fillFromCrops(all);
          return;
        }
      } catch (err) { toast(err.message); }
    });
    view.addEventListener('change', async (e) => {
      const t = e.target;
      try {
        if (t.id === 'lib-col-add' && t.value) { await addToCollection(ui.detail, t.value); render(); }
        if (['sp-rows', 'sp-cols', 'sp-trim', 'sp-gap'].includes(t.id)) {
          ui.split = { rows: Number($('sp-rows').value) || 1, cols: Number($('sp-cols').value) || 1, trim: (Number($('sp-trim').value) || 0) / 100, gap: Number($('sp-gap').value) || 0 };
          ui.splitOpen = true; await renderDetail(ui.detail);
        }
      } catch (err) { toast(err.message); }
    });
    view.addEventListener('toggle', (e) => { if (e.target.classList?.contains('splitbox')) { const was = ui.splitOpen; ui.splitOpen = e.target.open; if (was !== ui.splitOpen) renderDetail(ui.detail); } }, true);
  }

  return {
    bind, render, loadLocal,
    async show() { await loadLocal(); render(); },
    async openArtwork(path) { await loadLocal(); render(); ui.splitOpen = false; await renderDetail(path); },
    crops: () => local.crops, collections: () => local.collections, ui,
  };
}
