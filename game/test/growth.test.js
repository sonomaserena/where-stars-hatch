// Growing up (design 5, "Budling"): the last Bond Book page makes it sleepy; it leads you home to its
// cushion, you tuck it in, and it wakes a budling the next morning or on the next visit. Saved at every
// step, never lost and never reversed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { natal } from '../src/core/chart.js';
import { createGame } from '../src/core/game.js';
import { newGarden, validate, migrate } from '../src/core/save.js';
import { quirksOf } from '../src/core/quirks.js';
import { stageOf, grow, doorMarks, doorMarksMesh, homeRoute, passes, CUSHION, STAGE_SCALE, markHeight, allPagesFound, pondRing } from '../src/core/growth.js';
import { RADIUS, dist, DOCK, HILL, ORCHARD, PLACES, COTTAGE_FRAME, onWalkway, buildDecor, NEST } from '../src/core/world.js';
import { place } from '../src/core/mesh.js';
import { v } from '../src/core/math.js';
import { skyAt } from '../src/core/sky.js';

buildDecor({});   // the planet's obstacles, as the app has them
// synthetic births only
const A = { name: 'Wren', date: '1992-03-21', time: '06:40', place: { lat: 38.72, lon: -9.13, tz: 'Europe/Lisbon' } };
const B = { name: 'Rowan', date: '1990-10-09', time: null, place: { lat: 43.65, lon: -79.38, tz: 'America/Toronto' } };
const NOW = Date.UTC(2026, 11, 9, 23);
function garden1({ pages = 2, missing = null } = {}) {
  const garden = newGarden(NOW);
  garden.visits = 5; garden.charts = { a: natal(A), b: natal(B), choice: {} }; garden.birth = { a: A, b: B };
  garden.hatched = { at: '2026-12-01T20:00:00.000Z', name: 'Pip', family: 'fox', shownAs: 'fox', felt: true };
  garden.hatched.quirks = quirksOf(garden.charts);
  garden.hatched.quirks.filter(q => (missing ? q.kind !== missing : true)).slice(0, pages).forEach(q => { garden.bond.pages[q.kind] = { foundAt: '2026-12-05T20:00:00.000Z', visit: 3, together: 1000 }; });
  garden.bond.together = 5000;
  garden.angler.met = true; garden.birdsong.met = true;
  return garden;
}
function open(garden, opts = {}) {
  const g = createGame({ garden, now: NOW + garden.visits * 86400000, seed: 3, season: 'autumn', ...opts });
  return { g, h: g.debug.hatch, p: g.debug.player, visit: g.debug.visit };
}
function awake(g) {
  g.debug.visit.scene = null;
  Object.assign(g.debug.hatch, { mode: 'follow', asleep: false, stretch: 0 });
}
const run = (g, s, input = {}, each) => { const ev = []; for (let i = 0; i < s * 30; i++) { if (each) each(); g.update(1 / 30, input); ev.push(...g.events.splice(0)); } return ev; };
const captions = ev => ev.filter(e => e.type === 'caption').map(e => e.text);
// you walk along a step behind it
const behind = (g, h, m = 1.1) => () => g.debug.teleport(v.norm(v.add(h.w.n, v.mul(h.w.f, -m / RADIUS))));

