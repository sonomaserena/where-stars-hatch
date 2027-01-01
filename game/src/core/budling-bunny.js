// The Bunny Budling (CH-28, 2.12): the look Serena accepted in the studio, built in experiments/bunny-budling and drawn here by src/render/felt.js with the
// cloth in src/render/budling-bunny.js. She's the Hatchling a year on, so her charts dress her by the family's own rules (felt-bunny.js). What's her own is
// here: two long lops, each one felt cut to show a rosy lining and plaited round its edge; a low round body; softer locks; and two folded leaf buds.
// How she moves is budling-bunny-pose.js. Only the hosted game carries her; anywhere else, and if her file can't be fetched, the Hatchling stands in,
// a quarter bigger. The art leads; match CH-28, not this file. She sits on y = 0, faces +z, and her own left is +x.
import { readGlb, writeGlb, feltColours, rayHit, maskAt } from './creatures.js';
import { read, own, fresh, needle } from './felt.js';
import { line } from './felt-bear.js';
import { rings, FINE } from './budling-axolotl.js';
import { feathers } from './budling-fox.js';
import { v, mix, basisQuat } from './math.js';
export { bunnyBudlingPose } from './budling-bunny-pose.js';
export { hung } from './budling-fox.js';   // her buds are hung on the same hinge as his

const c255 = (...a) => a.map(x => x / 255), S = Math.sin, PI = Math.PI, mid = P => v.mul(P.reduce((a, b) => v.add(a, b)), 1 / P.length);
export const PINK = [240, 172, 153];   // the second felt, wherever the model says cut < 0: the rosy lining of each ear
// Each star colour as her leaf buds wear it, dyed to sit with pearl. The sheet's couple, until there are charts
const LEAF = { '#ad94ea': [184, 162, 214], '#98cc86': [172, 202, 140], '#ffd866': [250, 208, 112], '#ff9f86': [242, 168, 142] }, SHEET = ['#ff9f86', '#ad94ea'];
const SILK = c255(255, 240, 216), GOLD = c255(246, 193, 98), CORAL = c255(230, 146, 126), FRECKLE = c255(232, 134, 106), TAN = c255(226, 168, 120);
const MINGLE = 0.45;   // how far the other person's colour goes into her rosy linings and down her front. CH-28 is a peach and lavender pair and its ears are still rosy, so grown, she wears that colour more softly than she did
const LEAN = 0.3;   // how far an ear pattern's cream leans to the person whose Venus shaped it, as when she was small
const BIB = [['ax', 0.50, 0.38], ['z', 0.15, 0.40], ['y', 1.42, 1.20]];   // her front, where the other person's colour goes
const MARKS = ['crescent', 'spots', 'freckles'], BOTH = 1.18;   // a mark both people's Moons gave her is a little bigger

