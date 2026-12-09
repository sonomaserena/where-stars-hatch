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

// The Fox Budling (D-036): the fox hatchling's own head on a grown body. Its face must be the hatchling's,
// lifted with the head; its felt, rig and buds as the game expects; and only a family with a made budling
// draws one (the others stand in with their hatchling).
test('the fox budling: its recorded file, the hatchling\'s face lifted with its head, felt, rig and buds', async () => {
  const { BUDLINGS, modelFor } = await import('../src/core/creatures.js');
  const spec = BUDLINGS.fox, file = new Uint8Array(readFileSync(new URL('../../assets/budlings/' + spec.file, import.meta.url)));
  assert.equal(createHash('sha256').update(file).digest('hex'), spec.sha256);
  const report = JSON.parse(readFileSync(new URL('../../assets/budlings/fox/budling-fox.json', import.meta.url), 'utf8'));
  assert.deepEqual(report.head.offset, spec.lift);
  assert.ok(Math.abs(report.bounds.min[1] - spec.bounds.floor) < 0.001 && Math.abs(report.bounds.max[1] - spec.bounds.top) < 0.001);
  assert.ok(report.triangles <= 16000);
  const look = { coat: ['#e8bd77', '#a99bc9'], tail: 'short' };
  const prep = prepareCreature(file.slice(), 'fox', look, 'budling'), hatch = prepareCreature(new Uint8Array(readFileSync(new URL('../../assets/hatchlings/hatchling-fox.glb', import.meta.url))), 'fox', look);
  assert.equal(prep.stage, 'budling'); assert.equal(hatch.stage, 'hatchling');
  assert.ok(Math.abs(prep.scale * (spec.bounds.top - spec.bounds.floor) - spec.height) < 1e-9 && spec.height > FAMILIES.fox.height);
  const g = readGlb(prep.glb), names = new Set(g.json.nodes.map(n => n.name));
  for (const b of [spec.bones.nub, spec.bones.head, spec.bones.chest, ...spec.bones.tail, ...spec.bones.sway.left, ...spec.bones.sway.right, ...spec.bones.legs.map(([b]) => b)]) assert.ok(names.has(b), 'no bone ' + b);
  assert.deepEqual(g.json.nodes.find(n => n.name === spec.bones.nub).scale, [0.62, 0.62, 0.62]);   // a short tail shrinks here
  // where each face pin sits in the world, from its bone's inverse bind matrix (a turn and a shift)
  const world = (p, g2, bone) => {
    const skin = g2.json.skins[0], j = skin.joints.findIndex(i => g2.json.nodes[i].name === bone), a = g2.json.accessors[skin.inverseBindMatrices], bv = g2.json.bufferViews[a.bufferView];
    const m = new Float32Array(g2.bin.buffer.slice(g2.bin.byteOffset + (bv.byteOffset || 0) + (a.byteOffset || 0) + j * 64, g2.bin.byteOffset + (bv.byteOffset || 0) + (a.byteOffset || 0) + j * 64 + 64));
    const q = [p[0] - m[12], p[1] - m[13], p[2] - m[14]];
    return [0, 1, 2].map(r => m[r * 4] * q[0] + m[r * 4 + 1] * q[1] + m[r * 4 + 2] * q[2]);
  };
  const gh = readGlb(hatch.glb);
  for (const name of ['eyeL', 'eyeR', 'mouth']) {
    const b = world(prep.pins.find(p => p.name === name).p, g, spec.bones.head), h = world(hatch.pins.find(p => p.name === name).p, gh, FAMILIES.fox.bones.head);
    const d = Math.hypot(b[0] - h[0], b[1] - spec.lift[1] - h[1], b[2] - spec.lift[2] - h[2]);
    assert.ok(d < 0.03, `${name} moved ${d.toFixed(3)} from the hatchling's`);
  }
  // the felt: each of its zones colours some of the coat, the paws included
  const prim = g.json.meshes[0].primitives[0], acc = g.json.accessors[prim.attributes.COLOR_0], bv = g.json.bufferViews[acc.bufferView], colours = new Set();
  for (let i = 0; i < acc.count; i++) { const o = bv.byteOffset + i * 4; colours.add(g.bin[o] + ',' + g.bin[o + 1] + ',' + g.bin[o + 2]); }
  assert.ok(colours.size > spec.zones.length);
  assert.deepEqual(spec.zones.map(z => z.color), ['belly', 'tip', 'muzzle', 'inner', 'nose', 'paw']);
  // its brush, the hatchling's tail grown: the point is cream like the hatchling's tip, and nothing behind the
  // rump follows the head, though the brush rises as high as the neck
  const view = (a, n, T) => { const A = g.json.accessors[a], v = g.json.bufferViews[A.bufferView], o = g.bin.byteOffset + (v.byteOffset || 0) + (A.byteOffset || 0);
    return new T(g.bin.buffer.slice(o, o + A.count * n * T.BYTES_PER_ELEMENT)); };
  const P = view(prim.attributes.POSITION, 3, Float32Array), Jn = view(prim.attributes.JOINTS_0, 4, Uint16Array), Wn = view(prim.attributes.WEIGHTS_0, 4, Float32Array);
  const headJoint = g.json.skins[0].joints.findIndex(i => g.json.nodes[i].name === spec.bones.head);
  let point = -1, behind = 0;
  for (let i = 0; i < acc.count; i++) {
    if (P[i * 3 + 2] < -0.9 && (point < 0 || P[i * 3 + 1] > P[point * 3 + 1])) point = i;
    if (P[i * 3 + 2] < -0.62) { behind++; for (let k = 0; k < 4; k++) if (Jn[i * 4 + k] === headJoint) assert.ok(Wn[i * 4 + k] < 1e-6, 'the head moves the brush at ' + i); }
  }
  assert.ok(behind > 500 && P[point * 3 + 1] > 1.0, 'the brush rises to ' + P[point * 3 + 1]);
  const tipRGB = [0, 1, 2].map(k => g.bin[bv.byteOffset + point * 4 + k]), baseRGB = [0, 1, 2].map(k => g.bin[bv.byteOffset + 0 * 4 + k]);
  assert.ok(tipRGB.reduce((s, x) => s + x, 0) > 600, 'the tip is ' + tipRGB + ' (the base ' + baseRGB + ')');
  // and a curl tips it over the back more gently than a hatchling's lying tail
  const curled = creaturePose(spec.bones, { t: 0, tail: 'curl', reduced: true }), hatchCurl = creaturePose(FAMILIES.fox.bones, { t: 0, tail: 'curl', reduced: true });
  assert.ok(Math.abs(curled.turns.tail3[0] - hatchCurl.turns[FAMILIES.fox.bones.tail[2]][0] * spec.bones.curl) < 1e-9 && spec.bones.curl < 1);
  // the buds on its upper back, either side of the spine and behind it, below the head's own felt
  const [A, B] = prep.buds.map(d => world(d.p, g, spec.bones.chest));
  assert.ok(A[0] > 0.1 && B[0] < -0.1 && A[2] < 0 && B[2] < 0 && A[1] > 0.6 && A[1] < spec.lift[1] - 0.2, 'buds at ' + A.map(x => x.toFixed(2)));
  // it trots on its front legs; its tail sways; asleep, its ear tips droop
  const walk = creaturePose(spec.bones, { t: 0.2, moving: true, eyes: 1 }), sleep = creaturePose(spec.bones, { t: 0.2, asleep: true, eyes: 1 });
  for (const [b] of spec.bones.legs) assert.notEqual(walk.turns[b][0], 0);
  assert.notEqual(walk.turns[spec.bones.tail[0]][1], 0);
  assert.ok(sleep.turns['ear.L'][2] !== 0 && sleep.turns['ear.R'][2] !== 0);
  // which model a family draws at each stage
  assert.deepEqual([modelFor('fox', 'budling').key, modelFor('fox').key, modelFor('fox', 'hatchling').key, modelFor('bunny', 'budling').key, modelFor('bear', 'bloom').key],
    ['budling-fox', 'hatchling-fox', 'hatchling-fox', 'hatchling-bunny', 'hatchling-bear']);
});

