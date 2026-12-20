// The hatchling's quirks and the Bond Book (D-032): from real squares and oppositions, never invented;
// honest stand-ins when there aren't enough; found through encounters, saved, and two an evening at most.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { natal, synastry, NAME } from '../src/core/chart.js';
import { quirksOf, quirkPage, quirkAspect, KIND_OF, QUIRK_COUNT } from '../src/core/quirks.js';
import { createGame } from '../src/core/game.js';
import { newGarden, forMirror, validate, migrate } from '../src/core/save.js';
import { BOND } from '../src/core/content.js';
import { quirkArt } from '../src/core/silhouettes.js';
import { dist } from '../src/core/world.js';

// synthetic births only
const A = { name: 'Wren', date: '1992-03-21', time: '06:40', place: { lat: 38.72, lon: -9.13, tz: 'Europe/Lisbon' } };
const B = { name: 'Rowan', date: '1990-10-09', time: null, place: { lat: 43.65, lon: -79.38, tz: 'America/Toronto' } };
const names = { a: 'Wren', b: 'Rowan' };
const charts = () => ({ a: natal(A), b: natal(B), choice: {} });
// two made-up charts whose every contact is a trine: nothing hard between them at all
const flat = deg => ({ timeKnown: true, lon: Object.fromEntries(['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'].map(p => [p, deg])) });
const easy = { a: flat(10), b: flat(130) };

test('three quirks, each from a real square or opposition, shaped by a planet in it, no habit twice', () => {
  const C = charts(), Q = quirksOf(C), S = synastry(C.a, C.b);
  assert.equal(Q.length, QUIRK_COUNT);
  assert.equal(new Set(Q.map(q => q.kind)).size, Q.length);
  for (const q of Q) {
    assert.equal(q.symbolic, false);
    assert.ok(q.planets.includes(q.planet) && KIND_OF[q.planet] === q.kind);
    const i = quirkAspect(q, C);
    assert.ok(i >= 0, 'its contact is in the synastry');
    assert.ok(['square', 'opposition'].includes(S[i].type) && S[i].type === q.type);
  }
});

test('a pair with no squares or oppositions gets honest stand-ins, never an invented contact', () => {
  assert.equal(synastry(easy.a, easy.b).filter(x => x.type === 'square' || x.type === 'opposition').length, 0);
  const Q = quirksOf(easy);
  assert.equal(Q.length, QUIRK_COUNT);
  for (const q of Q) {
    assert.ok(q.symbolic); assert.equal(q.planets, undefined);
    const p = quirkPage(q, names, easy, 'Pip');
    assert.equal(p.aspect, -1);
    assert.equal(p.why, BOND.symbolic);
    assert.match(p.why, /stand-in, not a reading/);
  }
});

test('the page tells the Almanac Tale: temperaments, whose planet is whose, the habit, then the real term', () => {
  const C = charts(), T = BOND.tale, label = p => T.label[p] || NAME[p];
  quirksOf(C).forEach((q, i) => {
    const p = quirkPage(q, names, C, 'Pip', 'axolotl', i === 0);
    assert.equal(p.why.startsWith(T.frame), i === 0, 'only the first page found carries the framing line');
    assert.ok(p.why.includes(T.opening), p.why);
    for (const pl of q.planets) if (T.temperament[pl]) assert.ok(p.why.includes(T.temperament[pl]), pl + ': ' + p.why);
    assert.ok(p.why.includes(`With Wren’s ${label(q.planets[0])} ${T.away[q.type]} Rowan’s ${label(q.planets[1])}, `), p.why);
    assert.ok(p.why.endsWith(T.term[q.type]) || p.why.includes(T.term[q.type] + ' ' + BOND.loose), p.why);
    assert.ok(p.why.includes(BOND.kinds[q.kind][q.type].replace(/\{n\}/g, 'Pip').replace(/\bears\b/g, 'frills').slice(0, 20)), p.why);
    assert.doesNotMatch(p.why, /\bwill\b|\{n\}/, 'no prediction, no unfilled name');
    assert.doesNotMatch(p.title + p.does, /\bears?\b|\{n\}/, 'an axolotl has frills');
    assert.ok(quirkArt('axolotl', q.kind).startsWith('<svg'));
  });
  // a contact with a Moon that needs a birth time is held loosely
  const C2 = { a: { timeKnown: false, lon: { moon: 10 } }, b: flat(100) };
  const moonQ = quirksOf(C2)[0];
  assert.equal(moonQ.planets[0], 'moon');
  assert.match(quirkPage(moonQ, names, C2).why, /hold this one loosely/);
});