export function prepareGrownBunny(bytes, spec, look, stage) {
  const g = readGlb(bytes), { json } = g, prim = json.meshes[0].primitives[0], A = prim.attributes, X = json.extras, F = spec.face, tail = look?.tail || 'plain';
  const coat = { pos: read(g, A.POSITION, 3), nor: read(g, A.NORMAL, 3), col: read(g, A.COLOR_0, 4), zone: read(g, A._ZONE, 1), cut: read(g, A._CUT, 1), jnt: read(g, A.JOINTS_0, 4), wgt: read(g, A.WEIGHTS_0, 4) }, { pos, col, zone } = coat, all = read(g, prim.indices, 1);
  // the tail Mars gave her: the pom sitting short, on an upward curl (6), or at the end of a long sweep (7)
  const no = tail === 'curl' ? [7] : tail === 'sweep' ? [6] : [6, 7], idx = coat.idx = all.filter((_, i) => !no.includes(zone[all[i - i % 3]]));
  const bones = json.skins[0].joints.map(i => json.nodes[i]), index = n => bones.findIndex(b => b.name === n), up = bones.map(() => -1); bones.forEach((b, i) => (b.children || []).forEach(k => { const j = bones.indexOf(json.nodes[k]); if (j >= 0) up[j] = i; }));
  const home = i => { let p = [0, 0, 0]; for (; i >= 0; i = up[i]) p = v.add(p, bones[i].translation); return p; }, rest = bones.map((_, i) => home(i));
  // Their two colours, by the Hatchling's rule (D-097): one person's in her coat, the other's in her ears and down her front. Her nose and her blush are her own.
  const plain = feltColours(spec), C = fresh(plain, feltColours(spec, look), spec, look), lean = k => C[k].map((x, i) => (x / Math.max(plain[k][i], 0.01)) ** (1 / 2.2)), dyes = { base: lean('base'), inner: lean('inner'), belly: lean('belly') }, by = { base: dyes.base, inner: mix([1, 1, 1], dyes.inner, MINGLE), belly: mix(dyes.base, dyes.belly, MINGLE) };
  if (look?.coat) for (let i = 0; i < zone.length; i++) { const z = zone[i]; if (z === 5) continue;
    const k = z === 2 ? mix([1, 1, 1], by.base, 0.45) : z === 1 ? mix(by.base, by.belly, maskAt(BIB, [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]])) : by.base; for (let j = 0; j < 3; j++) col[i * 4 + j] = Math.round(Math.min(1, col[i * 4 + j] / 255 * k[j]) * 255); }
  const rosy = (look?.markings || []).find(m => m.kind === 'blush');

  // where things sit, each on the bone that carries it, as { name, bone, p, r } in that bone's space
  const H = spec.bones.head, pins = [], pin = (name, bone, p, n, size = 1) => { const u = v.norm(v.sub([0, 1, 0], v.mul(n, n[1]))); pins.push({ name, bone, p: v.sub(p, rest[index(bone)]), r: basisQuat(u, n), at: p, n, size }); };
  const headTris = idx.filter((_, i) => zone[idx[i - i % 3]] === 0), front = (x, y) => rayHit(pos, headTris, [x, y, 4], [0, 0, -1]), E = X.eyeAt, en = mid(X.eye.n);
  for (const s of [-1, 1]) {
    pin(s < 0 ? 'eyeL' : 'eyeR', H, [E[0] * s, E[1], E[2]], [en[0] * s, en[1], en[2]]);
    for (const [name, [x, y]] of [['blush', F.cheeks], ['mouth', F.mouth]]) { const h = front(x * s, y); pin(name, H, h.p, h.n); }
  }
  pin('nose', H, X.nose, [0, 0, 1]);
  const sewn = marksOn(X, look);
  for (const m of sewn) { const h = front(m.at[0], m.at[1]) || { n: [0, 0, 1] }; pin(m.name, H, m.at, h.n, m.size); }
  if (look?.venus) look.venus.forEach((o, w) => { const p = (X.venus[o.shape] || X.venus.waves)[0].p, q = p[p.length >> 1], s = w ? -1 : 1; pin('venus', `ear3.${w ? 'R' : 'L'}`, [q[0] * s, q[1], q[2]], v.norm([0.25 * s, 0, 0.97])); });
  const scale = spec.height / (spec.bounds.top - spec.bounds.floor), k = spec.rides, lip = front(0, F.mouth[1] - 0.06), hold = { bone: H, p: v.mul(v.sub(v.add(lip.p, [0, -0.03, 0.15]), rest[index(H)]), 1 / k) };
  const leaves = { ...feathers(g, index('chest'), rest[index('chest')]), colours: [0, 1].map(i => LEAF[look?.coat?.[i]?.toLowerCase()] || LEAF[SHEET[i]]) };
  const parts = () => ({ kind: 'budling-bunny', rides: k, bones: bones.map((b, i) => ({ name: b.name, up: up[i], at: b.translation, rest: rest[i], scale: [1, 1, 1] })), coat, X, pins, look, lean: by, dyes, sewn, leaves,
    rosy: rosy ? { by: rosy.both ? 0.62 : 0.45, colour: mix(c255(240, 112, 108), own(rosy.colour), 0.1) } : null, eyes: pins.filter(p => /^eye/.test(p.name)) });
  // her buds are her own felt, so none are added; what she carries rests where her pose says it does (pose.stone)
  return { glb: writeGlb(json, g.bin), pins, buds: [], hold, grip: { bone: 'root', p: [0, 0, 0] }, scale, floor: -spec.bounds.floor * scale, bones: spec.bones, tail, colours: C, stage, felt: parts };
}
// Her Moon marks as sewn pieces. When one Moon gave spots and the other a crescent, the crescent keeps its place and the one stone below it stays with it.
function marksOn(X, look) {
  const list = look?.markings || [], out = [], pair = list.some(m => m.kind === 'crescent') && list.some(m => m.kind === 'spots');
  for (const m of list) {
    if (!MARKS.includes(m.kind)) continue;
    for (const q of X.marks[m.kind]) { if (pair && q.k === 'spot') continue;
      const size = m.both ? BOTH : 1, c = mid(q.p), p = q.p.map(a => v.add(c, v.mul(v.sub(a, c), size)));
      out.push({ name: { crescent: 'crescent', spots: 'spot', freckles: 'freckle' }[m.kind], k: q.k, p, r: q.r * size, z: q.z, at: m.kind === 'crescent' ? [0, c[1], c[2]] : c, size, colour: m.colour }); }
  }
  return out;
}

