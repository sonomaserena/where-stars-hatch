// The felt fox (CH-04): the look Serena accepted, built outside the game in experiments/felt-fox and drawn here by
// src/render/felt.js with the shaders in src/render/felt-fox.js. No engine in this half: his colours, the marks, ear
// patterns and tail his two charts give him, his stitches and loose curls, his faces, and how he moves.
// The art leads; match CH-04, not this file. He sits on y = 0, faces +z, and his own left is +x.
import { readGlb, writeGlb, feltColours, rayHit } from './creatures.js';
import { read, own, needle } from './felt.js';
import { line, onHead } from './felt-bear.js';
import { v, mix as blend, basisQuat, quatAxis, quatMul, smooth, clamp } from './math.js';

const c255 = (...a) => a.map(x => x / 255), SILK = c255(226, 112, 30), GOLD = c255(243, 186, 104), PETAL = c255(255, 222, 164), FRECKLE = c255(92, 46, 20);
export const CREAM = [254, 209, 160], TIP = [255, 222, 188], COCOA = [156, 83, 43];   // the second felt, wherever the model says cut < 0: his mask, the end of his tail, his socks
// How each star colour dyes his coat (red, green, blue). Sage and lavender are measured from CH-04's colour pairs, a little deeper to
// allow for the garden's warm light; peach and butter are matched to them by eye. Plain mixing turned a lavender fox bubblegum pink.
export const DYE = { '#ff9f86': [1.02, 1.06, 1.26], '#98cc86': [0.92, 1.20, 1.60], '#ffd866': [1.04, 1.29, 1.10], '#ad94ea': [0.98, 1.18, 1.86] };
export const STRANDS = 0.5, SOAK = 0.25;   // and how many of his orange curls are that person's own colour, felted in, and how much orange those soak up
export const SILK_DEPTH = 0.8;             // an ear pattern is stitched in the colour of the person whose Venus shaped it, this much deeper
const BOTH = 1.18;   // a mark both people's Moons gave him is a little bigger
export const SAMPLE = [{ shape: 'teardrop' }, { shape: 'waves' }];   // the sheet's couple, worn until there are charts
const MARK = { crescent: 'crescent', spots: 'petals', freckles: 'freckles' };   // the game's names for his marks, and the model's
const mid = a => a[Math.floor(a.length / 2)];

export function prepareFox(bytes, spec, look, stage) {
  const g = readGlb(bytes), { json } = g, at = json.meshes[0].primitives[0].attributes, X = json.extras, F = spec.face;
  const pos = read(g, at.POSITION, 3), col = read(g, at.COLOR_0, 4), zone = read(g, at._ZONE, 1), cut = read(g, at._CUT, 1), nor = read(g, at.NORMAL, 3), idx = read(g, json.meshes[0].primitives[0].indices, 1), jnt = read(g, at.JOINTS_0, 4), wgt = read(g, at.WEIGHTS_0, 4);
  const bones = json.skins[0].joints.map(i => json.nodes[i]), index = n => bones.findIndex(b => b.name === n);
  // One person's colour dyes his whole coat, which stays a fox's, and runs through it in curls of its own (D-097); the other's fills his bib and warms his ear linings.
  // His mask, his socks, his nose and the end of his tail are always his own.
  const plain = feltColours(spec), C = feltColours(spec, look), lean = k => C[k].map((x, i) => (x / Math.max(plain[k][i], 0.01)) ** (1 / 2.2));
  const by = { base: DYE[look?.coat?.[0]?.toLowerCase()] || [1, 1, 1], inner: lean('inner'), belly: lean('belly') };
  if (look?.coat) for (let i = 0; i < zone.length; i++) {
    const z = zone[i]; if (z === 5) continue;
    const k = z === 4 ? by.inner : z === 8 ? by.belly : by.base;
    for (let j = 0; j < 3; j++) col[i * 4 + j] = Math.round(Math.min(1, col[i * 4 + j] / 255 * k[j]) * 255);
  }
  const rosy = (look?.markings || []).find(m => m.kind === 'blush');   // rosier cheeks: they lie on his cream mask, so the cloth paints them
  g.bin.set(col, json.bufferViews[json.accessors[at.COLOR_0].bufferView].byteOffset);
  const up = bones.map(() => -1); bones.forEach((b, i) => (b.children || []).forEach(k => { up[k] = i; }));
  const home = n => { let i = index(n), p = [0, 0, 0]; while (i >= 0) { p = v.add(p, bones[i].translation); i = up[i]; } return p; };

  // where things sit, each on the bone that carries it, as { name, bone, p, r } in that bone's space
  const rest = bones.map(b => home(b.name)), H = spec.bones.head;
  const pins = [], pin = (name, bone, p, n, size = 1) => { const u = v.norm(v.sub([0, 1, 0], v.mul(n, n[1]))); pins.push({ name, bone, p: v.sub(p, home(bone)), r: basisQuat(u, n), at: p, n, size }); };
  const headTris = idx.filter((_, i) => zone[idx[i - i % 3]] === 0), front = (x, y) => rayHit(pos, headTris, [x, y, 4], [0, 0, -1]);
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
  const parts = () => ({ kind: 'fox', rides: k, bones: bones.map((b, i) => ({ name: b.name, up: up[i], at: b.translation, rest: rest[i], scale: b.scale || [1, 1, 1] })), coat: { pos, col, zone, cut, idx, jnt, wgt, nor }, X, pins, look, lean: by, sewn,
    rosy: rosy ? { by: rosy.both ? 0.62 : 0.42, colour: blend(c255(246, 104, 74), own(rosy.colour), 0.12) } : null, eyes: pins.filter(p => /^eye/.test(p.name)) });
  return { glb: writeGlb(json, g.bin), pins, buds, hold, scale, floor: -spec.bounds.floor * scale, bones: spec.bones, tail: look?.tail || 'curl', colours: C, stage, felt: parts };
}

// His Moon marks as sewn pieces: { name, k, p, r, z, at, size, colour }. When one Moon gave petals and the other a crescent, the
// crescent keeps its place and the petals open above it, a little smaller, without the drop that would lie under it.
function marksOn({ X, look, coat }) {
  const list = look?.markings || [], out = [], pair = list.some(m => m.kind === 'crescent') && list.some(m => m.kind === 'spots');
  if (!look) list.push({ kind: 'crescent', colour: null });   // the sheet's own fox
  for (const m of list) {
    if (!MARK[m.kind]) continue;
    X.marks[MARK[m.kind]].forEach((q, i) => {
      if (pair && m.kind === 'spots' && i === 3) return;
      const size = (m.both ? BOTH : 1) * (pair && m.kind === 'spots' ? 0.84 : 1), c = mid(q.p); let p = q.p.map(a => v.add(c, v.mul(v.sub(a, c), size)));
      if (pair && m.kind === 'spots') p = p.map(a => onHead(coat, [a[0] * 1.15, a[1] + 0.215, a[2] - 0.18]));
      out.push({ name: { crescent: 'crescent', spots: 'spot', freckles: 'freckle' }[m.kind], k: q.k, p, r: q.r * size, z: q.z, at: m.kind === 'crescent' ? [0, c[1], c[2]] : mid(p), size, colour: m.colour });
    });
  }
  return out;
}

