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

// The fox, bear and axolotl (D-024): the same checks for each, against its own rig and settings.
for (const family of ['fox', 'bear', 'axolotl']) {
  const spec = FAMILIES[family], file = new Uint8Array(readFileSync(new URL('../../assets/hatchlings/' + spec.file, import.meta.url)));
  test(`the ${family}: the recorded file, its felt, every bone it moves, and a face the right way up`, () => {
    assert.equal(createHash('sha256').update(file).digest('hex'), spec.sha256);
    const prep = prepareCreature(file.slice(), family);
    const g = readGlb(prep.glb), prim = g.json.meshes[0].primitives[0], names = new Set(g.json.nodes.map(n => n.name));
    for (const b of [spec.bones.head, spec.bones.chest, ...spec.bones.tail, ...spec.bones.sway.left, ...spec.bones.sway.right, ...spec.bones.legs.map(([b]) => b)])
      assert.ok(names.has(b), family + ' has no bone ' + b);
    // the felt: every zone colours some of the coat
    const colours = new Set(), c = g.bin.subarray(0);
    const acc = g.json.accessors[prim.attributes.COLOR_0], bv = g.json.bufferViews[acc.bufferView];
    for (let i = 0; i < acc.count; i++) { const o = bv.byteOffset + i * 4; colours.add(c[o] + ',' + c[o + 1] + ',' + c[o + 2]); }
    assert.ok(colours.size > spec.zones.length, family + ' felt has ' + colours.size + ' colours');
    // the face
    const pins = prep.pins.map(p => p.name).sort();
    assert.deepEqual(pins.filter(n => n !== 'nose'), ['blush', 'blush', 'eyeL', 'eyeR', 'mouth', 'mouth']);
    const [eyeL, eyeR] = ['eyeL', 'eyeR'].map(n => prep.pins.find(p => p.name === n)), mouth = prep.pins.find(p => p.name === 'mouth');
    assert.ok(eyeL.p[0] < 0 && eyeR.p[0] > 0, 'eyes either side');
    assert.ok(eyeL.p[1] > mouth.p[1], 'eyes above the mouth');
    // the bounds are the mesh's own, so every family stands on the ground at the same height
    const pos = g.json.accessors[prim.attributes.POSITION];
    assert.ok(Math.abs(pos.min[1] - spec.bounds.floor) < 0.02 && Math.abs(pos.max[1] - spec.bounds.top) < 0.02, `${family} bounds ${pos.min[1]} ${pos.max[1]}`);
    // it moves: breathing, a swaying tail, and legs that step where it has them
    const walk = creaturePose(spec.bones, { t: 0.2, moving: true, eyes: 1 });
    for (const [b] of spec.bones.legs) assert.notEqual(walk.turns[b][0], 0);
    assert.notEqual(walk.turns[spec.bones.tail[0]][1], 0);
  });
}

// Growing up (design 5): each family's two wing buds sit on its upper back, either side of the spine,
// facing back and up out of the felt; and it has somewhere at its mouth to hold what it carries.
test('every family has a place for its two wing buds and for something carried', async () => {
  const { budMesh, cushionMesh, blanketMesh } = await import('../src/core/props.js');
  for (const family of ['bunny', 'fox', 'bear', 'axolotl']) {
    const spec = FAMILIES[family], file = new Uint8Array(readFileSync(new URL('../../assets/hatchlings/' + spec.file, import.meta.url)));
    const prep = prepareCreature(file.slice(), family);
    assert.equal(prep.buds.length, 2);
    assert.deepEqual(prep.buds.map(b => b.side), ['A', 'B']);
    for (const b of prep.buds) { assert.equal(b.bone, spec.bones.chest); assert.equal(b.r.length, 4); assert.ok(b.p.every(Number.isFinite)); }
    assert.ok(prep.hold && prep.hold.bone === spec.bones.head && prep.hold.p.every(Number.isFinite), family + ' can hold something');
  }
  for (const d of [budMesh('#d99258'), cushionMesh(), cushionMesh(['#ff0000', '#00ff00']), blanketMesh(), blanketMesh(['#ff0000', '#00ff00'])]) assert.ok(d.indices.length > 300);
});
