// The Fox Budling (CH-34, 2.12): the look Serena accepted in the studio, built in experiments/fox-budling and drawn here by src/render/felt.js with the
// cloth in src/render/budling-fox.js. He's the Hatchling a year on, so his charts dress him by the family's own rules (felt-fox.js). What's his own is
// here: ears that are one felt, cut to show a cream lining, with a rope of ember wool round each; a layered ruff; longer curls; and two folded feather
// buds. How he moves is budling-fox-pose.js. Only the hosted game carries him; anywhere else, and if his file can't be fetched, the Hatchling stands in,
// a quarter bigger. The art leads; match CH-34, not this file. He sits on y = 0, faces +z, and his own left is +x.
import { readGlb, writeGlb, feltColours, rayHit } from './creatures.js';
import { read, own, needle } from './felt.js';
import { line, onHead } from './felt-bear.js';
import { DYE, STRANDS, SOAK, SILK_DEPTH } from './felt-fox.js';
import { rings, FINE } from './budling-axolotl.js';
import { v, quatAxis, quatMul, mix as blend, basisQuat } from './math.js';
export { foxBudlingPose } from './budling-fox-pose.js';

const c255 = (...a) => a.map(x => x / 255), S = Math.sin, PI = Math.PI, mid = P => v.mul(P.reduce((a, b) => v.add(a, b)), 1 / P.length);
export const CREAM = [254, 212, 166], TIP = [255, 224, 192], COCOA = [112, 62, 38];   // the second felt, wherever the model says cut < 0: his mask and ear linings, the end of his brush, his socks
// Each star colour as his feather buds wear it, dyed to sit with apricot. The sheet's couple, until there are charts
const LEAF = { '#ad94ea': [203, 172, 216], '#98cc86': [190, 202, 140], '#ffd866': [255, 205, 112], '#ff9f86': [250, 166, 134] }, SHEET = ['#ff9f86', '#ffd866'];
const SILK = c255(226, 112, 30), WAVE = c255(226, 142, 44), GOLD = c255(243, 186, 104), PETAL = c255(255, 222, 164), FRECKLE = c255(92, 46, 20);
const MARK = { crescent: 'crescent', spots: 'petals', freckles: 'freckles' }, BOTH = 1.18;   // a mark both people's Moons gave him is a little bigger
const lining = (z, cut) => z === 3 && cut < 0;

