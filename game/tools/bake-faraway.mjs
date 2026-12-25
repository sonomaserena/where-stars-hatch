// Packs everybody in the view from far away (D-122) for the phone, from the same shapes Serena approved in the look-dev room:
//   node tools/bake-faraway.mjs            all of it (about a minute)
//   node tools/bake-faraway.mjs saturn     only that one
// It asks experiments/lookdev-room for each of them, so neither can drift from what she saw. Nothing is redrawn: points are only taken out
// where half a pixel wouldn't show, and loose fibres are fewer and a little wider, as the room does for anything hung far off.
// src/look/farPack.js reads the files. tools/bake-faraway-sky.cjs does the combed wool and the clouds.
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { MeshoptSimplifier as S } from 'meshoptimizer/simplifier';
import { calculateNormals } from 'playcanvas';
import { PLANETS, fibre, clump, stitch } from '../../experiments/lookdev-room/planets.js';
import { grain } from '../../experiments/lookdev-room/company.js';
import { SCENES, homeSky } from '../../experiments/lookdev-room/moments.js';
import { outfit, weld as round } from '../src/look/skyCloths.js';
import { openGrove } from '../src/core/grove.js';
await S.ready;
const HOME = new URL('../../', import.meta.url), OUT = new URL('assets/sky/garden/', HOME), only = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });

// ---------- making a shape lighter ----------
const WORTH = { form: 0.030, paint: 0.070, cloth: 0.10 };      // a normal or a colour that's all wrong counts as moving this far, and cloth that slides counts this much of its slide
function slim(o, err) {
  const seen = new Map(), P = [], At = [], out = [], n = o.pos.length / 3, to = new Uint32Array(n), clamp = x => Math.min(1, Math.max(0, x));
  for (let i = 0; i < n; i++) { const p = [0, 1, 2].map(k => o.pos[i * 3 + k]), a = [...[0, 1, 2].map(k => o.nor[i * 3 + k]), ...[0, 1, 2].map(k => clamp(o.col[i * 4 + k]) ** (1 / 2.2)), o.uv[i * 2] || 0, o.uv[i * 2 + 1] || 0], id = [...p.map(x => Math.round(x * 2e4)), ...a.map((x, k) => Math.round(x * (k < 3 ? 30 : k < 6 ? 100 : 2000)))].join(); let v = seen.get(id); if (v === undefined) { seen.set(id, v = P.length / 3); P.push(...p); At.push(...a); } to[i] = v; }
  for (let t = 0; t < o.idx.length; t += 3) { const [a, b, c] = [0, 1, 2].map(k => to[o.idx[t + k]]); if (a !== b && b !== c && a !== c) out.push(a, b, c); }
  const pos = new Float32Array(P), at = new Float32Array(At), scale = S.getScale(pos, 3), k = 1 / scale, [idx] = S.simplifyWithAttributes(new Uint32Array(out), pos, 3, at, 8, [WORTH.form * k, WORTH.form * k, WORTH.form * k, WORTH.paint * k, WORTH.paint * k, WORTH.paint * k, WORTH.cloth * k, WORTH.cloth * k], null, 0, err * k, ['Permissive']);
  const map = new Map(), m = { pos: [], nor: [], uv: [], col: [], idx: [] }; for (const i of idx) { let v = map.get(i); if (v === undefined) { map.set(i, v = map.size); const a = at.subarray(i * 8, i * 8 + 8); m.pos.push(...pos.subarray(i * 3, i * 3 + 3)); m.nor.push(a[0], a[1], a[2]); m.col.push(a[3], a[4], a[5]); m.uv.push(a[6], a[7]); } m.idx.push(v); } return m;
}
const join = L => { const o = { pos: [], nor: [], uv: [], col: [], idx: [] }; for (const m of L) { const f = o.pos.length / 3; for (const k of ['pos', 'nor', 'uv', 'col']) for (const x of m[k]) o[k].push(x); for (const i of m.idx) o.idx.push(i + f); } return o; };
// a loose fibre: one curved blade of three triangles, ending in a point, on the room's own curve
function blade() {
  const f = fibre(), rows = f.pos.length / 6, o = { pos: [], nor: [], uv: [], col: [], idx: [0, 1, 2, 1, 3, 2, 2, 3, 4] }, mid = (l, k, j, e) => { const a = Math.min(rows - 1, Math.floor(j)), t = j - a, b = Math.min(rows - 1, a + 1); return Array.from({ length: k }, (_, i) => l[(a * 2 + e) * k + i] * (1 - t) + l[(b * 2 + e) * k + i] * t); };
  for (const j of [0, rows * 0.5]) for (const e of [0, 1]) { const p = mid(f.pos, 3, j, e), q = mid(f.pos, 3, j, 1 - e); p[0] += (p[0] - q[0]) * 0.12; o.pos.push(...p); o.nor.push(0, 1, 0); o.uv.push(...mid(f.uv, 2, j, e)); o.col.push(1, 1, 1); }
  const a = mid(f.pos, 3, rows - 1, 0), b = mid(f.pos, 3, rows - 1, 1); o.pos.push(...a.map((x, i) => (x + b[i]) / 2)); o.nor.push(0, 1, 0); o.uv.push(0, 0.1); o.col.push(1, 1, 1); return o;
}
const small = { fibre: () => blade(), clump: () => slim(clump(), 0.10), stitch: () => slim(stitch(), 0.05), grain: () => slim(grain(), 0.05) };
const drawn = {}; for (const k in small) drawn[k] = small[k]();