// ---------- his loose wool: soft curls ----------
// Each is rooted on the coat and carries that spot's bones. In random order, so drawing only the first few thins him evenly
// from far away. By zone: 0 head, 1 body, 2 tail, 3 ear wool, 4 ear lining, 5 nose, 8 bib, 9 front legs, 10 hind legs.
const GROW = { 0: { d: 1, len: 0.135, st: 0.003 }, 1: { d: 1, len: 0.135, st: 0.004 }, 2: { d: 0.95, len: 0.145, st: 0.008 }, 3: { d: 0.95, len: 0.072, st: 0 }, 4: { d: 0.9, len: 0.085, st: 0, pale: [255, 234, 206] }, 5: { d: 0 },
  8: { d: 0.55, len: 0.060, st: 0, pale: [255, 236, 206] }, 9: { d: 1.3, len: 0.115, st: 0.004 }, 10: { d: 1.1, len: 0.130, st: 0.004 } };
const second = z => (z > 8 ? COCOA : z === 2 ? TIP : CREAM);
export const CURLS = 26000;
export function curls({ coat: { pos, nor, col, jnt, wgt, zone, cut, idx }, X, lean, look, sewn }, count = CURLS) {
  let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, [ex, ey] = X.eyeAt, [bx, by] = X.blush;
  const spots = sewn.flatMap(m => m.p.map(q => [...q, m.r + (m.k === 'freckle' ? 0.022 : 0.060)])), tint = (rgb, k, much = 1) => rgb.map((c, j) => c * (1 + (k[j] - 1) * much));   // loose wool keeps clear of his Moon marks
  const BRIGHT = tint([255, 178, 94], lean.base), PALE = { 4: tint(GROW[4].pale, lean.inner, 0.85), 8: tint(GROW[8].pale, lean.belly, 0.85) };
  const mine = look?.coat && own(look.coat[0]).map(x => x * 255); let deal = 11; const draw = () => (deal = (deal * 16807) % 2147483647) / 2147483647;   // (dealt separately, so no curl moves)
  const F = idx.length / 3, sum = new Float32Array(F); let total = 0;
  for (let f = 0; f < F; f++) { const [a, b, c] = [0, 1, 2].map(k => idx[f * 3 + k] * 3), e = [0, 1, 2].map(k => pos[b + k] - pos[a + k]), q = [0, 1, 2].map(k => pos[c + k] - pos[a + k]); total += v.len(v.cross(e, q)) * GROW[zone[idx[f * 3]]].d; sum[f] = total; }
  const root = new Float32Array(count * 3), shape = new Float32Array(count * 4), way = new Int8Array(count * 4), lie = new Int8Array(count * 4), tone = new Uint8Array(count * 4), bone = new Uint8Array(count * 4), hold = new Uint8Array(count * 4);
  let n = 0;
  for (let tries = 0; n < count && tries < count * 3; tries++) {
    const r = rnd() * total; let lo = 0, hi = F - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (sum[m] < r) lo = m + 1; else hi = m; }
    let a = rnd(), b = rnd(); if (a + b > 1) { a = 1 - a; b = 1 - b; }
    const w = 1 - a - b, [i0, i1, i2] = [idx[lo * 3], idx[lo * 3 + 1], idx[lo * 3 + 2]], z = zone[i0], G = GROW[z], at = (q, s, j) => q[i0 * s + j] * w + q[i1 * s + j] * a + q[i2 * s + j] * b;
    const x = at(pos, 3, 0), y = at(pos, 3, 1), zz = at(pos, 3, 2), ax = Math.abs(x), two = at(cut, 1, 0) + (rnd() - 0.5) * 0.03 < 0, sock = two && z > 8, cream = z === 8 || z === 4 || (two && !sock); let near = 1, mute = 1;
    if (z === 0) {   // clear of his eyes, brows, mouth and marks, cropped along the seam, quiet over the blush
      const e = zz > 0.2 ? Math.hypot((ax - ex) / 0.128, (y - ey) / 0.185) : 9, mz = zz > 0.45 ? Math.hypot(ax / 0.235, (y - 1.455) / 0.115) : 9, br = zz > 0.7 ? Math.hypot(ax / 0.15, (y - 1.60) / 0.10) : 9;
      if (e < 1 || mz < 1 || br < 1) continue;
      near = Math.min(1, 0.36 + 0.62 * Math.min(e - 1, (br - 1) * 0.8, (mz - 1) * 0.9)) * (ax < 0.035 && (y > 1.7 || zz < 0) ? 0.4 : 1) * (ax > 0.93 && y > 1.3 && y < 1.85 ? 0.62 : 1);
      if (zz > 0.1) mute = Math.min(1, 0.25 + 0.75 * Math.max(0, Math.hypot((ax - bx) / 0.20, (y - by) / 0.15) - 0.5));
      if (zz > 0.3 && spots.some(s => (s[0] - x) ** 2 + (s[1] - y) ** 2 < s[3] * s[3])) continue;
    } else if (z === 1 || z > 8) { if (y < 0.03 || (z === 1 && y > 1.12)) continue; near = sock ? 0.55 : y < 0.2 ? 0.65 : 1; }
    root.set([x, y, zz], n * 3); for (let j = 0; j < 3; j++) way[n * 4 + j] = at(nor, 3, j) * 127; const open = at(col, 4, 3) / 255; way[n * 4 + 3] = (z === 0 && two ? 0.45 * open + 0.55 : open) * 127;
    const turn = rnd() * 6.283, q = rnd() * 2 - 1, s1 = Math.sqrt(1 - q * q); lie.set([s1 * Math.cos(turn) * 127, s1 * Math.sin(turn) * 127, q * 127, rnd() * 127], n * 4);
    const stray = rnd() < G.st, luck = rnd(), pale = (luck < 0.62 ? 0.30 + 0.60 * rnd() : 0) * mute, dark = luck > 0.80 ? (cream ? [0.955, 0.880, 0.780] : [0.900, 0.730, 0.510]) : [1, 1, 1], tip = PALE[z] || (sock ? [186, 112, 66] : cream ? [255, 240, 214] : BRIGHT);
    for (let j = 0; j < 3; j++) { const base = two ? second(z)[j] : at(col, 4, j); tone[n * 4 + j] = Math.min(255, (base * (1 - pale) + tip[j] * pale) * dark[j]); } tone[n * 4 + 3] = 255;
    if (mine && !cream && !sock && draw() < STRANDS) { const l = 0.92 + 0.24 * draw(); for (let j = 0; j < 3; j++) tone[n * 4 + j] = Math.min(255, (mine[j] * (1 - SOAK) + tone[n * 4 + j] * SOAK) * l); }
    const big = w > a ? (w > b ? i0 : i2) : a > b ? i1 : i2; for (let j = 0; j < 4; j++) { bone[n * 4 + j] = jnt[big * 4 + j]; hold[n * 4 + j] = wgt[big * 4 + j]; }
    shape.set([(stray ? G.len * (1 + rnd() * 0.7) : G.len * (0.70 + rnd())) * near, stray ? 0.08 + rnd() * 0.16 : 0.01 + rnd() * 0.05, (rnd() < 0.5 ? -1 : 1) * (stray ? 1 + rnd() * 2 : 2.2 + rnd() * 2.6), rnd() * 6.283], n * 4); n++;
  }
  return { count: n, root, shape, way, lie, tone, bone, hold };
}

