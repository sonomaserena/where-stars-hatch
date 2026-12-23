// The felt pond frog on its lily (WLD-005, D-107)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createGame } from '../src/core/game.js';
import { newGarden } from '../src/core/save.js';
import { DOCK } from '../src/core/world.js';
import { frogParts, rig, now, trip, homeward, HOP, TRIP } from '../src/core/felt-frog.js';
import { CHOICES } from '../src/core/tryout.js';

const P = frogParts(new Uint8Array(readFileSync(new URL('../../assets/residents/pond-frog.glb', import.meta.url))));
const evening = (o = {}) => { const g = newGarden(); g.hatched = { at: 'x', name: 'x', family: 'bunny', stage: 'hatchling' }; const game = createGame({ garden: g, seed: 5, ...o }); game.visit.hour = 19; return game; };
const run = (g, seconds, each) => { for (let i = 0; i < seconds * 20; i++) { g.update(1 / 20, { x: 0, y: 0 }); if (each?.(g.frame.frog, g) === true) return true; } return false; };
const stand = g => { g.player.w.n = DOCK.at(...DOCK.lookSpot); };

test('every pose it can be in is made of real numbers, for bones it has', () => {
  const names = new Set(P.bones.map(b => b.name)); assert.equal(P.bones.length, 13);
  for (const [frog] of CHOICES.frog[1]) run(evening({ frog }), 25, f => {
    const { p, z, turn } = now({ ...f, calm: false }), r = rig(P.X, p); assert.ok([z, turn, ...f.ahead].every(Number.isFinite));
    for (const o of [r.more.shifts, r.more.spins, r.more.sizes]) for (const k in o) { assert.ok(names.has(k), k); assert.ok(o[k].every(Number.isFinite), k); }
  });
});
test('left alone it hops off its lily and comes home, facing the same way, and doesn’t croak in the air', () => {
  let gone = 0, was = -1; const g = evening(); run(g, 120, f => { if (f.away >= 0 && was < 0) gone++; if (f.away >= 0) assert.ok(f.sang > 1.4); was = f.away; }); assert.ok(gone >= 2);
  const end = trip(TRIP); assert.ok(Math.abs(end.z) < 1e-9); assert.ok(Math.abs(Math.cos(end.turn) - 1) < 1e-9);
});
test('while you look closely it only breathes and croaks', () => {
  for (const frog of ['', 'hop']) { const g = evening({ frog }); run(g, 1); stand(g); g.act('frog'); assert.ok(run(g, 12, (f, g) => g.camera.override === 'frog')); let croaked = false; run(g, 90, f => { assert.equal(f.away, -1); if (f.sang < 0.1) croaked = true; }); assert.ok(croaked); }
});
test('asked for in the middle of a hop, it comes home before you lean in, and doesn’t dawdle', () => {
  for (let wait = 0.1; wait < TRIP; wait += 0.4) {
    const g = evening({ frog: 'hop' }); assert.ok(run(g, 40, f => f.away >= 0)); run(g, wait); stand(g); g.act('frog'); let t = 0;
    assert.ok(run(g, 9, (f, g) => { t += 1 / 20; if (g.camera.override === 'frog') { assert.equal(f.away, -1); return true; } }), 'asked at ' + wait); assert.ok(t < HOP.end * 4 + 0.5, t + ' s');
  }
});
test('home is always ahead: a pause is skipped, a hop is never cut short', () => {
  for (let t = 0; t < TRIP; t += 0.05) { const h = homeward(t), a = trip(t), b = trip(Math.min(h, TRIP)); assert.ok(h >= t); if (h > t) { assert.ok(Math.abs(a.z - b.z) < 1e-6); assert.ok(Math.abs(Math.cos(a.turn) - Math.cos(b.turn)) < 1e-6); } }
});
test('with motion reduced it stays on its lily', () => { const g = evening({ reducedMotion: true }); run(g, 120, f => assert.equal(f.away, -1)); assert.equal(now({ t: 3, away: -1, sang: 99, calm: true }).p.breath, 0); });
test('the Test room can hold each thing it does, whatever the light', () => {
  const day = o => { const g = evening(o); g.visit.hour = 17.2; return g; }; run(day({}), 1, f => assert.equal(f.visible, false));
  run(day({ frog: 'still' }), 60, f => { assert.ok(f.visible); assert.equal(f.away, -1); assert.ok(f.sang > 1); });
  let n = 0; run(day({ frog: 'croak' }), 30, f => { if (f.sang < 0.049) n++; }); assert.ok(n >= 8, String(n)); assert.ok(run(day({ frog: 'hop' }), 6, f => f.away >= 0));
});
