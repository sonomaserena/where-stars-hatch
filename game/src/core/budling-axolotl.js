// The Axolotl Budling (CH-32, 2.12): the look Serena accepted in the studio, built in experiments/axolotl-budling and drawn here by src/render/felt.js
// with the cloth in src/render/budling-axolotl.js. He's the Hatchling a year on, so his charts dress him by the family's own rules (felt.js). What's
// his own is here: his three fins, his velvet, his cords and pearls, and his two closed lily buds. How he moves is budling-axolotl-pose.js. Only the
// hosted game carries him; anywhere else, and if his file can't be fetched, the Hatchling stands in, a quarter bigger.
// The art leads; match CH-32, not this file. He sits on y = 0, faces +z, and his own left is +x.
import { readGlb, writeGlb, feltColours, rayHit } from './creatures.js';
import { read, own, fresh, needle } from './felt.js';
import { line, onHead } from './felt-bear.js';
import { v, quatAxis, quatMul, mix as blend, basisQuat, smooth, clamp } from './math.js';
export { axolotlBudlingPose } from './budling-axolotl-pose.js';

const c255 = (...a) => a.map(x => x / 255), S = Math.sin, PI = Math.PI, mid = P => v.mul(P.reduce((a, b) => v.add(a, b)), 1 / P.length);
export const CREAM = [254, 221, 190], BIB = [254, 226, 203];
// Each star colour as his lily buds wear it, softer than the swatch. The sheet's couple, until there are charts
const LEAF = { '#ad94ea': [184, 152, 196], '#98cc86': [172, 176, 124], '#ffd866': [250, 208, 116], '#ff9f86': [246, 154, 126] }, SHEET = ['#98cc86', '#ad94ea'];
// his yarn: cream cord, the moon's gold, the rose of his veins, crown petals and freckles; and how far each leans to the person it's from
const CORD = c255(255, 226, 196), GOLD = c255(250, 205, 120), VEIN = c255(250, 176, 182), PETAL = c255(255, 222, 164), FRECKLE = c255(168, 138, 200);
export const LEAN = { cord: 0.34, mark: 0.12 };
const COAT_TURN = 0.8, light = c => 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2];
const MARK = { crescent: 'crescent', spots: 'petals', freckles: 'freckles' }, BOTH = 1.15;
export const petal = z => z > 1.5 && z < 5.5;   // his fin and his frills; the rest of him is body
/** Where the pearl cream is on his front: from his throat, narrowing down between his paws. Below 0 is cream. (The shader has a twin of this.) */
export const patchAt = (z, x, y, zz) => (z === 1 && zz > 0.05 ? Math.abs(x) - (0.13 + 0.28 * clamp((y - 0.02) / 1.0, 0, 1) ** 0.8) : 1);

