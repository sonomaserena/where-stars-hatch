// Bakes the trees and bushes Serena approved in the look-dev room (D-114, D-115) into small files for the garden, one a season:
//   node tools/bake-trees.mjs            (after experiments/tree-sculpts/garden_props.py, if the lantern, stone or mushrooms changed)
// They're grown by the room's own recipe (experiments/lookdev-room/trees.js), so the garden can't drift from what she saw. Here each
// one is only made lighter, four times: for standing beside, a few steps off, across the garden, and the whole planet seen from above. Every spray of leaves stays where it was.
// src/core/grove.js reads the file. It holds a few small shapes and a list of where each one goes, so a season is well under 2 MB.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { MeshoptSimplifier as S } from 'meshoptimizer/simplifier';
import { PLANTS as ALL, CONES, burst, pinecone, growPlant, readTrunk } from '../../experiments/lookdev-room/trees.js';
import { KIND, SIZES } from '../src/core/grove.js';
import { RADIUS } from '../src/core/world.js';
await S.ready;
const A = new URL('../../assets/trees/', import.meta.url).pathname, bytesOf = f => { const b = readFileSync(A + f); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); };

// one point for each place, facing and colour: the room's points are split where its cloth is cut, and there's no cloth pattern here
function weld({ pos, nor, col, idx }) {
  const seen = new Map(), P = [], At = [], out = [], n = pos.length / 3, to = new Uint32Array(n);
  for (let i = 0; i < n; i++) { const p = [0, 1, 2].map(k => pos[i * 3 + k]), m = [0, 1, 2].map(k => nor[i * 3 + k]), c = [0, 1, 2].map(k => Math.min(1, Math.max(0, col[i * 4 + k])) ** (1 / 2.2)), id = [...p.map(x => Math.round(x * 1e5)), ...m.map(x => Math.round(x * 12)), ...c.map(x => Math.round(x * 60))].join(); let v = seen.get(id); if (v === undefined) { seen.set(id, v = P.length / 3); P.push(...p); At.push(...m, ...c); } to[i] = v; }
  for (let t = 0; t < idx.length; t += 3) { const a = to[idx[t]], b = to[idx[t + 1]], c = to[idx[t + 2]]; if (a !== b && b !== c && a !== c) out.push(a, b, c); }
  return { P: new Float32Array(P), At: new Float32Array(At), idx: new Uint32Array(out) };
}
// form: how much its roundness counts, and paint its colours, against its outline. A leaf is nearly all outline
function slim(w, triangles, form = 0.25, paint = 0.6) {
  const [idx] = S.simplifyWithAttributes(w.idx, w.P, 3, w.At, 6, [form, form, form, paint, paint, paint], null, Math.min(w.idx.length, Math.round(triangles) * 3), 1, ['Permissive']);
  const map = new Map(), P = [], At = [], out = []; for (const i of idx) { let v = map.get(i); if (v === undefined) { map.set(i, v = P.length / 3); P.push(...w.P.subarray(i * 3, i * 3 + 3)); At.push(...w.At.subarray(i * 6, i * 6 + 6)); } out.push(v); }
  if (P.length / 3 > 65535) throw new Error('too many points'); return { P, At, idx: out };
}
const props = Object.fromEntries(['lantern', 'stone', 'mushrooms'].map(name => {
  const b = bytesOf('garden/' + name + '.bin'), u = new Uint8Array(b), k = u.indexOf(10) + 1, h = JSON.parse(new TextDecoder().decode(u.subarray(0, k))); let at = k;
  return [name, h.parts.map(p => { const take = (T, n) => { const a = new T(b.slice(at, at + n * T.BYTES_PER_ELEMENT)); at += a.byteLength; return a; }, pos = take(Int16Array, p.points * 3), nor = take(Int8Array, p.points * 3), c = take(Uint8Array, p.points * 3); if ((at - k) % 2) at++; const idx = take(Uint16Array, p.triangles * 3), col = []; for (let i = 0; i < p.points; i++) col.push(...[0, 1, 2].map(j => (c[i * 3 + j] / 255) ** 2.2), 1);
    return { glass: p.part === 'Glass', mesh: { pos: Array.from(pos, x => x / 16000), nor: Array.from(nor, x => x / 127), col, idx: [...idx] } }; })];
}));
const FOOT = { whispering: { stone: [[-0.365, 0.175, 0.115, 12]], mushrooms: [[0.335, 0.205, 0.085, 10], [-0.17, 0.29, 0.062, 200]] } };      // as in trees-in-room.js
// how many triangles each part keeps: beside you, a few steps off, across the garden, from above
// The roots go flat into one another long before the bark looks plain, so a trunk keeps more than it seems to need
const KEEP = { trunk: [7000, 4200, 2600, 700], wood: [5200, 2800, 1400, 420], whips: [4200, 2200, 1100, 340], snow: [7000, 4200, 2200, 600], shrubWood: [900, 400, 160, 60], crown: [6500, 4200, 2600, 1300], drifts: [12500, 7500, 3800, 1000] };
const shapeKeep = (n, name, shrub) => name === 'pat' ? [40, 28, 18, 6] : name === 'drop' ? [12, 8, 6, 4] : name === 'stitch' ? [10, 6, 2, 1] : ['apple', 'green', 'red', 'white'].includes(name) ? (name === 'apple' ? [70, 48, 16, 8] : [44, 20, 8, 4]) : n > 100 ? [100, 58, 30, 8] : n > 50 ? [36, 24, 14, 6] : n > 40 ? [26, 16, 9, 4] : [12, 8, 6, 3];

