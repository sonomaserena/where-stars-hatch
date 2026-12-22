// The nap: softened light directions, and fibres trimmed clear of every companion's face.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FAMILIES, BUDLINGS, prepareCreature, readGlb } from '../src/core/creatures.js';
import { softNormals, napLengths, TRIM } from '../src/core/nap.js';

test('points that share a place share one direction, and a flat sheet keeps its own', () => {
  // two triangles folded along a shared edge, each with its own copy of the edge
  const p = [0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1], n = [0, 0, 1, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0, 0, 1, 0, 0], idx = [0, 1, 2, 3, 4, 5];
  const s = softNormals(p, n, idx, 0);
  assert.deepEqual([...s.slice(0, 3)], [...s.slice(9, 12)]);
  assert.ok(Math.abs(s[0] - Math.SQRT1_2) < 1e-6 && Math.abs(s[2] - Math.SQRT1_2) < 1e-6);
  const flat = softNormals(p.slice(0, 9), n.slice(0, 9), [0, 1, 2], 3);
  assert.deepEqual([...flat], n.slice(0, 9));
});

test('fibres are gone under what they must not cover and full length beyond the trim', () => {
  const c = napLengths([0, 0, 0, 0.1, 0, 0, 0.1 + TRIM + 0.01, 0, 0], new Uint8Array(12), [{ p: [0, 0, 0], r: 0.1 }]);
  assert.deepEqual([c[3], c[7], c[11]], [0, 0, 255]);
});

test('every companion wears it: soft directions, a full coat, a clear face and a whole tail', () => {
  for (const [stage, specs] of [['hatchling', FAMILIES], ['budling', BUDLINGS]]) for (const family of Object.keys(specs)) {
    if (specs[family].felt) continue;   // the felt axolotl wears her own wool (felt.test.js)
    const what = family + ' ' + stage, prep = prepareCreature(new Uint8Array(readFileSync(new URL(`../../assets/${stage}s/${stage}-${family}.glb`, import.meta.url))), family, null, stage);
    const g = readGlb(prep.glb), at = g.json.meshes[0].primitives[0].attributes;
    const view = (i, T, w) => { const a = g.json.accessors[i], b = g.json.bufferViews[a.bufferView], o = (b.byteOffset || 0) + (a.byteOffset || 0); return new T(g.bin.slice(o, o + a.count * w * T.BYTES_PER_ELEMENT).buffer); };
    const p = view(at.POSITION, Float32Array, 3), n = view(at.NORMAL, Float32Array, 3), c = view(at.COLOR_0, Uint8Array, 4), count = p.length / 3;
    let full = 0, tail = 0, tailFull = 0; const seen = new Map();
    for (let i = 0; i < count; i++) {
      assert.ok(Math.abs(Math.hypot(n[i * 3], n[i * 3 + 1], n[i * 3 + 2]) - 1) < 1e-3, what);
      const key = [0, 1, 2].map(k => Math.round(p[i * 3 + k] * 1e5)).join(), was = seen.get(key);
      if (was === undefined) seen.set(key, i); else assert.ok(Math.hypot(n[i * 3] - n[was * 3], n[i * 3 + 1] - n[was * 3 + 1], n[i * 3 + 2] - n[was * 3 + 2]) < 1e-5, what + ' is lit evenly across its seams');
      if (c[i * 4 + 3] > 230) full++;
      if (stage === 'hatchling' && p[i * 3 + 2] < -0.6 && p[i * 3 + 1] < -0.2) { tail++; if (c[i * 4 + 3] > 230) tailFull++; }
    }
    assert.ok(full / count > 0.6, what + ' coat: ' + full / count);
    if (tail) assert.ok(tailFull / tail > 0.95, what + ' tail: ' + tailFull / tail);
    // the face: nothing long-fibred right in front of an eye
    const F = specs[family].face;
    for (let i = 0; i < count; i++) if (p[i * 3 + 2] > 0 && n[i * 3 + 2] > 0.5 && Math.hypot(Math.abs(p[i * 3]) - F.eyes[0], p[i * 3 + 1] - F.eyes[1]) < 0.05) assert.ok(c[i * 4 + 3] < 30, what + ' eye is clear');
  }
});