// a garden with a hatchling and one quirk to find, the player standing about in the open
function garden1(quirks) {
  const now = Date.UTC(2026, 11, 9, 23), garden = newGarden(now);
  garden.visits = 5; garden.charts = charts(); garden.birth = { a: A, b: B };
  garden.hatched = { at: new Date(now).toISOString(), name: 'Pip', family: 'fox', shownAs: 'fox', felt: true };
  const g = createGame({ garden, now, seed: 3 });
  if (quirks) garden.hatched.quirks = quirks;
  g.debug.visit.scene = null;
  Object.assign(g.debug.hatch, { mode: 'follow', asleep: false, stretch: 0 });
  // a while into the evening, after plenty of time together (the pace has its own test)
  g.debug.visit.time = PACE.intoEvening + 1; garden.bond.together = 5000;
  return { g, garden, h: g.debug.hatch };
}
const run = (g, s, input = {}) => { const ev = []; for (let i = 0; i < s * 30; i++) { g.update(1 / 30, input); ev.push(...g.events.splice(0)); } return ev; };

test('stop for a moment and it shows you a habit; respond, and the Bond Book gains its page', () => {
  const { g, garden, h } = garden1([{ kind: 'circles', symbolic: true }]);
  // out in the open between the cottage and the dock
  g.debug.teleport(g.debug.player.w.n); h.w.n = [...g.debug.player.w.n];
  let ev = run(g, 30);
  assert.equal(h.mode, 'quirk');
  assert.ok(ev.some(e => e.type === 'caption' && /turns round on the spot/.test(e.text)));
  assert.deepEqual(g.frame.action, { id: 'quirk', label: 'Wait for it' });
  g.act('quirk');
  ev = run(g, 6);
  assert.ok(ev.some(e => e.type === 'caption' && /On the third turn/.test(e.text)));
  assert.ok(ev.some(e => e.type === 'bond' && e.kind === 'circles'));
  assert.equal(garden.bond.pages.circles.visit, garden.visits);
  assert.equal(h.mode, 'follow');
  assert.deepEqual(validate(garden), []);
  // understood: it doesn't ask for the page again
  ev = run(g, 120);
  assert.ok(!ev.some(e => e.type === 'bond'));
});

test('tapping the little one in the middle of a habit is responding to it too', () => {
  const { g, garden, h } = garden1([{ kind: 'showoff', symbolic: true }]);
  h.w.n = [...g.debug.player.w.n];
  run(g, 30); assert.equal(h.mode, 'quirk');
  g.tap('hatchling'); const ev = run(g, 4);
  assert.ok(ev.some(e => e.type === 'caption' && /You clap/.test(e.text)));
  assert.ok(garden.bond.pages.showoff);
});

test('walk away and it gives up quietly, with no page; it shows you again later', () => {
  const { g, garden, h } = garden1([{ kind: 'pounce', symbolic: true }]);
  h.w.n = [...g.debug.player.w.n];
  run(g, 30); assert.equal(h.mode, 'quirk');
  run(g, 6, { x: 0, y: 1 });
  assert.equal(h.mode, 'follow'); assert.equal(garden.bond.pages.pounce, undefined);
  const ev = run(g, 60);
  assert.ok(ev.some(e => e.type === 'caption' && /spotted its tail/.test(e.text)), 'again');
});

test('a habit of one place waits for that place: it goes to the pond’s edge and stares', () => {
  const { g, garden, h } = garden1([{ kind: 'staring', symbolic: true }]);
  const D = g.debug;
  D.teleport(PLACES.orchard); h.w.n = [...D.player.w.n];
  run(g, 40); assert.notEqual(h.mode, 'quirk', 'not in the orchard');
  // down by the pond
  D.teleport(FAV_POND()); h.w.n = [...D.player.w.n];
  run(g, 12);
  assert.equal(h.mode, 'quirk'); assert.equal(h.q.phase, 'do');
  assert.ok(dist(h.w.n, FAV_POND()) < 1.6);
  g.act('quirk'); run(g, 5);
  assert.ok(garden.bond.pages.staring);
});
import { DOCK, PLACES } from '../src/core/world.js';
import { FAVOURITE, PACE } from '../src/core/game.js';
const FAV_POND = () => DOCK.at(-2.6, 0.4);

