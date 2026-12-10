// Vector PDF export of rendered sheets (M3). Walks the live SVG the Studio already draws and writes the same
// geometry as PDF operators: shapes, paths, strokes and the parchment gradient stay vector; text stays text in
// the bundled fonts (embedded TrueType, selectable and searchable); only the artwork inside each picture panel is
// raster, embedded once per panel at its source's native resolution with its feathered edge. No dependencies.
// Coordinates: one sheet unit = 0.75 pt, so a 1536 × 1024 sheet is a 16 × 10.67 in page.

const enc = new TextEncoder();
const PT = 0.75;
const n = (v) => (Math.round(v * 1000) / 1000).toString();

async function deflate(bytes) {
  const s = new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate'));
  return new Uint8Array(await new Response(s).arrayBuffer());
}

// ---------- colours, paths ----------

function parseColor(c) {
  const m = /rgba?\(([^)]+)\)/.exec(c ?? '');
  if (!m) return null;
  const [r, g, b, a = 1] = m[1].split(/[ ,/]+/).filter(Boolean).map(Number);
  return { rgb: [r / 255, g / 255, b / 255], a };
}

function pathOps(d) {
  const toks = (d.match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/g) ?? []);
  let i = 0, cmd = '', x = 0, y = 0, sx = 0, sy = 0, cx = 0, cy = 0, qx = 0, qy = 0;
  const out = [];
  const num = () => Number(toks[i++]);
  const C = (x1, y1, x2, y2, ex, ey) => { out.push(`${n(x1)} ${n(y1)} ${n(x2)} ${n(y2)} ${n(ex)} ${n(ey)} c`); cx = x2; cy = y2; x = ex; y = ey; };
  while (i < toks.length) {
    if (/[a-zA-Z]/.test(toks[i])) cmd = toks[i++];
    const rel = cmd === cmd.toLowerCase(), ox = rel ? x : 0, oy = rel ? y : 0;
    switch (cmd.toUpperCase()) {
      case 'M': x = num() + ox; y = num() + oy; sx = x; sy = y; out.push(`${n(x)} ${n(y)} m`); cmd = rel ? 'l' : 'L'; cx = x; cy = y; qx = x; qy = y; break;
      case 'L': x = num() + ox; y = num() + oy; out.push(`${n(x)} ${n(y)} l`); cx = x; cy = y; qx = x; qy = y; break;
      case 'H': x = num() + ox; out.push(`${n(x)} ${n(y)} l`); cx = x; cy = y; qx = x; qy = y; break;
      case 'V': y = num() + oy; out.push(`${n(x)} ${n(y)} l`); cx = x; cy = y; qx = x; qy = y; break;
      case 'C': { const a = [num() + ox, num() + oy, num() + ox, num() + oy, num() + ox, num() + oy]; C(...a); qx = x; qy = y; break; }
      case 'S': { const x1 = 2 * x - cx, y1 = 2 * y - cy; const a = [num() + ox, num() + oy, num() + ox, num() + oy]; C(x1, y1, ...a); qx = x; qy = y; break; }
      case 'Q': case 'T': {
        let x1, y1;
        if (cmd.toUpperCase() === 'Q') { x1 = num() + ox; y1 = num() + oy; } else { x1 = 2 * x - qx; y1 = 2 * y - qy; }
        const ex = num() + ox, ey = num() + oy;
        C(x + 2 / 3 * (x1 - x), y + 2 / 3 * (y1 - y), ex + 2 / 3 * (x1 - ex), ey + 2 / 3 * (y1 - ey), ex, ey); qx = x1; qy = y1; break;
      }
      case 'A': {
        const rx0 = num(), ry0 = num(), rot = num(), large = num(), sweep = num(), ex = num() + ox, ey = num() + oy;
        for (const seg of arcToCubics(x, y, rx0, ry0, rot, large, sweep, ex, ey)) C(...seg);
        if (!rx0 || !ry0) { out.push(`${n(ex)} ${n(ey)} l`); x = ex; y = ey; }
        qx = x; qy = y; break;
      }
      case 'Z': out.push('h'); x = sx; y = sy; cx = x; cy = y; qx = x; qy = y; break;
      default: i++;
    }
  }
  return out.join('\n');
}

