// The felt axolotl (D-075): the look Serena chose, built outside the game in experiments/felt-axolotl and drawn
// here by src/render/felt.js. This half has no engine in it: her colours, the marks and trims her two charts give
// her, her yarn and loose wool, and how she moves. Her sheet is CH-07. The art leads; match it, not this file.
// Everything is in the model's own units: she stands on y = 0, faces +z, and her left is +x.
import { readGlb, writeGlb, feltColours, rayHit, maskAt } from './creatures.js';
import { targetPose } from './expressions.mjs';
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
const YARN = [244 / 255, 196 / 255, 188 / 255], GOLD = [0.89, 0.68, 0.33], INK = [0.36, 0.23, 0.18], LEAN = 0.5;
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
// flat (0..1) presses a tube down against the felt it lies on.
export function needle({ pos, nor, jnt, wgt, zone }) {
  const cell = 0.09, grid = new Map(), key = (x, y, z) => Math.floor(x / cell) + ',' + Math.floor(y / cell) + ',' + Math.floor(z / cell);
  for (let i = 0; i < zone.length; i++) { const k = key(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(i); }
  const nearest = (p, z) => { let best = 0, bd = 1e9; for (let r = 1; r < 4 && bd > 1e8; r++) for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) for (let c = -r; c <= r; c++) for (const i of grid.get(key(p[0] + a * cell, p[1] + b * cell, p[2] + c * cell)) || []) { if (zone[i] !== z) continue; const d = near(pos, i * 3, ...p); if (d < bd) { bd = d; best = i; } } return best; };
  const out = { pos: [], nor: [], col: [], jnt: [], wgt: [], twist: [], lips: [], idx: [] };
  const point = (p, n, rgb, dk, tw, i, lips = 0) => { out.pos.push(...p); out.nor.push(...n); out.col.push(...rgb.map(x => Math.round(clamp(x, 0, 1) * 255)), dk * 255); out.twist.push(tw); out.lips.push(lips); for (let q = 0; q < 4; q++) { out.jnt.push(jnt[i * 4 + q]); out.wgt.push(wgt[i * 4 + q]); } };
  const tube = (P, thick, rgb, twist, dk, z, lips = 0, flat = 0) => {
    const n = P.length - 1, Q = 6, b0 = out.twist.length; let N = null;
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
    if (k === 'mouth') tube(spline(p, 70), 0.0135, INK, 7, 0.8, 0, 1);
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

// ---------- how she moves ----------
// creaturePose() for her: the same inputs, and turns per bone as [x, y, z] (turned y, then x, then z). She has
// shifts too (bone: [x, y, z]), since a soft body settles as well as turns. smile: 1, her closed eyes curve up,
// happy; -1, down, asleep. She sits up from a walk and lies down to sleep gradually, remembered per s.trail.
export const STEP = 0.74, SETTLE = { walk: 4.5, nap: 1.1 };
const memory = new WeakMap(), TAU = Math.PI * 2;
export function feltPose(B, s) {
  const t = s.t, still = !!s.reduced, wig = still ? 0 : clamp(s.wiggle || 0, 0, 1), sleep = !!s.asleep, moving = !!s.moving && !still, S = Math.sin;
  const face = targetPose('companion', s.expression || 'delighted', s.expression ? (s.intensity ?? 1) : (sleep ? 0 : s.delight || 0));
  let W = moving && !sleep ? 1 : 0, N = sleep ? 1 : 0, ph = t / STEP;
  if (s.trail && !still) {
    const m = memory.get(s.trail) || { t, W, N, ph: 0 }, dt = t - m.t, to = (a, b, r) => a + Math.sign(b - a) * Math.min(Math.abs(b - a), dt * r);
    if (dt >= 0 && dt < 0.5) { m.W = to(m.W, W, SETTLE.walk); m.N = to(m.N, N, SETTLE.nap); m.ph += dt / STEP; } else { m.W = W; m.N = N; }
    m.t = t; memory.set(s.trail, m); W = smooth(m.W); N = smooth(m.N); ph = m.ph;
  }
  const T = {}, D = {}, add = (b, x, y, z) => { const q = T[b] ??= [0, 0, 0]; q[0] += x; q[1] += y; q[2] += z; }, shift = (b, x, y, z) => { const q = D[b] ??= [0, 0, 0]; q[0] += x; q[1] += y; q[2] += z; };
  const A = 1 - N, calm = still ? 0 : 1, br = S(t * (sleep ? 1.65 : 2.1)) * (still ? 0.4 : 1), joy = S(t * 14) * wig;
  // sitting: breathing, small looks about, the tilt of whatever she's feeling
  add(B.head, 0, A * calm * S(t * 0.7) * 0.06 + joy * 0.05, A * (face.tilt * 0.22 + calm * S(t * 0.9) * 0.035) - joy * 0.10); shift(B.head, 0, br * 0.008 * calm, 0);
  add('hips', 0, 0, joy * 0.09); add(B.chest, -0.05 * wig, 0, -joy * 0.06); shift('hips', 0, Math.abs(joy) * 0.03, 0);
  const curl = s.tail === 'curl' ? 0.34 : 0, swing = s.tail === 'sweep' ? 1.7 : 1;
  B.tail.forEach((b, i) => add(b, curl * (i + 1) * 0.5 * (1 - N * 0.7), A * calm * (S(t * 2.4 - i * 0.7) * 0.11 * swing * (1 - W) + joy * 0.12), 0));
  for (const [list, m, e] of [[B.sway.left, 1, 0], [B.sway.right, -1, 1]]) list.forEach((b, i) => {
    const out = A * face.lift * 0.17 + (s.ears?.[e] || 0) * 0.4 + 0.15 * wig + calm * (S(t * 2.2 + i * 1.1 + e) * 0.035 + wig * 0.14 * S(t * 16 + i)), tip = b.replace('.', 'Tip.');
    add(b, 0, 0, m * out); add(tip, 0, 0, m * (out * 0.5 + calm * S(t * 2.2 + i * 1.1 + e - 0.7) * 0.03));
  });
  // a small rolling waddle
  if (W > 0) {
    const a = ph * TAU, c = Math.cos(a), k = S(a), up = Math.abs(c);
    add('hips', 0.03 * W, k * 0.10 * W, k * 0.085 * W); shift('hips', -k * 0.025 * W, (0.055 + up * 0.04) * W, 0); add(B.chest, 0.10 * W, -k * 0.17 * W, -k * 0.05 * W); shift(B.chest, 0, 0, 0.02 * W);
    add(B.head, (-0.10 + S(a * 2 + 0.6) * 0.035) * W, k * 0.07 * W, (-k * 0.095 + S(a + 0.5) * 0.02) * W); shift(B.head, 0, S(a * 2 - 0.5) * 0.014 * W, 0.02 * W);
    for (const [leg, m, paw, far, lift] of B.steps) { const q = k * m, r = Math.max(0, c * m); add(leg, -q * far * W, 0, 0); add(paw, (q * far * 0.75 - r * 0.25) * W, 0, 0); shift(paw, 0, (r * lift - 0.047) * W, 0); }
    B.tail.forEach((b, i) => add(b, 0, S(a - i * 0.7) * -(0.20 + i * 0.035) * W * (swing > 1 ? 1.25 : 1), 0));
    for (const [list, m] of [[B.sway.left, 1], [B.sway.right, -1]]) list.forEach((b, i) => { add(b, 0, 0, m * S(a * 2 - 0.8 - i * 0.3) * 0.07 * W); add(b.replace('.', 'Tip.'), 0, 0, m * S(a * 2 - 1.6 - i * 0.3) * 0.12 * W); });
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
    for (const [list, m] of [[B.sway.left, 1], [B.sway.right, -1]]) list.forEach((x, i) => add(x, 0, 0, m * ((s.tucked ? -0.12 : m > 0 ? 0.08 : -0.10) + i * 0.05 + b * 0.012) * N));
  }
  // the frills and tail follow a turn late (makeTrail), as every companion's do
  const tr = still ? null : s.trail;
  if (tr) for (const [root, tip] of B.trail) { add(root, 0, tr.root, 0); add(tip, 0, tr.tip - tr.root, 0); }
  if (tr?.tail) { const [base, ...more] = B.tail; add(base, 0, tr.tail, 0); for (const b of more) add(b, 0, (tr.tailTip - tr.tail) / more.length, 0); }
  for (const [leg] of B.legs) T[leg] ??= [0, 0, 0];
  const open = face.lid * Math.max(0.14, Math.min(s.eyes ?? 1, tr?.eyes ?? 1)), glee = smooth(clamp(wig / 0.45, 0, 1));
  const eyes = open + ((sleep ? 0.12 : open) - open) * smooth(clamp(N * 1.6, 0, 1)), chest = still ? 0.4 : 1;
  return { turns: T, shifts: D, mouthWidth: 1 + face.smile * 0.15, chest: [1 + br * 0.006 * chest, 1 + br * 0.008 * chest, 1 + br * 0.008 * chest], eyes: eyes + (0.12 - eyes) * glee, smile: sleep ? -1 : 1, asleep: N };
}