// ---------- stitches, ear patterns and marks ----------
export function stitches({ coat, X, look, sewn }) {
  const { tube, nearest, done } = needle(coat), { nor } = coat, S = Math.sin, PI = Math.PI;
  let seed = 9; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, full = f => s => Math.max(0.05, Math.max(0, f(s)));
  const leaf = r => s => r * Math.max(0.04, Math.max(0, S(PI * s ** 0.82)) ** 0.80), SHINY = 10;
  // the seam goes under a mark on his forehead and comes out the other side
  const tops = sewn.filter(m => m.k === 'moon' || (m.k === 'petal' && Math.abs(m.at[0]) < 0.05)).map(m => { const y = m.p.map(q => q[1]); return [Math.min(...y) - m.r * 0.8, Math.max(...y) + m.r * 0.8]; }), under = q => q[2] > 0 && tops.some(([a, b]) => q[1] > a && q[1] < b);
  // (a tube: its points, how thick, colour, twist, how dark its grooves are, which felt it's pinned to, shine, how flat, sides)
  for (const t of X.threads) {
    if (t.k === 'toe') tube(line(t.p).points(12), 0.0095, c255(74, 36, 16), 2, 0.88, t.z);
    if (t.k !== 'seam') continue;
    const L = line(t.p), on = t.rim ? 3 : t.z, hidden = q => on === 0 && under(q), runs = [[]];
    for (const q of L.points(110)) { if (!hidden(q)) runs.at(-1).push(q); else if (runs.at(-1).length) runs.push([]); }
    for (const r of runs) if (r.length > 2) tube(r, 0.0042, c255(206, 104, 34), 10 * r.length / 110, 0.92, on);
    for (let s = 0.020; s + 0.080 < L.length; s += 0.104) {   // a cream running stitch, each one arched a little off the felt
      const l = 0.068 * (0.90 + rnd() * 0.2), m = L.at((s + l / 2) / L.length); if (hidden(m) || hidden(L.at(s / L.length)) || hidden(L.at((s + l) / L.length))) continue;
      const i = nearest(m, on), up = [nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]];
      tube(Array.from({ length: 9 }, (_, j) => v.add(L.at((s + l * j / 8) / L.length), v.mul(up, S(j / 8 * PI) * 0.009 + 0.001))), 0.0108, c255(255, 226, 170), 1.5, 0.93, on);
    }
  }
  // each person's Venus, in the ear on their side: the first person on his own left
  (look?.venus || SAMPLE).forEach((V, w) => { const rgb = V.colour ? own(V.colour).map(x => x * SILK_DEPTH) : SILK;
    for (const { k, p, r, z } of X.venus[V.shape] || X.venus.waves) { const L = line(w ? p.map(q => [-q[0], q[1], q[2]]) : p);
      if (k === 'stem') tube(L.points(24), () => r, rgb, 0, 0.96, z, 0.35, 0.35);
      if (k === 'leaf') tube(L.points(16), s => r * full(u => Math.max(0, S(PI * u ** 0.9)) ** 0.7)(s), rgb, 0, 0.98, z, 0.4, 0.3);
      if (k === 'drop') tube(L.points(20), s => r * (s < 0.72 ? 0.10 + 0.90 * (s / 0.72) ** 1.7 : full(u => Math.sqrt(Math.max(0, 1 - ((u - 0.72) / 0.28) ** 2)))(s)), rgb, 0, 0.98, z, 0.4, 0.35);
      if (k === 'wave') tube(L.points(44), s => r * (0.30 + 0.70 * Math.max(0, S(PI * s)) ** 0.6), rgb, 0, 0.96, z, 0.4, 0.2); } });
  for (const { k, p, r, z, colour } of sewn) { const L = line(p), dye = (a, m) => (colour ? blend(a, own(colour), m) : a);
    if (k === 'moon') tube(L.points(44), s => r * Math.max(0.05, Math.max(0, S(PI * s)) ** 0.85), dye(GOLD, 0.12), 0, 1, z, 1, 0.45, SHINY);
    if (k === 'petal') tube(L.points(18), leaf(r), dye(PETAL, 0.12), 0, 1, z, 0.5, 0.45, SHINY);
    if (k === 'freckle') tube(L.points(10), s => r * Math.sqrt(Math.max(0.02, 1 - (2 * s - 1) ** 2)), dye(FRECKLE, 0.10), 0, 1, z, 0.35, 0.8); }
  return done();
}