test('lifting the hatchling\'s head felt and face onto a budling moves them up and back with the head, never across', async () => {
  const { lifted, liftedFace } = await import('../src/core/creatures.js');
  assert.deepEqual(lifted([['y', 0.1, 0.2], ['-y', -0.3, -0.2], ['z', 0, 0.1], ['-z', 0.5, 0.6], ['x', -0.3, -0.2], ['ax', 0.3, 0.4], ['ell', 1, 0.8, [0, 0, 0], [1, 1, 1]]], [0, 1, -0.5]),
    [['y', 1.1, 1.2], ['-y', -1.3, -1.2], ['z', -0.5, -0.4], ['-z', 1, 1.1], ['x', -0.3, -0.2], ['ax', 0.3, 0.4], ['ell', 1, 0.8, [0, 1, -0.5], [1, 1, 1]]]);
  const H = FAMILIES.bunny.face, F = liftedFace(H, [0, 1, 0.5]);
  assert.deepEqual([F.eyes, F.nose, F.brow, F.spots[0]], [[H.eyes[0], H.eyes[1] + 1], [H.nose[0], H.nose[1] + 1], H.brow + 1, [H.spots[0][0], H.spots[0][1] + 0.5, H.spots[0][2]]]);
  assert.equal(liftedFace(FAMILIES.fox.face, [0, 1, 0]).nose, undefined);
});
