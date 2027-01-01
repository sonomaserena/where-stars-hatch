// The felt bear (CH-05): the look Serena accepted, built outside the game in experiments/felt-bear and drawn here by
// src/render/felt.js with the shaders in src/render/felt-bear.js. No engine in this half: his colours, the marks, ear
// patterns and tail his two charts give him, his stitches and loose curls, his faces, and how he moves.
// The art leads; match CH-05, not this file. He sits on y = 0, faces +z, and his own left is +x.
import { readGlb, writeGlb, feltColours, rayHit } from './creatures.js';
import { read, own, needle } from './felt.js';
import { v, mix as blend, basisQuat, quatAxis, quatMul, smooth, clamp } from './math.js';

const c255 = (...a) => a.map(x => x / 255), IVORY = c255(255, 236, 204), GOLD = c255(250, 200, 122), PETAL = c255(255, 222, 164), FRECKLE = c255(92, 46, 20);
export const CREAM = [252, 216, 172];
// How each star colour dyes his coat (red, green, blue), matched to CH-05's colour pairs so he stays a honey bear (D-097).
const DYE = { '#ff9f86': [0.98, 0.95, 1.10], '#98cc86': [0.93, 1.08, 1.34], '#ffd866': [1.00, 1.06, 1.00], '#ad94ea': [0.99, 1.04, 1.50] };
const STRANDS = 0.45, SOAK = 0.25;   // and how many of his curls are that person's own colour, felted in, and how much honey those soak up
const THREAD = 0.62;                // an ear pattern is ivory lace, dyed this far to the colour of the person whose Venus shaped it
const BOTH = 1.18;   // a mark both people's Moons gave him is a little bigger
export const SAMPLE = [{ shape: 'scallops' }, { shape: 'sprig' }];   // the sheet's couple, worn until there are charts
const MARK = { crescent: 'crescent', spots: 'petals', freckles: 'freckles' };   // the game's names for his marks, and the model's
const mid = a => a[Math.floor(a.length / 2)];

// where the cream is: a heart-shaped patch on his front, his soles, and his palms. Under 0 is cream; the wool's own lumps rag
// the edge. (The shader has a twin of this, so the coat and the loose wool agree.)
export const patchAt = (z, x, y, zz, ny) => {
  const ax = Math.abs(x);
  if (z === 1 && zz > 0) return ax - (y > 0.72 ? 0.375 * Math.sqrt(Math.max(0, 1 - ((y - 0.72) / 0.42) ** 2)) : 0.375 * (1 - Math.min(1, (0.72 - y) / 0.52) ** 1.7));
  if (z === 10 && ny < -0.3 && y < 0.12) return (Math.hypot((ax - 0.625) / 0.135, (zz - 0.015) / 0.185) - 1) * 0.15;
  if (z === 9 && ny < -0.3 && y < 0.12) return (Math.hypot((ax - 0.340) / 0.160, (zz - 0.525) / 0.150) - 1) * 0.15;
  return 1;
};

export function prepareBear(bytes, spec, look, stage) {
  const g = readGlb(bytes), { json } = g, at = json.meshes[0].primitives[0].attributes, X = json.extras, F = spec.face;
  const pos = read(g, at.POSITION, 3), col = read(g, at.COLOR_0, 4), zone = read(g, at._ZONE, 1), nor = read(g, at.NORMAL, 3), all = read(g, json.meshes[0].primitives[0].indices, 1), jnt = read(g, at.JOINTS_0, 4), wgt = read(g, at.WEIGHTS_0, 4);
  const bones = json.skins[0].joints.map(i => json.nodes[i]), index = n => bones.findIndex(b => b.name === n);
  // One person's colour dyes his whole coat, which stays a honey bear's, and runs through it in curls of its own; the other's
  // fills his ears and his front. His muzzle, paw pads and nose are always his own. (He doesn't need fresh(): it turned a
  // lavender bear candy pink.)
  const plain = feltColours(spec), C = feltColours(spec, look), lean = k => C[k].map((x, i) => (x / Math.max(plain[k][i], 0.01)) ** (1 / 2.2));
  const by = spec.dye?.(look) || { base: DYE[look?.coat?.[0]?.toLowerCase()] || [1, 1, 1], inner: lean('inner'), belly: lean('belly') };
  const marks = look?.markings || [], mark = k => marks.find(m => m.kind === k), rosy = mark('blush'), rose = rosy && blend(c255(246, 112, 79), own(rosy.colour), 0.12);
  if (look?.coat) for (let i = 0; i < zone.length; i++) {
    const z = zone[i]; if (z === 5 || z === 8 || z === 11) continue;
    const k = z === 4 ? by.inner : z === 2 ? blend([1, 1, 1], by.base, 0.35) : by.base;
    for (let j = 0; j < 3; j++) col[i * 4 + j] = Math.round(Math.min(1, col[i * 4 + j] / 255 * k[j]) * 255);
  }
  if (rosy) for (let i = 0; i < zone.length; i++) if (zone[i] === 0 && pos[i * 3 + 2] > 0.1) {   // rosier cheeks, wide and low
    const r = Math.hypot((Math.abs(pos[i * 3]) - F.cheeks[0]) / 0.225, (pos[i * 3 + 1] - F.cheeks[1]) / 0.175), m = smooth(clamp(1.7 - r, 0, 1)) * (rosy.both ? 0.66 : 0.48);
    for (let j = 0; j < 3; j++) col[i * 4 + j] = Math.round(col[i * 4 + j] + (rose[j] * 255 - col[i * 4 + j]) * m);
  }
  const up = bones.map(() => -1); bones.forEach((b, i) => (b.children || []).forEach(k => { up[k] = i; }));
  const home = n => { let i = index(n), p = [0, 0, 0]; while (i >= 0) { p = v.add(p, bones[i].translation); i = up[i]; } return p; };
  // the tail Mars gave him: the pom-pom sitting short, on an upward curl, or at the end of a long sweep
  const tail = look?.tail || 'plain', T = X.tails[tail], stalk = { curl: 6, sweep: 7 }[tail], idx = all.filter((_, i) => { const z = zone[all[i - i % 3]]; return (z !== 6 && z !== 7) || z === stalk; });
  if (T) {
    const tip = bones[index(spec.bones.nub)], move = v.sub(T.pom, home(spec.bones.nub)); tip.translation = v.add(tip.translation, move);
    for (let i = 0; i < zone.length; i++) if (zone[i] === 2) { for (let j = 0; j < 3; j++) pos[i * 3 + j] += move[j]; col[i * 4 + 3] = Math.max(col[i * 4 + 3], 200); }   // (out from the shade of his back)
  }
  const put = (a, data) => g.bin.set(new Uint8Array(data.buffer, data.byteOffset, data.byteLength), json.bufferViews[json.accessors[a].bufferView].byteOffset); put(at.COLOR_0, col); put(at.POSITION, pos);

  // where things sit, each on the bone that carries it, as { name, bone, p, r } in that bone's space
  const rest = bones.map(b => home(b.name)), H = spec.bones.head;
  const pins = [], pin = (name, bone, p, n, size = 1) => { const u = v.norm(v.sub([0, 1, 0], v.mul(n, n[1]))); pins.push({ name, bone, p: v.sub(p, home(bone)), r: basisQuat(u, n), at: p, n, size }); };
  const headTris = idx.filter((_, i) => [0, 8].includes(zone[idx[i - i % 3]])), front = (x, y) => rayHit(pos, headTris, [x, y, 4], [0, 0, -1]);
  const face = (x, y) => { const hits = [[0, 0], [0.05, 0], [-0.05, 0], [0, 0.05], [0, -0.05]].map(([a, b]) => front(x + a, y + b)); return hits[0] && { p: hits[0].p, n: v.norm(hits.filter(Boolean).reduce((a, h) => v.add(a, h.n), [0, 0, 0])) }; };
  const en = mid(X.eye.n);
  for (const s of [-1, 1]) {
    const e = face(s * F.eyes[0], F.eyes[1]), b = face(s * F.cheeks[0], F.cheeks[1]), m = face(s * F.mouth[0], F.mouth[1]);
    pin(s < 0 ? 'eyeL' : 'eyeR', H, e.p, [en[0] * s, en[1], en[2]]); pin('blush', H, b.p, b.n); pin('mouth', H, m.p, m.n);
  }
  pin('nose', H, X.nose, [0, 0, 1]);
  const sewn = marksOn({ X, look, coat: { pos, zone, nor } });
  for (const m of sewn) { const h = face(m.at[0], m.at[1]) || { n: [0, 0, 1] }; pin(m.name, H, m.at, h.n, m.size); }
  const E = X.ear; if (look?.venus) look.venus.forEach((o, w) => { const s = w ? -1 : 1; pin('venus', `ear2.${w ? 'R' : 'L'}`, [E.b[0] * s, E.b[1], E.b[2]], [E.n[0] * s, E.n[1], E.n[2]]); });
  // two wing buds on his upper back and somewhere to hold an apple, in the old models' size (rides)
  const scale = spec.height / (spec.bounds.top - spec.bounds.floor), k = spec.rides, chest = spec.bones.chest, back = idx.filter((_, i) => zone[idx[i - i % 3]] === 1);
  const buds = [1, -1].map(side => { const d = v.norm([0, -0.35, 1]), aim = [spec.bud[0] * side, spec.bud[1], spec.bud[2]], h = rayHit(pos, back, v.sub(aim, v.mul(d, 2)), d) || { p: aim, n: [0, 0, -1] };
    return { side: side > 0 ? 'A' : 'B', bone: chest, p: v.mul(v.sub(v.add(h.p, v.mul(h.n, 0.02)), home(chest)), 1 / k), r: basisQuat([0, 1, 0], [0, 0, -1]) }; });
  const lip = front(0, F.mouth[1] - 0.06), hold = { bone: H, p: v.mul(v.sub(v.add(lip.p, [0, -0.03, 0.15]), home(H)), 1 / k) };
  const parts = () => ({ kind: 'bear', rides: k, bones: bones.map((b, i) => ({ name: b.name, up: up[i], at: b.translation, rest: rest[i], scale: b.scale || [1, 1, 1] })), coat: { pos, col, zone, idx, jnt, wgt, nor }, X, pins, look, lean: by, sewn, eyes: pins.filter(p => /^eye/.test(p.name)) });
  return { glb: writeGlb(json, g.bin), pins, buds, hold, scale, floor: -spec.bounds.floor * scale, bones: spec.bones, tail, colours: C, stage, felt: parts };
}

