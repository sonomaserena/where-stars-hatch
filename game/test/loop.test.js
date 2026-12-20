import { test } from 'node:test';
import assert from 'node:assert/strict';
import { soundedRange, loopSpan, loopStarts, fadeCurves } from '../src/core/loop.js';

test('codec padding is trimmed from both ends, sound inside is kept', () => {
  const c = new Float32Array(20); for (let i = 3; i < 17; i++) c[i] = (i % 2 ? 1 : -1) * 0.01;
  c[9] = 0; // an exact zero inside the sound is not padding
  assert.deepEqual(soundedRange([c, new Float32Array(20)]), [3, 17]);
});
test('a silent buffer gives an empty range', () => {
  assert.deepEqual(soundedRange([new Float32Array(8)]), [8, 8]);
});
test('loop copies overlap by the fade length and cover the window', () => {
  const s = loopStarts(10, 130, 55.2, 0.4);
  assert.equal(s[0], 10); assert.ok(Math.abs(s[1] - 64.8) < 1e-9); assert.ok(s.at(-1) < 130); assert.equal(s.length, 3);
  assert.throws(() => loopStarts(0, 1, 1, 1));
});
test('equal-power fades keep the combined power at one', () => {
  const { up, down } = fadeCurves(33);
  for (let i = 0; i < 33; i++) assert.ok(Math.abs(up[i] ** 2 + down[i] ** 2 - 1) < 1e-6);
  assert.equal(up[0], 0); assert.ok(Math.abs(down[32]) < 1e-6);
});
test('a recording with a fixed length loops exactly that long, ignoring padding left at the end', () => {
  assert.deepEqual(loopSpan([0, 2803712], 48000, 58.3976), { from: 0, len: 58.3976 });
  assert.deepEqual(loopSpan([2112, 2805824], 48000, 58.3976), { from: 0.044, len: 58.3976 });
  assert.deepEqual(loopSpan([0, 48000], 48000, 58.3976), { from: 0, len: 1 });   // never longer than the sound
  assert.deepEqual(loopSpan([480, 48480], 48000), { from: 0.01, len: 1 });       // no fixed length: the sounded range
});