function quatOf(m, i, size) {      // columns of a turned and scaled square, as four numbers
  const e = (r, c) => m[i + c * 4 + r] / size, t = e(0, 0) + e(1, 1) + e(2, 2); let x, y, z, w;
  if (t > 0) { const s = 0.5 / Math.sqrt(t + 1); w = 0.25 / s; x = (e(2, 1) - e(1, 2)) * s; y = (e(0, 2) - e(2, 0)) * s; z = (e(1, 0) - e(0, 1)) * s; }
  else if (e(0, 0) > e(1, 1) && e(0, 0) > e(2, 2)) { const s = 2 * Math.sqrt(1 + e(0, 0) - e(1, 1) - e(2, 2)); w = (e(2, 1) - e(1, 2)) / s; x = 0.25 * s; y = (e(0, 1) + e(1, 0)) / s; z = (e(0, 2) + e(2, 0)) / s; }
  else if (e(1, 1) > e(2, 2)) { const s = 2 * Math.sqrt(1 + e(1, 1) - e(0, 0) - e(2, 2)); w = (e(0, 2) - e(2, 0)) / s; x = (e(0, 1) + e(1, 0)) / s; y = 0.25 * s; z = (e(1, 2) + e(2, 1)) / s; }
  else { const s = 2 * Math.sqrt(1 + e(2, 2) - e(0, 0) - e(1, 1)); w = (e(1, 0) - e(0, 1)) / s; x = (e(0, 2) + e(2, 0)) / s; y = (e(1, 2) + e(2, 1)) / s; z = 0.25 * s; }
  return [x, y, z, w];
}
const spin = (deg, s, p) => { const a = deg * Math.PI / 180, c = Math.cos(a) * s, n = Math.sin(a) * s; return [c, 0, -n, 0, 0, s, 0, 0, n, 0, c, 0, ...p, 1]; };

// The room's floor is flat and the planet isn't: a tree with wide roots stood on its own saucer of moss, out over the curve. So its
// foot is bent to the ground it'll have, and the moss between the roots goes under, where the garden's own grass is
const ease = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, SINK = { whispering: 0.022 };
// A Mitten Spruce's boughs come down nearly to its roots. They're cloth and stay where they are, so the needles, stitches, snow and cones on
// them must too, or they slide off: only what's below the lowest mitten follows the ground
const sewn = (id, y) => y > 0.165 && PLANTS[id]?.pads === 'mittens';
const curve = id => (SIZES[id].least + SIZES[id].tall) / 2 / RADIUS, drop = (id, x, y, z, sink = SINK[id] || 0) => { const r = Math.hypot(x, z); return (r * r * curve(id) / 2 + sink * ease(0.22, 0.45, r)) * (1 - ease(0.12, 0.34, y)); };
function settle(id, m, loose) {
  const pos = Array.from(m.pos), nor = Array.from(m.nor), k = curve(id);
  for (let i = 0; i < pos.length / 3; i++) {
    if (loose && sewn(id, pos[i * 3 + 1])) continue;
    const [x, y, z] = pos.slice(i * 3, i * 3 + 3), [a, b, c] = nor.slice(i * 3, i * 3 + 3), low = 1 - ease(0.12, 0.34, y), [r, g] = [m.col[i * 4], m.col[i * 4 + 1]];
    const moss = SINK[id] ? ease(0.95, 1.05, g / (r + 1e-6)) * ease(0.45, 0.8, b) * ease(0.18, 0.32, Math.hypot(x, z)) * (1 - ease(0.05, 0.12, y)) : 0;
    pos[i * 3 + 1] = y - drop(id, x, y, z) - 0.05 * moss; const n = [a + b * x * k * low, b, c + b * z * k * low], l = Math.hypot(...n) || 1; for (let j = 0; j < 3; j++) nor[i * 3 + j] = n[j] / l;
  }
  return { ...m, pos, nor };
}
const settled = (id, list, sink) => { const out = Array.from(list); for (let i = 0; i < out.length; i += 16) if (!sewn(id, out[i + 13])) out[i + 13] -= drop(id, out[i + 12], out[i + 13], out[i + 14], sink); return out; };

