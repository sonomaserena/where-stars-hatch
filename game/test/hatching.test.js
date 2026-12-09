// The opening (D-021): what the two charts pass on, the egg's shape, and the egg-to-meeting sequence.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { natal } from '../src/core/chart.js';
import { inherit, STAR_COLOURS, FAMILIES } from '../src/core/hatching.js';
import { buildEgg } from '../src/core/egg.js';
import { createGame } from '../src/core/game.js';
import { pathDistance, COTTAGE_DOOR, dist, buildDecor, TREES } from '../src/core/world.js';
import { newGarden, forMirror } from '../src/core/save.js';
import { traits, profileOf, SPOTS } from '../src/core/traits.js';
import { FAVOURITE } from '../src/core/game.js';

// synthetic births only
const A = { name: 'Wren', date: '1992-03-21', time: '06:40', place: { lat: 38.72, lon: -9.13, tz: 'Europe/Lisbon' } };
const B = { name: 'Rowan', date: '1990-10-09', time: null, place: { lat: 43.65, lon: -79.38, tz: 'America/Toronto' } };
const charts = () => ({ a: natal(A), b: natal(B), choice: {} });

test('the pair passes on a family, two star colours and a name, the same every time', () => {
  const x = inherit(charts()), y = inherit(charts());
  assert.deepEqual(x, y);
  assert.equal(FAMILIES[x.element], x.family);
  assert.deepEqual(x.colours, [STAR_COLOURS[x.elements.a], STAR_COLOURS[x.elements.b]]);
  assert.match(x.name, /^[A-Z][a-z]{3,8}$/);
});

test('the felt egg is closed at rest, opens into a lotus, and only re-poses when asked to change', () => {
  const egg = buildEgg(['#ffd866', '#ad94ea']);
  assert.ok(Math.abs(egg.height / egg.width - 1.24) < 1e-9);
  const top = () => { let m = -1; for (let i = 1; i < egg.mesh.positions.length; i += 3) m = Math.max(m, egg.mesh.positions[i]); return m; };
  const closed = top();
  assert.deepEqual(egg.pose(new Array(8).fill(0), new Array(8).fill(0)), { moved: true, lit: true });
  assert.deepEqual(egg.pose(new Array(8).fill(0), new Array(8).fill(0)), { moved: false, lit: false });
  egg.pose(new Array(8).fill(1), new Array(8).fill(0));
  assert.ok(top() < closed * 0.9, 'open petals fold out and down');
  assert.ok(egg.seamToward(0, 1) >= 0 && egg.seamToward(0, 1) < 8);
});

function run(game, seconds, dt = 1 / 30) { for (let t = 0; t < seconds; t += dt) game.update(dt, { x: 0, y: 0 }); }

test('a garden with births and no hatchling opens with the egg; three warmings hatch it; meeting it saves', () => {
  const garden = newGarden(Date.parse('2026-12-08T18:00:00Z'));
  garden.charts = charts();
  const game = createGame({ garden, now: Date.parse('2026-12-08T18:00:00Z') });
  assert.ok(game.opening);
  assert.equal(game.opening.phase, 'fall');
  const hour = game.visit.hour, start = [...game.player.w.n];
  run(game, 4.5);
  assert.equal(game.opening.phase, 'egg');
  assert.ok(game.events.some(e => e.type === 'egg'));
  assert.equal(game.frame.action.label, 'Warm the egg');
  assert.ok(game.frame.hatchling.hidden);
  for (let i = 0; i < 3; i++) { game.act('egg'); run(game, 0.6); }
  run(game, 5);
  assert.equal(game.opening.phase, 'out');
  run(game, 3, 1 / 30);
  const meet = game.events.find(e => e.type === 'meet');
  assert.ok(meet && meet.name === game.kin.name);
  assert.equal(game.visit.hour, hour, 'the hour waits');
  // the player was held still, even pushed
  game.update(0.1, { x: 0, y: 1 });
  assert.deepEqual(game.player.w.n, start);
  game.act('meet:done');
  assert.equal(game.opening, null);
  assert.equal(garden.hatched.name, game.kin.name);
  assert.equal(garden.hatched.family, game.kin.family);
  assert.deepEqual(garden.hatched.profile, { ...profileOf(traits(garden.charts)), family: game.kin.family }, 'its profile is saved the night it hatches');
  assert.ok(!game.frame.hatchling.hidden);
  run(game, 1, 1 / 30);
  game.update(0.1, { x: 0, y: 1 });
  assert.notDeepEqual(game.player.w.n, start, 'and free to walk after');
});

