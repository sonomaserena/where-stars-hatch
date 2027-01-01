// Budlings hop, and their buds may flutter, but only a Bloom flies (D-201): every family, every time the garden takes one off the ground.
import test from 'node:test'; import assert from 'node:assert/strict';
import { createGame } from '../src/core/game.js';
import { creaturePose, BUDLINGS } from '../src/core/creatures.js';
import { dist, groundRise } from '../src/core/world.js';
import { STAGES } from '../src/core/growth.js';
import { hopArc, hopLift, HOP_TIME, CLEAR } from '../src/core/hops.js';
import { cleanChoices, tryoutGarden } from '../src/core/tryout.js';
const KINDS = ['showoff', 'circles', 'chatter', 'preen', 'pounce', 'tiptoe', 'zoomies', 'staring', 'digging'], FAMILIES = ['fox', 'bear', 'axolotl', 'bunny'];
// the family's own walk may bob as it goes along; that much is a step
const STEP = 0.1, near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, a + ' ' + b);
test('one hop: it starts and ends where it should, clears the top by a little, and falls as things fall', () => {
  for (const [a, b] of [[0, 0], [0, 0.19], [0.5, 0], [0, 0.5]]) { const h = hopArc(a, b); near(h.at(0), a); near(h.at(1), b); let top = 0; for (let k = 0; k <= 1; k += 0.01) top = Math.max(top, h.at(k)); assert.ok(top <= Math.max(a, b) + CLEAR + 1e-9); assert.ok(h.long < 0.55, 'up for ' + h.long); }
  assert.ok(HOP_TIME < 0.31); assert.equal(hopLift(0), 0); assert.equal(hopLift(HOP_TIME), 0);
});
test('no Budling stays up, goes high or crosses ground in the air, in anything it does by itself', () => {
  assert.deepEqual(STAGES, ['hatchling', 'budling', 'bloom']);
  for (const family of FAMILIES) for (const kind of KINDS) for (const act of [false, true]) {
    const g = createGame({ ...tryoutGarden(cleanChoices({ family, age: 'budling', evening: 'pause' })), reducedMotion: false }), h = g.debug.hatch, B = BUDLINGS[family].bones, trail = {};
    g.tryGame('copy'); for (let i = 0; i < 900 && h.mode === 'play'; i++) g.update(1 / 30, { x: 0, y: 0 });
    g.debug.quirk(kind); if (h.q?.phase === 'go') h.q.walk = 99; let air = 0, from, was = h.w.n, acted = false;
    for (let i = 0; i < 60 * 9 && h.mode === 'quirk'; i++) { g.update(1 / 60, { x: 0, y: 0 }); if (act && !acted && i > 90) { acted = true; g.act('quirk'); }
      const H = g.frame.hatchling, own = creaturePose(B, { t: H.t, eyes: 1, trail, moving: H.moving, speed: H.speed, pounce: H.pounce, swish: H.swish, cheer: H.cheer, spring: H.spring }).shifts?.root?.[1] || 0;
      const up = h.lift - groundRise(h.w.n) + (h.speed ? 0 : Math.max(0, own) / (B.unit || 1)); if (h.speed > 0) { air = 0; was = h.w.n; continue; }   // running along, on its feet
      if (up > 0.02) { if (!air) from = was; air += 1 / 60; assert.ok(up < 0.2, `${family} ${kind}: ${up.toFixed(2)} m up`); assert.ok(air < 0.4, `${family} ${kind}: still up after ${air.toFixed(2)} s`); assert.ok(dist(from, h.w.n) < 0.32, `${family} ${kind}: ${dist(from, h.w.n).toFixed(2)} m through the air`); } else air = 0; was = h.w.n; }
  }
});
test('the fox’s hop keeps its flutter, and gets him no further for it', () => {
  const B = BUDLINGS.fox.bones, at = (k, t) => creaturePose(B, { t: 1, eyes: 1, [k]: t }), m = p => p.shifts.root[1] / B.unit;
  for (const [k, n] of [['cheer', 2], ['pounce', 4.4]]) { let air = 0, top = 0, runs = 0, up = false; for (let t = 0; t < n; t += 1 / 240) { const y = m(at(k, t)); top = Math.max(top, y); if (y > 0.002) { air += 1 / 240; if (!up) runs++; up = true; } else up = false; } assert.equal(runs, 1, k); assert.ok(top < 0.16 && air < 0.36 && air > 0.2, `${k}: ${top} ${air}`); assert.ok(top * 8 / 9.8 > air * air * 0.9, k + ' comes down as fast as things fall'); }
  const buds = []; for (let t = 0.75; t < 1.3; t += 0.02) buds.push(at('cheer', t).buds); assert.ok(Math.max(...buds.flat()) > 0.4); assert.ok(buds.some(([a, b]) => a > b + 0.02) && buds.some(([a, b]) => b > a + 0.02), 'they flutter');
});
