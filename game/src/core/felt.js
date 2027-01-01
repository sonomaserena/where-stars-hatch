// The felt axolotl (D-075): the look Serena chose, built outside the game in experiments/felt-axolotl and drawn
// here by src/render/felt.js. This half has no engine in it: her colours, the marks and trims her two charts give
// her, her yarn and loose wool, and how she moves. Her sheet is CH-07. The art leads; match it, not this file.
// Everything is in the model's own units: she stands on y = 0, faces +z, and her left is +x.
import { readGlb, writeGlb, feltColours, rayHit, maskAt } from './creatures.js';
import { v, hex, mix, basisQuat, smooth, clamp } from './math.js';

export const seen = c => c.map(x => clamp(x, 0, 1) ** (1 / 2.2));           // hex() is linear light; her felt is painted as it is seen
export const own = h => seen(hex(h));
export const read = (g, i, n) => { const a = g.json.accessors[i], b = g.json.bufferViews[a.bufferView], T = { 5126: Float32Array, 5123: Uint16Array, 5121: Uint8Array }[a.componentType], o = g.bin.byteOffset + (b.byteOffset || 0); return new T(g.bin.buffer.slice(o, o + a.count * n * T.BYTES_PER_ELEMENT)); };
const near = (p, n, x, y, z) => Math.hypot(p[n] - x, p[n + 1] - y, p[n + 2] - z);

// Two dyes that pull against each other (sage over rose) mix to brown. Wool should stay fresh, so whatever colour is
// lost in the mixing is given back in the hue of the person it leans to. Worked out in OKLab, where hue is even.
const LAB = [[0.4122, 0.5363, 0.0515], [0.2119, 0.6807, 0.1074], [0.0883, 0.2817, 0.6300]], OK = [[0.2105, 0.7936, -0.0041], [1.9780, -2.4286, 0.4506], [0.0259, 0.7828, -0.8087]];
const ML = [[1, 0.3963, 0.2158], [1, -0.1056, -0.0639], [1, -0.0895, -1.2915]], RGB = [[4.0767, -3.3077, 0.2310], [-1.2684, 2.6098, -0.3413], [-0.0042, -0.7034, 1.7076]];
const by3 = (M, c) => M.map(r => r[0] * c[0] + r[1] * c[1] + r[2] * c[2]), lab = c => by3(OK, by3(LAB, c).map(Math.cbrt)), unlab = c => by3(RGB, by3(ML, c).map(x => x ** 3)).map(x => clamp(x, 0.004, 1));
export function fresh(plain, C, spec, look) {
  if (!look?.coat) return C;
  const out = { ...C };
  for (const [k, [who, amount]] of Object.entries(spec.tint)) {
    const from = lab(plain[k]), to = lab(hex(look.coat[who === 'A' ? 0 : 1])), m = lab(C[k]), r = Math.hypot(to[1], to[2]) || 1;
    const lost = Math.max(0, (1 - amount) * Math.hypot(from[1], from[2]) + amount * r - Math.hypot(m[1], m[2]));
    out[k] = unlab([m[0], m[1] + to[1] / r * lost, m[2] + to[2] / r * lost]);
  }
  return out;
}

// Her cream yarn, the moon's gold, and how far a trim leans to the colour of the person whose Venus shaped it
const YARN = [244 / 255, 196 / 255, 188 / 255], GOLD = [0.89, 0.68, 0.33], LEAN = 0.5;
const FRECKLES = [[-0.115, 0.055], [-0.02, 0.105], [0.075, 0.06], [0.005, -0.005]];

const light = c => 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2];

