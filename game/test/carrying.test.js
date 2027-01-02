// Carrying them (D-122, build plan 2.16): picked up, held, walked about, put down, too big, and carried home to bed. Tucking one in from your arms is a
// nap and nothing else: it never starts growing up, even for a little one that's ready to (D-203).
import { test } from 'node:test';
import { CARRIED, CHOICES, settle as settleChoices, tryoutGarden, cleanChoices } from '../src/core/tryout.js';
import { ACTIVE_FEATURES, NATURAL, needsRestart } from '../src/core/live-tests.js';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { natal } from '../src/core/chart.js';
import { createGame } from '../src/core/game.js';
import { createRooms, COT, COTSIDE, groundOK } from '../src/core/rooms.js';
import { newGarden } from '../src/core/save.js';
import { quirksOf } from '../src/core/quirks.js';
import { dist, DOCK, HILL, ORCHARD, RADIUS, buildDecor } from '../src/core/world.js';
import { createCarry, settled, inArms, GENTLE, LULL } from '../src/core/carrying.js';
import { unpackCarrying } from '../src/core/carry-clips.js';
import { SIZE } from '../src/core/you.js';
import { v } from '../src/core/math.js';

buildDecor({});
const files = JSON.parse(readFileSync(new URL('../../assets/carrying/files.json', import.meta.url))), read = k => unpackCarrying(new Uint8Array(readFileSync(new URL('../../assets/carrying/' + files[k][0], import.meta.url))));
const moves = { hatchling: read('carrying-hatchlings'), budling: read('carrying-budlings') }, KINDS = ['bear', 'fox', 'bunny', 'axolotl'];
const A = { name: 'Wren', date: '1992-03-21', time: '06:40', place: { lat: 38.72, lon: -9.13, tz: 'Europe/Lisbon' } }, B = { name: 'Rowan', date: '1990-10-09', time: null, place: { lat: 43.65, lon: -79.38, tz: 'America/Toronto' } }, NOW = Date.UTC(2026, 11, 9, 23);
function open({ family = 'fox', stage, growth, still = false } = {}) {
  const garden = newGarden(NOW); garden.visits = 5; garden.charts = { a: natal(A), b: natal(B), choice: {} }; garden.birth = { a: A, b: B };
  garden.hatched = { at: '2026-12-01T20:00:00.000Z', name: 'Pip', family, shownAs: family, felt: true, ...(stage ? { stage } : {}), ...(growth ? { growth } : {}) }; garden.hatched.quirks = quirksOf(garden.charts);
  garden.angler.met = true; garden.birdsong.met = true;
  const g = createGame({ garden, now: NOW + 5 * 864e5, seed: 3, season: 'autumn', reducedMotion: still }); g.carryMoves = moves; g.rooms.open = true; g.debug.visit.scene = null; if (growth) g.debug.visit.sleepyAt = null;
  Object.assign(g.debug.hatch, { mode: 'follow', asleep: false, stretch: 0 }); return { g, garden, h: g.debug.hatch, p: g.debug.player };
}
const run = (g, s, input = {}, each) => { const ev = []; for (let i = 0; i < s * 60; i++) { g.update(1 / 60, input); each?.(g.frame, i); ev.push(...g.events.splice(0)); } return ev; };
const arms = g => { assert.equal(g.act('carry:up') || !!g.carrying, true); run(g, 9); assert.equal(g.carrying?.c.phase, 'held'); };

