// The Studio's single renderer: template + project + source metadata -> one SVG string.
// Pure and environment-free, so the browser preview, the exports and the Node tests share it.
// Every slot renders into its own <g data-slot> group whose markup depends only on that slot's
// template entry, its assignment and the metadata of the source it uses.

export const STYLE_KEYS = ['title', 'sideTitle', 'brand', 'brandSmall', 'heading', 'headingNote',
  'label', 'sublabel', 'tiny', 'body', 'annotation'];

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const num = (n) => (Math.round(n * 1000) / 1000).toString();
const safeId = (s) => String(s).replace(/[^A-Za-z0-9_-]/g, '_');

export function themeColor(theme, key) {
  if (typeof key !== 'string') return '#000000';
  if (key.startsWith('#')) return key;
  return theme.colors[key] ?? '#000000';
}

// Geometry for an image slot. Exported so the app and tests use the same arithmetic.
export function placeImage(slot, assignment, template) {
  const box = slot.box;
  const crop = assignment.crop;
  const fit = assignment.fit ?? 'contain';
  const zoom = assignment.zoom ?? 1;
  const base = fit === 'cover' ? Math.max(box.w / crop.w, box.h / crop.h) : Math.min(box.w / crop.w, box.h / crop.h);
  const s = base * zoom;
  const w = crop.w * s;
  const h = crop.h * s;
  let x = box.x + (box.w - w) / 2;
  let y;
  const baseline = slot.baseline ? template.baselines[slot.baseline] : undefined;
  if (baseline !== undefined && Number.isFinite(assignment.groundY)) {
    y = baseline - (assignment.groundY - crop.y) * s;
  } else if (fit === 'cover' || assignment.align === 'center') {
    y = box.y + (box.h - h) / 2;
  } else {
    y = box.y + box.h - h; // bottom-align when no ground line is given
  }
  x += assignment.offset?.x ?? 0;
  y += assignment.offset?.y ?? 0;
  return { x, y, w, h, scale: s };
}

function imageMarkup(slot, a, template, sources, gid) {
  const src = sources[a.source];
  if (!src) return `<rect x="${slot.box.x}" y="${slot.box.y}" width="${slot.box.w}" height="${slot.box.h}" fill="none" stroke="#C0392B" stroke-dasharray="4 3" data-missing="${esc(a.source)}"/>`;
  const p = placeImage(slot, a, template);
  const c = a.crop;
  const b = slot.box;
  const f = a.feather ?? 0;
  const mask = f > 0
    ? `<mask id="mask-${gid}" maskUnits="userSpaceOnUse" x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}"><rect x="${num(b.x + f)}" y="${num(b.y + f)}" width="${num(b.w - 2 * f)}" height="${num(b.h - 2 * f)}" fill="#fff" filter="url(#feather-${gid})"/></mask>` +
      `<filter id="feather-${gid}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${num(f / 2)}"/></filter>`
    : '';
  return `<clipPath id="clip-${gid}"><rect x="${num(b.x)}" y="${num(b.y)}" width="${num(b.w)}" height="${num(b.h)}"/></clipPath>` + mask +
    `<g clip-path="url(#clip-${gid})"${f > 0 ? ` mask="url(#mask-${gid})"` : ''}><svg x="${num(p.x)}" y="${num(p.y)}" width="${num(p.w)}" height="${num(p.h)}" viewBox="${c.x} ${c.y} ${c.w} ${c.h}" preserveAspectRatio="none" overflow="hidden">` +
    `<use href="#src-${safeId(a.source)}"/></svg></g>`;
}

function textAttrs(style, theme) {
  const st = theme.styles[style];
  if (!st) throw Error('Unknown text style ' + style);
  const fam = theme.fonts[st.font];
  return { st, attrs: `font-family="${esc(fam)}" font-size="${st.size}" font-weight="${st.weight ?? 400}"` +
    (st.italic ? ' font-style="italic"' : '') + (st.tracking ? ` letter-spacing="${st.tracking}"` : '') +
    ` fill="${themeColor(theme, st.color)}" style="font-variant-numeric:lining-nums"` };
}

