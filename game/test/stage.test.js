// The Diorama Stage: the camera indoors (D-134, design/camera-interior.md)
import test from 'node:test';
import assert from 'node:assert/strict';
import { BEDTIME, SETTLING } from '../src/core/stage.js';
import { createStage, lead, reach, spring, LIMIT, NOOKS, SNAPS } from '../src/core/stage.js';

const RAD = Math.PI / 180, at = (x = 0, z = 1.5, y = 0, floor = 'ground') => ({ x, y, z, floor });
const run = (s, who, secs, shape = 1.4) => { let out; for (let i = 0; i < secs * 60; i++) out = s.step(1 / 60, who, shape); return out; };
const apart = (a, b) => Math.hypot(...a.map((x, i) => x - b[i])), start = () => { const s = createStage(50); s.enter(0, 0, 1.5); return s; };

test('a tremble of the finger moves nothing, and a real drag loses only the slack', () => {
  const l = lead(3); l.start(100, 100);
  for (const [x, y] of [[101, 100], [99, 101], [102, 101]]) assert.equal(l.pull(x, y), null);
  assert.ok(Math.abs(l.pull(120, 100)[0] - 17) < 0.5);
});

test('the spring arrives without passing where it was going', () => {
  const s = { x: 0, v: 0 }; let most = 0; for (let i = 0; i < 240; i++) most = Math.max(most, spring(s, 1, 0.5, 1 / 60));
  assert.ok(most <= 1.001 && Math.abs(s.x - 1) < 0.01);
});

test('you can only look in through the open front, never from behind or below', () => {
  for (const way of [-1, 1]) {
    const s = start(); for (let i = 0; i < 100; i++) s.turn(way * 0.1, way * 0.1);
    const { pos, target } = run(s, at(), 3), yaw = Math.atan2(pos[0] - target[0], pos[2] - target[2]);
    assert.ok(Math.abs(yaw) <= LIMIT.yaw + 1e-3 && LIMIT.yaw <= 60 * RAD && LIMIT.yaw >= 45 * RAD); assert.ok(pos[2] > 0 && pos[1] > 0.3);
  }
  // close to a side wall it may not go as far round
  assert.ok(reach(-2.6, 0)[0] > -LIMIT.yaw - 1e-9 && reach(0, 3.5)[1] === LIMIT.yaw);
});

test('it keeps still while you potter in the middle, and follows when you leave it', () => {
  const s = start(); s.zoom(0.5); const a = run(s, at(0, 1.5), 4).pos, b = run(s, at(0.1, 1.55), 2).pos, c = run(s, at(1.8, 0), 3).pos;
  assert.ok(apart(a, b) < 0.02, 'pottering'); assert.ok(apart(a, c) > 0.5, 'crossing the room');
});

test('it never jumps: no frame moves further than a glide would', () => {
  const s = start(); let was = run(s, at(), 1).pos;
  for (const go of [() => s.look('kitchen'), () => s.leave(), () => s.snap('full'), () => s.reset(), () => s.look('loft')]) { go(); for (let i = 0; i < 90; i++) { const p = s.step(1 / 60, at(), 1.4).pos; assert.ok(apart(p, was) < 0.45, String(go)); was = p; } }
});

test('pinching settles on one of the three stops, and right out lifts the roof', () => {
  const s = start(); s.zoom(0.62); run(s, at(), 3); assert.ok([0, 0.5, 1].some(z => Math.abs(s.want.zoom - z) < 0.01), String(s.want.zoom)); assert.equal(s.roof, 1);
  for (let i = 0; i < 12; i++) s.zoom(1.15); run(s, at(), 3); assert.equal(s.roof, 0);
  s.reset(); run(s, at(), 3); assert.equal(s.roof, 1);
});

test('looking down from high up lifts the roof too, and it doesn’t dither at the edge', () => {
  const s = start(); s.turn(0, 45 * RAD - s.want.pitch); run(s, at(), 2); assert.equal(s.roof, 0);
  s.turn(0, -5 * RAD); run(s, at(), 2); assert.equal(s.roof, 0, 'still off just under where it came off');
  s.turn(0, -10 * RAD); run(s, at(), 2); assert.equal(s.roof, 1);
});

test('all six bookmarks and all four angles look in from the front, on a phone held either way', () => {
  assert.deepEqual(Object.keys(NOOKS), ['hearth', 'kitchen', 'desk', 'companion', 'washroom', 'loft']); assert.deepEqual(Object.keys(SNAPS), ['full', 'hearth', 'loft', 'low']);
  for (const shape of [0.47, 2.1]) for (const go of [...Object.keys(NOOKS).map(k => s => s.look(k)), ...Object.keys(SNAPS).map(k => s => s.snap(k))]) { const s = start(); go(s); const v = run(s, at(), 4, shape); assert.ok(v.pos[2] > v.target[2] && v.pos[1] > 0); }
});

test('up in the loft it rides up and comes in closer, most of all on a phone held upright', () => {
  const s = start(), low = run(s, at(), 3, 0.47), high = run(s, at(0, -1.1, 2.3, 'loft'), 4, 0.47);
  assert.ok(high.target[1] > low.target[1] + 0.3); assert.ok(apart(high.pos, high.target) < apart(low.pos, low.target) * 0.8);
});

test('on its tripod nothing you do moves it, but a new angle does', () => {
  const s = start(), a = run(s, at(), 2).pos; s.hold(true); s.turn(0.4, 0.2); s.zoom(0.5); s.look('kitchen');
  assert.deepEqual(run(s, at(2, -1), 3).pos, a);
  s.snap('hearth'); assert.ok(s.held); const b = run(s, at(), 3).pos; assert.ok(apart(a, b) > 1); assert.deepEqual(run(s, at(-2, 1), 2).pos, b);
});

test('bedtime keeps clear of the beams on every shape of screen (D-135)', () => {
  for (const [id, F] of [['bed', BEDTIME], ['sit', SETTLING]]) for (const aspect of [0.42, 0.5, 0.562, 0.7, 1.3, 2.1]) {
    const cam = start(); cam.look(id, F); const p = run(cam, at(-0.8, -1.5, 2.3, 'loft'), 10, aspect);
    const far = apart(p.pos, p.target); assert.ok(far > 2.3 && far < 2.75, `${id} at ${aspect}: ${far}`);
  }
});
