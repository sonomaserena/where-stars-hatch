import test from 'node:test';
import assert from 'node:assert/strict';
import { startLandscape } from '../src/app/landscape.js';

test('landscape worker sends one shared layout and releases resources on success or failure', async t => {
  const previous = globalThis.Worker;
  t.after(() => { if (previous) globalThis.Worker = previous; else delete globalThis.Worker; });
  let active;
  globalThis.Worker = class {
    constructor(url) { active = this; this.url = url; }
    postMessage(layout) { this.layout = structuredClone(layout); }
    terminate() { this.closed = true; }
  };
  const revoke = t.mock.method(URL, 'revokeObjectURL');
  const n = [1, 0, 0];
  for (const success of [true, false]) {
    const result = startLandscape('worker')([{ n }], [[n, 1]]);
    assert.equal(active.layout.trees[0].n, active.layout.obstacles[0][0]);
    const data = { terrain: {}, meadow: [] };
    if (success) active.onmessage({ data });
    else active.onerror({ preventDefault() {} });
    assert.equal(await result, success ? data : null);
    assert.ok(active.closed);
    assert.deepEqual(revoke.mock.calls.at(-1).arguments, [active.url]);
  }
  assert.equal(startLandscape(''), null);
  globalThis.Worker = class { constructor() { throw new Error('blocked'); } };
  assert.equal(startLandscape('worker'), null);
});

test('a coat that cannot be cloned falls back and releases the worker', async t => {
  const { startWorker } = await import('../src/app/landscape.js');
  const previous = globalThis.Worker;
  t.after(() => { if (previous) globalThis.Worker = previous; else delete globalThis.Worker; });
  let closed = false;
  globalThis.Worker = class {
    postMessage(parts) { structuredClone(parts); }
    terminate() { closed = true; }
  };
  assert.equal(await startWorker('worker')({ custom() {} }), null);
  assert.ok(closed);
});