export function prepareGrownFox(bytes, spec, look, stage) {
  const g = readGlb(bytes), { json } = g, prim = json.meshes[0].primitives[0], A = prim.attributes, X = json.extras, F = spec.face;
  const coat = { pos: read(g, A.POSITION, 3), nor: read(g, A.NORMAL, 3), col: read(g, A.COLOR_0, 4), zone: read(g, A._ZONE, 1), cut: read(g, A._CUT, 1), idx: read(g, prim.indices, 1), jnt: read(g, A.JOINTS_0, 4), wgt: read(g, A.WEIGHTS_0, 4) }, { pos, col, zone, idx } = coat;
  const bones = json.skins[0].joints.map(i => json.nodes[i]), index = n => bones.findIndex(b => b.name === n), up = bones.map(() => -1); bones.forEach((b, i) => (b.children || []).forEach(k => { const j = bones.indexOf(json.nodes[k]); if (j >= 0) up[j] = i; }));
  const home = i => { let p = [0, 0, 0]; for (; i >= 0; i = up[i]) p = v.add(p, bones[i].translation); return p; }, rest = bones.map((_, i) => home(i));
  // Their two colours, by the Hatchling's rule (D-097): one person's dyes his whole coat and runs through it in curls of its own; the other's fills his
  // ruff and warms his ear linings. His mask, his socks, his nose, his pads and the end of his brush are always his own.
  const plain = feltColours(spec), C = feltColours(spec, look), lean = k => C[k].map((x, i) => (x / Math.max(plain[k][i], 0.01)) ** (1 / 2.2)), by = { base: DYE[look?.coat?.[0]?.toLowerCase()] || [1, 1, 1], inner: lean('inner'), belly: lean('belly') };
  if (look?.coat) for (let i = 0; i < zone.length; i++) if (zone[i] !== 5 && zone[i] !== 11) { const k = zone[i] === 8 ? by.belly : by.base; for (let j = 0; j < 3; j++) col[i * 4 + j] = Math.round(Math.min(1, col[i * 4 + j] / 255 * k[j]) * 255); }
  const rosy = (look?.markings || []).find(m => m.kind === 'blush');

  // where things sit, each on the bone that carries it, as { name, bone, p, r } in that bone's space
  const H = spec.bones.head, pins = [], pin = (name, bone, p, n, size = 1) => { const u = v.norm(v.sub([0, 1, 0], v.mul(n, n[1]))); pins.push({ name, bone, p: v.sub(p, rest[index(bone)]), r: basisQuat(u, n), at: p, n, size }); };
  const headTris = idx.filter((_, i) => zone[idx[i - i % 3]] === 0), front = (x, y) => rayHit(pos, headTris, [x, y, 4], [0, 0, -1]), E = X.eyeAt, en = mid(X.eye.n);
  for (const s of [-1, 1]) {
    pin(s < 0 ? 'eyeL' : 'eyeR', H, [E[0] * s, E[1], E[2]], [en[0] * s, en[1], en[2]]);
    for (const [name, [x, y]] of [['blush', F.cheeks], ['mouth', F.mouth]]) { const h = front(x * s, y); pin(name, H, h.p, h.n); }
  }
  pin('nose', H, X.nose, [0, 0, 1]);
  const sewn = marksOn({ X, look, coat });
  for (const m of sewn) { const h = front(m.at[0], m.at[1]) || { n: [0, 0, 1] }; pin(m.name, H, m.at, h.n, m.size); }
  if (look?.venus) look.venus.forEach((o, w) => { const p = (X.venus[o.shape] || X.venus.waves)[0].p, q = p[p.length >> 1], s = w ? -1 : 1; pin('venus', `ear2.${w ? 'R' : 'L'}`, [q[0] * s, q[1], q[2]], v.norm([0.25 * s, 0, 0.97])); });
  const scale = spec.height / (spec.bounds.top - spec.bounds.floor), k = spec.rides, lip = front(0, F.mouth[1] - 0.06), hold = { bone: H, p: v.mul(v.sub(v.add(lip.p, [0, -0.03, 0.15]), rest[index(H)]), 1 / k) };
  const leaves = { ...feathers(g, index('chest'), rest[index('chest')]), colours: [0, 1].map(i => LEAF[look?.coat?.[i]?.toLowerCase()] || LEAF[SHEET[i]]) };
  const parts = () => ({ kind: 'budling-fox', rides: k, bones: bones.map((b, i) => ({ name: b.name, up: up[i], at: b.translation, rest: rest[i], scale: [1, 1, 1] })), coat, X, pins, look, lean: by, sewn, leaves,
    rosy: rosy ? { by: rosy.both ? 0.62 : 0.42, colour: blend(c255(246, 104, 74), own(rosy.colour), 0.12) } : null, eyes: pins.filter(p => /^eye/.test(p.name)) });
  // his buds are his own felt, so none are added; what he carries rests where his pose says it does (pose.stone)
  return { glb: writeGlb(json, g.bin), pins, buds: [], hold, grip: { bone: 'root', p: [0, 0, 0] }, scale, floor: -spec.bounds.floor * scale, bones: spec.bones, tail: look?.tail || 'curl', colours: C, stage, felt: parts };
}
// His Moon marks as sewn pieces. When one Moon gave petals and the other a crescent, the crescent keeps its place and the petals open above it, a little
// smaller, without the one that would lie under it.
function marksOn({ X, look, coat }) {
  const list = look ? look.markings || [] : [{ kind: 'crescent', colour: null }], out = [], pair = list.some(m => m.kind === 'crescent') && list.some(m => m.kind === 'spots');
  for (const m of list) {
    if (!MARK[m.kind]) continue;
    X.marks[MARK[m.kind]].forEach((q, i) => {
      if (pair && m.kind === 'spots' && i === 3) return;
      const size = (m.both ? BOTH : 1) * (pair && m.kind === 'spots' ? 0.80 : 1), c = mid(q.p); let p = q.p.map(a => v.add(c, v.mul(v.sub(a, c), size)));
      if (pair && m.kind === 'spots') p = p.map(a => onHead(coat, [a[0] * 1.15, a[1] + 0.13, a[2] - 0.22]));
      out.push({ name: { crescent: 'crescent', spots: 'spot', freckles: 'freckle' }[m.kind], k: q.k, p, r: q.r * size, z: q.z, at: m.kind === 'crescent' ? [0, c[1], c[2]] : mid(p), size, colour: m.colour });
    });
  }
  return out;
}