function arcToCubics(x1, y1, rx, ry, phi, fa, fs, x2, y2) {
  if (!rx || !ry || (x1 === x2 && y1 === y2)) return [];
  rx = Math.abs(rx); ry = Math.abs(ry);
  const p = (phi * Math.PI) / 180, cp = Math.cos(p), sp = Math.sin(p);
  const dx = (x1 - x2) / 2, dy = (y1 - y2) / 2;
  const x1p = cp * dx + sp * dy, y1p = -sp * dx + cp * dy;
  const l = (x1p * x1p) / (rx * rx) + (y1p * y1p) / (ry * ry);
  if (l > 1) { rx *= Math.sqrt(l); ry *= Math.sqrt(l); }
  const sign = fa === fs ? -1 : 1;
  const num = rx * rx * ry * ry - rx * rx * y1p * y1p - ry * ry * x1p * x1p;
  const co = sign * Math.sqrt(Math.max(0, num / (rx * rx * y1p * y1p + ry * ry * x1p * x1p)));
  const cxp = (co * rx * y1p) / ry, cyp = (-co * ry * x1p) / rx;
  const cx = cp * cxp - sp * cyp + (x1 + x2) / 2, cy = sp * cxp + cp * cyp + (y1 + y2) / 2;
  const ang = (ux, uy, vx, vy) => Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
  let t1 = ang(1, 0, (x1p - cxp) / rx, (y1p - cyp) / ry);
  let dt = ang((x1p - cxp) / rx, (y1p - cyp) / ry, (-x1p - cxp) / rx, (-y1p - cyp) / ry);
  if (!fs && dt > 0) dt -= 2 * Math.PI; else if (fs && dt < 0) dt += 2 * Math.PI;
  const segs = Math.ceil(Math.abs(dt) / (Math.PI / 2)), d = dt / segs, k = (4 / 3) * Math.tan(d / 4), out = [];
  const pt = (t) => [cx + rx * Math.cos(t) * cp - ry * Math.sin(t) * sp, cy + rx * Math.cos(t) * sp + ry * Math.sin(t) * cp];
  const dv = (t) => [-rx * Math.sin(t) * cp - ry * Math.cos(t) * sp, -rx * Math.sin(t) * sp + ry * Math.cos(t) * cp];
  for (let s = 0; s < segs; s++, t1 += d) {
    const [ax, ay] = pt(t1), [bx, by] = pt(t1 + d), [dax, day] = dv(t1), [dbx, dby] = dv(t1 + d);
    out.push([ax + k * dax, ay + k * day, bx - k * dbx, by - k * dby, bx, by]);
  }
  return out;
}

// ---------- document ----------

class Pdf {
  constructor() { this.objs = []; this.fonts = new Map(); this.gstates = new Map(); this.images = []; this.shadings = []; this.patterns = []; this.resId = this.ref(); }
  ref() { this.objs.push(null); return this.objs.length; }
  set(id, body) { this.objs[id - 1] = body; }
  add(body) { const id = this.ref(); this.set(id, body); return id; }
  async stream(dict, bytes, { compress = true } = {}) {
    const data = compress ? await deflate(bytes) : bytes;
    return this.add({ dict: `${dict}${compress ? ' /Filter /FlateDecode' : ''} /Length ${data.length}`, data });
  }
  gs(fa, sa) {
    const key = `${n(fa)}/${n(sa)}`;
    if (!this.gstates.has(key)) this.gstates.set(key, { name: `G${this.gstates.size}`, id: this.add(`<< /Type /ExtGState /ca ${n(fa)} /CA ${n(sa)} >>`) });
    return this.gstates.get(key).name;
  }
  bytes() {
    const parts = [enc.encode('%PDF-1.7\n%\xE2\xE3\xCF\xD3\n')], offsets = [];
    let len = parts[0].length;
    const push = (u8) => { parts.push(u8); len += u8.length; };
    this.objs.forEach((o, i) => {
      offsets.push(len);
      if (o && typeof o === 'object' && o.data) { push(enc.encode(`${i + 1} 0 obj\n<< ${o.dict} >>\nstream\n`)); push(o.data); push(enc.encode('\nendstream\nendobj\n')); }
      else push(enc.encode(`${i + 1} 0 obj\n${o}\nendobj\n`));
    });
    const xref = len;
    push(enc.encode(`xref\n0 ${this.objs.length + 1}\n0000000000 65535 f \n${offsets.map((o) => String(o).padStart(10, '0') + ' 00000 n \n').join('')}`));
    push(enc.encode(`trailer\n<< /Size ${this.objs.length + 1} /Root ${this.root} 0 R /Info ${this.info} 0 R >>\nstartxref\n${xref}\n%%EOF\n`));
    const out = new Uint8Array(len); let at = 0;
    for (const p of parts) { out.set(p, at); at += p.length; }
    return out;
  }
}

