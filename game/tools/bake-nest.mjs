// Packs the Nest Serena accepted in the look-dev room (D-124) into one small file, for the room and the garden alike:
//   node tools/bake-nest.mjs            (after nest.js, trees.js or nest_props.py's sculpts change)
// It's the room's own recipe (experiments/lookdev-room/nest.js), so neither can drift from what she saw. Nothing is redrawn: points
// are only taken out where the surface, its colour and its cloth stay put without them. How far they may stray is in
// millimetres, below. src/look/nestPack.js reads the file.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { MeshoptSimplifier as S } from 'meshoptimizer/simplifier';
import * as N from '../../experiments/lookdev-room/nest.js';
import { stamp } from './nest-sources.mjs';
await S.ready;
const HOME = new URL('../../', import.meta.url), RAD = Math.PI / 180;

const STRAY = [1.3, 3, 5, 22];                                 // how far a surface may move, in mm: close by, with the whole house in view, across the garden, far off
const WORTH = { form: 9, paint: 22, cloth: 0.35 };             // what else counts as moving: a normal or a colour that's all wrong counts as this many mm, and cloth that slides counts this much of its slide
const lists = m => ({ pos: m.pos, nor: m.nor, uv: m.uv, col: m.col, idx: m.idx });

// one point for each place, facing, colour and bit of cloth
function weld(m, plain = false) {      // plain: a thing so small that where its cloth is cut doesn't show
  const seen = new Map(), P = [], At = [], out = [], n = m.pos.length / 3, to = new Uint32Array(n);
  for (let i = 0; i < n; i++) { const p = [0, 1, 2].map(k => m.pos[i * 3 + k]), a = [...[0, 1, 2].map(k => m.nor[i * 3 + k]), ...[0, 1, 2].map(k => Math.min(1, Math.max(0, m.col[i * 4 + k])) ** (1 / 2.2)), m.uv[i * 2], m.uv[i * 2 + 1]], id = [...p.map(x => Math.round(x * 2e4)), ...a.map((x, k) => Math.round(x * (k < 3 ? plain ? 8 : 40 : k < 6 ? plain ? 40 : 120 : plain ? 0 : 3000)))].join(); let v = seen.get(id); if (v === undefined) { seen.set(id, v = P.length / 3); P.push(...p); At.push(...a); } to[i] = v; }
  for (let t = 0; t < m.idx.length; t += 3) { const [a, b, c] = [0, 1, 2].map(k => to[m.idx[t + k]]); if (a !== b && b !== c && a !== c) out.push(a, b, c); }
  return { P: new Float32Array(P), At: new Float32Array(At), idx: new Uint32Array(out) };
}
// size: how big one of these ends up beside the house, for small shapes drawn many times over. floor: never fewer triangles than this
// loose: this many times as far as the rest may stray (or one number for each weight). seams: cloth may be sewn over where it was cut
function slim(m, mm, { size = 1, floor = 0, worth = {}, seams = false } = {}) {
  const w = m.P ? m : weld(m), W = { ...WORTH, ...worth }, scale = S.getScale(w.P, 3), k = 1 / 1000 / size / scale, c = W.cloth / size / scale;
  const [idx] = S.simplifyWithAttributes(w.idx, w.P, 3, w.At, 8, [W.form * k, W.form * k, W.form * k, W.paint * k, W.paint * k, W.paint * k, c, c], null, floor * 3, mm * k, seams ? ['Permissive'] : []);
  const map = new Map(), o = { pos: [], nor: [], uv: [], col: [], idx: [] }; for (const i of idx) { let v = map.get(i); if (v === undefined) { map.set(i, v = map.size); o.pos.push(...w.P.subarray(i * 3, i * 3 + 3)); const a = w.At.subarray(i * 8, i * 8 + 8); o.nor.push(a[0], a[1], a[2]); o.col.push(...[3, 4, 5].map(j => a[j] ** 2.2), 1); o.uv.push(a[6], a[7]); } o.idx.push(v); } return o;
}
// A flower that's a stem with a cluster of balls crumbles to specks if you only take points away. Further off it gets a few fat beads instead,
// each as big as the balls it stands for and the colour they come to together
function beads(m, many, sides = 3) {
  const n = m.pos.length / 3, up = Array.from({ length: n }, (_, i) => i), top = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }, at = new Map(), o = { pos: [], nor: [], uv: [], col: [], idx: [] };
  for (let i = 0; i < n; i++) { const k = [0, 1, 2].map(j => Math.round(m.pos[i * 3 + j] * 5e3)).join(); if (at.has(k)) up[top(i)] = top(at.get(k)); else at.set(k, i); } for (let t = 0; t < m.idx.length; t += 3) { up[top(m.idx[t])] = top(m.idx[t + 1]); up[top(m.idx[t + 2])] = top(m.idx[t + 1]); }
  const own = new Map(); for (const i of m.idx) { const k = top(i); (own.get(k) || own.set(k, new Set()).get(k)).add(i); } const [stem, ...balls] = [...own.values()].map(s => [...s]);
  const box = L => [0, 1, 2].map(j => { let lo = Infinity, hi = -Infinity; for (const i of L) { lo = Math.min(lo, m.pos[i * 3 + j]); hi = Math.max(hi, m.pos[i * 3 + j]); } return [(lo + hi) / 2, (hi - lo) / 2]; }), dye = L => [0, 1, 2].map(j => L.reduce((s, i) => s + m.col[i * 4 + j], 0) / L.length);
  const put = (p, q, c) => { o.pos.push(...p); o.nor.push(...q); o.uv.push(p[0], p[1]); o.col.push(...c, 1); return o.pos.length / 3 - 1; };
  { const b = box(stem), c = dye(stem), w = 0.018, ring = y => Array.from({ length: sides }, (_, i) => { const a = i / sides * 2 * Math.PI, d = [Math.sin(a), 0, Math.cos(a)]; return put([b[0][0] + d[0] * w, y, b[2][0] + d[2] * w], d, c); }), lo = ring(b[1][0] - b[1][1]), hi = ring(b[1][0] + b[1][1]); for (let i = 0; i < sides; i++) { const j = (i + 1) % sides; o.idx.push(lo[i], lo[j], hi[i], lo[j], hi[j], hi[i]); } }
  for (let g = 0; g < many; g++) { const L = balls.slice(Math.round(g * balls.length / many), Math.round((g + 1) * balls.length / many)).flat(), b = box(L), c = dye(L), v = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].map(d => put(d.map((x, j) => b[j][0] + x * b[j][1] * 1.12), d, c.map(x => x * (1 + 0.18 * d[1])))); for (const [x, y, z] of [[0, 2, 4], [4, 2, 1], [1, 2, 5], [5, 2, 0], [4, 3, 0], [1, 3, 4], [5, 3, 1], [0, 3, 5]]) o.idx.push(v[x], v[y], v[z]); }
  return o;
}
// A cushion of round knobs: each one a little dome with an open bottom, since nobody sees underneath. The light still falls on it as on a ball
function domes(m, sides, rows) {
  const n = m.pos.length / 3, up = Array.from({ length: n }, (_, i) => i), top = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }, at = new Map(), o = { pos: [], nor: [], uv: [], col: [], idx: [] };
  for (let i = 0; i < n; i++) { const k = [0, 1, 2].map(j => Math.round(m.pos[i * 3 + j] * 5e3)).join(); if (at.has(k)) up[top(i)] = top(at.get(k)); else at.set(k, i); } for (let t = 0; t < m.idx.length; t += 3) { up[top(m.idx[t])] = top(m.idx[t + 1]); up[top(m.idx[t + 2])] = top(m.idx[t + 1]); }
  const own = new Map(); for (const i of m.idx) { const k = top(i); (own.get(k) || own.set(k, new Set()).get(k)).add(i); }
  for (const L of [...own.values()].map(s => [...s])) {
    const b = [0, 1, 2].map(j => { const v = L.map(i => m.pos[i * 3 + j]), lo = Math.min(...v), hi = Math.max(...v); return [(lo + hi) / 2, (hi - lo) / 2]; }), nearest = d => { let best = -9, w = 0; for (const i of L) { const v = b.map(([c, s], j) => (m.pos[i * 3 + j] - c) / s), g = (v[0] * d[0] + v[1] * d[1] + v[2] * d[2]) / Math.hypot(...v); if (g > best) { best = g; w = i; } } return m.col.slice(w * 4, w * 4 + 3); };
    const put = d => { o.pos.push(...d.map((x, j) => b[j][0] + x * b[j][1] * 1.05)); o.nor.push(...d); o.uv.push(b[0][0] + d[0] * b[0][1], b[2][0] + d[2] * b[2][1]); o.col.push(...nearest(d), 1); return o.pos.length / 3 - 1; }, ring = (y, turn) => Array.from({ length: sides }, (_, i) => { const a = (i + turn) / sides * 2 * Math.PI, w = Math.sqrt(1 - y * y); return put([Math.sin(a) * w, y, Math.cos(a) * w]); });
    const rings = (rows > 1 ? [-0.35, 0.45] : [-0.1]).map((y, i) => ring(y, i / 2)), cap = put([0, 1, 0]); for (let i = 0; i < sides; i++) { const j = (i + 1) % sides; if (rows > 1) { const [p, q] = rings; o.idx.push(p[i], p[j], q[i], p[j], q[j], q[i]); } o.idx.push(rings.at(-1)[i], rings.at(-1)[j], cap); }
  } return o;
}
const BEADS = { clover: [0, 0, 3, 1], seedhead: [0, 0, 3, 1], lavender: [0, 0, 5, 3] };
const join = L => { const o = { pos: [], nor: [], uv: [], col: [], idx: [] }; for (const m of L) { const f = o.pos.length / 3; for (const k of ['pos', 'nor', 'uv', 'col']) for (const x of m[k]) o[k].push(x); for (const i of m.idx) o.idx.push(i + f); } return o; };
// turned round the house and stood somewhere
const stood = (m, [x, y, z], deg = 0) => { const c = Math.cos(deg * RAD), s = Math.sin(deg * RAD), go = (l, d) => { const out = new Array(l.length); for (let i = 0; i < l.length; i += 3) { out[i] = l[i] * c + l[i + 2] * s + d[0]; out[i + 1] = l[i + 1] + d[1]; out[i + 2] = l[i + 2] * c - l[i] * s + d[2]; } return out; }; return { ...lists(m), pos: go(m.pos, [x, y, z]), nor: go(m.nor, [0, 0, 0]) }; };
const front = (m, deg, r, y = 0) => stood(m, [Math.sin(deg * RAD) * r, y, Math.cos(deg * RAD) * r], deg);
const count = m => m.idx.length / 3;