export function prepareFelt(bytes, spec, look, stage) {
  const g = readGlb(bytes), { json } = g, at = json.meshes[0].primitives[0].attributes, X = json.extras, F = spec.face;
  const pos = read(g, at.POSITION, 3), col = read(g, at.COLOR_0, 4), zone = read(g, at._ZONE, 1), idx = read(g, json.meshes[0].primitives[0].indices, 1);
  // her two people's colours: each felt is pulled toward one of them, keeping all its own light and shade
  const plain = feltColours(spec), C = fresh(plain, feltColours(spec, look), spec, look), lean = k => C[k].map((x, i) => (x / Math.max(plain[k][i], 0.01)) ** (1 / 2.2));
  // the shading painted into her ruffles is rose too, so it turns with them: the same light and dark, in the new colour
  const seen = C.frill.map(x => x ** (1 / 2.2)), was = light(plain.frill.map(x => x ** (1 / 2.2))), turn = look?.coat ? Math.min(0.75, Math.max(...lean('frill').map(x => Math.abs(x - 1)))) : 0;
  const by = { base: lean('base'), belly: lean('belly'), frill: lean('frill') }, belly = spec.zones.find(z => z.color === 'belly');
  const marks = look?.markings || [], mark = k => marks.find(m => m.kind === k), rosy = mark('blush'), rose = rosy && mix([0.89, 0.42, 0.50], own(rosy.colour), 0.3);
  for (let i = 0; i < zone.length; i++) {
    const p = [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]], cheek = Math.hypot((Math.abs(p[0]) - F.cheeks[0]) / 0.2, (p[1] - F.cheeks[1]) / 0.15);
    const k = zone[i] > 2.5 ? by.frill : mix(by.base, by.belly, maskAt(belly.mask, p) * belly.amount), front = p[2] > 0.6 && zone[i] < 0.5;
    const keep = front ? 0.75 * smooth(clamp(1.7 - cheek, 0, 1)) : 0;                       // her blush stays her own
    const shade = turn && zone[i] > 2.5 ? light([col[i * 4] / 255, col[i * 4 + 1] / 255, col[i * 4 + 2] / 255]) / was : 1;
    for (let j = 0; j < 3; j++) {
      let c = col[i * 4 + j] / 255; c = Math.min(1, c * (k[j] + (1 - k[j]) * keep)); if (turn && zone[i] > 2.5) c += (Math.min(1, seen[j] * shade) - c) * turn;
      if (rosy && front) c += (rose[j] - c) * smooth(clamp(1.75 - cheek, 0, 1)) * (rosy.both ? 0.8 : 0.62);
      col[i * 4 + j] = Math.round(c * 255);
    }
  }
  const bv = json.bufferViews[json.accessors[at.COLOR_0].bufferView]; g.bin.set(col, bv.byteOffset);
  // the tail Mars gave her: its length is set in the rig, as every family's is
  const tail = look?.tail || 'plain', grow = (name, k) => { const n = json.nodes.find(x => x.name === name); n.scale = [k, k, k]; };
  if (tail === 'short') grow(spec.bones.nub, 0.62);
  if (tail === 'sweep') grow(spec.bones.tail[0], 1.14);

  // where things sit, each on the bone that carries it, as { name, bone, p, r } in that bone's space
  const bones = json.skins[0].joints.map(i => json.nodes[i]), up = bones.map(() => -1); bones.forEach((b, i) => (b.children || []).forEach(k => { up[k] = i; }));
  const rest = []; bones.forEach((b, i) => { rest[i] = up[i] < 0 ? [...b.translation] : v.add(rest[up[i]], b.translation); });
  const index = n => bones.findIndex(b => b.name === n), home = n => rest[index(n)], pins = [];
  const pin = (name, bone, p, n, size = 1, to = [0, 1, 0]) => { const u = v.norm(v.sub(to, v.mul(n, v.dot(to, n)))); pins.push({ name, bone, p: v.sub(p, home(bone)), r: basisQuat(u, n), at: p, n, size }); };
  const headTris = idx.filter((_, i) => zone[idx[i - i % 3]] < 0.5), front = (x, y) => rayHit(pos, headTris, [x, y, 4], [0, 0, -1]), H = spec.bones.head;
  const facing = (hits) => v.norm(hits.filter(Boolean).reduce((a, h) => v.add(a, h.n), [0, 0, 0]));
  const face = (x, y) => { const h = front(x, y); return h && { p: h.p, n: facing([h, front(x + 0.05, y), front(x - 0.05, y), front(x, y + 0.05), front(x, y - 0.05)]) }; };
  for (const s of [-1, 1]) {
    const e = X.eyes.find(q => q.p[0] * s > 0).p, n = v.norm([s * 0.37, 0.17, 0.91]);
    pin(s < 0 ? 'eyeL' : 'eyeR', H, v.add(e, v.mul(n, 0.01)), n);
    const b = face(s * F.cheeks[0], F.cheeks[1]); pin('blush', H, b.p, b.n);
    const m = face(s * F.mouth[0], F.mouth[1]); pin('mouth', H, m.p, m.n);
    if (mark('freckles')) for (const [dx, dy] of FRECKLES) { const h = face(s * (F.cheeks[0] + dx), F.cheeks[1] + dy); if (h) pin('freckle', H, h.p, h.n, mark('freckles').both ? 1.25 : 1); }
  }
  if (mark('spots')) for (const [x, z, k] of F.spots) { const ray = q => rayHit(pos, headTris, [q[0], 5, q[1]], [0, -1, 0]), h = ray([x, z]); if (h) pin('spot', H, h.p, facing([h, ray([x + 0.06, z]), ray([x - 0.06, z]), ray([x, z + 0.06]), ray([x, z - 0.06])]), k * (mark('spots').both ? 1.2 : 1), [0, 0, 1]); }
  if (mark('crescent')) { const h = face(0, F.brow); pin('crescent', H, h.p, h.n, mark('crescent').both ? 1.2 : 1); }
  if (look?.venus) look.venus.forEach((o, w) => { const f = X.frills[1], s = w ? -1 : 1, n = [f.n[0] * s, f.n[1], f.n[2]], p = v.add(f.b, v.mul(f.d, f.L * 0.5)); pin('venus', `frill2.${w ? 'R' : 'L'}`, [p[0] * s, p[1], p[2]], n); });
  // two wing buds on her upper back from the budling on, and somewhere to hold an apple. What hangs from her was
  // made to the old models' size (rides), so its places are given in that size too.
  const scale = spec.height / (spec.bounds.top - spec.bounds.floor), k = spec.rides, chest = spec.bones.chest;
  const buds = [1, -1].map(side => {
    const d = v.norm([0, -0.35, 1]), aim = [spec.bud[0] * side, spec.bud[1], spec.bud[2]], h = rayHit(pos, idx, v.sub(aim, v.mul(d, 2)), d) || { p: aim, n: [0, 0, -1] };
    return { side: side > 0 ? 'A' : 'B', bone: chest, p: v.mul(v.sub(v.add(h.p, v.mul(h.n, 0.02)), home(chest)), 1 / k), r: basisQuat([0, 1, 0], [0, 0, -1]) };
  });
  const lip = front(0, F.mouth[1] - 0.05), hold = { bone: H, p: v.mul(v.sub(v.add(lip.p, [0, -0.03, 0.15]), home(H)), 1 / k) };
  const parts = () => ({ rides: k, bones: bones.map((b, i) => ({ name: b.name, up: up[i], at: b.translation, rest: rest[i], scale: b.scale || [1, 1, 1] })),
    coat: { pos, col, zone, idx, nor: read(g, at.NORMAL, 3), jnt: read(g, at.JOINTS_0, 4), wgt: read(g, at.WEIGHTS_0, 4) }, eyes: pins.filter(p => /^eye/.test(p.name)), X, pins, look, lean: by, head: X.head });
  return { glb: writeGlb(json, g.bin), pins, buds, hold, scale, floor: -spec.bounds.floor * scale, bones: spec.bones, tail, colours: C, stage, felt: parts };
}

