// The Angler in winter (CH-01, build plan 2.14 B): one unbroken line, a round of his own, and clothes that only the hosted game carries
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LINE, ROUND, coil, lapLine, lineTube } from '../src/core/lap-line.js';
import { LAP_BEATS, lapMoment, ROOM } from '../src/core/angler.js';
import { createGame } from '../src/core/game.js';
import { newGarden } from '../src/core/save.js';
import { CHOICES } from '../src/core/tryout.js';
import { FEATURES, optionsFor } from '../src/core/live-tests.js';
import { v } from '../src/core/math.js';
import { readGlb } from '../src/core/creatures.js';

const glb = n => readGlb(readFileSync(new URL('../../assets/residents/light/' + n, import.meta.url)));
function winter(options = {}) {
  const garden = newGarden(); garden.visits = 2; garden.angler.met = true;
  return createGame({ garden, season: 'winter', start: 'dock', ...options });
}
const tick = (g, seconds = .05) => { for (let i = 0; i < Math.round(seconds * 20); i++) g.update(.05, {}); return g.frame.angler; };

test('the line is one length from mitten to mitten, wherever the hands go', () => {
  const still = coil(); let before;
  for (let i = 0; i <= 200; i++) {
    const a = i / 200, L = v.lerp([.12, .62, .30], [.52, .40, -.1], a), R = v.add([-.126, .618, .302], [0, .16 * a, 0]), path = lapLine({ L, R }, [0, 0, 0], still);
    for (let k = 1; k < path.length; k++) assert.ok(v.len(v.sub(path[k], path[k - 1])) < .05, 'a gap at ' + k);
    assert.ok(path.flat().every(Number.isFinite));
    if (before) assert.ok(Math.max(...path.map((p, k) => v.len(v.sub(p, before[k])))) < .02, 'it jumps');
    before = path;
  }
  // the hand that went off to the bench has let go, and the line lies in his lap
  assert.ok(v.len(v.sub(before[0], LINE.coil)) < .2);
  // the same mesh, moved
  const tube = lineTube(before), { indices } = tube; assert.equal(lineTube(still.concat(before.slice(still.length)), tube).indices, indices);
});

test('left alone he goes round, and being spoken to brings his hands to rest', () => {
  const g = winter(); tick(g, 1);
  for (let i = 0; i < 400 && g.frame.angler.lap.clip !== 'Lap'; i++) tick(g);
  const a = g.frame.angler; assert.equal(a.lap.clip, 'Lap'); assert.equal(a.clip, 'Sit'); assert.equal(a.fishing, false); assert.equal(g.frame.rod, null);
  const at = a.lap.at; tick(g, 1); assert.ok(Math.abs(g.frame.angler.lap.at - at - 1) < .01);
  g.speak({ who: 'angler', letters: 30 }); assert.equal(tick(g, .1).lap.clip, 'LapRest');
  g.spoken(); for (let i = 0; i < 400 && g.frame.angler.lap.clip !== 'Lap'; i++) tick(g);
  assert.ok(g.frame.angler.lap.at < .2, 'from the beginning');
});

test('making room keeps its own clock, and only winter has a lap line', () => {
  assert.deepEqual(lapMoment({ clip: 'MakeRoom', at: 1.5, t: 7, heeding: true }), { clip: 'LapRoom', at: 1.5 });
  assert.equal(lapMoment({ clip: 'Sit', at: 0, t: ROUND + 2 }).at, 2);
  for (const k in LAP_BEATS) { assert.ok(LAP_BEATS[k] < ROUND); assert.equal(tick(winter({ angler: k }), 3).lap.at, LAP_BEATS[k]); assert.ok(CHOICES.angler[1].some(([x]) => x === k)); }
  for (const season of ['spring', 'summer', 'autumn']) { const A = tick(winter({ season, angler: 'lapGuide' }), .2); assert.equal(A.lap, null); assert.equal(A.fishing, tick(winter({ season }), .2).fishing); }
  assert.equal(tick(winter({ angler: 'room' }), 1).lap.clip, 'LapRoom');
  assert.ok(optionsFor({ season: 'winter' }, 'angler').every(([k]) => !k || k === 'room' || k in LAP_BEATS));
  assert.ok(optionsFor({ season: 'summer' }, 'angler').every(([k]) => !(k in LAP_BEATS)));
  const feature = FEATURES.find(f => f.id === 'angler-winter');
  assert.equal(feature.retired, true); // founder approved; the permanent scenario and poses stay
  assert.equal(feature.folk, 'angler'); assert.equal(feature.start.season, 'winter');
  assert.equal(feature.steps.length, 6);
});

test('the winter things are cut for his own bones and bring his four winter movements', () => {
  const his = glb('angler.glb').json, cold = glb('angler-winter.glb').json, names = g => g.skins[0].joints.map(j => g.nodes[j].name);
  assert.deepEqual(names(cold), names(his));
  assert.deepEqual(cold.nodes.filter(n => 'skin' in n).map(n => n.name), ['Beanie', 'Braid', 'Scarf', 'Mittens', 'Winter wool']);
  assert.deepEqual(cold.animations.map(a => a.name).sort(), ['Lap', 'LapRest', 'LapRoom', 'Wave']);
  const long = n => { const a = cold.animations.find(x => x.name === n); return Math.max(...a.samplers.map(s => cold.accessors[s.input].max[0])); };
  assert.ok(Math.abs(long('Lap') - ROUND) < .01); assert.ok(Math.abs(long('LapRoom') - ROOM.seconds) < .01);
  for (const { bone } of Object.values(LINE.pinch)) assert.ok(names(his).includes(bone));
});

test('the single page does without them', () => {
  const build = readFileSync(new URL('../build.mjs', import.meta.url), 'utf8');
  assert.match(build, /'angler-winter': \['light\/angler-winter\.glb'/); assert.match(build, /if \(!HOSTED && !filesFor\(\)\.includes\(key\)/);
});
