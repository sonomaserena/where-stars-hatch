// The timed test's sums (D-140): ordinary play keeps only its last while, and each part of the test is counted by itself
import test from 'node:test';
import assert from 'node:assert/strict';
import { compareCosts, costLine, createTiming, createHitches, hitchLine, stats, memoryLine } from '../src/core/timing.js';

test('ordinary play forgets its oldest frames instead of growing all evening', () => { const t = createTiming(100); for (let i = 0; i < 1000; i++) t.push(i < 900 ? 1 : 1 / 60); assert.equal(t.size, 100); assert.ok(t.full); assert.ok(t.recent().worst < 17); });
test('a window counts only its own frames, and closes', () => { const t = createTiming(); t.push(0.5); t.open(); for (let i = 0; i < 60; i++) t.push(1 / 60); const r = t.take(); assert.equal(r.frames, 60); assert.ok(Math.abs(r.fps - 60) < 0.01); assert.equal(t.take(), null); });
test('a window opened before any frame has nothing to say', () => { const t = createTiming(); t.open(); assert.equal(t.take(), null); assert.equal(stats([]), null); });
test('memory reads as megabytes', () => assert.match(memoryLine([['garden', { pictures: 100 * 1048576, shapes: 20 * 1048576 }]]), /garden 120 \(100 \+ 20\)/));
test('only long hitches are kept, the longest ones, with what was going on', () => { const h = createHitches(2); h.see(0.1, 1, () => 'x'); h.see(0.3, 2, () => 'a'); h.see(2, 3, () => 'b'); h.see(0.5, 4, () => 'c'); assert.deepEqual(h.list.map(x => x.doing), ['b', 'c']); assert.match(hitchLine(h.list), /2000 ms at 3 s \(b\)/); assert.equal(hitchLine([]), 'Hitches: none'); });

test('each omission is bracketed twice, cancelling a linear drift', async () => {
  const order = [];
  const result = await compareCosts(['grass','trees'], async key => {
    order.push(key);
    return { frames: 12, median: 20 + order.length - (key === 'grass' ? 5 : key === 'trees' ? -2 : 0) };
  });
  assert.deepEqual(order, ['', 'grass', '', 'trees', '', '', 'trees', '', 'grass', '']);
  assert.match(costLine('Garden', result), /grass 5.0 \/ 5.0 .*trees -2.0 \/ -2.0/);
});
test('a missing or very short sample is not reported as a saving', async () => {
  const result = await compareCosts(['shell'], async key => key ? null : { frames: 2, median: 100 });
  assert.match(costLine('Cottage', result), /too few frames/);
});
