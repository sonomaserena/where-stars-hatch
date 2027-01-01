// The felt bunny (CH-06): the look Serena approved, built outside the game in experiments/felt-bunny and drawn here
// by src/render/felt.js with the shaders in src/render/felt-bunny.js. No engine in this half: her colours, the marks,
// ear patterns and tail her two charts give her, her stitches and loose curls, her faces, and how she moves.
// The art leads; match CH-06, not this file. She stands on y = 0, faces +z, and her own left is +x.
import { readGlb, writeGlb, feltColours, rayHit, maskAt } from './creatures.js';
import { read, own, fresh, needle, measure, spline } from './felt.js';
import { v, mix, basisQuat, quatAxis, quatMul, smooth, clamp } from './math.js';

const c255 = (...a) => a.map(x => x / 255), CREAM = c255(255, 238, 220), GOLD = [0.93, 0.68, 0.34];
const LEAN = 0.3;   // how far an ear pattern's cream leans to the person whose Venus shaped it, so it still shows on the lining
const FRECKLES = [[-0.12, 0.055], [-0.015, 0.11], [0.12, 0.04], [0.015, -0.075]];
const LEAVES = [[0, 1.925, 0.19, 0.085], [-0.25, 1.885, 0.095, 0.060], [0.25, 1.885, 0.095, 0.060]];   // an earth Moon's: a tall gold leaf and a small one each side
const MARKS = ['freckle', 'spot', 'crescent'];
export const SAMPLE = [{ shape: 'teardrop' }, { shape: 'scallops' }];   // the sheet's couple, worn until there are charts
const near3 = (a, x, y, z) => Math.hypot(a[0] - x, a[1] - y, a[2] - z);