// a sculpt's pieces, by the name of the cloth each one wears
function sculpt(name) {
  const b = readFileSync(new URL(`assets/nest/${name}.glb`, HOME)), l = b.readUInt32LE(12), g = JSON.parse(b.subarray(20, 20 + l)), bin = 28 + l, T = { 5126: Float32Array, 5125: Uint32Array, 5123: Uint16Array, 5121: Uint8Array }, wide = { VEC2: 2, VEC3: 3, VEC4: 4, SCALAR: 1 };
  const read = i => { const a = g.accessors[i], v = g.bufferViews[a.bufferView], t = T[a.componentType], k = wide[a.type], at = bin + (v.byteOffset || 0) + (a.byteOffset || 0); if (v.byteStride && v.byteStride !== k * t.BYTES_PER_ELEMENT) throw new Error(name + ' is laid out in a way this doesn’t read'); const x = new t(b.buffer.slice(b.byteOffset + at, b.byteOffset + at + a.count * k * t.BYTES_PER_ELEMENT)); return a.normalized ? Array.from(x, y => y / (2 ** (8 * t.BYTES_PER_ELEMENT) - 1)) : Array.from(x); };
  return Object.fromEntries(g.meshes.map(m => { const p = m.primitives[0], A = p.attributes, col = read(A.COLOR_0), n = g.accessors[A.POSITION].count, c4 = col.length / n === 4 ? col : Array.from({ length: n * 4 }, (_, i) => i % 4 === 3 ? 1 : col[(i >> 2) * 3 + i % 4]), image = g.materials[p.material].pbrMetallicRoughness?.baseColorTexture; return [g.materials[p.material].name, { pos: read(A.POSITION), nor: read(A.NORMAL), uv: read(A.TEXCOORD_0), uv1: read(A.TEXCOORD_1), col: c4, idx: read(p.indices), painted: !!image }]; }));
}

