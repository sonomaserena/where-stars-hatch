// The sculpted bunny (D-016): the recorded file, its painted felt and its face.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { FAMILIES, BUDLINGS, prepareCreature, readGlb, creaturePose, makeTrail, TRAIL } from '../src/core/creatures.js';
import { quatAxis } from '../src/core/math.js';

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

// a budling GLB's numbers: one accessor as a typed array, and where a pin sits in the world from its bone's
// inverse bind matrix (a turn and a shift)
const viewOf = (g, a, n, T) => { const A = g.json.accessors[a], v = g.json.bufferViews[A.bufferView], o = g.bin.byteOffset + (v.byteOffset || 0) + (A.byteOffset || 0);
  return new T(g.bin.buffer.slice(o, o + A.count * n * T.BYTES_PER_ELEMENT)); };
const worldAt = (g, p, bone) => {
  const skin = g.json.skins[0], j = skin.joints.findIndex(i => g.json.nodes[i].name === bone), a = g.json.accessors[skin.inverseBindMatrices], bv = g.json.bufferViews[a.bufferView];
  const m = new Float32Array(g.bin.buffer.slice(g.bin.byteOffset + (bv.byteOffset || 0) + (a.byteOffset || 0) + j * 64, g.bin.byteOffset + (bv.byteOffset || 0) + (a.byteOffset || 0) + j * 64 + 64));
  const q = [p[0] - m[12], p[1] - m[13], p[2] - m[14]];
  return [0, 1, 2].map(r => m[r * 4] * q[0] + m[r * 4 + 1] * q[1] + m[r * 4 + 2] * q[2]);
};