// ---------- his loose wool: soft curls ----------
// The Hatchling's own, a little longer and more of them for a bigger fox. Each is rooted on the coat and carries that spot's bones. In random order, so
// drawing only the first few thins him evenly. By zone: 0 head, 1 body, 2 brush, 3 ears, 5 nose, 8 ruff, 9 front legs, 10 hind legs, 11 pads.
const GROW = { 0: { d: 1, len: 0.135, st: 0.003 }, 1: { d: 1, len: 0.135, st: 0.004 }, 2: { d: 1, len: 0.150, st: 0.008 }, 3: { d: 0.95, len: 0.080, st: 0 }, 5: { d: 0 }, 8: { d: 0.55, len: 0.060, st: 0 }, 9: { d: 1.25, len: 0.110, st: 0.004 }, 10: { d: 1.1, len: 0.130, st: 0.004 }, 11: { d: 0 } };
const second = z => (z > 8 ? COCOA : z === 2 ? TIP : CREAM);
export const CURLS = 34000;
export function curls({ coat: { pos, nor, col, jnt, wgt, zone, cut, idx }, X, lean, look, sewn }, count = CURLS) {
  let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, [ex, ey] = X.eyeAt, [bx, by] = X.blush;
  const spots = sewn.flatMap(m => m.p.map(q => [...q, m.r + (m.k === 'freckle' ? 0.022 : 0.050)])), tint = (rgb, k, much = 1) => rgb.map((c, j) => c * (1 + (k[j] - 1) * much));   // loose wool keeps clear of his Moon marks
  const BRIGHT = tint([255, 178, 94], lean.base), RUFF = tint([255, 238, 210], lean.belly, 0.85), EAR = [CREAM, [255, 240, 214]].map(c => tint(c, lean.inner));
  const mine = look?.coat && own(look.coat[0]).map(x => x * 255); let deal = 11; const draw = () => (deal = (deal * 16807) % 2147483647) / 2147483647;   // (dealt separately, so no curl moves)
  const F = idx.length / 3, sum = new Float32Array(F); let total = 0;
  for (let f = 0; f < F; f++) { const [a, b, c] = [0, 1, 2].map(k => idx[f * 3 + k] * 3), e = [0, 1, 2].map(k => pos[b + k] - pos[a + k]), q = [0, 1, 2].map(k => pos[c + k] - pos[a + k]); total += v.len(v.cross(e, q)) * GROW[zone[idx[f * 3]]].d; sum[f] = total; }
  const root = new Float32Array(count * 3), shape = new Float32Array(count * 4), way = new Int8Array(count * 4), lie = new Int8Array(count * 4), tone = new Uint8Array(count * 4), bone = new Uint8Array(count * 4), hold = new Uint8Array(count * 4);
  let n = 0;
  for (let tries = 0; n < count && tries < count * 3; tries++) {
    const r = rnd() * total; let lo = 0, hi = F - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (sum[m] < r) lo = m + 1; else hi = m; }
    let a = rnd(), b = rnd(); if (a + b > 1) { a = 1 - a; b = 1 - b; }
    const w = 1 - a - b, [i0, i1, i2] = [idx[lo * 3], idx[lo * 3 + 1], idx[lo * 3 + 2]], z = zone[i0], G = GROW[z], at = (q, s, j) => q[i0 * s + j] * w + q[i1 * s + j] * a + q[i2 * s + j] * b;
    const x = at(pos, 3, 0), y = at(pos, 3, 1), zz = at(pos, 3, 2), ax = Math.abs(x), ct = at(cut, 1, 0) + (rnd() - 0.5) * 0.03, two = ct < 0, sock = two && z > 8, cream = z === 8 || (two && !sock), ear = lining(z, ct); let near = 1, mute = 1;
    if (z === 0) {   // clear of his eyes, brows, mouth and marks, cropped along the seam, quiet over the blush
      const e = zz > 0.2 ? Math.hypot((ax - ex) / 0.128, (y - ey) / 0.185) : 9, mz = zz > 0.45 ? Math.hypot(ax / 0.225, (y - 1.825) / 0.105) : 9, br = zz > 0.7 ? Math.hypot(ax / 0.15, (y - 1.975) / 0.095) : 9;
      if (e < 1 || mz < 1 || br < 1) continue;
      near = Math.min(1, 0.36 + 0.62 * Math.min(e - 1, (br - 1) * 0.8, (mz - 1) * 0.9)) * (ax < 0.035 && (y > 2.1 || zz < 0) ? 0.4 : 1) * (ax > 0.90 && y > 1.5 && y < 2.0 ? 0.62 : 1);
      if (zz > 0.1) mute = Math.min(1, 0.25 + 0.75 * Math.max(0, Math.hypot((ax - bx) / 0.215, (y - by) / 0.165) - 0.5));
      if (zz > 0.3 && spots.some(s => (s[0] - x) ** 2 + (s[1] - y) ** 2 < s[3] * s[3])) continue;
    } else if (z === 1 || z > 8) { if (y < 0.03 || (z === 1 && y > 1.28)) continue; near = sock ? 0.55 : y < 0.2 ? 0.65 : 1; }
    root.set([x, y, zz], n * 3); for (let j = 0; j < 3; j++) way[n * 4 + j] = at(nor, 3, j) * 127; const open = at(col, 4, 3) / 255; way[n * 4 + 3] = (z === 0 && two ? 0.45 * open + 0.55 : open) * 127;
    const turn = rnd() * 6.283, q = rnd() * 2 - 1, s1 = Math.sqrt(1 - q * q); lie.set([s1 * Math.cos(turn) * 127, s1 * S(turn) * 127, q * 127, rnd() * 127], n * 4);
    const stray = rnd() < G.st, luck = rnd(), pale = (luck < 0.62 ? 0.30 + 0.60 * rnd() : 0) * mute, dark = luck > 0.80 ? (cream ? [0.955, 0.880, 0.780] : [0.900, 0.730, 0.510]) : [1, 1, 1], tip = z === 8 ? RUFF : ear ? EAR[1] : sock ? [186, 112, 66] : cream ? [255, 240, 214] : BRIGHT;
    for (let j = 0; j < 3; j++) { const base = z === 8 || !two ? at(col, 4, j) : ear ? EAR[0][j] : second(z)[j]; tone[n * 4 + j] = Math.min(255, (base * (1 - pale) + tip[j] * pale) * dark[j]); } tone[n * 4 + 3] = 255;
    if (mine && !cream && !sock && draw() < STRANDS) { const l = 0.92 + 0.24 * draw(); for (let j = 0; j < 3; j++) tone[n * 4 + j] = Math.min(255, (mine[j] * (1 - SOAK) + tone[n * 4 + j] * SOAK) * l); }
    const big = w > a ? (w > b ? i0 : i2) : a > b ? i1 : i2; for (let j = 0; j < 4; j++) { bone[n * 4 + j] = jnt[big * 4 + j]; hold[n * 4 + j] = wgt[big * 4 + j]; }
    shape.set([(stray ? G.len * (1 + rnd() * 0.7) : G.len * (0.70 + rnd())) * near, stray ? 0.08 + rnd() * 0.16 : 0.01 + rnd() * 0.05, (rnd() < 0.5 ? -1 : 1) * (stray ? 1 + rnd() * 2 : 2.2 + rnd() * 2.6), rnd() * 6.283], n * 4); n++;
  }
  return { count: n, root, shape, way, lie, tone, bone, hold };
}

