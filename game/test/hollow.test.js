// The hollow in the old Mitten Spruce (D-121): stop in front of it and the little one goes in for a nap, and comes out when you go.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createGame } from '../src/core/game.js';
import { tryoutGarden } from '../src/core/tryout.js';
import { SPRUCE, TREES, RADIUS, buildDecor, dist } from '../src/core/world.js';
import { treesInTheWay } from '../src/core/foliage.js';
import { v } from '../src/core/math.js';

buildDecor();
const old = TREES.findIndex(t => t.kind === 'nightcap');
function by(choices = {}) {
  const said = [], g = createGame({ garden: tryoutGarden({ family: 'fox', evening: 'pause', pages: 'all', ...choices }).garden, start: 'spruce' });
  g.debug.visit.scene = null; Object.assign(g.debug.hatch, { mode: 'follow', asleep: false }); g.debug.hatch.w.n = [...g.debug.player.w.n];
  const run = s => { let f; for (let i = 0; i < s * 30; i++) { f = g.update(1 / 30, {}); for (const e of g.events.splice(0)) if (e.type === 'caption') said.push(e.text); } return f; };
  return { g, said, run, h: g.debug.hatch, p: g.debug.player };
}
test('it goes in, turns to look out, falls asleep, and the tree stays where it is', () => {
  for (const family of ['axolotl', 'bunny', 'fox', 'bear']) for (const age of ['hatchling', 'budling']) {
    const { g, run, h } = by({ family, age }); run(2); let f = run(12);
    assert.equal(h.mode, 'hollow', family); assert.ok(dist(h.w.n, SPRUCE.den) < 0.45); f = run(7); assert.ok(h.asleep);
    assert.ok(v.dot(h.w.f, SPRUCE.front) > 0.95, 'its face is to the door'); assert.equal(f.trees[old] ?? 1, 1, 'the tree is there'); assert.equal(g.debug.cam.override, 'hollow');
  }
});
test('walk off and it wakes, comes out and catches you up; it is in no hurry to go back', () => {
  const { run, h, p, g, said } = by({ family: 'axolotl' }); run(20); assert.ok(h.asleep); p.w.n = SPRUCE.out(10); run(0.2); assert.equal(h.asleep, false); assert.equal(g.debug.cam.override, null); run(8); assert.equal(h.mode, 'follow'); assert.ok(dist(h.w.n, p.w.n) < 2);
  assert.equal(said.filter(t => /hollow/.test(t)).length, 2); 
  p.w.n = SPRUCE.stand; run(10); assert.notEqual(h.mode, 'hollow');
});
test('stand under the branches, or behind it, and the tree still steps aside', () => {
  assert.ok(treesInTheWay(SPRUCE.out(1.2), v.mul(SPRUCE.out(5), RADIUS + 2), []).has(old));
  assert.ok(treesInTheWay(SPRUCE.out(-3.4), v.mul(SPRUCE.out(3.8), RADIUS + 1.6), [v.mul(SPRUCE.out(-3.4), RADIUS + 1)]).has(old));
  assert.ok(!treesInTheWay(SPRUCE.stand, v.mul(SPRUCE.out(6.5), RADIUS + 2), [v.mul(SPRUCE.stand, RADIUS + 1)]).has(old));
});
