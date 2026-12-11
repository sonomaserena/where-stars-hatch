// Layout compiler: a declarative layout (pages > rows > sections > panels) plus the shared design
// tokens and a project's layout options -> a concrete template (slots, decor, baselines, coverage)
// that compose.js renders. Geometry is computed, so optional sections, panel counts and row weights
// reflow the page without hand-placed coordinates. Deterministic and environment-free.

export const LAYOUT_FORMAT = 'wsh-studio-layout';
export const LAYERS = ['background', 'frame', 'rules', 'art', 'swatches', 'annotations', 'labels', 'headings'];

const r2 = (n) => Math.round(n * 100) / 100;
const box = (x, y, w, h) => ({ x: r2(x), y: r2(y), w: r2(w), h: r2(h) });

export function themeFromTokens(tokens) {
  return {
    background: { center: tokens.colors.parchmentCenter, edge: tokens.colors.parchmentEdge },
    colors: tokens.colors,
    fonts: tokens.fonts,
    styles: tokens.type,
    radii: tokens.radii,
  };
}

// Resolve repeat sections and counts into concrete panel lists. A panel or repeat marked lettering: true may
// carry exact, plan-approved text inside its picture (a wordmark, a menu); every other picture stays unlettered.
export function sectionPanels(section, options = {}) {
  if (section.panels) return section.panels.map((p) => ({ span: 1, role: 'art', required: true, ...p }));
  if (section.repeat) {
    const r = section.repeat;
    const n = clamp(options.counts?.[section.id] ?? r.default, r.min, r.max);
    return Array.from({ length: n }, (_, i) => ({ id: `${r.prefix}-${i + 1}`, label: r.label ? `${r.label} ${i + 1}` : '', sublabel: r.sublabel ?? '', role: r.role ?? 'detail', required: i < r.min, span: r.span ?? 1, ...(r.lettering ? { lettering: true } : {}) }));
  }
  return [];
}

const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, Math.round(n)));