// His Moon marks as sewn pieces: { name, k, p, r, z, at, size, colour }. When one Moon gave petals and the other a crescent, the
// crescent keeps its place and the petals open above it, without the drop that would lie under it.
function marksOn({ X, look, coat }) {
  const list = look?.markings || [], out = [], pair = list.some(m => m.kind === 'crescent') && list.some(m => m.kind === 'spots');
  for (const m of list) {
    if (!MARK[m.kind]) continue;
    X.marks[MARK[m.kind]].forEach((q, i) => {
      if (pair && m.kind === 'spots' && i === 3) return;
      const size = m.both ? BOTH : 1, c = mid(q.p); let p = q.p.map(a => v.add(c, v.mul(v.sub(a, c), size)));
      if (pair && m.kind === 'spots') p = p.map(a => onHead(coat, [a[0] * 0.92, a[1] + 0.155, a[2] - 0.13]));
      out.push({ name: { crescent: 'crescent', spots: 'spot', freckles: 'freckle' }[m.kind], k: q.k, p, r: q.r * size, z: q.z, at: m.kind === 'crescent' ? [0, c[1], c[2]] : mid(p), size, colour: m.colour });
    });
  }
  return out;
}
// the nearest place on his head to a point, a hair off the felt
export function onHead({ pos, zone, nor }, p) {
  let near = [], far = 9; for (let i = 0; i < zone.length; i++) if (zone[i] === 0) { const d = Math.hypot(pos[i * 3] - p[0], pos[i * 3 + 1] - p[1], pos[i * 3 + 2] - p[2]); if (d < 0.12) near.push([d, i]); far = Math.min(far, d); }
  if (!near.length) return p;
  let w = 0, off = 0, n = [0, 0, 0]; for (const [d, i] of near) { const k = 1 / (d * d + 0.0008), m = [nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]]; w += k; off += k * v.dot(v.sub(p, [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]]), m); n = v.add(n, v.mul(m, k)); }
  return v.sub(p, v.mul(v.norm(n), off / w - 0.012));
}

// ---------- his loose wool: fat soft curls ----------
// Each is rooted on the coat and carries that spot's bones. In random order, so drawing only the first few thins him evenly
// from far away. By zone: head, body, pom-pom, ears, lining, nose, the two stalks, muzzle, front legs, hind legs.
const GROW = [{ d: 1, len: 0.115, st: 0.016 }, { d: 1, len: 0.105, st: 0.016 }, { d: 0.55, len: 0.050, st: 0.02, pale: [255, 244, 224] }, { d: 0.95, len: 0.080, st: 0.012 }, { d: 0.7, len: 0.070, st: 0, pale: [244, 172, 136] }, { d: 0 },
  { d: 1, len: 0.10, st: 0.03 }, { d: 1, len: 0.10, st: 0.03 }, { d: 0.45, len: 0.050, st: 0, pale: [255, 238, 212] }, { d: 1.2, len: 0.105, st: 0.025 }, { d: 1.8, len: 0.105, st: 0.025 }];