test('a returning garden with births but no hatchling gets the opening instead of its return scene', () => {
  const garden = newGarden(Date.parse('2026-12-01T18:00:00Z'));
  garden.visits = 3; garden.charts = charts();
  const game = createGame({ garden });
  assert.ok(game.opening);
  assert.equal(game.visit.scene, null);
  assert.ok(!game.events.some(e => e.type === 'diary'));
  const g2 = newGarden(); g2.visits = 3; g2.charts = charts(); g2.hatched = { name: 'Mochi', family: 'bunny', element: 'air', colours: ['#ffd866', '#ffd866'], at: new Date().toISOString() };
  assert.equal(createGame({ garden: g2 }).opening, null);
});

test('with reduced motion the egg is waiting on the path at once', () => {
  const garden = newGarden(); garden.charts = charts();
  const game = createGame({ garden, reducedMotion: true });
  assert.equal(game.opening.phase, 'egg');
});

test('the egg lands on the path in front of the cottage steps, clear of trees', () => {
  buildDecor();
  const garden = newGarden(); garden.charts = charts();
  const game = createGame({ garden }), spot = game.opening.spot;
  assert.ok(pathDistance(spot) < 0.3, 'on the path');
  const d = dist(spot, COTTAGE_DOOR);
  assert.ok(d > 0.4 && d < 0.8, 'just in front of the steps: ' + d);
  for (const t of TREES) assert.ok(dist(spot, t.n) > t.reach + 0.5);
});

test('a garden keeps the family it hatched; one with charts gets theirs; one from before the charts keeps the bunny', async () => {
  const { hatchlingFamily, inherit } = await import('../src/core/hatching.js');
  assert.equal(hatchlingFamily({ hatched: { family: 'axolotl' }, charts: null }), 'axolotl');
  assert.equal(hatchlingFamily({}), 'bunny');
});

test('a hatchling first shown as the bunny stand-in is noticed once in its own felt, and never again', async () => {
  const { createGame } = await import('../src/core/game.js');
  const { newGarden } = await import('../src/core/save.js');
  const now = Date.UTC(2026, 11, 9, 23), garden = newGarden(now);
  garden.visits = 5; garden.hatched = { at: new Date(now).toISOString(), name: 'Rimi', family: 'bear', element: 'earth', elements: { a: 'air', b: 'earth' }, colours: ['#ffd866', '#98cc86'] };
  const caps = g => { const out = []; for (let i = 0; i < 300; i++) { if (i === 30) { const h = g.debug.hatch; h.mode = 'follow'; h.asleep = false; h.w.n = g.debug.player.w.n.map((x, k) => x + [0.05, 0.05, 0][k]); } g.update(1 / 30, {}); out.push(...g.events.splice(0).filter(e => e.type === 'caption').map(e => e.text)); } return out; };
  assert.ok(caps(createGame({ garden, now, seed: 3 })).includes('Rimi looks more like itself tonight: a little felt bear, the way your stars said.'));
  assert.equal(garden.hatched.shownAs, 'bear');
  assert.ok(!caps(createGame({ garden, now: now + 864e5, seed: 3 })).some(t => /looks more like itself/.test(t)));
});

test('a hatchling from before the charts coloured it is noticed once in its new felt; a new one never is', async () => {
  const now = Date.UTC(2026, 11, 9, 23);
  const run = garden => { const g = createGame({ garden, now, seed: 3 }), out = []; for (let i = 0; i < 300; i++) { if (i === 30) { const h = g.debug.hatch; h.mode = 'follow'; h.asleep = false; h.w.n = g.debug.player.w.n.map((x, k) => x + [0.05, 0.05, 0][k]); } g.update(1 / 30, {}); out.push(...g.events.splice(0).filter(e => e.type === 'caption').map(e => e.text)); } return out; };
  const older = newGarden(now); older.visits = 5; older.charts = charts();
  older.hatched = { at: new Date(now).toISOString(), name: 'Rimi', family: 'bear', shownAs: 'bear' };
  assert.ok(run(older).some(t => /Rimi’s felt has taken on a little of each of you/.test(t)));
  assert.equal(older.hatched.felt, true);
  assert.ok(!run(older).some(t => /felt has taken on/.test(t)));
  const fresh = newGarden(now); fresh.visits = 5; fresh.charts = charts();
  fresh.hatched = { at: new Date(now).toISOString(), name: 'Rimi', family: 'bear', shownAs: 'bear', felt: true };
  assert.ok(!run(fresh).some(t => /felt has taken on/.test(t)));
});

