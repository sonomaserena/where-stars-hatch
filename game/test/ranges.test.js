import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sameView, boundsFor, behindPlanet, localPlanes, outside, selectRanges } from '../src/render/ranges.js';
import { buildPlanet } from '../src/core/world.js';
import { cleanChoices, lighterGarden } from '../src/core/tryout.js';

const planes = new Float64Array(24);
planes[0] = 1; // keep points on the positive side of x = 0
const box = x => ({ x, y: 0, z: 0, a: 1, b: 1, c: 1 });
const run = (xs, count, maxCount = 30) => {
  const commands = [];
  const total = selectRanges(xs.map((x,i) => ({ ...box(x), start: 6*i })), planes, null, count, {
    maxCount, add(i, size, copies, start) { commands[i] = [start, size]; },
    update(n) { assert.equal(n, commands.length); assert.ok(n <= maxCount); }
  });
  assert.equal(total, commands.reduce((n, [,size]) => n + size/3, 0));
  return commands;
};

test('ranges preserve order, shared edges and partially open cottage prefixes', () => {
  assert.deepEqual(run([-4,-1,2,-2,3,4],33), [[6,12],[24,9]]);
  assert.deepEqual(run([-4,-1,2,-2,3,4],12), [[6,6]]);
  assert.deepEqual(run([3,-2,2,-2,2],30,2), [[0,6],[12,18]]);
  assert.deepEqual(run([-4,-2],12), []);
  assert.deepEqual(run([2],0), []);
});

test('culling uses the actual rotated, scaled and translated node', () => {
  const local = new Float64Array(24);
  localPlanes(local, planes, [0,2,0,0, -2,0,0,0, 0,0,2,0, 4,0,0,1]);
  assert.equal(outside({ ...box(0), y:3 }, local), false);
  assert.equal(outside({ ...box(0), y:3.1 }, local), true);
});

test('the occluder stays inside every ground triangle and cannot hide the near side', () => {
  const { positions, indices } = buildPlanet();
  const boxes = boundsFor(positions, indices, 1);
  for (const { x,y,z,a,b,c } of boxes) {
    assert.ok(Math.hypot(Math.max(0,Math.abs(x)-a), Math.max(0,Math.abs(y)-b), Math.max(0,Math.abs(z)-c)) > 14);
  }
  const eye = {x:19,y:0,z:0};
  assert.equal(behindPlanet(box(-15),eye),true);
  assert.equal(behindPlanet(box(15),eye),false);
  assert.equal(behindPlanet({...box(-15),b:30},eye),false);
});

test('everyday play and new trials use lighter detail, with an explicit original option', () => {
  assert.equal(lighterGarden(null), true);
  assert.equal(cleanChoices(null).detail, 'light');
  assert.equal(lighterGarden(cleanChoices({detail:'normal'})), false);
  assert.equal(lighterGarden(cleanChoices({detail:'other'})), true);
});

test('visibility reuse requires identical planes and selection, including in-place changes', () => {
  const unchanged = sameView(), view = new Float32Array(24);
  assert.equal(unchanged(view, 0), false);
  assert.equal(unchanged(view.slice(), 0), true);
  view[23] = 0.00001;
  assert.equal(unchanged(view, 0), false);
  assert.equal(unchanged(view, 1), false);
  assert.equal(unchanged(view, 1), true);
});