// The Fox Budling (D-036, D-038): CH-34's own head on its grown body. Its felt must show the sheet's ember
// rims, cream ear cups, cream ruff and cocoa paws; its face sits where CH-34's does; its rig, buds and
// brush are as the game expects; and only a family with a made budling draws one (the others stand in with
// their hatchling).
test('the fox budling: its recorded file, CH-34\'s felt and face, rig, brush and buds', async () => {
  const { BUDLINGS, modelFor, coatColours, feltColours } = await import('../src/core/creatures.js');
  const spec = BUDLINGS.fox, file = new Uint8Array(readFileSync(new URL('../../assets/budlings/' + spec.file, import.meta.url)));
  assert.equal(createHash('sha256').update(file).digest('hex'), spec.sha256);
  const report = JSON.parse(readFileSync(new URL('../../assets/budlings/fox/budling-fox.json', import.meta.url), 'utf8'));
  assert.ok(Math.abs(report.bounds.min[1] - spec.bounds.floor) < 0.001 && Math.abs(report.bounds.max[1] - spec.bounds.top) < 0.001);
  assert.ok(report.triangles <= 16000);
  const look = { coat: ['#e8bd77', '#a99bc9'], tail: 'short' };
  const prep = prepareCreature(file.slice(), 'fox', look, 'budling');
  assert.equal(prep.stage, 'budling');
  // CH-34's growth line: 1.25 times the hatchling, floor to ear tips
  assert.ok(Math.abs(prep.scale * (spec.bounds.top - spec.bounds.floor) - spec.height) < 1e-9 && Math.abs(spec.height / FAMILIES.fox.height - 1.25) < 1e-9);
  const g = readGlb(prep.glb), names = new Set(g.json.nodes.map(n => n.name));
  for (const b of [spec.bones.nub, spec.bones.head, spec.bones.chest, ...spec.bones.tail, ...spec.bones.sway.left, ...spec.bones.sway.right, ...spec.bones.legs.map(([b]) => b)]) assert.ok(names.has(b), 'no bone ' + b);
  assert.deepEqual(g.json.nodes.find(n => n.name === spec.bones.nub).scale, [0.62, 0.62, 0.62]);   // a short tail shrinks here
  const world = (p, bone) => worldAt(g, p, bone);
  // the face as CH-34 draws it: the eyes either side of the muzzle, level with the top of the nose, on the
  // front of the face; the blush lower and further out, on the cheeks
  const pin = name => prep.pins.filter(p => p.name === name).map(p => world(p.p, spec.bones.head));
  const [eL, eR] = [pin('eyeL')[0], pin('eyeR')[0]], blush = pin('blush');
  assert.ok(Math.abs(eL[0] + eR[0]) < 0.01 && Math.abs(eL[1] - eR[1]) < 0.01 && Math.abs(eL[1] - 1.29) < 0.04 && eL[2] > 0.75, 'eyes at ' + eL.map(x => x.toFixed(2)));
  for (const b of blush) assert.ok(Math.abs(b[0]) > Math.abs(eL[0]) + 0.1 && b[1] < eL[1] - 0.05, 'blush at ' + b.map(x => x.toFixed(2)));
  // the felt, in the family's own colours: CH-34's ember at the ear tips, cream in the cups, a cream ruff and
  // cocoa paws, on apricot
  const prim = g.json.meshes[0].primitives[0];
  const view = (a, n, T) => viewOf(g, a, n, T);
  const P = view(prim.attributes.POSITION, 3, Float32Array), Jn = view(prim.attributes.JOINTS_0, 4, Uint16Array), Wn = view(prim.attributes.WEIGHTS_0, 4, Float32Array);
  const n = P.length / 3, own = coatColours(P, spec, feltColours(spec)), C = feltColours(spec);
  const rgb = i => [own[i * 4] / 255, own[i * 4 + 1] / 255, own[i * 4 + 2] / 255], near = (a, b, e = 0.06) => a.every((x, k) => Math.abs(x - b[k]) < e);
  const pick = (test, score) => { let best = -1; for (let i = 0; i < n; i++) { const q = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]]; if (test(q) && (best < 0 || score(q) > score([P[best * 3], P[best * 3 + 1], P[best * 3 + 2]]))) best = i; } return best; };
  assert.deepEqual(spec.zones.map(z => z.color), ['belly', 'tip', 'muzzle', 'rim', 'inner', 'nose', 'paw']);
  for (const s of [1, -1]) {
    const tip = pick(q => q[0] * s > 0.2, q => q[1]), cup = pick(q => q[0] * s > 0.3 && q[0] * s < 0.5 && Math.abs(q[1] - 1.75) < 0.04, q => q[2]);
    assert.ok(near(rgb(tip), C.rim), 'ear tip ' + rgb(tip)); assert.ok(near(rgb(cup), C.inner), 'ear cup ' + rgb(cup));
    const paw = pick(q => q[0] * s > 0.05 && q[1] < 0.04, q => q[2]);
    assert.ok(near(rgb(paw), C.paw, 0.1), 'front paw ' + rgb(paw));
  }
  const ruff = pick(q => Math.abs(q[0]) < 0.05 && Math.abs(q[1] - 0.7) < 0.03, q => q[2]), crown = pick(q => Math.abs(q[0]) < 0.05, q => q[1]);
  assert.ok(near(rgb(ruff), C.belly), 'ruff ' + rgb(ruff)); assert.ok(near(rgb(crown), C.base), 'crown ' + rgb(crown));
  // the painted felt in the game's GLB is these same colours, pulled toward the pair's
  const acc = g.json.accessors[prim.attributes.COLOR_0], bv = g.json.bufferViews[acc.bufferView], colours = new Set();
  for (let i = 0; i < acc.count; i++) { const o = bv.byteOffset + i * 4; colours.add(g.bin[o] + ',' + g.bin[o + 1] + ',' + g.bin[o + 2]); }
  assert.ok(colours.size > spec.zones.length);
  // its brush, unchanged: the point is cream like the hatchling's tip, and nothing behind the rump follows the
  // head, though the brush rises as high as the neck
  const headJoint = g.json.skins[0].joints.findIndex(i => g.json.nodes[i].name === spec.bones.head);
  let point = -1, behind = 0;
  for (let i = 0; i < n; i++) {
    if (P[i * 3 + 2] < -0.9 && (point < 0 || P[i * 3 + 1] > P[point * 3 + 1])) point = i;
    if (P[i * 3 + 2] < -0.62) { behind++; for (let k = 0; k < 4; k++) if (Jn[i * 4 + k] === headJoint) assert.ok(Wn[i * 4 + k] < 1e-6, 'the head moves the brush at ' + i); }
  }
  assert.ok(behind > 500 && P[point * 3 + 1] > 1.0, 'the brush rises to ' + P[point * 3 + 1]);
  const tipRGB = [0, 1, 2].map(k => g.bin[bv.byteOffset + point * 4 + k]);
  assert.ok(tipRGB.reduce((s, x) => s + x, 0) > 600, 'the tip is ' + tipRGB);
  // each ear tip follows its own ear bone, and nothing below the crown does
  const ears = ['ear.L', 'ear.R'].map(b => g.json.skins[0].joints.findIndex(i => g.json.nodes[i].name === b));
  for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) if (ears.includes(Jn[i * 4 + k]) && Wn[i * 4 + k] > 0.05) assert.ok(P[i * 3 + 1] > 1.55, 'an ear bone moves ' + P[i * 3 + 1]);
  // and a curl tips it over the back more gently than a hatchling's lying tail
  const curled = creaturePose(spec.bones, { t: 0, tail: 'curl', reduced: true }), hatchCurl = creaturePose(FAMILIES.fox.bones, { t: 0, tail: 'curl', reduced: true });
  assert.ok(Math.abs(curled.turns.tail3[0] - hatchCurl.turns[FAMILIES.fox.bones.tail[2]][0] * spec.bones.curl) < 1e-9 && spec.bones.curl < 1);
  // the buds on its upper back, either side of the spine and behind it, below the head
  const [A, B] = prep.buds.map(d => world(d.p, spec.bones.chest));
  assert.ok(A[0] > 0.1 && B[0] < -0.1 && A[2] < 0 && B[2] < 0 && A[1] > 0.6 && A[1] < 1.0, 'buds at ' + A.map(x => x.toFixed(2)));
  // it trots on its front legs; its tail sways; asleep, its ear tips droop
  const walk = creaturePose(spec.bones, { t: 0.2, moving: true, eyes: 1 }), sleep = creaturePose(spec.bones, { t: 0.2, asleep: true, eyes: 1 });
  for (const [b] of spec.bones.legs) assert.notEqual(walk.turns[b][0], 0);
  assert.notEqual(walk.turns[spec.bones.tail[0]][1], 0);
  assert.ok(sleep.turns['ear.L'][2] !== 0 && sleep.turns['ear.R'][2] !== 0);
  // which model a family draws at each stage
  assert.deepEqual([modelFor('fox', 'budling').key, modelFor('fox').key, modelFor('fox', 'hatchling').key, modelFor('bunny', 'budling').key, modelFor('bear', 'budling').key, modelFor('bear', 'bloom').key],
    ['budling-fox', 'hatchling-fox', 'hatchling-fox', 'budling-bunny', 'hatchling-bear', 'hatchling-bear']);
});

