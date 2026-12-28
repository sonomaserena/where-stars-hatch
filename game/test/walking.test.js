// The lighter lists for people at walking distance (D-171): made from the models we ship, pointing only at points they have, and well under them
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fingerprint, lighter, openWalking, packWalking, NEAR } from '../src/core/walking.js';
import { versusLine } from '../src/core/timing.js';
import { cleanChoices } from '../src/core/tryout.js';

const dir = new URL('../../assets/residents/', import.meta.url), of = b => new DataView(b.buffer, b.byteOffset).getUint32(4, true);
const read = p => new Uint8Array(readFileSync(new URL(p, dir)));
test('a file comes back as it went in, with small numbers or large', () => {
  for (const top of [900, 70000]) {
    const parts = [{ mesh: 1, part: 2, count: top, walk: [0, 1, top - 1], shade: null }, { mesh: 3, part: 0, count: 5, walk: [], shade: [4, 3, 2] }];
    const got = openWalking(packWalking(parts, 77)).map(p => ({ ...p, walk: p.walk && [...p.walk], shade: p.shade && [...p.shade] }));
    assert.deepEqual(got, parts);
  }
  assert.equal(openWalking(new Uint8Array(32)), null); assert.equal(openWalking(new Uint8Array(3)), null);
});
for (const f of readdirSync(new URL('walking/', dir))) test(f + ' was made from the model we ship', () => {
  const bytes = read('walking/' + f), model = read(f.replace('.bin', '.glb'));
  assert.equal(of(bytes), fingerprint(model), 'the model changed: run node tools/bake-walking.mjs');
  const json = JSON.parse(new TextDecoder().decode(model.subarray(20, 20 + new DataView(model.buffer, model.byteOffset).getUint32(12, true)))), at = (m, p, k) => { const q = json.meshes[m].primitives[p]; return json.accessors[k ? q.indices : q.attributes.POSITION].count; };
  for (const p of openWalking(bytes)) {
    assert.equal(p.count, at(p.mesh, p.part));
    for (const l of [p.walk, p.shade]) if (l) { assert.equal(l.length % 3, 0); assert.ok(l.every(i => i < p.count)); assert.ok(l.length <= at(p.mesh, p.part, true)); }
  }
});
test('light in ordinary play and full up close, with some give at the line', () => {
  assert.equal(lighter(0.35, false), true); assert.equal(lighter(0.66, false), true); assert.equal(lighter(1.2, true), false);
  assert.equal(lighter(NEAR, true), true); assert.equal(lighter(NEAR, false), false);
});
test('off unless it’s chosen, and the report says which was quicker', () => {
  assert.equal(cleanChoices({}).walking, '');
  const r = median => ({ frames: 40, fps: 1000 / median, median, p95: median + 5 });
  assert.match(versusLine('Garden', [r(40), r(42)], [r(30), r(32)]), /10\.0 ms shorter/); assert.match(versusLine('Garden', [r(30)], [r(33)]), /3\.0 ms longer/);
  assert.match(versusLine('Garden', [null], [r(33)]), /too few/);
});