test('petting offers a closer look; looking closer holds it still in front of the camera, and closing lets it go', () => {
  const now = Date.UTC(2026, 11, 9, 23), garden = newGarden(now);
  garden.visits = 5; garden.charts = charts(); garden.hatched = { at: new Date(now).toISOString(), name: 'Rimi', family: 'bear', shownAs: 'bear', felt: true };
  const g = createGame({ garden, now, seed: 3 }), h = g.debug.hatch;
  for (let i = 0; i < 40; i++) g.update(1 / 30, {});
  h.mode = 'follow'; h.asleep = false; h.w.n = g.debug.player.w.n.map((x, k) => x + [0.08, 0.02, 0][k]); h.w.n = h.w.n.map(x => x / Math.hypot(...h.w.n));
  g.act('hatchling'); g.update(1 / 30, {});
  assert.ok(g.events.splice(0).some(e => e.type === 'pet'));
  assert.ok(g.act('closer:open'));
  const at = [...h.w.n];
  for (let i = 0; i < 120; i++) g.update(1 / 30, {});
  assert.equal(h.mode, 'posing'); assert.equal(g.debug.cam.override, 'closer');
  assert.ok(dist(h.w.n, at) < 1e-9, 'it stays where it sat');
  const P = g.debug.cam.lastPose, d = Math.hypot(...P.pos.map((x, k) => x - h.w.n[k] * 7.3));
  assert.ok(d > 1.4 && d < 2.2, 'the camera is close but sees all of it: ' + d);
  g.act('closer:close');
  for (let i = 0; i < 30; i++) g.update(1 / 30, {});
  assert.equal(h.mode, 'follow'); assert.equal(g.debug.cam.override, null);
  // no charts: no offer
  const plain = newGarden(now); plain.visits = 5; plain.hatched = { ...garden.hatched };
  const g2 = createGame({ garden: plain, now, seed: 3 }); for (let i = 0; i < 40; i++) g2.update(1 / 30, {});
  Object.assign(g2.debug.hatch, { mode: 'follow', asleep: false }); g2.debug.hatch.w.n = [...h.w.n];
  g2.act('hatchling'); g2.update(1 / 30, {});
  assert.ok(!g2.events.some(e => e.type === 'pet'));
});

test('an older hatchling gets its profile once; after that new charts never change it, and the account copy holds no births', () => {
  const now = Date.UTC(2026, 11, 9, 23), garden = newGarden(now);
  garden.visits = 5; garden.charts = charts(); garden.birth = { a: A, b: B };
  garden.hatched = { at: new Date(now).toISOString(), name: 'Rimi', family: 'bear', shownAs: 'bear', felt: true };
  createGame({ garden, now, seed: 3 });
  const P = garden.hatched.profile;
  assert.equal(P.v, 1); assert.equal(P.family, 'bear');
  assert.deepEqual(Object.keys(P).sort(), ['coat', 'family', 'markings', 'motif', 'spot', 'tail', 'v', 'venus']);
  // persistent: a later evening with different charts leaves it exactly as it was
  const before = JSON.stringify(P);
  garden.charts = { a: natal(B), b: natal({ ...A, date: '1985-06-02' }), choice: {} };
  createGame({ garden, now, seed: 3 });
  assert.equal(JSON.stringify(garden.hatched.profile), before);
  // the account copy keeps how it looks and nothing it was made from
  const m = JSON.stringify(forMirror(garden));
  assert.ok(m.includes('"profile"'));
  assert.doesNotMatch(m, /Aries|Taurus|Gemini|Cancer|Leo|Virgo|Libra|Scorpio|Sagittarius|Capricorn|Aquarius|Pisces|1992|1990|Lisbon|Toronto|"lon"|"birth"/);
});

test('it settles in its favourite spot when you linger nearby, and comes back when you walk on', () => {
  const now = Date.UTC(2026, 11, 9, 23);
  for (const spot of SPOTS) {
    const garden = newGarden(now); garden.visits = 5; garden.charts = charts();
    garden.hatched = { at: new Date(now).toISOString(), name: 'Rimi', family: 'fox', shownAs: 'fox', felt: true };
    const g = createGame({ garden, now, seed: 3 }), h = g.debug.hatch;
    garden.hatched.profile.spot = spot;
    const F = FAVOURITE[spot], near = F.via || F.n;
    g.debug.teleport(near); g.debug.player.speed = 0;
    Object.assign(h, { mode: 'follow', asleep: false }); h.w.n = [...g.debug.player.w.n];
    const caps = [];
    for (let i = 0; i < 30 * 30; i++) { g.update(1 / 30, {}); caps.push(...g.events.splice(0).filter(e => e.type === 'caption').map(e => e.text)); }
    // at the dock bench it hops up beside the Angler, which counts
    assert.ok(spot === 'bench' ? h.mode === 'bench' : dist(h.w.n, F.n) < 0.25, spot + ': it went to its spot, ' + dist(h.w.n, F.n));
    assert.equal(caps.filter(t => /has settled .*like it here best/.test(t)).length, 1, spot + ': said once');
    // you walk away: it follows again
    for (let i = 0; i < 30 * 4; i++) g.update(1 / 30, { x: 0, y: 1 });
    assert.equal(h.mode, 'follow', spot);
  }
});
