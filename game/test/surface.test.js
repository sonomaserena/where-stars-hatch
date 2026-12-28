import { test } from 'node:test';
import assert from 'node:assert/strict';
import { drawingSurface } from '../src/core/surface.js';
import { graphicsLog } from '../src/platform/graphics-log.js';

test('tablet first picture, rotation and pace changes share a budget', () => {
  const s = drawingSurface();
  assert.equal(s.size(375, 547, 3, true), 2);
  assert.equal(s.size(1024, 768, 2, false), 2);
  const ratio = s.size(810, 1080, 2, true);
  assert.deepEqual([810, 1080].map(n => Math.floor(n * ratio)), [821, 1095]);
  assert.equal(s.size(1080, 810, 2, true, 0.5), ratio / 2);
  assert.equal(s.size(810, 1080, 2, true), ratio / 2);
  assert.equal(s.size(810, 1080, 2, true, 1), ratio);
  assert.ok(s.size(1080, 570, 2, true, 1, 810) < 1.21);
});

test('only sustained smooth play sharpens the tablet, up to native resolution', () => {
  const s = drawingSurface(), size = () => s.size(810, 1080, 2, true);
  const first = size();
  const run = (n, dt, play = true) => Array.from({ length: n }, () => s.tick(dt, play)).filter(Boolean).length;
  assert.equal(run(800, 1 / 60, false), 0);
  assert.equal(run(400, 1 / 30), 0);
  assert.equal(run(600, 1 / 60), 0);
  s.tick(1, true);
  assert.equal(run(300, 1 / 60), 0);
  assert.equal(run(450, 1 / 60), 1);
  assert.ok(size() > first && size() < 2);
  for (let i = 0; i < 10; i++) { run(750, 1 / 60); size(); }
  assert.equal(size(), 2);
  assert.equal(run(800, 1 / 60), 0);
});

test('an interrupted launch is distinct from a confirmed graphics loss', t => {
  const data = new Map(), canvas = Object.assign(new EventTarget(), { width: 821, height: 1095 });
  const original = Object.getOwnPropertyDescriptor(globalThis, 'sessionStorage');
  t.after(() => { if (original) Object.defineProperty(globalThis, 'sessionStorage', original); else delete globalThis.sessionStorage; });
  Object.defineProperty(globalThis, 'sessionStorage', { configurable: true, value: {
    getItem: k => data.get(k), setItem: (k, v) => data.set(k, v), removeItem: k => data.delete(k),
  } });
  const log = graphicsLog(canvas, 'build');
  log.start();
  log.ready({ memory: () => ({ pictures: 1048576, shapes: 0 }) });
  log.step('rendererReady');
  assert.match(graphicsLog(new EventTarget(), 'next').note(), /^Previous loading step .*rendererReady/);
  log.finish();
  assert.equal(data.size, 0);
  log.step('firstFrame');
  canvas.dispatchEvent(new Event('webglcontextlost'));
  assert.match(graphicsLog(new EventTarget(), 'next').note(), /Last graphics loss .*firstFrame .*821 × 1095 .*textures 1 MiB/);
  Object.defineProperty(globalThis, 'sessionStorage', { get() { throw Error('blocked'); } });
  graphicsLog(new EventTarget(), 'next').start();
});