export function compileLayout(layout, tokens, options = {}) {
  if (layout.format !== LAYOUT_FORMAT) throw Error('Not a Studio layout');
  const P = tokens.page;
  const W = P.width, H = P.height;
  const hiddenSections = new Set(options.hiddenSections ?? []);
  const hiddenPages = new Set(options.hiddenPages ?? []);
  const slots = [];
  const decor = [];
  const baselines = {};
  const coverage = [];
  const pages = layout.pages.filter((p) => !(p.optional && hiddenPages.has(p.id)));
  const family = layout.header?.family ?? 'CELESTIAL FOLKCRAFT';

  pages.forEach((page, pageIndex) => {
    const pg = page.id;
    const add = (s) => slots.push({ page: pg, ...s });
    const deco = (d) => decor.push({ page: pg, ...d });
    const shared = pageIndex === 0 ? undefined : (id) => `${pages[0].id}.${id}`;
    const text = (id, layer, style, b, def, extra = {}) => add({ id: `${pg}.${id}`, kind: 'text', layer, style, anchor: 'middle', box: b, default: def, ...(shared && extra.share ? { contentFrom: shared(id) } : {}), ...extra.slot });

    // Frame, corners and header.
    const fi = P.frameInset;
    deco({ layer: 'frame', type: 'rect', x: fi, y: fi, w: W - 2 * fi, h: H - 2 * fi, r: 6, stroke: 'border', width: 1.6 });
    deco({ layer: 'frame', type: 'rect', x: fi + 5, y: fi + 5, w: W - 2 * fi - 10, h: H - 2 * fi - 10, r: 4, stroke: 'border', width: 0.6, opacity: 0.55 });
    for (const [x, y, sx, sy] of [[fi + 6, fi + 6, 1, 1], [W - fi - 6, fi + 6, -1, 1], [fi + 6, H - fi - 6, 1, -1], [W - fi - 6, H - fi - 6, -1, -1]]) {
      deco({ layer: 'frame', type: 'sprig', x, y, sx, sy, size: sy > 0 ? tokens.ornament.sprigSize : tokens.ornament.footerSprigSize });
    }
    text('header.brand', 'headings', 'brand', box(W / 2 - 300, 20, 600, 18), 'WHERE STARS HATCH', { share: true });
    deco({ layer: 'frame', type: 'star', cx: W / 2 - 150, cy: 29, size: 6, stroke: 'ink', width: 0.9 });
    deco({ layer: 'frame', type: 'star', cx: W / 2 + 150, cy: 29, size: 6, stroke: 'ink', width: 0.9 });
    text('header.title', 'headings', 'title', box(W / 2 - 520, 33, 1040, 51), layout.header?.title ?? '[Asset ID] — [Asset Name]', { share: true });
    text('header.kicker', 'headings', 'kicker', box(W / 2 - 420, 84, 840, 15), `PRODUCTION CONCEPT SHEET · ${family}`, { share: true });
    const ruleY = P.headerHeight + 12;
    deco({ layer: 'rules', type: 'orule', x1: P.margin, x2: W - P.margin, y: ruleY });
    if (page.title) text('header.page', 'headings', 'pageTitle', box(P.margin, ruleY - 22, 360, 18), page.title, { slot: { anchor: 'start' } });

    // Footer.
    const fy = H - fi - P.footerHeight - 4;
    deco({ layer: 'rules', type: 'line', x1: P.margin, x2: W - P.margin, y1: fy, y2: fy, stroke: 'rule', width: 0.6, opacity: 0.7 });
    text('footer.status', 'headings', 'footer', box(W / 2 - 330, fy + 9, 660, 16), '[ASSET CODE] · [REVISION] · [STATUS]', { share: true });
    text('footer.template', 'headings', 'footer', box(P.margin + P.cornerClear, fy + 9, 360, 16), `${layout.id.toUpperCase()} R${layout.revision}`, { slot: { anchor: 'start' } });
    text('footer.page', 'headings', 'footer', box(W - P.margin - P.cornerClear - 200, fy + 9, 200, 16), `PAGE ${pageIndex + 1} OF ${pages.length}`, { slot: { anchor: 'end' } });

    // Content area.
    let cx0 = P.margin, cx1 = W - P.margin;
    const cy0 = ruleY + 14, cy1 = fy - 10;
    if (page.sidebar) {
      const sw = page.sidebar.width;
      let y = cy0;
      for (const b of page.sidebar.blocks) {
        if (b.kind === 'divider') { deco({ layer: 'rules', type: 'orule', x1: cx0 + 4, x2: cx0 + sw - 8, y: y + 8, small: true }); y += 18; continue; }
        const style = b.kind === 'heading' ? 'sideHeading' : 'body';
        const h = b.height ?? (b.kind === 'heading' ? 24 : 120);
        add({ id: `${pg}.sidebar.${b.id}`, kind: 'text', layer: b.kind === 'heading' ? 'headings' : 'labels', style, anchor: 'start', valign: 'top', box: box(cx0, y, sw - 6, h), default: b.default ?? '', ...(b.kind === 'heading' ? {} : { wrap: true }) });
        y += h + 8;
      }
      deco({ layer: 'rules', type: 'line', x1: cx0 + sw + P.sidebarGap / 2, x2: cx0 + sw + P.sidebarGap / 2, y1: cy0, y2: cy1, stroke: 'dash', dash: '4 5' });
      cx0 += sw + P.sidebarGap;
    }

    const rows = page.rows.map((row) => ({ ...row, sections: row.sections.filter((s) => !(s.optional && hiddenSections.has(s.id))) })).filter((r) => r.sections.length);
    const weights = rows.map((r) => options.rowWeights?.[r.id] ?? r.weight ?? 1);
    const avail = cy1 - cy0 - P.sectionGap * (rows.length - 1);
    const heights = rowHeights(weights, rows.map((r) => Math.max(...r.sections.map((sec) => sectionMinHeight(sec, tokens)))), avail);
    let y = cy0;
    rows.forEach((row, ri) => {
      const rh = heights[ri];
      if (ri > 0) deco({ layer: 'rules', type: 'line', x1: cx0, x2: cx1, y1: y - P.sectionGap / 2, y2: y - P.sectionGap / 2, stroke: 'rule', width: 0.9 });
      const spans = row.sections.map((s) => s.span ?? Math.max(1, sectionPanels(s, options).reduce((a, p) => a + p.span, 0) || (s.swatches ? Math.ceil((options.counts?.[s.id] ?? s.swatches.default) / 2) : 2)));
      const spanTotal = spans.reduce((a, b) => a + b, 0);
      const secGap = P.gutter * 2;
      const rowW = cx1 - cx0 - secGap * (row.sections.length - 1);
      let x = cx0;
      row.sections.forEach((sec, si) => {
        const sw = rowW * spans[si] / spanTotal;
        if (si > 0) deco({ layer: 'rules', type: 'line', x1: x - secGap / 2, x2: x - secGap / 2, y1: y + 4, y2: y + rh - 4, stroke: 'dash', dash: '4 5' });
        compileSection(sec, pg, box(x, y, sw, rh), tokens, options, { add, deco, baselines, coverage });
        x += sw + secGap;
      });
      y += rh + P.sectionGap;
    });
  });

  return {
    format: 'wsh-studio-template', id: layout.id, revision: layout.revision, title: layout.title, category: layout.category,
    coverageKey: layout.coverageKey, compiledFrom: LAYOUT_FORMAT, allowEmpty: true, tokensRevision: tokens.revision,
    minTextSize: tokens.minTextSize, options: normalizeOptions(options),
    canvas: { width: W, height: H }, pages: pages.map((p) => ({ id: p.id, title: p.title ?? p.id })),
    layers: LAYERS, baselines, theme: themeFromTokens(tokens), coverage, decor, slots,
  };
}