export function prepareAxolotl(bytes, spec, look, stage) {
  const g = readGlb(bytes), { json } = g, prim = json.meshes[0].primitives[0], A = prim.attributes, X = json.extras, F = spec.face, all = read(g, prim.indices, 1);
  const whole = { pos: read(g, A.POSITION, 3), nor: read(g, A.NORMAL, 3), col: read(g, A.COLOR_0, 4), zone: read(g, A._ZONE, 1), jnt: read(g, A.JOINTS_0, 4), wgt: read(g, A.WEIGHTS_0, 4) };
  // the fin Mars gave him. His model carries all three, so the two he isn't wearing are left behind, points and all
  const tail = X.tails[look?.tail] ? look.tail : 'sweep', off = Object.keys(X.tails).filter(k => k !== tail).map(k => X.tails[k].zone), coat = only(whole, all, z => !off.includes(z)), { pos, col, zone, idx } = coat;
  const bones = json.skins[0].joints.map(i => json.nodes[i]), index = n => bones.findIndex(b => b.name === n), up = bones.map(() => -1); bones.forEach(b => (b.children || []).forEach(k => { up[bones.indexOf(json.nodes[k])] = bones.indexOf(b); }));
  const home = i => { let p = [0, 0, 0]; for (; i >= 0; i = up[i]) p = v.add(p, bones[i].translation); return p; };
  X.tails[tail].bones.forEach((p, i) => { bones[index('tail' + (i + 1))].translation = v.sub(p, i ? X.tails[tail].bones[i - 1] : home(up[index('tail1')])); });
  const rest = bones.map((_, i) => home(i));

  // Their two colours, by the Hatchling's rule (felt.js): the first person's through his coat, the other's in his frills, his fin and his front
  const plain = feltColours(spec), C = fresh(plain, feltColours(spec, look), spec, look), lean = k => C[k].map((x, i) => (x / Math.max(plain[k][i], 0.01)) ** (1 / 2.2)), by = { base: lean('base'), belly: lean('belly'), frill: lean('frill') };
  const marks = look?.markings || [], rosy = marks.find(m => m.kind === 'blush');
  // all his shading is rose, which would show through a green or a yellow as neon. So it turns with the new colour, as the Hatchling's ruffles do:
  // the same light and dark, in the colour her felt would have. His frills and fin turn nearly all the way, and his coat only leans
  const most = [0, 1].map(p => { const m = [0, 0, 0]; let n = 0; for (let i = 0; i < zone.length; i++) if (petal(zone[i]) === !!p) { for (let j = 0; j < 3; j++) m[j] += col[i * 4 + j] / 255; n++; } return light(m) / n; });
  const turn = k => Math.min(0.75, Math.max(...lean(k).map(x => Math.abs(x - 1)))), seen = ['base', 'frill'].map(k => C[k].map(x => x ** (1 / 2.2))), turns = look?.coat ? [turn('base') * COAT_TURN, Math.min(0.92, turn('frill') * 1.25)] : [0, 0];
  if (look?.coat) for (let i = 0; i < zone.length; i++) {
    const w = petal(zone[i]) ? 1 : 0, k = w ? by.frill : by.base, shade = light([0, 1, 2].map(j => col[i * 4 + j] / 255)) / most[w], x = Math.abs(pos[i * 3]), y = pos[i * 3 + 1], keep = zone[i] === 0 && pos[i * 3 + 2] > 0.2 ? 0.6 * smooth(clamp(1.7 - Math.hypot((x - X.blush[0]) / 0.25, (y - X.blush[1]) / 0.19), 0, 1)) : 0;   // his cheeks stay his own
    for (let j = 0; j < 3; j++) { const c = Math.min(1, col[i * 4 + j] / 255 * (k[j] + (1 - k[j]) * keep)); col[i * 4 + j] = Math.round((c + (Math.min(1, seen[w][j] * shade) - c) * turns[w] * (1 - keep)) * 255); }
  }

  // any pale felt of his (the tips of his wool, his front), turned the same way. c is 0 to 255
  const turned = (c, k, much = 1) => { const S = C[k].map(x => x ** (1 / 2.2)), l = light(c) / light(S), t = look?.coat ? (k === 'base' ? turns[0] : k === 'frill' ? turns[1] : turn(k)) : 0; return c.map((x, j) => { const a = Math.min(255, x * by[k][j]), b = a + (Math.min(255, S[j] * l) - a) * t; return x + (b - x) * much; }); };
  // where things sit, each on the bone that carries it, as { name, bone, p, r } in that bone's space
  const H = spec.bones.head, pins = [], pin = (name, bone, p, n, size = 1) => { const u = v.norm(v.sub([0, 1, 0], v.mul(n, n[1]))); pins.push({ name, bone, p: v.sub(p, rest[index(bone)]), r: basisQuat(u, n), at: p, n, size }); };
  const headTris = idx.filter((_, i) => zone[idx[i - i % 3]] === 0), front = (x, y) => rayHit(pos, headTris, [x, y, 4], [0, 0, -1]), E = X.eyeAt, en = mid(X.eye.n);
  for (const s of [-1, 1]) {
    pin(s < 0 ? 'eyeL' : 'eyeR', H, [E[0] * s, E[1], E[2]], [en[0] * s, en[1], en[2]]);
    for (const [name, [x, y]] of [['blush', F.cheeks], ['mouth', F.mouth]]) { const h = front(x * s, y); pin(name, H, h.p, h.n); }
  }
  const sewn = marksOn({ X, look, coat });
  for (const m of sewn) { const h = front(m.at[0], m.at[1]) || { n: [0, 0, 1] }; pin(m.name, H, m.at, h.n, m.size); }
  if (look?.venus) look.venus.forEach((o, w) => { const p = X.venus[o.shape]?.[0]?.p || X.venus.waves[0].p, q = p[p.length >> 1], s = w ? -1 : 1; pin('venus', `frill2.${w ? 'R' : 'L'}`, [q[0] * s, q[1], q[2]], v.norm([0.35 * s, 0, 0.94])); });
  const scale = spec.height / (spec.bounds.top - spec.bounds.floor), k = spec.rides, lip = front(0, F.mouth[1] - 0.05), hold = { bone: H, p: v.mul(v.sub(v.add(lip.p, [0, -0.03, 0.15]), rest[index(H)]), 1 / k) };
  const leaves = { ...buds(g, index('chest'), rest[index('chest')], !look || look.motif?.aspect === 'opposition'), colours: [0, 1].map(i => LEAF[look?.coat?.[i]?.toLowerCase()] || LEAF[SHEET[i]]) };
  const blush = rosy && { k: rosy.both ? 1 : 0.8, c: blend(c255(245, 107, 122), own(rosy.colour), LEAN.mark) };
  const parts = () => ({ kind: 'budling-axolotl', rides: k, bones: bones.map((b, i) => ({ name: b.name, up: up[i], at: b.translation, rest: rest[i], scale: [1, 1, 1] })), coat, X, pins, look, turned, sewn, leaves, blush, tail, off, eyes: pins.filter(p => /^eye/.test(p.name)) });
  // his buds are his own felt, so none are added; what he carries rests where his pose says it does (pose.stone)
  return { glb: writeGlb(json, g.bin), pins, buds: [], hold, grip: { bone: 'root', p: [0, 0, 0] }, scale, floor: -spec.bounds.floor * scale, bones: spec.bones, tail, colours: C, stage, felt: parts };
}
// the same felt with only some of its zones
function only({ pos, nor, col, zone, jnt, wgt }, idx, keep) {
  const at = new Int32Array(zone.length).fill(-1); let n = 0; for (let i = 0; i < zone.length; i++) if (keep(zone[i])) at[i] = n++;
  const take = (a, k) => { const o = new a.constructor(n * k); for (let i = 0; i < zone.length; i++) if (at[i] >= 0) for (let j = 0; j < k; j++) o[at[i] * k + j] = a[i * k + j]; return o; };
  return { pos: take(pos, 3), nor: take(nor, 3), col: take(col, 4), zone: take(zone, 1), jnt: take(jnt, 4), wgt: take(wgt, 4), idx: idx.filter(i => at[i] >= 0).map(i => at[i]) };
}
// His Moon marks as sewn pieces. When one Moon gave petals and the other a crescent, the crescent keeps its place and the petals open above it,
// without the small one that would lie under it.
function marksOn({ X, look, coat }) {
  const list = look?.markings || [], out = [], pair = list.some(m => m.kind === 'crescent') && list.some(m => m.kind === 'spots');
  for (const m of list) {
    if (!MARK[m.kind]) continue;
    X.marks[MARK[m.kind]].forEach((q, i) => {
      if (pair && m.kind === 'spots' && i === 3) return;
      const size = m.both ? BOTH : 1, c = mid(q.p); let p = q.p.map(a => v.add(c, v.mul(v.sub(a, c), size)));
      if (pair && m.kind === 'spots') p = p.map(a => onHead(coat, [a[0], a[1] + 0.125, a[2] - 0.12]));
      out.push({ name: { crescent: 'crescent', spots: 'spot', freckles: 'freckle' }[m.kind], k: q.k, p, r: q.r * size, z: q.z, at: m.kind === 'crescent' ? [0, c[1], c[2]] : mid(p), size, colour: m.colour });
    });
  }
  return out;
}