// ---------- her loose wool ----------
// Every fibre is rooted on the coat and carries that spot's bones with it. In random order, so drawing only the
// first few thins her evenly from far away. zones: head, body, tail, frills. d: how thickly it grows; len: how long.
const GROW = [{ d: 1, len: 0.105, stray: 0.03 }, { d: 1.05, len: 0.095, stray: 0.03 }, { d: 1.1, len: 0.095, stray: 0.03 }, { d: 2.55, len: 0.088, stray: 0.05, pale: [248, 190, 190], base: 0.25 }];
export const FIBRES = 34000;   // her light coat; Serena saw no difference from 120,000 (December 22, 2026)
export function wool({ coat: { pos, nor, col, jnt, wgt, zone, idx }, head: H, pins, lean }, count = FIBRES) {
  const PALE = GROW.map((G, z) => (G.pale || [255, 236, 226]).map((c, j) => c * (1 + ((z === 3 ? lean.frill : lean.base)[j] - 1) * 0.6)));   // the loose ends lean to her people's colours too
  let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const F = idx.length / 3, sum = new Float32Array(F); let total = 0;
  for (let f = 0; f < F; f++) {
    const [a, b, c] = [0, 1, 2].map(k => idx[f * 3 + k] * 3), e = [0, 1, 2].map(k => pos[b + k] - pos[a + k]), q = [0, 1, 2].map(k => pos[c + k] - pos[a + k]);
    total += v.len(v.cross(e, q)) * GROW[zone[idx[f * 3]]].d; sum[f] = total;
  }
  const root = new Float32Array(count * 3), shape = new Float32Array(count * 4), way = new Int8Array(count * 4), lie = new Int8Array(count * 4), tone = new Uint8Array(count * 4), bone = new Uint8Array(count * 4), hold = new Uint8Array(count * 4);
  const marks = pins.filter(p => ['freckle', 'spot', 'crescent'].includes(p.name)), clear = { freckle: 0.03, spot: 0.115, crescent: 0.14 };
  let n = 0;
  for (let tries = 0; n < count && tries < count * 3; tries++) {
    const r = rnd() * total; let lo = 0, hi = F - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (sum[m] < r) lo = m + 1; else hi = m; }
    let a = rnd(), b = rnd(); if (a + b > 1) { a = 1 - a; b = 1 - b; }
    const w = 1 - a - b, [i0, i1, i2] = [idx[lo * 3], idx[lo * 3 + 1], idx[lo * 3 + 2]], z = zone[i0], G = GROW[z], at = (q, s, j) => q[i0 * s + j] * w + q[i1 * s + j] * a + q[i2 * s + j] * b;
    const x = at(pos, 3, 0), y = at(pos, 3, 1), zz = at(pos, 3, 2); let short = 1, mute = 1;
    if (z === 0) {   // clear of her eyes and marks, cropped round her mouth and along the seam, quiet over the blush
      const dx = Math.abs(x) - H[0], dy = y - H[1], dz = zz - H[2], eye = dz > 0.2 ? Math.hypot((dx - 0.475) / 0.178, (dy - 0.02) / 0.232) : 9, lips = dz > 0.4 ? Math.hypot(x / 0.2, (dy + 0.135) / 0.06) : 9;
      if (eye < 1.02 || marks.some(p => Math.hypot(p.at[0] - x, p.at[1] - y, p.at[2] - zz) < clear[p.name] * p.size)) continue;
      short = Math.min(1, 0.35 + 0.5 * Math.min(eye - 1, lips * 0.8)) * (Math.abs(x) < 0.035 && dy > 0.1 && dz > -0.2 ? 0.35 : 1);
      if (dz > 0.1) mute = Math.min(1, 0.22 + 0.78 * Math.max(0, Math.hypot((dx - 0.735) / 0.2, (dy + 0.265) / 0.15) - 0.6));
    } else if (z === 1) { if (y < 0.03 || y > 1.08) continue; short = y < 0.2 ? 0.45 : Math.abs(x) < 0.035 && zz > 0.3 ? 0.35 : 1; }
    root[n * 3] = x; root[n * 3 + 1] = y; root[n * 3 + 2] = zz;
    for (let j = 0; j < 3; j++) way[n * 4 + j] = at(nor, 3, j) * 127; way[n * 4 + 3] = at(col, 4, 3) / 255 * 127;
    const turn = rnd() * 6.283, q = rnd() * 2 - 1, s1 = Math.sqrt(1 - q * q); lie[n * 4] = s1 * Math.cos(turn) * 127; lie[n * 4 + 1] = s1 * Math.sin(turn) * 127; lie[n * 4 + 2] = q * 127; lie[n * 4 + 3] = rnd() * 127;
    const stray = rnd() < G.stray, luck = rnd(), pale = (luck < 0.74 ? 0.25 + 0.6 * rnd() : G.base || 0) * mute, dark = luck > 0.95 ? 0.93 : 1, P = PALE[z];
    for (let j = 0; j < 3; j++) tone[n * 4 + j] = Math.min(255, (at(col, 4, j) * (1 - pale) + P[j] * pale) * dark); tone[n * 4 + 3] = 255;
    const big = w > a ? (w > b ? i0 : i2) : a > b ? i1 : i2; for (let j = 0; j < 4; j++) { bone[n * 4 + j] = jnt[big * 4 + j]; hold[n * 4 + j] = wgt[big * 4 + j]; }
    shape[n * 4] = (stray ? G.len * (1.1 + rnd() * 0.9) : G.len * (0.5 + rnd())) * short; shape[n * 4 + 1] = stray ? 0.10 + rnd() * 0.26 : 0.02 + rnd() * 0.10; shape[n * 4 + 2] = (rnd() - 0.5) * (stray ? 5 : 4.6); shape[n * 4 + 3] = rnd() * 6.283; n++;
  }
  return { count: n, root, shape, way, lie, tone, bone, hold };
}

// ---------- yarn, seams, stitches and marks ----------
// One mesh, each piece pinned to the felt nearest it. A piece: points along it, how thick (a number, or a
// function of 0..1), its colour as it is seen, how tightly it is twisted, and how dark the twist's grooves are.
export const spline = (P, n) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n * (P.length - 1), k = Math.min(P.length - 2, Math.floor(t)), f = t - k, a = P[Math.max(0, k - 1)], b = P[k], c = P[k + 1], d = P[Math.min(P.length - 1, k + 2)];
  return [0, 1, 2].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f * f * f)); });