// ---------- how he moves ----------
// The poses are the test page's own (experiments/felt-fox/pose.js), number for number; only the trot's pace is new, because
// the garden asks him to go faster. A pose is a list of bones, each { r: turns about x, y, z; t: shifts; s: stretch; w: a turn
// about x made before the others }, so when his body tips forward by some amount, w: -amount stands a leg or his head up
// straight again. f is his face, 24 numbers, in the bear's order: each eye [lid down, cheek up, slant, lid line, size], his own
// left first; the mouth [open, wide, curve (1 smile, -1 frown), o, wobble, sideways, tall]; blush; a one-sided smirk; each
// eyebrow [tilt (1 cross, -1 worried), how much it shows], his own left first; the tip of his tongue. Calm, he has no eyebrows.
const S=Math.sin,C=Math.cos,PI2=Math.PI*2,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const ez=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*x*(x*(6*x-15)+10)},bell=(a,b,c,x)=>Math.min(ez(a,b,x),1-ez(b,c,x)),hold=(a,b,c,d,x)=>Math.min(ez(a,b,x),1-ez(c,d,x));
export const NF=24;
const eye=(lid=0,cheek=0,slant=0,line=0,size=1)=>[lid,cheek,slant,line,size],mouth=({open=0,wide=1,curve=1,o=0,wob=0,x=0,tall=0}={})=>[open,wide,curve,o,wob,x,tall];
const face=(l,r,m,{blush=0,smirk=0,brow=[-.3,0],browR=brow,tongue=0}={})=>[...l,...(r||l),...m,blush,smirk,...brow,...browR,tongue];
const CALM=face(eye(),null,mouth());
const ASLEEP=face(eye(1),null,mouth({wide:.85})),GLEE=face(eye(0,1),null,mouth({open:.62,wide:1}),{blush:.35});
const blink=(f,k)=>{f=f.slice();for(const o of[0,5])if(f[o+1]<.4)f[o]+=(1-f[o])*k;return f};
const Z=[0,0,0],O=[1,1,1],mixF=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),skip=n=>n==='f'||n==='yaw'||n==='air'||n==='joy'||n==='_';
const plusTo=(p,n,o)=>{const a=p[n]||{};p[n]={r:(a.r||Z).map((v,i)=>v+(o.r?.[i]||0)),t:(a.t||Z).map((v,i)=>v+(o.t?.[i]||0)),s:(a.s||O).map((v,i)=>v*(o.s?.[i]??1)),w:(a.w||0)+(o.w||0)}};
const SIDES=[['L',1],['R',-1]],breathe=(t,k=1)=>S(t*PI2/2.9)*k;
// ---- ears: x tips them back, z leans them out, flop folds one right over, down past the cheek ----
const ear=(p,s,x=0,z=0,flop=0)=>{const m=s==='L'?1:-1;plusTo(p,'ear1.'+s,{r:[x*.45+flop*.10,-flop*.20*m,(-z*.5-flop*.60)*m],t:[flop*.04*m,-flop*.02,0]});plusTo(p,'ear2.'+s,{r:[x*.75+flop*.85,-flop*.25*m,(-z*.6-flop*.95)*m]});plusTo(p,'ear3.'+s,{r:[x*.6+flop*.45,0,(-z*.4-flop*.62)*m]})};
const ears=(p,x,z=0,flop=0)=>{ear(p,'L',x,z,flop);ear(p,'R',x,z,flop)};
// ---- the tail: six bones, root to tip. up lifts each one toward its back, side swings it to its own left ----
const TN=6,SEG=.221,shape=(up,side=[0,0,0,0,0,0],len=1,fat=1,deep=1)=>({up,side,len,fat,deep});
const TAILS={curl:shape([.66,.62,.60,.70,.80,.62],undefined,1.24,1.22,1.16),short:shape([.62,.18,.15,.10,.10,.10],undefined,1.06,1.02),sweep:shape([.04,.02,-.02,.0,.03,.05],[.30,.38,.36,.22,.05,-.05],1.10,1)};
const HANG=shape([-.62,-.18,-.10,.02,.06,.10]),STREAM=shape([.02,.05,.05,.05,.05,.05]),FLICK=shape([.78,.34,.18,.06,.0,-.05],undefined,1.28,.96),HIGH=shape([.62,.42,.46,.50,.46,.34],undefined,1,1.05);
const PROUD=shape([.42,.26,.22,.30,.36,.30],undefined,1.12,1.06);let HOME=TAILS.curl,LONG=1,FAT=1;const wearTail=k=>{HOME=TAILS[k]||TAILS.curl;LONG=k==='short'?.62:1;FAT=k==='short'?.90:1};   // whose tail this is: set at the start of every pose
const mixT=(a,b,k)=>({up:mixF(a.up,b.up,k),side:mixF(a.side,b.side,k),len:a.len+(b.len-a.len)*k,fat:a.fat+(b.fat-a.fat)*k,deep:a.deep+(b.deep-a.deep)*k});
const tail=(p,T,{up=0,side=0,w=0}={})=>{for(let i=0;i<TN;i++)p['tail'+(i+1)]={r:[T.up[i]+(typeof up==='function'?up(i):up*(i?.5:1)),-(T.side[i]+(typeof side==='function'?side(i):side)),0],...(i?{t:[0,0,-(T.len*LONG-1)*SEG]}:{w,s:[T.fat*FAT,T.deep*FAT,T.deep*FAT]})}};
// every bone hears the news a little after the one before it, which is what makes it follow through
const late=(fn,lag)=>{const a=Array.from({length:TN},(_,i)=>fn(-i*lag));return{up:a.map((q,i)=>q.up[i]),side:a.map((q,i)=>q.side[i]),len:a[0].len,fat:a[0].fat,deep:a[0].deep}};
// ---- how alive it is while it sits: quick light breath, ears that twitch, a tail tip that can't keep still ----
const base=t=>{const b=breathe(t),p={yaw:0,air:0,f:CALM};p.trunk={s:[1+b*.006,1+b*.006,1+b*.008]};p.bust={s:[1+b*.010,1+b*.010,1+b*.014]};p.bib={r:[-b*.02,0,0]};p.head={r:[0,0,S(t*.8)*.010],t:[0,b*.010,0]};ears(p,S(t*1.3)*.012);tail(p,HOME,{side:i=>S(t*1.7-i*.5)*.012*i,up:i=>S(t*1.1-i*.4)*.010*i});return p};
// ---- sitting, looking from side to side ----
const LOOK=7.4,YAW=.60;
const turn=t=>{t=((t%LOOK)+LOOK)%LOOK;return -1+2*ez(.6,1.55,t)-2*ez(4.3,5.25,t)};
const blinkAt=t=>{t=((t%LOOK)+LOOK)%LOOK;const b=a=>hold(a,a+.10,a+.15,a+.30,t);return Math.max(b(.85),b(3.0),b(4.5))};
const lagT=(t,tau,n=18)=>{let s=0,w=0;for(let i=0;i<n;i++){const d=i/n*tau*4,k=Math.exp(-d/tau);s+=turn(t-d)*k;w+=k}return s/w};
const twitch=(t,at)=>{const u=((t-at)%LOOK+LOOK)%LOOK;return u<.5?S(u/.5*PI2*1.5)*(1-u/.5):0};
function look(t,calm=0){const g=1-calm,y=turn(t)*g,yb=lagT(t,.16)*g,v=(turn(t+.03)-turn(t-.03))/.06*g,p=base(t);p.yaw=yb*YAW*.34;p.f=blink(CALM,blinkAt(t));
  plusTo(p,'head',{r:[Math.abs(v)*.03,(y-yb*.34)*YAW,-lagT(t,.22)*.08*g],t:[0,-Math.abs(v)*.008,0]});const e=lagT(t-.05,.10)*g-y;ear(p,'L',Math.abs(v)*.03+twitch(t,2.4)*.10*g,e*.25);ear(p,'R',Math.abs(v)*.03+twitch(t,6.2)*.10*g,-e*.25);
  for(let i=1;i<=TN;i++)plusTo(p,'tail'+i,{r:[0,(lagT(t-i*.05,.16)*g-y)*.07,0]});return p}