export const CURLS = 24500;
// The Hatchling's own numbers: what grows where, where his cream is, and where his wool is cropped or left out, as [how long, how quiet].
// The Budling brings his (budling-bear.js).
const HIS = { GROW, patch: patchAt, strands: STRANDS, soak: SOAK, cream: CREAM, trim(z, x, y, zz, ny, { eyeAt: [ex, ey], blush: [bx, by] }, spots) {
  const ax = Math.abs(x); let near = 1, mute = 1;
  if (z === 0) {   // clear of his eyes, brows, muzzle and marks, cropped along the seam, quiet over the blush
    const e = zz > 0.2 ? Math.hypot((ax - ex) / 0.135, (y - ey) / 0.185) : 9, mz = zz > 0.45 ? Math.hypot(ax / 0.325, (y - 1.458) / 0.262) : 9, br = zz > 0.2 ? Math.hypot((ax - 0.42) / 0.13, (y - 2.12) / 0.06) : 9;
    if (e < 1 || mz < 0.965 || br < 1) return;
    near = Math.min(1, 0.34 + 0.62 * Math.min(e - 1, (br - 1) * 1.3, (mz - 1) * 1.6 + 0.20)) * (ax < 0.035 && (y > 1.7 || zz < 0) ? 0.4 : 1);
    if (zz > 0.1) mute = Math.min(1, 0.20 + 0.80 * Math.max(0, Math.hypot((ax - bx) / 0.22, (y - by) / 0.17) - 0.5));
    if (zz > 0.3 && spots.some(s => (s[0] - x) ** 2 + (s[1] - y) ** 2 < s[3] * s[3])) return;
  } else if (z === 8) { if (Math.hypot(ax / 0.23, (y - 1.45) / 0.16) < 1 || y > 1.55) return; }
  else if (z === 1 || z > 5) { if (y < 0.035 || (z === 1 && y > 1.02)) return; near = y < 0.2 ? 0.60 : z === 1 && ax < 0.035 ? 0.4 : 1; }
  return [near, mute];
} };
export function curls({ coat: { pos, nor, col, jnt, wgt, zone, idx }, X, lean, look, sewn }, count = CURLS, { GROW, patch, strands, soak, cream: CREAM, trim } = HIS) {
  let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const spots = sewn.flatMap(m => m.p.map(q => [...q, m.r + 0.022])), tint = (rgb, k, much = 1) => rgb.map((c, j) => c * (1 + (k[j] - 1) * much));   // loose wool keeps clear of his Moon marks
  const CREAMS = GROW.map((_, z) => (z === 1 ? tint(CREAM, lean.belly) : CREAM)), PALE = GROW.map((G, z) => (G.pale ? tint(G.pale, z === 4 ? lean.inner : lean.base, z === 4 ? 0.85 : z === 2 ? 0.25 : 0) : tint([254, 192, 108], lean.base))), TIPS = GROW.map((_, z) => (z === 1 ? tint([255, 238, 208], lean.belly, 0.7) : [255, 238, 208]));
  const mine = look?.coat && own(look.coat[0]).map(x => x * 255); let deal = 11; const draw = () => (deal = (deal * 16807) % 2147483647) / 2147483647;   // (dealt separately, so no curl moves)
  const F = idx.length / 3, sum = new Float32Array(F); let total = 0;
  for (let f = 0; f < F; f++) { const [a, b, c] = [0, 1, 2].map(k => idx[f * 3 + k] * 3), e = [0, 1, 2].map(k => pos[b + k] - pos[a + k]), q = [0, 1, 2].map(k => pos[c + k] - pos[a + k]); total += v.len(v.cross(e, q)) * GROW[zone[idx[f * 3]]].d; sum[f] = total; }
  const root = new Float32Array(count * 3), shape = new Float32Array(count * 4), way = new Int8Array(count * 4), lie = new Int8Array(count * 4), tone = new Uint8Array(count * 4), bone = new Uint8Array(count * 4), hold = new Uint8Array(count * 4);
  let n = 0;
  for (let tries = 0; n < count && tries < count * 3; tries++) {
    const r = rnd() * total; let lo = 0, hi = F - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (sum[m] < r) lo = m + 1; else hi = m; }
    let a = rnd(), b = rnd(); if (a + b > 1) { a = 1 - a; b = 1 - b; }
    const w = 1 - a - b, [i0, i1, i2] = [idx[lo * 3], idx[lo * 3 + 1], idx[lo * 3 + 2]], z = zone[i0], G = GROW[z], at = (q, s, j) => q[i0 * s + j] * w + q[i1 * s + j] * a + q[i2 * s + j] * b;
    const x = at(pos, 3, 0), y = at(pos, 3, 1), zz = at(pos, 3, 2), ny = at(nor, 3, 1), cut = trim(z, x, y, zz, ny, X, spots); if (!cut) continue;
    const [near, mute] = cut, cream = z === 8 || z === 2 || patch(z, x, y, zz, ny) < 0.01;
    root.set([x, y, zz], n * 3); for (let j = 0; j < 3; j++) way[n * 4 + j] = at(nor, 3, j) * 127; way[n * 4 + 3] = at(col, 4, 3) / 255 * 127;
    const turn = rnd() * 6.283, q = rnd() * 2 - 1, s1 = Math.sqrt(1 - q * q); lie.set([s1 * Math.cos(turn) * 127, s1 * Math.sin(turn) * 127, q * 127, rnd() * 127], n * 4);
    const stray = rnd() < G.st, luck = rnd(), pale = (luck < 0.62 ? 0.30 + 0.60 * rnd() : 0) * mute, dark = luck > 0.80 ? (cream ? [0.955, 0.880, 0.780] : [0.900, 0.780, 0.600]) : [1, 1, 1], tip = G.pale || !cream ? PALE[z] : TIPS[z];
    for (let j = 0; j < 3; j++) { const base = cream && z !== 8 && z !== 2 ? CREAMS[z][j] : at(col, 4, j); tone[n * 4 + j] = Math.min(255, (base * (1 - pale) + tip[j] * pale) * dark[j]); } tone[n * 4 + 3] = 255;
    if (mine && !cream && z !== 4 && draw() < strands) { const l = 0.84 + 0.22 * draw(); for (let j = 0; j < 3; j++) tone[n * 4 + j] = Math.min(255, (mine[j] * (1 - soak) + tone[n * 4 + j] * soak) * l); }
    const big = w > a ? (w > b ? i0 : i2) : a > b ? i1 : i2; for (let j = 0; j < 4; j++) { bone[n * 4 + j] = jnt[big * 4 + j]; hold[n * 4 + j] = wgt[big * 4 + j]; }
    shape.set([(stray ? G.len * (1 + rnd() * 0.7) : G.len * (0.70 + rnd())) * near, stray ? 0.08 + rnd() * 0.16 : 0.03 + rnd() * 0.10, (rnd() < 0.5 ? -1 : 1) * (stray ? 1 + rnd() * 2 : 1.9 + rnd() * 2), rnd() * 6.283], n * 4); n++;
  }
  return { count: n, root, shape, way, lie, tone, bone, hold };
}