// The needle: tubes of yarn and felted dots, each point pinned to the nearest felt of its zone, so it moves with it.
// flat (0..1) presses a tube down against the felt it lies on. sides: 6 is plenty for yarn; something that shines needs more.
export function needle({ pos, nor, jnt, wgt, zone }) {
  const cell = 0.09, grid = new Map(), key = (x, y, z) => Math.floor(x / cell) + ',' + Math.floor(y / cell) + ',' + Math.floor(z / cell);
  for (let i = 0; i < zone.length; i++) { const k = key(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(i); }
  const nearest = (p, z) => { let best = 0, bd = 1e9; for (let r = 1; r < 4 && bd > 1e8; r++) for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) for (let c = -r; c <= r; c++) for (const i of grid.get(key(p[0] + a * cell, p[1] + b * cell, p[2] + c * cell)) || []) { if (zone[i] !== z) continue; const d = near(pos, i * 3, ...p); if (d < bd) { bd = d; best = i; } } return best; };
  const out = { pos: [], nor: [], col: [], jnt: [], wgt: [], twist: [], lips: [], idx: [] };
  const point = (p, n, rgb, dk, tw, i, lips = 0) => { out.pos.push(...p); out.nor.push(...n); out.col.push(...rgb.map(x => Math.round(clamp(x, 0, 1) * 255)), dk * 255); out.twist.push(tw); out.lips.push(lips); for (let q = 0; q < 4; q++) { out.jnt.push(jnt[i * 4 + q]); out.wgt.push(wgt[i * 4 + q]); } };
  const tube = (P, thick, rgb, twist, dk, z, lips = 0, flat = 0, sides = 6) => {
    const n = P.length - 1, Q = sides, b0 = out.twist.length; let N = null;
    for (let i = 0; i <= n; i++) {
      const T = v.norm(v.sub(P[Math.min(n, i + 1)], P[Math.max(0, i - 1)])); N = N || v.cross(T, Math.abs(T[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]); N = v.norm(v.sub(N, v.mul(T, v.dot(N, T))));
      const B = v.cross(T, N), at = nearest(P[i], z), r = typeof thick === 'function' ? thick(i / n) : thick * Math.min(1, 0.15 + Math.sin(Math.PI * Math.min(0.5, Math.min(i, n - i) * 0.5)));
      for (let j = 0; j <= Q; j++) { const a = j / Q * 2 * Math.PI, d = v.add(v.mul(N, Math.cos(a)), v.mul(B, Math.sin(a))), up = flat && [nor[at * 3], nor[at * 3 + 1], nor[at * 3 + 2]], o = flat ? v.sub(d, v.mul(up, v.dot(d, up) * flat)) : d; point(v.add(P[i], v.mul(o, r)), d, rgb, dk, i / n * twist + j / Q * 2, at, lips); if (i < n && j < Q) { const o = b0 + i * (Q + 1) + j; out.idx.push(o, o + 1, o + Q + 1, o + 1, o + Q + 2, o + Q + 1); } }
    }
  };
  // a felted dot: a low dome lying on the felt
  const dot = (p, n, rx, ry, rgb, z) => { const u = v.norm(v.cross(Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [0, 0, 1], n)), w = v.cross(n, u), at = nearest(p, z), b0 = out.twist.length, R = 4, S = 12;
    for (let i = 0; i <= R; i++) for (let j = 0; j <= S; j++) { const a = i / R * Math.PI / 2, th = j / S * 2 * Math.PI, d = v.add(v.mul(u, Math.cos(th) * rx * Math.sin(a)), v.mul(w, Math.sin(th) * ry * Math.sin(a))); point(v.add(p, v.add(d, v.mul(n, Math.cos(a) * 0.014 - 0.004))), v.norm(v.add(v.mul(n, 0.4 + Math.cos(a)), v.mul(d, 4))), rgb, 0.8, 0, at); if (i < R && j < S) { const o = b0 + i * (S + 1) + j; out.idx.push(o, o + S + 1, o + 1, o + 1, o + S + 1, o + S + 2); } } };
  return { tube, dot, nearest, done: () => ({ pos: new Float32Array(out.pos), nor: new Float32Array(out.nor), col: new Uint8Array(out.col), jnt: new Uint8Array(out.jnt), wgt: new Uint8Array(out.wgt), twist: new Float32Array(out.twist), lips: new Float32Array(out.lips), idx: new Uint32Array(out.idx) }) };
}
// a point any distance along a line of points
export function measure(line) {
  const len = [0]; for (let i = 1; i < line.length; i++) len.push(len[i - 1] + v.len(v.sub(line[i], line[i - 1])));
  return { length: len.at(-1), at: s => { let i = 1; while (i < len.length - 1 && len[i] < s) i++; return v.lerp(line[i - 1], line[i], (s - len[i - 1]) / (len[i] - len[i - 1])); } };
}
export function yarn({ coat, X, pins, look }) {
  const { pos, zone, idx } = coat, { tube, dot, done } = needle(coat);
  let seed = 9; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, c255 = (...a) => a.map(x => x / 255), trims = X.threads.filter(t => t.k === 'vein');
  for (const { k, p } of X.threads) {
    if (k === 'toe') tube(spline(p, 10), 0.0068, c255(166, 112, 112), 3, 0.8, 1);
    if (k === 'knot') tube(spline(p, 10), 0.012, c255(252, 222, 210), 1, 0.8, 1);
    if (k === 'cord') for (const m of [1, -1]) tube(spline(p, 70).map((q, i) => [q[0], q[1] + m * Math.cos(i / 70 * 44) * 0.009, q[2] + m * Math.sin(i / 70 * 44) * 0.004]), 0.0075, c255(252, 222, 210), 3, 0.8, 1);
    if (k === 'seam') {   // a sunk seam with a running stitch over it
      const z = p[0][1] > 1.05 ? 0 : 1, mid = z ? [0, 0.55, -0.1] : [0, X.head[1] - 0.2, X.head[2]], line = spline(p, 220); tube(spline(p, 110), 0.0065, c255(206, 140, 130), 12, 0.8, z);
      const { length, at: along } = measure(line);
      for (let s = 0.036; s + 0.075 < length; s += 0.072 * (0.85 + rnd() * 0.3) + 0.038) tube(Array.from({ length: 9 }, (_, j) => { const q = along(s + 0.072 * j / 8); return v.add(q, v.mul(v.norm(v.sub(q, mid)), Math.sin(j / 8 * Math.PI) * 0.018)); }), 0.011, c255(250, 212, 200), 1.5, 0.8, z);
    }
  }
  // The frills' trim. Each person's Venus shapes it on their side (CH-07): fire a row of teardrops, earth a leafy
  // sprig, air soft scallops, water waves, in yarn that leans to their colour. Without charts, cream waves.
  trims.forEach(({ p }, i) => {
    const f = X.frills[Math.floor(i / 4)], s = i % 4 < 2 ? 1 : -1, face = i % 2 ? -1 : 1, V = look?.venus?.[s > 0 ? 0 : 1], rgb = V ? mix(YARN, own(V.colour), LEAN) : YARN;
    if (!V || V.shape === 'waves') { tube(spline(p, 64), 0.0165, rgb, 11, 0.84, 3); return; }
    const [b, d, u, n] = [f.b, f.d, f.u, f.n].map(a => [a[0] * s, a[1], a[2]]), mine = idx.filter((_, q) => { const o = idx[q - q % 3]; if (zone[o] < 2.5) return false; const r = v.sub([pos[o * 3], pos[o * 3 + 1], pos[o * 3 + 2]], b); return pos[o * 3] * s > 0 && Math.abs(v.dot(r, n)) < 0.26 && Math.abs(v.dot(r, u)) < 0.36 && v.dot(r, d) > -0.25; });
    const on = (x, y) => { const o = v.add(b, v.add(v.mul(d, x * f.L), v.mul(u, y))), h = rayHit(pos, mine, v.add(o, v.mul(n, face * 0.5)), v.mul(n, -face)); return v.add(h ? h.p : v.add(o, v.mul(n, face * 0.13)), v.mul(n, face * 0.008)); };
    const leaf = (x0, y0, x1, y1, w) => tube(Array.from({ length: 9 }, (_, q) => on(x0 + (x1 - x0) * q / 8, y0 + (y1 - y0) * q / 8)), t => Math.max(0.003, Math.sin(Math.PI * t ** 0.75) * w), rgb, 0, 0.92, 3);
    if (V.shape === 'scallops') tube(Array.from({ length: 61 }, (_, q) => { const t = q / 60 * 5, a = (t - Math.min(4, Math.floor(t))) * Math.PI; return on(0.14 + (Math.min(4, Math.floor(t)) + 0.5 - 0.5 * Math.cos(a) * 1.0) * 0.136, -0.035 + 0.085 * Math.sin(a)); }), 0.0155, rgb, 11, 0.84, 3);
    else if (V.shape === 'teardrop') for (let q = 0; q < 5; q++) leaf(0.17 + q * 0.145, -0.05, 0.225 + q * 0.145, 0.06, 0.026);
    else { const y = t => 0.018 * Math.sin(t * 7); tube(Array.from({ length: 41 }, (_, q) => on(0.12 + q / 40 * 0.68, y(q / 40))), 0.0125, rgb, 9, 0.84, 3); for (let q = 0; q < 4; q++) for (const m of [1, -1]) { const t = 0.12 + q * 0.23 + (m < 0 ? 0.09 : 0), x = 0.12 + t * 0.68; leaf(x, y(t) + m * 0.01, x + 0.075, y(t) + m * 0.085, 0.02); } }
  });
  const M = k => (look?.markings || []).find(m => m.kind === k);
  for (const p of pins) {
    if (p.name === 'freckle') dot(p.at, p.n, 0.021 * p.size, 0.021 * p.size, mix(own(M('freckles').colour), [0.45, 0.24, 0.48], M('freckles').both ? 0.62 : 0.5), 0);
    if (p.name === 'spot') dot(p.at, p.n, 0.10 * p.size, 0.085 * p.size, mix(own(M('spots').colour), [0.62, 0.30, 0.34], M('spots').both ? 0.42 : 0.3), 0);
    if (p.name === 'crescent') { const u = v.norm(v.cross([0, 1, 0], p.n)), w = v.cross(p.n, u), k = p.size; tube(Array.from({ length: 25 }, (_, i) => { const a = Math.PI * (1.02 + i / 24 * 0.96) - 0.55; return v.add(v.add(p.at, v.mul(p.n, 0.012)), v.add(v.mul(u, Math.cos(a) * 0.105 * k), v.mul(w, (Math.sin(a) * 0.105 + 0.045) * k))); }), t => (0.006 + Math.sin(t * Math.PI) * 0.027) * k, mix(GOLD, own(M('crescent').colour), 0.22), 0, 0.92, 0); }
  }
  return done();
}

// ---------- her faces and playful moves ----------
// Serena accepted these on the test page (experiments/felt-axolotl/pose.js, December 22, 2026). A pose is { f, bone: { r, t, s } }:
// turns about x, y, z, shifts and stretches. f is her face, 19 numbers: each eye [lid down, cheek up, slant, brow, size],
// her own left first; the mouth [open, wide, curve (1 smile, -1 frown), o, wobble, sideways, tall]; blush; a one-sided smirk.
export const NF = 19;
const TAU = Math.PI * 2, S = Math.sin, Z = [0, 0, 0], ONE = [1, 1, 1], SIDES = [['L', 1], ['R', -1]], between = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k);
const ez = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * x * (x * (6 * x - 15) + 10); }, bell = (a, b, c, x) => Math.min(ez(a, b, x), 1 - ez(b, c, x));
const eye = (lid = 0, cheek = 0, slant = 0, brow = 0, size = 1) => [lid, cheek, slant, brow, size], mouth = ({ open = 0, wide = 1, curve = 1, o = 0, wob = 0, x = 0, tall = 0 } = {}) => [open, wide, curve, o, wob, x, tall];
const faceOf = (l, r, m, blush = 0, smirk = 0) => [...l, ...(r || l), ...m, blush, smirk];
const CALM = faceOf(eye(), null, mouth()), ASLEEP = faceOf(eye(1), null, mouth()), GLEE = faceOf(eye(0, 1), null, mouth({ open: 0.55, wide: 1.45 }), 0.35);
// f(i, side) gives a frill's [root, tip] turns; z lifts it. hold(1) fans them wide, hold(-1) lets them hang.
const frills = (p, f) => { for (const [s, m] of SIDES) for (let i = 1; i < 4; i++) { const [a, b] = f(i, m); p[`frill${i}.${s}`] = { r: [a[0], a[1] * m, a[2] * m] }; p[`frill${i}Tip.${s}`] = { r: [b[0], b[1] * m, b[2] * m] }; } };
const tails = (p, f) => { for (let k = 0; k < 4; k++) p['tail' + (k + 1)] = { r: f(k) }; };
const DOWN = [[1.05, 0.50], [0.88, 0.42], [0.62, 0.30]], FAN = [[0.30, 0.12], [0.14, 0.06], [-0.10, -0.05]], hold = (up, i) => (up < 0 ? DOWN : FAN)[i - 1].map(x => x * up);
const ripple = (t, i, m) => [S(t * TAU / 2.5 + i * 1.3 + m * 0.7) * 0.022, S(t * TAU / 2.5 + i * 1.3 - 0.6) * 0.03];
function rest(t) {   // sitting, facing front: what the rest start from
  const p = { f: CALM, head: { r: [0, 0, S(t * TAU / 5) * 0.012], t: [0, S(t * TAU / 2.5) * 0.008, 0] } };
  frills(p, (i, m) => ripple(t, i, m).map(x => [0, 0, x])); tails(p, k => [0, S(t * TAU / 2.5 - k * 0.5) * 0.05, 0]); return p;
}
// Two happy hops on the spot: her frills and tail press down as she rises, fly up as she falls, and settle.
const HOP = 0.62, OFF = 0.13, ON = 0.49, HOPS = 2; export const CHEER = HOPS * HOP + 0.95;
const flight = u => { const a = (u - OFF) / (ON - OFF); return a > 0 && a < 1 ? [4 * a * (1 - a), 1 - 2 * a] : [0, 0]; };   // how high, and how fast
function hopPose(t) {
  const end = HOPS * HOP, going = t < end, u = going ? t % HOP : HOP, p = rest(t), [air] = going ? flight(u) : [0];
  const drag = late => { let s = 0; for (let j = 0; j < 6; j++) { const q = t - late - j * 0.022; if (q > 0 && q < end) s += flight(q % HOP)[1] / 6; } return s; }, after = t - end + HOP - ON, ring = after > 0 ? S(after * 17) * Math.exp(-after * 5.5) * 0.30 : 0;
  const c = going ? Math.max(bell(0, 0.07, OFF + 0.05, u), bell(ON - 0.02, 0.55, HOP + 0.02, u) * 0.9) : Math.max(0, 1 - (t - end) * 7) * 0.5, d = drag(0.02), d2 = drag(0.075);
  p.air = air; p.hips = { r: [-air * 0.10, 0, 0], t: [0, air * 0.62 - c * 0.05, 0], s: [1 + c * 0.05, 1 - c * 0.10 + air * 0.04, 1 + c * 0.03] }; p.chest = { r: [c * 0.06 - air * 0.08, 0, 0] }; p.head = { r: [c * 0.07 - air * 0.05, 0, S(t * TAU / CHEER) * 0.05], t: [0, -c * 0.05, 0] };
  for (const [s, m] of SIDES) { p['frontUpr.' + s] = { r: [-air * 0.55, 0, m * air * 1.05], t: [0, air * 0.04, air * 0.05] }; p['frontPaw.' + s] = { r: [air * 0.25, 0, 0] }; p['hindUpr.' + s] = { r: [air * 0.40, 0, m * air * 0.16], t: [0, -air * 0.03, 0] }; p['hindFoot.' + s] = { r: [air * 0.45, 0, 0] }; }
  frills(p, () => [[0, 0, -d * 0.62 - ring * 0.6], [0, 0, -d2 * 0.80 - ring]]); tails(p, k => [-(k < 2 ? d : d2) * (0.24 + 0.07 * k) - ring * 0.25, 0, 0]);
  p.f = between(CALM, GLEE, going ? ez(0, 0.12, t) : 1 - ez(0.35, 0.85, t - end)); return p;
}
// The happy wiggle: a slow rock from side to side, lifting the paw on the light side.
export const ROCK = 4.2;
function rockPose(t) {
  const a = t * TAU / 1.4, s = S(a), l = S(a - 0.55), l2 = S(a - 1.05), p = rest(t);
  p.hips = { r: [0, 0, s * 0.12], t: [-s * 0.05, Math.abs(s) * 0.03, 0] }; p.chest = { r: [-0.04, 0, s * 0.04] }; p.head = { r: [-0.03, s * 0.05, s * 0.10 + l * 0.05], t: [0, Math.abs(Math.cos(a)) * -0.012, 0] };
  for (const [n, m] of SIDES) { const k = clamp(s * m, 0, 1); p['frontUpr.' + n] = { r: [-0.55 * k, 0, m * 0.85 * k], t: [0, 0.03 * k, 0.05 * k] }; p['frontPaw.' + n] = { r: [0.30 * k, 0, 0] }; }
  frills(p, (i, m) => { const [f, g] = hold(0.45, i); return [[0, 0, f - l * m * 0.11], [0, 0, g - l2 * m * 0.17]]; }); tails(p, k => [0, -S(a - 0.4 - k * 0.5) * (0.16 + 0.04 * k), 0]);
  p.f = faceOf(eye(0, 1), null, mouth({ open: 0.42, wide: 1.35 }), 0.35); return p;
}
// The sleepy stretch: paws up by her cheeks, a big yawn, then down again.
export const STRETCH = 3.6;
function stretchPose(t) {
  const k = Math.min(ez(0.25, 1.25, t), 1 - ez(2.7, 3.6, t)), y = Math.min(ez(0.35, 1.1, t), 1 - ez(2.5, 3.1, t)), sh = S(t * 17) * 0.010 * k, d = bell(0, 0.35, 1.3, t) * 0.8, p = rest(t);
  p.hips = { t: [0, k * 0.02, 0], s: [1 - 0.02 * k, 1 + 0.05 * k, 1] }; p.chest = { r: [-0.14 * k, 0, 0], t: [0, 0.05 * k, 0] }; p.head = { r: [-0.13 * k, 0, 0.03 * k + sh], t: [0, 0.07 * k, -0.04 * k] };
  for (const [n, m] of SIDES) { p['frontUpr.' + n] = { r: [-0.10 * k, 0, m * (2.36 * k + sh)], t: [m * 0.10 * k, 0.04 * k, 0.10 * k], s: [1 - 0.06 * k, 1 + 0.60 * k, 1 + 0.10 * k] }; p['frontPaw.' + n] = { r: [-0.55 * k, 0, m * 0.10 * k] }; }
  frills(p, i => { const a = hold(-1, i), b = hold(1, i); return [[0, 0, a[0] * d + b[0] * k], [0, 0, a[1] * d + b[1] * k]]; }); tails(p, () => [k * 0.06, sh * 3, 0]);
  p.f = between(CALM, faceOf(eye(), null, mouth({ o: 1, tall: 1 }), 0.15), y); p.f[1] = p.f[6] = Math.min(ez(0.30, 0.48, t), 1 - ez(2.95, 3.15, t)); return p;
}
// The game's fourteen feelings (expressions.mjs), each as CH-07's expression sheet draws it; upset is the sheet's pouty.
// r: her head's turn; up: her frills, 1 fanned to -1 hanging, or one number a side.
const M = (f, r, up = 0, x = {}) => ({ f, r, up: Array.isArray(up) ? up : [up, up], ...x });
const PAW = { 'frontUpr.R': { r: [-1.12, -0.10, 0], t: [-0.04, 0.05, 0.36], s: [1, 1.30, 1.45] }, 'frontPaw.R': { r: [0.35, 0, 0] } };   // one paw to her cheek
export const MOODS = {
  neutral: M(CALM, Z),
  happy: M(faceOf(eye(), null, mouth({ open: 0.40, wide: 1.40 })), [-0.03, 0, 0], 0.45),
  delighted: M(faceOf(eye(0, 1), null, mouth({ open: 1, wide: 1.80 }), 0.45), [-0.08, 0, 0.03], 1, { burst: 1 }),
  curious: M(faceOf(eye(0, 0, 0, 0, 1.03), null, mouth()), [0.02, 0, -0.34], [0.10, 0.55]),
  sleepy: M(faceOf(eye(1), null, mouth({ wide: 1.05 })), [0.13, 0, 0.02], -1, { t: [0, -0.05, 0.02] }),
  surprised: M(faceOf(eye(0, 0, 0, 0, 1.08), null, mouth({ o: 1 })), [-0.05, 0, 0], 0.8, { t: [0, 0.03, -0.03], start: 1 }),
  content: M(faceOf(eye(0, 1), null, mouth({ wide: 1.15 }), 0.20), [0.02, 0, 0.04], 0.15),
  affectionate: M(faceOf(eye(0.30, 0, -0.20, 0.85), null, mouth({ wide: 1.25 }), 0.70), [0.05, 0, -0.20], -0.12),
  mischievous: M(faceOf(eye(), eye(0, 1), mouth({ x: 0.05 }), 0.15, 1), [0.01, 0, 0.10], [0.55, -0.15]),
  determined: M(faceOf(eye(0.28, 0, 0.40, 1, 0.99), null, mouth({ wide: 1.10 })), [0.09, 0, 0], -0.20, { t: [0, -0.01, 0.05] }),
  bashful: M(faceOf(eye(0.44, 0, -0.24, 0.9), null, mouth({ wide: 1.10, x: 0.03 }), 1), [0.17, 0.14, 0.14], -0.55, { t: [0, -0.04, 0.02], paws: PAW }),
  confused: M(faceOf(eye(0, 0, 0, 0, 1.02), null, mouth({ wob: 1, x: -0.05 })), [0.02, 0, -0.30], [-0.45, 0.45]),
  proud: M(faceOf(eye(0.52, 0, -0.03, 0.85), null, mouth({ wide: 1.30 }), 0.15), [-0.15, 0, 0], 0.55, { t: [0, 0.03, -0.02], chest: { r: [-0.10, 0, 0], s: [1.04, 1.03, 1.05] } }),
  upset: M(faceOf(eye(0.44, 0, -0.10, 0.85), null, mouth({ curve: -1 }), 0.30), [0.15, 0, 0], -0.90, { t: [0, -0.04, 0.02] }),
};
function moodPose(name, t, age) {   // age: seconds she has felt it. In delight her frills tuck in, then spring wide.
  const m = MOODS[name], p = rest(t), sprung = m.burst || m.start, spring = sprung && age > 0.16 && age < 1.6 ? S((age - 0.16) * 13) * Math.exp(-(age - 0.16) * 4.5) * 0.45 : 0;
  p.f = m.f; if (m.chest) p.chest = m.chest; p.head = { r: v.add(m.r, p.head.r), t: v.add(m.t || Z, p.head.t) }; Object.assign(p, m.paws);
  const tuck = m.burst ? bell(0, 0.08, 0.24, age) : 0, b = m.burst ? Math.abs(S(t * TAU * 0.95)) * 0.045 : m.start ? bell(0, 0.10, 0.34, age) * 0.10 : 0; if (b) p.hips = { t: [0, b, 0], s: [1, 1 + b * 0.5, 1] };
  frills(p, (i, s) => { const [f, g] = hold(m.up[s > 0 ? 0 : 1], i), [a, c] = ripple(t, i, s), D = hold(-1, i); return [[0, tuck * 0.25, f * (1 - tuck) + D[0] * tuck * 0.6 + a + spring * 0.35], [0, tuck * 0.25, g * (1 - tuck) + D[1] * tuck * 0.6 + c + spring * 0.6]]; });
  tails(p, k => [m.start ? bell(0, 0.16, 0.7, age) * 0.16 : 0, m.burst ? S(t * TAU * 0.95 - k * 0.6) * 0.13 : S(t * TAU / 2.5 - k * 0.5) * 0.05, 0]); return p;
}