// ---------- her loose wool: soft curls ----------
// Each is rooted on the coat and carries that spot's bones. In random order, so drawing only the first few thins her evenly. By zone: 0 head, 1 body, 2 pom,
// 3 ears, 5 nose, 6 and 7 the stalks of her two longer tails, 9 front legs, 10 hind legs.
const FLUFF = { d: 0.95, len: 0.150, st: 0.008 }, GROW = { 0: { d: 1, len: 0.125, st: 0.003 }, 1: { d: 1, len: 0.130, st: 0.004 }, 2: { d: 0.55, len: 0.085, st: 0.004 }, 3: { d: 0.85, len: 0.105, st: 0.002 }, 5: { d: 0 }, 6: FLUFF, 7: FLUFF, 9: { d: 1.05, len: 0.110, st: 0.004 }, 10: { d: 1.05, len: 0.120, st: 0.004 } };
export const CURLS = 34000;
export function curls({ coat: { pos, nor, col, jnt, wgt, zone, cut, idx }, X, lean, sewn }, count = CURLS) {
  let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, [ex, ey] = X.eyeAt, [bx, by] = X.blush;
  const spots = sewn.flatMap(m => m.p.map(q => [...q, m.r + (m.k === 'freckle' ? 0.022 : 0.050)])), tint = (rgb, k, much = 1) => rgb.map((c, j) => c * (1 + (k[j] - 1) * much));   // loose wool keeps clear of her Moon marks
  const LIGHT = tint([255, 242, 224], lean.base, 0.6), POM = tint([255, 250, 240], lean.base, 0.3), LINING = tint(PINK, lean.inner), PALE = tint([255, 208, 196], lean.inner, 0.85);
  const F = idx.length / 3, sum = new Float32Array(F); let total = 0;
  for (let f = 0; f < F; f++) { const [a, b, c] = [0, 1, 2].map(k => idx[f * 3 + k] * 3), e = [0, 1, 2].map(k => pos[b + k] - pos[a + k]), q = [0, 1, 2].map(k => pos[c + k] - pos[a + k]); total += v.len(v.cross(e, q)) * GROW[zone[idx[f * 3]]].d; sum[f] = total; }
  const root = new Float32Array(count * 3), shape = new Float32Array(count * 4), way = new Int8Array(count * 4), lie = new Int8Array(count * 4), tone = new Uint8Array(count * 4), bone = new Uint8Array(count * 4), hold = new Uint8Array(count * 4);
  let n = 0;
  for (let tries = 0; n < count && tries < count * 3; tries++) {
    const r = rnd() * total; let lo = 0, hi = F - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (sum[m] < r) lo = m + 1; else hi = m; }
    let a = rnd(), b = rnd(); if (a + b > 1) { a = 1 - a; b = 1 - b; }
    const w = 1 - a - b, [i0, i1, i2] = [idx[lo * 3], idx[lo * 3 + 1], idx[lo * 3 + 2]], z = zone[i0], G = GROW[z], at = (q, s, j) => q[i0 * s + j] * w + q[i1 * s + j] * a + q[i2 * s + j] * b;
    const x = at(pos, 3, 0), y = at(pos, 3, 1), zz = at(pos, 3, 2), ax = Math.abs(x), ct = at(cut, 1, 0) + (rnd() - 0.5) * 0.02, two = z === 3 && ct < 0; let near = 1, mute = 1;
    if (z === 0) {   // clear of her eyes, mouth, nose and marks, cropped along the seam, quiet over the blush
      const e = zz > 0.5 ? Math.hypot((ax - ex) / 0.148, (y - ey) / 0.215) : 9, mz = zz > 1 ? Math.hypot(ax / 0.235, (y - 1.885) / 0.115) : 9, br = zz > 1 ? Math.hypot(ax / 0.15, (y - 2.065) / 0.11) : 9;
      if (e < 1 || mz < 1 || br < 1) continue;
      near = Math.min(1, 0.36 + 0.62 * Math.min(e - 1, (br - 1) * 0.8, (mz - 1) * 0.9)) * (ax < 0.035 && (y > 2.15 || zz < 0) ? 0.4 : 1);
      if (zz > 0.5) mute = Math.min(1, 0.10 + 0.90 * Math.max(0, Math.hypot((ax - bx) / 0.215, (y - by) / 0.175) - 0.5));
      if (zz > 0.5 && spots.some(s => (s[0] - x) ** 2 + (s[1] - y) ** 2 < s[3] * s[3])) continue;
    } else if (z === 3) { if (two) near = 0.55; else if (ct < 0.15) continue;   // the plaited rim stays clear
    } else if (z === 1 || z > 8) { if (y < 0.03 || (z === 1 && y > 1.28)) continue; near = y < 0.2 ? 0.65 : 1; }
    root.set([x, y, zz], n * 3); for (let j = 0; j < 3; j++) way[n * 4 + j] = at(nor, 3, j) * 127; way[n * 4 + 3] = at(col, 4, 3) / 255 * 127;
    const turn = rnd() * 6.283, q = rnd() * 2 - 1, s1 = Math.sqrt(1 - q * q); lie.set([s1 * Math.cos(turn) * 127, s1 * S(turn) * 127, q * 127, rnd() * 127], n * 4);
    const stray = rnd() < G.st, luck = rnd(), pale = (luck < 0.62 ? 0.30 + 0.60 * rnd() : 0) * mute, dark = luck > 0.80 ? (two ? [0.94, 0.80, 0.78] : [0.945, 0.865, 0.785]) : [1, 1, 1], tip = two ? PALE : z === 2 || z === 6 || z === 7 ? POM : LIGHT;
    for (let j = 0; j < 3; j++) { const base = two ? LINING[j] : at(col, 4, j); tone[n * 4 + j] = Math.min(255, (base * (1 - pale) + tip[j] * pale) * dark[j]); } tone[n * 4 + 3] = 255;
    const big = w > a ? (w > b ? i0 : i2) : a > b ? i1 : i2; for (let j = 0; j < 4; j++) { bone[n * 4 + j] = jnt[big * 4 + j]; hold[n * 4 + j] = wgt[big * 4 + j]; }
    shape.set([(stray ? G.len * (1 + rnd() * 0.7) : G.len * (0.70 + rnd())) * near, stray ? 0.08 + rnd() * 0.16 : 0.01 + rnd() * 0.05, (rnd() < 0.5 ? -1 : 1) * (stray ? 1 + rnd() * 2 : 2.2 + rnd() * 2.6), rnd() * 6.283], n * 4); n++;
  }
  return { count: n, root, shape, way, lie, tone, bone, hold };
}