test('the route home goes round the pond and the cottage, never through them, from anywhere on the planet', () => {
  const starts = [
    DOCK.at(0.95, -1.3), DOCK.at(-0.85, 0.6), DOCK.at(3.1, -2.3), DOCK.at(0, -5.3), DOCK.at(-3.3, -1.9), DOCK.at(2.6, 2.4),
    HILL.at(0, 0), HILL.at(0.5, -0.55), ORCHARD.at(0, 0), ORCHARD.at(-1.2, 0.85),
    ...[[0.2, 3.2], [2, 4.6], [-3.5, 1.5], [4, 0], [-1, 4.4], [1.5, -4.3]].map(([x, z]) => NEST.at(x, z)),   // round Mrs. Birdsong's house
    v.norm(place(COTTAGE_FRAME, 0, 0, -3.4)), v.norm(place(COTTAGE_FRAME, 3, 0, 1)), v.norm(place(COTTAGE_FRAME, -0.4, 0, 3.4)), [0, -1, 0],
    ...[0, 45, 90, 135, 180, 225, 270, 315].map(lon => { const a = lon * Math.PI / 180; return v.norm([Math.sin(a), 0.1, Math.cos(a)]); }),
  ];
  for (const s of starts) {
    const garden = garden1({ pages: 3 }); garden.hatched.growth = { sleepy: '2026-12-09T20:00:00.000Z' };
    const { g, h } = open(garden); awake(g);
    h.w.n = v.norm(s); g.debug.teleport(h.w.n);
    h.mode = 'homeward'; h.home = null;
    let t = 0, worst = Infinity;
    const pond = DOCK.pond.centre;
    for (; t < 300 && h.mode === 'homeward'; t += 1 / 30) {
      behind(g, h)();
      g.update(1 / 30, {});
      g.events.splice(0);
      if (!onWalkway(h.w.n)) worst = Math.min(worst, dist(h.w.n, pond));
      assert.ok(dist(h.w.n, PLACES.cottage) > 1.95, 'never into the cottage walls'); assert.ok(dist(h.w.n, NEST.n) > 2.7, 'nor into the Nest');
    }
    run(g, 6, {}, behind(g, h, 1.4));
    assert.ok(['cushion', 'tucked'].includes(h.mode), `reaches the cushion from ${s.map(x => x.toFixed(2))} (got ${h.mode} after ${t.toFixed(0)} s)`);
    assert.ok(worst > 2.3, `never into the pond (came within ${worst.toFixed(2)} m of its middle)`);
    assert.ok(dist(h.w.n, CUSHION.n) < 0.05);
  }
});

test('the planned route never cuts across the water', () => {
  for (const s of [DOCK.at(3.1, -2.3), DOCK.at(0, -5.3), DOCK.at(2.5, -4), HILL.at(0, 0), [0, -1, 0]]) {
    const r = [v.norm(s), ...homeRoute(v.norm(s))];
    for (let i = 0; i < r.length - 1; i++) assert.ok(passes(r[i], r[i + 1], DOCK.pond.centre) > 2.2 || onWalkway(r[i]), `leg ${i} from ${s}`);
  }
  // the ring round the pond is itself clear of the water
  for (let i = 0; i < pondRing.length; i++) assert.ok(passes(pondRing[i], pondRing[(i + 1) % pondRing.length], DOCK.pond.centre) > 2.4);
});