// ---------- his loose velvet ----------
// A short soft pile, every fibre rooted on the coat and carrying that spot's bones. In random order, so drawing only the first few thins him evenly.
export const PILE = 30000;
const GROW = z => (z === 11 ? { d: 0 } : petal(z) ? { d: 0.75, len: 0.050, st: 0.02, pale: [255, 194, 188] } : { d: 1, len: 0.056, st: 0.02, pale: [255, 226, 208] });
export function velvet({ coat: { pos, nor, col, jnt, wgt, zone, idx }, X, turned, sewn }, count = PILE) {
  let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, E = X.eyeAt, B = X.blush, spots = sewn.flatMap(m => m.p.map(q => [...q, m.r + 0.018]));
  const PALE = Array.from({ length: 12 }, (_, z) => turned(GROW(z).pale || [255, 255, 255], petal(z) ? 'frill' : 'base', 0.6)), cream = turned(CREAM, 'belly');
  const F = idx.length / 3, sum = new Float32Array(F); let total = 0;
  for (let f = 0; f < F; f++) { const [a, b, c] = [0, 1, 2].map(k => idx[f * 3 + k] * 3), e = [0, 1, 2].map(k => pos[b + k] - pos[a + k]), q = [0, 1, 2].map(k => pos[c + k] - pos[a + k]); total += v.len(v.cross(e, q)) * GROW(zone[idx[f * 3]]).d; sum[f] = total; }
  const root = new Float32Array(count * 3), shape = new Float32Array(count * 4), way = new Int8Array(count * 4), lie = new Int8Array(count * 4), tone = new Uint8Array(count * 4), bone = new Uint8Array(count * 4), hold = new Uint8Array(count * 4);
  let n = 0;
  for (let tries = 0; n < count && tries < count * 3; tries++) {
    const r = rnd() * total; let lo = 0, hi = F - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (sum[m] < r) lo = m + 1; else hi = m; }
    let a = rnd(), b = rnd(); if (a + b > 1) { a = 1 - a; b = 1 - b; }
    const w = 1 - a - b, [i0, i1, i2] = [idx[lo * 3], idx[lo * 3 + 1], idx[lo * 3 + 2]], z = zone[i0], G = GROW(z), at = (q, s, j) => q[i0 * s + j] * w + q[i1 * s + j] * a + q[i2 * s + j] * b;
    const x = at(pos, 3, 0), y = at(pos, 3, 1), zz = at(pos, 3, 2), ax = Math.abs(x); let near = 1, mute = 1, pale = false;
    if (z === 0) {   // clear of his eyes, mouth and marks, cropped along the seam, quiet over the blush
      const e = zz > 0.3 ? Math.hypot((ax - E[0]) / 0.158, (y - E[1]) / 0.212) : 9, m = zz > 0.5 ? Math.hypot(x / 0.26, (y - 1.85) / 0.085) : 9; if (e < 1.02 || m < 1) continue;
      near = Math.min(1, 0.35 + 0.6 * Math.min(e - 1, m - 1)) * (ax < 0.035 && (y > 2.2 || zz < 0.2) ? 0.35 : 1);
      if (zz > 0.2) mute = Math.min(1, 0.25 + 0.75 * Math.max(0, Math.hypot((ax - B[0]) / 0.25, (y - B[1]) / 0.19) - 0.5));
      if (spots.some(s => (s[0] - x) ** 2 + (s[1] - y) ** 2 + (s[2] - zz) ** 2 < s[3] * s[3])) continue;
    } else if (!petal(z)) {
      if (y < 0.03 || (z === 1 && y > 1.20 && zz > -0.1)) continue;
      near = y < 0.15 ? 0.5 : z === 1 && ax < 0.035 && zz < 0 ? 0.35 : 1; const d = patchAt(z, x, y, zz); pale = d < 0; if (Math.abs(d) < 0.03) near *= 0.5;
    }
    root[n * 3] = x; root[n * 3 + 1] = y; root[n * 3 + 2] = zz;
    for (let j = 0; j < 3; j++) way[n * 4 + j] = at(nor, 3, j) * 127; way[n * 4 + 3] = at(col, 4, 3) / 255 * 127;
    const th = rnd() * 6.283, q = rnd() * 2 - 1, s1 = Math.sqrt(1 - q * q); lie[n * 4] = s1 * Math.cos(th) * 127; lie[n * 4 + 1] = s1 * S(th) * 127; lie[n * 4 + 2] = q * 127; lie[n * 4 + 3] = rnd() * 127;
    const stray = rnd() < G.st, luck = rnd(), s = (luck < 0.70 ? 0.20 + 0.55 * rnd() : 0) * mute, dark = luck > 0.93 ? 0.93 : 1;
    for (let j = 0; j < 3; j++) tone[n * 4 + j] = Math.min(255, ((pale ? cream[j] : at(col, 4, j)) * (1 - s) + PALE[z][j] * s) * dark); tone[n * 4 + 3] = 255;
    const big = w > a ? (w > b ? i0 : i2) : a > b ? i1 : i2; for (let j = 0; j < 4; j++) { bone[n * 4 + j] = jnt[big * 4 + j]; hold[n * 4 + j] = wgt[big * 4 + j]; }
    shape[n * 4] = (stray ? G.len * (1.1 + rnd() * 0.9) : G.len * (0.5 + rnd())) * near; shape[n * 4 + 1] = stray ? 0.10 + rnd() * 0.26 : 0.02 + rnd() * 0.10; shape[n * 4 + 2] = (rnd() - 0.5) * (stray ? 5 : 4.6); shape[n * 4 + 3] = rnd() * 6.283; n++;
  }
  return { count: n, root, shape, way, lie, tone, bone, hold };
}

