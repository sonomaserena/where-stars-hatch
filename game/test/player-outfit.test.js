// The player's clothes (build plan 2.19): each outfit is cut on her own skeleton, folds the way her bones say, stays inside its allowance, and a change
// that fails or is overtaken leaves her in what she had on
import test from 'node:test';
import assert from 'node:assert/strict';
import { copyFileSync, mkdtempSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { Mat4, Vec3 } from 'playcanvas';
import { checkPatch, sameBind, wardrobe } from '../src/render/player-outfit.js';
import { SKINS, TONE, OUTFITS, outfitOf } from '../src/core/you.js';

import { pack, unpack, redye } from '../src/render/felt-skin.js';

const dir = new URL('../../assets/residents/', import.meta.url).pathname, box = mkdtempSync(tmpdir() + '/outfit-'); copyFileSync(dir + 'draco/draco_decoder_gltf.js', box + '/d.cjs');
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'draco3d.decoder': await createRequire(import.meta.url)(box + '/d.cjs')({ wasmBinary: readFileSync(dir + 'draco/draco_decoder_gltf.wasm') }) });
const open = async p => (await io.readBinary(new Uint8Array(readFileSync(dir + p)))).getRoot();
const skinOf = r => { const s = r.listSkins()[0], a = s.getInverseBindMatrices(); return { boneNames: s.listJoints().map(j => j.getName()), inverseBindPose: s.listJoints().map((_, i) => { const m = new Mat4(); m.data.set(a.getElement(i, [])); return m; }) }; };
const restOf = r => r.listSkins()[0].listJoints().map(j => [...j.getTranslation(), ...j.getRotation(), ...j.getScale()]);
const full = await open('player-bare.glb'), body = await open('light/player-bare.glb'), hers = skinOf(body), files = OUTFITS.filter(o => o.file);
const ALLOWED = 36759;      // the triangles of her own jumper and trousers, nap included. The shoes stay on, and loose wool is counted apart

for (const { key, file } of files) test(`${key} is cut on her own bones and keeps to its allowance`, async () => {
  for (const path of [file + '.glb', `light/${file}.glb`]) {
    const root = await open(path), skin = skinOf(root); assert.equal(root.listSkins().length, 1); assert.equal(root.listAnimations().length, 0); assert.equal(skin.boneNames.length, 22); assert.ok(sameBind(hers, skin), path);
    const source = path.startsWith('light/') ? body : full;
    assert.ok(sameBind(skinOf(source), skin), path);
    const rest = restOf(source);
    restOf(root).forEach((q, i) => q.forEach((x, k) => assert.ok(Math.abs(x - rest[i][k]) < 2e-4, `${path}: ${skin.boneNames[i]} rests somewhere else`)));
    // each bone turned and moved its own way. Where the packed weights put a point against where they'd put it worked out one bone at a time
    const pose = hers.inverseBindPose.map((b, i) => new Mat4().setFromAxisAngle(new Vec3(1, i, 2).normalize(), i * 7).mul(b.clone().invert()));
    let tris = 0, worst = 0; const seen = { sleeve: 0, hip: 0, ankle: 0 };
    for (const mesh of root.listMeshes()) for (const p of mesh.listPrimitives()) {
      const cloth = p.getMaterial().getName(); if (!/^Loose/.test(cloth)) tris += p.getIndices().getCount() / 3;
      const P = p.getAttribute('POSITION'), J = p.getAttribute('JOINTS_0'), W = p.getAttribute('WEIGHTS_0'), raw = W.getArray(), a = [], j = [], w = [];
      assert.equal(J.getType(), 'VEC4'); assert.equal(W.getType(), 'VEC4'); assert.ok(W.getNormalized());
      assert.ok(J.getArray().every(joint => joint < 22));
      assert.ok(!p.getAttribute('JOINTS_1') && !p.getAttribute('WEIGHTS_1'));
      assert.ok(raw instanceof Uint8Array); for (let i = 0; i < raw.length; i += 4) assert.equal(raw[i] + raw[i + 1] + raw[i + 2] + raw[i + 3], 255);
      // The dress has no sleeves or trouser legs. Check every limb witness on its shadow mesh.
      const stride = mesh.getName() === 'Limb shade' ? 1 : 23;
      for (let i = 0; i < P.getCount(); i += stride) {
        P.getElement(i, a); J.getElement(i, j); W.getElement(i, w); assert.ok(j.every(x => x < 22));
        const at = new Vec3(...a), one = new Vec3(), blend = new Mat4(), t = new Vec3(); blend.data.fill(0);
        for (let q = 0; q < 4; q++) if (w[q]) { new Mat4().mul2(pose[j[q]], hers.inverseBindPose[j[q]]).data.forEach((x, k) => { blend.data[k] += w[q] * x; }); pose[j[q]].transformPoint(skin.inverseBindPose[j[q]].transformPoint(at, t), t); one.add(t.mulScalar(w[q])); }
        worst = Math.max(worst, blend.transformPoint(at).distance(one));
        const top = skin.boneNames[j[w.indexOf(Math.max(...w))]]; if (/Arm|Hand/.test(top)) seen.sleeve++; else if (/Pelvis|Thigh/.test(top)) seen.hip++; else if (/Shin|Foot/.test(top)) seen.ankle++;
      }
    }
    assert.ok(worst < 1e-3, `${path}: a point lands ${worst} away`); assert.ok(Object.values(seen).every(n => n > 20), JSON.stringify(seen));
    if (path.startsWith('light/')) assert.ok(tris <= ALLOWED, `${tris} triangles`);
  }
});
test('clothes cut for anyone else are turned away', () => {
  const copy = () => ({ boneNames: [...hers.boneNames], inverseBindPose: hers.inverseBindPose.map(m => m.clone()) }); assert.ok(sameBind(hers, copy()));
  const moved = copy(); moved.inverseBindPose[5].data[12] += 0.01; assert.ok(!sameBind(hers, moved));
  const gone = copy(); gone.boneNames.pop(); gone.inverseBindPose.pop(); assert.ok(!sameBind(hers, gone));
  const swapped = copy(); [swapped.boneNames[3], swapped.boneNames[4]] = [swapped.boneNames[4], swapped.boneNames[3]]; assert.ok(!sameBind(hers, swapped));
});
test('a change of clothes that fails or is overtaken leaves her as she was', async () => {
  const mi = { material: { name: 'Knit' }, visible: true, skinInstance: { bones: [{}], skin: hers }, mesh: {} }, let_go = [], doll = {}; let changes = 0;
  wardrobe(doll, { findComponents: () => [{ meshInstances: [mi], layers: [0], rootBone: null }] }, { open: async b => b, release: a => let_go.push(a), ready: async () => true, changed: () => changes++ });
  const star = outfitOf('star-sweater'), own = outfitOf('default'), as = () => [doll.dressed, doll.wanted, doll.outfit(), mi.visible, changes];
  await assert.rejects(doll.wearOutfit(star, async () => { throw Error('offline'); }), /offline/); assert.deepEqual(as(), ['default', 'default', null, true, 0]);
  const torn = { resource: { instantiateRenderEntity() { throw Error('torn'); } } };
  await assert.rejects(doll.wearOutfit(star, async () => torn), /torn/); assert.deepEqual(as(), ['default', 'default', null, true, 0]); assert.deepEqual(let_go, [torn]);
  let arrive; const slow = doll.wearOutfit(star, () => new Promise(r => { arrive = r; })); assert.equal(doll.wanted, 'star-sweater');
  assert.equal(await doll.wearOutfit(own), true); arrive(torn); assert.equal(await slow, false); assert.deepEqual(as(), ['default', 'default', null, true, 0]);
});
test('the projecting hood and its lining stay on the chest when the head turns', async () => {
  const { file } = outfitOf('star-hoodie');
  for (const path of [file + '.glb', 'light/' + file + '.glb']) {
    const root = await open(path), spine = skinOf(root).boneNames.indexOf('Spine');
    let fold = 0, lip = 0;
    for (const mesh of root.listMeshes()) for (const part of mesh.listPrimitives()) {
      if (part.getMaterial().getName() !== 'Cloth felt') continue;
      const points = part.getAttribute('POSITION');
      for (let i = 0; i < points.getCount(); i++) {
        const [, y, z] = points.getElement(i, []);
        // Behind the back panel, above the waist. Exclude the separate nap.
        if (z >= -0.21 || y < 0.8) continue;
        const joints = part.getAttribute('JOINTS_0').getElement(i, []);
        const weights = part.getAttribute('WEIGHTS_0').getElement(i, []);
        assert.equal(weights[joints.indexOf(spine)], 1, path);
        if (y < 0.95) fold++;
        if (y > 1) lip++;
      }
    }
    assert.ok(fold && lip, path);
  }
});