// The Bunny Budling (D-040): CH-28's lop ears hanging beside the body, cupped pink inside; its two petal buds
// are the felt's own, lavender and peach, and flutter on their own bones; its face sits where CH-28's does.
test('the bunny budling: its recorded file, CH-28\'s felt and face, its hanging ears and petal buds', async () => {
  const { BUDLINGS, coatColours, feltColours } = await import('../src/core/creatures.js');
  const spec = BUDLINGS.bunny, file = new Uint8Array(readFileSync(new URL('../../assets/budlings/' + spec.file, import.meta.url)));
  assert.equal(createHash('sha256').update(file).digest('hex'), spec.sha256);
  const report = JSON.parse(readFileSync(new URL('../../assets/budlings/bunny/budling-bunny.json', import.meta.url), 'utf8'));
  assert.ok(Math.abs(report.bounds.min[1] - spec.bounds.floor) < 0.001 && Math.abs(report.bounds.max[1] - spec.bounds.top) < 0.001);
  assert.ok(report.triangles <= 16000);
  const prep = prepareCreature(file.slice(), 'bunny', { coat: ['#e8bd77', '#a99bc9'], tail: 'short' }, 'budling');
  assert.equal(prep.stage, 'budling');
  assert.ok(Math.abs(prep.scale * (spec.bounds.top - spec.bounds.floor) - spec.height) < 1e-9 && Math.abs(spec.height / FAMILIES.bunny.height - 1.25) < 1e-9);
  assert.equal(prep.buds.length, 0, 'its buds are its own felt, so none are added');
  const g = readGlb(prep.glb), names = new Set(g.json.nodes.map(n => n.name));
  for (const b of [spec.bones.nub, spec.bones.head, spec.bones.chest, ...spec.bones.tail, ...spec.bones.sway.left, ...spec.bones.sway.right, ...spec.bones.legs.map(([b]) => b), ...spec.bones.buds]) assert.ok(names.has(b), 'no bone ' + b);
  // the face as CH-28 draws it: tall eyes level and wide apart above the nose, the blush below and outside them
  const pin = name => prep.pins.filter(p => p.name === name).map(p => worldAt(g, p.p, spec.bones.head));
  const [eL, eR] = [pin('eyeL')[0], pin('eyeR')[0]], nose = pin('nose')[0];
  assert.ok(Math.abs(eL[0] + eR[0]) < 0.01 && Math.abs(eL[1] - eR[1]) < 0.01 && Math.abs(eL[1] - 1.46) < 0.04 && eL[2] > 0.65, 'eyes at ' + eL.map(x => x.toFixed(2)));
  assert.ok(Math.abs(nose[0]) < 0.02 && nose[1] < eL[1] - 0.08 && nose[2] > eL[2], 'nose at ' + nose.map(x => x.toFixed(2)));
  for (const b of pin('blush')) assert.ok(Math.abs(b[0]) > Math.abs(eL[0]) + 0.1 && b[1] < eL[1] - 0.1, 'blush at ' + b.map(x => x.toFixed(2)));
  // the felt: cream outside each hanging ear and pink in its cup, the buds lavender and peach, a paler belly and pom-pom
  const prim = g.json.meshes[0].primitives[0];
  const P = viewOf(g, prim.attributes.POSITION, 3, Float32Array), N = viewOf(g, prim.attributes.NORMAL, 3, Float32Array);
  const Jn = viewOf(g, prim.attributes.JOINTS_0, 4, Uint16Array), Wn = viewOf(g, prim.attributes.WEIGHTS_0, 4, Float32Array);
  const n = P.length / 3, C = feltColours(spec), own = coatColours(P, spec, C, N);
  const rgb = i => [own[i * 4] / 255, own[i * 4 + 1] / 255, own[i * 4 + 2] / 255], near = (a, b, e = 0.06) => a.every((x, k) => Math.abs(x - b[k]) < e);
  const pick = (test, score) => { let best = -1; for (let i = 0; i < n; i++) { const q = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]]; if (test(q) && (best < 0 || score(q) > score([P[best * 3], P[best * 3 + 1], P[best * 3 + 2]]))) best = i; } return best; };
  assert.deepEqual(spec.zones.map(z => z.color), ['belly', 'inner', 'tip', 'budA', 'budB']);
  for (const s of [1, -1]) {
    let ear = 0, cup = 0;
    for (let i = 0; i < n; i++) if (P[i * 3] * s > 0.62 && P[i * 3 + 1] > 0.55 && P[i * 3 + 1] < 0.95) { ear++; if (near(rgb(i), C.inner)) cup++; }
    assert.ok(cup > ear * 0.15 && cup < ear * 0.5, 'pink in the cup: ' + cup + ' of ' + ear);
    assert.ok(near(rgb(pick(q => q[0] * s > 0.62 && q[1] > 0.55 && q[1] < 0.95, q => q[0] * s)), C.base), 'the outside of the ear is cream');
  }
  const joint = name => g.json.skins[0].joints.findIndex(i => g.json.nodes[i].name === name);
  const moved = (bone, w) => { const j = joint(bone), out = []; for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) if (Jn[i * 4 + k] === j && Wn[i * 4 + k] > w) out.push(i); return out; };
  for (const [bone, colour] of [['bud.L', 'budA'], ['bud.R', 'budB']]) {
    const felt = moved(bone, 0.5);
    assert.ok(felt.filter(i => near(rgb(i), C[colour])).length > felt.length * 0.8, bone + ' is ' + colour);
  }
  assert.ok(near(rgb(pick(q => Math.abs(q[0]) < 0.05 && Math.abs(q[1] - 0.55) < 0.03, q => q[2])), C.belly), 'belly');
  assert.ok(near(rgb(pick(q => Math.abs(q[0]) < 0.05, q => -q[2])), C.tip), 'pom-pom');
  assert.ok(near(rgb(pick(q => Math.abs(q[0]) < 0.05, q => q[1])), C.base), 'crown');
  // each ear bone moves only its own flap, below where it leaves the cheek; each bud bone only its petal, behind the neck
  for (const [bone, s] of [['ear.L', 1], ['ear.R', -1]]) for (const i of moved(bone, 0.05)) assert.ok(P[i * 3] * s > 0.5 && P[i * 3 + 1] < 1.12, bone + ' moves ' + [...P.slice(i * 3, i * 3 + 3)]);
  for (const [bone, s] of [['bud.L', 1], ['bud.R', -1]]) for (const i of moved(bone, 0.05)) assert.ok(P[i * 3] * s > 0 && P[i * 3 + 2] < -0.1 && P[i * 3 + 1] > 0.65, bone + ' moves ' + [...P.slice(i * 3, i * 3 + 3)]);
  // the flaps never swing in past the cap, which tightens as the head tilts toward their shoulder (the clearance
  // check in assets/budlings/bunny shows they meet the shoulder beyond it)
  const inward = (p, ear, side) => -side * p.turns[ear][2], tilt = (p, side) => Math.max(0, -side * p.turns[spec.bones.head][2]);
  for (let t = 0; t < 8; t += 0.01) for (const s of [{ asleep: true }, { wiggle: 1 }, { wiggle: 1, moving: true }]) {
    const p = creaturePose(spec.bones, { t, ...s });
    for (const [ear, side] of [['ear.R', -1], ['ear.L', 1]]) assert.ok(-inward(p, ear, side) >= 2.2 * tilt(p, side) - spec.bones.earIn - 1e-9, ear + ' at ' + t);
  }
  // asleep, the flaps droop in to the cap; happy, the buds flutter; held still, nothing moves
  const sleep = creaturePose(spec.bones, { t: 0, asleep: true, eyes: 1 }), still = creaturePose(spec.bones, { t: 0.1, wiggle: 1, reduced: true });
  const lift = bone => Math.max(...Array.from({ length: 100 }, (_, k) => Math.abs(creaturePose(spec.bones, { t: k * 0.01, wiggle: 1 }).turns[bone][2])));
  assert.ok(sleep.turns['ear.L'][2] < 0 && sleep.turns['ear.R'][2] > 0);
  assert.ok(lift('bud.L') > 0.15 && lift('bud.R') > 0.15, 'the buds lift ' + lift('bud.L'));
  assert.deepEqual([still.turns['bud.L'][2], still.turns['bud.R'][2]].map(Math.abs), [0, 0]);
});

