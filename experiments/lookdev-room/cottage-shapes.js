// The cottage's shopping list: every shape game/src/look/cottageHouse.js asks for by name, and which of the drawings makes it. The look-dev
// room hands these straight over, freshly made. The garden's copy is the same list, baked and packed by game/tools/bake-cottage.mjs. Engine-free.
import * as C from './cottage.js';
import * as In from './cottage-inside.js';
import * as Th from './cottage-things.js';

const once = f => { let x; return () => x ||= f(); }, ends = (m, ...n) => Object.assign(m, { ends: n });
/** Which way the Starpost faces, and how far its door and its flag go. */
export const MAIL = { turn: -16, door: 110, flag: -90 };

// a rug of soft shadow for everything that stands on a floor
const under = () => { const o = { pos: [], nor: [], uv: [], col: [], idx: [] }; for (const [x, y, z, a, b, F] of Th.footprints()) { const n = o.pos.length / 3; for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const s = u * (a + 0.10), t = v * (b + 0.10); o.pos.push(x + F[2] * s + F[0] * t, y, z - F[0] * s + F[2] * t); o.nor.push(0, 1, 0); o.uv.push((u + 1) / 2, (v + 1) / 2); o.col.push(1, 1, 1, 1); } o.idx.push(n, n + 2, n + 1, n, n + 3, n + 2); } return o; };

export function cottageShapes() {
  const rose = once(() => { const r = C.rose(); return { felt: C.hollow(C.aboveCeiling(r.felt)), sew: C.unpicked(r.sew) }; }), rafters = once(() => C.merge(C.rafters(), C.skylights(true))), things = once(Th.furnish), back = [C.SIZE.arc - 0.2, 360.2 - C.SIZE.arc], front = [-C.SIZE.arc, C.SIZE.arc];
  const grown = {}, dressing = s => grown[s] ||= C.dressing(s);
  const parts = {
    shadeBack: () => C.shade('back'), shadeFront: () => C.shade('front'), shadeRoof: () => C.shade('roof'), shadeRoofCut: () => C.cutaway(C.shade('roof')),
    floor: C.floor, stones: C.plinth, back: () => C.wall(...back, true, 'out'), backTop: () => C.wall(...back, false, 'out'), front: () => C.wall(...front, true, 'out'), frontTop: () => C.wall(...front, false, 'out'),
    backWindows: C.backWood, mat: C.mat, pot: C.pot, potStar: C.potStar, footing: C.footing, mailFelt: C.mailFelt, letter: C.letter,
    surround: C.surround, frontWood: C.frontWood, shutters: C.shutters, frontMetal: C.frontMetal, box: C.box, door: C.doorLeaf, doorBrass: C.doorBrass,
    shingles: () => rose().felt, shinglesCut: () => C.cutaway(rose().felt), stitch: () => C.stitch(), stitchCut: () => C.stitch(), stitchFar: () => C.stitch(true), rafters, raftersCut: () => C.merge(C.cutaway(rafters(), 0.45), C.cutEdge()),
    cheeks: () => C.hollow(C.aboveCeiling(C.cheeks())), chimney: () => C.aboveCeiling(C.chimney()), flashing: () => C.aboveCeiling(C.flashing()), drifts: C.drifts,
    panesFront: () => C.panes(['companion', 'arched']), panesBack: () => C.panes(['stained', 'kitchen', 'washroom']), panesRoof: () => C.panes(['-151', '152']), lanternGlass: C.lanternGlass,
    // the rooms. `ends`: how much of a part is drawn with the front wall away, then with it there
    deck: () => C.merge(In.deck(), Th.hatch()), loft: () => { const stays = C.merge(In.loft(), In.stair(), In.lintel(), In.trim(false)), all = C.merge(stays, In.trim(true)); return ends(all, stays.idx.length, all.idx.length); }, hearth: In.hearth,
    plaster: () => { const stays = C.merge(In.plaster(), C.wall(C.SIZE.arc, 360 - C.SIZE.arc, false, 'in')), all = C.merge(stays, C.wall(-C.SIZE.arc - 0.4, C.SIZE.arc + 0.4, false, 'in')); return ends(all, stays.idx.length, all.idx.length); },
    glass: () => { const stays = In.lookingOut(['stained', 'kitchen', 'washroom']), all = C.merge(stays, In.lookingOut(['companion', 'arched'])); return ends(all, stays.idx.length, all.idx.length); }, skylight: () => C.skylights(false),
    washDoor: In.washDoor, nookDoor: In.nookDoor, nookMirror: In.nookMirror, medallion: () => C.merge(In.medallion(), In.hook()), moons: Th.moons, fish: () => Th.single('fish', 'wool'), pendulum: () => Th.single('pendulum', 'brass'), tuck: Th.tuck, under, blocks: Th.blocks,
  };
  // the furniture, by cloth: what a caller at the door sees, then what's there with the front wall away, then all of it
  for (const k of Th.CLOTHS) parts['things-' + k] = () => { const { lots, runs } = things(); if (k !== 'brass') return ends(lots[k], ...runs[k]); const base = C.merge(In.metal(), C.potStar()); return ends(C.merge(base, lots.brass), ...runs.brass.map(n => n + base.idx.length)); };
  for (const s of ['spring', 'summer', 'autumn', 'winter']) { for (const k of ['base', 'front', 'roof']) parts[`${s}-${k}`] = () => { const m = dressing(s)[k]; return m?.idx.length ? m : null; }; parts[s + '-roofCut'] = () => { const m = dressing(s).roof; return m?.idx.length ? C.cutaway(m) : null; }; }
  const { at, z, swing } = In.WASH_HINGE, nook = In.NOOK_HINGE;
  return {
    names: Object.keys(parts), part: name => { const m = parts[name]?.(); return m?.idx?.length ? m : null; }, many: name => name === 'stitches' ? rose().sew : C.cutStitches(rose().sew),
    spec: { up: C.SIZE.step, joints: C.JOINTS, states: C.STATES, roundAt: C.SIZE.roundAt, lantern: C.lanternAt, smoke: C.smokeFrom, mail: MAIL, post: C.POST, wash: { at, z, swing }, nook: { at: nook.at, z: nook.z, swing: nook.swing }, glows: Th.GLOWS, swing: { at: Th.SWING.at, z: Th.SWING.z }, fish: Th.FISH, bed: Th.TUCK,
      growth: { spring: ['base', 'front', 'roof'], summer: ['base', 'front', 'roof'], autumn: ['base', 'front', 'roof'], winter: ['base', 'front', 'roof'] } },
  };
}
