// The sculpted bunny (D-016): the recorded file, its painted felt and its face.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { FAMILIES, prepareCreature, readGlb, creaturePose } from '../src/core/creatures.js';

const bytes = new Uint8Array(readFileSync(new URL('../../assets/hatchlings/hatchling-bunny.glb', import.meta.url)));

test('the bunny file is the recorded one', () => {
  assert.equal(createHash('sha256').update(bytes).digest('hex'), FAMILIES.bunny.sha256);
});

test('preparing it paints the felt, keeps the rig and places the face', () => {
  const prep = prepareCreature(bytes.slice(), 'bunny');
  const g = readGlb(prep.glb), prim = g.json.meshes[0].primitives[0];
  assert.ok(prim.attributes.COLOR_0 !== undefined);
  assert.equal(g.json.skins[0].joints.length, 30);
  const names = prep.pins.map(p => p.name).sort();
  assert.deepEqual(names, ['blush', 'blush', 'eyeL', 'eyeR', 'mouth', 'mouth', 'nose']);
  const [eyeL, eyeR] = ['eyeL', 'eyeR'].map(n => prep.pins.find(p => p.name === n));
  const nose = prep.pins.find(p => p.name === 'nose'), mouth = prep.pins.find(p => p.name === 'mouth');
  assert.ok(eyeL.p[0] < 0 && eyeR.p[0] > 0, 'eyes either side');
  assert.ok(eyeL.p[1] > nose.p[1] && nose.p[1] > mouth.p[1], 'eyes above the nose above the mouth');
  assert.ok(Math.abs(prep.scale * (FAMILIES.bunny.bounds.top - FAMILIES.bunny.bounds.floor) - FAMILIES.bunny.height) < 1e-9);
});

test('asleep, the head tips forward and the eyes close; reduced motion stills the sway', () => {
  const B = FAMILIES.bunny.bones;
  const sleep = creaturePose(B, { t: 3, asleep: true, eyes: 1 });
  assert.ok(sleep.turns[B.head][0] > 0.2);
  assert.ok(sleep.eyes < 0.2);
  const still = creaturePose(B, { t: 3, moving: true, reduced: true, eyes: 1 });
  assert.equal(still.turns[B.head][1], 0);
  for (const [b] of B.legs) assert.equal(still.turns[b][0], 0);
});
