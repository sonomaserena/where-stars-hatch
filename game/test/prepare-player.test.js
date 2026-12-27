import test from 'node:test';
import assert from 'node:assert/strict';
import { EventHandler, SHADER_FORWARD, StandardMaterial } from 'playcanvas';
import { preparePlayer } from '../src/render/prepare-player.js';

for (const failed of [false, true]) test('player waits for every colour shader, failure=' + failed, async () => {
  const app = new EventHandler(), holder = { enabled: true }, material = new StandardMaterial();
  const get = function () { return { shader: this.shader }; };
  const pieces = [true, false].map(ready => ({ material, getShaderInstance: get, visible: true, cull: true, castShadows: true, shader: { ready } }));
  const body = { findComponents: () => [{ enabled: true, entity: holder, meshInstances: pieces }] };
  const result = preparePlayer(app, holder, body);
  function frame(pass) {
    for (const mi of pieces) mi.getShaderInstance(pass);
    app.fire('postrender');
  }
  frame(SHADER_FORWARD);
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