// The least height a section needs: its title, captions and the smallest useful art or chips.
function sectionMinHeight(sec, tokens) {
  const base = tokens.sectionTitleHeight + 4 + (sec.frame ? 10 : 0);
  if (sec.swatches) return base + tokens.swatch.minChip + 40;
  if (sec.notes) return base + 40;
  const c = tokens.caption;
  return base + c.gap + c.labelHeight + c.sublabelHeight + tokens.minArtHeight;
}

// Share the available height by weight, but never squeeze a row below its minimum.
export function rowHeights(weights, mins, avail) {
  const fixed = new Set();
  for (;;) {
    const freeW = weights.reduce((a, w, i) => a + (fixed.has(i) ? 0 : w), 0);
    const freeH = avail - mins.reduce((a, m, i) => a + (fixed.has(i) ? m : 0), 0);
    const h = weights.map((w, i) => (fixed.has(i) ? mins[i] : freeH * w / freeW));
    const under = h.findIndex((x, i) => !fixed.has(i) && x < mins[i]);
    if (under < 0) return h;
    fixed.add(under);
  }
}

function normalizeOptions(o) {
  const out = {};
  if (o.hiddenSections?.length) out.hiddenSections = [...o.hiddenSections].sort();
  if (o.hiddenPages?.length) out.hiddenPages = [...o.hiddenPages].sort();
  if (o.counts && Object.keys(o.counts).length) out.counts = { ...o.counts };
  if (o.rowWeights && Object.keys(o.rowWeights).length) out.rowWeights = { ...o.rowWeights };
  return out;
}

// What a layout lets a project change: optional sections and pages, repeat counts, row weights.
export function layoutControls(layout) {
  const sections = [], pages = [], counts = [], rows = [];
  for (const page of layout.pages) {
    if (page.optional) pages.push({ id: page.id, title: page.title ?? page.id });
    for (const row of page.rows) {
      rows.push({ id: row.id, page: page.id, weight: row.weight ?? 1 });
      for (const s of row.sections) {
        if (s.optional) sections.push({ id: s.id, page: page.id, title: s.title });
        const r = s.repeat ?? s.swatches;
        if (r) counts.push({ id: s.id, page: page.id, title: s.title, min: r.min, max: r.max, default: r.default });
      }
    }
  }
  return { sections, pages, counts, rows };
}

