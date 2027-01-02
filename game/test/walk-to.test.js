// Tapping the ground to walk there (D-197, build plan 2.22): what counts as ground, the way round things, and everything that takes over from it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { unpackCarrying } from '../src/core/carry-clips.js';
import { v } from '../src/core/math.js';
import { createGame } from '../src/core/game.js';
import { cleanChoices, tryoutGarden } from '../src/core/tryout.js';
import { groundUnder, walker, walk } from '../src/core/movement.js';
import { RADIUS, OBSTACLES, DOCK, COTTAGE, COTTAGE_DOOR, TREES, buildDecor, dist, groundRise, onWalkway } from '../src/core/world.js';

buildDecor({});
const files = JSON.parse(readFileSync(new URL('../../assets/carrying/files.json', import.meta.url))), moves = unpackCarrying(new Uint8Array(readFileSync(new URL('../../assets/carrying/' + files['carrying-hatchlings'][0], import.meta.url))));
const LIFT = 0.19;
const visit = (place, more = {}) => { const c = cleanChoices({ place, weather: 'dry', evening: 'pause', light: 'afternoon', family: 'fox', ...more }); const g = createGame({ garden: tryoutGarden(c).garden, season: c.season, start: c.place }); run(g, 0.5); g.events.length = 0; return g; };
const run = (g, s, input = { x: 0, y: 0 }) => { for (let i = 0; i < s * 30; i++) g.update(1 / 30, input); };
const cues = g => g.events.splice(0).filter(e => e.type === 'sound' && e.name === 'path').length;
/** Straight down on a place, as if from a little way above it: nothing in between */
const over = (n, lift = 0) => { const p = v.mul(n, RADIUS + groundRise(n) + lift); return { o: v.add(p, v.mul(n, 6)), d: v.mul(n, -1) }; };
const beyond = (g, f, r = 0) => { const w = walker(g.player.w.n, v.norm(v.add(v.mul(g.player.w.f, Math.cos(r)), v.mul(v.cross(g.player.w.n, g.player.w.f), Math.sin(r))))); walk(w, w.f, f); return w.n; };
const open = (g, m) => { for (let r = 0; r < 6.28; r += 0.3) { const n = beyond(g, m, r); if (Math.abs(dist(n, g.player.w.n) - m) < 0.05 && groundUnder(over(n), LIFT)) return n; } throw new Error('no open ground'); };
/** Walks till it's there, or for long enough that it should have been */
const arrive = (g, s = 30) => { let t = 0; while (g.player.auto && t < s) { g.update(1 / 30, { x: 0, y: 0 }); t += 1 / 30; } return t; };