test('felt masks across a tilted plane, and an ellipsoid on each side', async () => {
  const { coatColours } = await import('../src/core/creatures.js');
  const spec = { coat: { base: '#000000', x: '#ffffff' }, zones: [{ color: 'x', amount: 1, mask: [['dot', 0.5, 0.5, [0, 0.6, 0.8]], ['ell', 1, 0.9, [0.4, 0, 0], [0.2, 10, 10], 'ax']] }] };
  const out = coatColours(new Float32Array([0.4, 0, 1, -0.4, 0, 1, 0.4, 0, 0, 0, 0, 1]), spec);
  assert.deepEqual([out[0], out[4], out[8], out[12]], [255, 255, 0, 0]);   // in front of the plane on either side; behind it; between the sides
});


// Follow-through (December 21, 2026): the axolotl's frills trail a turn, the tips furthest, then settle.
test('the axolotl frills are chains in its rig, root to tip, and the bones that bend them carry felt', () => {
  const ax = readGlb(new Uint8Array(readFileSync(new URL('../../assets/hatchlings/' + FAMILIES.axolotl.file, import.meta.url))));
  const N = ax.json.nodes, at = Object.fromEntries(N.map((n, i) => [n.name, i])), spec = FAMILIES.axolotl.bones;
  const roots = spec.trail.map(c => c[0]);
  assert.deepEqual([...roots].sort(), [...spec.sway.left, ...spec.sway.right].sort(), 'every swaying frill trails');
  for (const chain of spec.trail) chain.slice(1).forEach((b, i) => assert.ok((N[at[chain[i]]].children || []).includes(at[b]), b + ' hangs from ' + chain[i]));
  // the rig's rest turns are square to the model, so turning about local Y is turning about the body's up
  for (const b of spec.trail.flat()) assert.ok(!N[at[b]].rotation || Math.abs(Math.abs(N[at[b]].rotation[3]) - 1) < 1e-6, b + ' rests square');
});
test('a turn makes the frills trail, the tips furthest; when it stops they settle; held still, nothing trails', () => {
  const tr = makeTrail(), dt = 1 / 60, rate = 2;   // turning at 2 radians a second
  let yaw = 0, s = tr.step(quatAxis([0, 1, 0], yaw), dt, false);
  for (let i = 0; i < 60; i++) { yaw += rate * dt; s = tr.step(quatAxis([0, 1, 0], yaw), dt, false); }
  assert.ok(s.root < -0.05 && s.root >= -TRAIL.max, 'the frills swing back against the turn: ' + s.root);
  assert.ok(s.tip < s.root, 'the tips lag further than the roots: ' + [s.root, s.tip]);
  const after = [];
  for (let i = 0; i < 120; i++) after.push({ ...tr.step(quatAxis([0, 1, 0], yaw), dt, false) });
  const settled = k => after.findIndex((p, i) => i > 0 && after.slice(i).every(q => Math.abs(q[k]) < 0.02));
  assert.ok(settled('root') >= 0 && settled('tip') >= 0 && settled('root') <= settled('tip'), 'roots settle first, then tips: ' + [settled('root'), settled('tip')]);
  assert.ok(Math.max(...after.map(p => p.tip)) > 0.01, 'the tips swing past rest before settling');
  assert.ok(Math.abs(after.at(-1).root) < 0.005 && Math.abs(after.at(-1).tip) < 0.005, 'two seconds on, still');
  // a jump to a new view is not a turn, and reduced motion keeps the frills where they are
  const j = makeTrail(); j.step(quatAxis([0, 1, 0], 0), dt, false);
  const jumped = j.step(quatAxis([0, 1, 0], 2), dt, false);
  assert.equal(jumped.root, 0);
  const r = makeTrail(); r.step(quatAxis([0, 1, 0], 0), dt, true);
  assert.deepEqual({ ...r.step(quatAxis([0, 1, 0], 0.03), dt, true) }, { root: 0, tip: 0, tail: 0, tailTip: 0, eyes: 1 });
});
test('the pose bends each frill from its root, the bend along its length reaching the tip', () => {
  const B = FAMILIES.axolotl.bones, trail = { root: 0.2, tip: 0.32 };
  const p = creaturePose(B, { t: 1, eyes: 1, trail }), still = creaturePose(B, { t: 1, eyes: 1, reduced: true, trail });
  for (const [root, ...rest] of B.trail) {
    assert.ok(Math.abs(p.turns[root][1] - 0.2) < 1e-9, root);
    const along = rest.reduce((a, b) => a + p.turns[b][1], p.turns[root][1]);
    assert.ok(Math.abs(along - (rest.length ? 0.32 : 0.2)) < 1e-9, root + ' to its tip');
    assert.equal(still.turns[root][1], 0);
  }
  assert.equal(creaturePose(B, { t: 1, eyes: 1 }).turns['frill1.L'][1], 0, 'no trail, no change');
});
// a quarter turn in 0.45 s after half a second's rest, as in the readable axolotl clip
const lookRound = (tr, fps = 60, secs = 2.6, size = Math.PI / 2, take = 0.45) => {
  const rows = [], ease = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  for (let i = 0; i <= secs * fps; i++) { const t = i / fps; rows.push({ t, ...tr.step(quatAxis([0, 1, 0], size * ease((t - 0.5) / take)), 1 / fps, false) }); }
  return rows;
};
test('looking round, it blinks once as the turn starts and its eyes are open again by the end', () => {
  for (const fps of [30, 60]) {
    const rows = lookRound(makeTrail(), fps), shut = rows.filter(p => p.eyes < 0.5);
    assert.ok(shut.length && shut[0].t > 0.5 && shut[0].t < 0.8, fps + ' closes in the first half of the turn: ' + shut[0]?.t);
    assert.ok(shut.at(-1).t < 0.95 && Math.min(...rows.map(p => p.eyes)) < 0.2, fps + ' open before it arrives: ' + shut.at(-1).t);
    assert.ok(rows.filter(p => p.t > 1.1).every(p => p.eyes === 1), 'and only once');
  }
  const small = lookRound(makeTrail(), 60, 2, 0.15);   // a small shuffle isn't looking round
  assert.ok(small.every(p => p.eyes === 1));
  // turning on and on is one look, not a flutter
  const spin = makeTrail(); let yaw = 0, blinks = 0, was = 1;
  for (let i = 0; i < 600; i++) { yaw += 2 / 60; const e = spin.step(quatAxis([0, 1, 0], yaw), 1 / 60, false).eyes; if (e < 0.5 && was >= 0.5) blinks++; was = e; }
  assert.equal(blinks, 1);
});
test('the tail comes round after the turn, base first, and settles', () => {
  const rows = lookRound(makeTrail()), at = k => rows.reduce((a, p) => (Math.abs(p[k]) > Math.abs(a[k]) ? p : a));
  assert.ok(at('tail').tail < -0.1 && at('tailTip').tailTip < at('tail').tail, 'it lags against the turn, the end furthest');
  assert.ok(at('tail').t < at('tailTip').t && at('tailTip').t > 0.95, 'the end is still furthest behind just after the stop: ' + at('tailTip').t);
  assert.ok(rows.filter(p => p.t > 2).every(p => Math.abs(p.tail) < 0.02 && Math.abs(p.tailTip) < 0.03), 'settled within about a second');
});
test('every family and budling follows with its tail and blinks; reduced motion does neither', () => {
  const trail = { root: 0, tip: 0, tail: -0.2, tailTip: -0.3, eyes: 0.12 };
  for (const { bones: B } of [...Object.values(FAMILIES), ...Object.values(BUDLINGS)]) {
    const p = creaturePose(B, { t: 1, eyes: 1, trail }), base = creaturePose(B, { t: 1, eyes: 1 }), still = creaturePose(B, { t: 1, eyes: 1, reduced: true, trail });
    const along = B.tail.reduce((a, b) => a + p.turns[b][1] - base.turns[b][1], 0);
    assert.ok(Math.abs(along + 0.3) < 1e-9, B.tail[0] + ' ' + along);
    assert.ok(p.eyes < 0.2 && base.eyes > 0.9 && still.eyes > 0.9);
    for (const b of B.tail) assert.equal(still.turns[b][1], 0);
  }
});
test("a hatchling's two eyes match, turned out along its cheeks and close to the felt", () => {
  const facing = ([x, y, z, w]) => [2 * (x * z + w * y), 2 * (y * z - w * x), 1 - 2 * (x * x + y * y)];
  for (const [family, spec] of Object.entries(FAMILIES)) {
    const file = new Uint8Array(readFileSync(new URL('../../assets/hatchlings/' + spec.file, import.meta.url)));
    const [L, R] = ['eyeL', 'eyeR'].map(n => prepareCreature(file.slice(), family).pins.find(p => p.name === n)), l = facing(L.r), r = facing(R.r);
    assert.ok(Math.abs(l[0] + r[0]) < 0.02 && Math.abs(l[1] - r[1]) < 0.02, family + ': both eyes sit at the same angle');
    const out = Math.asin(r[0]) * 180 / Math.PI;
    assert.ok(out > 18 && out < 38, family + ': turned out ' + out.toFixed(1) + ' degrees');
    assert.ok(Math.abs(L.p[2] - R.p[2]) < 0.02, family + ': level with each other');
  }
});