test('the last page: sleepy, home to its cushion, tucked in, and the morning it wakes a budling', () => {
  const garden = garden1({ pages: 2, missing: 'showoff' });   // the one it shows anywhere is still to find
  const { g, h, visit } = open(garden); awake(g);
  visit.time = 400;
  // the last habit, understood
  const last = 'showoff';
  g.debug.quirk(last); g.debug.respond();
  let ev = run(g, 8);
  assert.ok(garden.bond.pages[last] && allPagesFound(garden));
  assert.ok(garden.hatched.growth.sleepy, 'the sleepiness is saved, so closing the page never loses it');
  ev = run(g, 12, {}, behind(g, h, 1.4));
  assert.ok(captions(ev).some(t => /yawns/.test(t)), 'it yawns');
  assert.ok(ev.some(e => e.type === 'portrait' && e.stage === 'hatchling'), 'its hatchling portrait is kept for the Bond Book');
  assert.ok(ev.some(e => e.type === 'hint' && e.id === 'sleepy'));
  // follow it home
  ev = [];
  for (let i = 0; i < 150 && h.mode !== 'cushion'; i++) ev.push(...run(g, 1, {}, behind(g, h, 1.4)));
  assert.equal(h.mode, 'cushion');
  ev.push(...run(g, 6));
  assert.ok(captions(ev).some(t => /cushion by the door, turns round three times/.test(t)));
  assert.deepEqual(g.frame.action, { id: 'tuck', label: 'Tuck it in' });
  assert.equal(stageOf(garden.hatched), 'hatchling', 'still a hatchling until it has slept');
  // tuck it in: you step up to the cushion first
  g.debug.teleport(v.norm(v.add(CUSHION.n, v.mul(CUSHION.out, 2.2 / RADIUS))));
  g.act('tuck');
  ev = run(g, 6);
  assert.equal(h.mode, 'tucked');
  assert.ok(garden.hatched.growth.tucked);
  assert.ok(ev.some(e => e.type === 'tucked'), 'the app offers the bedtime-to-morning or leaving it to sleep');
  assert.ok(captions(ev).some(t => /You tuck the blanket round Pip/.test(t)));
  assert.ok(g.frame.cushion.blanket > 0.9);
  const ended = garden.flags.eveningsEnded;
  g.act('sleep:morning');
  ev = g.events.splice(0);
  assert.ok(ev.some(e => e.type === 'night'));
  assert.equal(garden.flags.eveningsEnded, ended + 1);

  // the morning: it has grown in its sleep, saved before anything else happens
  const visits = garden.visits;
  const m = open(garden, { morning: true });
  assert.equal(garden.visits, visits + 1);
  assert.equal(stageOf(garden.hatched), 'budling');
  assert.equal(m.g.stage, 'budling');
  assert.ok(garden.hatched.marks.budling && garden.hatched.marks.hatchling === '2026-12-01T20:00:00.000Z');
  assert.equal(m.visit.scene, 'cushion');
  assert.ok(m.visit.morning > 0.99);
  ev = run(m.g, 1);
  assert.ok(captions(ev).some(t => /^Morning\./.test(t)));
  assert.equal(m.g.frame.sky.phase, 'morning');
  assert.equal(m.g.frame.hatchling.stage, 'budling');
  assert.equal(m.g.frame.marks.find(k => k.stage === 'budling').reached, false, 'the new mark goes on once it is measured');
  // it wakes by itself, stretches, examines its paws and its buds, and is measured at the doorframe
  ev = run(m.g, 30);
  const said = captions(ev).join(' | ');
  assert.match(said, /long sleepy stretch/);
  assert.match(said, /down at its paws/);
  assert.match(said, /Two small buds have come up on its back in the night, one \w[\w ]*, one \w/);
  assert.match(said, /pencil a new line above the first one/);
  assert.ok(ev.some(e => e.type === 'hint' && e.id === 'budling'), 'carrying is introduced when it arrives');
  assert.ok(ev.some(e => e.type === 'portrait' && e.stage === 'budling'), 'its first budling portrait goes beside the hatchling one');
  assert.ok(garden.hatched.growth.woke);
  assert.equal(m.h.mode, 'follow');
  const bud = m.g.frame.marks.find(k => k.stage === 'budling');
  assert.ok(bud.reached && bud.date && bud.y > m.g.frame.marks[0].y, 'a dated mark above the first');
  assert.ok(ev.some(e => e.type === 'diary'));
  // and the day goes by into the evening
  const hour0 = m.visit.hour;
  ev = ev.concat(run(m.g, 20));
  assert.ok(captions(ev).some(t => /The day goes by/.test(t)));
  assert.equal(m.visit.morning, 0);
  assert.ok(m.visit.hour > hour0);
  assert.notEqual(m.g.frame.sky.phase, 'morning');
});

test('or leave it sleeping, and find it grown on the next visit; it waits for you to wake it', () => {
  const garden = garden1({ pages: 3 });
  garden.hatched.growth = { sleepy: '2026-12-09T20:00:00.000Z', tucked: '2026-12-09T20:05:00.000Z' };
  const { g, h, visit } = open(garden);
  assert.equal(stageOf(garden.hatched), 'budling');
  assert.equal(visit.morning, 0, 'no morning light on an ordinary visit');
  let ev = run(g, 8);
  assert.ok(captions(ev).some(t => /Pip is still asleep on its cushion/.test(t)));
  assert.equal(h.mode, 'waiting', 'still asleep until you come');
  assert.deepEqual(g.frame.action, { id: 'wake', label: 'Wake it gently' });
  g.act('wake');
  ev = run(g, 20);
  assert.equal(h.mode, 'follow');   // (before he first thinks of a game, which a grown fox now does)
  assert.ok(garden.hatched.growth.woke);
  // later visits are ordinary ones
  const next = open(garden);
  assert.notEqual(next.visit.scene, 'cushion');
  assert.equal(stageOf(garden.hatched), 'budling');
});