// ---------- cords, veins, seams, pearls and marks ----------
// A studio cord has a ring for every point it was drawn through. Here each has only as many as it takes to stay within FINE of that line (in his
// units: half a millimetre in the garden), and no fewer than its bends need.
export const FINE = 0.002;
export function rings(L, most, fine = FINE, least = 6) {
  if (!fine) return most;
  const dense = L.points(most); let n = Math.min(least, most);
  for (; n < most; n = Math.min(most, Math.ceil(n * 1.25))) {
    const P = L.points(n); let worst = 0;
    for (let i = 0; i <= most && worst <= fine; i++) { const k = Math.min(n - 1, Math.floor(i / most * n)), d = v.sub(P[k + 1], P[k]), q = v.sub(dense[i], P[k]), f = clamp(v.dot(q, d) / Math.max(1e-9, v.dot(d, d)), 0, 1); worst = Math.max(worst, v.len(v.sub(q, v.mul(d, f)))); }
    if (worst <= fine) return n;
  }
  return most;
}
export function cords({ coat, X, look, sewn, off }, fine = FINE) {
  const { tube, nearest, done } = needle(coat), { nor } = coat;
  let seed = 9; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const round = s => Math.sqrt(Math.max(0.02, 1 - (2 * s - 1) ** 2)), swell = s => Math.max(0.05, Math.max(0, S(PI * s ** 0.85)) ** 0.8), drop = s => Math.max(0.05, Math.max(0, S(PI * s ** 1.7)) ** 0.75), moon = s => Math.max(0.05, Math.max(0, S(PI * s)) ** 0.85);
  // one piece: its points, how thick, its colour, how tightly it's twisted, how dark the twist's grooves are, which felt it's on, its rings, its shape along itself, how flat it lies, how much it shines
  const sew = (p, r, rgb, twist, dark, z, most, shape, flat = 0, shine = 0) => { const L = line(p); tube(L.points(shape ? Math.min(most, Math.max(rings(L, most, fine), shape === true ? 0 : 8)) : rings(L, most, fine)), shape ? s => r * shape(s) : r, rgb, twist, dark, z, shine || (twist ? 0 : 0.35), flat, shine ? 10 : 6); };
  const list = [...X.threads.map(t => [t])]; (look?.venus || [{ shape: 'waves' }, { shape: 'scallops' }]).forEach((V, w) => { const rgb = V.colour ? blend(CORD, own(V.colour), LEAN.cord) : CORD; for (const t of X.venus[V.shape] || X.venus.waves) list.push([w ? { ...t, p: t.p.map(([x, y, z]) => [-x, y, z]) } : t, rgb]); });
  for (const m of sewn) list.push([m, m.colour && own(m.colour)]);
  for (const [{ k, p, r, z }, rgb] of list) {
    if (off.includes(z)) continue;
    const his = (c, much = LEAN.mark) => (rgb ? blend(c, rgb, much) : c);
    if (k === 'toe') sew(p, 0.0085, c255(214, 118, 112), 2, 0.88, z, 12);
    if (k === 'bib') sew(p, 0.0075, c255(240, 190, 160), 6, 0.90, z, 40);
    if (k === 'cuff') sew(p, 0.0165, CORD, 11, 0.90, z, 60);
    if (k === 'edge') sew(p, 0.036, CORD, p.length * 0.24, 0.86, z, p.length);
    if (k === 'wave') sew(p, r, rgb, p.length * 0.20, 0.88, z, Math.min(150, p.length));
    if (k === 'vein') sew(p, 0.0135, VEIN, 0, 0.96, z, 20, s => 1 - 0.55 * s);
    if (k === 'veinlet') sew(p, 0.0095, VEIN, 0, 0.96, z, 10, s => 1 - 0.6 * s);
    if (k === 'stem') sew(p, r, rgb, 0, 0.96, z, 14);
    if (k === 'leaf') sew(p, r, rgb, 0, 0.98, z, 18, swell, 0.40);
    if (k === 'drop') sew(p, r, rgb, 0, 0.98, z, 18, drop, 0.35);
    if (k === 'moon') sew(p, r, his(GOLD), 0, 1, z, 44, moon, 0.45, 1);
    if (k === 'petal') sew(p, r, his(PETAL), 0, 1, z, 18, round, 0.45, 0.5);
    if (k === 'freckle') sew(p, r, his(FRECKLE), 0, 1, z, 10, round, 0.55, 0.3);
    if (k === 'pearl') sew(p, r, c255(255, 240, 234), 0, 1, z, 8, round, 0.30, 0.7);
    if (k === 'seam') {   // and a cream running stitch over it, each one arched a little off the felt
      const L = line(p); sew(p, 0.0048, c255(226, 146, 140), 10, 0.92, z, 110);
      for (let s = 0.020; s + 0.105 < L.length; s += 0.128) { const l = 0.094 * (0.92 + rnd() * 0.16), i = nearest(L.at((s + l / 2) / L.length), z), up = [nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]];
        tube(line(Array.from({ length: 7 }, (_, j) => v.add(L.at((s + l * j / 6) / L.length), v.mul(up, S(j / 6 * PI) * 0.012 + 0.002)))).points(8), 0.021, c255(255, 226, 200), 1.5, 0.93, z); }
    }
  }
  return done();
}