// The Mitten Spruce (D-121) is fur all over, thousands of tufts of it. Farther off a tuft has fewer blades, each one wider, so it stays as thick
const PLANTS = ALL, NEEDLES = ['dark', 'main', 'light', 'rust'], BLADES = [[8, 1.8], [5, 2.5], [2, 4.6], [1, 6.5]];
// the same for its new growth in spring: fewer soft fingers, each one fatter
const SOFT = [[0, 0.045], [0.72, 0.074], [1, 0.026]], BURSTS = [[27, 3, 1.15, SOFT], [17, 3, 1.35, SOFT], [9, 3, 1.9, SOFT], [4, 3, 2.7, SOFT]];
// and its cones keep every row of scales between the cord and the tip, or they'd hang from nothing
const SCALES = [[7, 7], [6, 5], [5, 4], [3, 3]];
const tuft = (m, [n, wide]) => { const out = { pos: [], nor: [], col: [], idx: [] }, all = m.idx.length / 3; for (let b = 0; b < n; b++) { const k = Math.floor((b + 0.5) * all / n) * 3, p = [0, 1, 2].map(j => m.pos.slice((k + j) * 3, (k + j) * 3 + 3)), mid = [0, 1, 2].map(j => (p[0][j] + p[1][j]) / 2); for (let j = 0; j < 3; j++) { out.pos.push(...(j < 2 ? p[j].map((x, i) => mid[i] + (x - mid[i]) * wide) : p[j])); out.nor.push(...m.nor.slice((k + j) * 3, (k + j) * 3 + 3)); out.col.push(...m.col.slice((k + j) * 4, (k + j) * 4 + 4)); } out.idx.push(b * 3, b * 3 + 1, b * 3 + 2); } return out; };
const files = {};
for (const season of ['spring', 'summer', 'autumn', 'winter']) {
  const head = { season, shapes: [], plants: {} }, blobs = []; let at = 0;
  const push = b => { const u = new Uint8Array(b.buffer, b.byteOffset, b.byteLength), pad = u.length % 4 ? 4 - u.length % 4 : 0; blobs.push(u, new Uint8Array(pad)); const was = at; at += u.length + pad; return was; };
  const shape = (m, kind) => { const n = m.P.length / 3, start = push(Int16Array.from(m.P, x => Math.round(Math.max(-2, Math.min(2, x)) * 16000))); push(Int8Array.from(m.At.flatMap((_, i) => i % 6 === 0 ? [...m.At.slice(i, i + 3)] : []), x => Math.round(Math.max(-1, Math.min(1, x)) * 127))); push(Uint8Array.from(m.At.flatMap((_, i) => i % 6 === 0 ? [...m.At.slice(i + 3, i + 6)] : []), x => Math.round(Math.max(0, Math.min(1, x)) * 255))); push(Uint16Array.from(m.idx)); head.shapes.push([n, m.idx.length / 3, start, KIND[kind]]); return head.shapes.length - 1; };
  const each = (mesh, keep, kind, form, paint) => { const w = weld(mesh); return keep.map(n => shape(slim(w, n, form, paint), kind)); };
  const spots = list => { const n = list.length / 16, out = new Int16Array(n * 8); for (let i = 0; i < n; i++) { const m = i * 16, s = Math.hypot(list[m], list[m + 1], list[m + 2]), q = quatOf(list, m, s); out.set([...[0, 1, 2].map(k => Math.round(list[m + 12 + k] * 16000)), ...q.map(x => Math.round(x * 32767)), Math.round(s * 32000)], i * 8); } return [push(out), n]; };
  for (const [id, P] of Object.entries(PLANTS)) {
    const g = growPlant(id, season, P.shrub ? null : readTrunk(bytesOf(P.sheet.slice(0, 3) + '-trunk.bin'))), one = head.plants[id] = { high: P.high, still: [], lots: [], lights: [], lamps: [] };
    if (!P.shrub) { for (const part of ['trunk', 'snow']) if (g[part]) g[part] = settle(id, g[part], part === 'snow'); for (const k in g.lots) g.lots[k] = settled(id, g.lots[k]); }
    for (const [part, kind] of [['trunk', 'wood'], ['wood', 'wood'], ['whips', 'wood'], ['crown', 'felt'], ['snow', 'snow']]) if (g[part]) one.still.push(each(g[part], KEEP[P.shrub && part === 'wood' ? 'shrubWood' : part === 'snow' && P.pads === 'mittens' ? 'drifts' : part], kind, ...(part === 'trunk' ? [0.06, 0.12] : part === 'snow' ? [0.08, 0.05] : [])));
    for (const [k, l] of Object.entries(g.lots)) if (l.length) { const m = g.shapes[k]; const own = P.pads !== 'mittens' ? null : NEEDLES.includes(k) ? BLADES.map(b => tuft(m, b)) : k === 'fresh' ? BURSTS.map(b => burst(...b)) : k === 'cone' ? SCALES.map(b => pinecone(season === 'summer' ? CONES.green : CONES.ripe, ...b)) : null; if (own) { one.lots.push([...own.map(o => { const w = weld(o); return shape({ P: [...w.P], At: [...w.At], idx: [...w.idx] }, 'felt'); }), ...spots(l)]); continue; } one.lots.push([...each(m, shapeKeep(m.idx.length / 3, k, P.shrub), k === 'pat' ? 'snow' : k === 'drop' ? 'ice' : 'felt', 0.03, 0.08), ...spots(l)]); }
    for (const [name, list] of Object.entries(FOOT[id] || {})) if (name === 'stone' || season !== 'winter') for (const p of props[name]) one.lots.push([...each(p.mesh, name === 'stone' ? [700, 300, 120, 40] : [1000, 400, 160, 40], 'stone'), ...spots(settled(id, list.flatMap(([x, z, s, t]) => spin(t, s, [x, -0.008, z])), 0))]);
    if (g.hung) { const { kind, size, lamps, cords, lots, shapes } = g.hung, whole = spin(0, 1, [0, 0, 0]); one.lights.push([...each(cords, [260], 'wood'), ...spots(whole)]); for (const k in shapes) one.lights.push([...each(shapes[k], k === 'glass' ? [220] : [110], k === 'glass' ? 'glass' : 'brass'), ...spots(lots[k])]);
      if (kind === 'star') for (const p of props.lantern) one.lights.push([...each(p.mesh, p.glass ? [90] : [1500], p.glass ? 'glass' : 'brass'), ...spots(lamps.flatMap(l => spin(l.turn, size / 1.87, l.p)))]); one.lamps = lamps.map(({ p }) => [p[0], p[1] - size * 0.62, p[2], size].map(x => +x.toFixed(4))); }
  }
  let j = JSON.stringify(head); j += ' '.repeat((4 - (j.length + 1) % 4) % 4) + '\n'; const out = Buffer.concat([Buffer.from(j), ...blobs]); writeFileSync(A + 'garden/grove-' + season + '.bin', out);
  const count = (id, lod) => { const p = head.plants[id], t = s => head.shapes[s][1]; return p.still.reduce((n, s) => n + t(s[lod]), 0) + p.lots.reduce((n, l) => n + t(l[lod]) * l[5], 0); };
  console.log(season, (out.length / 1e6).toFixed(2) + ' MB', createHash('sha256').update(out).digest('hex'), Object.keys(PLANTS).map(id => id + ' ' + [0, 1, 2, 3].map(k => count(id, k)).join('/')).join(', '));
}