// ---------- the file ----------
let head, blobs, at;
const push = b => { const u = new Uint8Array(b.buffer, b.byteOffset, b.byteLength), pad = (4 - u.length % 4) % 4; blobs.push(u, new Uint8Array(pad)); const was = at; at += u.length + pad; return was; };
function shape(m) {
  const n = m.pos.length / 3, span = (l, k) => { const lo = Array(k).fill(Infinity), hi = Array(k).fill(-Infinity); l.forEach((x, i) => { lo[i % k] = Math.min(lo[i % k], x); hi[i % k] = Math.max(hi[i % k], x); }); return [lo, hi.map((x, i) => Math.max(1e-6, x - lo[i]))]; }, whole = (l, k, [lo, size]) => Uint16Array.from(l, (x, i) => Math.round((x - lo[i % k]) / size[i % k] * 65535)), box = span(m.pos, 3), cut = span(m.uv, 2);
  const start = push(whole(m.pos, 3, box)); push(whole(m.uv, 2, cut)); push(Int8Array.from(m.nor, x => Math.round(Math.max(-1, Math.min(1, x)) * 127))); push(Uint8Array.from(m.col, x => Math.round(x * 255))); push((n > 65535 ? Uint32Array : Uint16Array).from(m.idx));
  head.shapes.push({ n, t: m.idx.length / 3, at: start, box, cut }); return head.shapes.length - 1;
}
function quatOf(e) {
  const t = e(0, 0) + e(1, 1) + e(2, 2);
  if (t > 0) { const s = 0.5 / Math.sqrt(t + 1); return [(e(2, 1) - e(1, 2)) * s, (e(0, 2) - e(2, 0)) * s, (e(1, 0) - e(0, 1)) * s, 0.25 / s]; }
  if (e(0, 0) > e(1, 1) && e(0, 0) > e(2, 2)) { const s = 2 * Math.sqrt(1 + e(0, 0) - e(1, 1) - e(2, 2)); return [0.25 * s, (e(0, 1) + e(1, 0)) / s, (e(0, 2) + e(2, 0)) / s, (e(2, 1) - e(1, 2)) / s]; }
  if (e(1, 1) > e(2, 2)) { const s = 2 * Math.sqrt(1 + e(1, 1) - e(0, 0) - e(2, 2)); return [(e(0, 1) + e(1, 0)) / s, 0.25 * s, (e(1, 2) + e(2, 1)) / s, (e(0, 2) - e(2, 0)) / s]; }
  const s = 2 * Math.sqrt(1 + e(2, 2) - e(0, 0) - e(1, 1)); return [(e(0, 2) + e(2, 0)) / s, (e(1, 2) + e(2, 1)) / s, 0.25 * s, (e(1, 0) - e(0, 1)) / s];
}
// where each copy goes: place, turn, and how big in each of its three directions. thin: one in how many, each that much wider
function spots(list, thin) {
  const n = Math.ceil(list.length / 16 / thin), P = [], Q = [], K = []; let far = 1e-6, big = 1e-6, askew = 0;
  for (let i = 0; i < n; i++) { const m = i * thin * 16, col = c => [0, 1, 2].map(r => list[m + c * 4 + r]), C = [0, 1, 2].map(col), s = C.map(c => Math.hypot(...c) || 1e-6), U = C.map((c, j) => c.map(x => x / s[j])), det = U[0][0] * (U[1][1] * U[2][2] - U[1][2] * U[2][1]) - U[0][1] * (U[1][0] * U[2][2] - U[1][2] * U[2][0]) + U[0][2] * (U[1][0] * U[2][1] - U[1][1] * U[2][0]);
    if (det < 0) { s[0] = -s[0]; U[0] = U[0].map(x => -x); } if (Math.abs(Math.abs(det) - 1) > 0.02) askew++;
    s[0] *= Math.sqrt(thin); const p = [12, 13, 14].map(k => list[m + k]); P.push(p); Q.push(quatOf((r, c) => U[c][r])); K.push(s); far = Math.max(far, ...p.map(Math.abs)); big = Math.max(big, ...s.map(Math.abs)); }
  if (askew > n * 0.01) throw new Error(askew + ' of ' + n + ' copies are skewed, and the file can’t say so');
  const out = new Int16Array(n * 10); for (let i = 0; i < n; i++) out.set([...P[i].map(x => Math.round(x / far * 32767)), ...Q[i].map(x => Math.round(Math.max(-1, Math.min(1, x)) * 32767)), ...K[i].map(x => Math.round(x / big * 32767))], i * 10);
  return { at: push(out), n, far, big };
}
const told = {};
// groups: as the room makes them. px: how many pixels one of its units is on the phone, close up. thin: one loose fibre in how many.
// leaves: how much rougher the leaves and the snow on them may be, being so many and so small
function pack(name, groups, { px, thin = 1, leaves = 1 }) {
  if (only.length && !only.includes(name)) return; const err = 0.42 / px; head = { shapes: [], small: {}, groups: [] }; blobs = []; at = 0; let tris = 0, was = 0;
  const copy = k => head.small[k] ??= shape(drawn[k]);
  for (const g of groups) {
    const lots = new Map(), by = new Map(), move = Object.fromEntries(['at', 'size', 'turn', 'bob', 'sway', 'breathe', 'swing', 'doze', 'rush', 'wag', 'fly', 'puff', 'idle', 'puffing'].filter(k => g[k] !== undefined).map(k => [k, g[k]])), G = { move, on: g.on ? groups.indexOf(g.on) : -1, pieces: [], lots: [] };
    for (const p of g.pieces) { if (!p.o.idx.length) continue; if (!p.o.nor.length) p.o.nor = calculateNormals(p.o.pos, p.o.idx); if (p.weld ?? !p.whole) round(p.o); was += p.o.idx.length / 3; const m = slim(p.o, p.wears === 'pat' || p.wears === 'white' ? err * leaves : err), key = [p.wears, p.part || '', p.shade === false ? 0 : 1].join('|'); if (!m.idx.length) continue; (by.get(key) || by.set(key, []).get(key)).push(m); }
    for (const [key, L] of by) { const [wears, part, shade] = key.split('|'), m = join(L); tris += m.idx.length / 3 * (shade === '1' ? 2 : 1); G.pieces.push({ wears, ...(part && { part }), shade: +shade, shape: shape(m) }); }
    for (const l of g.lots) if (l.many.length) { const key = [l.wears, l.dye, l.shape].join('|'); (lots.get(key) || lots.set(key, []).get(key)).push(l.many); }
    for (const [key, L] of lots) { const [wears, dye, kind] = key.split('|'), n = kind === 'fibre' ? thin : 1, where = spots(L.length > 1 ? [].concat(...L) : L[0], n); copy(kind); was += L.reduce((a, l) => a + l.length / 16, 0) * { fibre: 8, clump: 48, stitch: 72, grain: 40 }[kind]; tris += where.n * drawn[kind].idx.length / 3; G.lots.push({ wears, dye, kind, ...where }); }
    head.groups.push(G);
  }
  const text = Buffer.from(JSON.stringify(head) + '\n'), pad = Buffer.alloc((4 - text.length % 4) % 4, 32), file = Buffer.concat([pad, text, ...blobs.map(b => Buffer.from(b.buffer, b.byteOffset, b.byteLength))]);
  writeFileSync(new URL(name + '.bin', OUT), file); told[name] = { was: Math.round(was), now: Math.round(tris), drawings: head.groups.reduce((n, g) => n + g.pieces.length + g.lots.length, 0), kB: Math.round(file.length / 1024) };
}
const wanted = (...names) => !only.length || names.some(n => only.includes(n)), seen = L => L.filter(g => !g.sky);