// ---------- his two lily buds ----------
// One closed felt bud each, sewn to his back just behind the neck and hung there on a hinge of its own. They turn with his chest and sit on the patch
// of felt they're sewn to (seat), so they stay on when he curls up. A gold crescent faces in from each when the two people's charts stand opposite.
// Returns one mesh with both in it: side 0 is his own left, 1 his right, and 2 more means gold.
function buds(g, chest, at, facing) {
  const { json } = g, B = json.extras.buds, prim = json.meshes[1].primitives[0], leaf = { pos: read(g, prim.attributes.POSITION, 3), nor: read(g, prim.attributes.NORMAL, 3), idx: read(g, prim.indices, 1) };
  const pos = [], nor = [], side = [], idx = [], put = (p, n, t, kind) => { const b = pos.length / 3; for (const x of p) pos.push(x); for (const x of n) nor.push(x); for (let i = 0; i < p.length / 3; i++) side.push(kind); for (const i of t) idx.push(b + i); };
  for (const s of [0, 1]) put(leaf.pos, leaf.nor, leaf.idx, s);
  if (facing) for (const s of [0, 1]) for (const l of B.crescent[s]) {
    const L = line(l), N = 20, Q = 9, P = L.points(N), p = [], n = [], t = []; let u = null;
    for (let i = 0; i <= N; i++) { const T = v.norm(v.sub(P[Math.min(N, i + 1)], P[Math.max(0, i - 1)])); u = u || v.cross(T, Math.abs(T[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]); u = v.norm(v.sub(u, v.mul(T, v.dot(u, T))));
      const w = v.cross(T, u), e = 0.046 * Math.max(0.05, Math.max(0, S(PI * i / N)) ** 0.85), out = v.norm([P[i][0], (P[i][1] - B.H * 0.4) * 0.8, P[i][2]]);
      for (let j = 0; j <= Q; j++) { const a = j / Q * 2 * PI, d = v.add(v.mul(u, Math.cos(a)), v.mul(w, S(a))); p.push(...v.add(P[i], v.mul(v.sub(d, v.mul(out, v.dot(d, out) * 0.45)), e))); n.push(...d); if (i < N && j < Q) { const k = i * (Q + 1) + j; t.push(k, k + 1, k + Q + 1, k + 1, k + Q + 2, k + Q + 1); } } }
    put(p, n, t, s + 2);
  }
  const hinge = ['L', 'R'].map((s, i) => { const n = json.nodes.find(x => x.name === 'bud.' + s); return { at: n.translation, rest: v.add(n.translation, at), q: n.rotation, side: i ? -1 : 1, seat: B.seat[i] }; });
  return { pos: new Float32Array(pos), nor: new Float32Array(nor), side: new Float32Array(side), idx, hinge, chest, H: B.H };
}
/** How a bud stands when it has lifted by `a`: tipped back and up off his shoulders, its petals a very little looser. It never opens. [turn, how far up, how much fuller] */
export const hung = ({ q, side }, a) => [quatMul(quatMul(quatAxis([1, 0, 0], -a * 0.62), quatAxis([0, 0, 1], side * a * 0.10)), q), Math.max(0, a) * 0.05, [1 + a * 0.05, 1 + a * 0.07, 1 + a * 0.05]];
