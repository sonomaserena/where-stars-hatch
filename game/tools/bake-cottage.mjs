// Packs the cottage Serena accepted in the look-dev room (D-134) for the garden, into assets/cottage/garden:
//   node tools/bake-cottage.mjs            (after any of the drawings in cottage-sources.mjs change)
// It's the room's own list of shapes (experiments/lookdev-room/cottage-shapes.js), so the garden can't drift from what she saw. Nothing is
// redrawn: points are only taken out where the surface, its colour and its cloth stay put without them. Three kinds of file: the outside
// in four weights, each season's growth in the same four, and the rooms in one, which are only fetched when somebody's near the door.
// It also writes src/core/cottagePlan.js: the sizes, the stairs and the furniture's places, for walking about in.
import { mkdirSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import * as C from '../../experiments/lookdev-room/cottage.js';
import * as In from '../../experiments/lookdev-room/cottage-inside.js';
import * as Th from '../../experiments/lookdev-room/cottage-things.js';
import { cottageShapes } from '../../experiments/lookdev-room/cottage-shapes.js';
import { weld, slim, join, count, parcel } from './packing.mjs';
import { stamp } from './cottage-sources.mjs';
const HOME = new URL('../../', import.meta.url), S = cottageShapes(), from = stamp(), tidy = x => JSON.parse(JSON.stringify(x, (_, v) => typeof v === 'number' ? Math.round(v * 1e5) / 1e5 : v));

// ---------- the plan ----------
const wall = C.wallAt(0.9) - C.SIZE.thick, plan = tidy({
  from, up: C.SIZE.step, across: C.SIZE.across, wall, door: C.SIZE.door, front: C.SIZE.wall, thick: C.SIZE.thick, eave: C.SIZE.eave, high: C.SIZE.high, arc: C.SIZE.arc, porch: C.PORCH, flags: C.FLAGS, pot: C.POT, mat: C.MAT, post: C.POST, box: { deg: C.OPENINGS.find(o => o.id === 'companion').at, up: C.OPENINGS.find(o => o.id === 'companion').up },
  loft: In.LOFT, edge: { from: -3.2, step: 0.1, z: Array.from({ length: 65 }, (_, i) => In.edgeAt(-3.2 + i * 0.1)) }, steps: In.STEPS, walk: In.WALK, wash: { ...In.WASH, door: In.DOOR }, hearth: { r: In.HEARTH.r, slab: In.HEARTH.slab },
  stands: Th.PLACES.filter(p => p[3]).map(([what, F, run, foot]) => ({ what, at: F.o, z: F.z, foot, run })), spec: S.spec,
});
writeFileSync(new URL('game/src/core/cottagePlan.js', HOME), '// Written by tools/bake-cottage.mjs from the look-dev room’s drawings of the cottage. Don’t edit it: change the drawing and bake again.\nexport const PLAN = ' + JSON.stringify(plan).replace(/,"(up|loft|steps|walk|wash|hearth|stands|spec)":/g, ',\n  "$1":') + ';\n');
const { ground, bare } = await import('../src/core/cottageLot.js'), { RADIUS } = await import('../src/core/world.js'), G = -C.SIZE.step;
const drop = (x, z) => C.onPorch(x, z) === G ? ground(x, z, bare(x, z, RADIUS)) : 0;      // how far the garden's ground is under the room's flat lawn

// ---------- the files ----------
const STRAY = [1.3, 3, 5, 22];                                 // how far a surface may move, in mm: close by, with the whole house in view, across the garden, far off
const told = [], listed = {}, file = name => { const head = { from, parts: {}, many: {}, lots: {} }, p = parcel(head); return { head, ...p, write() { mkdirSync(new URL('assets/cottage/garden/', HOME), { recursive: true }); const b = p.bytes(); writeFileSync(new URL(`assets/cottage/garden/${name}.bin`, HOME), b); listed[name] = [name + '.bin', createHash('sha256').update(b).digest('hex')]; console.log(`${name}.bin`, listed[name][1], (b.length / 1e6).toFixed(2) + ' MB'); } }; };
const say = (name, made, L) => { if (process.env.TELL) told.push([name, made, ...L]); };

// the outside
{ const f = file('cottage'), at = (name, { drop: gone = [], ground: low = false, loose = 1, ...how } = {}) => {
    let m = S.part(name); if (low) { m = { ...m, pos: m.pos.slice() }; for (let i = 0; i < m.pos.length; i += 3) if (m.pos[i + 1] < G + low) m.pos[i + 1] += drop(m.pos[i], m.pos[i + 2]); }
    const w = weld(m, how.plain); f.head.parts[name] = STRAY.map((mm, far) => gone.includes(far) ? null : f.shape(slim(w, mm * (loose[far] ?? loose), { ...how, seams: how.seams || far > 1 }))); say(name, count(m), f.head.parts[name].map(s => s === null ? 0 : f.head.shapes[s].t)); };
  at('shingles', { loose: [1.2, 1.4, 2.2, 1.5] }); at('stones', { ground: 0.06, loose: [1.2, 1.4, 2.4, 1.3] }); at('back', { loose: 1.4, worth: { paint: 60 } }); at('front', { loose: 1.4, worth: { paint: 60 } }); at('rafters', { loose: [1.2, 1.4, 1.6, 0.8] }); at('chimney', { loose: [1.2, 1.4, 2.2, 1.2] });
  for (const k of ['frontWood', 'surround', 'shutters', 'door', 'backWindows', 'cheeks', 'pot', 'drifts', 'box']) at(k); for (const k of ['frontMetal', 'doorBrass', 'flashing']) at(k, { loose: [0.8, 0.9, 1.2, 0.6] }); at('potStar', { drop: [3] }); at('mat', { drop: [3], loose: 1.5 }); at('mailFelt', { drop: [3], loose: 1.5 }); at('footing', { loose: 1.3 }); at('letter', { drop: [2, 3] }); at('floor', { drop: [2, 3] });
  for (const k of ['panesFront', 'panesBack', 'panesRoof', 'lanternGlass']) f.head.parts[k] = [f.shape(S.part(k))]; for (const k of ['shadeBack', 'shadeFront', 'shadeRoof']) f.head.parts[k] = [f.shape(slim(S.part(k), 12, { worth: { form: 1, paint: 0, cloth: 0 }, seams: true }))];
  f.head.parts.stitch = [f.shape(S.part('stitch')), f.shape(S.part('stitchFar')), f.shape(S.part('stitchFar')), null]; f.head.many.stitches = f.placed(S.many('stitches')); f.write(); }

// each season's leaves and flowers: a few small shapes, and where each copy goes.
for (const season of ['spring', 'summer', 'autumn', 'winter']) {
  const f = file('cottage-' + season), d = C.dressing(season, true);
  for (const [k, lots] of Object.entries(d.lots)) f.head.lots[k] = Object.entries(lots).filter(([, l]) => l.length).map(([what, l]) => {
    const each = Array.from({ length: l.length / 16 }, (_, i) => l.slice(i * 16, i * 16 + 16)); if (k === 'base') for (const m of each) m[13] += drop(m[12], m[14]);
    const big = Math.max(...each.map(m => Math.hypot(m[0], m[1], m[2]))), w = weld(d.shapes[what], true), kept = STRAY.map((mm, far) => f.shape(slim(w, mm * [2.4, 3, 3.4, 1.6][far], { size: big, floor: Math.min(6, count(d.shapes[what])), seams: true, worth: { cloth: 0 } }))); say(`${season} ${k} ${what} x${each.length}`, count(d.shapes[what]) * each.length, kept.map(s => f.head.shapes[s].t * each.length)); return [kept, f.spots(each.flat())];
  }); f.write(); }

// the rooms. A piece that's drawn in part keeps its parts apart: `ends` says how much of it to draw
{ const f = file('cottage-inside'), Z = f.head; Z.ends = {}; const one = (name, mm = 1, how = {}) => {
    const m = S.part(name); if (!m) return; let last = 0; const L = (m.ends || [m.idx.length]).map(e => { const s = last === e ? null : slim({ ...m, idx: m.idx.slice(last, e) }, mm, how); last = e; return s; }), all = join(L.filter(Boolean)); let n = 0; Z.parts[name] = [f.shape(all)]; if (m.ends) Z.ends[name] = L.map(s => n += s ? s.idx.length : 0); say(name, count(m), [count(all)]); };
  for (const k of ['deck', 'loft', 'hearth', 'washDoor', 'nookDoor', 'medallion', 'moons', 'fish', 'pendulum']) one(k); one('plaster', 1.6, { worth: { paint: 60 } }); one('nookMirror', 0.7); one('tuck', 0.35); for (const k of Th.CLOTHS) one('things-' + k, k === 'wood' ? 0.05 : 0.35); for (const k of ['glass', 'skylight', 'under']) Z.parts[k] = [f.shape(S.part(k))]; { const g = S.part('glass'); Z.ends.glass = g.ends; } one('blocks', 14, { worth: { form: 1, paint: 0, cloth: 0 }, seams: true });
  one('shinglesCut', 2); one('raftersCut', 2); one('backTop', 2, { worth: { paint: 60 } }); one('frontTop', 2, { worth: { paint: 60 } }); one('shadeRoofCut', 12, { worth: { form: 1, paint: 0, cloth: 0 }, seams: true }); Z.parts.stitchCut = [f.shape(S.part('stitchFar'))]; Z.many.stitchesCut = f.placed(S.many('stitchesCut')); f.write(); }
// what each file has to be, for build.mjs
writeFileSync(new URL('assets/cottage/garden/files.json', HOME), JSON.stringify(listed, null, 1) + '\n');
if (told.length) { console.log('piece'.padEnd(30), 'as made'.padStart(9), 'close'.padStart(8), 'house'.padStart(8), 'across'.padStart(8), 'far'.padStart(8)); const sum = [0, 0, 0, 0, 0]; for (const [n, ...x] of told) console.log(n.padEnd(30), ...x.map((v, i) => String(Math.round(v)).padStart(i ? 8 : 9))); }
