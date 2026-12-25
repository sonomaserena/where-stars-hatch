// Between the screen and the garden: where a finger points, and where a neighbour's passing remark goes
import test from 'node:test';
import assert from 'node:assert/strict';
import { screenRay, project } from '../src/core/movement.js';

test('a point on the screen and the place it points at agree, both ways', () => {
  const pose = { pos: [1, 4, 6], target: [0, 1, 0], up: [0, 1, 0] };
  for (const [x, y] of [[0.5, 0.5], [0.1, 0.2], [0.9, 0.7]]) { const { o, d } = screenRay(pose, 50, 0.56, x, y), q = project(pose, 50, 0.56, o.map((k, i) => k + d[i] * 5)); assert.ok(Math.hypot(q[0] - x, q[1] - y) < 1e-6); }
  assert.equal(project(pose, 50, 0.56, [2, 7, 12]), null, 'behind you');
});
