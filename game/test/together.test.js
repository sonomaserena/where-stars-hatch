import test from 'node:test';
import assert from 'node:assert/strict';
import { together, follow } from '../src/core/together.js';
import { walkingPairs, cleanChoices, tryoutGarden } from '../src/core/tryout.js';
import { buildDecor, DOCK, COTTAGE, OBSTACLES, dist, onWalkway, RADIUS } from '../src/core/world.js';
import { v, tangent, rotate } from '../src/core/math.js';
import { walker, walk, toward } from '../src/core/movement.js';
import { createGame } from '../src/core/game.js';

buildDecor();
for (const {family, age} of walkingPairs) for (const dt of [1/60, 1/30, .09]) {
  test([family, age, dt].join(' '), () => {
    const p = walker(COTTAGE.at(1, 6), COTTAGE.frame.f);
    const h = walker(COTTAGE.at(0, 5.4), p.f);
    const s = together(family, age, p, h);
    function leg(seconds, speed) {
      for (let i = 0; i < seconds / dt; i++) {
        if (speed) walk(p, p.f, speed * dt);
        const old = h.n, gap = dist(p.n, h.n);
        const actual = follow(s, h, p.n, dt, false);
        assert.ok(actual <= 2.6001 && Math.abs(actual * dt - dist(old, h.n)) < .00001);
        assert.ok(dist(h.n, p.n) >= Math.min(gap, s.min) - .00001);
      }
    }
    leg(2, .55); leg(1, 2); leg(3, 0);
    const side = () => RADIUS * v.dot(h.n, v.cross(p.n, p.f));
    assert.ok(side() < -.8, String(side()));
    const rest = h.n;
    for (let i = 0; i < 100; i++) {
      p.f = rotate(p.f, p.n, Math.PI / 50);
      follow(s, h, p.n, dt, false);
      assert.deepEqual(h.n, rest);
    }
    p.f = v.mul(p.f, -1);
    leg(1.4, 2); leg(4, 0);
    assert.ok(s.settled && side() < -.7, [s.settled, side(), dist(p.n,h.n)].join(' '));
  });
}

for (const {family, age} of walkingPairs) test(family + ' ' + age + ' jetty narrows, checks each step and opens out again', () => {
  const at = z => DOCK.at(.95, z);
  const p = walker(at(3), v.mul(DOCK.frame.f,-1)), h = walker(at(4.2), p.f);
  const s = together(family,age,p,h);
  for (const end of [-1.36, 4]) {
    for (let i = 0; i < 450; i++) {
      if (dist(p.n, at(end)) > .03) walk(p, toward(p, at(end)), .02);
      follow(s,h,p.n,1/60,false);
      for (const [q,r,,water,soft] of OBSTACLES) if (!soft && !(water && onWalkway(h.n))) assert.ok(dist(q,h.n) >= r+.29999);
    }
    if (end < 0) assert.ok(onWalkway(h.n), String(dist(p.n,h.n)));
    else assert.ok(s.lateral === s.width && dist(p.n,h.n) < 2.15, String(dist(p.n,h.n)));
  }
});

test('doorway, lag, framing and authored ownership', () => {
  const game = createGame(tryoutGarden(cleanChoices({family:'bunny',age:'hatchling',evening:'pause'})));
  game.comeOut(true);
  const h = game.debug.hatch, p = game.player.w, start = h.w.n, goal = COTTAGE.at(0,12);
  for (let i = 0; i < 430; i++) game.update(1/60, dist(p.n,goal) > .35 ? {dir:v.sub(goal,p.n)} : {});
  assert.ok(dist(start,h.w.n) > 4 && h.speed === 0 && game.player.speed === 0 && h.mode === 'follow');
  assert.ok(dist(p.n,h.w.n) > 1.1 && dist(p.n,h.w.n) < 1.49);
  const rest = h.w.n;
  for (let i = 0; i < 30; i++) { game.turnCamera(.2,0); game.update(1/60,{}); }
  assert.deepEqual(h.w.n,rest);
  game.debug.teleport(COTTAGE.at(0,-9));
  for (let i = 0; i < 30; i++) game.update(.09,{},true);
  assert.deepEqual(h.w.n,rest);
  game.update(.09,{});
  assert.ok(dist(rest,h.w.n) <= .235);
  game.update(.09,{},false,true);
  assert.equal(game.debug.outing,null);
});

test('lag closes by ordinary steps, including a live shot and a coincident start', () => {
  const p = walker(COTTAGE.at(1, 9), COTTAGE.frame.f);
  for (const start of [COTTAGE.at(1,5), p.n]) {
    const h = walker(start, p.f), s = together('bunny', 'hatchling', p, h);
    const initial = h.n;
    for (let i = 0; i < 90; i++) {
      if (i < 10) walk(p,p.f,.03);
      follow(s,h,p.n,1/30,true);
      if (i === 9) assert.ok(dist(initial,h.n) > .02);
      if (i > 9) assert.equal(s.speed,0);
    }
    for (let i = 0; i < 240; i++) follow(s,h,p.n,1/30,false);
    assert.ok(s.settled && dist(p.n,h.n) < 1.6);
  }
});

test('an accepted game, jumping places, and returning alone discard the old target', () => {
  const g = createGame(tryoutGarden(cleanChoices({family:'bear',age:'budling',evening:'pause'})));
  assert.ok(g.jump('dock'));
  g.update(.05,{});
  assert.ok(g.debug.outing);
  assert.ok(g.tryGame('copy'));
  g.update(.05,{});
  assert.equal(g.debug.outing,null);
  assert.ok(g.jump('dock'));
  g.update(.05,{});
  assert.ok(g.debug.outing);
  g.comeOut(false);
  assert.equal(g.debug.outing,null);
});
