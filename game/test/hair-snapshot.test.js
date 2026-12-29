import test from 'node:test';
import assert from 'node:assert/strict';
import { hairSnapshot } from '../src/app/hair-snapshot.js';
import { testCamera } from '../src/app/test-camera.js';

test('only snap=hair selects a dry noon garden with validated Test room keys', () => {
  for (const query of ['', '?ui=0', '?hair=fade', '?snap=other']) assert.equal(hairSnapshot(query), null);
  const { choices, yaw } = hairSnapshot('?snap=hair&hair=fade&haircolour=rose&view=side&place=bed');
  assert.equal(yaw, Math.PI / 2);
  assert.deepEqual([choices.hair, choices.haircolour, choices.light, choices.clock, choices.weather, choices.place],
    ['fade', 'rose', 'noon', 'hold', 'dry', 'garden']);
  assert.equal(choices.skin, 'very-light');
  assert.equal(hairSnapshot('?snap=hair&skin=deep').choices.skin, 'deep');
  for (const key of ['hair', 'haircolour', 'view', 'skin']) assert.throws(() => hairSnapshot('?snap=hair&' + key + '=unknown'));
});

test('all three snapshots orbit the same head and leave Play unchanged', () => {
  const camera = testCamera(), base = {}, frame = { player: { pos: [0, 10, 0], quat: [0, 0, 0, 1] } };
  const parts = { player: { entity: { findByName: name => name === 'Head' && { getPosition: () => ({ x: 0, y: 11, z: 0 }) } } } };
  const take = () => camera.frame(base, frame, parts, null, 1);
  const [front, side, back] = ['', '&view=side', '&view=back'].map(view => {
    camera.set('Hair', hairSnapshot('?snap=hair' + view).yaw);
    return take();
  });
  assert.deepEqual(front.target, side.target);
  assert.deepEqual(front.target, back.target);
  assert.ok(front.target[1] > 11 && front.pos[2] > 1 && Math.abs(side.pos[0]) > 1 && back.pos[2] < -1);
  camera.set('Play');
  assert.equal(take(), base);
});
