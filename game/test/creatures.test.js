// The hatchlings and budlings: the recorded files, their painted felt, their faces and how they move.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { FAMILIES, BUDLINGS, prepareCreature, readGlb, creaturePose, makeTrail, TRAIL } from '../src/core/creatures.js';
import { quatAxis } from '../src/core/math.js';

// Every family (D-016, D-024): the same checks for each, against its own rig and settings.
for (const family of ['bunny', 'fox', 'bear', 'axolotl']) {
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
    assert.deepEqual(pins.filter(n => n !== 'nose' && n !== 'crescent'), ['blush', 'blush', 'eyeL', 'eyeR', 'mouth', 'mouth']);
    const [eyeL, eyeR] = ['eyeL', 'eyeR'].map(n => prep.pins.find(p => p.name === n)), mouth = prep.pins.find(p => p.name === 'mouth');
    assert.ok(eyeL.p[0] < 0 && eyeR.p[0] > 0, 'eyes either side');
    assert.ok(eyeL.p[1] > mouth.p[1], 'eyes above the mouth');
    // the bounds are the mesh's own, so every family stands on the ground at the same height (the bear is round underneath, and
    // his feet, not his seat, are at floor: felt-bear.test.js)
    const pos = g.json.accessors[prim.attributes.POSITION];
    assert.ok(Math.abs(pos.min[1] - (spec.bounds.under ?? spec.bounds.floor)) < 0.02 && Math.abs(pos.max[1] - spec.bounds.top) < 0.02, `${family} bounds ${pos.min[1]} ${pos.max[1]}`);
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
test('the fox budling: his recorded file, his size, his bones and his face, and the Hatchling that stands in for him', async () => {
  const { BUDLINGS, modelFor } = await import('../src/core/creatures.js');
  const spec = BUDLINGS.fox, file = new Uint8Array(readFileSync(new URL('../../assets/budlings/' + spec.file, import.meta.url)));
  assert.equal(createHash('sha256').update(file).digest('hex'), spec.sha256);
  const look = { coat: ['#e8bd77', '#a99bc9'], tail: 'short' }, prep = prepareCreature(file.slice(), 'fox', look, 'budling'); assert.equal(prep.stage, 'budling');
  // CH-34's growth line: 1.25 times the hatchling, floor to ear tips
  assert.ok(Math.abs(prep.scale * (spec.bounds.top - spec.bounds.floor) - spec.height) < 1e-9 && Math.abs(spec.height / FAMILIES.fox.height - 1.25) < 1e-9);
  const g = readGlb(prep.glb), names = new Set(g.json.nodes.map(n => n.name)), prim = g.json.meshes[0].primitives[0], P = viewOf(g, prim.attributes.POSITION, 3, Float32Array); let lo = 9, hi = -9; for (let i = 1; i < P.length; i += 3) { lo = Math.min(lo, P[i]); hi = Math.max(hi, P[i]); }
  assert.ok(Math.abs(hi - spec.bounds.top) < 0.001 && Math.abs(lo - spec.bounds.under) < 0.001); assert.ok(g.json.accessors[prim.indices].count / 3 <= 60000);
  for (const b of [spec.bones.nub, spec.bones.head, spec.bones.chest, ...spec.bones.tail, ...spec.bones.sway.left, ...spec.bones.sway.right, ...spec.bones.legs.map(([b]) => b)]) assert.ok(names.has(b), 'no bone ' + b);
  // the face as CH-34 draws it: a matched pair of eyes on the front of his face, the blush lower and further out
  const pin = name => prep.pins.filter(p => p.name === name).map(p => worldAt(g, p.p, spec.bones.head)), [eL, eR] = [pin('eyeL')[0], pin('eyeR')[0]].sort((a, b) => b[0] - a[0]);
  assert.ok(Math.abs(eL[0] + eR[0]) < 0.01 && Math.abs(eL[1] - eR[1]) < 0.01 && eL[2] > 0.6, 'eyes at ' + eL.map(x => x.toFixed(2)));
  for (const b of pin('blush')) assert.ok(Math.abs(b[0]) > Math.abs(eL[0]) + 0.1 && b[1] < eL[1] - 0.05, 'blush at ' + b.map(x => x.toFixed(2)));
  assert.deepEqual(prep.buds, [], 'his feather buds are his own');
  // if his file can't be fetched he's his own Hatchling, drawn bigger, with one pair of buds on his upper back either side of the spine
  const stand = prepareCreature(new Uint8Array(readFileSync(new URL('../../assets/hatchlings/' + FAMILIES.fox.file, import.meta.url))), 'fox', look); assert.equal(stand.stage, 'hatchling'); assert.equal(stand.buds.length, 2);
  // it trots on all four legs; asleep, its ear tips droop
  const walk = creaturePose(spec.bones, { t: 0.2, moving: true, eyes: 1 }), sit = creaturePose(spec.bones, { t: 0.2, eyes: 1 }), sleep = creaturePose(spec.bones, { t: 0.2, asleep: true, eyes: 1 });
  for (const [b] of spec.bones.legs) assert.notEqual(walk.turns[b][0], sit.turns[b][0]);
  assert.ok(sleep.turns['ear2.L'][2] !== sit.turns['ear2.L'][2] && sleep.turns['ear2.R'][2] !== sit.turns['ear2.R'][2]);
  // which model a family draws at each stage
  assert.deepEqual([modelFor('fox', 'budling').key, modelFor('fox').key, modelFor('fox', 'hatchling').key, modelFor('bunny', 'budling').key, modelFor('bear', 'budling').key, modelFor('bear', 'bloom').key],
    ['budling-fox', 'hatchling-fox', 'hatchling-fox', 'budling-bunny', 'budling-bear', 'hatchling-bear']);
});

// The Bunny Budling (CH-28, 2.12), as the garden loads her. Her poses, her felt and her ears are budling-bunny.test.js's
test('the bunny budling: her recorded file, CH-28\'s face, and who stands in if it can\'t be fetched', async () => {
  const { BUDLINGS } = await import('../src/core/creatures.js');
  const spec = BUDLINGS.bunny, file = new Uint8Array(readFileSync(new URL('../../assets/budlings/' + spec.file, import.meta.url))), look = { coat: ['#e8bd77', '#a99bc9'], tail: 'short' };
  assert.equal(createHash('sha256').update(file).digest('hex'), spec.sha256);
  const prep = prepareCreature(file.slice(), 'bunny', look, 'budling'), g = readGlb(prep.glb), names = new Set(g.json.nodes.map(n => n.name));
  assert.equal(prep.stage, 'budling'); assert.ok(Math.abs(prep.scale * (spec.bounds.top - spec.bounds.floor) - spec.height) < 1e-9 && Math.abs(spec.height / FAMILIES.bunny.height - 1.25) < 1e-9);
  for (const b of [spec.bones.nub, spec.bones.head, spec.bones.chest, ...spec.bones.tail, ...spec.bones.legs.map(([b]) => b), ...['L', 'R'].flatMap(s => [1, 2, 3, 4].map(i => `ear${i}.${s}`))]) assert.ok(names.has(b), 'no bone ' + b);
  // the face as CH-28 draws it: tall eyes level and wide apart above the nose, the blush below and outside them
  const pin = name => prep.pins.filter(p => p.name === name).map(p => worldAt(g, p.p, spec.bones.head)), [eL, eR] = [pin('eyeL')[0], pin('eyeR')[0]], nose = pin('nose')[0];
  assert.ok(Math.abs(eL[0] + eR[0]) < 0.01 && Math.abs(eL[1] - eR[1]) < 0.01 && Math.abs(eL[1] - 2.19) < 0.04 && eL[2] > 1, 'eyes at ' + eL.map(x => x.toFixed(2)));
  assert.ok(Math.abs(nose[0]) < 0.02 && nose[1] < eL[1] - 0.08 && nose[2] > eL[2], 'nose at ' + nose.map(x => x.toFixed(2)));
  for (const b of pin('blush')) assert.ok(Math.abs(b[0]) > Math.abs(eL[0]) + 0.1 && b[1] < eL[1] - 0.1, 'blush at ' + b.map(x => x.toFixed(2)));
  assert.deepEqual(prep.buds, [], 'her leaf buds are her own');
  const stand = prepareCreature(new Uint8Array(readFileSync(new URL('../../assets/hatchlings/' + FAMILIES.bunny.file, import.meta.url))), 'bunny', look); assert.equal(stand.stage, 'hatchling'); assert.equal(stand.buds.length, 2);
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
    const round = B.felt === 'budling-axolotl', lean = B.felt === 'budling-fox' ? 0.101 : 0.05;   // he sits with his long fin laid round his side, as Serena approved it, so it rests well off centre
    const p = creaturePose(B, { t: 2, eyes: 1, trail }), base = creaturePose(B, { t: 2, eyes: 1 }), still = creaturePose(B, { t: 2, eyes: 1, reduced: true, trail });   // (at one second the bear is blinking by himself)
    const along = B.tail.reduce((a, b) => a + p.turns[b][1] - base.turns[b][1], 0);
    assert.ok(Math.abs(along + 0.3) < 1e-9, B.tail[0] + ' ' + along);
    assert.ok(p.eyes < 0.2 && base.eyes > 0.9 && still.eyes > 0.9);
    const quiet = creaturePose(B, { t: 7, eyes: 1, reduced: true }); for (const b of B.tail) { assert.equal(still.turns[b][1], quiet.turns[b][1], b); assert.ok(round || Math.abs(still.turns[b][1]) < lean, b); }   // (the fox's rests a hair off centre, and grown, his full curl leans a little to one side, as on CH-34)
  }
});
test("a hatchling's two eyes match, turned out along its cheeks and close to the felt", () => {
  const facing = ([x, y, z, w]) => [2 * (x * z + w * y), 2 * (y * z - w * x), 1 - 2 * (x * x + y * y)];
  for (const [family, spec] of Object.entries(FAMILIES)) {
    const file = new Uint8Array(readFileSync(new URL('../../assets/hatchlings/' + spec.file, import.meta.url)));
    const [L, R] = ['eyeL', 'eyeR'].map(n => prepareCreature(file.slice(), family).pins.find(p => p.name === n)), l = facing(L.r), r = facing(R.r);
    assert.ok(Math.abs(l[0] + r[0]) < 0.02 && Math.abs(l[1] - r[1]) < 0.02, family + ': both eyes sit at the same angle');
    // (the fox's face is broad and flat across the mask, as his sheet draws it, so his look more nearly straight at you)
    const out = Math.asin(r[0]) * 180 / Math.PI;
    assert.ok(out > (family === 'fox' ? 8 : 16) && out < 38, family + ': turned out ' + out.toFixed(1) + ' degrees');
    assert.ok(Math.abs(L.p[2] - R.p[2]) < 0.02, family + ': level with each other');
  }
});