// ---------- stitches, ear patterns and marks ----------
// A smooth line through points, walked at an even pace (centripetal Catmull-Rom, as his test page drew them).
export function line(P, fine = 200) {
  const ends = [v.sub(v.mul(P[0], 2), P[1]), v.sub(v.mul(P.at(-1), 2), P.at(-2))], L = P.length - 1, gap = (a, b) => Math.max(1e-4, v.len(v.sub(a, b)) ** 0.5);
  const raw = t => { const u = t * L, k = Math.min(L - 1, Math.floor(u)), f = u - k, a = k ? P[k - 1] : ends[0], b = P[k], c = P[k + 1], d = k + 2 <= L ? P[k + 2] : ends[1], d0 = gap(a, b), d1 = gap(b, c), d2 = gap(c, d);
    return [0, 1, 2].map(j => { const m1 = ((b[j] - a[j]) / d0 - (c[j] - a[j]) / (d0 + d1) + (c[j] - b[j]) / d1) * d1, m2 = ((c[j] - b[j]) / d1 - (d[j] - b[j]) / (d1 + d2) + (d[j] - c[j]) / d2) * d1; return b[j] + m1 * f + (-3 * b[j] + 3 * c[j] - 2 * m1 - m2) * f * f + (2 * b[j] - 2 * c[j] + m1 + m2) * f * f * f; }); };
  const len = [0]; let was = raw(0); for (let i = 1; i <= fine; i++) { const p = raw(i / fine); len.push(len[i - 1] + v.len(v.sub(p, was))); was = p; }
  const at = u => { const s = clamp(u, 0, 1) * len[fine]; let lo = 0, hi = fine; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (len[m] <= s) lo = m; else hi = m; } return raw((lo + (s - len[lo]) / Math.max(1e-9, len[hi] - len[lo])) / fine); };
  return { length: len[fine], at, points: n => Array.from({ length: n + 1 }, (_, i) => at(i / n)) };
}
export function stitches({ coat, X, look, sewn }, round) {
  const { tube, nearest, done } = needle(coat), { nor } = coat, S = Math.sin, PI = Math.PI;
  let seed = 9; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const leaf = r => s => r * Math.max(0.04, Math.max(0, S(PI * s ** 0.82)) ** 0.80), SHINY = 10;
  // (a tube: its points, how thick, colour, twist, how dark its grooves are, which felt it's pinned to, shine, how flat, sides)
  for (const t of X.threads) {
    if (t.k === 'toe') tube(line(t.p).points(12), 0.0105, c255(150, 82, 34), 2, 0.88, t.z);
    if (t.k !== 'seam') continue;
    const L = line(t.p), on = t.rim ? 3 : t.z, big = t.soft ? 0.75 : 1; tube(L.points(110), 0.0042, t.soft ? c255(226, 172, 112) : c255(200, 126, 58), 10, 0.92, on);
    for (let s = 0.020; s + 0.080 < L.length; s += t.dot ? 0.098 : 0.104) {   // a cream running stitch, each one arched a little off the felt
      const l = 0.068 * (0.90 + rnd() * 0.2) * big, i = nearest(L.at((s + l / 2) / L.length), on), up = [nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]];
      tube(Array.from({ length: 9 }, (_, j) => v.add(L.at((s + l * j / 8) / L.length), v.mul(up, S(j / 8 * PI) * 0.009 + 0.001))), 0.0108 * big, t.soft ? c255(238, 190, 128) : c255(255, 226, 170), 1.5, 0.93, on);
    }
  }
  // each person's Venus, in the ear on their side: the first person on his own left
  (look?.venus || SAMPLE).forEach((V, w) => { const rgb = V.colour ? blend(IVORY, own(V.colour), THREAD) : IVORY;
    for (const { k, p, r, z } of X.venus[V.shape] || X.venus.waves) { const L = line(w ? p.map(q => [-q[0], q[1], q[2]]) : p);
      if (k === 'scallop') tube(L.points(16), 0.0135, rgb, 0, 0.96, z, 0.35); if (k === 'cord') tube(L.points(60), r ? () => r : 0.0145, rgb, 0, 0.96, z, 0.35); if (k === 'stem') tube(L.points(10), 0.0115, rgb, 0, 0.96, z, 0.35);
      if (k === 'leaf') tube(L.points(18), leaf(r), rgb, 0, 0.98, z, 0.35, 0.40); if (k === 'wave') tube(L.points(40), s => r * (0.42 + 0.58 * Math.max(0, S(PI * s)) ** 0.6), rgb, 0, 0.96, z, 0.35); } });
  for (const { k, p, r, z, colour } of sewn) { const L = line(p), c = own(colour);
    if (k === 'moon') tube(L.points(44), s => r * Math.max(0.05, Math.max(0, S(PI * s)) ** 0.85), blend(GOLD, c, 0.12), 0, 1, z, 1, 0.45, SHINY);
    if (k === 'petal') tube(L.points(18), round ? s => r * Math.sqrt(Math.max(0.02, 1 - (2 * s - 1) ** 2)) : leaf(r), blend(PETAL, c, 0.12), 0, 1, z, 0.5, 0.45, SHINY);
    if (k === 'freckle') tube(L.points(10), s => r * Math.sqrt(Math.max(0.02, 1 - (2 * s - 1) ** 2)), blend(FRECKLE, c, 0.10), 0, 1, z, 0.35, 0.8); }
  return done();
}

// ---------- how he moves ----------
// The poses are the test page's own (experiments/felt-bear/pose.js), number for number; only the walk is new, because the
// garden asks him to go faster. A pose is a list of bones, each { r: turns about x, y, z; t: shifts; s: stretch; w: a turn
// about x made before the others }, so when his body tips forward by some amount, w: -amount stands a leg or his head up
// straight again. f is his face, 24 numbers. The first 19 are the axolotl's: each eye [lid down, cheek up, slant, lid line,
// size], his own left first; the mouth [open, wide, curve (1 smile, -1 frown), o, wobble, sideways, tall]; blush; a one-sided
// smirk. Then his own five: each eyebrow [tilt (1 cross, -1 worried), up], his own left first, and the tip of his tongue.
const S=Math.sin,C=Math.cos,PI2=Math.PI*2,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const ez=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*x*(x*(6*x-15)+10)},bell=(a,b,c,x)=>Math.min(ez(a,b,x),1-ez(b,c,x)),hold=(a,b,c,d,x)=>Math.min(ez(a,b,x),1-ez(c,d,x));
export const NF=24;
const eye=(lid=0,cheek=0,slant=0,line=0,size=1)=>[lid,cheek,slant,line,size],mouth=({open=0,wide=1,curve=1,o=0,wob=0,x=0,tall=0}={})=>[open,wide,curve,o,wob,x,tall];
const face=(l,r,m,{blush=0,smirk=0,brow=[-.12,0],browR=brow,tongue=0}={})=>[...l,...(r||l),...m,blush,smirk,...brow,...browR,tongue];
const CALM=face(eye(),null,mouth());
const ASLEEP=face(eye(1),null,mouth({wide:.9}),{brow:[-.10,-.03]}),GLEE=face(eye(0,1),null,mouth({open:.60,wide:1.05}),{blush:.35,brow:[-.15,.04]});
const blink=(f,k)=>{f=f.slice();for(const o of[0,5])if(f[o+1]<.4)f[o]+=(1-f[o])*k;return f};
const two=(p,n,o,oR)=>{for(const[s,m]of[['L',1],['R',-1]]){const q=m>0?o:(oR||o),e={};if(q.r)e.r=[q.r[0],q.r[1]*m,q.r[2]*m];if(q.t)e.t=[q.t[0]*m,q.t[1],q.t[2]];if(q.s)e.s=q.s;if(q.w)e.w=q.w;p[n+'.'+s]=e}};
const breathe=(t,k=1)=>S(t*PI2/3.2)*k;
// how still and how alive he is while he sits: slow breath, and ears that hardly move
const base=t=>{const b=breathe(t),p={yaw:0,air:0,f:CALM};p.trunk={s:[1+b*.006,1+b*.006,1+b*.010]};p.bust={s:[1+b*.009,1+b*.010,1+b*.012]};p.head={r:[0,0,S(t*.8)*.010],t:[0,b*.010,0]};ears(p,S(t*1.3)*.010,0);p.tail1={r:[0,S(t*1.9)*.02,0]};return p};
const ears=(p,x,z,xR=x,zR=z)=>{two(p,'ear1',{r:[x*.5,0,-z*.5]},{r:[xR*.5,0,-zR*.5]});two(p,'ear2',{r:[x,0,-z]},{r:[xR,0,-zR]})};   // x tips them back, z leans them out
const plusTo=(p,n,o)=>{const a=p[n]||{};p[n]={r:(a.r||Z).map((v,i)=>v+(o.r?.[i]||0)),t:(a.t||Z).map((v,i)=>v+(o.t?.[i]||0)),s:(a.s||O).map((v,i)=>v*(o.s?.[i]??1)),w:(a.w||0)+(o.w||0)}};
const Z=[0,0,0],O=[1,1,1];
// ---- the calm sit, looking slowly from side to side. He blinks as each look begins; the game brings the rest of his blinks ----
const LOOK=8.4,YAW=.56;
const turn=t=>{t=((t%LOOK)+LOOK)%LOOK;return -1+2*ez(.6,1.9,t)-2*ez(4.8,6.1,t)};
const blinkAt=t=>{t=((t%LOOK)+LOOK)%LOOK;const b=a=>hold(a,a+.13,a+.20,a+.38,t);return Math.max(b(.95),b(5.15))};
const lag=(t,tau,n=18)=>{let s=0,w=0;for(let i=0;i<n;i++){const d=i/n*tau*4,k=Math.exp(-d/tau);s+=turn(t-d)*k;w+=k}return s/w};
function look(t,calm=0){const g=1-calm,y=turn(t)*g,yb=lag(t,.16)*g,l=lag(t,.14)*g,v=(turn(t+.03)-turn(t-.03))/.06*g,p=base(t);p.yaw=yb*YAW*.40;p.f=blink(CALM,blinkAt(t));
  plusTo(p,'head',{r:[Math.abs(v)*.045,(y-yb*.40)*YAW,-lag(t,.26)*.07*g],t:[0,-Math.abs(v)*.010,0]});ears(p,Math.abs(v)*.02,0,Math.abs(v)*.02,0);p.tail1={r:[0,(l-y)*.12+S(t*1.9)*.02,0]};return p}