for (const { key, skinFile: file } of files.filter(o => o.skinFile)) test(key + ' skin follows live binds, all eight dyes start from the original, broken draws are rejected', () => {
  const live = { skin: hers, bones: hers.boneNames.map(name => ({ name })) };
  const read = prefix => new Uint8Array(readFileSync(dir + prefix + file + '.bin'));
  const bytes = read('light/');
  for (const source of [bytes, read('')]) checkPatch(source, live);
  const original = unpack(bytes);
  assert.equal(original.flat.length, original.pos.length / 3);
  const dyes = SKINS.map(({tone}) => unpack(redye(bytes, TONE, tone)));
  assert.equal(new Set(dyes.map(s => s.col.slice(0,3).join())).size, 8);
  for (const skin of dyes) for (const k of ['pos','nor','jnt','wgt','idx','flat']) assert.deepEqual(skin[k], original[k]);
  assert.deepEqual(bytes, read('light/'));
  for (const breakIt of [s => s.idx[0] = 65535, s => s.wgt[0]--, s => s.jnt[0] = 255,
    s => s.bones[0].name = 'lost', s => s.bones[1].ibp[12] += .1]) {
    const bad = unpack(bytes); breakIt(bad); assert.throws(() => checkPatch(pack(bad), live));
  }
});

test('the Pinafore’s throat never swells past the chest below it, and reaches her chin', () => {
  for (const at of ['light/', '']) {
    const { pos, jnt, wgt, bones } = unpack(new Uint8Array(readFileSync(dir + at + 'player-outfit-golden-pinafore-skin.bin'))), head = bones.findIndex(b => b.name === 'Head'), line = [];
    for (let i = 0; i < pos.length / 3; i++) { const [x, y, z] = pos.subarray(i * 3, i * 3 + 3); if (Math.abs(x) < 0.004 && z > 0 && y > 0.89) line.push([y, z, i]); }
    line.sort((a, b) => a[0] - b[0]); assert.ok(line.length > 8);
    let least = line[0][1]; for (const [y, z] of line) { assert.ok(z < least + 0.004, `${at || 'full'}: a ridge at ${y.toFixed(3)}`); least = Math.min(least, z); }      // it was 0.026
    const [y, , top] = line.at(-1); assert.ok(y > 1.08); let held = 0; for (let k = top * 4; k < top * 4 + 4; k++) if (jnt[k] === head) held += wgt[k]; assert.equal(held, 255);
  }
});
