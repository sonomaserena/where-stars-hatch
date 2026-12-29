import test from 'node:test';
import assert from 'node:assert/strict';
import { EventHandler, SHADER_FORWARD, StandardMaterial } from 'playcanvas';
import { preparePlayer, warmResident } from '../src/render/prepare-player.js';

for (const failed of [false, true]) test('player waits for every colour shader, failure=' + failed, async () => {
  const app = new EventHandler(), holder = { enabled: true }, material = new StandardMaterial();
  const get = function () { return { shader: this.shader }; };
  const pieces = [true, false].map(ready => ({ material, getShaderInstance: get, visible: true, cull: true, castShadows: true, shader: { ready } }));
  const body = { findComponents: () => [{ enabled: true, entity: holder, meshInstances: pieces }] };
  const foreground = new WeakSet();
  const result = preparePlayer(app, holder, body, foreground);
  function frame(pass) {
    for (const mi of pieces) mi.getShaderInstance(pass);
    app.fire('postrender');
  }
  frame(99);
  assert.ok(pieces.every(mi => !foreground.has(mi.shader)));
  frame(SHADER_FORWARD);
  assert.ok(pieces.every(mi => foreground.has(mi.shader)));
  assert.equal(material.redWrite, false);
  pieces[1].shader = { ready: !failed, failed };
  frame(99);
  assert.equal(material.depthWrite, false);
  frame(SHADER_FORWARD);
  assert.equal(await result, !failed);
  assert.equal(holder.enabled, !failed);
  assert.equal(material.depthWrite, true);
  assert.equal(material.redWrite, true);
  assert.ok(pieces.every(mi => mi.getShaderInstance === get && mi.cull && mi.castShadows));
  assert.ok(!app.hasEvent('postrender'));
});

test('a missing draw times out with the replacement hidden', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const app = new EventHandler(), holder = { enabled: true };
  const result = preparePlayer(app, holder, { findComponents: () => [] });
  app.fire('postrender');
  t.mock.timers.tick(15000);
  assert.equal(await result, false);
  assert.equal(holder.enabled, false);
  assert.ok(!app.hasEvent('postrender'));
});

test('invisible warm-up retires ready camera draws and restores all pieces together', () => {
  const app = new EventHandler(), camera = {}, shadow = {};
  const original = () => false;
  const get = function () { return { shader: this.shader }; };
  const pieces = Array.from({ length: 6 }, (_, i) => ({
    visible: true, cull: !!(i % 2), isVisibleFunc: original,
    getShaderInstance: get, shader: { ready: i !== 1 }
  }));
  let done = false;
  warmResident(app, camera, pieces, () => true, () => { done = true; });
  const draws = cam => pieces.filter(mi => mi.visible && (!mi.cull || mi.isVisibleFunc(cam)));
  app.fire('prerender');
  assert.equal(draws(camera).length, 2);
  pieces[0].getShaderInstance(99);
  assert.equal(draws(camera).length, 2);
  for (const mi of draws(camera)) mi.getShaderInstance(SHADER_FORWARD);
  app.fire('postrender');
  app.fire('prerender');
  assert.deepEqual(draws(camera), pieces.slice(1, 4));
  assert.equal(draws(shadow).length, 4);
  pieces[1].shader.ready = true;
  for (const mi of draws(camera)) mi.getShaderInstance(SHADER_FORWARD);
  app.fire('postrender');
  app.fire('prerender');
  assert.deepEqual(draws(camera), pieces.slice(4));
  assert.equal(done, false);
  app.fire('postrender');
  assert.equal(done, true);
  assert.ok(pieces.every((mi, i) => mi.visible && mi.cull === !!(i % 2) &&
    mi.isVisibleFunc === original && mi.getShaderInstance === get));
  assert.ok(!app.hasEvent('prerender') && !app.hasEvent('postrender'));
});