// ---- on its feet. at() puts hips, chest and head where they're wanted: [height, how far forward, tipped by] ----
const RH=[.32,-.34],RC=[.72,-.02],RD=[1.06,-.02],JF=[.84,.22],JP=[.36,.31],JH=[.46,-.38],JT=[.17,-.06],sub=(a,b)=>[a[0]-b[0],a[1]-b[1]];
const spin=(y,z,a)=>[y*C(a)-z*S(a),y*S(a)+z*C(a)],put=(from,a,to,rest)=>{const l=spin(to[0]-from[0],to[1]-from[1],-a);return[0,l[0]-rest[0],l[1]-rest[1]]};
const at=(p,h,c,d)=>{p.hips={w:h[2],t:[0,h[0]-RH[0],h[1]-RH[1]]};p.chest={w:c[2]-h[2],t:put(h,h[2],c,sub(RC,RH))};p.head={w:d[2]-c[2],t:put(c,c[2],d,sub(RD,RC))};p._={h,c};return p};
// set a paw down exactly where it belongs: y is how high its joint is, z how far forward, tip how it's tilted
const plant=(p,front,s,y,z,tip=0,out=0)=>{const b=front?p._.c:p._.h,u=(front?'frontUpr.':'hindUpr.')+s,f=(front?'frontPaw.':'hindFoot.')+s,rel=front?sub(JF,RC):sub(JH,RH),lim=front?sub(JP,JF):sub(JT,JH),m=s==='L'?1:-1,e=spin(rel[0],rel[1],b[2]),d=[y-b[0]-e[0],z-b[1]-e[1]],A=Math.atan2(d[1],d[0])-Math.atan2(lim[1],lim[0]),a=A>Math.PI?A-PI2:A<-Math.PI?A+PI2:A,l=spin(d[0],d[1],-a);
  p[u]={...(p[u]||{}),w:a-b[2],r:[0,0,out*m]};p[f]={...(p[f]||{}),w:tip-a,t:[0,l[0]-lim[0],l[1]-lim[1]]}};
const slim=(p,k=1)=>{p.trunk={s:[1-.12*k,1,1-.14*k]};p.bust={s:[1-.04*k,1,1-.04*k]};for(const[s]of SIDES)p['hindUpr.'+s]={s:[1-.16*k,1-.10*k,1-.10*k]};return p};
// ---- the trot: light, on his toes, opposite paws together, tail floating out behind. ph counts strides ----
// On his page he goes at one easy speed; the garden needs him two to fourteen times quicker. So he takes longer strides and more
// of them, with a moment off the ground between. However fast he goes, a paw that's down travels back exactly as fast as he travels forward.
const REACH=.92,EASY=1.32;   // the furthest a paw travels while it's down, and the page's speed, in his units
export const pace=u=>{const f=Math.min(1.35+.22*Math.max(0,u-EASY),4.6),stride=u/f,duty=Math.min(.48,REACH/Math.max(stride,.01));return{f,duty,reach:stride*duty/2}};   // strides a second; how much of one each paw is down; how far it reaches either way
export function trot(ph,t,speed=EASY){const{duty,reach:R}=pace(speed),SW=1-duty,quick=smooth(cl((speed-4)/10)),u=((ph%1)+1)%1,b=C((u*2-.10)*PI2),up=.035*(1-b)*(1-.35*quick),sf=S(u*PI2),p=slim({yaw:0,air:up*2.4,f:CALM});
  at(p,[.500+up,-.40,.74+b*.03],[.765+up,.17,.20-b*.03],[1.125+up*1.05+b*.012,.27,.05+b*.035*(1-.4*quick)]);
  const go=(front,s,o)=>{const k=((u-o)%1+1)%1,q=k<SW?-1+2*ez(0,1,k/SW):1-2*(k-SW)/(1-SW),a=k<SW?S(k/SW*Math.PI):0;front?plant(p,1,s,.365+a*.25,.36+q*R,a*.75*(k<SW*.6?1:.6)):plant(p,0,s,.175+a*.17,-.42+q*R,a*.55)};
  go(1,'L',0);go(0,'R',0);go(1,'R',.5);go(0,'L',.5);p.hips.r=[0,0,sf*.045];p.chest.r=[0,sf*.05,-sf*.05];p.head.r=[0,-sf*.05,sf*.02];
  ears(p,.10+S((u*2-.32)*PI2)*.06,0);p.bib={r:[-S((u*2-.2)*PI2)*.10-.05,0,0]};
  tail(p,mixT(STREAM,HIGH,.22),{w:-.74,up:i=>S((u*2-.18-i*.10)*PI2)*(.05+.022*i)+(i?0:.16),side:i=>S((u-i*.07)*PI2)*(.06+.028*i)});return p}
// ---- the hop, timed from the clip: a blink, just under half a second in the air, and the tail says it all again a beat later ----
export const HOP=1.85;const UP=.56,DOWN=1.04;
const hopTail=u=>u<UP-.10?HOME:u<DOWN+.10?mixT(mixT(mixT(HOME,HANG,ez(UP-.10,UP+.06,u)),STREAM,ez(UP+.18,DOWN-.10,u)),FLICK,ez(DOWN-.12,DOWN+.07,u)):mixT(FLICK,HOME,ez(DOWN+.24,DOWN+.80,u));
function hop(t){const u=((t%HOP)+HOP)%HOP,a=(u-UP)/(DOWN-UP),air=a>0&&a<1?4*a*(1-a):0,v=a>0&&a<1?1-2*a:0,p=base(t),cr=hold(.04,.38,.44,UP+.02,u),push=bell(.42,UP,UP+.16,u),sink=bell(DOWN-.02,DOWN+.10,DOWN+.46,u),c=cr+sink*.9,fly=hold(UP-.05,UP+.12,DOWN-.10,DOWN+.06,u);
  p.air=air;plusTo(p,'hips',{r:[cr*.10-fly*.16+(v<0?-v*.16:0),0,0],t:[0,air*.62+push*.05,0],s:[1+c*.05,1-c*.12+push*.10+air*.03,1+c*.04]});plusTo(p,'trunk',{s:[1-fly*.08,1+fly*.02,1-fly*.10]});plusTo(p,'chest',{r:[cr*.12-push*.10,0,0]});plusTo(p,'head',{r:[cr*.10-push*.10+sink*.12+(v<0?-v*.08:0),0,S(Math.floor(t/HOP)*2.1)*.06*air],t:[0,-c*.05+push*.02,cr*.03]});
  for(const[s,m]of SIDES){plusTo(p,'hindUpr.'+s,{r:[push*.12+fly*.62,0,-fly*.05*m],t:[0,-push*.04-fly*.02,0],s:[1-.14*fly,1-.06*fly,1-.18*fly]});plusTo(p,'hindFoot.'+s,{r:[fly*(.10+v*.3),0,0],t:[0,-fly*.12,-fly*.04]});plusTo(p,'frontUpr.'+s,{r:[-fly*.72+cr*.05,0,m*fly*.12],t:[0,fly*.02,fly*.03]});plusTo(p,'frontPaw.'+s,{r:[-fly*.15+(v<0?-v*.2:0),0,0]})}
  ears(p,v>0?v*.24:v*.12,fly*.05-sink*.10);p.bib={r:[-v*.35*fly,0,0]};tail(p,late(d=>hopTail(u+d),.028),{side:i=>S((u-DOWN)*9-i*.5)*.05*hold(DOWN,DOWN+.1,DOWN+.3,HOP,u)});
  p.f=mixF(CALM,GLEE,hold(UP-.02,UP+.10,DOWN+.40,HOP-.2,u));if(cr>0)p.f=blink(p.f,bell(.10,.22,.38,u));p.f[1]=p.f[6]=Math.max(p.f[1]*(1-fly*.0),bell(DOWN-.02,DOWN+.10,DOWN+.45,u));return p}