const pdfString = (s) => '(' + String(s).replace(/[\\()]/g, '\\$&').replace(/[^\x20-\x7E]/g, '?') + ')';
const hex4 = (v) => v.toString(16).padStart(4, '0');
const chunks = (a, k) => Array.from({ length: Math.ceil(a.length / k) }, (_, i) => a.slice(i * k, i * k + k));

// ---------- fonts ----------

function fontFor(pdf, family, metrics) {
  if (!metrics[family]) family = 'WSH Text';
  if (!pdf.fonts.has(family)) pdf.fonts.set(family, { name: `F${pdf.fonts.size}`, family, used: new Map() });
  return pdf.fonts.get(family);
}

async function writeFonts(pdf, metrics, fontBytes) {
  for (const f of pdf.fonts.values()) {
    const m = metrics[f.family];
    const file = await pdf.stream(`/Length1 ${fontBytes[f.family].length}`, fontBytes[f.family]);
    const flags = 32 | (m.italic ? 64 : 0);
    const desc = pdf.add(`<< /Type /FontDescriptor /FontName /${m.postscriptName} /Flags ${flags} /FontBBox [${m.bbox.join(' ')}] /ItalicAngle ${m.italicAngle} /Ascent ${m.ascent} /Descent ${m.descent} /CapHeight ${m.capHeight} /StemV ${m.bold ? 120 : 80} /FontFile2 ${file} 0 R >>`);
    const used = [...f.used.entries()].sort((a, b) => a[0] - b[0]);
    const w = used.map(([gid, [width]]) => `${gid} [${width}]`).join(' ');
    const cid = pdf.add(`<< /Type /Font /Subtype /CIDFontType2 /BaseFont /${m.postscriptName} /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /FontDescriptor ${desc} 0 R /W [${w}] /DW 500 /CIDToGIDMap /Identity >>`);
    const cmap = `/CIDInit /ProcSet findresource begin 12 dict begin begincmap /CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def /CMapName /Adobe-Identity-UCS def /CMapType 2 def 1 begincodespacerange <0000> <FFFF> endcodespacerange
${chunks(used, 100).map((c) => `${c.length} beginbfchar\n${c.map(([gid, [, cp]]) => `<${hex4(gid)}> <${cp > 0xffff ? hex4(0xd800 + ((cp - 0x10000) >> 10)) + hex4(0xdc00 + ((cp - 0x10000) & 0x3ff)) : hex4(cp)}>`).join('\n')}\nendbfchar`).join('\n')}
endcmap CMapName currentdict /CMap defineresource pop end end`;
    const tu = await pdf.stream('', enc.encode(cmap));
    f.id = pdf.add(`<< /Type /Font /Subtype /Type0 /BaseFont /${m.postscriptName} /Encoding /Identity-H /DescendantFonts [${cid} 0 R] /ToUnicode ${tu} 0 R >>`);
  }
}

// ---------- the walker ----------

