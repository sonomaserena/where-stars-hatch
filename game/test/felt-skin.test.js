// Mrs. Birdsong's felt skin (D-089): the answer worked out ahead of time still belongs to her model.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { unpack, pack } from '../src/render/felt-skin.js';
import { readGlb } from '../src/core/creatures.js';
import { BIRDSONG } from '../src/core/content.js';
const read = p => new Uint8Array(readFileSync(new URL(p, import.meta.url)));

test('her skin file opens, is whole, and hangs on bones she has', () => {
  const bytes = read('../../assets/residents/mrs-birdsong-skin.bin'), s = unpack(bytes), n = s.pos.length / 3, { json } = readGlb(read('../../assets/residents/mrs-birdsong.glb')), names = new Set(json.nodes.map(x => x.name));
  const count = json.meshes.flatMap(m => m.primitives).filter(p => json.materials[p.material].name === 'Skin felt' && p.attributes.JOINTS_0 != null).reduce((a, p) => a + json.accessors[p.attributes.POSITION].count, 0);
  assert.equal(n, count, 'made from another version of her model: run experiments/felt-birdsong-skin/bake.py');
  assert.equal(s.nor.length, n * 3); for (const k of ['col', 'jnt', 'wgt']) assert.equal(s[k].length, n * 4);
  for (const b of s.bones) assert.ok(names.has(b.name) && b.back.every(Number.isFinite), b.name);
  assert.ok(s.idx.every(i => i < n)); assert.ok(s.jnt.every(j => j < s.bones.length)); assert.ok(s.pos.every(x => Math.abs(x) < 2.2));
  const loose = json.meshes.find(m => m.name === 'Loose wool'); assert.equal(s.bald.length, Math.ceil(json.accessors[loose.primitives[0].attributes.POSITION].count / 40));
  assert.deepEqual(pack(s), bytes);
});
test('her page never mentions the household mystery', () => {
  const all = JSON.stringify(BIRDSONG.notes); for (const w of ['Mr. Birdsong', 'husband', 'slippers', 'second cup', 'crossword']) assert.ok(!all.includes(w), w);
});