// ---- the pounce, its signature: down in front, up behind, a wiggle, and off it goes ----
export const POUNCE=4.6;const LEAP=2.05,LAND=2.55;
const bow=(t,wig=0)=>{const p=slim({yaw:0,air:0,f:CALM});at(p,[.76,-.48,1.08],[.40,.16,.18],[.175,.38,-.03]);p.hips.t[0]=wig*.07;p.hips.r=[0,wig*.12,wig*.10];p.chest.r=[0,-wig*.08,-wig*.06];p.chest.t[0]=-wig*.04;p.head.r=[0,wig*.02,-wig*.03];
  for(const[s]of SIDES){plant(p,1,s,.245,.98,-.05,.62);p['frontPaw.'+s].s=[1.06,.70,1.12]};plant(p,0,'L',.175,-.42);plant(p,0,'R',.175,-.42);tail(p,PROUD,{w:-.62,side:i=>wig*(.10+.05*i)});return p};
const over=(k)=>{const p=slim({yaw:0,air:0,f:CALM}),n=-.55+1.15*k;at(p,[.62,-.42,.80+n*.6],[.80-n*.22,.22,.20+n*.55],[1.12-n*.34,.36,n*.40]);for(const[s]of SIDES){plant(p,1,s,.50-.16*k,.62+.08*k,.5-.4*k,.10);plant(p,0,s,.36,-.80-.12*(1-k),1.0)}tail(p,mixT(HANG,HIGH,k*.75),{w:-(.80+n*.6)});return p};
function pounce(t){const u=((t%POUNCE)+POUNCE)%POUNCE,k=(u-LEAP)/(LAND-LEAP),a=cl(k),wig=S((u-.75)*PI2*2.6)*hold(.75,1.0,1.75,1.95,u);let p=base(t);
  p=mix(p,bow(t,wig),ez(.10,.62,u));p=mix(p,over(a),ez(LEAP-.10,LEAP+.10,u));p=mix(p,bow(t,S((u-LAND)*14)*.35*hold(LAND,LAND+.1,LAND+.3,LAND+.9,u)),ez(LAND-.07,LAND+.09,u));p=mix(p,base(t),ez(LAND+.95,LAND+1.55,u));
  const air=k>0&&k<1?4*k*(1-k):0;p.air=air;plusTo(p,'hips',{t:[0,air*.52,0]});ears(p,wig?-.06:air*.12+bell(LAND,LAND+.1,LAND+.5,u)*.10);
  const eager=face(eye(0,0,0,0,1.06),null,mouth({wide:.95})),sly=face(eye(.14,0,.14,0),null,mouth({wide:.9,x:.01}),{smirk:.35});p.f=mixF(mixF(mixF(mixF(CALM,eager,ez(.2,.5,u)),sly,hold(.8,1.05,1.7,2.0,u)),GLEE,ez(LEAP,LEAP+.15,u)),CALM,ez(LAND+1.0,LAND+1.5,u));p.f=blink(p.f,bell(LAND+1.35,LAND+1.45,LAND+1.62,u));return p}
// ---- the nap: curled round, nose on its paws, tail drawn over like a blanket ----
// the whole fox lies along a turned line (yaw), with its head turned back toward us, and its tail carried round its own left side to its chin
function nap(t){const b=S(t*PI2/4.2),p={yaw:-1.22,air:0,f:ASLEEP.slice()};at(p,[.30,-.50,.86],[.36,.12,.74],[.10,.36,.04]);
  p.trunk={s:[1+b*.008,1,1+b*.018]};p.chest.r=[0,.10,0];p.bust={s:[.94,1,.94+b*.016]};p.head.r=[.02+b*.006,.92,.17];p.head.t[0]=.10;p.head.t[1]+=b*.008;
  for(const[s,m]of SIDES){p['frontUpr.'+s]={w:-.74,r:[-1.30,m>0?.30:.05,0],t:[m>0?.10:-.06,-.02,.26],s:[.9,.9,.9]};p['frontPaw.'+s]={w:1.20,s:[.95,.90,.95]};p['hindUpr.'+s]={w:-.86,r:[0,0,0],s:[.95,.88,.95],t:[0,-.06,0]}}
  ear(p,'L',.10,.05);ear(p,'R',.12,.16+S(t*.9)*.01);tail(p,shape([-.12,.05,.04,.02,.0,.02],[.62,.74,.82,.86,.70,.45],1.77,1.12,1.12),{w:-.86,up:i=>i===1?b*.010:0});p.tail1.t=[.10,-.19,.22];return p}
// ---- waking up: paws to its cheeks and a yawn, then a shake of the ears ----
export const STRETCH=4.4;
function stretch(t){const k=hold(.25,1.20,2.55,3.35,t),y=hold(.50,1.25,2.35,2.95,t),q=S(t*17)*.010*k*y,p=base(t),sh=t>3.2?S((t-3.2)*24)*Math.exp(-(t-3.2)*4)*ez(3.2,3.3,t):0;
  plusTo(p,'hips',{s:[1-.02*k,1+.05*k,1-.01*k]});plusTo(p,'chest',{r:[-.12*k,0,0]});plusTo(p,'head',{r:[-.10*k,sh*.10,.03*k+q],t:[0,.04*k,-.03*k]});
  for(const[s,m]of SIDES){plusTo(p,'frontUpr.'+s,{r:[-1.72*k,0,m*(.58*k+q*2)],t:[m*.12*k,.05*k,.10*k],s:[1-.04*k,1,1]});plusTo(p,'frontPaw.'+s,{r:[-.80*k,0,m*.10*k],t:[0,.03*k,0]})}
  ears(p,.16*k,.12*k);ear(p,'L',sh*.25,0);ear(p,'R',-sh*.25,0);const T=mixT(HOME,FLICK,k*.8);tail(p,T,{side:i=>S(t*13-i*.8)*.02*k*y});p.f=mixF(CALM,face(eye(1),null,mouth({open:.85,wide:1.05}),{blush:.3}),y);p.f[0]=p.f[5]=Math.max(hold(.35,.62,3.0,3.35,t),bell(3.5,3.6,3.75,t));return p}