test('a finger on the grass gives the grass under it, and a little lift or fall in the land makes no difference', () => {
  const g = visit('garden');
  for (const m of [1, 3, 6]) { const n = open(g, m), c = g.frame.camera.pos, p = v.mul(n, RADIUS + groundRise(n)), seen = groundUnder({ o: c, d: v.norm(v.sub(p, c)) }, LIFT, TREES.map(() => 0)); if (seen) assert.ok(dist(seen, n) < 0.1 || v.len(v.sub(v.mul(seen, RADIUS + groundRise(seen)), c)) < v.len(v.sub(p, c)), 'where it was pointed, or the rise in front of it'); assert.ok(dist(groundUnder(over(n), LIFT), n) < 0.05); }
});
test('the sky, the water, the inside of things and whatever is behind them aren’t ground', () => {
  const g = visit('garden'), c = g.frame.camera;
  assert.equal(groundUnder({ o: c.pos, d: v.norm(c.pos) }, LIFT), null, 'the sky');
  assert.equal(groundUnder(over(DOCK.pond.centre), LIFT), null, 'the pond');
  for (const [n, r, , water, passable] of OBSTACLES) if (!water && !passable) assert.equal(groundUnder(over(n), LIFT), null, 'the middle of something ' + r);
  const back = COTTAGE.at(0, -4.8), front = COTTAGE.at(0, 5.5), o = v.mul(front, RADIUS + 5), to = v.mul(back, RADIUS + groundRise(back));
  assert.equal(groundUnder({ o, d: v.norm(v.sub(to, o)) }, LIFT), null, 'the cottage is in the way');
  const i = TREES.findIndex(t => groundUnder(over(beyondTree(t)), LIFT, TREES.map(() => 0))), t = TREES[i], n = beyondTree(t);
  assert.equal(groundUnder(over(n), LIFT, TREES.map(() => 1)), null, 'under leaves you can’t see through'); assert.ok(groundUnder(over(n), LIFT, TREES.map(() => 0)), 'and there once they’ve melted away');
});
const beyondTree = t => { const w = walker(t.n, [0.2, 0.3, 0.9]); return v.norm(v.add(t.n, v.mul(w.f, 0.7 / RADIUS))); };
test('close beside something solid, it’s the nearest place there’s room for you', () => {
  for (const [n, r, , water, passable] of OBSTACLES) { if (water || passable) continue; const w = walker(n, [0.2, 0.3, 0.9]), at = v.norm(v.add(n, v.mul(w.f, Math.tan((r + 0.1) / RADIUS)))), got = groundUnder(over(at), LIFT); if (got) assert.ok(dist(got, n) > r + 0.25, 'room to stand'); }
});
test('the whole width of the planks is the jetty, and the water beside them isn’t', () => {
  const J = DOCK.jetty;
  for (const x of [-0.4, 0, 0.4]) { const n = groundUnder(over(DOCK.at(J.x + x, -0.8), LIFT), LIFT); assert.ok(n && onWalkway(n), 'on the planks at ' + x); }
  assert.equal(groundUnder(over(DOCK.at(J.x - 0.7, -0.9)), LIFT), null);
});
test('it walks there and stops, with one tap of sound and a mark that’s gone in about a second', () => {
  const g = visit('garden'), n = open(g, 4), to = g.strollTo(over(n)); assert.ok(to); assert.equal(cues(g), 1);
  g.update(1 / 30, { x: 0, y: 0 }); assert.ok(dist(v.norm(g.frame.spot.pos), to) < 0.01); run(g, 0.4); assert.equal(g.frame.spot.size, 1); run(g, 0.8); assert.equal(g.frame.spot, null);
  arrive(g); assert.equal(g.player.auto, null); assert.ok(dist(g.player.w.n, to) < 0.3); run(g, 1); assert.equal(cues(g), 0, 'nothing on the way or at the end');
});
test('a new place takes over from the old one. The same one again, or where you’re standing, says nothing', () => {
  const g = visit('garden'), a = open(g, 5), b = open(g, 2);
  g.strollTo(over(a)); run(g, 0.3); const to = g.strollTo(over(b)); assert.deepEqual(g.player.auto.point, to); assert.equal(cues(g), 2);
  g.strollTo(over(to)); assert.equal(cues(g), 0); arrive(g); assert.ok(dist(g.player.w.n, to) < 0.3);
  assert.equal(g.strollTo(over(g.player.w.n)), null); assert.equal(cues(g), 0);
  let n = 0; for (let i = 0; i < 20; i++) { const p = beyond(g, 1.5 + (i % 5), i); if (g.strollTo(over(p))) n++; g.update(1 / 30, { x: 0, y: 0 }); } assert.ok(n > 5); assert.ok(cues(g) <= n); const last = g.player.auto.point; arrive(g); assert.ok(dist(g.player.w.n, last) < 0.35);
});
test('the stick takes over at once, and so does something you tap', () => {
  const g = visit('garden'); g.strollTo(over(open(g, 6))); run(g, 0.3); g.update(1 / 30, { x: 1, y: 0 }); assert.equal(g.player.auto, null); g.update(1 / 30, { x: 0, y: 0 }); assert.equal(g.frame.spot, null);
  g.strollTo(over(open(g, 6))); run(g, 0.2); g.tap('hatchling'); assert.notEqual(g.player.auto?.then, 'ground');
});
test('turning the view doesn’t stop the walk, or count as one', () => {
  const g = visit('garden'); g.strollTo(over(open(g, 6))); cues(g); const was = g.player.auto.point; for (let i = 0; i < 20; i++) { g.turnCamera(0.05, 0.01); g.zoom(0.99); g.update(1 / 30, { x: 0, y: 0 }); } assert.equal(g.player.auto.point, was); assert.equal(cues(g), 0);
});
test('round the cottage and round the pond, without walking through either', () => {
  for (const [from, to] of [[COTTAGE.at(0, 7), COTTAGE.at(0, -6.5)], [DOCK.at(4, 0.5), DOCK.at(-4.4, 0.5)]]) {
    const g = visit('garden'); let at = null; for (let k = 0; k < 12 && !at; k++) at = groundUnder(over(v.norm(v.add(from, v.mul(v.sub(from, to), k * 0.05)))), LIFT);
    g.debug.teleport(at); run(g, 0.2);
    let far = null; for (let k = 0; k < 12 && !far; k++) far = g.strollTo(over(v.norm(v.add(to, v.mul(v.sub(to, from), k * 0.05))))); assert.ok(far);
    let t = 0; while (g.player.auto && t < 40) { g.update(1 / 30, { x: 0, y: 0 }); t += 1 / 30; for (const [n, r, , , passable] of OBSTACLES) if (!passable && !onWalkway(g.player.w.n)) assert.ok(dist(g.player.w.n, n) > r, 'outside everything'); }
    assert.ok(dist(g.player.w.n, far) < 0.35, `got there, ${dist(g.player.w.n, far).toFixed(2)} off after ${t.toFixed(0)} s`);
  }
});
test('out along the jetty, and back off it to the grass', () => {
  const g = visit('dock'), J = DOCK.jetty, end = g.strollTo(over(DOCK.at(J.x, -1.1), LIFT)); assert.ok(end); arrive(g); assert.ok(onWalkway(g.player.w.n)); assert.ok(dist(g.player.w.n, end) < 0.3);
  let land = null; for (let x = 3; x < 7 && !land; x += 0.5) land = g.strollTo(over(DOCK.at(x, 3))); assert.ok(land); arrive(g); assert.ok(!onWalkway(g.player.w.n)); assert.ok(dist(g.player.w.n, land) < 0.35);
});
test('sitting, lying in the grass, on a tripod or up at Planet, a tap on the ground is no walk', () => {
  const g = visit('garden'), n = open(g, 4); cues(g);
  g.player.mode = 'sitting'; assert.equal(g.strollTo(over(n)), null); g.player.mode = 'free';
  g.setView('planet'); assert.equal(g.strollTo(over(n)), null); g.setView('planet'); assert.ok(g.strollTo(over(n))); g.player.auto = null; cues(g);
  g.tripod = { ...g.frame.camera }; if (g.tripod) { assert.equal(g.strollTo(over(n)), null); g.tripod = null; }
  const l = visit('garden', { affection: 'lie' }); if (l.tryRest()) { let t = 0; while (!l.frame.rest && t++ < 600) l.update(1 / 30, { x: 0, y: 0 }); assert.ok(l.frame.rest); assert.equal(l.strollTo(over(n)), null); }
  assert.equal(cues(g), 0);
});
test('the buttons you pass are still there while you stroll', () => {
  const g = visit('garden'); g.rooms.open = true; g.debug.teleport(COTTAGE_DOOR); run(g, 0.5); assert.ok(g.frame.action); let seen = false; assert.ok(g.strollTo(over(open(g, 3)))); for (let i = 0; i < 8; i++) { g.update(1 / 30, { x: 0, y: 0 }); if (g.player.auto && g.frame.action) seen = true; } assert.ok(seen);
});
test('your little one comes along and is beside you again when you stop', () => {
  const g = visit('garden'); g.strollTo(over(open(g, 7))); arrive(g); run(g, 6); const h = v.norm(g.frame.hatchling.pos); assert.ok(dist(h, g.player.w.n) < 3, dist(h, g.player.w.n).toFixed(1));
});
test('with your little one in your arms you can tap your way about, and it stays there', () => {
  const g = createGame({ ...tryoutGarden(cleanChoices({ family: 'fox', age: 'hatchling', evening: 'pause' })), reducedMotion: false }); g.carryMoves = { hatchling: moves }; g.rooms.open = true; g.comeOut(true); run(g, 1); assert.ok(g.tryCarry('lift')); let t = 0; while (g.carrying?.c.phase !== 'held' && t++ < 900) g.update(1 / 30, { x: 0, y: 0 }); run(g, 1);
  assert.equal(g.carrying.c.phase, 'held'); const n = g.strollTo(over(open(g, 4))); assert.ok(n); arrive(g); assert.ok(dist(g.player.w.n, n) < 0.35); assert.equal(g.carrying?.c.phase, 'held');
});
