// The packed doll (D-063): the walk is already in place, and the load-time edit leaves its compressed data alone.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { walkInPlace, dollTriangles } from '../src/platform/doll.js';

const read = f => new Uint8Array(readFileSync(new URL('../../assets/doll/' + f, import.meta.url)));
const raw = read('h-doll-slim-half-light.glb'), packed = read('h-doll-slim-half-light-packed.glb');

test('the raw doll still has its walk zeroed at load', () => {
  assert.equal(walkInPlace(raw.slice()), 33);
});

test('the packed doll is left byte for byte as it is', () => {
  const copy = packed.slice();
  assert.equal(walkInPlace(copy), 0);
  assert.deepEqual(copy, packed);
});

test('both dolls have the same triangles', () => {
  assert.equal(dollTriangles(packed), dollTriangles(raw));
  assert.equal(dollTriangles(packed), 101974);
});