const SKIP = new Set(['defs', 'clipPath', 'mask', 'filter', 'pattern', 'radialGradient', 'linearGradient', 'metadata', 'style', 'title', 'desc', 'symbol', 'image']);
const FAMILY = (ff) => (/Display/.test(ff) ? 'WSH Display' : /Italic/.test(ff) ? 'WSH Italic' : 'WSH Text');
const URL_ID = /url\(["']?#([^"')]+)/;
const mul = (a, b) => [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]];

function localMatrix(parent, el) {
  const a = parent.getScreenCTM().inverse().multiply(el.getScreenCTM());
  return [a.a, a.b, a.c, a.d, a.e, a.f];
}
const isIdentity = (m) => Math.abs(m[0] - 1) < 1e-9 && Math.abs(m[3] - 1) < 1e-9 && Math.abs(m[1]) < 1e-9 && Math.abs(m[2]) < 1e-9 && Math.abs(m[4]) < 1e-6 && Math.abs(m[5]) < 1e-6;
const cm = (m) => (isIdentity(m) ? '' : `${m.map(n).join(' ')} cm`);

// The clip of an element: the first shape inside its clipPath, as path operators plus its box.
function clipOf(svgRoot, el) {
  const id = URL_ID.exec(el.getAttribute('clip-path') ?? '')?.[1];
  const shape = id && svgRoot.getElementById(id)?.firstElementChild;
  const s = shape && shapePath(shape);
  if (!s) return null;
  const box = s.bbox ?? ['x', 'y', 'width', 'height'].map((k) => Number(shape.getAttribute(k)));
  return { ops: `${s.ops} W n`, box };
}
// Feather width of a picture panel: compose.js insets a white rect by f and blurs it with σ = f / 2.
function featherOf(svgRoot, el) {
  const id = URL_ID.exec(el.getAttribute('mask') ?? '')?.[1];
  const rect = id && svgRoot.getElementById(id)?.querySelector('rect');
  const fid = rect && URL_ID.exec(rect.getAttribute('filter') ?? '')?.[1];
  const blur = fid && svgRoot.getElementById(fid)?.querySelector('feGaussianBlur');
  return blur ? Number(blur.getAttribute('stdDeviation')) * 2 : 0;
}

const imageCache = new Map();
function loadImage(href) {
  if (!imageCache.has(href)) {
    const img = new Image();
    img.src = href;
    imageCache.set(href, img.decode().then(() => img));
    if (imageCache.size > 8) imageCache.delete(imageCache.keys().next().value);
  }
  return imageCache.get(href);
}

// A picture panel: the clipped, possibly feathered nested <svg><use href="#src-…"/></svg>. The visible part
// (picture ∩ clip box) is resampled at the source's native density, so no detail is lost, and embedded once.
async function panelRaster(pdf, svgRoot, g, clip) {
  const inner = g.querySelector(':scope > svg');
  const use = inner?.querySelector('use');
  const def = use && svgRoot.getElementById((use.getAttribute('href') ?? use.getAttribute('xlink:href') ?? '').slice(1));
  if (!def) return null;
  const [vx, vy, vw, vh] = inner.getAttribute('viewBox').split(/[ ,]+/).map(Number);
  const [px, py, pw, ph] = ['x', 'y', 'width', 'height'].map((k) => Number(inner.getAttribute(k)));
  const [bx, by, bw, bh] = clip.box;
  const rx0 = Math.max(bx, px), ry0 = Math.max(by, py), rx1 = Math.min(bx + bw, px + pw), ry1 = Math.min(by + bh, py + ph);
  if (rx1 <= rx0 || ry1 <= ry0) return '';
  const rw = rx1 - rx0, rh = ry1 - ry0;
  let k = Math.max(1, vw / pw); // source pixels per sheet unit
  k = Math.min(k, Math.sqrt(16e6 / (rw * rh))); // stay inside mobile canvas limits
  const W = Math.max(1, Math.round(rw * k)), H = Math.max(1, Math.round(rh * k));
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  const img = await loadImage(def.getAttribute('href') ?? def.getAttribute('xlink:href'));
  const sx = img.naturalWidth / Number(def.getAttribute('width')), sy = img.naturalHeight / Number(def.getAttribute('height'));
  ctx.imageSmoothingQuality = 'high';
  const ux = W / rw, uy = H / rh;
  ctx.drawImage(img, vx * sx, vy * sy, vw * sx, vh * sy, (px - rx0) * ux, (py - ry0) * uy, pw * ux, ph * uy);
  const f = featherOf(svgRoot, g);
  if (f > 0) { // linear stand-in for the Gaussian edge: transparent at 0.25 f, opaque at 1.75 f inside the box
    const m = document.createElement('canvas'); m.width = W; m.height = H;
    const mc = m.getContext('2d');
    mc.fillStyle = '#000'; mc.fillRect(0, 0, W, H);
    mc.globalCompositeOperation = 'destination-in';
    const ramp = (x0, y0, x1, y1) => { const gr = mc.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,1)'); mc.fillStyle = gr; mc.fillRect(0, 0, W, H); };
    const L = (bx - rx0) * ux, R = (bx + bw - rx0) * ux, T = (by - ry0) * uy, B = (by + bh - ry0) * uy, a = 0.25 * f, z = 1.75 * f;
    ramp(L + a * ux, 0, L + z * ux, 0); ramp(R - a * ux, 0, R - z * ux, 0); ramp(0, T + a * uy, 0, T + z * uy); ramp(0, B - a * uy, 0, B - z * uy);
    ctx.globalCompositeOperation = 'destination-in'; ctx.drawImage(m, 0, 0);
  }
  const px8 = ctx.getImageData(0, 0, W, H).data;
  const rgb = new Uint8Array(W * H * 3), alpha = new Uint8Array(W * H);
  let opaque = true;
  for (let i = 0, j = 0; i < px8.length; i += 4, j++) {
    rgb[j * 3] = px8[i]; rgb[j * 3 + 1] = px8[i + 1]; rgb[j * 3 + 2] = px8[i + 2];
    alpha[j] = px8[i + 3]; if (px8[i + 3] !== 255) opaque = false;
  }
  const smask = opaque ? '' : ` /SMask ${await pdf.stream(`/Type /XObject /Subtype /Image /Width ${W} /Height ${H} /ColorSpace /DeviceGray /BitsPerComponent 8`, alpha)} 0 R`;
  const id = await pdf.stream(`/Type /XObject /Subtype /Image /Width ${W} /Height ${H} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Interpolate true${smask}`, rgb);
  const name = `I${pdf.images.length}`;
  pdf.images.push({ name, id, width: W, height: H, source: def.id.replace(/^src-/, '') });
  return `q ${clip.ops} ${n(rw)} 0 0 ${n(-rh)} ${n(rx0)} ${n(ry0 + rh)} cm /${name} Do Q`;
}

function radialShading(pdf, grad, bbox) {
  const stops = [...grad.querySelectorAll('stop')].map((s) => ({ o: Number(s.getAttribute('offset')), c: parseColor(getComputedStyle(s).stopColor)?.rgb ?? [1, 1, 1] }));
  const pc = (a, d) => { const v = grad.getAttribute(a) ?? d; return v.endsWith('%') ? Number(v.slice(0, -1)) / 100 : Number(v); };
  const fns = stops.slice(1).map((s, i) => `<< /FunctionType 2 /Domain [0 1] /C0 [${stops[i].c.map(n).join(' ')}] /C1 [${s.c.map(n).join(' ')}] /N 1 >>`);
  const fn = fns.length === 1 ? fns[0] : `<< /FunctionType 3 /Domain [0 1] /Functions [${fns.join(' ')}] /Bounds [${stops.slice(1, -1).map((s) => n(s.o)).join(' ')}] /Encode [${fns.map(() => '0 1').join(' ')}] >>`;
  const cx = pc('cx', '50%'), cy = pc('cy', '50%'), r = pc('r', '50%');
  const id = pdf.add(`<< /ShadingType 3 /ColorSpace /DeviceRGB /Coords [${n(cx)} ${n(cy)} 0 ${n(cx)} ${n(cy)} ${n(r)}] /Function ${fn} /Extend [true true] >>`);
  const name = `S${pdf.shadings.length}`;
  pdf.shadings.push({ name, id });
  const [x, y, w, h] = bbox; // objectBoundingBox units, so the gradient follows the shape's proportions
  return `${n(w)} 0 0 ${n(h)} ${n(x)} ${n(y)} cm /${name} sh`;
}

// An SVG userSpaceOnUse pattern becomes a PDF tiling pattern; its matrix maps the cell into page space.
async function tilingPattern(pdf, pat, ctm, ctx) {
  const [x, y, w, h] = ['x', 'y', 'width', 'height'].map((k) => Number(pat.getAttribute(k) ?? 0));
  const cell = [];
  for (const el of pat.children) cell.push(await drawShape(pdf, null, el, ctx, null));
  const m = mul(mul(ctx.page, ctm), [1, 0, 0, 1, x, y]);
  const id = await pdf.stream(`/Type /Pattern /PatternType 1 /PaintType 1 /TilingType 1 /BBox [0 0 ${n(w)} ${n(h)}] /XStep ${n(w)} /YStep ${n(h)} /Matrix [${m.map(n).join(' ')}] /Resources ${pdf.resId} 0 R`, enc.encode(cell.join('\n')));
  const name = `P${pdf.patterns.length}`;
  pdf.patterns.push({ name, id });
  return name;
}

function shapePath(el) {
  const a = (k) => Number(el.getAttribute(k) ?? 0);
  switch (el.tagName) {
    case 'rect': {
      const x = a('x'), y = a('y'), w = Number(el.getAttribute('width')), h = Number(el.getAttribute('height'));
      const rxa = el.getAttribute('rx'), rya = el.getAttribute('ry');
      const rx = Math.min(Number(rxa ?? rya ?? 0), w / 2), ry = Math.min(Number(rya ?? rxa ?? 0), h / 2);
      if (!rx || !ry) return { ops: `${n(x)} ${n(y)} ${n(w)} ${n(h)} re`, bbox: [x, y, w, h] };
      const d = `M${x + rx} ${y}H${x + w - rx}A${rx} ${ry} 0 0 1 ${x + w} ${y + ry}V${y + h - ry}A${rx} ${ry} 0 0 1 ${x + w - rx} ${y + h}H${x + rx}A${rx} ${ry} 0 0 1 ${x} ${y + h - ry}V${y + ry}A${rx} ${ry} 0 0 1 ${x + rx} ${y}Z`;
      return { ops: pathOps(d), bbox: [x, y, w, h] };
    }
    case 'circle': case 'ellipse': {
      const cx = a('cx'), cy = a('cy'), rx = el.tagName === 'circle' ? a('r') : a('rx'), ry = el.tagName === 'circle' ? a('r') : a('ry');
      return { ops: pathOps(`M${cx - rx} ${cy}A${rx} ${ry} 0 1 0 ${cx + rx} ${cy}A${rx} ${ry} 0 1 0 ${cx - rx} ${cy}Z`), bbox: [cx - rx, cy - ry, 2 * rx, 2 * ry] };
    }
    case 'line': return { ops: `${n(a('x1'))} ${n(a('y1'))} m ${n(a('x2'))} ${n(a('y2'))} l`, bbox: null, open: true };
    case 'path': {
      let bbox = null;
      try { const bb = el.getBBox(); bbox = [bb.x, bb.y, bb.width, bb.height]; } catch { /* not rendered (pattern cell) */ }
      return { ops: pathOps(el.getAttribute('d') ?? ''), bbox };
    }
    case 'polyline': case 'polygon': {
      const p = (el.getAttribute('points') ?? '').trim().split(/[\s,]+/).map(Number);
      let ops = `${n(p[0])} ${n(p[1])} m`;
      for (let i = 2; i < p.length; i += 2) ops += ` ${n(p[i])} ${n(p[i + 1])} l`;
      return { ops: ops + (el.tagName === 'polygon' ? ' h' : ''), bbox: null, open: el.tagName === 'polyline' };
    }
    default: return null;
  }
}

async function drawShape(pdf, svgRoot, el, ctx, ctm) {
  const s = shapePath(el);
  if (!s) return '';
  const st = getComputedStyle(el);
  const out = [];
  const op = Number(st.opacity || 1);
  const fillId = URL_ID.exec(st.fill)?.[1];
  const fill = parseColor(st.fill), stroke = parseColor(st.stroke);
  const fo = Number(st.fillOpacity || 1) * (fill?.a ?? 1) * op, so = Number(st.strokeOpacity || 1) * (stroke?.a ?? 1) * op;
  const sw = parseFloat(st.strokeWidth) || 0;
  if (fillId && svgRoot) {
    const ref = svgRoot.getElementById(fillId);
    if (ref?.tagName === 'radialGradient' && s.bbox) out.push(`q ${s.ops} W n ${radialShading(pdf, ref, s.bbox)} Q`);
    else if (ref?.tagName === 'pattern' && (ref.getAttribute('patternUnits') ?? '') === 'userSpaceOnUse') {
      out.push(`q /${pdf.gs(op, 1)} gs /Pattern cs /${await tilingPattern(pdf, ref, ctm, ctx)} scn ${s.ops} f Q`);
    } else ctx.warnings.add(`fill ${fillId} not drawn`);
  } else if (fill && !s.open && fo > 0) {
    out.push(`q /${pdf.gs(fo, 1)} gs ${fill.rgb.map(n).join(' ')} rg ${s.ops} f Q`);
  }
  if (stroke && sw > 0 && so > 0) {
    const dash = st.strokeDasharray && st.strokeDasharray !== 'none' ? `[${st.strokeDasharray.split(/[ ,]+/).map(parseFloat).map(n).join(' ')}] 0 d` : '';
    const cap = { butt: 0, round: 1, square: 2 }[st.strokeLinecap] ?? 0, join = { miter: 0, round: 1, bevel: 2 }[st.strokeLinejoin] ?? 0;
    out.push(`q /${pdf.gs(1, so)} gs ${stroke.rgb.map(n).join(' ')} RG ${n(sw)} w ${cap} J ${join} j ${dash} ${s.ops} S Q`);
  }
  return out.join('\n');
}

// Text stays text: each run is set in the embedded font at the exact glyph positions the browser laid out
// (kerning, tracking and anchoring included), so the PDF matches the preview and remains selectable.
function drawText(pdf, el, ctx) {
  const runs = el.querySelector('tspan') ? [...el.querySelectorAll('tspan')] : [el];
  const out = [];
  for (const t of runs) {
    const count = t.getNumberOfChars();
    if (!count) continue;
    const st = getComputedStyle(t);
    if (st.display === 'none' || st.visibility === 'hidden') continue;
    const fill = parseColor(st.fill);
    if (!fill) continue;
    const size = parseFloat(st.fontSize);
    const font = fontFor(pdf, FAMILY(st.fontFamily), ctx.metrics);
    const glyphs = ctx.metrics[font.family].glyphs;
    const text = t.textContent;
    const exact = text.length === count; // whitespace collapsing would shift indices; fall back to start-only
    const drawn = [];
    let i = 0, startPos = null;
    for (const ch of exact ? text : text.replace(/\s+/g, ' ').trim()) {
      const cp = ch.codePointAt(0), g = glyphs[cp];
      const pos = exact ? t.getStartPositionOfChar(i) : null;
      if (i === 0 || (!exact && !startPos)) startPos = t.getStartPositionOfChar(0);
      i += ch.length;
      if (!g) { if (cp !== 32) ctx.warnings.add(`glyph U+${cp.toString(16).toUpperCase()} missing from ${font.family}`); continue; }
      font.used.set(g[0], [g[1], cp]);
      drawn.push({ gid: g[0], adv: g[1], x: pos?.x });
    }
    if (!drawn.length) continue;
    let tj = '', x0 = exact ? drawn[0].x : startPos.x;
    for (let j = 0; j < drawn.length; j++) {
      tj += `<${hex4(drawn[j].gid)}>`;
      const next = drawn[j + 1];
      if (next && exact) { const adj = drawn[j].adv - ((next.x - drawn[j].x) * 1000) / size; if (Math.abs(adj) > 0.05) tj += ` ${n(adj)} `; }
    }
    const y = startPos.y;
    const op = Number(st.opacity || 1) * Number(st.fillOpacity || 1) * fill.a;
    out.push(`BT /${pdf.gs(op, 1)} gs ${fill.rgb.map(n).join(' ')} rg /${font.name} ${n(size)} Tf 1 0 0 -1 ${n(x0)} ${n(y)} Tm [${tj}] TJ ET`);
  }
  return out.join('\n');
}

async function walk(pdf, svgRoot, el, ctx, ctm) {
  const out = [];
  for (const child of el.children) {
    const tag = child.tagName;
    if (SKIP.has(tag) || child.dataset?.ui) continue;
    const st = getComputedStyle(child);
    if (st.display === 'none' || st.visibility === 'hidden') continue;
    const m = localMatrix(el, child), here = mul(ctm, m);
    if (tag === 'g' || tag === 'svg' || tag === 'a') {
      const clip = clipOf(svgRoot, child);
      if (clip && child.querySelector(':scope > svg > use')) { // picture panel
        const ops = await panelRaster(pdf, svgRoot, child, clip);
        if (ops !== null) { if (ops) out.push(isIdentity(m) ? ops : `q ${cm(m)} ${ops} Q`); continue; }
      }
      let pre = '';
      if (tag === 'svg' && child.getAttribute('overflow') !== 'visible') {
        const [x, y, w, h] = ['x', 'y', 'width', 'height'].map((k) => Number(child.getAttribute(k) ?? 0));
        if (w && h) pre = `${n(x)} ${n(y)} ${n(w)} ${n(h)} re W n`;
      }
      if (Number(st.opacity || 1) < 1) ctx.warnings.add('group opacity not applied');
      const inner = await walk(pdf, svgRoot, child, ctx, here);
      if (inner) out.push(`q ${pre} ${cm(m)} ${clip ? clip.ops : ''}\n${inner}\nQ`);
    } else if (tag === 'text') {
      const t = drawText(pdf, child, ctx);
      if (t) out.push(isIdentity(m) ? t : `q ${cm(m)}\n${t}\nQ`);
    } else if (tag === 'use') {
      ctx.warnings.add('use outside a picture panel not drawn');
    } else {
      const clip = clipOf(svgRoot, child);
      const s = await drawShape(pdf, svgRoot, child, ctx, here);
      if (s) out.push(isIdentity(m) && !clip ? s : `q ${cm(m)} ${clip ? clip.ops : ''}\n${s}\nQ`);
    }
  }
  return out.join('\n');
}

// pages: [{ svg }] — rendered sheets attached to the document (laid out, not display:none).
// metrics: fonts/pdf/metrics.json; fontBytes: { family: Uint8Array of the TTF }.
// attachments: [{ name, text, description }] embedded as PDF file attachments (e.g. provenance JSON).
export async function svgPagesToPdf(pages, { metrics, fontBytes, title = 'Concept sheet', subject = '', keywords = '', attachments = [] }) {
  const pdf = new Pdf();
  const catalog = pdf.ref(), pagesId = pdf.ref();
  pdf.root = catalog;
  const warnings = new Set();
  const kids = [], pageRes = [];
  for (const p of pages) {
    const W = Number(p.svg.getAttribute('width')), H = Number(p.svg.getAttribute('height'));
    const page = [PT, 0, 0, -PT, 0, H * PT];
    const body = await walk(pdf, p.svg, p.svg, { metrics, warnings, page }, [1, 0, 0, 1, 0, 0]);
    const content = await pdf.stream('', enc.encode(`${page.map(n).join(' ')} cm\n${body}\n`));
    const pid = pdf.ref();
    kids.push(pid);
    pageRes.push({ pid, content, W, H, label: p.label });
  }
  await writeFonts(pdf, metrics, fontBytes);
  const dict = (k, list) => (list.length ? ` /${k} << ${list.map((x) => `/${x.name} ${x.id} 0 R`).join(' ')} >>` : '');
  pdf.set(pdf.resId, `<<${dict('Font', [...pdf.fonts.values()])}${dict('ExtGState', [...pdf.gstates.values()])}${dict('XObject', pdf.images)}${dict('Shading', pdf.shadings)}${dict('Pattern', pdf.patterns)} >>`);
  for (const r of pageRes) pdf.set(r.pid, `<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${n(r.W * PT)} ${n(r.H * PT)}] /Resources ${pdf.resId} 0 R /Contents ${r.content} 0 R >>`);
  pdf.set(pagesId, `<< /Type /Pages /Kids [${kids.map((k) => `${k} 0 R`).join(' ')}] /Count ${kids.length} >>`);
  const files = [];
  for (const a of attachments) {
    const ef = await pdf.stream(`/Type /EmbeddedFile /Subtype /application#2Fjson`, enc.encode(a.text));
    files.push(`${pdfString(a.name)} ${pdf.add(`<< /Type /Filespec /F ${pdfString(a.name)} /UF ${pdfString(a.name)} /EF << /F ${ef} 0 R >> /Desc ${pdfString(a.description ?? '')} >>`)} 0 R`);
  }
  const labels = pageRes.some((r) => r.label) ? ` /PageLabels << /Nums [${pageRes.map((r, i) => `${i} << /P ${pdfString(r.label ?? String(i + 1))} >>`).join(' ')}] >>` : '';
  pdf.set(catalog, `<< /Type /Catalog /Pages ${pagesId} 0 R${labels}${files.length ? ` /Names << /EmbeddedFiles << /Names [${files.join(' ')}] >> >>` : ''} >>`);
  pdf.info = pdf.add(`<< /Title ${pdfString(title)} /Subject ${pdfString(subject)} /Keywords ${pdfString(keywords)} /Creator (Where Stars Hatch Concept Art Studio) /Producer (Concept Art Studio vector PDF writer) /CreationDate (D:${new Date().toISOString().replace(/[-:T]/g, '').slice(0, 14)}Z) >>`);
  return { bytes: pdf.bytes(), warnings: [...warnings], images: pdf.images.map(({ name, width, height, source }) => ({ name, width, height, source })) };
}

export { pathOps, arcToCubics };