export function prepareBunny(bytes, spec, look, stage) {
  const g = readGlb(bytes), { json } = g, at = json.meshes[0].primitives[0].attributes, X = json.extras, F = spec.face;
  const pos = read(g, at.POSITION, 3), col = read(g, at.COLOR_0, 4), zone = read(g, at._ZONE, 1), all = read(g, json.meshes[0].primitives[0].indices, 1), jnt = read(g, at.JOINTS_0, 4), wgt = read(g, at.WEIGHTS_0, 4);
  const bones = json.skins[0].joints.map(i => json.nodes[i]), index = n => bones.findIndex(b => b.name === n), limb = bones.map(b => /^(front|hind)/.test(b.name));
  // one person's colour in her coat, the other's in her ears and down her front, as CH-06's colour pairs have it
  const plain = feltColours(spec), C = fresh(plain, feltColours(spec, look), spec, look), lean = k => C[k].map((x, i) => (x / Math.max(plain[k][i], 0.01)) ** (1 / 2.2));
  const by = { base: lean('base'), inner: lean('inner'), belly: lean('belly') }, bib = spec.zones.find(z => z.color === 'belly');
  const marks = look?.markings || [], mark = k => marks.find(m => m.kind === k), rosy = mark('blush'), rose = rosy && mix([0.965, 0.56, 0.47], own(rosy.colour), 0.1);
  if (look?.coat) for (let i = 0; i < zone.length; i++) {
    const p = [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]], z = zone[i]; if (z === 5) continue;
    let arm = 0; for (let j = 0; j < 4; j++) if (limb[jnt[i * 4 + j]]) arm += wgt[i * 4 + j] / 255;
    const k = z === 4 ? by.inner : z === 2 ? mix([1, 1, 1], by.base, 0.45) : z === 1 && arm < 0.5 ? mix(by.base, by.belly, maskAt(bib.mask, p) * bib.amount) : by.base;
    const keep = z === 0 && p[2] > 0.3 ? 0.75 * smooth(clamp(1.7 - Math.hypot((Math.abs(p[0]) - F.cheeks[0]) / 0.25, (p[1] - F.cheeks[1]) / 0.2), 0, 1)) : 0;   // her blush stays her own
    for (let j = 0; j < 3; j++) { const c = col[i * 4 + j] / 255; col[i * 4 + j] = Math.round(Math.min(1, c * (k[j] + (1 - k[j]) * keep)) * 255); }
  }
  if (rosy) for (let i = 0; i < zone.length; i++) if (zone[i] === 0 && pos[i * 3 + 2] > 0.1) {
    const r = Math.hypot((Math.abs(pos[i * 3]) - F.cheeks[0]) / 0.25, (pos[i * 3 + 1] - F.cheeks[1]) / 0.2), m = smooth(clamp(1.7 - r, 0, 1)) * (rosy.both ? 0.62 : 0.45);
    for (let j = 0; j < 3; j++) col[i * 4 + j] = Math.round(col[i * 4 + j] + (rose[j] * 255 - col[i * 4 + j]) * m);
  }
  // the tail Mars gave her: the pom-pom sitting short, on an upward curl, or at the end of a long sweep
  const tail = look?.tail || 'plain', T = X.tails[tail], drop = T ? (tail === 'curl' ? 7 : 6) : -1, tip = bones[index(spec.bones.nub)], idx = all.filter((_, i) => { const z = zone[all[i - i % 3]]; return z < 5.5 || (T && z !== drop); });
  if (T) {
    const was = v.add(home(spec.bones.tail[0]), tip.translation), move = v.sub(T.pom, was); tip.translation = v.add(tip.translation, move);
    for (let i = 0; i < zone.length; i++) if (zone[i] === 2) { for (let j = 0; j < 3; j++) pos[i * 3 + j] += move[j]; col[i * 4 + 3] = Math.max(col[i * 4 + 3], 200); }   // (out from the shade of her back)
  }
  const put = (a, data) => g.bin.set(new Uint8Array(data.buffer, data.byteOffset, data.byteLength), json.bufferViews[json.accessors[a].bufferView].byteOffset); put(at.COLOR_0, col); put(at.POSITION, pos);

  // where things sit, each on the bone that carries it, as { name, bone, p, r } in that bone's space
  const up = bones.map(() => -1); bones.forEach((b, i) => (b.children || []).forEach(k => { up[k] = i; }));
  const rest = []; bones.forEach((b, i) => { rest[i] = up[i] < 0 ? [...b.translation] : v.add(rest[up[i]], b.translation); });
  function home(n) { let i = index(n), p = [0, 0, 0]; while (i >= 0) { p = v.add(p, bones[i].translation); const me = i; i = bones.findIndex(b => (b.children || []).includes(me)); } return p; }
  const pins = [], pin = (name, bone, p, n, size = 1) => { const u = v.norm(v.sub([0, 1, 0], v.mul(n, n[1]))); pins.push({ name, bone, p: v.sub(p, home(bone)), r: basisQuat(u, n), at: p, n, size }); };
  const headTris = idx.filter((_, i) => zone[idx[i - i % 3]] === 0), H = spec.bones.head, front = (x, y) => rayHit(pos, headTris, [x, y, 4], [0, 0, -1]);
  const face = (x, y) => { const hits = [[0, 0], [0.05, 0], [-0.05, 0], [0, 0.05], [0, -0.05]].map(([a, b]) => front(x + a, y + b)); return hits[0] && { p: hits[0].p, n: v.norm(hits.filter(Boolean).reduce((a, h) => v.add(a, h.n), [0, 0, 0])) }; };
  for (const s of [-1, 1]) {
    const e = face(s * F.eyes[0], F.eyes[1]), b = face(s * F.cheeks[0], F.cheeks[1]), m = face(s * F.mouth[0], F.mouth[1]);
    const n = X.eye.n[Math.floor(X.eye.n.length / 2)]; pin(s < 0 ? 'eyeL' : 'eyeR', H, e.p, [n[0] * s, n[1], n[2]]); pin('blush', H, b.p, b.n); pin('mouth', H, m.p, m.n);
    if (mark('freckles')) for (const [dx, dy] of FRECKLES) { const h = face(s * (F.cheeks[0] + dx), F.cheeks[1] + dy); pin('freckle', H, h.p, h.n, mark('freckles').both ? 1.25 : 1); }
  }
  pin('nose', H, X.nose, [0, 0, 1]);
  if (mark('spots')) for (const [x, y] of LEAVES) { const h = face(x, y); pin('spot', H, h.p, h.n, mark('spots').both ? 1.18 : 1); }
  if (mark('crescent')) { const h = face(0, F.brow); pin('crescent', H, h.p, h.n, mark('crescent').both ? 1.18 : 1); }
  const E = X.ear; if (look?.venus) look.venus.forEach((o, w) => { const s = w ? -1 : 1, p = v.add(E.b, v.mul(E.d, E.L * 0.55)); pin('venus', `ear3.${w ? 'R' : 'L'}`, [p[0] * s, p[1], p[2]], [E.n[0] * s, E.n[1], E.n[2]]); });
  // two wing buds on her upper back and somewhere to hold an apple, in the old models' size (rides)
  const scale = spec.height / (spec.bounds.top - spec.bounds.floor), k = spec.rides, chest = spec.bones.chest, back = idx.filter((_, i) => zone[idx[i - i % 3]] === 1);
  const buds = [1, -1].map(side => { const d = v.norm([0, -0.35, 1]), aim = [spec.bud[0] * side, spec.bud[1], spec.bud[2]], h = rayHit(pos, back, v.sub(aim, v.mul(d, 2)), d) || { p: aim, n: [0, 0, -1] };
    return { side: side > 0 ? 'A' : 'B', bone: chest, p: v.mul(v.sub(v.add(h.p, v.mul(h.n, 0.02)), home(chest)), 1 / k), r: basisQuat([0, 1, 0], [0, 0, -1]) }; });
  const lip = front(0, F.mouth[1] - 0.05), hold = { bone: H, p: v.mul(v.sub(v.add(lip.p, [0, -0.03, 0.15]), home(H)), 1 / k) };
  const parts = () => ({ kind: 'bunny', rides: k, bones: bones.map((b, i) => ({ name: b.name, up: up[i], at: b.translation, rest: rest[i], scale: b.scale || [1, 1, 1] })), coat: { pos, col, zone, idx, jnt, wgt, nor: read(g, at.NORMAL, 3) }, X, pins, look, lean: by, eyes: pins.filter(p => /^eye/.test(p.name)) });
  return { glb: writeGlb(json, g.bin), pins, buds, hold, scale, floor: -spec.bounds.floor * scale, bones: spec.bones, tail, colours: C, stage, felt: parts };
}