// ---------- the file ----------
const head = { from: stamp(), parts: {}, strands: [], fibres: [], seasons: {}, shapes: [] }, blobs = []; let at = 0;
const kept = new Map(), push = b => { const u = new Uint8Array(b.buffer, b.byteOffset, b.byteLength), pad = (4 - u.length % 4) % 4; blobs.push(u, new Uint8Array(pad)); const was = at; at += u.length + pad; return was; };
function shape(m) {
  if (!m.idx.length) throw new Error('there’s nothing left of this one. Loosen less, or drop it');
  const same = createHash('sha256').update(JSON.stringify(m)).digest('hex'); if (kept.has(same)) return kept.get(same);      // two weights that came out alike are stored once
  const n = m.pos.length / 3, span = (l, k) => { const lo = Array(k).fill(Infinity), hi = Array(k).fill(-Infinity); l.forEach((x, i) => { lo[i % k] = Math.min(lo[i % k], x); hi[i % k] = Math.max(hi[i % k], x); }); return [lo, hi.map((x, i) => Math.max(1e-6, x - lo[i]))]; }, whole = (l, k, [lo, size]) => Uint16Array.from(l, (x, i) => Math.round((x - lo[i % k]) / size[i % k] * 65535)), box = span(m.pos, 3), cut = span(m.uv, 2);
  const start = push(whole(m.pos, 3, box)); push(whole(m.uv, 2, cut)); push(Int8Array.from(m.nor, x => Math.round(Math.max(-1, Math.min(1, x)) * 127))); push(Uint8Array.from(m.col.filter((_, i) => i % 4 < 3), x => Math.round(Math.max(0, Math.min(1, x)) * 255))); push((n > 65535 ? Uint32Array : Uint16Array).from(m.idx));
  head.shapes.push({ n, t: count(m), at: start, box, cut }); kept.set(same, head.shapes.length - 1); return head.shapes.length - 1;
}
function quatOf(m, i, size) {
  const e = (r, c) => m[i + c * 4 + r] / size, t = e(0, 0) + e(1, 1) + e(2, 2); let x, y, z, w;
  if (t > 0) { const s = 0.5 / Math.sqrt(t + 1); w = 0.25 / s; x = (e(2, 1) - e(1, 2)) * s; y = (e(0, 2) - e(2, 0)) * s; z = (e(1, 0) - e(0, 1)) * s; }
  else if (e(0, 0) > e(1, 1) && e(0, 0) > e(2, 2)) { const s = 2 * Math.sqrt(1 + e(0, 0) - e(1, 1) - e(2, 2)); w = (e(2, 1) - e(1, 2)) / s; x = 0.25 * s; y = (e(0, 1) + e(1, 0)) / s; z = (e(0, 2) + e(2, 0)) / s; }
  else if (e(1, 1) > e(2, 2)) { const s = 2 * Math.sqrt(1 + e(1, 1) - e(0, 0) - e(2, 2)); w = (e(0, 2) - e(2, 0)) / s; x = (e(0, 1) + e(1, 0)) / s; y = 0.25 * s; z = (e(1, 2) + e(2, 1)) / s; }
  else { const s = 2 * Math.sqrt(1 + e(2, 2) - e(0, 0) - e(1, 1)); w = (e(1, 0) - e(0, 1)) / s; x = (e(0, 2) + e(2, 0)) / s; y = (e(1, 2) + e(2, 1)) / s; z = 0.25 * s; }
  return [x, y, z, w];
}
const spots = list => { const n = list.length / 16, out = new Int16Array(n * 8); for (let i = 0; i < n; i++) { const m = i * 16, s = Math.hypot(list[m], list[m + 1], list[m + 2]), q = quatOf(list, m, s); if (s > 1.02 || [0, 1, 2].some(k => Math.abs(list[m + 12 + k]) > 6.5)) throw new Error('something is too big, or too far from the house, for the file'); out.set([...[0, 1, 2].map(k => Math.round(list[m + 12 + k] * 5000)), ...q.map(x => Math.round(x * 32767)), Math.round(s * 32000)], i * 8); } return [push(out), n]; };
// pieces: what's joined under one name. drop: the weights it isn't worth drawing at
const told = [], part = (name, pieces, { drop = [], plain = false, ...how } = {}) => { const welded = pieces.map(p => weld(p, plain)); head.parts[name] = STRAY.map((mm, far) => drop.includes(far) ? null : shape(join(welded.map(p => slim(p, mm * (how.loose?.[far] ?? how.loose ?? 1), { ...how, seams: how.seams || far > 1 }))))); told.push([name, pieces.reduce((n, p) => n + count(p), 0), ...head.parts[name].map(s => s === null ? 0 : head.shapes[s].t)]); };

