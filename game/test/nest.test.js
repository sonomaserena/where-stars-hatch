// The Nest in the garden (D-126): the ground it sits in, what each moment shows, the strands on its roof, and Mrs. Birdsong indoors
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { bank as roomBank } from '../../experiments/lookdev-room/nest.js';
import { bank, onStep, MOMENTS, MOST_STRANDS, BOULDERS, ARMCHAIRS, SLIPPERS, strandsOf, addStrand } from '../src/core/nest.js';
import { buildDecor, NEST, HILL, SPRUCE, TREES, BUSHES, OBSTACLES, groundRise, pathDistance, dist, frameAt, upright, RADIUS } from '../src/core/world.js';
import { SPOTS } from '../src/core/songbird.js';
import { v } from '../src/core/math.js';
import { createGame } from '../src/core/game.js';
import { newGarden, migrate } from '../src/core/save.js';
import { CHOICES, cleanChoices, tryoutGarden, toneOf } from '../src/core/tryout.js';
import { SKIN_TONES } from '../src/look/textileRegistry.js';
import { dollTriangles } from '../src/platform/doll.js';

const run = (g, s) => { const out = []; for (let i = 0; i < s * 30; i++) { g.update(1 / 30, {}); out.push(...g.events.splice(0)); } return out; };
const NOW = Date.UTC(2026, 11, 8, 23), play = (nest, extra = {}) => createGame({ garden: newGarden(NOW), now: NOW, seed: 5, nest, ...extra });