// ---- the belly sit: back on his rump, soles to us, paws on his tummy. k blends the legs, a the arms ----
const sitBack=(p,k,a=k)=>{plusTo(p,'hips',{r:[-.10*k,0,0],t:[0,.01*k,-.10*k]});plusTo(p,'chest',{r:[.06*k,0,0]});
  for(const[s,m]of[['L',1],['R',-1]]){plusTo(p,'hindUpr.'+s,{r:[-1.12*k,.20*k*m,0],t:[.03*k*m,-.10*k,.24*k],s:[1-.10*k,1-.12*k,1-.16*k]});plusTo(p,'hindFoot.'+s,{r:[-.24*k,0,0],t:[0,-.06*k,-.03*k],s:[1+.30*k,1+.16*k,1+.36*k]});
    plusTo(p,'frontUpr.'+s,{r:[-.74*a,.10*a*m,.08*a*m],t:[.04*a*m,.03*a,-.08*a]});plusTo(p,'frontPaw.'+s,{r:[.05*a,-.75*a*m,0],t:[.02*a*m,.02*a,-.10*a],s:[1-.22*a,1-.16*a,1-.20*a]})}return p};
function belly(t){const p=base(t),b=breathe(t);sitBack(p,1);plusTo(p,'trunk',{s:[1+b*.008,1,1+b*.012]});p.f=blink(CALM,blinkAt(t));plusTo(p,'head',{r:[0,S(t*.45)*.10,S(t*.45-.6)*.03]});return p}
// ---- on all fours: his back level, his head up ----
const P0=1.02,P1=1.08,H=[.30,-.12],spin=(y,z,a)=>[y*C(a)-z*S(a),y*S(a)+z*C(a)];                     // where his joints rest, as [height, forward]
const allFours=t=>{const b=breathe(t),p={yaw:0,air:0,f:CALM};p.hips={r:[P0,0,0],t:[0,.46,-.62]};p.trunk={s:[.90,1.16,.72+b*.006],t:[0,.06,-.02]};p.chest={w:-P0,r:[P1,0,0],t:[0,.16,-.03]};p.bust={s:[.94,1+b*.006,.80]};
  p.head={w:-P1,r:[.0,0,0],t:[0,.15,-.02]};two(p,'frontUpr',{w:-P1,t:[-.08,.06,-.02],s:[1,1,1]});two(p,'frontPaw',{s:[.94,.94,.94]});two(p,'hindUpr',{w:-P0,t:[-.10,.0,.0],s:[.88,1,.84]});two(p,'hindFoot',{s:[1.02,1,1.02]});
  p.tail1={r:[-.55,0,0],t:[0,-.06,.24]};ears(p,S(t*1.3)*.01,0);return p};
// set one paw down exactly where it belongs: up and paw are the bones, y how high its joint is, z how far forward of his middle, tip how it's tilted
const plant=(p,front,sd,y,z,tip)=>{const h=p.hips,c=p.chest,hp=[H[0]+h.t[1],H[1]+h.t[2]],hr=h.r[0];let o,pit,lim;
  if(front){const q=spin(.38+c.t[1],.10+c.t[2],hr);pit=hr+c.w+c.r[0];const u=p['frontUpr.'+sd],e=spin(.12+u.t[1],.12+u.t[2],pit);o=[hp[0]+q[0]+e[0],hp[1]+q[1]+e[1]];lim=[-.44,.20]}else{const u=p['hindUpr.'+sd],e=spin(.14+u.t[1],-.04+u.t[2],hr);pit=hr;o=[hp[0]+e[0],hp[1]+e[1]];lim=[-.26,.14]}
  const up=p[(front?'frontUpr.':'hindUpr.')+sd],paw=p[(front?'frontPaw.':'hindFoot.')+sd],d=[y-o[0],z-o[1]],a=Math.atan2(d[1],-d[0])-Math.atan2(lim[1],-lim[0]),A=-a,l=spin(d[0],d[1],a*1);   // turn the leg toward the spot, then let the felt give the rest of the way
  up.r=[A+(up.w+pit)*0,(up.r||Z)[1],(up.r||Z)[2]];const back=spin(d[0],d[1],-A);paw.t=[(paw.t||Z)[0],back[0]/up.s[1]-lim[0],back[1]/up.s[2]-lim[1]];paw.r=[-A+tip,0,0]};