const Z = N.SIZE, roof = N.roof(), weave = N.weave(), step = N.doorstep(), slipper = sculpt('slipper'), boot = sculpt('boot'), chair = sculpt('chair'), scope = sculpt('telescope');
const onUv1 = m => ({ ...m, uv: m.uv1 }), all = (m, L) => L.map(([x, y, z, t]) => stood(onUv1(m), [x, y, z], t));      // cloth lies by the sculpt's second set of coordinates
export const STAND = { slipper: [[-1.40, 0, 2.62, -7], [-0.80, 0, 2.64, 6]], boot: [[-0.38, 0, 2.66, -5], [-0.14, 0, 2.65, 7]] };
part('yarn', [roof.yarn], { loose: 2 }); part('wall', [N.wall()], { worth: { paint: 90 } }); part('willow', [weave.willow], { loose: 2.6 }); part('wicker', [weave.back]);
part('wood', [front(N.windowRing(), Z.windowAt, 2.115, Z.windowUp), front(N.doorFrame(), Z.doorAt, 2.10), front(N.buttonsDoor(), Z.holeAt, 2.135, Z.holeUp)]);
part('tin', [N.pipe()]); part('stone', [step.stone]); part('door', [N.doorLeaf()], { worth: { paint: 260, form: 30 }, loose: [1, 1, 1, 0.3] }); part('brass', [N.knocker()], { drop: [3] }); part('linen', [N.linen()], { worth: { paint: 60 } }); part('curtain', [N.curtain()], { worth: { paint: 60 } });
part('hers', [N.herYarn(), ...all(slipper.Stitches, STAND.slipper)], { loose: [1.5, 0.9, 1.5, 0.45], plain: true, seams: true }); part('snow', [N.roofSnow(), N.rimSnow(), N.pipeSnow()], { loose: 2.2 });
part('slipper', all(slipper.Felt, STAND.slipper), { seams: true, loose: [0.9, 0.55, 1.8, 1.8], worth: { form: 14 } }); part('slipperWool', all(slipper.Wool, STAND.slipper), { drop: [2, 3], loose: STRAY[0] / STRAY[1] });
part('boot', all(boot.Felt, STAND.boot), { seams: true, loose: [0.9, 0.55, 1.8, 1.8], worth: { form: 14 } }); part('bootStitches', all(boot.Stitches, STAND.boot), { drop: [3], plain: true, seams: true, loose: [1.5, 1, 1.5, 1.5] }); part('bootWool', all(boot.Wool, STAND.boot), { drop: [2, 3], floor: 900, loose: STRAY[0] / STRAY[1] });
part('chair', [onUv1(chair.Wood)]); part('scopeWood', [scope.Wood]);
// the telescope's tube tips as she turns the knob, so everything above its fork is a piece of its own
{ const m = scope.Brass, up = new Map(), key = i => [0, 1, 2].map(j => Math.round(m.pos[i * 3 + j] * 5e3)).join(), top = k => { while (up.has(k) && up.get(k) !== k) k = up.get(k); return k; }, low = new Map();
  for (let t = 0; t < m.idx.length; t += 3) { const a = top(key(m.idx[t])); for (const i of [m.idx[t + 1], m.idx[t + 2]]) { const b = top(key(i)); if (b !== a) up.set(b, a); } }
  for (const i of m.idx) { const k = top(key(i)); low.set(k, Math.min(low.get(k) ?? 9, m.pos[i * 3 + 1])); }
  const half = tube => ({ ...m, idx: Array.from({ length: m.idx.length / 3 }, (_, t) => [...m.idx.slice(t * 3, t * 3 + 3)]).filter(t => low.get(top(key(t[0]))) > 1.32 === tube).flat() }); part('scopeBrass', [half(false)]); part('scopeTube', [half(true)]); }

