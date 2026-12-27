// The Moon Garden (LM-01, D-144): room to walk all the way round it, bare soil at first, and flowers that keep their colour
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildDecor, buildPlanet, MOON_GARDEN as G, TREES, BUSHES, OBSTACLES, WAYMARKS, SITES, DOORWAY, RADIUS, dist, pathDistance, groundRise } from '../src/core/world.js';
import { plantMeadow } from '../src/core/meadow.js';
import { walker, walk } from '../src/core/movement.js';
import { tangent, v } from '../src/core/math.js';
import { SIZE, SPOTS, PLOTS, STAGES, EMPTY, FILLS, growing, dyeOf } from '../src/core/moonGarden.js';
import { CHOICES, cleanChoices, tryoutGarden } from '../src/core/tryout.js';
import { createGame } from '../src/core/game.js';
import { newGarden } from '../src/core/save.js';
buildDecor({ season: 'summer' });

test('it stands where it was measured, with its bench to the cottage', () => {
  assert.ok(Math.abs(pathDistance(G.n) - 4.42) < 0.05); assert.ok(Math.abs(dist(G.n, DOORWAY) - 8.29) < 0.05);
  const bench = G.at(SIZE.rim, 0), meadow = G.at(-SIZE.rim, 0); assert.ok(dist(bench, DOORWAY) < dist(G.n, DOORWAY) - 1.5); assert.ok(pathDistance(bench) < pathDistance(meadow));
  for (const s of Object.values(SITES)) assert.ok(dist(G.n, s.n) > s.r + SIZE.outer);
});
test('nothing hangs over the grass you walk round it on', () => {
  for (const t of TREES) assert.ok(dist(t.n, G.n) - t.reach > G.room, t.kind);
  for (const b of BUSHES) assert.ok(dist(b.n, G.n) > G.room + 0.3);
  for (const w of WAYMARKS) { assert.ok(dist(w.n, G.n) > G.room); for (const t of TREES) assert.ok(dist(w.n, t.n) > t.reach + 0.5, 'a tree over a waymark'); }
  for (const [q, r] of OBSTACLES) if (q !== G.n) assert.ok(dist(q, G.n) - r > G.room - 0.05);
  for (const t of TREES) if (dist(t.n, G.n) < 10) assert.ok(OBSTACLES.some(o => o[0] === t.n), 'a trunk left behind');
});
test('you can walk right round it, and never into it', () => {
  for (let i = 0; i < 24; i++) {
    const a = i / 24 * Math.PI * 2, from = G.at(Math.cos(a) * 3.2, Math.sin(a) * 3.2), w = walker(from, tangent(v.sub(G.n, from), from)); let last = w.n;
    for (let k = 0; k < 240; k++) { walk(w, tangent(v.sub(G.n, w.n), w.n), 1.2 / 60); assert.ok(dist(w.n, last) < 0.06, 'a jump'); last = w.n; }
    assert.ok(dist(w.n, G.n) > SIZE.outer, 'in the bed'); assert.ok(dist(w.n, G.n) < 2.7, 'kept too far off');
  }
  const w = walker(G.at(2.6, 0), [0, 0, 1]); let round = 0, was = 0;
  for (let k = 0; k < 2400 && round < 6.2; k++) { const [x, z] = G.local(w.n), a = Math.atan2(z, x), d = Math.atan2(Math.sin(a - was), Math.cos(a - was)); if (k) round += d; was = a; const on = v.sub(G.at(2.6 * Math.cos(a + 0.2), 2.6 * Math.sin(a + 0.2)), w.n); walk(w, tangent(on, w.n), 1.2 / 60); }
  assert.ok(round >= 6.2, 'got ' + round);
});
test('the ground is level under it, and the planet’s own past the grass', () => {
  const foot = r => (RADIUS + groundRise(G.at(r, 0))) * v.dot(G.at(r, 0), G.n), level = foot(0); for (const r of [0.8, 1.6, 2.2]) assert.ok(Math.abs(foot(r) - level) < 0.012, r);
  let was = groundRise(G.at(0, 0)); for (let r = 0; r < 4.2; r += 0.1) { const h = groundRise(G.at(0, r)); assert.ok(Math.abs(h - was) < 0.03); was = h; } assert.ok(Math.abs(was) < 1e-6);
  assert.ok(buildPlanet().positions.every(Number.isFinite));
});
test('short grass round it and none in it', () => {
  for (const k of plantMeadow({ tufts: 30000 })) for (let i = 0; i < k.spots.length; i += 16) { const d = dist(v.norm([k.spots[i + 12], k.spots[i + 13], k.spots[i + 14]]), G.n); assert.ok(d > SIZE.outer - 0.02, k.name); if (['tall', 'middle'].includes(k.name)) assert.ok(d > G.room, k.name); }
});
test('a new garden has bare soil and the Test room has sample flowers', () => {
  assert.deepEqual([...growing(null)], Array(12).fill(0)); assert.equal(growing(null), EMPTY); assert.deepEqual(newGarden().seeds, []);
  const c = cleanChoices(null); assert.deepEqual([...growing(c)], [...FILLS.full]); assert.equal(FILLS.full.every(s => s >= 4), true);
  for (const [f] of CHOICES.plots[1]) for (const [g] of CHOICES.growth[1]) { const row = growing({ ...c, plots: f, growth: g }); assert.equal(row.length, 12); row.forEach((s, i) => assert.equal(!!s, !!FILLS[f][i])); if (g) assert.ok(row.every(s => !s || s === +g)); }
  assert.equal(CHOICES.growth[1].length - 1, STAGES.length);
});
test('sample flowers keep their colour', () => {
  'use strict'; assert.equal(new Set(PLOTS.map(p => p.moonSign)).size, 12); for (const p of PLOTS) { assert.equal(p.color, dyeOf(p.moonSign)); assert.throws(() => { p.color = '#000000'; }); }
  const drawn = readFileSync(new URL('../src/look/moonGarden.js', import.meta.url), 'utf8'); assert.match(drawn, /setParameter\('uSeasonTint',\[1,1,1\]\)/);
  const dress = drawn.slice(drawn.indexOf('function dress'), drawn.indexOf('return {grow,dress}')); assert.deepEqual([...dress.matchAll(/applyTint\((\w+)/g)].map(m => m[1]), ['moss']);
});
test('everywhere to kneel, sit and tiptoe is where it should be', () => {
  assert.equal(SPOTS.plots.length, 12); for (const s of SPOTS.plots) { const r = Math.hypot(s.at[0], s.at[2]); assert.ok(r > (SIZE.middle + SIZE.rim - SIZE.wall) / 2 && r < SIZE.rim - SIZE.wall); }
  SPOTS.kneel.forEach((s, i) => { const k = G.spot(s), p = G.spot(SPOTS.plots[i]); assert.ok(dist(k.n, G.n) > G.solid + 0.25); assert.ok(v.dot(k.f, v.norm(v.sub(p.pos, k.pos))) > 0.9); });
  for (const s of [SPOTS.sit.one, ...SPOTS.sit.two]) assert.ok(v.dot(G.spot(s).f, G.frame.r) < -0.9); assert.ok(Math.hypot(SPOTS.sit.two[0].at[2] - SPOTS.sit.two[1].at[2]) > 0.5);
  assert.deepEqual(SPOTS.hatchling.at.filter((_, i) => i !== 1), [0, 0]);
});
test('the test room can start beside it, looking at it', () => {
  const { garden } = tryoutGarden({ place: 'moongarden' }), g = createGame({ garden, season: 'summer', start: 'moongarden' }), n = g.player.w.n; assert.ok(dist(n, G.n) > G.solid + 0.3 && dist(n, G.n) < G.room); assert.ok(v.dot(g.player.w.f, tangent(v.sub(G.n, n), n)) > 0.99);
});
test('everything it asks the engine for is handed to it', () => {
  const src = readFileSync(new URL('../src/render/playcanvas.js', import.meta.url), 'utf8'), at = src.indexOf('fine = {'), handed = src.slice(at, src.indexOf('}', at));
  for (const f of ['render/moon-garden.js', 'look/moonGarden.js']) for (const [, name] of readFileSync(new URL('../src/' + f, import.meta.url), 'utf8').matchAll(/\bpc\.(\w+)/g)) assert.match(handed, new RegExp('\\b' + name + '\\b'), name);
});
const evening = (season = 'summer') => createGame({ garden: tryoutGarden({ place: 'moongarden' }).garden, season, start: 'moongarden' });
const run = (g, s, input = {}, see = () => {}) => { for (let i = 0; i < s * 60; i++) { g.update(1 / 60, input); see(g); } };
test('you can sit on the bench with the little one beside you, and get up again', () => {
  for (const season of ['summer', 'winter']) {
    const g = evening(season); let last = null, jump = 0; const see = () => { const p = g.frame.player.pos; if (last) jump = Math.max(jump, v.len(v.sub(p, last))); last = p; };
    run(g, 1); g.tap('gardenbench'); run(g, 16, {}, see); assert.equal(g.player.mode, 'sitting'); assert.equal(g.player.clip, 'Sit'); assert.equal(g.frame.action.id, 'stand');
    const seat = v.len(v.sub(g.frame.player.pos, G.spot(SPOTS.sit.two[g.player.perch.side > 0 ? 1 : 0]).pos)); assert.ok(seat < 0.45, 'on the seat: ' + seat);
    assert.equal(g.debug.hatch.mode, 'garden'); assert.equal(g.frame.hatchling.moving, false); assert.ok(v.len(v.sub(g.frame.hatchling.pos, G.spot(SPOTS.sit.two[g.player.perch.side > 0 ? 0 : 1]).pos)) < 0.2, 'the little one is on the other half');
    assert.ok(v.dot(g.player.w.f, G.frame.r) < -0.95, 'facing the flowers'); assert.ok(!g.targets().some(t => t.id === 'gardenbench'));
    g.act('stand'); run(g, 4, {}, see); assert.equal(g.player.mode, 'free'); assert.equal(g.debug.hatch.mode, 'follow'); assert.ok(dist(g.player.w.n, G.n) > G.solid + 0.29, 'back on the grass'); assert.ok(jump < 0.08, 'no jumps: ' + jump);
    assert.equal(g.garden.flags.satTogether || false, false, 'only the dock is sitting with the Angler');
  }
});
test('the Sit button is there at either end of the bench, and only Stand up gets you off it, even halfway', () => {
  for (const side of [1, -1]) {
    const g = evening(), n = G.at(2.6 * Math.cos(0.6), side * 2.6 * Math.sin(0.6)); g.player.w.n = n; g.player.w.f = tangent(g.player.w.f, n); run(g, 0.2); assert.deepEqual(g.frame.action, { id: 'gardenbench', label: 'Sit' });
    g.tap('gardenbench'); run(g, 1.6); assert.equal(g.player.perch?.side, side); run(g, 3, { x: 0, y: 1 }); assert.equal(g.player.mode, 'sitting', 'the stick only turns the view (D-106)'); g.act('stand'); run(g, 3); assert.equal(g.player.mode, 'free'); assert.ok(dist(g.player.w.n, G.n) > G.solid + 0.29);
  }
});

import { flowers, latestBed, sow } from '../src/core/planting.js';
import { moonAt, signOf } from '../src/core/chart.js';
import { encode, decode, validate, migrate, VERSION } from '../src/core/save.js';

test('old gardens start empty, plants survive reload, corrupted plots are rejected', () => {
  const g = newGarden(), at = Date.UTC(2026, 11, 26);
  delete g.seeds;
  assert.deepEqual(migrate(VERSION, g).seeds, []);
  g.seeds.push(sow(7, at));
  assert.deepEqual(decode(encode(g, 1)).data.seeds, [{ plot: 7, at, sign: signOf(moonAt(at)) }]);
  for (const bad of [{plot: 12}, {at: -1}, {sign: 12}, {plot: 7}]) {
    assert.ok(validate({...g, seeds: [...g.seeds, {...g.seeds[0], ...bad}]}).length);
  }
});

test('elapsed hours, the planting Moon and either birth Moon decide the flower', () => {
  const at = Date.UTC(2026, 11, 26), lon = moonAt(at), seed = sow(2, at);
  const chart = offset => ({ lon: { moon: (lon + offset) % 360 } });
  const garden = { seeds: [seed], charts: { a: chart(15), b: chart(6) } };
  const bed = h => flowers(garden, 0, at + h * 3600000);
  for (const [h, stage] of [[0,1],[20,2],[44,3],[68,5],[5000,5]]) {
    assert.equal(bed(h).stages[2], stage);
    assert.equal(bed(h).dyes[2], dyeOf(seed.sign));
  }
  garden.charts.b = chart(8);
  assert.equal(bed(68).stages[2], 4);
  garden.charts.a = chart(1);
  assert.equal(bed(68).stages[2], 5);
  assert.deepEqual(Object.keys(seed).sort(), ['at','plot','sign']);
});

test('walk, kneel, plant once, stand and revisit earlier beds after twelve plants', () => {
  const {garden} = tryoutGarden({place:'moongarden'});
  let ready = false;
  const g = createGame({garden, start:'moongarden', canPlant:()=>ready, trialPlanting:'double', season:'summer'});
  g.act('plant'); assert.equal(g.player.auto, null);
  ready = true;
  assert.equal(g.update(.05,{}).action.id, 'plant');
  g.act('plant'); g.update(.05,{x:1}); assert.equal(g.player.auto,null);
  for (let count=1; count<=13; count++) {
    g.act('plant');
    const seen = new Set();
    for (let i=0;i<450;i++) {
      const f = g.update(.05,{});
      seen.add(f.player.clip);
      if (f.player.clip === 'Plant') g.act('plant');
      if (!g.player.auto && g.player.mode === 'free') break;
    }
    assert.ok(seen.has('KneelDown') && seen.has('Plant'));
    assert.equal(garden.seeds.length,count);
    assert.deepEqual(validate(garden),[]);
  }
  assert.equal(latestBed(garden.seeds),1);
  assert.equal(g.flowerBed().stages.filter(Boolean).length,1);
  g.tap('beds');
  assert.equal(g.flowerBed().stages.filter(Boolean).length,12);
  assert.equal(g.flowerBed().stages[garden.seeds[0].plot],5);
});