test('the ground meets the wall just where it does in the look-dev room', () => {
  for (let a = 0; a < 360; a += 5) for (const r of [1.9, 2.1, 2.25]) { const x = Math.sin(a * Math.PI / 180) * r, z = Math.cos(a * Math.PI / 180) * r; assert.ok(Math.abs(bank(x, z) - roomBank(x, z)) < 0.03, `${a}°, ${r} m`); }
});
test('the planet is only itself past the bank, and flat where she sits', () => {
  for (let a = 0; a < 6.3; a += 0.2) assert.ok(Math.abs(groundRise(NEST.at(Math.sin(a) * 4.7, Math.cos(a) * 4.7))) < 0.005);
  for (const p of [HILL.chair, HILL.otherChair, HILL.talkSpot, HILL.eyepiece]) assert.ok(Math.abs(groundRise(HILL.at(...p))) < 0.03);
  assert.ok(onStep(0.3, 2.7) === 1 && onStep(0.3, 4) === 0);
});
test('a spot in the house’s metres is the same spot on the planet', () => {
  for (const [x, z] of [...BOULDERS, SLIPPERS, [0.3, 5]]) { const [a, b] = NEST.local(NEST.at(x, z)); assert.ok(Math.hypot(a - x, b - z) < 0.03, `${x}, ${z}: ${a}, ${b}`); }
});
test('the armchairs stand where people sit, and Button’s perch is on the back of the empty one', () => {
  assert.deepEqual(ARMCHAIRS.map(c => c[0]), ['chair', 'otherChair']);
  const [, back, [, y, z]] = ARMCHAIRS[1], top = frameAt(HILL.at(HILL.otherChair[0], HILL.otherChair[1] + back + 0.46 * z), 0).o, p = SPOTS.chair.pos;      // the sculpt's back is 1.02 m high, 0.46 m behind its middle
  assert.ok(dist(v.norm(top), v.norm(p)) < 0.06 && Math.abs(v.len(p) - RADIUS - 1.02 * y) < 0.05, 'his feet are on the wood');
});
test('on the doorstep you stand as straight as the door, and by her chairs as you always did', () => {
  assert.ok(v.dot(upright(NEST.at(0.3, 2.8)), NEST.n) > 0.9999);
  for (const p of [HILL.chair, HILL.talkSpot, HILL.eyepiece]) assert.ok(v.dot(upright(HILL.at(...p)), HILL.at(...p)) > 0.9999, p.join());
  let was = null; for (let z = 5; z > 2.6; z -= 0.05) { const up = upright(NEST.at(0.3, z)); if (was) assert.ok(v.dot(up, was) > 0.998, 'no lurch on the way: ' + z); was = up; }
});
test('nothing stands in it, or between her chairs and her door', () => {
  for (const season of ['spring', 'winter']) { buildDecor({ season }); assert.ok(TREES.length > 100 && TREES.length < 140);
    for (const t of [...TREES, ...BUSHES]) { assert.ok(dist(t.n, NEST.n) > 4.95); if (dist(t.n, NEST.n) < 9) { const [x, z] = NEST.local(t.n); assert.ok(!(z > 2 && Math.abs(x) < 3.4), 'in front of the door'); } }
    for (const t of TREES) if (t.n !== SPRUCE.n) assert.ok(pathDistance(t.n) > 1);
    for (const [x, z, k] of BOULDERS) assert.ok(pathDistance(NEST.at(x, z)) > 0.42 * k + 0.5, 'a stone on the path'); }
  assert.ok(OBSTACLES.some(o => dist(o[0], NEST.at(SLIPPERS[0], SLIPPERS[1])) < 0.01));
});
test('while she’s out nothing is lit and nothing smokes, and a shadow means she’s in', () => {
  assert.deepEqual(MOMENTS.out, {});
  for (const m of Object.values(MOMENTS)) { if (!m.home) assert.ok(!m.lit && !m.smoke && !m.shadow && !m.boots); if (m.shadow) assert.ok(m.lit && m.home); if (m.open) assert.ok(!m.boots, 'her boots are on her feet'); }
});
test('friends’ yarn goes in one strand at a time, stays, and stops when the roof is full', () => {
  const g = newGarden(NOW); assert.equal(strandsOf(g), 0);
  for (let i = 1; i <= MOST_STRANDS + 3; i++) assert.equal(addStrand(g), Math.min(i, MOST_STRANDS));
  assert.equal(strandsOf(migrate(1, JSON.parse(JSON.stringify(g)))), MOST_STRANDS);
  const old = newGarden(NOW); delete old.birdsong.strands; assert.equal(strandsOf(migrate(1, old)), 0);
});
test('an ordinary evening finds her outside and the house dark', () => {
  const g = play(''); run(g, 1); const f = g.frame ?? g.update(0, {});
  assert.equal(g.birdsong.home, ''); assert.ok(g.birdsong.targets().some(t => t.id === 'birdsong'));
  if (f?.nest) assert.equal(f.nest.moment, 'out');
});
test('while she’s in she can’t be tapped or talk, and after a wet day she comes out at dusk', () => {
  const g = play('reading'); g.player.auto = null; g.debug.teleport(HILL.at(...HILL.talkSpot));
  const said = run(g, 6); assert.equal(g.birdsong.home, 'reading');
  assert.ok(!said.some(e => e.who === 'birdsong' || e.type === 'say'), 'not a word from her'); assert.ok(!g.birdsong.targets().some(t => t.id === 'birdsong'));
  g.visit.hour = 19.5; run(g, 2); assert.equal(g.birdsong.home, ''); assert.ok(g.birdsong.targets().some(t => t.id === 'birdsong'));
  const asked = play('asked'); asked.visit.hour = 20.5; run(asked, 3); assert.equal(asked.birdsong.home, 'asked', 'an evening she’s asked you in, she stays in');
});
test('every moment, every strand and every skin tone can be picked in the Test room', () => {
  assert.deepEqual(CHOICES.nest[1].map(o => o[0]).filter(Boolean).sort(), Object.keys(MOMENTS).filter(m => m !== 'out').sort());
  assert.equal(CHOICES.strands[1].length, MOST_STRANDS + 1);
  assert.deepEqual(CHOICES.tone[1].map(o => o[0]).sort(), SKIN_TONES.map(t => t[0]).sort());
  for (const [name, dye] of SKIN_TONES) assert.equal(toneOf(name), dye);
  assert.equal(toneOf(cleanChoices({}).tone), '#895537', 'Deep, as the doll has always been');
  assert.equal(strandsOf(tryoutGarden(cleanChoices({ strands: '6' })).garden), 6);
});
test('the dressed doll is the same doll: every triangle and every movement', () => {
  const read = f => new Uint8Array(readFileSync(new URL('../../assets/doll/' + f, import.meta.url))), json = b => JSON.parse(new TextDecoder().decode(b.subarray(20, 20 + new DataView(b.buffer, b.byteOffset).getUint32(12, true))));
  const now = read('h-doll-dressed-r04.glb'), was = read('h-doll-slim-half-light-packed.glb');
  assert.equal(dollTriangles(now), dollTriangles(was)); assert.deepEqual(json(now).animations.map(a => a.name), json(was).animations.map(a => a.name));
  // the blink, the smile and the seat say how far each point moves. One point short, and Safari draws none of the body
  const g = json(now), count = i => g.accessors[i].count; let lists = 0;
  for (const m of g.meshes) for (const p of m.primitives) for (const t of p.targets || []) { lists++; assert.equal(count(t.POSITION), count(p.attributes.POSITION), m.name + ': a movement misses some of the points'); }
  assert.equal(lists, 30, 'five bending pieces, six lists each');
});