test('closed before it was tucked in: it is sleepy again next time and leads you home again', () => {
  const garden = garden1({ pages: 3 });
  garden.hatched.growth = { sleepy: '2026-12-09T20:00:00.000Z' };
  const { g, h } = open(garden); awake(g);
  const ev = run(g, 16, {}, behind(g, h, 1.4));
  assert.ok(['sleepy', 'homeward'].includes(h.mode));
  assert.ok(captions(ev).some(t => /yawns/.test(t)));
  assert.equal(stageOf(garden.hatched), 'hatchling');
});

test('growth never goes back, and the save keeps it', () => {
  const H = { name: 'Pip', at: '2026-12-01T20:00:00.000Z' };
  assert.equal(stageOf(H), 'hatchling');
  assert.ok(grow(H, '2026-12-10T08:00:00.000Z'));
  assert.equal(H.stage, 'budling');
  assert.equal(grow(H, '2026-12-11T08:00:00.000Z'), false, 'already grown: nothing changes');
  assert.equal(H.marks.budling, '2026-12-10T08:00:00.000Z');
  const marks = doorMarks(H);
  assert.deepEqual(marks.map(m => [m.stage, m.reached, !!m.date]), [['hatchling', true, true], ['budling', true, true], ['bloom', false, false]]);
  assert.ok(Math.abs(markHeight('budling') - markHeight('hatchling') - 0.62 * (STAGE_SCALE.budling - 1)) < 1e-9);
  // a hatchling whose date isn't known gets its mark without one, never a guess
  assert.equal(doorMarks({ name: 'Q' })[0].date, null);
  const garden = garden1({ pages: 3 }); garden.hatched = { ...garden.hatched, ...H };
  assert.deepEqual(validate(garden), []);
  const back = migrate(garden.version || 1, JSON.parse(JSON.stringify(garden)));
  assert.equal(back.hatched.stage, 'budling');
  assert.ok(validate({ ...garden, hatched: { ...garden.hatched, stage: 'giant' } }).length > 0, 'a made-up stage is refused');
});

test('the founder menu grows it up now, for testing, and only once', () => {
  const garden = garden1({ pages: 0 });
  const { g, h } = open(garden); awake(g);
  assert.equal(g.act('grow:test'), true);
  assert.ok(garden.hatched.growth.test);
  run(g, 2);
  assert.ok(['sleepy', 'homeward'].includes(h.mode));
  garden.hatched.stage = 'budling';
  assert.equal(g.act('grow:test'), false);
});

test('the residents notice, once: the Angler, and Mrs. Birdsong and her bigger sweater', () => {
  const garden = garden1({ pages: 3 }); garden.hatched.stage = 'budling'; garden.hatched.growth = { woke: 'x' };
  const { g } = open(garden); awake(g);
  g.debug.teleport(DOCK.at(-0.5, 0.6));
  let ev = []; g.tap('angler'); ev.push(...g.events.splice(0)); ev.push(...run(g, 4));
  assert.ok(ev.some(e => e.type === 'say' && /Look who’s grown/.test(e.text)));
  assert.ok(garden.angler.heard.budling);
  g.debug.teleport(g.birdsong.talkSpot());
  g.tap('birdsong'); ev = g.events.splice(0).concat(run(g, 2));
  assert.ok(ev.some(e => e.type === 'say' && /bigger one/.test(e.text) && /sweater/.test(e.text)));
  // the next evening they're back to ordinary talk
  const n = open(garden); awake(n.g);
  n.g.debug.teleport(DOCK.at(-0.5, 0.6)); n.g.tap('angler');
  assert.ok(!n.g.events.splice(0).some(e => e.type === 'say' && /grown/.test(e.text)));
});