for (const season of ['spring', 'summer', 'autumn', 'winter']) if (wanted('home-' + season)) { const grove = openGrove(new Uint8Array(readFileSync(new URL(`assets/trees/garden/grove-${season}.bin`, HOME)))); pack('home-' + season, seen(SCENES.afar.grow(null, { season, grove })).slice(0, 3), { px: 280, thin: 2, leaves: 2.4 }); }
// one eye that opens, and the lid for when it doesn't
for (const id of Object.keys(PLANETS)) if (wanted(id)) { const { pieces, lots } = outfit(id, PLANETS[id].grow(true)); pack(id, [{ at: [0, 0, 0], pieces, lots }], { px: 170, thin: 2 }); }
if (wanted('moon', 'astronaut')) { const L = seen(SCENES.afar.grow(null, { season: 'spring', grove: null })), [body, wash, them, line] = L.slice(3); pack('moon', [body, wash], { px: 130, thin: 2 }); pack('astronaut', [them, line], { px: 130 }); }
for (const mood of ['leaning', 'across', 'back', 'easy', 'turns']) if (wanted('stars-' + mood)) pack('stars-' + mood, seen(SCENES[mood].grow()), { px: 100, thin: 3 });
if (wanted('moon-asleep', 'astronaut-asleep', 'stars-asleep')) { const [body, wash, rope, them, a, b] = seen(SCENES.asleep.grow(null, { season: 'winter', grove: null })).slice(3); pack('moon-asleep', [body, wash, rope], { px: 130, thin: 2 }); pack('astronaut-asleep', [them], { px: 130, thin: 2 }); pack('stars-asleep', [a, b], { px: 100, thin: 3 }); }
if (wanted('comet')) pack('comet', seen(SCENES.comet.grow()), { px: 70, thin: 2 });
if (wanted('post')) pack('post', seen(SCENES.post.grow()), { px: 90, thin: 4 });
if (wanted('sewn')) pack('sewn', [homeSky()[1]], { px: 60 });
if (Object.keys(told).length) console.table(told);
// what the build checks each file against, after everything else has run:  node tools/bake-faraway.mjs list
if (only[0] === 'list') { const files = {}; for (const f of readdirSync(OUT).sort()) if (/\.(bin|webp)$/.test(f)) files[(f.endsWith('.bin') ? 'far-' : '') + f.replace(/\.\w+$/, '')] = [f, createHash('sha256').update(readFileSync(new URL(f, OUT))).digest('hex')]; writeFileSync(new URL('files.json', OUT), JSON.stringify(files, null, 1) + '\n'); console.log(Object.keys(files).length + ' files'); }