// ---------- the rope round his ears, his seams, ear stitches and marks ----------
// A studio cord has a ring for every point it was drawn through. Here each has only as many as it takes to stay within FINE of that line (budling-axolotl.js).
export function cords({ coat, X, look, sewn, lean }, fine = FINE) {
  const { tube, nearest, done } = needle(coat), { nor } = coat, full = (x, k) => Math.max(0.05, Math.max(0, x) ** k); let seed = 9; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const round = s => Math.sqrt(Math.max(0.02, 1 - (2 * s - 1) ** 2)), petal = s => full(S(PI * s ** 0.82), 0.80), leaf = s => full(S(PI * s ** 0.9), 0.7), moon = s => full(S(PI * s), 0.85), wave = s => 0.30 + 0.70 * Math.max(0, S(PI * s)) ** 0.6, drop = s => (s < 0.72 ? 0.10 + 0.90 * (s / 0.72) ** 1.7 : full(1 - ((s - 0.72) / 0.28) ** 2, 0.5)), rope = s => Math.min(1, Math.min(s, 1 - s) * 14 + 0.25) * (0.84 + 0.20 * Math.abs(S(s * PI * 17)));
  // one piece: its points, how thick, its colour, how tightly it's twisted, how dark the twist's grooves are, which felt it's on, its rings, its shape along itself, how flat it lies, how much it shines
  const sew = (p, r, rgb, twist, dark, z, most, shape, flat = 0, shine = 0, least = 8) => { const L = line(p); tube(L.points(shape ? Math.min(most, Math.max(rings(L, most, fine), least)) : rings(L, most, fine)), shape ? s => r * shape(s) : r, rgb, twist, dark, z, shine || (twist ? 0 : 0.35), flat, shine ? 10 : 6); };
  // the seam goes under a mark on his forehead and comes out the other side
  const tops = sewn.filter(m => m.k === 'moon' || (m.k === 'petal' && Math.abs(m.at[0]) < 0.05)).map(m => { const y = m.p.map(q => q[1]); return [Math.min(...y) - m.r * 0.8, Math.max(...y) + m.r * 0.8]; }), under = q => q[2] > 0 && tops.some(([a, b]) => q[1] > a && q[1] < b);
  for (const { k, p, z, rim, soft } of X.threads) {
    if (k === 'toe') sew(p, 0.0095, c255(58, 30, 18), 2, 0.88, z, 12);
    if (k === 'rope') sew(p, 0.070, c255(226, 106, 38).map((x, j) => Math.min(1, x * lean.base[j])), 13, 0.84, z, 170, rope, 0.20, 0, fine ? 104 : 170);
    if (k !== 'seam') continue;
    const L = line(p), on = rim ? 3 : z, big = soft ? 0.75 : 1, hidden = q => on === 0 && under(q), runs = [[]];
    for (const q of L.points(110)) { if (!hidden(q)) runs.at(-1).push(q); else if (runs.at(-1).length) runs.push([]); }
    for (const r of runs) if (r.length > 2) sew(r, 0.0042, soft ? c255(226, 172, 112) : c255(206, 104, 34), 10 * r.length / 110, 0.92, on, r.length);
    for (let s = 0.020; s + 0.080 < L.length; s += 0.104) {   // a cream running stitch, each one arched a little off the felt
      const l = 0.068 * (0.90 + rnd() * 0.2) * big, m = L.at((s + l / 2) / L.length); if (hidden(m) || hidden(L.at(s / L.length)) || hidden(L.at((s + l) / L.length))) continue;
      const i = nearest(m, on), out = [nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]];
      tube(line(Array.from({ length: 7 }, (_, j) => v.add(L.at((s + l * j / 6) / L.length), v.mul(out, S(j / 6 * PI) * 0.009 + 0.001)))).points(8), 0.0108 * big, soft ? c255(238, 190, 128) : c255(255, 226, 170), 1.5, 0.93, on);
    }
  }
  // each person's Venus, in the ear on their side: the first person on his own left
  (look?.venus || [{ shape: 'teardrop' }, { shape: 'waves' }]).forEach((V, w) => { const rgb = V.colour && own(V.colour).map(x => x * SILK_DEPTH);
    for (const { k, p: q, r, z } of X.venus[V.shape] || X.venus.waves) { const p = w ? q.map(([x, y, zz]) => [-x, y, zz]) : q;
      if (k === 'stem') sew(p, r, rgb || SILK, 0, 0.96, z, 24, () => 1, 0, 0.35);
      if (k === 'leaf') sew(p, r, rgb || SILK, 0, 0.98, z, 16, leaf, 0.3, 0.4);
      if (k === 'drop') sew(p, r, rgb || SILK, 0, 0.98, z, 20, drop, 0.35, 0.4, 14);
      if (k === 'wave') sew(p, r * 1.15, rgb || WAVE, 0, 0.96, z, 44, wave, 0.2, 0.4); } });
  for (const { k, p, r, z, colour } of sewn) { const dye = (a, m) => (colour ? blend(a, own(colour), m) : a);
    if (k === 'moon') sew(p, r, dye(GOLD, 0.12), 0, 1, z, 44, moon, 0.45, 1, 20);
    if (k === 'petal') sew(p, r, dye(PETAL, 0.12), 0, 1, z, 18, petal, 0.45, 0.5, 12);
    if (k === 'freckle') sew(p, r, dye(FRECKLE, 0.10), 0, 1, z, 10, round, 0.8); }
  return done();
}