// What throws the shadow: the whole house as one plain shape with no colour or cloth, so it's one drawing and not thirteen. The
// parts that come and go (her boots, the chairs, the telescope, the door, the leaves) throw their own
{ const bare = m => { const w = weld(m, true), seen = new Map(), P = [], to = []; for (let i = 0; i < w.P.length; i += 3) { const p = [...w.P.subarray(i, i + 3)], id = p.map(x => Math.round(x * 5000)).join(); let v = seen.get(id); if (v === undefined) { seen.set(id, v = P.length / 3); P.push(...p); } to.push(v); } return { P: new Float32Array(P), At: new Float32Array(P.length / 3 * 8), idx: w.idx.map(i => to[i]) }; };
  const cast = [roof.yarn, N.wall(), weave.willow, front(N.windowRing(), Z.windowAt, 2.115, Z.windowUp), front(N.doorFrame(), Z.doorAt, 2.10), N.pipe(), stood(step.stone, [0, -Z.step, 0]), ...all(slipper.Felt, STAND.slipper)].map(bare); head.parts.shade = [6, 12, 12, 30].map(mm => shape(join(cast.map(m => slim(m, mm, { seams: true, worth: { form: 0, paint: 0, cloth: 0 } }))))); told.push(['shadow', cast.reduce((n, m) => n + m.idx.length / 3, 0), ...head.parts.shade.map(s => head.shapes[s].t)]); }

