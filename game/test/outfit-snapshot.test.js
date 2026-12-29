import test from 'node:test';
import assert from 'node:assert/strict';
import { hairSnapshot, outfitSnapshot } from '../src/app/hair-snapshot.js';
import { HAIR, HAIR_COLOURS, SKINS, OUTFITS } from '../src/core/you.js';
import { testCamera } from '../src/app/test-camera.js';

test('outfit stills start from her own clothes and take registered choices at held dry noon', () => {
  assert.equal(outfitSnapshot('?snap=hair'), null);
  assert.equal(hairSnapshot('?snap=outfit'), null);
  const base = '?snap=outfit';
  const { outfit, pose, choices } = outfitSnapshot(base);
  assert.deepEqual([outfit, pose, choices.light, choices.clock, choices.weather], ['default', 'Idle', 'noon', 'hold', 'dry']);
  for (const [name, items] of Object.entries({ hair: HAIR, haircolour: HAIR_COLOURS, skin: SKINS, outfit: OUTFITS }))
    for (const { key } of items) assert.equal(outfitSnapshot(base + '&' + name + '=' + key).choices[name], key);
  for (const bad of ['outfit=raincoat', 'pose=Lie', 'hair=twists', 'haircolour=red', 'skin=green', 'view=top'])
    assert.throws(() => outfitSnapshot(base + '&' + bad));
});

test('body camera orbits the same point for each fixed clip sample', () => {
  const camera = testCamera(), frame = { player: { pos: [0, 10, 0], quat: [0, 0, 0, 1] } };
  for (const clip of ['Idle', 'Walk', 'Greeting', 'Sit', 'Jog', 'KneelDown', 'Plant']) {
    const [front, side, back] = ['front', 'side', 'back'].map(view => {
      const { yaw, pose, phase } = outfitSnapshot('?snap=outfit&pose=' + clip + '&view=' + view);
      assert.equal(pose, clip);
      assert.ok(phase > 0 && phase <= 1);
      camera.set('Outfit', yaw);
      return camera.frame({}, frame, {}, null, 1);
    });
    assert.deepEqual(front.target, side.target);
    assert.deepEqual(front.target, back.target);
    assert.ok(front.pos[2] > 1 && Math.abs(side.pos[0]) > 1 && back.pos[2] < -1);
  }
});