// ---- the sweep: the tail comes down and goes from one side right round to the other, twice ----
export const SWISH=5.6;
function swish(t){const u=cl(t,0,SWISH),low=hold(.10,.70,4.6,5.3,u),p=base(t),way=x=>{const c=(ez(.5,1.2,x)-2*ez(1.55,2.35,x)+2*ez(2.65,3.45,x)-1*ez(3.8,4.6,x));return c},g=late(d=>{const k=way(u+d);return shape([.0,.0,0,.0,.02,.04],[.92*k,.50*k,.44*k,.36*k,.22*k,.06*k],1.30)},.055);
  tail(p,mixT(HOME,g,low),{up:i=>low*(1-Math.abs(way(u-i*.055)))*(i<2?.22:-.03)-low*Math.abs(way(u-i*.055))*(i?0:.10)});plusTo(p,'tail1',{t:[low*way(u)*.16,0,-low*Math.abs(way(u))*.05]});const h=way(u-.12),hp=way(u-.20);plusTo(p,'hips',{r:[0,-way(u)*.05,0]});plusTo(p,'head',{r:[.02*low,h*.40,hp*.10]});ears(p,0);p.f=mixF(CALM,face(eye(),null,mouth({open:.30,wide:.85}),{blush:.1}),hold(.6,1.0,4.2,4.8,u));p.f=blink(p.f,Math.max(bell(1.55,1.68,1.85,u),bell(2.70,2.82,3.0,u)));return p}
// ---- the game's fourteen feelings (expressions.mjs), each as CH-04's sheet draws it; upset is the sheet's pouty. r: its head's turn; e: ears back; z: ears out; fl, fr: how far each ear flops, its own left first ----
const M=(f,r,x={})=>({f,r,...x});
const CHEEK={'frontUpr.L':{r:[-1.62,-.10,.30],t:[.06,.02,.10]},'frontPaw.L':{r:[-.80,0,-.25],s:[.95,.95,.95]}};     // its own left paw up to its cheek
export const MOODS={
  neutral:M(CALM,Z),
  happy:M(face(eye(),null,mouth({open:.50,wide:1}),{blush:.15}),[-.03,0,0]),
  delighted:M(face(eye(0,1),null,mouth({open:1,wide:1.28}),{blush:.55}),[-.07,0,0],{b:1}),
  curious:M(face(eye(0,0,0,0,1.05),null,mouth({wide:.85})),[.02,0,.26],{e:-.04,z:-.05}),
  sleepy:M(face(eye(1),null,mouth({wide:.8}),{blush:.15}),[.14,0,0],{t:[0,-.05,.03],fl:1,fr:1}),
  surprised:M(face(eye(0,0,0,0,1.13),null,mouth({o:1,tall:.10})),[-.06,0,0],{t:[0,.03,-.03],start:1,z:.22}),
  content:M(face(eye(0,1),null,mouth({wide:.85}),{blush:.25}),[.02,0,.03]),
  affectionate:M(face(eye(.26,0,-.26,1,1.02),null,mouth({wide:.90}),{blush:.8,brow:[-.8,.65]}),[.05,0,.10],{z:.10}),
  mischievous:M(face(eye(),eye(0,1),mouth({wide:.85,x:.02}),{smirk:.85}),[.02,0,.11],{z:.02}),
  determined:M(face(eye(.30,0,.36,1),null,mouth({wide:.72})),[.08,0,0],{t:[0,-.01,.05],e:-.04}),
  bashful:M(face(eye(.42,0,-.22,1),null,mouth({wide:.8}),{blush:1,brow:[-.9,.75]}),[.13,-.10,.15],{t:[0,-.03,.02],x:CHEEK,fr:.38}),
  confused:M(face(eye(0,0,0,0,1.03),null,mouth({wob:1})),[.02,0,-.25],{fl:.48}),
  proud:M(face(eye(.50,0,-.12,1),null,mouth({wide:.75}),{blush:.1}),[-.17,0,0],{t:[0,.03,-.02],c:1,e:.10}),
  upset:M(face(eye(.40,0,-.24,1),null,mouth({curve:-1,wide:.9}),{blush:.3}),[.14,0,0],{t:[0,-.04,.03],fl:.86,fr:.86})};
function mood(n,t,age=9){const m=MOODS[n],p=base(t);p.f=blink(m.f,(m.f[0]<.5&&m.f[1]<.5?blinkAt(t+1.3):0)*.95);
  const b=m.b?Math.abs(S(t*PI2*.9))*.06:m.start?bell(0,.11,.36,age)*.11:0;if(b)plusTo(p,'hips',{t:[0,b,0],s:[1-b*.2,1+b*.6,1-b*.2]});
  if(m.c){plusTo(p,'chest',{r:[-.12,0,0]});plusTo(p,'bust',{s:[1.04,1.03,1.06]})}
  plusTo(p,'head',{r:m.r,t:m.t||Z});for(const k in m.x)p[k]=m.x[k];const e=(m.e||0)+(m.start?bell(0,.10,.45,age)*.14:0),q=x=>x?x*(1+S(t*1.2)*.02):0;ear(p,'L',e,m.z||0,q(m.fl));ear(p,'R',e,m.z||0,q(m.fr));
  const wag=m.b?.16:n==='happy'?.10:n==='mischievous'?.07:0;if(wag)for(let i=1;i<=TN;i++)plusTo(p,'tail'+i,{r:[0,S(t*PI2*1.3-i*.45)*wag*(.4+.12*i),0]});return p}
// a pat: it pushes its head up into your hand, ears flat, tail going; k runs 0 to 1
export const PAT=1.6;
function lean(k){const e=hold(0,.22,.66,1,k),s=S(k*PI2*2)*S(Math.PI*cl(k)),p={joy:e};p.hips={r:[0,0,s*.03]};p.chest={r:[-.04*e,0,s*.03]};p.head={r:[-.10*e,s*.05,s*.13+.05*e],t:[0,.02*e,0]};ears(p,.20*e,.22*e);for(let i=1;i<=TN;i++)p['tail'+i]={r:[0,S(k*PI2*4-i*.5)*.10*e,0]};return p}
// mix two poses, and add one on top
function mix(a,b,k){if(k<=0)return a;if(k>=1)return b;const o={yaw:a.yaw+(b.yaw-a.yaw)*k,air:a.air+(b.air-a.air)*k,f:mixF(a.f,b.f,k)};
  for(const n of new Set([...Object.keys(a),...Object.keys(b)])){if(skip(n)||n==='_')continue;const p=a[n]||{},q=b[n]||{};o[n]={r:mixF(p.r||Z,q.r||Z,k),t:mixF(p.t||Z,q.t||Z,k),s:mixF(p.s||O,q.s||O,k),w:(p.w||0)+((q.w||0)-(p.w||0))*k}}return o}
function plus(a,b){if(b.joy)a.f=mixF(a.f,GLEE,cl(b.joy*1.6));for(const n in b)if(!skip(n))plusTo(a,n,b[n]);return a}