// Deterministic word wrap for paragraph slots, from an estimate of glyph widths. The page measures
// the real rendering afterwards and flags any line that still overflows.
const GLYPH = (ch) => /[A-Z]/.test(ch) ? 0.64 : /[mw]/.test(ch) ? 0.7 : /[ilj.,;:'!|]/.test(ch) ? 0.27 : ch === ' ' ? 0.25 : /[0-9]/.test(ch) ? 0.5 : 0.45;
export function estimateWidth(text, st) {
  let w = 0;
  for (const ch of text) w += GLYPH(ch) * st.size + (st.tracking ?? 0);
  return w;
}
export function wrapText(text, width, st) {
  const out = [];
  for (const para of String(text).split('\n')) {
    let line = '';
    for (const word of para.split(/\s+/).filter(Boolean)) {
      const next = line ? line + ' ' + word : word;
      if (line && estimateWidth(next, st) > width) { out.push(line); line = word; } else line = next;
    }
    out.push(line);
  }
  return out;
}

function textMarkup(slot, a, theme) {
  const { st, attrs } = textAttrs(slot.style, theme);
  const lines = slot.wrap ? wrapText(a.text ?? '', slot.box.w, st) : String(a.text ?? '').split('\n');
  const lh = st.lineHeight ?? Math.round(st.size * 1.2);
  const anchor = slot.anchor ?? 'middle';
  const b = slot.box;
  const x = anchor === 'middle' ? b.x + b.w / 2 : anchor === 'end' ? b.x + b.w : b.x;
  const block = lh * (lines.length - 1) + st.size;
  const top = slot.valign === 'top' ? b.y : b.y + (b.h - block) / 2;
  const first = top + st.size * 0.8; // alphabetic baseline of the first line, from the em box
  const tspans = lines.map((l, i) => `<tspan x="${num(x)}" y="${num(first + i * lh)}">${esc(l)}</tspan>`).join('');
  return `<text ${attrs} text-anchor="${anchor}" data-box="${b.x} ${b.y} ${b.w} ${b.h}">${tspans}</text>`;
}

function swatchMarkup(slot, a, template, sources, theme, gid) {
  const b = slot.box;
  const chip = b.w;
  const hex = String(a.hex).toUpperCase();
  const band = Math.round(chip * 0.32);
  let tex = '';
  const src = a.texture && sources[a.texture.source];
  if (src) {
    const t = a.texture;
    const sub = { box: { x: b.x, y: b.y, w: chip, h: chip - band } };
    const p = placeImage(sub, { crop: t.crop, fit: 'cover' }, template);
    tex = `<g clip-path="url(#chip-${gid})"><svg x="${num(p.x)}" y="${num(p.y)}" width="${num(p.w)}" height="${num(p.h)}" viewBox="${t.crop.x} ${t.crop.y} ${t.crop.w} ${t.crop.h}" preserveAspectRatio="none" overflow="hidden"><use href="#src-${safeId(t.source)}"/></svg></g>`;
  }
  const { st, attrs } = textAttrs(theme.styles.swatchName ? 'swatchName' : 'tiny', theme);
  const names = String(a.name ?? '').split('\n');
  const cx = b.x + chip / 2;
  let y = b.y + chip + st.size + 3;
  const lh = st.lineHeight ?? st.size + 2;
  const nameSpans = names.map((n, i) => `<tspan x="${num(cx)}" y="${num(y + i * lh)}">${esc(n)}</tspan>`).join('');
  y += names.length * lh;
  const hexAttrs = textAttrs('annotation', theme).attrs;
  return `<clipPath id="chip-${gid}"><rect x="${b.x}" y="${b.y}" width="${chip}" height="${chip}" rx="7"/></clipPath>` +
    `<rect x="${b.x}" y="${b.y}" width="${chip}" height="${chip}" rx="7" fill="${hex}" data-swatch="${hex}"/>` + tex +
    `<rect x="${b.x}" y="${b.y + chip - band}" width="${chip}" height="${band}" fill="${hex}" clip-path="url(#chip-${gid})" data-swatch-band="${hex}"/>` +
    `<rect x="${b.x + 0.5}" y="${b.y + 0.5}" width="${chip - 1}" height="${chip - 1}" rx="7" fill="none" stroke="${themeColor(theme, 'rule')}" stroke-opacity="0.6"/>` +
    `<text ${attrs} text-anchor="middle" data-box="${b.x - 4} ${b.y + chip} ${chip + 8} ${b.h - chip}">${nameSpans}</text>` +
    `<text ${hexAttrs} text-anchor="middle" data-box="${b.x - 4} ${b.y + chip} ${chip + 8} ${b.h - chip}"><tspan x="${num(cx)}" y="${num(y + 1)}">${esc(hex)}</tspan></text>`;
}

export function panelPlaceholder(slot, project) {
  const caption = project?.slots?.[slot.id + '.label']?.text;
  if (caption === undefined) return slot.placeholder ?? 'Artwork';
  const role = (slot.placeholder ?? 'Artwork').split(' · ')[0];
  return [role, caption.replace(/\s+/g, ' ').trim()].filter(Boolean).join(' · ');
}

export function renderSlot(slot, assignment, template, sources, theme, project) {
  const gid = safeId(slot.id);
  const a = assignment ?? {};
  let inner = '';
  if (a.visible === false) inner = '';
  else if (slot.kind === 'image') {
    const drawn = project?.production?.guide?.panels?.[slot.id];
    inner = a.crop ? imageMarkup(slot, a, template, sources, gid) : drawn?.mode === 'drawn' && drawn.drawn ? drawnMarkup(slot, drawn.drawn, theme) : placeholderMarkup(slot, template, theme, project);
  }
  else if (slot.kind === 'text') inner = textMarkup(slot, { text: slot.default ?? '', ...a }, theme);
  else if (slot.kind === 'swatch') inner = a.hex ? swatchMarkup(slot, a, template, sources, theme, gid) : emptySwatchMarkup(slot, a, theme);
  else throw Error('Unknown slot kind ' + slot.kind);
  const hidden = a.visible === false ? ' data-hidden="true"' : '';
  return `<g id="slot-${gid}" data-slot="${esc(slot.id)}" data-kind="${slot.kind}"${hidden}>${inner}</g>`;
}

// A panel the Studio draws itself, from its panel guide (D-044): a relative ruler, or a plain "none" panel.
function drawnMarkup(slot, d, theme) {
  const b = slot.box;
  const c = (k) => themeColor(theme, k);
  const r = theme.radii?.panel ?? 6;
  const st = theme.styles.placeholder ?? theme.styles.annotation;
  const font = `font-family="${esc(theme.fonts[st.font])}" font-size="${st.size}" fill="${c(st.color)}" text-anchor="middle" style="font-variant-numeric:lining-nums"`;
  const frame = `<rect x="${num(b.x)}" y="${num(b.y)}" width="${num(b.w)}" height="${num(b.h)}" rx="${r}" fill="${c('placeholderFill')}" stroke="${c('placeholderStroke')}" stroke-width="0.9" data-drawn="${esc(d.kind)}"/>`;
  const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
  if (d.kind !== 'ruler') return frame + `<text ${font} x="${num(cx)}" y="${num(cy + st.size / 3)}">${esc(d.text ?? 'None')}</text>`;
  const marks = d.marks?.length ? d.marks : ['0', '1'];
  const vals = marks.map(Number);
  const numeric = vals.every(Number.isFinite) && vals[vals.length - 1] !== vals[0];
  const x0 = b.x + b.w * 0.1, x1 = b.x + b.w * 0.9, y = cy - st.size * 0.4;
  const xAt = (i) => (numeric ? x0 + ((vals[i] - vals[0]) / (vals[vals.length - 1] - vals[0])) * (x1 - x0) : x0 + (i / Math.max(1, marks.length - 1)) * (x1 - x0));
  const stroke = `stroke="${c(st.color)}" stroke-width="1.1" stroke-linecap="round"`;
  const tick = (i) => { const x = num(xAt(i)), h = i === 0 || i === marks.length - 1 ? 7 : 4.5; return `<line x1="${x}" x2="${x}" y1="${num(y - h)}" y2="${num(y + h)}" ${stroke}/>`; };
  const label = (i) => `<text ${font} x="${num(xAt(i))}" y="${num(y + 9 + st.size)}">${esc(marks[i])}${i === marks.length - 1 && d.unit ? ' ' + esc(d.unit) : ''}</text>`;
  return frame + `<line x1="${num(x0)}" x2="${num(x1)}" y1="${num(y)}" y2="${num(y)}" ${stroke}/>` + marks.map((_, i) => tick(i) + label(i)).join('') +
    (d.text ? `<text ${font} x="${num(cx)}" y="${num(y - 12)}">${esc(d.text)}</text>` : '');
}

// Empty image slot: a quiet dashed panel naming what belongs there, with its ground line if any.
function placeholderMarkup(slot, template, theme, project) {
  const b = slot.box;
  const c = (k) => themeColor(theme, k);
  const r = theme.radii?.panel ?? 6;
  const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
  const [role, ...rest] = panelPlaceholder(slot, project).split(' · ');
  const st = theme.styles.placeholder ?? theme.styles.annotation;
  const fam = theme.fonts[st.font];
  const baseline = slot.baseline ? template.baselines[slot.baseline] : undefined;
  const leaf = (rot) => `<path d="M0 0Q5 -3.4 10 0Q5 3.4 0 0Z" transform="translate(${num(cx)} ${num(cy - 14)}) rotate(${rot})" fill="${c('placeholderStroke')}"/>`;
  const ground = baseline !== undefined ? `<line x1="${num(b.x + 10)}" x2="${num(b.x + b.w - 10)}" y1="${num(baseline)}" y2="${num(baseline)}" stroke="${c('placeholderStroke')}" stroke-width="0.8" stroke-dasharray="2 4"/>` : '';
  const lines = [role, rest.join(' · ')].filter(Boolean);
  const t = lines.map((l, i) => `<tspan x="${num(cx)}" y="${num(cy + 8 + i * (st.size + 3))}">${esc(l)}</tspan>`).join('');
  const gid = safeId(slot.id);
  const grid = slot.role === 'diagram'
    ? `<pattern id="grid-${gid}" patternUnits="userSpaceOnUse" x="${num(b.x)}" y="${num(b.y)}" width="16" height="16"><path d="M16 0H0V16" fill="none" stroke="${c('placeholderStroke')}" stroke-width="0.5" stroke-opacity="0.55"/></pattern>` +
      `<rect x="${num(b.x)}" y="${num(b.y)}" width="${num(b.w)}" height="${num(b.h)}" rx="${r}" fill="url(#grid-${gid})"/>`
    : '';
  return `<rect x="${num(b.x)}" y="${num(b.y)}" width="${num(b.w)}" height="${num(b.h)}" rx="${r}" fill="${c('placeholderFill')}" stroke="${c('placeholderStroke')}" stroke-width="0.9" stroke-dasharray="5 4" data-placeholder="true"/>` +
    grid + ground + leaf(-90) + leaf(-140) + leaf(-40) +
    `<text font-family="${esc(fam)}" font-size="${st.size}" font-style="${st.italic ? 'italic' : 'normal'}" font-weight="${st.weight ?? 400}" fill="${c(st.color)}" text-anchor="middle" style="font-variant-numeric:lining-nums" data-box="${num(b.x)} ${num(b.y)} ${num(b.w)} ${num(b.h)}">${t}</text>`;
}

function emptySwatchMarkup(slot, a, theme) {
  const b = slot.box;
  const chip = b.w;
  const c = (k) => themeColor(theme, k);
  const { st, attrs } = textAttrs(theme.styles.swatchName ? 'swatchName' : 'tiny', theme);
  const names = String(a.name ?? slot.default?.name ?? '').split('\n');
  const cx = b.x + chip / 2;
  const lh = st.lineHeight ?? st.size + 2;
  const y0 = b.y + chip + st.size + 3;
  const spans = names.map((n, i) => `<tspan x="${num(cx)}" y="${num(y0 + i * lh)}">${esc(n)}</tspan>`).join('');
  const hexAttrs = textAttrs('annotation', theme).attrs;
  return `<rect x="${num(b.x)}" y="${num(b.y)}" width="${num(chip)}" height="${num(chip)}" rx="${theme.radii?.swatch ?? 7}" fill="${c('placeholderFill')}" stroke="${c('placeholderStroke')}" stroke-dasharray="4 3" data-placeholder="true"/>` +
    `<text ${attrs} text-anchor="middle" data-box="${num(b.x - 6)} ${num(b.y + chip)} ${num(chip + 12)} ${num(b.h - chip)}">${spans}</text>` +
    `<text ${hexAttrs} text-anchor="middle" data-box="${num(b.x - 6)} ${num(b.y + chip)} ${num(chip + 12)} ${num(b.h - chip)}"><tspan x="${num(cx)}" y="${num(y0 + names.length * lh + 1)}">#——————</tspan></text>`;
}

// Corner ornament: a curling stem with paired leaves, two small five-petal blossoms and a star bud.
// Drawn for the top-left corner; sx/sy mirror it into the others.
function sprigMarkup(d, theme) {
  const c = (k) => themeColor(theme, k);
  const leaf = (x, y, rot, len, col) => `<path d="M0 0Q${len / 2} ${-len * 0.36} ${len} 0Q${len / 2} ${len * 0.36} 0 0Z" transform="translate(${x} ${y}) rotate(${rot})" fill="${c(col)}"/>` +
    `<path d="M0.8 0L${len * 0.8} 0" transform="translate(${x} ${y}) rotate(${rot})" stroke="${c('parchmentCenter')}" stroke-width="0.45" stroke-opacity="0.7"/>`;
  const bloom = (x, y, r) => [0, 72, 144, 216, 288].map((a) => `<ellipse cx="${x}" cy="${y - r * 0.62}" rx="${r * 0.42}" ry="${r * 0.62}" transform="rotate(${a} ${x} ${y})" fill="${c('blossom')}"/>`).join('') +
    `<circle cx="${x}" cy="${y}" r="${r * 0.3}" fill="${c('amber')}"/>`;
  const s = d.size ?? 1;
  return `<g transform="translate(${d.x} ${d.y}) scale(${(d.sx ?? 1) * s} ${(d.sy ?? 1) * s})" data-ornament="sprig">` +
    `<path d="M3 3C20 6 36 13 46 26C52 34 54 42 52 50" fill="none" stroke="${c('rule')}" stroke-width="1.15" stroke-linecap="round"/>` +
    `<path d="M24 9C30 4 38 3 44 5" fill="none" stroke="${c('rule')}" stroke-width="0.8" stroke-linecap="round"/>` +
    leaf(12, 4.6, -22, 12, 'leafDeep') + leaf(13, 5, 34, 11, 'leaf') + leaf(30, 13, -30, 12, 'leaf') + leaf(31, 13.5, 52, 11, 'leafDeep') +
    leaf(44, 25, 10, 12, 'leafDeep') + leaf(45, 26, 78, 11, 'leaf') + leaf(52, 44, 64, 9, 'leaf') +
    bloom(45, 5, 4.4) + bloom(54, 34, 3.4) +
    `<path d="M53 52l0.9 2.1 2.1 0.9-2.1 0.9-0.9 2.1-0.9-2.1-2.1-0.9 2.1-0.9z" fill="${c('amber')}"/></g>`;
}

function decorMarkup(d, theme) {
  const stroke = themeColor(theme, d.stroke ?? 'rule');
  const w = d.width ?? 1;
  const dash = d.dash ? ` stroke-dasharray="${d.dash}"` : '';
  const op = d.opacity !== undefined ? ` opacity="${d.opacity}"` : '';
  switch (d.type) {
    case 'line': return `<line x1="${d.x1}" y1="${d.y1}" x2="${d.x2}" y2="${d.y2}" stroke="${stroke}" stroke-width="${w}"${dash}${op} stroke-linecap="round"/>`;
    case 'rect': return `<rect x="${d.x}" y="${d.y}" width="${d.w}" height="${d.h}" rx="${d.r ?? 0}" fill="${d.fill ? themeColor(theme, d.fill) : 'none'}" stroke="${stroke}" stroke-width="${w}"${dash}${op}/>`;
    case 'diamond': {
      const s = d.size ?? 4;
      return `<path d="M${d.cx} ${d.cy - s}L${d.cx + s * 0.7} ${d.cy}L${d.cx} ${d.cy + s}L${d.cx - s * 0.7} ${d.cy}Z" fill="${stroke}"${op}/>`;
    }
    case 'star': {
      const s = d.size ?? 7;
      const k = s * 0.22;
      return `<path d="M${d.cx} ${d.cy - s}Q${d.cx + k} ${d.cy - k} ${d.cx + s} ${d.cy}Q${d.cx + k} ${d.cy + k} ${d.cx} ${d.cy + s}Q${d.cx - k} ${d.cy + k} ${d.cx - s} ${d.cy}Q${d.cx - k} ${d.cy - k} ${d.cx} ${d.cy - s}Z" fill="none" stroke="${stroke}" stroke-width="${w}"${op}/>`;
    }
    case 'sprig': return sprigMarkup(d, theme);
    case 'orule': {
      const cxm = (d.x1 + d.x2) / 2;
      const gap = d.small ? 10 : 16;
      const sw = d.small ? 0.7 : 1;
      return `<line x1="${num(d.x1)}" x2="${num(cxm - gap)}" y1="${num(d.y)}" y2="${num(d.y)}" stroke="${stroke}" stroke-width="${sw}"/><line x1="${num(cxm + gap)}" x2="${num(d.x2)}" y1="${num(d.y)}" y2="${num(d.y)}" stroke="${stroke}" stroke-width="${sw}"/>` +
        `<path d="M${num(cxm)} ${num(d.y - 4)}L${num(cxm + 3)} ${num(d.y)}L${num(cxm)} ${num(d.y + 4)}L${num(cxm - 3)} ${num(d.y)}Z" fill="${stroke}"/>` +
        (d.small ? '' : `<circle cx="${num(cxm - 9)}" cy="${num(d.y)}" r="1.3" fill="${stroke}"/><circle cx="${num(cxm + 9)}" cy="${num(d.y)}" r="1.3" fill="${stroke}"/>`);
    }
    case 'path': return `<path d="${esc(d.d)}" fill="none" stroke="${stroke}" stroke-width="${w}"${dash}${op} stroke-linecap="round"/>`;
    default: throw Error('Unknown decor type ' + d.type);
  }
}

// sources: { id: { href, width, height } }. options: { fontCss, guides, highlight, metadata }
export function renderSheet(template, project, sources, options = {}) {
  const theme = template.theme;
  const { width, height } = template.canvas;
  const hiddenLayers = new Set(project.hiddenLayers ?? []);
  const page = options.page ?? template.pages?.[0]?.id;
  const onPage = (x) => !x.page || x.page === page;
  const pageSlots = template.slots.filter(onPage);
  const assignment = (slot) => project.slots[slot.contentFrom ?? slot.id];
  const used = new Set();
  for (const slot of pageSlots) {
    const a = assignment(slot);
    if (!a || a.visible === false) continue;
    if (slot.kind === 'image' && a.source) used.add(a.source);
    if (slot.kind === 'swatch' && a.texture?.source) used.add(a.texture.source);
  }
  const defs = [...used].sort().filter((id) => sources[id]).map((id) => {
    const s = sources[id];
    return `<image id="src-${safeId(id)}" href="${esc(s.href)}" width="${s.width}" height="${s.height}" preserveAspectRatio="none"/>`;
  }).join('');
  const bg = theme.background;
  const out = [];
  out.push(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" text-rendering="geometricPrecision">`);
  if (options.metadata) out.push(`<metadata id="wsh-studio-provenance">${esc(JSON.stringify(options.metadata))}</metadata>`);
  if (options.fontCss) out.push(`<style>${options.fontCss}</style>`);
  out.push(`<defs><radialGradient id="parchment" cx="50%" cy="48%" r="75%"><stop offset="0" stop-color="${bg.center}"/><stop offset="1" stop-color="${bg.edge}"/></radialGradient>${defs}</defs>`);
  for (const layer of template.layers) {
    if (hiddenLayers.has(layer)) { out.push(`<g data-layer="${layer}" data-hidden="true"></g>`); continue; }
    out.push(`<g data-layer="${layer}">`);
    if (layer === 'background') out.push(`<rect width="${width}" height="${height}" fill="url(#parchment)"/>`);
    for (const d of template.decor.filter((d) => d.layer === layer && onPage(d))) out.push(decorMarkup(d, theme));
    for (const slot of pageSlots.filter((s) => s.layer === layer)) out.push(renderSlot(slot, assignment(slot), template, sources, theme, project));
    out.push('</g>');
  }
  if (options.guides) out.push(guidesMarkup(template, pageSlots));
  if (options.highlight) {
    const s = pageSlots.find((x) => x.id === options.highlight) ?? pageSlots.find((x) => x.contentFrom === options.highlight);
    if (s) out.push(`<rect data-ui="highlight" x="${s.box.x - 2}" y="${s.box.y - 2}" width="${s.box.w + 4}" height="${s.box.h + 4}" fill="none" stroke="#2F7FD8" stroke-width="2"/>`);
  }
  out.push('</svg>');
  return out.join('');
}

function guidesMarkup(template, slots) {
  const g = ['<g data-ui="guides" pointer-events="none">'];
  for (const [name, y] of Object.entries(template.baselines)) {
    g.push(`<line x1="0" x2="${template.canvas.width}" y1="${y}" y2="${y}" stroke="#2F7FD8" stroke-dasharray="6 4" stroke-width="0.8"/><text x="4" y="${y - 3}" font-size="9" fill="#2F7FD8" font-family="sans-serif">${esc(name)}</text>`);
  }
  for (const s of slots) {
    const c = s.kind === 'text' ? '#C0392B' : s.kind === 'swatch' ? '#8E44AD' : '#16A085';
    g.push(`<rect x="${s.box.x}" y="${s.box.y}" width="${s.box.w}" height="${s.box.h}" fill="none" stroke="${c}" stroke-width="0.6" stroke-opacity="0.8"/>`);
  }
  g.push('</g>');
  return g.join('');
}

// Extract each slot group's markup from a rendered sheet (used by tests and the change report).
export function slotGroups(svg) {
  const out = {};
  const re = /<g id="slot-[^"]*" data-slot="([^"]+)"[^>]*>/g;
  let m;
  while ((m = re.exec(svg))) {
    let depth = 1;
    let i = re.lastIndex;
    const tag = /<(\/?)g[\s>]/g;
    tag.lastIndex = i;
    let t;
    while (depth && (t = tag.exec(svg))) depth += t[1] ? -1 : 1;
    out[m[1]] = svg.slice(m.index, tag.lastIndex);
  }
  return out;
}