// the moss on the doorstep's edge, all of it one piece
{ let s = 9; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, many = []; for (const [x, y, z, a, side] of step.spots) N.stand(many, [x, y - 0.012, z], [Math.cos(a) * (side ? 0.8 : 0.2), 1, Math.sin(a) * (side ? 0.8 : 0.2)], r() * 6.3, 0.060 + 0.055 * r()); const knob = N.mossKnob(), where = spots(many); head.edge = [[5, 2], [5, 2], [5, 1], [4, 1]].map(([sides, rows]) => shape(domes(knob, sides, rows))); head.edgeAt = where; told.push(['moss edge', count(N.mossKnob()) * where[1], ...head.edge.map(i => head.shapes[i].t * where[1])]); }
// the given strands, one after another, so a roof with n of them is the first part of one piece
STRAY.forEach((mm, far) => { const L = N.STRANDS.map((_, i) => slim(weld(N.strand(i), true), mm * [1.6, 0.6, 1.6, 0.45][far], { seams: true })); let t = 0; head.strands.push({ ends: L.map(m => t += m.idx.length), shape: shape(join(L)) }); }); told.push(['strands', N.STRANDS.reduce((n, _, i) => n + count(N.strand(i)), 0), ...head.strands.map(s => head.shapes[s.shape].t)]);
// loose fibres: each one a single curved blade that ends in a point. Across the garden there are half as many, each twice as thick, and far off half as many again
{ const blade = wide => { const f = N.fibre(), o = { pos: [], nor: [], uv: [], col: [], idx: [] }, mid = (l, k, j, e) => { const a = Math.floor(j), t = j - a, b = Math.min(3, a + 1); return Array.from({ length: k }, (_, i) => l[(a * 2 + e) * k + i] * (1 - t) + l[(b * 2 + e) * k + i] * t); }; for (const j of [0, 1.7]) for (const e of [0, 1]) { const p = mid(f.pos, 3, j, e); p[0] *= wide; o.pos.push(...p); o.nor.push(0, 0.8, 0.6); o.uv.push(...mid(f.uv, 2, j, e)); o.col.push(...mid(f.col, 4, j, e)); } const a = mid(f.pos, 3, 3, 0), b = mid(f.pos, 3, 3, 1); o.pos.push(...a.map((x, i) => (x + b[i]) / 2)); o.nor.push(0, 0.8, 0.6); o.uv.push(...mid(f.uv, 2, 3, 0)); o.col.push(...mid(f.col, 4, 3, 0)); o.idx.push(0, 1, 2, 1, 3, 2, 2, 3, 4); return o; };
  const every = (l, k) => { const out = []; for (let i = 0; i < l.length; i += 16 * k) out.push(...l.slice(i, i + 16)); return out; };
  for (const [k, wide] of [[1, 1.1], [1, 1.1], [2, 1.9], [4, 3.2]]) { const under = every(roof.fuzz, k), top = every(roof.top, k); head.fibres.push({ shape: shape(blade(wide)), spots: spots([...under, ...top]), under: under.length / 16 }); } const n = (roof.fuzz.length + roof.top.length) / 16; told.push(['fibres', n * count(N.fibre()), n * 3, n * 3, Math.ceil(n / 2) * 3, Math.ceil(n / 4) * 3]); }