// ---- joining them to the garden ----
// creaturePose() for him: the game's usual inputs. Beyond the ones every companion has: stretch, which sets off his yawn and the
// shake of his ears when it jumps up; cheer, pounce and swish, the seconds since a happy hop, a pounce or a sweep of the tail began
// (rock, the others' slow wiggle, is his sweep); drowsy. Each eases into the next, remembered per s.trail. (bones.hops: he keeps
// to the ground, so the little lift the game gives every hatchling as it goes along isn't used for him.)
const memory=new WeakMap(),during=(x,long,a,b)=>x==null||x<0||x>long?0:Math.min(ez(0,a,x),1-ez(long-b,long,x));
export function foxPose(B,s){
  const still=!!s.reduced,t=still?0:s.t,wig=still?0:cl(s.wiggle||0),sleep=!!s.asleep,going=!!s.moving&&!still&&!sleep,want=s.expression||null,much=cl(s.intensity??1);
  if(want&&!MOODS[want])throw RangeError('Unknown expression or intensity');
  wearTail(s.tail);
  const go0=going?(s.speed??1.4)*B.unit:0;
  const sw=s.swish??s.rock;let leapAt={k:1,x:s.pounce},swishAt={k:1,x:sw};
  let W=going?1:0,N=sleep?1:0,go=go0,ph=t*pace(go0).f,mood0=want,K=want?much:0,age=9,pat=wig>0?{k:t/PAT%1,e:wig}:null,yawn=null;
  if(s.trail&&!still){
    const m=memory.get(s.trail)||{t:s.t,W,N,go,ph:0,mood:mood0,K,age,pat:null,wig:0,yawn,pull:0,leap:{k:0,x:null},swish:{k:0,x:null}},dt=s.t-m.t,to=(a,b,r)=>a+Math.sign(b-a)*Math.min(Math.abs(b-a),dt*r);
    if(dt>=0&&dt<.5){
      m.W=to(m.W,W,going?5:3.6);m.N=to(m.N,N,s.hurry&&!N?2.6:.8);m.go=m.W<.1&&going?go0:m.go+(go0-m.go)*Math.min(1,dt*9);m.ph+=dt*pace(m.go).f;
      if(m.mood===want){m.K=to(m.K,want?much:0,3.6);m.age+=dt}else if((m.K=to(m.K,0,5))<=0){m.mood=want;m.age=0}   // one feeling fades before the next begins
      if(wig>.5&&wig>m.wig+.2&&!m.pat)m.pat={k:0,e:Math.min(1,wig/.8)};else if(m.pat&&(m.pat.k+=dt/PAT)>=1)m.pat=null;   // a pat plays right through
      if((s.stretch||0)>m.pull+.2)m.yawn=0;else if(m.yawn!=null&&m.N<.4&&(m.yawn+=dt)>STRETCH)m.yawn=null;
      // a pounce or a sweep of the tail can start or stop anywhere in the middle, so each is eased in and out as well
      for(const[o,x,long]of[[m.leap,s.pounce,POUNCE],[m.swish,sw,SWISH]]){const on=x!=null&&x>=0&&x<long;if(on)o.x=x;else if(o.x!=null)o.x+=dt;o.k=to(o.k,on?1:0,on?9:5)}
    }else Object.assign(m,{W,N,go,mood:mood0,K,age,pat:null,yawn});
    leapAt=m.leap;swishAt=m.swish;
    m.t=s.t;m.wig=wig;m.pull=s.stretch||0;memory.set(s.trail,m);W=smooth(m.W);N=smooth(m.N);go=m.go;ph=m.ph;mood0=m.mood;K=smooth(m.K);age=m.age;pat=m.pat;yawn=m.yawn}
  const A=1-N,hopK=still?0:during(s.cheer,HOP,.15,.2),leap=still?0:during(leapAt.x,POUNCE,.15,.2)*smooth(leapAt.k),swK=still?0:during(swishAt.x,SWISH,.25,.3)*smooth(swishAt.k),yk=yawn==null?0:during(yawn,STRETCH,.15,.2);
  const glad=want||hopK?0:smooth(cl(s.delight||0))*(pat?.4:1),busy=Math.max(K,glad,hopK,leap,swK,yk);
  let p=look(t,still?1:smooth(Math.max(busy,W)));
  if(s.drowsy&&!want)p=mix(p,mood('sleepy',t),.5);
  if(mood0)p=mix(p,mood(mood0,t,age),K);
  if(glad>0)p=mix(p,mood('delighted',t),glad);
  if(swK)p=mix(p,swish(swishAt.x),swK);
  if(hopK)p=mix(p,hop(s.cheer),hopK);
  if(leap)p=mix(p,pounce(leapAt.x),leap);
  if(yk)p=mix(p,stretch(yawn),yk);
  // on his feet the face and the turn of his head stay with what he's feeling; the rest of him is trotting. Sleepy ears hang
  if(W>0){const g=trot(ph,t,go);if(s.drowsy)ears(g,0,0,.45);if(mood0&&K>0){g.f=mixF(g.f,MOODS[mood0].f,K);plusTo(g,'head',{r:MOODS[mood0].r.map(x=>x*.5*K)})}p=mix(p,g,W)}
  if(N>0)p=mix(p,s.tucked?dozing(s.t,still):nap(still?0:s.t),N);
  if(pat)p=plus(p,scaled(lean(cl(pat.k)),pat.e*A*(1-W*.5)*(1-hopK)));
  // his ears flick, prick up and lie back. They and his tail settle a moment after he turns (makeTrail)
  const tr=still?null:s.trail;
  for(const[i,sd,m]of[[0,'L',1],[1,'R',-1]]){const e=(s.ears?.[i]||0)*A,hi=Math.max(0,e),lo=cl(-e/.5,0,.8);if(e)ear(p,sd,lo*.30-hi*.10,lo*.16+hi*.20);if(tr?.root||tr?.tip){const a=(tr.root||0)*.22,b=(tr.tip||0)*.20;plusTo(p,'ear1.'+sd,{r:[0,a,0]});plusTo(p,'ear2.'+sd,{r:[0,b,-a*.5]});plusTo(p,'ear3.'+sd,{r:[0,b,-b*.4]})}}
  if(s.tail==='sweep'&&!still)for(let i=1;i<=TN;i++)plusTo(p,'tail'+i,{r:[0,S(t*1.7-i*.5)*.05*A*(1-W),0]});
  if(tr?.tail){plusTo(p,'tail1',{r:[0,tr.tail,0]});for(let i=2;i<=TN;i++)plusTo(p,'tail'+i,{r:[0,(tr.tailTip-tr.tail)/(TN-1),0]})}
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
// in bed he dozes sitting up, so the blanket fits, with both ears hanging
function dozing(t,still){const p=base(still?0:t*.7),b=still?0:S(t*PI2/4.2);p.f=ASLEEP.slice();p.root={t:[0,0,.16]};plusTo(p,'head',{r:[.13+b*.006,0,.05],t:[0,-.03+b*.008,.02]});ears(p,0,0,.7);return p}