// ---------- how she moves ----------
// creaturePose() for her: the same inputs, and turns per bone as [x, y, z] (turned y, then x, then z). She has
// shifts too (bone: [x, y, z]), since a soft body settles as well as turns, stretches (sizes) and a drawn face.
// She sits up from a walk and lies down to sleep gradually, remembered per s.trail. Also from the game: stretch, which
// sets off her sleepy stretch when it jumps up; cheer and rock, the seconds since a happy hop or wiggle began; drowsy.
export const STEP = 0.74, SETTLE = { walk: 4.5, nap: 1.1 };
const memory = new WeakMap();
export function feltPose(B, s) {
  const t = s.t, still = !!s.reduced, wig = still ? 0 : clamp(s.wiggle || 0, 0, 1), sleep = !!s.asleep, moving = !!s.moving && !still, want = s.expression || null, much = clamp(s.intensity ?? 1, 0, 1);
  if (want && !MOODS[want]) throw RangeError('Unknown expression or intensity');
  let W = moving && !sleep ? 1 : 0, N = sleep ? 1 : 0, ph = t / STEP, mood = want, K = want ? much : 0, age = 9, joy = wig, yawn = null;
  if (s.trail && !still) {
    const m = memory.get(s.trail) || { t, W, N, ph: 0, mood, K, age, joy, yawn, pull: 0 }, dt = t - m.t, to = (a, b, r) => a + Math.sign(b - a) * Math.min(Math.abs(b - a), dt * r);
    if (dt >= 0 && dt < 0.5) {
      m.W = to(m.W, W, SETTLE.walk); m.N = to(m.N, N, s.hurry && !N ? 2.6 : SETTLE.nap); m.ph += dt / STEP; m.joy = Math.max(wig, m.joy - dt);
      if (m.mood === want) { m.K = to(m.K, want ? much : 0, 5); m.age += dt; } else if ((m.K = to(m.K, 0, 6)) <= 0) { m.mood = want; m.age = 0; }   // one feeling fades before the next begins
      if ((s.stretch || 0) > m.pull + 0.2) m.yawn = 0; else if (m.yawn != null && m.N < 0.4 && (m.yawn += dt * 1.2) > STRETCH) m.yawn = null;
    } else Object.assign(m, { W, N, mood, K, age, joy, yawn });
    m.t = t; m.pull = s.stretch || 0; memory.set(s.trail, m); W = smooth(m.W); N = smooth(m.N); ph = m.ph; mood = m.mood; K = smooth(m.K); age = m.age; joy = m.joy; yawn = m.yawn;
  }
  const T = {}, D = {}, size = {}, add = (b, x, y, z) => { const q = T[b] ??= [0, 0, 0]; q[0] += x; q[1] += y; q[2] += z; }, shift = (b, x, y, z) => { const q = D[b] ??= [0, 0, 0]; q[0] += x; q[1] += y; q[2] += z; };
  const A = 1 - N, up = A * (1 - W), calm = still ? 0 : 1, br = S(t * (sleep ? 1.65 : 2.1)) * (still ? 0.4 : 1); let f = CALM.slice(), air = 0;
  const FR = [[B.sway.left, 1, 0], [B.sway.right, -1, 1]], tipOf = b => b.replace('.', 'Tip.');
  // sitting: breathing, small looks about
  add(B.head, 0, A * calm * S(t * 0.7) * 0.06, A * calm * S(t * 0.9) * 0.035); shift(B.head, 0, br * 0.008 * calm, 0);
  const swing = s.tail === 'sweep' ? 1.7 : 1; B.tail.forEach((b, i) => add(b, 0, A * calm * S(t * 2.4 - i * 0.7) * 0.11 * swing * (1 - W), 0));
  for (const [list, m, e] of FR) list.forEach((b, i) => { add(b, 0, 0, m * calm * S(t * 2.2 + i * 1.1 + e) * 0.035); add(tipOf(b), 0, 0, m * calm * (S(t * 2.2 + i * 1.1 + e) * 0.0175 + S(t * 2.2 + i * 1.1 + e - 0.7) * 0.03)); });
  // what she's feeling and doing, each eased over the last: face by k, body only as far as she's sitting up
  const over = (p, k, face = 1) => {
    if (k <= 0) return; f = between(f, p.f, k * A * face); air += ((p.air || 0) - air) * k * up; k *= up; if (k <= 0) return;
    for (const n of new Set([...Object.keys(T), ...Object.keys(D), ...Object.keys(size), ...Object.keys(p)])) { if (n === 'f' || n === 'air') continue; const q = p[n] || {}; T[n] = between(T[n] || Z, q.r || Z, k); D[n] = between(D[n] || Z, q.t || Z, k); if (q.s || size[n]) size[n] = between(size[n] || ONE, q.s || ONE, k); }
  };
  const T0 = still ? 0 : t, glad = want ? 0 : smooth(clamp(s.delight || 0, 0, 1)), glee = smooth(clamp(joy / 0.45, 0, 1)), during = (x, long) => (still || x == null || x < 0 || x > long ? 0 : Math.min(ez(0, 0.35, x), 1 - ez(long - 0.5, long, x)));
  if (s.drowsy && !want) over(moodPose('sleepy', T0, 9), 0.5);
  if (mood) over(moodPose(mood, T0, age), K);
  const rocking = during(s.rock, ROCK), hopping = still || s.cheer == null || s.cheer < 0 || s.cheer > CHEER ? 0 : Math.min(ez(0, 0.10, s.cheer), 1 - ez(CHEER - 0.35, CHEER, s.cheer));
  // Cheer and rock keep their full movement while the named face fades in or out.
  if (rocking) over(rockPose(s.rock), rocking, 1 - K);
  if (yawn != null && !still) over(stretchPose(yawn), Math.min(ez(0, 0.15, yawn), 1 - ez(STRETCH - 0.3, STRETCH, yawn)));
  if (hopping) over(hopPose(s.cheer), hopping, 1 - K);
  // a pat, and being glad: a shimmy, and her frills out
  const pat = wig * (1 - hopping), shimmy = S(t * 14) * pat;
  add(B.head, -0.04 * pat, shimmy * 0.05, -shimmy * 0.10); add('hips', 0, 0, shimmy * 0.09); add(B.chest, -0.05 * pat, 0, -shimmy * 0.06); shift('hips', 0, Math.abs(shimmy) * 0.03, 0);
  const curl = s.tail === 'curl' ? 0.34 : 0; B.tail.forEach((b, i) => add(b, curl * (i + 1) * 0.5 * (1 - N * 0.7), A * shimmy * 0.12, 0));
  for (const [list, m, e] of FR) list.forEach((b, i) => { const [r, u] = hold(0.45 * glad * A * (1 - hopping), i + 1), out = (s.ears?.[e] || 0) * 0.4 * (1 - hopping) + 0.15 * pat + pat * 0.14 * S(t * 16 + i); add(b, 0, 0, m * (out + r)); add(tipOf(b), 0, 0, m * (out * 0.5 + u)); });
  f = between(f, GLEE, Math.max(glee, glad) * (1 - K) * A * (1 - hopping));
  // a small rolling waddle
  if (W > 0) {
    const a = ph * TAU, c = Math.cos(a), k = S(a), up = Math.abs(c);
    add('hips', 0.03 * W, k * 0.10 * W, k * 0.085 * W); shift('hips', -k * 0.025 * W, (0.055 + up * 0.04) * W, 0); add(B.chest, 0.10 * W, -k * 0.17 * W, -k * 0.05 * W); shift(B.chest, 0, 0, 0.02 * W);
    add(B.head, (-0.10 + S(a * 2 + 0.6) * 0.035) * W, k * 0.07 * W, (-k * 0.095 + S(a + 0.5) * 0.02) * W); shift(B.head, 0, S(a * 2 - 0.5) * 0.014 * W, 0.02 * W);
    for (const [leg, m, paw, far, lift] of B.steps) { const q = k * m, r = Math.max(0, c * m); add(leg, -q * far * W, 0, 0); add(paw, (q * far * 0.75 - r * 0.25) * W, 0, 0); shift(paw, 0, (r * lift - 0.047) * W, 0); }
    B.tail.forEach((b, i) => add(b, 0, S(a - i * 0.7) * -(0.20 + i * 0.035) * W * (swing > 1 ? 1.25 : 1), 0));
    for (const [list, m] of FR) list.forEach((b, i) => { add(b, 0, 0, m * S(a * 2 - 0.8 - i * 0.3) * 0.07 * W); add(tipOf(b), 0, 0, m * S(a * 2 - 1.6 - i * 0.3) * 0.12 * W); });
  }
  // asleep: on her cushion she dozes sitting up under the blanket; anywhere else she lies with her chin on the ground
  // and her tail curled round
  if (N > 0) {
    const b = br * N;
    if (s.tucked) { add(B.head, 0.16 * N, 0.05 * N, 0.13 * N + b * 0.01); shift(B.head, 0, -0.05 * N, 0.02 * N); B.tail.forEach((x, i) => add(x, 0, -[0.5, 0.45, 0.4, 0.3][i] * N, 0)); }
    else {
      add(B.chest, 0.34 * N, 0.08 * N, 0); shift(B.chest, 0, -0.10 * N, 0.04 * N); add(B.head, -0.30 * N, 0.42 * N, -0.12 * N + b * 0.006); shift(B.head, 0.08 * N, -0.60 * N + b * 0.010, 0.30 * N);
      B.tail.forEach((x, i) => add(x, 0, -[1.05, 0.75, 0.55, 0.45][i] * N, 0)); shift(B.tail[0], 0.12 * N, -0.04 * N, 0.08 * N);
    }
    for (const [list, m] of FR) list.forEach((x, i) => add(x, 0, 0, m * ((s.tucked ? -0.12 : m > 0 ? 0.08 : -0.10) + i * 0.05 + b * 0.012) * N));
    f = between(f, ASLEEP, smooth(clamp(N * 1.6, 0, 1)));
  }
  // the frills and tail follow a turn late (makeTrail), as every companion's do
  const tr = still ? null : s.trail;
  if (tr) for (const [root, tip] of B.trail) { add(root, 0, tr.root || 0, 0); add(tip, 0, (tr.tip || 0) - (tr.root || 0), 0); }
  if (tr?.tail) { const [base, ...more] = B.tail; add(base, 0, tr.tail, 0); for (const b of more) add(b, 0, (tr.tailTip - tr.tail) / more.length, 0); }
  for (const [leg] of B.legs) T[leg] ??= [0, 0, 0];
  // her blinks curve up, as Serena liked them; only sleepiness brings the lids down
  const shut = clamp((1 - Math.min(s.eyes ?? 1, tr?.eyes ?? 1)) / 0.88, 0, 1) * A;
  for (const o of [0, 5]) if (s.drowsy && !want) { const l = f[o] = Math.max(f[o], shut), half = A * (1 - Math.abs(2 * l - 1)); f[o + 2] -= 0.22 * half; f[o + 3] = Math.max(f[o + 3], 0.8 * half); }   // heavy lids slope down and out, or she looks cross
    else if (f[o] < 0.25 && f[o + 1] < 0.4) f[o + 1] += (1 - f[o + 1]) * shut;
  const c = size[B.chest] || ONE, k = still ? 0.4 : 1; delete size[B.chest];
  return { turns: T, shifts: D, sizes: size, face: f, air, mouthWidth: 1, smile: 1, asleep: N, chest: [c[0] * (1 + br * 0.006 * k), c[1] * (1 + br * 0.008 * k), c[2] * (1 + br * 0.008 * k)], eyes: 1 - 0.88 * Math.max(f[0], f[1]) };
}
