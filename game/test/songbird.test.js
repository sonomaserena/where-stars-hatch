// Button on the hill (songbird.js, D-088)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createGame } from '../src/core/game.js';
import { newGarden } from '../src/core/save.js';
import { v } from '../src/core/math.js';
import { HILL, RADIUS, dist } from '../src/core/world.js';
import { SIZE, PERCH, SPOTS, along, flightPose, perchFor } from '../src/core/songbird.js';
import { buttonParts, rig, still, cream } from '../src/core/felt-button.js';
import { unpackHat } from '../src/render/felt-skin.js';
import { BUTTON } from '../src/core/content.js';
import { CHOICES } from '../src/core/tryout.js';

const read = p => new Uint8Array(readFileSync(new URL(p, import.meta.url)));
const evening = (o = {}, g = newGarden()) => { g.hatched = { at: 'x', name: 'x', family: 'bunny', stage: 'hatchling' }; const game = createGame({ garden: g, seed: 5, ...o }); return game; };
const run = (g, seconds, each) => { for (let i = 0; i < seconds * 20; i++) { g.update(1 / 20, { x: 0, y: 0 }); if (each?.(g) === true) return true; } return false; };

test('he stands where her character file says he can', () => {
  const her = JSON.parse(readFileSync(new URL('../../asset-foundry/felt-yarn-character/characters/mrs-birdsong.json', import.meta.url))).acting.hats;
  assert.deepEqual(PERCH.autumn, her.autumn.perch[0]); assert.deepEqual(PERCH.winter, her.winter.perch[0]); assert.deepEqual(PERCH.bare, her.winter.perch[1]); assert.equal(perchFor('none'), PERCH.bare);
  for (const s of ['spring', 'summer']) assert.deepEqual(PERCH[s], unpackHat(new Uint8Array(readFileSync(new URL(`../../assets/residents/mrs-birdsong-hat-${s}.bin`, import.meta.url)))).perch);
});
test('every pose he can be in is made of real numbers, for bones he has', () => {
  const P = buttonParts(read('../../assets/residents/button.glb')), names = new Set(P.bones.map(b => b.name));
  for (const hold of ['', ...CHOICES.button[1].map(([k]) => k)]) for (const season of ['autumn', 'winter', 'spring']) {
    const g = evening({ button: hold, season }); run(g, 50, () => { const r = rig(P.X, g.frame.button.pose); for (const o of [r.turns, r.more.shifts, r.more.sizes, r.more.spins]) for (const k in o) { assert.ok(names.has(k), k); assert.ok(o[k].every(Number.isFinite), hold + ' ' + k); } assert.ok(r.more.face.every(Number.isFinite)); });
  }
});
test('left alone, he goes to his pebble or the empty chair and comes back to her', () => {
  const g = evening(), seen = new Set(); let back = false;
  run(g, 400, () => { g.visit.hour = 17.2; const b = g.button.st; if (b.trip) seen.add(b.trip.to); if (seen.size > 1 && b.at === 'hat' && !b.trip) back = true; return false; });
  assert.ok(seen.has('pebble') || seen.has('chair')); assert.ok(seen.has('hat')); assert.ok(back);
});
test('flying, he starts and ends exactly where he should, and never dips into the hill', () => {
  for (const [a, b] of [['pebble', 'chair'], ['chair', 'pebble']]) {
    assert.ok(v.len(v.sub(along(SPOTS[a], SPOTS[b], 0).pos, SPOTS[a].pos)) < 1e-9); assert.ok(v.len(v.sub(along(SPOTS[a], SPOTS[b], 1).pos, SPOTS[b].pos)) < 1e-9);
    for (let k = 0; k <= 1; k += 0.05) { const p = along(SPOTS[a], SPOTS[b], k); assert.ok(v.len(p.pos) >= RADIUS - 1e-6); assert.ok(Math.abs(Math.hypot(...p.quat) - 1) < 1e-6); }
  }
  assert.equal(flightPose(0).open, 0); assert.equal(flightPose(2.2).open, 0); assert.equal(flightPose(1).open, 1);
});
test('hello: he answers once at a time, is introduced once ever, and each line shows once an evening', () => {
  const garden = newGarden(), g = evening({ button: 'tucked' }, garden), lines = []; const hear = () => { for (const e of g.events.splice(0)) if (e.type === 'caption') lines.push(e.text); };
  run(g, 1); hear(); lines.length = 0;
  g.button.hello(HILL.at(1.75, 0)); g.button.hello(HILL.at(1.75, 0)); hear(); assert.deepEqual(lines, [BUTTON.first]); assert.equal(garden.birdsong.button, true);
  run(g, 4); hear(); g.button.hello(HILL.at(1.75, 0)); run(g, 4); hear(); g.button.hello(HILL.at(1.75, 0)); hear(); assert.equal(lines.filter(x => x === BUTTON.tucked).length, 1);
  assert.equal(lines.filter(x => x === BUTTON.first).length, 1);
});
test('asleep, one eye opens and the other stays shut', () => {
  const P = buttonParts(read('../../assets/residents/button.glb')), g = evening({ button: 'asleep' }); run(g, 4); g.button.hello(HILL.at(1.75, 0)); run(g, 1);
  const f = rig(P.X, g.frame.button.pose).more.face; assert.ok(f[0] < 0.1); assert.ok(f[5] > 0.9);
});
test('he can be tapped where the picture shows him, and the hill keeps its own taps', () => {
  const g = evening(); run(g, 1); const ids = g.targets().map(t => t.id); for (const id of ['button', 'birdsong', 'telescope']) assert.equal(ids.filter(x => x === id).length, 1);
  g.button.seen([0, 9, 0]); assert.deepEqual(g.button.target().centre, [0, 9, 0]);
});
test('with motion reduced he stays on her hat', () => {
  const g = evening({ reducedMotion: true }); run(g, 200, () => { g.visit.hour = 17.2; assert.equal(g.button.st.trip, null); }); assert.equal(g.button.st.at, 'hat');
});
test('his spots are on the hill, clear of her chair and of where you stand to talk', () => {
  for (const s of Object.values(SPOTS)) { assert.ok(dist(s.n, HILL.at(...HILL.chair)) > 0.45); assert.ok(dist(s.n, HILL.at(HILL.chair[0] + 0.4, HILL.chair[1] - 0.8)) > 0.3); }
  assert.ok(Math.abs(SIZE * 3.5 - 0.30) < 1e-9); assert.ok(cream(0, 1.2, 1) > 0); assert.ok(cream(0, 1.2, -1) < 0); assert.equal(still().y, 0);
});
test('at dusk she gets up for the telescope, and he leaves the hat for the empty chair', () => {
  const g = evening(); g.visit.hour = 17.3; run(g, 3); g.visit.hour = 18.9; g.garden.journal.pondFrog = { foundAt: 'x' };
  assert.ok(run(g, 60, () => g.button.st.at === 'chair')); assert.notEqual(g.birdsong.bird.state, 'quiet');
});
test('asked, he answers whatever he was doing, and never jumps from one place to another', () => {
  for (const kind of ['found', 'again']) for (let wait = 0.5; wait < 13.9; wait += 0.7) {
    const g = evening({ button: 'pebble' }); g.garden.birdsong.fleck = kind === 'again'; run(g, wait); let was = g.frame.button.pose, seen = false; assert.equal(g.button.question(), kind); assert.ok(g.button.ask(kind, HILL.at(1.75, 0)) > 5);
    run(g, 18, () => { const p = g.frame.button.pose; assert.ok(Math.abs(p.z - was.z) < 0.24 && Math.abs(p.y - was.y) < 0.24, `${kind} asked at ${wait}: ${was.z},${was.y} to ${p.z},${p.y}`); was = p; if (Math.cos(g.button.st.turn) < -0.99) seen = true; });
    assert.ok(seen, 'the fleck came up'); assert.equal(g.garden.birdsong.fleck, true); assert.equal(g.button.st.ask, null);
  }
});
test('the pebble stays on the ground however it turns, and he makes room without leaving the chair', () => {
  const g = evening({ button: 'pebble' }); g.garden.birdsong.fleck = true; run(g, 1); g.button.ask('again', HILL.at(1.75, 0));
  run(g, 14, () => { const b = g.frame.button.pebble; assert.ok(b.quat.every(Number.isFinite)); assert.ok(Math.abs(v.len(b.pos) - RADIUS) < 0.05); });
  const c = evening({ button: 'chair' }); run(c, 1); assert.equal(c.button.question(), 'room'); assert.equal(c.button.ask('found'), 0); c.button.ask('room', HILL.at(1.75, 0)); run(c, 7); assert.ok(Math.abs(c.button.st.slide) > 0.9 && Math.abs(c.button.st.slide) < 1.01);
});
test('on her hat or asleep he has no questions, and each question comes up once an evening', () => {
  for (const hold of ['hat', 'tucked', 'asleep']) { const g = evening({ button: hold }); run(g, 2); assert.equal(g.button.question(), null); }
  const g = evening(); g.visit.hour = 17.2; g.button.go('pebble'); run(g, 3); assert.equal(g.button.question(), 'found'); g.button.ask('found', HILL.at(1.75, 0)); run(g, 10); assert.equal(g.button.question(), 'again');
});