// The step. On his page he goes one heavy paw at a time, a stride every two seconds; the garden needs him three to twenty times
// quicker. So he takes longer strides and more of them, and past a stroll his paws pair up into a trot, with a
// moment off the ground between. However fast he goes, a paw that's down travels back exactly as fast as he travels forward.
const REACH=.92;   // the furthest a paw travels while it's down, in his units
export const pace=u=>{const f=Math.min(.513+.525*Math.max(0,u-.47),1.05+.235*u,4),stride=u/f,duty=Math.min(.73,REACH/Math.max(stride,.01));return{f,duty,reach:stride*duty/2}};   // strides a second; how much of one each paw is down; how far it reaches either way
export function walk(ph,t,go=.47){const{duty,reach}=pace(go),SW=1-duty,q=smooth(cl((go-3)/3)),up=1+q*.2;const p=allFours(t),u=((ph%1)+1)%1,sf=S((u-.12)*PI2),sh=S((u+.13)*PI2),legs={};
  const step=at=>{const k=((u-at)%1+1)%1,air=k<SW?S(k/SW*Math.PI):0,q=k<SW?-1+2*ez(0,1,k/SW):1-2*(k-SW)/(1-SW),land=k>SW?Math.exp(-(k-SW)*16):0;return{air,q,land,k}};   // q: 1 reaching forward, -1 pushed back
  const hl=step(0),fl=step(.25+.25*q),hr=step(.5),fr=step(.75+.25*q),dip=fl.land+fr.land;                              // his weight rolls over the paws that are down
  p.hips.t[0]-=sh*.035;p.hips.t[1]-=(hl.land+hr.land)*.020-S(u*PI2*2)*.010;p.hips.r[1]=sh*.05;p.chest.r[2]=sf*.05;p.chest.t[0]=sf*-.03;p.chest.t[2]+=dip*.02;
  p.hips.t[1]-=q*.045*C(PI2*2*(u-(1+SW)/2));for(const[sd,f,m]of[['L',fl,1],['R',fr,-1]]){p['frontUpr.'+sd].r=[0,0,m*f.air*.06];plant(p,1,sd,.345+f.air*.23*up,.13+f.q*reach,f.air*.55-(f.k>SW?Math.max(0,-f.q-.55)*-.5:0))}
  for(const[sd,f]of[['L',hl],['R',hr]])plant(p,0,sd,.185+f.air*.17*up,-.62+f.q*reach,f.air*.45+(f.k>SW?Math.max(0,-f.q-.6)*.8:0));
  p.head.r=[dip*.055-.02,-sf*.05,-sf*.055];p.head.t[2]+=dip*.03;p.tail1.r[1]=sh*.16;ears(p,dip*.05,0);p.f=CALM.slice();p.f[23]=1;return p}
// ---- the happy hop, timed from the clip: a slow crouch, a little over half a second in the air, a soft sink and a blink ----
export const HOP=2.35;const UP=.80,DOWN=1.37;
function hop(t){const u=((t%HOP)+HOP)%HOP,a=(u-UP)/(DOWN-UP),air=a>0&&a<1?4*a*(1-a):0,v=a>0&&a<1?1-2*a:0,p=base(t),cr=hold(.05,.55,.62,UP+.02,u),push=bell(.62,UP,UP+.16,u),sink=bell(DOWN-.02,DOWN+.13,DOWN+.62,u),c=cr+sink*.95,kick=hold(UP-.03,UP+.20,DOWN+.22,DOWN+.80,u),off=hold(UP-.04,UP+.08,DOWN-.02,DOWN+.16,u);plusTo(p,'trunk',{t:[0,off*.09,0],s:[1,1-off*.10,1]});
  p.air=air;plusTo(p,'hips',{r:[cr*.10-air*.06,0,0],t:[0,air*.56,0],s:[1+c*.045,1-c*.11+push*.09+air*.03,1+c*.035]});plusTo(p,'chest',{r:[cr*.12-push*.10,0,0]});plusTo(p,'head',{r:[cr*.12-push*.12+sink*.10-air*.04,0,S(Math.floor(t/HOP)*2.1)*.05*air],t:[0,-c*.05+push*.02,cr*.03]});
  for(const[s,m]of[['L',1],['R',-1]]){plusTo(p,'hindUpr.'+s,{r:[push*.18-kick*1.02,kick*.16*m,0],t:[kick*.03*m,-push*.05-kick*.14,kick*.26],s:[1-.10*kick,1-.12*kick,1-.16*kick]});plusTo(p,'hindFoot.'+s,{r:[push*.30-kick*.22,0,0],t:[0,-push*.12-kick*.06,-kick*.02],s:[1+.18*kick,1+.12*kick,1+.22*kick]});plusTo(p,'frontUpr.'+s,{r:[-kick*.95+cr*.06,0,m*(kick*.42)],t:[0,kick*.03,0]});plusTo(p,'frontPaw.'+s,{r:[-kick*.10,0,0]})}
  ears(p,v>0?v*.13:v*.09,air*.05);p.tail1={r:[-v*.20,0,0]};p.f=mixF(CALM,GLEE,hold(UP-.12,UP+.06,DOWN+.35,HOP-.25,u));if(cr>0)p.f=blink(p.f,bell(.12,.26,.44,u));p.f[1]=p.f[6]=Math.max(p.f[1]*(1-air*.0),bell(DOWN-.02,DOWN+.12,DOWN+.55,u));return p}
// ---- the nap: curled round to one side, chin on his paws, ears round and up ----
function nap(t){const b=S(t*PI2/4.6),p={yaw:0,air:0,f:ASLEEP.slice()},A=1.40,B=1.46;
  p.hips={r:[A,-1.12,0],t:[.74,.14,-.36],s:[1+b*.004,1,1+b*.008]};p.trunk={s:[1,1.10,.94+b*.014],t:[0,.04,-.20]};p.chest={w:-A,r:[B,.48,0],t:[0,.06,.02]};p.bust={s:[.94,1,.76+b*.012],t:[0,0,-.06]};
  p.head={w:-B,r:[.07+b*.006,.64,.07],t:[-.02,.10,-.05-b*.008]};two(p,'frontUpr',{w:-B,r:[-1.30,.70,0],t:[-.38,.02,.02],s:[.9,1,.9]},{w:-B,r:[-1.30,.56,0],t:[-.60,.40,.02],s:[.9,1,.9]});two(p,'frontPaw',{r:[1.22,0,0],t:[0,.02,-.02],s:[.88,.80,.92]});
  two(p,'hindUpr',{w:-A,r:[-.06,.24,0],t:[.02,.06,-.02]},{w:-A,r:[-.06,.10,0],t:[-.10,.0,-.02]});ears(p,S(t*1.1)*.01,.02);p.tail1={r:[-.7,.2,0],t:[0,.02,.02]};return p}
// ---- the big stretch, his signature: both paws up and a huge yawn ----
export const STRETCH=5.0;
function stretch(t){const k=hold(.30,1.55,3.25,4.35,t),y=hold(.55,1.55,3.05,3.80,t),sh=S(t*15)*.010*k*y,p=base(t);sitBack(p,hold(.10,1.2,3.9,4.9,t),0);
  plusTo(p,'trunk',{s:[1-.02*k,1+.05*k,1]});plusTo(p,'chest',{r:[-.12*k,0,0],t:[0,.05*k,0]});plusTo(p,'head',{r:[-.17*k,0,.05*k+sh],t:[0,.05*k,-.05*k]});
  for(const[s,m]of[['L',1],['R',-1]]){plusTo(p,'frontUpr.'+s,{r:[-.20*k,0,m*(2.64*k+sh*2)],t:[m*.15*k,.04*k,.10*k],s:[1-.06*k,1+.26*k,1]});plusTo(p,'frontPaw.'+s,{r:[-.95*k,0,m*.10*k]})}
  ears(p,.10*k,.10*k);p.f=mixF(CALM,face(eye(),null,mouth({o:1,tall:1}),{blush:.2,brow:[-.45,.05]}),y);p.f[1]=p.f[6]=hold(.42,.75,3.55,3.95,t);return p}