// ---------- the plait round her ears, her seams, ear patterns and marks ----------
// A studio cord has a ring for every point it was drawn through. Here each has only as many as it takes to stay within FINE of that line (budling-axolotl.js).
export function cords({ coat, X, look, sewn, lean }, fine = FINE) {
  const { tube, nearest, done } = needle(coat), { nor } = coat, full = (x, k) => Math.max(0.05, Math.max(0, x) ** k); let seed = 9; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const dot = s => Math.sqrt(Math.max(0.02, 1 - (2 * s - 1) ** 2)), gem = s => Math.max(0.05, 1 - Math.abs(2 * s - 1) ** 1.15), leaf = s => full(S(PI * s ** 0.9), 0.7), moon = s => full(S(PI * s), 0.85), stem = s => Math.min(1, Math.min(s, 1 - s) * 9 + 0.45), drop = s => (s < 0.74 ? 0.13 + 0.87 * (s / 0.74) ** 2 : full(1 - ((s - 0.74) / 0.26) ** 2, 0.5)), rope = s => Math.min(1, Math.min(s, 1 - s) * 14 + 0.25) * (0.82 + 0.24 * Math.abs(S(s * PI * 30)));
  // one piece: its points, how thick, its colour, how tightly it's twisted, how dark the twist's grooves are, which felt it's on, its rings, its shape along itself, how flat it lies, how much it shines
  const sew = (p, r, rgb, twist, dark, z, most, shape, flat = 0, shine = 0, least = 8) => { const L = line(p); tube(L.points(shape ? Math.min(most, Math.max(rings(L, most, fine), least)) : rings(L, most, fine)), shape ? s => r * shape(s) : r, rgb, twist, dark, z, shine || (twist ? 0 : 0.35), flat, shine ? 10 : 6); };
  // the seam goes under a mark on her crown and comes out the other side
  const tops = sewn.filter(m => m.k !== 'freckle' && Math.abs(m.at[0]) < 0.05).map(m => { const y = m.p.map(q => q[1]); return [Math.min(...y) - m.r * 0.9, Math.max(...y) + m.r * 0.9]; }), under = q => q[2] > 0 && tops.some(([a, b]) => q[1] > a && q[1] < b);
  for (const { k, p, z, soft } of X.threads) {
    if (k === 'toe') sew(p, 0.0095, c255(176, 116, 78), 2, 0.88, z, 12);
    if (k === 'dash') sew(p, 0.0085, c255(224, 176, 136), 1, 0.94, z, 5);
    if (k === 'rope') sew(p, 0.060, c255(252, 224, 196).map((x, j) => Math.min(1, x * lean.base[j])), 15, 0.84, z, 200, rope, 0.25, 0, fine ? 150 : 200);
    if (k !== 'seam') continue;
    const L = line(p), hidden = q => z === 0 && under(q), runs = [[]], big = soft ? 0.72 : 1.15;
    for (const q of L.points(110)) { if (!hidden(q)) runs.at(-1).push(q); else if (runs.at(-1).length) runs.push([]); }
    for (const r of runs) if (r.length > 2) sew(r, soft ? 0.0034 : 0.0046, soft ? c255(232, 188, 150) : c255(206, 146, 102), 10 * r.length / 110, 0.92, z, r.length);
    for (let s = 0.020; s + 0.080 < L.length; s += soft ? 0.120 : 0.112) {   // a running stitch, each one arched a little off the felt
      const l = 0.066 * (0.90 + rnd() * 0.2), m = L.at((s + l / 2) / L.length); if (hidden(m) || hidden(L.at(s / L.length)) || hidden(L.at((s + l) / L.length))) continue;
      const i = nearest(m, z), out = [nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]];
      tube(line(Array.from({ length: 7 }, (_, j) => v.add(L.at((s + l * j / 6) / L.length), v.mul(out, S(j / 6 * PI) * 0.009 + 0.001)))).points(8), 0.0125 * big, soft ? c255(238, 198, 160) : TAN, 1.5, 0.93, z);
    }
  }
  // each person's Venus, in the ear on their side: the first person on her own left
  (look?.venus || [{ shape: 'teardrop' }, { shape: 'scallops' }]).forEach((V, w) => { const rgb = V.colour ? mix(SILK, own(V.colour), LEAN) : SILK;
    for (const { k, p: q, r, z } of X.venus[V.shape] || X.venus.waves) { const p = w ? q.map(([x, y, zz]) => [-x, y, zz]) : q;
      if (k === 'stem') sew(p, r, rgb, 0, 0.96, z, 26, stem, 0.15, 0.35);
      if (k === 'leaf') sew(p, r, rgb, 0, 0.98, z, 16, leaf, 0.3, 0.4);
      if (k === 'drop') sew(p, r, rgb, 0, 0.98, z, 22, drop, 0.35, 0.4, 14);
      if (k === 'wave') sew(p, r, rgb, 0, 0.96, z, 44, stem, 0.2, 0.35); } });
  for (const { k, p, r, z, colour } of sewn) { const dye = (a, m) => (colour ? mix(a, own(colour), m) : a);
    if (k === 'moon') sew(p, r, dye(GOLD, 0.12), 0, 1, z, 44, moon, 0.45, 1, 20);
    if (k === 'spot') sew(p, r, dye(CORAL, 0.12), 0, 1, z, 12, dot, 0.75);
    if (k === 'gem') sew(p, r, dye(CORAL, 0.12), 0, 1, z, 16, gem, 0.7);
    if (k === 'freckle') sew(p, r, dye(FRECKLE, 0.10), 0, 1, z, 10, dot, 0.75); }
  return done();
}
