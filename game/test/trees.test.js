// Trees step aside: you walk through them, and a tree in the way fades and comes back (D-017).
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildDecor, TREES, RADIUS } from '../src/core/world.js';
import { walker, walk, toward } from '../src/core/movement.js';
import { treesInTheWay, stepFades, GHOST } from '../src/core/foliage.js';
import { v, rotate, tangent } from '../src/core/math.js';
import { dist } from '../src/core/world.js';

buildDecor();

test('every tree has its own mesh and record', () => {
  const d = buildDecor();
  assert.equal(d.trees.length, TREES.length);
  assert.ok(TREES.length >= 30);
});

test('walking straight at a tree goes through it, not round or stuck', () => {
  const t = TREES[5], side = tangent([0.3, 0.9, 0.1], t.n);
  const start = v.norm(rotate(t.n, v.norm(v.cross(t.n, side)), -3 / RADIUS)); // 3 m before the tree
  const w = walker(start, toward({ n: start }, t.n));
  for (let i = 0; i < 60; i++) walk(w, w.f, 0.1);
  assert.ok(dist(w.n, start) > 5.5, 'carried on past the tree');
  assert.ok(dist(w.n, t.n) > 2, 'and out the other side');
});

test('a tree you stand in fades, and comes back once you leave', () => {
  const t = TREES[5], fades = [];
  const cam = v.mul(v.norm(rotate(t.n, v.norm(v.cross(t.n, tangent([1, 0, 0], t.n))), 4 / RADIUS)), RADIUS + 2);
  let way = treesInTheWay(t.n, cam, []);
  assert.ok(way.has(5));
  for (let i = 0; i < 30; i++) stepFades(fades, way, 1 / 30);
  assert.ok(fades[5] <= GHOST);
  assert.equal(fades.filter(k => k < 1).length, way.size, 'only the trees in the way fade');
  const far = TREES.reduce((b, q) => (dist(q.n, t.n) > dist(b.n, t.n) ? q : b)).n;
  way = treesInTheWay(far, v.mul(far, RADIUS + 4), []);
  assert.ok(!way.has(5));
  for (let i = 0; i < 30; i++) stepFades(fades, way, 1 / 30);
  assert.equal(fades[5], 1);
});

test('a tree between the camera and the player fades', () => {
  const t = TREES[5], dir = tangent([0.2, 0.3, 0.9], t.n), ax = v.norm(v.cross(t.n, dir));
  const player = v.norm(rotate(t.n, ax, 2.5 / RADIUS)), camN = v.norm(rotate(t.n, ax, -2.5 / RADIUS));
  const way = treesInTheWay(player, v.mul(camN, RADIUS + 2.1), [v.mul(player, RADIUS + 1)]);
  assert.ok(way.has(5), 'the tree hiding the player steps aside');
  const clear = treesInTheWay(player, v.mul(player, RADIUS + 12), [v.mul(player, RADIUS + 1)]);
  assert.ok(!clear.has(5), 'with the camera overhead it stays');
});