test('a budling carries the apple you give it, and fetches a windfall to you', () => {
  const garden = garden1({ pages: 3 }); garden.hatched.stage = 'budling'; garden.hatched.growth = { woke: 'x' };
  const { g, h, p } = open(garden); awake(g);
  g.debug.teleport(ORCHARD.at(0.5, 2.8)); h.w.n = ORCHARD.at(0.2, 2.4);
  g.orchard.st.held = true;
  g.act('orchard:give');
  let ev = g.events.splice(0);
  assert.ok(captions(ev).some(t => /takes the apple/.test(t) && /budling/.test(t)));
  run(g, 1);
  assert.equal(g.frame.hatchling.holding, 'apple');
  assert.equal(h.mode, 'follow');
  // you stop a while: it sets it down and eats it
  ev = run(g, 14);
  assert.ok(captions(ev).some(t => /sets the apple down/.test(t)));
  assert.equal(g.frame.hatchling.holding, null);
  // a windfall: it picks it up and brings it to you
  run(g, 6);
  h.mode = 'follow';
  g.orchard.st.apples.push({ n: ORCHARD.at(-0.6, 3.6), lift: 0.1, vlift: 0, dir: ORCHARD.frame.f, speed: 0, turn: 0, state: 'resting', sniffed: false, bounced: true });
  ev = run(g, 12);
  assert.ok(captions(ev).some(t => /picks up the windfall/.test(t)));
  assert.ok(captions(ev).some(t => /drops the windfall at your feet/.test(t)));
  assert.equal(g.orchard.held, true, 'now you have it');
  // and its lines call it a budling
  assert.ok(!captions(ev).some(t => /hatchling/.test(t)));
});

test('from the bench it hops down first, and on the way home it sits and waits if you fall behind', () => {
  const garden = garden1({ pages: 3 });
  garden.hatched.growth = { sleepy: '2026-12-09T20:00:00.000Z' };
  const { g, h, visit } = open(garden); awake(g);
  const seat = DOCK.at(DOCK.seats.hatchling[0], DOCK.seats.hatchling[1]);
  h.w.n = seat; h.mode = 'bench'; h.lift = DOCK.bench.seatHeight + 0.01;
  g.debug.teleport(DOCK.at(-0.15, 0.8)); Object.assign(g.debug.player, { mode: 'sitting', seatT: 1, from: g.debug.player.w.n, to: g.debug.player.w.n });
  visit.sleepyAt = 0;
  let ev = run(g, 1);
  assert.ok(ev.some(e => e.type === 'sound' && e.name === 'hop'), 'down off the bench');
  // you stay sitting; it sets off, and before long sits down on the path to wait for you
  ev = run(g, 20);
  assert.equal(h.mode, 'homeward');
  assert.ok(h.home.waiting);
  assert.ok(captions(ev).some(t => /sits down on the path to wait for you/.test(t)));
  // a budling is a bigger thing to tap
  const t0 = g.targets().find(t => t.id === 'hatchling').radius;
  garden.hatched.stage = 'budling';
  assert.ok(g.targets().find(t => t.id === 'hatchling').radius > t0);
});

test('without the charts to name them, the buds are still in the two colours', () => {
  const garden = garden1({ pages: 3 });
  garden.hatched.growth = { sleepy: 'x', tucked: 'y' };
  delete garden.charts;
  const { g } = open(garden);
  g.act('wake');
  const ev = run(g, 8);
  assert.ok(captions(ev).some(t => /one in one of your colours, one in the other/.test(t)));
});

test('the doorframe: a firm line for each height reached, faint dots for the heights to come', () => {
  const H = { at: '2026-12-01T20:00:00.000Z' };
  const before = doorMarksMesh(doorMarks(H)), lines = n => n.positions.length / 3;
  grow(H, '2026-12-08T09:00:00.000Z');
  const after = doorMarksMesh(doorMarks(H));
  assert.equal(lines(before), 24 + 2 * 4 * 24, 'one line and two dotted ones');
  assert.equal(lines(after), 2 * 24 + 4 * 24, 'two lines and one dotted');
  assert.equal(doorMarksMesh([]).positions.length, 0);
});