// ---------- her loose wool: short tight curls ----------
// Each is rooted on the coat and carries that spot's bones. In random order, so drawing only the first few thins her
// evenly from far away. By zone: head, body, pom-pom, ears, lining, nose, and the two stalks.
const GROW = [{ d: 1, len: 0.072, stray: 0.022 }, { d: 1.05, len: 0.066, stray: 0.02 }, { d: 2, len: 0.075, stray: 0.05 }, { d: 1, len: 0.060, stray: 0.022 }, { d: 0.55, len: 0.045, stray: 0, pale: [250, 204, 188] }, { d: 0 }, { d: 1.05, len: 0.066, stray: 0.02 }, { d: 1.05, len: 0.066, stray: 0.02 }];
export const CURLS = 32000;
export function curls({ coat: { pos, nor, col, jnt, wgt, zone, idx }, X, pins, lean }, count = CURLS) {
  const PALE = GROW.map((G, z) => (G.pale || [255, 243, 228]).map((c, j) => c * (1 + ((z === 4 ? lean.inner : lean.base)[j] - 1) * (z === 4 ? 0.85 : z === 2 ? 0.3 : 0.6)))), FAWN = [0.965, 0.885, 0.775], [ex, ey] = X.eyeAt, [bx, by] = X.blush;
  let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const F = idx.length / 3, sum = new Float32Array(F); let total = 0;
  for (let f = 0; f < F; f++) { const [a, b, c] = [0, 1, 2].map(k => idx[f * 3 + k] * 3), e = [0, 1, 2].map(k => pos[b + k] - pos[a + k]), q = [0, 1, 2].map(k => pos[c + k] - pos[a + k]); total += v.len(v.cross(e, q)) * GROW[zone[idx[f * 3]]].d; sum[f] = total; }
  const root = new Float32Array(count * 3), shape = new Float32Array(count * 4), way = new Int8Array(count * 4), lie = new Int8Array(count * 4), tone = new Uint8Array(count * 4), bone = new Uint8Array(count * 4), hold = new Uint8Array(count * 4);
  const marks = pins.filter(p => MARKS.includes(p.name)), clear = { freckle: 0.035, spot: 0.11, crescent: 0.21 };
  let n = 0;
  for (let tries = 0; n < count && tries < count * 3; tries++) {
    const r = rnd() * total; let lo = 0, hi = F - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (sum[m] < r) lo = m + 1; else hi = m; }
    let a = rnd(), b = rnd(); if (a + b > 1) { a = 1 - a; b = 1 - b; }
    const w = 1 - a - b, [i0, i1, i2] = [idx[lo * 3], idx[lo * 3 + 1], idx[lo * 3 + 2]], z = zone[i0], G = GROW[z], at = (q, s, j) => q[i0 * s + j] * w + q[i1 * s + j] * a + q[i2 * s + j] * b;
    const x = at(pos, 3, 0), y = at(pos, 3, 1), zz = at(pos, 3, 2), ax = Math.abs(x); let short = 1, mute = 1;
    if (z === 0) {   // clear of her eyes and marks, cropped round her mouth and along the seam, quiet over the blush
      const eye = zz > 0.2 ? Math.hypot((ax - ex) / 0.13, (y - ey) / 0.18) : 9, lips = zz > 0.4 ? Math.hypot(x / 0.21, (y - 1.30) / 0.15) : 9;
      if (eye < 1 || marks.some(p => near3(p.at, x, y, zz) < clear[p.name] * p.size)) continue;
      short = Math.min(1, 0.30 + 0.55 * Math.min(eye - 1, Math.max(0, lips - 0.6))) * (ax < 0.035 && (y > 1.5 || zz < 0) ? 0.35 : 1);
      if (zz > 0.1) mute = Math.min(1, 0.25 + 0.75 * Math.max(0, Math.hypot((ax - bx) / 0.24, (y - by) / 0.20) - 0.5));
    } else if (z === 1 || z > 5) { if (y < 0.03 || y > 1.0) continue; short = y < 0.2 ? 0.55 : ax < 0.035 ? 0.35 : 1; }
    root.set([x, y, zz], n * 3); for (let j = 0; j < 3; j++) way[n * 4 + j] = at(nor, 3, j) * 127; way[n * 4 + 3] = at(col, 4, 3) / 255 * 127;
    const turn = rnd() * 6.283, q = rnd() * 2 - 1, s1 = Math.sqrt(1 - q * q); lie.set([s1 * Math.cos(turn) * 127, s1 * Math.sin(turn) * 127, q * 127, rnd() * 127], n * 4);
    const stray = rnd() < G.stray, luck = rnd(), pale = (luck < 0.66 ? 0.35 + 0.65 * rnd() : 0) * mute, P = PALE[z];
    for (let j = 0; j < 3; j++) tone[n * 4 + j] = Math.min(255, (at(col, 4, j) * (1 - pale) + P[j] * pale) * (luck > 0.86 ? FAWN[j] : 1)); tone[n * 4 + 3] = 255;
    const big = w > a ? (w > b ? i0 : i2) : a > b ? i1 : i2; for (let j = 0; j < 4; j++) { bone[n * 4 + j] = jnt[big * 4 + j]; hold[n * 4 + j] = wgt[big * 4 + j]; }
    shape.set([(stray ? G.len * (1.1 + rnd() * 0.8) : G.len * (0.75 + rnd())) * short, stray ? 0.10 + rnd() * 0.26 : 0.05 + rnd() * 0.16, (rnd() < 0.5 ? -1 : 1) * (stray ? 1 + rnd() * 2.5 : 2.6 + rnd() * 2.6), rnd() * 6.283], n * 4); n++;
  }
  return { count: n, root, shape, way, lie, tone, bone, hold };
}