function compileSection(sec, pg, b, tokens, options, ctx) {
  const id = `${pg}.${sec.id}`;
  const th = tokens.sectionTitleHeight;
  if (sec.frame) {
    // A framed section keeps its border inside its own box, then insets its content.
    ctx.deco({ layer: 'rules', type: 'rect', x: b.x, y: b.y - 2, w: b.w, h: b.h + 2, r: tokens.radii.detailBox, stroke: 'border', width: 0.9 });
    b = { x: b.x + 10, y: b.y + 4, w: b.w - 20, h: b.h - 10 };
  }
  const cap = tokens.caption;
  ctx.add({ id: `${id}.title`, kind: 'text', layer: 'headings', style: 'section', anchor: 'start', box: { x: b.x, y: b.y, w: b.w * (sec.note ? 0.58 : 1), h: 20 }, default: sec.title ?? '', section: sec.id });
  if (sec.note) ctx.add({ id: `${id}.note`, kind: 'text', layer: 'headings', style: 'sectionNote', anchor: 'end', box: { x: b.x + b.w * 0.58, y: b.y + 2, w: b.w * 0.42, h: 18 }, default: sec.note, section: sec.id });
  ctx.deco({ layer: 'rules', type: 'line', x1: b.x, x2: b.x + b.w, y1: b.y + th - 3, y2: b.y + th - 3, stroke: 'rule', width: 0.6, opacity: 0.8 });
  const inner = { x: b.x, y: b.y + th + 4, w: b.w, h: b.h - th - 4 };

  if (sec.swatches) {
    const s = sec.swatches;
    const n = clamp(options.counts?.[sec.id] ?? s.default, s.min, s.max);
    const g = tokens.page.gutter;
    const textH = 40;
    // Choose the column count that gives the largest chips in the space available.
    const fit = (cols) => {
      const rows = Math.ceil(n / cols);
      const cellW = (inner.w - g * (cols - 1)) / cols;
      const cellH = (inner.h - g * (rows - 1)) / rows;
      return { cols, rows, cellW, cellH, chip: Math.min(cellW - 6, cellH - textH, tokens.swatch.maxChip) };
    };
    let best = fit(1);
    for (let k = 2; k <= n; k++) { const f = fit(k); if (f.chip > best.chip + 0.5) best = f; }
    const { cols, cellW, cellH } = best;
    const chip = Math.max(tokens.swatch.minChip, best.chip);
    const ids = [];
    for (let i = 0; i < n; i++) {
      const c = i % cols, r = Math.floor(i / cols);
      const cx = inner.x + c * (cellW + g) + (cellW - chip) / 2;
      const cy = inner.y + r * (cellH + g) + (cellH - chip - textH) / 2;
      const sid = `${id}.swatch-${i + 1}`;
      ids.push(sid);
      ctx.add({ id: sid, kind: 'swatch', layer: 'swatches', box: box(cx, cy, chip, chip + textH), default: { name: s.names?.[i] ?? `SWATCH ${i + 1}` }, section: sec.id, required: i < s.min });
    }
    ctx.coverage.push({ id: sec.id, page: pg, label: sec.title, slots: ids.slice(0, s.min), optional: !!sec.optional });
    return;
  }
  if (sec.notes) {
    ctx.add({ id: `${id}.text`, kind: 'text', layer: 'labels', style: 'body', anchor: 'start', valign: 'top', wrap: true, box: box(inner.x, inner.y, inner.w, inner.h), default: sec.notes, section: sec.id });
    return;
  }

  const panels = sectionPanels(sec, options);
  const hasSub = panels.some((p) => p.sublabel);
  const capH = cap.gap + cap.labelHeight + (hasSub ? cap.sublabelHeight : 0);
  const g = tokens.page.gutter;
  const spanTotal = panels.reduce((a, p) => a + p.span, 0);
  const artH = inner.h - capH;
  const unit = (inner.w - g * (panels.length - 1)) / spanTotal;
  if (sec.baseline) ctx.baselines[id] = r2(inner.y + artH - 10);
  let x = inner.x;
  const ids = [];
  for (const p of panels) {
    const w = unit * p.span;
    const sid = `${id}.${p.id}`;
    ids.push({ sid, required: p.required });
    const placeholder = `${p.role === 'diagram' ? 'Diagram' : p.role === 'detail' ? 'Detail' : 'Artwork'}${p.label ? ' · ' + p.label.replace(/\n/g, ' ') : ''}`;
    ctx.add({ id: sid, kind: 'image', layer: 'art', role: p.role, box: box(x, inner.y, w, artH), placeholder, section: sec.id, required: p.required, ...(p.lettering ? { lettering: true } : {}), ...(sec.baseline ? { baseline: id } : {}) });
    ctx.add({ id: `${sid}.label`, kind: 'text', layer: 'labels', style: 'label', anchor: 'middle', box: box(x - g / 2, inner.y + artH + cap.gap, w + g, cap.labelHeight), default: p.label ?? '', section: sec.id });
    if (hasSub) ctx.add({ id: `${sid}.sublabel`, kind: 'text', layer: 'labels', style: 'sublabel', anchor: 'middle', box: box(x - g / 2, inner.y + artH + cap.gap + cap.labelHeight, w + g, cap.sublabelHeight), default: p.sublabel ?? '', section: sec.id });
    x += w + g;
  }
  ctx.coverage.push({ id: sec.id, page: pg, label: sec.title, slots: ids.filter((i) => i.required).map((i) => i.sid), optional: !!sec.optional });
}
