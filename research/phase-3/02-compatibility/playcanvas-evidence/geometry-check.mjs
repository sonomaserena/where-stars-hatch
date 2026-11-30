import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [root, build] = process.argv.slice(2);
const { fixtureGeometry } = await import(pathToFileURL(resolve(root, 'playcanvas/geometry.mjs')));
const spec = JSON.parse(readFileSync(resolve(root, 'babylon/scene.json')));
const geometry = fixtureGeometry(spec);
const results = { build, fixture: spec.fixture, meshes: {} };
const sub = (a, b) => a.map((v, i) => v - b[i]);
const dot = (a, b) => a.reduce((sum, v, i) => sum + v * b[i], 0);
const cross = ([a,b,c], [d,e,f]) => [b*f-c*e, c*d-a*f, a*e-b*d];

for (const [name, { positions, normals, indices }] of Object.entries(geometry)) {
  const { rings, segments } = spec[name];
  const egg = name === 'egg';
  const vector = (values, i) => values.slice(3*i, 3*i+3);
  assert.equal(positions.length / 3, (rings + 1) * (segments + 1));
  assert.equal(indices.length, rings * segments * 6);
  for (let i = 0; i <= rings; i++) {
    const t = i / rings * (egg ? Math.PI : spec.ground.polarAngle);
    const r = egg ? 0.5 * Math.sin(t) * (1 - 0.18 * Math.cos(t)) : 4 * Math.sin(t);
    const y = egg ? 0.7 * Math.cos(t) + 0.7 : 4 * Math.cos(t) - 4;
    for (let j = 0; j <= segments; j++) {
      const at = i * (segments + 1) + j;
      const p = vector(positions, at), normal = vector(normals, at);
      const angle = j / segments * 2 * Math.PI;
      assert.ok(Math.hypot(...sub(p, [r * Math.cos(angle), y, -r * Math.sin(angle)])) < 1e-12);
      assert.ok(Math.abs(Math.hypot(...normal) - 1) < 1e-12);
      if (i === 0 || (egg && i === rings)) assert.deepEqual(normal, [0, i === 0 ? 1 : -1, 0]);
    }
    const first = i * (segments + 1);
    assert.deepEqual(vector(normals, first), vector(normals, first + segments));
  }

  let checked = 0, collapsed = 0;
  let minDot = 1;
  for (let i = 0; i < indices.length; i += 3) {
    const triangle = indices.slice(i, i + 3);
    const [a, b, c] = triangle.map((at) => vector(positions, at));
    const face = cross(sub(b, a), sub(c, a));
    const length = Math.hypot(...face);
    if (length === 0) {
      collapsed++;
      continue;
    }
    for (const at of triangle) minDot = Math.min(minDot, dot(face, vector(normals, at)) / length);
    checked++;
  }
  assert.equal(collapsed, segments * (egg ? 2 : 1));
  assert.ok(minDot > 0.99);
  results.meshes[name] = { vertices: positions.length / 3, triangles: indices.length / 3,
    outwardTriangles: checked, collapsedTriangles: collapsed, minimumFaceNormalDot: minDot,
    formula: 'pass', poleNormals: 'pass', seamNormals: 'pass' };
}
const edited = structuredClone(spec);
edited.ground.radius *= 2;
const editedGround = fixtureGeometry(edited).ground.positions;
assert.ok(geometry.ground.positions.some((v) => v !== 0));
assert.deepEqual(editedGround, geometry.ground.positions.map((v) => 2 * v));
results.recoveredSourceEdit = 'Doubling ground radius in the restored specification doubles each ground coordinate.';
console.log(JSON.stringify(results, null, 2));