// each season's leaves and flowers: a few small shapes, and where each copy goes
for (const season of ['spring', 'summer', 'autumn', 'winter']) {
  const d = N.dressing(season), sum = [0, 0, 0, 0, 0]; head.seasons[season] = Object.entries(d.lots).filter(([, l]) => l.length).map(([k, l]) => { let big = 0; for (let i = 0; i < l.length; i += 16) big = Math.max(big, Math.hypot(l[i], l[i + 1], l[i + 2])); const w = weld(d.shapes[k], true), kept = STRAY.map((mm, far) => shape(BEADS[k]?.[far] ? beads(d.shapes[k], BEADS[k][far]) : slim(w, mm * (BEADS[k] ? [6, 3.2, 6, 6][far] : 4), { size: big, floor: Math.min(8, count(d.shapes[k])), seams: true, worth: { cloth: 0 } }))), where = spots(l); sum[0] += count(d.shapes[k]) * where[1]; kept.forEach((s, i) => { sum[i + 1] += head.shapes[s].t * where[1]; }); if (process.env.TELL) console.log(season, k, big.toFixed(2), where[1], count(d.shapes[k]), kept.map(s => head.shapes[s].t).join('/')); return [kept, where, k]; }); told.push([season, ...sum]);
}
if (process.argv[1].endsWith('bake-nest.mjs')) {
  // the telescope keeps the picture it was painted with, the same one for its wood and its brass
  { const b = readFileSync(new URL('assets/nest/telescope.glb', HOME)), l = b.readUInt32LE(12), g = JSON.parse(b.subarray(20, 20 + l)); g.materials.forEach(m => { const v = g.bufferViews[g.images[g.textures[m.pbrMetallicRoughness.baseColorTexture.index].source].bufferView], from = 28 + l + (v.byteOffset || 0); if (m.name === 'Brass') writeFileSync(new URL('assets/nest/garden/telescope.jpg', HOME), b.subarray(from, from + v.byteLength)); }); }
  let j = JSON.stringify(head); j += ' '.repeat((4 - (Buffer.byteLength(j) + 1) % 4) % 4) + '\n'; const out = Buffer.concat([Buffer.from(j), ...blobs]); writeFileSync(new URL('assets/nest/garden/nest.bin', HOME), out);
  console.log('piece'.padEnd(14), 'as made'.padStart(9), 'close'.padStart(8), 'house'.padStart(8), 'across'.padStart(8), 'far'.padStart(8)); for (const [n, ...x] of told) console.log(n.padEnd(14), ...x.map((v, i) => String(Math.round(v)).padStart(i ? 8 : 9)));
  console.log((out.length / 1e6).toFixed(2) + ' MB', createHash('sha256').update(out).digest('hex'));
}