// ---------- stitches, ear patterns and marks ----------
export function stitches({ coat, X, pins, look }) {
  const { tube, dot, nearest, done } = needle(coat), { nor } = coat;
  let seed = 9; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const drop = r => t => r * Math.max(0.03, Math.sin(Math.PI * t ** 2.1) ** 0.75 * 0.92 + 0.10 * (1 - t) * Math.min(1, t * 9)), leaf = r => t => r * Math.max(0.05, Math.sin(Math.PI * t ** 0.85) ** 0.8);
  for (const { k, p, z } of X.threads) {
    if (k === 'toe') tube(spline(p, 10), 0.0062, c255(206, 158, 118), 3, 0.85, z);
    if (k === 'seam') {   // a fine sunk seam with a caramel running stitch over it
      const line = spline(p, 240), { length, at } = measure(line); tube(spline(p, 110), 0.0040, c255(232, 196, 160), 12, 0.9, z);
      for (let s = 0.030; s + 0.106 < length; s += 0.132) { const l = 0.094 * (0.92 + rnd() * 0.16), i = nearest(at(s + l / 2), z), up = [nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]]; tube(Array.from({ length: 9 }, (_, j) => v.add(at(s + l * j / 8), v.mul(up, Math.sin(j / 8 * Math.PI) * 0.013 - 0.001))), 0.0118, c255(236, 186, 136), 3, 0.86, z); }
    }
  }
  // each person's Venus, in the ear on their side: the first person on her own left (CH-06)
  (look?.venus || SAMPLE).forEach((V, w) => { const rgb = V.colour ? mix(CREAM, own(V.colour), LEAN) : CREAM;
    for (const { k, p, r } of X.venus[V.shape] || X.venus.waves) { const P = spline(w ? p.map(q => [-q[0], q[1], q[2]]) : p, k === 'scallop' ? 20 : k === 'wave' ? 34 : 18);
      if (k === 'scallop') tube(P, 0.0195, rgb, 9, 0.84, 4); if (k === 'stem') tube(P, 0.012, rgb, 8, 0.84, 4); if (k === 'drop') tube(P, drop(r), rgb, 1, 0.97, 4, 0, 0.35); if (k === 'leaf') tube(P, leaf(r), rgb, 1, 0.95, 4, 0, 0.35); if (k === 'wave') tube(P, t => r * (0.45 + 0.55 * Math.sin(Math.PI * t) ** 0.6), rgb, 9, 0.86, 4); } });
  const M = k => (look?.markings || []).find(m => m.kind === k); let spot = 0;
  for (const p of pins) {
    const u = v.norm(v.cross([0, 1, 0], p.n)), w = v.cross(p.n, u), k = p.size;
    if (p.name === 'freckle') dot(p.at, p.n, 0.027 * k, 0.027 * k, mix(own(M('freckles').colour), [0.70, 0.26, 0.15], M('freckles').both ? 0.72 : 0.6), 0);
    if (p.name === 'spot') { const [, , tall, wide] = LEAVES[spot++]; tube(Array.from({ length: 15 }, (_, i) => v.add(v.add(p.at, v.mul(p.n, 0.012)), v.mul(w, (i / 7 - 1) * tall * k))), t => wide * k * Math.max(0.04, Math.sin(Math.PI * t) ** 1.1), mix(GOLD, own(M('spots').colour), 0.12), 0, 0.96, 0, 0, 0.6); }
    if (p.name === 'crescent') tube(Array.from({ length: 29 }, (_, i) => { const a = 1.25 + i / 28 * 4.35; return v.add(v.add(p.at, v.mul(p.n, 0.014)), v.add(v.mul(u, Math.cos(a) * 0.145 * k), v.mul(w, Math.sin(a) * 0.145 * k))); }), t => (0.008 + Math.sin(t * Math.PI) * 0.036) * k, mix(GOLD, own(M('crescent').colour), 0.12), 0, 0.96, 0, 0, 0.3);
  }
  return done();
}