// ---- the paw pat: head down, patting the ground with one broad paw ----
export const PATS=2.6;
function pawpat(t){const u=((t%PATS)+PATS)%PATS,p=base(t),beat=x=>{const a=u-x;return a>0&&a<.52?S(a/.52*Math.PI):0},up=Math.max(beat(.30),beat(.95)),hit=[.82,1.47].reduce((s,x)=>s+(u>x?Math.exp(-(u-x)*9):0),0);
  plusTo(p,'hips',{r:[.06,0,-.03]});plusTo(p,'chest',{r:[.32,-.10,-.06],t:[0,-.03,.03]});plusTo(p,'head',{r:[.02+hit*.05-up*.04,-.26,-.16],t:[-.03,-.04-hit*.012,.08]});
  plusTo(p,'frontUpr.L',{r:[-.80-up*.42,.16,.10],t:[.02,-.10,.06],s:[1,1.12,1]});plusTo(p,'frontPaw.L',{r:[.46+up*.16,0,0],t:[0,-.04+up*.03,.02],s:[1,1-hit*.10,1]});plusTo(p,'frontUpr.R',{r:[-.34,0,0]});ears(p,-hit*.05,0);p.tail1={r:[0,S(t*5)*.10,0]};
  p.f=blink(face(eye(.10,0,0,0,1.02),null,mouth({wide:.95}),{brow:[-.2,.02]}),bell(1.9,2.02,2.2,u));return p}
// ---- the game's fourteen feelings (expressions.mjs), each as CH-05's sheet draws it; upset is the sheet's pouty. r: his head's turn; the ears stay round ----
const M=(f,r,x={})=>({f,r,...x});
const CHEEK={'frontUpr.R':{r:[-1.30,.14,0],t:[.05,.10,.16],s:[.92,1.05,1.05]},'frontPaw.R':{r:[.35,0,.25],s:[.86,.90,.90]}};     // his own right paw up to his cheek
export const MOODS={
  neutral:M(CALM,Z),
  happy:M(face(eye(),null,mouth({open:.45,wide:.85}),{brow:[-.12,.03]}),[-.03,0,0]),
  delighted:M(face(eye(0,1),null,mouth({open:1,wide:1.12}),{blush:.5,brow:[-.15,.05]}),[-.08,0,0],{b:1}),
  curious:M(face(eye(0,0,0,0,1.03),null,mouth({wide:.9}),{brow:[-.2,.03]}),[.03,0,-.28]),
  sleepy:M(face(eye(1),null,mouth({wide:.7}),{brow:[-.2,-.03]}),[.15,0,.02],{t:[0,-.05,.03],e:-.05}),
  surprised:M(face(eye(0,0,0,0,1.12),null,mouth({o:1,tall:.10}),{brow:[-.35,.06]}),[-.06,0,0],{t:[0,.03,-.03],start:1}),
  content:M(face(eye(0,1),null,mouth({wide:.85}),{blush:.2,brow:[-.12,.02]}),[.02,0,.03]),
  affectionate:M(face(eye(0,0,0,0,1.02),null,mouth({wide:.95}),{blush:.45,brow:[-.45,.02]}),[.04,0,.22]),
  mischievous:M(face(eye(0,1),eye(),mouth({wide:.95,x:.03}),{smirk:.8,brow:[-.10,.03],browR:[.45,-.02]}),[.02,0,.08]),
  determined:M(face(eye(.30,0,.34,1),null,mouth({wide:.75}),{brow:[1,-.06]}),[.09,0,0],{t:[0,-.01,.05]}),
  bashful:M(face(eye(.50,0,-.34,1),null,mouth({wide:.8,x:.02}),{blush:1,brow:[-1,-.01]}),[.13,.14,-.09],{t:[0,-.03,.02],x:CHEEK}),
  confused:M(face(eye(0,0,0,0,1.03),null,mouth({wob:1,x:.02}),{brow:[-.8,.01],browR:[-.5,.03]}),[.02,0,.24]),
  proud:M(face(eye(.50,0,-.13,1),null,mouth({wide:.85}),{blush:.1,brow:[-.35,.02]}),[-.17,0,0],{t:[0,.03,-.02],c:1}),
  upset:M(face(eye(.44,0,-.32,1),null,mouth({curve:-1}),{blush:.3,brow:[-.55,-.03]}),[.15,0,0],{t:[0,-.04,.03]})};
function mood(n,t,age=9){const m=MOODS[n],p=base(t);p.f=m.f;
  const b=m.b?Math.abs(S(t*PI2*.72))*.055:m.start?bell(0,.13,.42,age)*.09:0;if(b)plusTo(p,'hips',{t:[0,b,0],s:[1-b*.2,1+b*.6,1-b*.2]});
  if(m.c){plusTo(p,'chest',{r:[-.10,0,0]});plusTo(p,'bust',{s:[1.05,1.03,1.07]})}
  plusTo(p,'head',{r:m.r,t:m.t||Z});for(const k in m.x)p[k]=m.x[k];if(m.e||m.start)ears(p,m.e||bell(0,.12,.5,age)*.10,0);p.tail1={r:[0,m.b?S(t*PI2*1.44)*.22:S(t*1.9)*.02,0]};return p}
// a pat: he leans into it, slow and glad; k runs 0 to 1
export const PAT=1.9;
function lean(k){const e=hold(0,.28,.66,1,k),s=S(k*PI2*1.5)*S(Math.PI*cl(k)),p={joy:e};p.hips={r:[0,0,s*.075],t:[-s*.03,-.012*e,0]};p.chest={r:[-.03*e,0,s*.03]};p.head={r:[-.10*e,s*.06,s*.17+.04*e],t:[0,-.02*e,0]};two(p,'ear2',{r:[.10*e,0,0]});p.tail1={r:[0,S(k*PI2*4)*.35*e,0]};return p}
// mix two poses, and add one on top
const mixF=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),skip=n=>n==='f'||n==='yaw'||n==='air'||n==='joy';
function mix(a,b,k){if(k<=0)return a;if(k>=1)return b;const o={yaw:a.yaw+(b.yaw-a.yaw)*k,air:a.air+(b.air-a.air)*k,f:mixF(a.f,b.f,k)};
  for(const n of new Set([...Object.keys(a),...Object.keys(b)])){if(skip(n))continue;const p=a[n]||{},q=b[n]||{};o[n]={r:mixF(p.r||Z,q.r||Z,k),t:mixF(p.t||Z,q.t||Z,k),s:mixF(p.s||O,q.s||O,k),w:(p.w||0)+((q.w||0)-(p.w||0))*k}}return o}
function plus(a,b){if(b.joy)a.f=mixF(a.f,GLEE,cl(b.joy*1.6));for(const n in b)if(!skip(n))plusTo(a,n,b[n]);return a}