for (const family of KINDS) for (const still of [false, true]) test(`${family}: up, held, walked and down again, with nothing jumping${still ? ', with less motion' : ''}`, () => {
  const { g, h } = open({ family, still }); run(g, 1); let last = null, worst = 0;
  const near = f => { if (!g.carrying) { last = null; return; } const p = f.hatchling.pos; if (last) worst = Math.max(worst, Math.hypot(...p.map((x, i) => x - last[i]))); last = p; };
  assert.ok(g.canCarry); g.act('carry:up'); run(g, 9, {}, near); assert.equal(g.carrying.c.phase, 'held'); assert.equal(g.frame.action.id, 'carry:down');
  const P = g.frame.player, at = inArms(g.carrying.c.f, P.pos, P.quat); assert.ok(Math.hypot(...at.pos.map((x, i) => x - g.frame.hatchling.pos[i])) < 1e-6, 'exactly where the accepted hold has it');
  run(g, 3, { x: 0, y: 1 }, near); assert.ok(g.carrying.c.walking); assert.ok(g.debug.player.speed <= GENTLE + 1e-6); assert.equal(g.debug.player.gait, 'Walk'); run(g, 1, {}, near); assert.ok(!g.carrying.c.walking);
  g.act('carry:down'); run(g, 6, {}, near); assert.equal(g.carrying, null); assert.equal(h.mode, 'follow'); assert.ok(worst < 0.075, 'a jump of ' + worst); assert.ok(dist(h.w.n, g.debug.player.w.n) < 2.5);
});
test('you can walk off before it has reached you, and everything else is as it was', () => {
  const { g, h } = open(); run(g, 1); g.act('carry:up'); run(g, 0.05); if (g.carrying?.meet) { run(g, 0.5, { x: 1, y: 0 }); assert.equal(g.carrying, null); assert.equal(h.mode, 'follow'); } assert.ok(g.debug.player.mode === 'free');
});
test('it nods off while you walk, never while you stand, and then you can carry it home', () => {
  const { g } = open(); run(g, 1); arms(g); run(g, 40); assert.equal(g.carrying.c.drowse, 0); let ev = [];
  for (let i = 0; i < 6 && !g.carrying.c.asleep; i++) ev.push(...run(g, 5, { x: i % 2 ? 0.4 : 0, y: 1 })); assert.ok(g.carrying.c.asleep, LULL.asleep + ' seconds of it'); run(g, 0.5); assert.equal(g.frame.action.id, 'carry:home'); assert.ok(ev.some(e => /asleep/.test(e.text || '')));
});
test('carrying home walks the whole way and in at the door, from wherever you are', () => {
  for (const from of [DOCK.at(0.95, -1.3), DOCK.at(2.6, 0.6), DOCK.at(-0.4, 0.6), v.norm([-1, 0.3, -0.4]), HILL.at(1.4, 0.8), ORCHARD.at(0, 0), DOCK.at(-0.85, 2.6), v.norm([0, -1, 0.05]), v.norm([1, 0.1, 0.2])]) {
    const { g } = open({ family: 'bear' }); run(g, 0.5); g.debug.teleport(from); g.debug.hatch.w.n = from; run(g, 1); arms(g); g.carrying.c.lull(99); run(g, 0.1); g.act('carry:home'); let inside = null, t = 0; for (; t < 240 && !inside; t++) inside = run(g, 1).find(e => e.type === 'indoors');
    assert.ok(inside, 'never got there: ' + dist(g.debug.player.w.n, from)); assert.ok(inside.home && inside.carried === g.carrying.c); assert.ok(t > 3);
  }
});
test('steering away on the way home is only carrying again, and it can be asked for again', () => {
  const { g } = open(); run(g, 1); g.debug.teleport(DOCK.at(0.95, -1.3)); run(g, 1); arms(g); g.carrying.c.lull(99); g.act('carry:home'); run(g, 1); assert.ok(g.debug.player.auto); run(g, 0.5, { x: 1, y: 0 }); assert.equal(g.debug.player.auto, null); run(g, 0.3); assert.equal(g.frame.action.id, 'carry:home');
});
test('a Budling is too big: only its front half comes up, in all four', () => {
  for (const family of KINDS) { const { g, h } = open({ family, stage: 'budling' }); run(g, 1); let high = 0, held = false; g.act('carry:up'); const ev = run(g, 12, {}, () => { if (g.carrying) { high = Math.max(high, g.carrying.c.f.at[1] * SIZE); held ||= g.carrying.c.phase === 'held'; } }); assert.ok(high < 0.06, family + ' ' + high); assert.ok(!held); assert.equal(g.carrying, null); assert.equal(h.mode, 'follow'); assert.ok(ev.some(e => /front half/.test(e.text || ''))); }
});
test('your hands are full: planting, sitting, apples and the telescope wait', () => {
  const { g, garden } = open(); run(g, 1); arms(g); const before = JSON.stringify(garden);
  for (const id of ['bench', 'telescope', 'egg']) { g.tap(id); run(g, 0.2); assert.equal(g.debug.player.mode, 'free', id); assert.equal(g.debug.player.auto, null, id); } for (const id of ['plant', 'nest:in', 'scope:look']) g.act(id); assert.equal(g.debug.player.mode, 'free'); assert.equal(g.carrying.c.phase, 'held');
  assert.equal(JSON.stringify({ ...garden, bond: 0 }), JSON.stringify({ ...JSON.parse(before), bond: 0 }), 'and nothing about it is saved');
});