// ---------- how she moves ----------
// A pose is a list of bones, each { r: turns about x, y, z; t: shifts; s: stretch } or, for an ear, { e: [bend toward
// its lining, lean outward, twist outward] } measured along the ear itself, so both ears take the same numbers.
// f is her face, 18 numbers: each eye [lid down, cheek up, slant, brow, size], her own left first; the mouth [open,
// wide, curve (1 smile, -1 frown), o, wobble, sideways, tall]; then extra blush.
const S = Math.sin, TAU = Math.PI * 2, ez = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * x * (x * (6 * x - 15) + 10); }, bell = (a, b, c, x) => Math.min(ez(a, b, x), 1 - ez(b, c, x));
export const NF = 18;
const eye = (lid = 0, cheek = 0, slant = 0, brow = 0, size = 1) => [lid, cheek, slant, brow, size], mouth = ({ open = 0, wide = 1, curve = 1, o = 0, wob = 0, x = 0, tall = 0 } = {}) => [open, wide, curve, o, wob, x, tall];
const faceOf = (l, r, m, blush = 0) => [...l, ...(r || l), ...m, blush], CALM = faceOf(eye(), null, mouth()), ASLEEP = faceOf(eye(1), null, mouth());
const SIDES = [['L', 1], ['R', -1]], ears = (p, l, r = l) => { l.forEach((e, i) => { p[`ear${i + 1}.L`] = { e }; }); r.forEach((e, i) => { p[`ear${i + 1}.R`] = { e }; }); };
const O3 = [0, 0, 0], UP = [O3, O3, O3, O3], DROOP = [[0.58, 0.30, 0.16], [1.20, 0, 0], [0.88, 0, 0], [0.10, 0, 0]], FOLD = [[0.02, 0.16, 0.12], [0.55, 0, 0], [1.35, 0, 0], [0.50, 0, 0]];
const lean = (a, b = 0, c = 0) => [[a, b, c], [a * 0.5, 0, 0], [a * 0.4, 0, 0], O3];
const PAW = { 'frontUpr.L': { r: [-1.18, 0.10, 0], t: [-0.02, 0.13, 0.16], s: [1, 1.25, 1.35] }, 'frontPaw.L': { r: [0.85, 0, 0] } };   // one paw to her cheek
const M = (f, r, l = UP, rt = l, x = {}) => ({ f, r, l, rt, ...x });
// the game's fourteen feelings (expressions.mjs), each as CH-06's expression sheet draws it. upset is the sheet's pouty.
export const MOODS = {
  neutral: M(CALM, O3),
  happy: M(faceOf(eye(), null, mouth({ open: 0.42 })), [-0.04, 0, 0], lean(-0.05)),
  delighted: M(faceOf(eye(0, 1), null, mouth({ open: 1, wide: 1.12 }), 0.45), [-0.09, 0, 0], lean(-0.08, -0.04)),
  curious: M(faceOf(eye(0, 0, 0, 0, 1.04), null, mouth({ wide: 0.9 })), [0.02, 0, -0.40], lean(0, -0.02), lean(0, 0.05)),
  sleepy: M(faceOf(eye(1), null, mouth({ wide: 0.85 })), [0.13, 0, 0.02], DROOP, DROOP, { t: [0, -0.05, 0.02] }),
  surprised: M(faceOf(eye(0, 0, 0, 0, 1.12), null, mouth({ o: 1, tall: 0.42 })), [-0.05, 0, 0], lean(-0.05, -0.08), undefined, { t: [0, 0.03, -0.03] }),
  content: M(faceOf(eye(0, 1), null, mouth(), 0.25), [0.03, 0, 0.05], lean(-0.06, 0.10)),
  affectionate: M(faceOf(eye(0, 0, 0, 0, 1.02), null, mouth({ wide: 1.05 }), 0.5), [0.04, 0, 0.26], lean(0, 0.10), lean(0, 0.06)),
  mischievous: M(faceOf(eye(0, 1), eye(0.06), mouth({ wide: 0.95, x: 0.03 })), [0.02, 0, 0.10], FOLD, lean(0, -0.03)),
  determined: M(faceOf(eye(0.34, 0, 0.42, 1, 0.98), null, mouth({ wide: 0.8 })), [0.10, 0, 0], lean(0.04, -0.06), undefined, { t: [0, -0.01, 0.05] }),
  bashful: M(faceOf(eye(1), null, mouth({ wide: 0.7 }), 1), [0.17, -0.12, 0.10], DROOP, DROOP, { t: [0, -0.04, 0.02], paws: PAW }),
  confused: M(faceOf(eye(0.05, 0, -0.08), eye(0, 0, 0, 0, 1.05), mouth({ wob: 1, x: 0.07 })), [0.02, 0, 0.24], FOLD, lean(0, -0.04)),
  proud: M(faceOf(eye(0.40, 0, 0.06, 0.8), null, mouth({ wide: 0.85 })), [-0.15, 0, 0], lean(-0.06, -0.06), undefined, { t: [0, 0.03, -0.01], chest: { r: [-0.12, 0, 0], s: [1.05, 1.03, 1.06] } }),
  upset: M(faceOf(eye(0.36, 0, -0.34, 0.9), null, mouth({ curve: -1 }), 0.3), [0.15, 0, 0], DROOP, DROOP, { t: [0, -0.04, 0.02] }),
};
const Z = [0, 0, 0], ONE = [1, 1, 1], between = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k);
function blend(a, b, k) {
  if (k <= 0) return a; if (k >= 1) return b;
  const o = { f: between(a.f, b.f, k), air: a.air * (1 - k) + b.air * k };
  for (const n of new Set([...Object.keys(a), ...Object.keys(b)])) { if (n === 'f' || n === 'air') continue; const p = a[n] || {}, q = b[n] || {}; o[n] = p.e || q.e ? { e: between(p.e || Z, q.e || Z, k) } : { r: between(p.r || Z, q.r || Z, k), t: between(p.t || Z, q.t || Z, k), s: between(p.s || ONE, q.s || ONE, k) }; }
  return o;
}
function moodPose(name) { const m = MOODS[name], p = { f: m.f, air: 0, head: { r: m.r, t: m.t || Z } }; if (m.chest) p.chest = m.chest; Object.assign(p, m.paws); ears(p, m.l, m.rt); return p; }
// One hop, by the second: the ears stream back in the air, swing forward over her face a quarter second after the front
// paws land and stand by half a second. ear: how much of that whip to keep; quick hops leave it no time.
const LIFT = 0.20, FRONT = 0.60, HIND = 0.70, SLOW = 1.34, QUICK = 0.86;
export function hopPose(u, ear = 1) {
  const p = { f: CALM }, crouch = bell(0, 0.13, 0.24, u) + 0.62 * bell(FRONT, 0.76, 1.02, u), a = clamp((u - LIFT) / (HIND - LIFT), 0, 1), air = u > LIFT && u < HIND ? 4 * a * (1 - a) : 0, rise = bell(0.13, 0.27, 0.46, u), dive = bell(0.42, 0.60, 0.80, u), tuck = ez(0.24, 0.36, u) * (1 - ez(0.52, 0.66, u));
  p.air = air; p.hips = { r: [-rise * 0.30 + dive * 0.30, 0, 0], t: [0, air * 0.56 - crouch * 0.045 + dive * 0.05, rise * 0.05], s: [1 + crouch * 0.045, 1 - crouch * 0.10 + air * 0.04, 1 + air * 0.05] };
  p.chest = { r: [-rise * 0.12 + dive * 0.06 + crouch * 0.10, 0, 0], t: [0, 0, air * 0.03] }; p.head = { r: [rise * 0.30 - dive * 0.26 + crouch * 0.05, 0, 0], t: [0, -crouch * 0.05, crouch * 0.05 + air * 0.02] };
  for (const [s, m] of SIDES) { p['frontUpr.' + s] = { r: [-tuck * 1.15 - dive * 0.35, 0, -m * tuck * 0.10], t: [0, tuck * 0.02, tuck * 0.04] }; p['frontPaw.' + s] = { r: [tuck * 1.55 - dive * 0.10, 0, 0], t: [0, tuck * 0.02, 0] }; p['hindUpr.' + s] = { r: [rise * 0.45 - tuck * 0.10, 0, 0], t: [0, -rise * 0.05 + tuck * 0.03, -rise * 0.05 + tuck * 0.05] }; p['hindFoot.' + s] = { r: [rise * 0.75 + tuck * 0.30, 0, 0], t: [0, 0, -rise * 0.03] }; }
  const back = ez(0.17, 0.34, u) * (1 - ez(0.56, 0.74, u)), fwd = bell(0.62, FRONT + 0.25, FRONT + 0.52, u) * ear, set = u > FRONT + 0.42 ? S((u - FRONT - 0.42) * 13) * Math.exp(-(u - FRONT - 0.42) * 6) * 0.20 * ear : 0;
  const e = o => [[-back * 0.92 + fwd * 0.42 + set * 0.4 + o, back * 0.16 + fwd * 0.02, -back * 0.62 - fwd * 0.40], [-back * 0.24 + fwd * 0.55 + set * 0.5, 0, 0], [-back * 0.16 + fwd * 0.52 + set * 0.6, 0, 0], [-back * 0.10 + fwd * 0.30 + set * 0.6, 0, 0]];
  ears(p, e(0), e(-0.04)); p.tail1 = { r: [rise * 0.25 - dive * 0.35 + crouch * 0.12, 0, 0] }; return p;
}
// how long a hop takes at a speed (metres a second), and how far through its ground she is at a point in it: she only
// travels while she's in the air. The game carries her along evenly, so the pose shifts her back and forth about that.
export const hopTime = speed => clamp((0.35 + 0.25 * speed) / Math.max(speed, 0.05), 0.36, 1.1);
const lengthOf = time => QUICK + (SLOW - QUICK) * clamp((time - 0.45) / 0.65, 0, 1), travel = u => clamp((u - LIFT + 0.02) / (HIND - LIFT + 0.02), 0, 1);
// asleep: a loaf, chin down, paws folded in, ears fallen forward. In bed she dozes sitting up, so the blanket fits.
function napPose(b, bed) {
  const p = { f: ASLEEP, air: 0 };
  if (bed) { p.root = { t: [0, 0, 0.22] }; p.head = { r: [0.10 + b * 0.004, 0, 0.05], t: [0, -0.02 + b * 0.008, 0.02] }; }
  else {
    p.hips = { r: [0.05, 0, 0], t: [0, -0.02, 0], s: [1.05 + b * 0.008, 0.92 + b * 0.018, 1.04] }; p.chest = { r: [0.30, 0, 0], t: [0, -0.14, 0.05], s: [1.02, 1, 1] }; p.head = { r: [-0.22 + b * 0.004, 0, 0.05], t: [0, -0.44 + b * 0.008, 0.22] };
    for (const [s, m] of SIDES) { p['frontUpr.' + s] = { r: [-0.35, 0, 0], t: [0, 0.02, -0.06] }; p['frontPaw.' + s] = { r: [0.35, 0, 0] }; p['hindUpr.' + s] = { t: [m * 0.02, -0.01, 0.03] }; }
  }
  const D = [[0.55, 0.34, 0.20], [1.10, 0, 0], [0.75 + b * 0.012, 0, 0], [0.10 + b * 0.02, 0, 0]]; ears(p, D); return p;
}

