// Mrs. Birdsong's felt skin (D-089): the answer worked out ahead of time still belongs to her model.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Mat4, Vec3, Frustum } from 'playcanvas';
import { skinBounds, unpack, unpackHat, pack, TONE } from '../src/render/felt-skin.js';
import { readGlb } from '../src/core/creatures.js';
import { BIRDSONG } from '../src/core/content.js';
const read = p => new Uint8Array(readFileSync(new URL(p, import.meta.url)));

test('her skin file opens, is whole, and hangs on bones she has', () => {
  const bytes = read('../../assets/residents/mrs-birdsong-r02-skin.bin'), s = unpack(bytes), n = s.pos.length / 3, { json } = readGlb(read('../../assets/residents/mrs-birdsong-r02.glb')), names = new Set(json.nodes.map(x => x.name));
  const count = json.meshes.flatMap(m => m.primitives).filter(p => json.materials[p.material].name === 'Skin felt' && p.attributes.JOINTS_0 != null).reduce((a, p) => a + json.accessors[p.attributes.POSITION].count, 0);
  assert.equal(n, count, 'made from another version of her model: run asset-foundry/felt-yarn-character/scripts/skin.py');
  assert.equal(s.nor.length, n * 3); for (const k of ['col', 'jnt', 'wgt']) assert.equal(s[k].length, n * 4);
  for (const b of s.bones) assert.ok(names.has(b.name) && b.back.every(Number.isFinite), b.name);
  assert.ok(s.idx.every(i => i < n)); assert.ok(s.jnt.every(j => j < s.bones.length)); assert.ok(s.pos.every(x => Math.abs(x) < 2.2));
  const loose = json.meshes.find(m => m.name === 'Loose wool'); assert.equal(s.bald.length, Math.ceil(json.accessors[loose.primitives[0].attributes.POSITION].count / 40));
  assert.deepEqual(pack(s), bytes);
});
test('her felt and straw hats are whole, sit above her eyes and are open nowhere on top', () => {
  for (const s of ['spring', 'summer']) {
    const h = unpackHat(read(`../../assets/residents/mrs-birdsong-r02-hat-${s}.bin`)), n = h.pos.length / 3; assert.equal(h.season, s); assert.ok(h.idx.every(i => i < n)); assert.equal(h.wool.length, h.idx.length / 3); assert.equal(h.col.length, n * 4);
    let low = 9, top = 0, near = 9; for (let i = 0; i < n; i++) { low = Math.min(low, h.pos[i * 3 + 1]); top = Math.max(top, h.pos[i * 3 + 1]); if (h.pos[i * 3 + 1] > 2.05) near = Math.min(near, Math.hypot(h.pos[i * 3], h.pos[i * 3 + 2] - 0.125)); }
    assert.ok(low > 1.6 && top < 2.15, `${s} ${low} ${top}`); assert.ok(near < 0.02);
  }
});
test('the tone in her character file is the one the game gives her', () => {
  const c = JSON.parse(readFileSync(new URL('../../experiments/felt-birdsong-r02/mrs-birdsong-r02.json', import.meta.url), 'utf8')); assert.deepEqual(c.skin.tone, TONE);
});
test('her page never mentions the household mystery', () => {
  const all = JSON.stringify(BIRDSONG.notes); for (const w of ['Mr. Birdsong', 'husband', 'slippers', 'second cup', 'crossword']) assert.ok(!all.includes(w), w);
});

test('a moving limb or a stray fibre at the edge keeps the skin in view', () => {
  const skin = { pos: [0, 0, 0], jnt: [0, 1, 0, 0], wgt: [128, 127, 0, 0] };
  const wool = { root: [-1, 0, 0], bone: [0, 0, 0, 0], hold: [255, 0, 0, 0], count: 1 };
  const bounds = skinBounds(skin, wool), camera = new Frustum(), bones = [new Mat4(), new Mat4()];
  camera.setFromMat4(new Mat4());
  const at = x => bounds(new Mat4().setTranslate(x, 0, 0), bones, 0.01, 1);
  assert.ok(camera.containsAabb(at(2.1)));
  assert.equal(camera.containsAabb(at(4)), false);
  bones[1].setTranslate(-6, 0, 0);
  assert.ok(at(4).containsPoint(new Vec3(1, 0, 0)));
  assert.ok(camera.containsAabb(at(4)));
  bones[1].setIdentity();
  assert.equal(camera.containsAabb(at(4)), false);
});
