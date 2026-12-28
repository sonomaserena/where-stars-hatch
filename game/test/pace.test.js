// Keeping the picture moving (D-135): a struggling phone gets a slightly softer picture, but only when that helps
import test from 'node:test';
import assert from 'node:assert/strict';
import { createPace, PACE } from '../src/core/pace.js';

const play = (p, cost, secs) => { let t = 0; const told = []; while (t < secs) { const dt = cost(p.fine); t += dt; const k = p.tick(dt); if (k) told.push(k); } return told; };
test('a quick phone keeps the finest picture', () => assert.deepEqual(play(createPace(), () => 1 / 60, 60), []));
test('a struggling one gets a softer picture, one step at a time, for as long as it helps', () => { const p = createPace(); assert.deepEqual(play(p, k => 0.045 * k * k, 60), PACE.fine.slice(1)); });
test('Low Power Mode’s thirty a second isn’t the picture’s fault, so the fine one comes back', () => { const p = createPace(); assert.deepEqual(play(p, () => 1 / 30, 60), [PACE.fine[1], 1]); assert.ok(p.stuck); });
test('a pause isn’t a slow frame', () => { const p = createPace(); for (let i = 0; i < 50; i++) assert.equal(p.tick(2), null); });

test('a noisy first step can still find a useful second step', () => {
  const p = createPace();
  assert.deepEqual(play(p, k => k === 1 ? 0.061 : k === 0.85 ? 0.060 : 0.042, 30), [0.85, 0.7]);
});
test('an unsuccessful loading sample cannot lock out a later pixel-bound walk', () => {
  const p = createPace();
  assert.deepEqual(play(p, () => 1 / 30, 15), [0.85, 1]);
  assert.deepEqual(play(p, k => 0.063 * k, 25), [0.85, 0.7]);
});
test('slow work unrelated to pixels gets the original scale back and bounded retries', () => {
  const p = createPace();
  assert.deepEqual(play(p, k => k === 0.85 ? 0.075 : 0.060, 120), [0.85, 0.7, 1, 0.85, 0.7, 1]);
  assert.ok(p.stuck);
  p.fresh();
  assert.deepEqual(play(p, k => 0.055 * k, 20), [0.85, 0.7]);
});
test('keep the useful first step if a second step does nothing', () => {
  assert.deepEqual(play(createPace(), k => k === 1 ? 0.06 : 1 / 30, 60), [0.85, 0.7, 0.85]);
});