// ---- joining them to the garden ----
// creaturePose() for him: the game's usual inputs. Beyond the ones every companion has: stretch, which sets off his big stretch
// when it jumps up; cheer, rock and paw, the seconds since a happy hop, a slow sway or a paw pat began; lounge, sitting back on
// his rump; drowsy. Each eases into the next, remembered per s.trail. (bones.hops: he keeps to the ground, so the little lift the
// game gives every hatchling as it goes along isn't used for him.)
export const ROCK=4.2;
const memory=new WeakMap(),during=(x,long,a,b)=>x==null||x<0||x>long?0:Math.min(ez(0,a,x),1-ez(long-b,long,x));
export function bearPose(B,s){
  const still=!!s.reduced,t=still?0:s.t,wig=still?0:cl(s.wiggle||0),sleep=!!s.asleep,going=!!s.moving&&!still&&!sleep,want=s.expression||null,much=cl(s.intensity??1);
  if(want&&!MOODS[want])throw RangeError('Unknown expression or intensity');
  const go0=going?(s.speed??1.4)*B.unit:0;
  let P=s.paw>=0&&s.paw!=null&&!going&&!sleep?1:0,pt=s.paw||0,W=going?1:0,N=sleep?1:0,L=s.lounge&&!going&&!sleep?1:0,go=go0,ph=t*pace(go0).f,mood0=want,K=want?much:0,age=9,pat=wig>0?{k:t/PAT%1,e:wig}:null,yawn=null;
  if(s.trail&&!still){
    const m=memory.get(s.trail)||{t:s.t,W,N,L,P,pt,go,ph:0,mood:mood0,K,age,pat:null,wig:0,yawn,pull:0},dt=s.t-m.t,to=(a,b,r)=>a+Math.sign(b-a)*Math.min(Math.abs(b-a),dt*r);
    if(dt>=0&&dt<.5){
      m.W=to(m.W,W,going?5:3.2);m.N=to(m.N,N,s.hurry&&!N?2.6:.8);m.L=to(m.L,L,L?1.1:2.5);m.pt=P?pt:m.pt+dt;m.P=to(m.P,P,P?2.5:1.8);m.go=m.W<.1&&going?go0:m.go+(go0-m.go)*Math.min(1,dt*9);m.ph+=dt*pace(m.go).f;
      if(m.mood===want){m.K=to(m.K,want?much:0,3.6);m.age+=dt}else if((m.K=to(m.K,0,5))<=0){m.mood=want;m.age=0}   // one feeling fades before the next begins
      if(wig>.5&&wig>m.wig+.2&&!m.pat)m.pat={k:0,e:Math.min(1,wig/.8)};else if(m.pat&&(m.pat.k+=dt/PAT)>=1)m.pat=null;   // a pat plays right through, slow and glad
      if((s.stretch||0)>m.pull+.2)m.yawn=0;else if(m.yawn!=null&&m.N<.4&&(m.yawn+=dt)>STRETCH)m.yawn=null;
    }else Object.assign(m,{W,N,L,P,pt,go,mood:mood0,K,age,pat:null,yawn});
    m.t=s.t;m.wig=wig;m.pull=s.stretch||0;memory.set(s.trail,m);W=smooth(m.W);N=smooth(m.N);L=smooth(m.L);P=smooth(m.P);pt=m.pt;go=m.go;ph=m.ph;mood0=m.mood;K=smooth(m.K);age=m.age;pat=m.pat;yawn=m.yawn}
  const A=1-N,up=A*(1-W),hopK=still?0:during(s.cheer,HOP,.15,.2),rock=still?0:during(s.rock,ROCK,.5,.6),paw=still?0:P,yk=yawn==null?0:during(yawn,STRETCH,.15,.2);
  const glad=want||hopK?0:smooth(cl(s.delight||0))*(pat?.4:1),busy=Math.max(K,glad,paw,hopK,yk,rock);
  let p=look(t,still?1:smooth(Math.max(busy,W)));
  if(L)p=mix(p,belly(t),L);
  if(s.drowsy&&!want)p=mix(p,mood('sleepy',t),.5);
  if(mood0)p=mix(p,mood(mood0,t,age),K);
  if(glad>0)p=mix(p,mood('delighted',t),glad);
  if(rock)p=plus(p,scaled(lean(cl(s.rock/ROCK)),rock));
  if(hopK)p=mix(p,hop(s.cheer),hopK);
  if(paw)p=mix(p,pawpat(pt),paw);
  if(yk)p=mix(p,stretch(yawn),yk);
  // on his feet the face and the turn of his head stay with what he's feeling; the rest of him is walking
  if(W>0){const g=walk(ph,t,go);if(mood0&&K>0){g.f=mixF(g.f,MOODS[mood0].f,K);plusTo(g,'head',{r:MOODS[mood0].r.map(x=>x*.5*K)})}p=mix(p,g,W)}
  if(N>0)p=mix(p,s.tucked?dozing(s.t,still):nap(still?0:s.t),N);
  if(pat)p=plus(p,scaled(lean(cl(pat.k)),pat.e*A*(1-W*.5)*(1-hopK)));
  // his ears barely move: a flick, a small lift, a small droop. They and his tail settle a moment after he turns (makeTrail)
  const tr=still?null:s.trail;
  for(const[i,sd,m]of[[0,'L',1],[1,'R',-1]]){const e=(s.ears?.[i]||0)*A,hi=Math.max(0,e),lo=cl(-e/.5,0,.8);if(e)plusTo(p,'ear2.'+sd,{r:[-hi*.12+lo*.10,0,-m*(hi*.16-lo*.18)]});if(tr?.root||tr?.tip){plusTo(p,'ear1.'+sd,{r:[0,(tr.root||0)*.25,0]});plusTo(p,'ear2.'+sd,{r:[0,(tr.tip||0)*.22,0]})}}
  if(s.tail==='sweep'&&!still)plusTo(p,'tail1',{r:[0,S(t*1.9)*.05*up,0]});
  if(tr?.tail){plusTo(p,'tail1',{r:[0,tr.tail,0]});plusTo(p,'tail2',{r:[0,tr.tailTip-tr.tail,0]})}
  // his eyes: closing for the game, they smile when he's glad and rest when he isn't. Heavy lids slope down and out
  const f=p.f.slice(),shut=cl((1-Math.min(s.eyes??1,tr?.eyes??1))/.88)*A,joy=Math.max(glad,pat?S(Math.PI*cl(pat.k)):0,hopK);
  for(const o of[0,5]){if(f[o+1]<.4){const lid=Math.max(f[o],shut);f[o+1]=Math.max(f[o+1],lid*joy);f[o]=lid*(1-joy);if(shut>f[o+3])f[o+2]*=1-shut}
    if(s.drowsy&&!want){const half=A*(1-Math.abs(2*f[o]-1));f[o+2]-=.26*half;f[o+3]=Math.max(f[o+3],.8*half)}}
  const T={},D={},size={},Q={};
  for(const n in p){if(skip(n))continue;const o=p[n],r=(o.r||Z).map(x=>x+0);D[n]=(o.t||Z).map(x=>x+0);if(o.s&&n!==B.chest)size[n]=o.s.slice();if(o.w){Q[n]=quatMul(quatAxis([1,0,0],o.w),quatMul(quatMul(quatAxis([0,1,0],r[1]),quatAxis([1,0,0],r[0])),quatAxis([0,0,1],r[2])));r[0]+=o.w}T[n]=r}
  T.root=[0,(T.root?.[1]||0)+p.yaw,0];for(const n of[...B.legs.map(l=>l[0]),...B.tail])T[n]??=[0,0,0];
  return{turns:T,shifts:D,sizes:size,spins:Q,face:f,air:p.air,walk:W*A,nap:s.tucked?0:N,mouthWidth:1,smile:1,asleep:N,chest:(p[B.chest]?.s||O).slice(),eyes:1-.88*Math.max(f[0],f[1])};
}
// a pose to add on top, by degrees
function scaled(p,k){const o={joy:(p.joy||0)*k};for(const n in p)if(!skip(n))o[n]={r:(p[n].r||Z).map(x=>x*k),t:(p[n].t||Z).map(x=>x*k)};return o}
// in bed he dozes sitting up, so the blanket fits
function dozing(t,still){const p=base(still?0:t*.7),b=still?0:S(t*PI2/4.6);p.f=ASLEEP.slice();p.root={t:[0,0,.16]};plusTo(p,'head',{r:[.13+b*.006,0,.05],t:[0,-.03+b*.008,.02]});return p}