// ---------- his two feather buds ----------
// Each is one closed bud of wrapped feathers, sewn to his back just behind the neck and hung there on a hinge of its own. They turn with his chest and sit
// on the patch of felt they're sewn to (seat), so they stay on when he bows. Returns one mesh with both in it: side 0 is his own left, 1 his right.
export function feathers(g, chest, at) {
  const { json } = g, B = json.extras.buds, a = json.meshes[1].primitives[0], P = read(g, a.attributes.POSITION, 3), N = read(g, a.attributes.NORMAL, 3), T = read(g, a.attributes.TEXCOORD_0, 2), I = read(g, a.indices, 1), n = P.length / 3, twice = q => { const o = new Float32Array(q.length * 2); o.set(q); o.set(q, q.length); return o; };
  const side = new Float32Array(n * 2).fill(1, n), idx = [...I, ...[...I].map(i => i + n)], hinge = ['L', 'R'].map((s, i) => { const b = json.nodes.find(x => x.name === 'bud.' + s); return { at: b.translation, rest: v.add(b.translation, at), q: b.rotation, side: i ? -1 : 1, seat: B.seat }; });
  return { pos: twice(P), nor: twice(N), uv: twice(T), side, idx, hinge, chest, H: B.H };
}
/** How a bud stands when it has lifted by `a` and is laid back by `back`: tipped up off his shoulder, its feathers a very little looser. It never opens. [turn, how far it has moved, how much fuller] */
export const hung = ({ q, side }, a, back = 0) => [quatMul(quatMul(quatMul(quatAxis([0, 1, 0], side * back * 0.45), quatAxis([0, 0, 1], side * a * 0.36)), quatAxis([1, 0, 0], -a * 0.16)), q), [0, Math.max(0, a) * 0.04 - back * 0.07, -back * 0.20], [1 + a * 0.05, 1 + a * 0.07, 1 + a * 0.05]];