// ---------- indoors ----------
const step = (r, secs, inp = {}) => { let f; for (let i = 0; i < secs * 60; i++) f = r.update(1 / 60, inp, 0.5); return f; };
test('carried home: across to its own bed, down, and asleep, with nothing jumping', () => {
  assert.ok(groundOK(...COTSIDE)); for (const family of KINDS) for (const still of [false, true]) {
    const c = createCarry(moves.hatchling[family], { still }); while (c.phase !== 'held') c.step(1 / 60); c.lull(99);
    const r = createRooms(); r.enter({ with_: true, still, carried: c, home: true }); let last = null, worst = 0, f; const told = [];
    for (let i = 0; i < 60 * 25; i++) { f = r.update(1 / 60, {}, 0.5); told.push(...r.told()); const p = f.pet.pos; if (last) worst = Math.max(worst, Math.hypot(...p.map((x, k) => x - last[k]))); last = p; }
    assert.ok(r.pet.bed && f.pet.nap === 1, family); assert.ok(Math.hypot(r.pet.x - COT.at[0], r.pet.z - COT.at[1]) < 0.01); assert.equal(r.pet.y, COT.high); assert.equal(r.arms, null); assert.ok(told.includes('tucked')); assert.ok(worst < 0.05, family + ' jumps ' + worst);
    assert.equal(r.action().id, 'room:wake'); r.act('room:wake'); f = step(r, 3); assert.equal(r.pet.bed, null); assert.equal(f.pet.nap, 0); assert.ok(Math.abs(r.pet.y) < 0.05); assert.ok(r.pet.on);
  }
});
test('indoors you can pick it up, tuck it in awake, or put it down on the floor; not up the stairs', () => {
  const r = createRooms(); r.enter({ with_: true }); step(r, 1, { x: 0, y: 1 }); assert.ok(r.canLift); assert.ok(r.lift(moves.hatchling.bunny)); step(r, 7); assert.ok(r.carrying); r.act('room:stairs'); assert.ok(r.told().includes('full')); step(r, 2); assert.equal(r.walker.floor, 'ground');
  r.act('room:down'); step(r, 6); assert.equal(r.arms, null); assert.ok(r.pet.on && !r.pet.bed); assert.ok(r.lift(moves.hatchling.bunny)); step(r, 7); r.act('room:tuck'); step(r, 20); assert.equal(r.pet.nap, 1);
  const q = createRooms(); q.enter({ with_: true, grown: true }); step(q, 1, { x: 0, y: 1 }); q.lift(moves.budling.fox, true); step(q, 12); assert.equal(q.arms, null); assert.ok(q.told().includes('tooBig'));
});
test('a nap in the bed never starts growing up, even for one that’s ready to (D-203)', () => {
  const growth = { sleepy: '2026-12-09T20:00:00.000Z' }, { g, garden, h } = open({ growth: { ...growth } }); run(g, 0.3); h.mode = 'follow'; g.debug.visit.sleepyAt = null; arms(g); g.carrying.c.lull(99); const c = g.carrying.c;
  const ev = []; g.act('carry:home'); for (let i = 0; i < 200 && !ev.some(e => e.type === 'indoors'); i++) ev.push(...run(g, 1)); const go = ev.find(e => e.type === 'indoors'); assert.ok(go);
  const r = createRooms(); r.enter({ with_: go.with, carried: go.carried, home: go.home }); step(r, 30); assert.equal(r.pet.nap, 1); g.comeOut(r.pet.on, r.carrying); ev.push(...run(g, 4));
  assert.equal(c.phase, 'gone'); assert.equal(garden.hatched.stage ?? 'hatchling', 'hatchling'); assert.deepEqual(garden.hatched.growth, growth); assert.ok(!ev.some(e => ['tucked', 'night'].includes(e.type))); assert.notEqual(h.mode, 'tucked'); assert.equal(g.carrying, null);
});
test('carried back out through the door, it’s still in your arms', () => {
  const { g } = open(); run(g, 1); arms(g); const c = g.carrying.c, r = createRooms(); r.enter({ with_: true, carried: c }); step(r, 1, { x: 0, y: 1 }); assert.equal(r.carrying, c); g.comeOut(r.pet.on, r.carrying); run(g, 1); assert.equal(g.carrying.c, c); assert.equal(g.frame.action.id, 'door'); g.act('carry:down'); run(g, 7); assert.equal(g.carrying, null);
});
test('its own tail gives way to the accepted one as it settles in your arms, and comes back', () => {
  const hold = moves.hatchling.fox.hold, own = { turns: { tail2: [1, 0, 0] } }, plain = { turns: { tail2: [0, 1, 0] } }; assert.deepEqual(settled(own, plain, hold, 0).turns.tail2, [1, 0, 0]); assert.deepEqual(settled(own, plain, hold, 1).turns.tail2, [0, 1, 0]); assert.deepEqual(own.turns.tail2, [1, 0, 0]);
});
test('in your arms a little one keeps its face, and nothing under your hands slides about', () => {
  const hold = moves.hatchling.fox.hold, own = { turns: { hips: [0.2, 0, 0], head: [0.4, 0, 0], 'ear1.L': [0.3, 0, 0] }, spins: { chest: [0, 0, 0, 1] } }, plain = { turns: { hips: [0, 0, 0], head: [0, 0, 0], 'ear1.L': [0, 0, 0] }, shifts: {}, sizes: {} };
  const free = settled(own, plain, hold, 1), chin = settled(own, plain, hold, 1, 0.9);
  assert.deepEqual(free.turns.hips, [0, 0, 0]); assert.deepEqual(free.turns.head, [0.4, 0, 0]); assert.deepEqual(free.turns['ear1.L'], [0.3, 0, 0]); assert.ok(Math.abs(chin.turns.head[0] - 0.04) < 1e-9);
  assert.deepEqual(settled(own, plain, hold, 0, 0.9).turns.hips, own.turns.hips);
});
test('the Test room has one launch for it, and says what to look at the whole way', () => {
  const f = ACTIVE_FEATURES.find(x => x.id === 'carrying'); if (f) { assert.equal(f.steps.length, 3); for (const s of f.steps) assert.ok(CHOICES.carry[1].some(([k]) => k === s.patch.carry)); }
  assert.equal(NATURAL.carry, ''); assert.equal(settleChoices({ carry: 'big', age: 'hatchling' }).choices.age, 'budling'); assert.equal(settleChoices({ carry: 'home', age: 'budling' }).choices.age, 'hatchling');
  const c = cleanChoices({ carry: 'lift', age: 'hatchling' }); assert.equal(needsRestart(c, { ...c, carry: 'big', age: 'budling', family: 'bunny' }), false);
  const seen = new Set(); for (const family of ['fox', 'bear', 'bunny', 'axolotl']) for (const carry of ['lift', 'home', 'big']) for (const phase of ['', 'walkup', 'meet', 'pickup', 'try', 'held', 'putdown', 'letgo']) for (const more of [{}, { walking: true }, { asleep: true }, { auto: true }, { indoors: true, auto: true }, { done: true }]) { const line = CARRIED({ phase, t: 1, drowse: 0, ...more }, { family, carry }); assert.ok(line && !/undefined|NaN/.test(line), line); seen.add(line); }
  assert.ok(seen.size > 14);
});
test('the Test room can start the same moment over, whatever you were doing', () => {
  for (const family of ['bear', 'fox', 'bunny', 'axolotl']) for (const [carry, stage] of [['lift', 'hatchling'], ['home', 'hatchling'], ['big', 'budling']]) {
    const g = createGame({ ...tryoutGarden(cleanChoices({ family, age: stage, evening: 'pause' })), reducedMotion: false }); g.carryMoves = moves; g.rooms.open = true; g.comeOut(true); run(g, 1);
    for (let again = 0; again < 2; again++) { assert.ok(g.tryCarry(carry), family + carry); run(g, carry === 'big' ? 1 : 5); assert.ok(g.carrying, family + carry); if (carry === 'home') assert.ok(g.carrying.c.asleep); }
  }
});
