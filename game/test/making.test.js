// Nobody waits backstage for ever (D-135): Serena's phone, December 25, 2026, where the Angler, Mrs. Birdsong and Button never came on
import test from 'node:test';
import assert from 'node:assert/strict';
import { createMaking } from '../src/core/making.js';

test('something drawn once and never again still counts as ready when it is', () => {
  let t = 0; const m = createMaking({ now: () => t }), linked = new Set(); m.add('rooms'); assert.equal(m.all(x => linked.has(x)), false); linked.add('rooms'); assert.equal(m.all(x => linked.has(x)), true);
});
test('something that never gets ready can’t hold anybody up for long, however often it’s asked for', () => {
  let t = 0; const m = createMaking({ now: () => t, most: 4 }); for (; t < 3.9; t += 0.1) { m.add('stuck'); assert.equal(m.all(() => false), false); } t = 4.2; assert.equal(m.all(() => false), true);
});