test('getting to know it takes evenings: one page an evening, never the night it hatched, after time together', () => {
  const { g, garden, h } = garden1([{ kind: 'circles', symbolic: true }, { kind: 'showoff', symbolic: true }, { kind: 'pounce', symbolic: true }]);
  const stand = (game, s) => { game.debug.hatch.w.n = [...game.debug.player.w.n]; return run(game, s); };
  stand(g, 30); assert.equal(h.mode, 'quirk'); g.act('quirk'); run(g, 6);
  stand(g, 200);
  assert.equal(Object.keys(garden.bond.pages).length, 1, 'one page this evening');
  assert.equal(garden.bond.pages.circles.together, Math.round(garden.bond.pages.circles.together));
  // another evening, but not long enough together since that page: nothing yet
  const evening = (seed, together) => {
    const g2 = createGame({ garden, now: Date.UTC(2026, 11, 10 + seed, 23), seed });
    Object.assign(g2.debug.hatch, { mode: 'follow', asleep: false }); g2.debug.visit.scene = null;
    if (together != null) garden.bond.together = together;
    return g2;
  };
  const last = garden.bond.pages.circles.together;
  let g2 = evening(1, last + PACE.between - 300);
  stand(g2, PACE.intoEvening + 60); assert.notEqual(g2.debug.hatch.mode, 'quirk', 'too soon after the last page');
  // that evening has carried the time on past the mark: now it shows the next one, after a while out
  g2 = evening(2, last + PACE.between + 10);
  stand(g2, 60); assert.notEqual(g2.debug.hatch.mode, 'quirk', 'not at the very start of an evening');
  stand(g2, PACE.intoEvening); assert.equal(g2.debug.hatch.mode, 'quirk'); g2.act('quirk'); run(g2, 6);
  assert.equal(Object.keys(garden.bond.pages).length, 2);
  // the night it hatched: never, however long
  const fresh = garden1([{ kind: 'circles', symbolic: true }]);
  fresh.g.debug.visit.hatchedTonight = true;
  stand(fresh.g, 120); assert.notEqual(fresh.h.mode, 'quirk');
  // the founder's test button lets the next one show now
  assert.equal(fresh.g.act('quirk:test'), 'circles');
  stand(fresh.g, 10); assert.equal(fresh.h.mode, 'quirk');
});

test('every habit plays through to its page', () => {
  for (const kind of Object.values(KIND_OF)) {
    const { g, garden, h } = garden1([{ kind, symbolic: true }]);
    const at = { tiptoe: FAVOURITE.hilltop.n, digging: FAVOURITE.orchard.n, staring: FAV_POND(), chatter: DOCK.at(0.8, 0.3) }[kind];
    if (at) g.debug.teleport(at);
    h.w.n = [...g.debug.player.w.n];
    if (kind === 'stillness') h.mode = 'bench';
    g.debug.quirk(kind);
    run(g, 12);
    if (h.mode !== 'quirk' || h.q.phase !== 'do') { h.w.n = [...g.debug.player.w.n]; g.debug.quirk(kind); run(g, 2); }
    // you can see it doing it (founder, December 9: the habits read only in the captions): it holds a
    // posture of its own, and all but the two still ones keep moving
    const P = h.pose; assert.ok(Math.abs(P.pitch) + Math.abs(P.roll) + Math.abs(P.ears) + Math.abs(P.tall) > 0.3, kind + ' posture ' + JSON.stringify(P));
    let moved = 0, prev = null;
    for (let i = 0; i < 90; i++) {
      g.update(1 / 30, {}); g.events.length = 0;
      const F = g.frame.hatchling, cur = [...F.pos, ...F.quat, ...F.scale];
      if (prev) moved += cur.reduce((m, x, j) => m + Math.abs(x - prev[j]), 0);
      prev = cur;
    }
    if (kind !== 'stillness' && kind !== 'staring') assert.ok(moved > 1, kind + ' moves: ' + moved.toFixed(2));
    g.debug.respond();
    const ev = run(g, 6);
    assert.ok(garden.bond.pages[kind], kind);
    assert.ok(ev.some(e => e.type === 'bond' && e.kind === kind), kind);
    assert.ok(h.lift >= 0 && Number.isFinite(h.w.n[0]), kind);
  }
});

test('the quirks are kept with the hatchling, saved and checked, and the account copy holds no births', () => {
  const { garden } = garden1();
  const kept = JSON.stringify(garden.hatched.quirks);
  assert.equal(garden.hatched.quirks.length, 3);
  // fixed: new charts never change them
  garden.charts = { a: natal(B), b: natal({ ...A, date: '1985-06-02' }), choice: {} };
  createGame({ garden, now: Date.now(), seed: 2 });
  assert.equal(JSON.stringify(garden.hatched.quirks), kept);
  const m = JSON.stringify(forMirror(garden));
  assert.ok(m.includes('"quirks"') && m.includes('"bond"'));
  assert.doesNotMatch(m, /Aries|Taurus|Gemini|Cancer|Leo|Virgo|Libra|Scorpio|Sagittarius|Capricorn|Aquarius|Pisces|1992|1990|Lisbon|Toronto|"lon"|"birth"/);
  // an older save gains an empty Bond Book; a damaged one is caught
  const old = JSON.parse(JSON.stringify(garden)); delete old.bond;
  assert.deepEqual(migrate(1, old).bond, { pages: {}, together: 0 });
  assert.ok(validate({ ...garden, bond: { pages: { circles: 3 } } }).some(p => /Bond Book/.test(p)));
});
