import test from 'node:test';
import assert from 'node:assert/strict';
import { encodeTexture } from '../src/render/texture-blocks.js';
import { textureTrial } from '../src/render/texture-trial.js';
import { cleanChoices } from '../src/core/tryout.js';

const tile = () => Uint8Array.from({ length: 64 }, (_, i) => [i >> 2, 128, 255, 255][i % 4]);

test('everyday hosted gardens request compression, with an independent Test room override', () => {
  const app = { graphicsDevice: {} };
  assert.equal(textureTrial(app, true).report().requested, true);
  assert.equal(textureTrial(app, false).report().requested, false);
  assert.equal(textureTrial(app, true, 'original').report().requested, false);
  assert.equal(textureTrial(app, true, 'compressed').report().requested, true);
});

test('Test room starts on Original and unsupported devices fall back', async () => {
  assert.equal(cleanChoices({}).textures, 'original');
  assert.equal(cleanChoices({ textures: 'compressed' }).textures, 'compressed');
  const trial = textureTrial({ graphicsDevice: {} }, true);
  assert.equal(trial.report().supported, false);
  assert.equal(await trial.picture('cloth-mat_felt_body_normal'), null);
  assert.deepEqual(trial.container(), {});
});

test('roughness and occlusion keep exactly the sampled channel', () => {
  const [r] = encodeTexture(tile(), 4, 'scalar');
  assert.deepEqual([...r], Array.from({length: 16}, (_, i) => i));
});

test('normal, face and sRGB maps retain complete mip chains including sub-block levels', () => {
  for (const kind of ['normal', 'mask', 'color']) {
    const levels = encodeTexture(new Uint8Array(8*8*4).fill(255), 8, kind);
    assert.deepEqual(levels.map(a => a.length), [64,16,16,16]);
    for (const a of levels) assert.equal((a[0] | a[1] << 8) & 2047, kind === 'normal' ? 0x442 : 0x53);
  }
  const transparent = tile(); transparent[3] = 0;
  assert.throws(() => encodeTexture(transparent, 4, 'mask'), /opaque/);
  assert.throws(() => encodeTexture(tile(), 8, 'normal'), /size/);
});