// creaturePose() for her: the game's usual inputs, plus her speed. (The little lift the game gives every hatchling as it
// goes along isn't used for her, bones.hops: the hop is her own.) Returns turns and shifts by bone as feltPose does,
// with sizes (stretch), spins (each ear bone's turn, as a quaternion), face and air for the renderer.
const memory = new WeakMap();
export function bunnyPose(B, s) {
  const t = s.t, still = !!s.reduced, calm = still ? 0 : 1, wig = still ? 0 : clamp(s.wiggle || 0, 0, 1), sleep = !!s.asleep, going = !!s.moving && !still && !sleep, speed = s.speed ?? 1.4, time = hopTime(speed);
  let N = sleep ? 1 : 0, W = going ? 1 : 0, ph = going ? t / time % 1 : 0, off = 0, joy = wig;
  let expression = s.expression, strength = expression ? clamp(s.intensity ?? 1, 0, 1) : 0;
  const U = lengthOf(time), mid = (U - LIFT - HIND + 0.02) / (2 * U), slide = u => (travel(u) - u / U - mid) * speed * time * B.unit;
  if (going) off = slide(ph * U);
  if (s.trail && !still) {
    const m = memory.get(s.trail) || { t, N, W, ph, off: 0, joy, expression, strength }, dt = t - m.t;
    if (dt >= 0 && dt < 0.5) {
      const to = (a, b, r) => a + Math.sign(b - a) * Math.min(Math.abs(b - a), dt * r), up = m.ph * U > LIFT && m.ph * U < HIND + 0.12;   // stopped in the air, she lands first
      if (going && m.W <= 0) m.ph = 0; if (going || (m.W > 0 && up)) m.ph += dt / time; m.ph %= 1;
      m.W = to(m.W, going || up && m.W > 0 ? 1 : 0, going ? 7 : 4.5); m.N = to(m.N, N, s.hurry && !N ? 2.6 : 1.1); m.off += ((going ? slide(m.ph * U) : 0) - m.off) * (going ? Math.min(1, dt * 40) : Math.min(1, dt * 9)); m.joy = Math.max(wig, m.joy - dt * 0.7);
      // CH-06 page two: ease back through calm, independently of the hop.
      if (m.expression === expression) m.strength = to(m.strength, strength, 5);
      else if ((m.strength = to(m.strength, 0, 6)) <= 0) m.expression = expression;
    } else Object.assign(m, { N, W, ph, off, joy, expression, strength });
    expression = m.expression; strength = smooth(m.strength);
    m.t = t; memory.set(s.trail, m); N = smooth(m.N); W = smooth(m.W); ph = m.ph; off = m.off; joy = m.joy;
  }
  const br = S(t * (sleep ? 1.57 : 2.3)) * (still ? 0.4 : 1), A = 1 - N;
  // sitting: breathing, a twitch of the nose, small looks about, ears that are never quite still
  const q = t % 3.1, sniff = still || sleep || q > 0.5 ? 0 : S(q / 0.5 * TAU * 2.5) * S(q / 0.5 * Math.PI);
  let p = { f: CALM, air: 0, head: { r: [0, calm * S(t * 0.7) * 0.06, calm * S(t * 0.9) * 0.022], t: [0, br * 0.008 * calm, 0] } };
  const sway = m => [[S(t * 1.7 + m) * 0.018 * calm, S(t * 1.3 + m) * 0.012 * calm, 0], [S(t * 1.7 + m - 0.5) * 0.022 * calm, 0, 0], [S(t * 1.7 + m - 1) * 0.028 * calm, 0, 0], [S(t * 1.7 + m - 1.5) * 0.03 * calm, 0, 0]];
  ears(p, sway(1), sway(-1));
  // what she's feeling: the sheet's faces, by name and strength, or delight when the game is glad
  const mood = expression || 'delighted', much = expression ? strength : sleep ? 0 : smooth(s.delight || 0);
  if (!MOODS[mood]) throw RangeError('Unknown expression or intensity');
  p = blend(p, moodPose(mood), much);
  if (W > 0) {
    const hop = hopPose(ph * U, clamp((time - 0.25) / 0.6, 0.35, 1));
    if (expression) hop.f = p.f;   // the feet keep their timing, the face keeps its answer
    p = blend(p, hop, W);
  }
  if (N > 0) p = blend(p, napPose(br, !!s.tucked), N);
  const add = (n, r = Z, d = Z) => { const o = p[n] || {}; p[n] = { r: v.add(o.r || Z, r), t: v.add(o.t || Z, d), s: o.s || ONE }; }, addEar = (n, e) => { p[n] = { e: v.add(p[n]?.e || Z, e) }; };
  // ears the game holds up or flicks, and lays flat; and how they and the tail trail a turn (makeTrail)
  const tr = still ? null : s.trail, a1 = tr?.root ? -tr.root : 0, a2 = tr?.tip ? -tr.tip : 0, shimmy = S(t * 14) * wig;
  SIDES.forEach(([sd, m], i) => {
    const e = (s.ears?.[i] || 0) * A, lift = Math.max(0, e), low = clamp(-e / 0.5, 0, 0.8) * (1 - W);
    if (e) { addEar('ear1.' + sd, [DROOP[0][0] * low - lift * 0.10, DROOP[0][1] * low + lift * 0.30, DROOP[0][2] * low]); for (const k of [2, 3, 4]) addEar(`ear${k}.${sd}`, [DROOP[k - 1][0] * low + (k > 2 ? lift * 0.22 : 0), 0, 0]); }
    if (a1 || a2) { addEar('ear1.' + sd, [Math.abs(a1) * 0.25, a1 * m * 0.30, 0]); addEar('ear2.' + sd, [Math.abs(a2) * 0.2, a2 * m * 0.22, 0]); addEar('ear3.' + sd, [0, a2 * m * 0.25, 0]); addEar('ear4.' + sd, [0, a2 * m * 0.25, 0]); }
    if (wig) { addEar('ear1.' + sd, [0.10 * wig, 0.18 * wig + shimmy * m * 0.10, 0.1 * wig]); [2, 3, 4].forEach(k => addEar(`ear${k}.${sd}`, [(0.08 + S(t * 14 - k * 0.5) * 0.12) * wig, 0, 0])); }
  });
  if (wig) { add('hips', [0, 0, shimmy * 0.07], [0, Math.abs(shimmy) * 0.03, 0]); add(B.chest, [-0.04 * wig, 0, -shimmy * 0.05]); add(B.head, [0.05 * wig, 0, -shimmy * 0.09]); }
  const swing = s.tail === 'sweep' ? 2 : 1; add('tail1', [0, A * calm * S(t * 2.4) * 0.06 * swing + shimmy * 0.35 / swing + (tr?.tail || 0), 0]); add('tail2', [0, A * calm * S(t * 2.4 - 0.7) * 0.05 * swing + ((tr?.tailTip || 0) - (tr?.tail || 0)), 0]);
  add('nose', Z, [0, sniff * 0.007, 0]);
  if (going || W > 0 || off) add('root', Z, [0, 0, off]);
  // her face: closing eyes smile when she's glad and rest when she isn't; a pat brings her cheeks up and opens her mouth
  let f = p.f.slice(); const shut = clamp((1 - Math.min(s.eyes ?? 1, tr?.eyes ?? 1)) / 0.88, 0, 1) * A, glad = smooth(clamp(joy * 3, 0, 1)) * A * (1 - strength);
  if (wig) f = between(f, faceOf(eye(0, 1), null, mouth({ open: 0.22 + 0.25 * (s.delight || 0) }), 0.4), smooth(clamp(wig / 0.45, 0, 1)) * A * (1 - strength));
  for (const o of [0, 5]) if (f[o + 1] < 0.4) { const lid = Math.max(f[o], shut); f[o + 1] = Math.max(f[o + 1], lid * glad); f[o] = lid * (1 - glad); if (shut > f[o + 3]) f[o + 2] *= 1 - shut; }
  const T = {}, D = {}, K = {}, Q = {};
  for (const n in p) { if (n === 'f' || n === 'air') continue; const o = p[n]; if (o.e) { Q[n] = earTurn(B.ear, o.e, n.endsWith('.R') ? -1 : 1); T[n] = o.e.slice(); continue; } T[n] = (o.r || Z).map(x => x + 0); D[n] = (o.t || Z).map(x => x + 0); if (o.s && n !== B.chest) K[n] = o.s.slice(); }
  for (const n of [...B.legs.map(l => l[0]), ...B.tail]) T[n] ??= [0, 0, 0];
  const c = p[B.chest]?.s || ONE, k = still ? 0.4 : 1;
  return { turns: T, shifts: D, sizes: K, spins: Q, face: f, air: p.air * W, mouthWidth: 1, smile: 1, asleep: N, chest: [c[0] * (1 + br * 0.008 * k), c[1] * (1 + br * 0.010 * k), c[2] * (1 + br * 0.010 * k)], eyes: 1 - 0.88 * Math.max(f[0], f[1]) };
}
// an ear's bend, lean and twist, about the ear's own width, face and length. The right ear is the left's mirror.
function earTurn({ d, u, n }, [bend, out, twist], m) {
  const axis = a => [a[0] * m, a[1], a[2]], way = Math.sign(v.dot(v.cross(u, d), n));
  return quatMul(quatMul(quatAxis(axis(d), twist * m), quatAxis(axis(n), -out * m)), quatAxis(axis(u), bend * way * m));
}
