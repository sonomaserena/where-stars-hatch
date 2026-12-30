// The orchard (D-023): its layout in every season, and shaking, windfalls, the basket and giving.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame } from '../src/core/game.js';
import { newGarden } from '../src/core/save.js';
import { buildDecor, ORCHARD, TREES, RADIUS, pathDistance, dist, PLACES } from '../src/core/world.js';
import { ORCHARD_TEXT } from '../src/core/content.js';
import { v } from '../src/core/math.js';

const run = (g, seconds) => { const out = []; for (let i = 0; i < seconds * 30; i++) { g.update(1 / 30, {}); out.push(...g.events.splice(0)); } return out; };
const caps = evs => evs.filter(e => e.type === 'caption').map(e => e.text);
const DEC8 = Date.UTC(2026, 11, 8, 23);
const evening = season => { const garden = newGarden(DEC8); garden.visits = 1; return createGame({ garden, now: DEC8, seed: 3, season }); };
// the player arrives with the hatchling following, as after a walk round the loop
const at = (g, x, z) => { g.player.auto = null; g.debug.teleport(ORCHARD.at(x, z)); const h = g.debug.hatch; h.mode = 'follow'; h.asleep = false; h.w.n = ORCHARD.at(x - 0.5, z - 0.6); };

test('two rows either side of the path home, the basket and bench off it, in every season', () => {
  for (const season of ['spring', 'summer', 'autumn', 'winter']) {
    const d = buildDecor({ season });
    assert.ok(d.lit.indices.length > 0);
    assert.equal(ORCHARD.treeInfo.length, 4);
    assert.ok(pathDistance(ORCHARD.at(0, 1.6)) < 0.15, 'the path runs down the middle');
    for (const t of ORCHARD.treeInfo) assert.ok(pathDistance(t.n) > 1.4, 'trees clear of the path');
    const sides = ORCHARD.trees.map(([x]) => Math.sign(x));
    assert.equal(sides.filter(s => s < 0).length, 2);
    for (const k of ['basket', 'bench']) assert.ok(pathDistance(ORCHARD.at(...ORCHARD[k])) > 0.7, k + ' beside the path');
    assert.ok(dist(PLACES.cottage, ORCHARD.at(0, 3)) < dist(PLACES.cottage, ORCHARD.at(0, 0)), 'the rows point home');
    assert.ok(TREES.length >= 36);
  }
});

test('winter: a shake brings down frost and no apples; the basket still has one, and it goes to the hatchling', () => {
  const g = evening('winter');
  at(g, 0, 1.0); run(g, 0.5);
  const evs0 = run(g, 0.1);
  g.tap('orchard:tree:0');
  let evs = run(g, 4);
  assert.ok(caps(evs).some(t => ORCHARD_TEXT.shake.winter.includes(t)), caps(evs).join(' | '));
  assert.ok(g.frame.orchard.falls.length === 0 || g.frame.orchard.falls.every(f => f.kind === 'frost'));
  assert.equal(g.orchard.st.apples.length, 0);
  // the hint came when you arrived
  assert.ok(g.garden.hints.includes('orchard'));
  g.tap('orchard:basket');
  evs = run(g, 4);
  assert.ok(caps(evs).includes(ORCHARD_TEXT.basket.winter));
  assert.equal(g.frame.player.holding, 'apple');
  // bring the hatchling close and hand it over
  g.debug.hatch.w.n = ORCHARD.at(0.4, 1.3); run(g, 0.2);
  assert.equal(g.frame.action.id, 'orchard:give');
  g.act('orchard:give');
  evs = run(g, 6);
  assert.ok(caps(evs).includes(ORCHARD_TEXT.give.first));
  assert.ok(caps(evs).includes(ORCHARD_TEXT.give.done), 'three bites, then done');
  assert.equal(evs.filter(e => e.type === 'sound' && e.name === 'nibble').length, 3);
  assert.equal(g.frame.player.holding, null);
  assert.deepEqual({ apples: g.garden.orchard.apples, shared: g.garden.orchard.shared }, { apples: 1, shared: 1 });
  assert.equal(g.debug.hatch.mode, 'follow');
});

test('autumn: an apple drops, bounces and rolls; the hatchling sniffs it; you can pick it up', () => {
  const g = evening('autumn');
  at(g, 0, 0.6); run(g, 0.3);
  g.tap('orchard:tree:1');
  let evs = run(g, 1.0);
  assert.equal(g.orchard.st.apples.length, 1);
  evs.push(...run(g, 3));
  const a = g.orchard.st.apples[0];
  assert.equal(a.state, 'resting');
  assert.ok(evs.some(e => e.type === 'sound' && e.name === 'thump'));
  assert.ok(caps(evs).includes(ORCHARD_TEXT.sniff), 'the hatchling went to sniff it');
  assert.ok(g.frame.orchard.apples.length === 1);
  g.tap('orchard:apple:0');
  run(g, 3);
  assert.equal(g.frame.player.holding, 'apple');
  assert.equal(g.orchard.st.apples.length, 0);
  // three windfalls an evening, then the tree keeps the rest
  g.player.auto = null; g.debug.teleport(g.orchard.shakeSpot(1));
  for (let k = 0; k < 2; k++) { g.act('orchard:tree:1'); run(g, 1.5); }
  assert.equal(g.orchard.st.drops, 3);
  g.act('orchard:tree:1'); evs = run(g, 0.5);
  assert.ok(caps(evs).includes(ORCHARD_TEXT.autumnKept));
});

test('the orchard is remembered with the garden, and an old save gains it', async () => {
  const { migrate } = await import('../src/core/save.js');
  const old = newGarden(DEC8); delete old.orchard;
  const d = migrate(1, old);
  assert.deepEqual(d.orchard, { shakes: 0, apples: 0, shared: 0, lines: {} });
});

test('a shaken tree stays in sight: the camera steps back up the row, the tree stays solid and sways, then all goes back', () => {
  for (const i of [0, 3]) {
    const g = evening('winter');
    at(g, 0, 1.0); run(g, 0.5);
    const tree = TREES.findIndex(t => t.n === ORCHARD.treeInfo[i].n);
    g.tap('orchard:tree:' + i);
    const evs = [];
    for (let k = 0; k < 300 && !g.orchard.st.shakes; k++) evs.push(...run(g, 1 / 30));
    assert.ok(caps(evs).some(t => ORCHARD_TEXT.shake.winter.includes(t)), 'walked over and shook it');
    // standing at the trunk would fade it (D-017); while it is being shaken it stays
    assert.equal(g.debug.cam.override, 'shake');
    let swayed = false;
    for (let k = 0; k < 45; k++) { run(g, 1 / 30); swayed ||= !!g.frame.orchard.sway && Math.abs(g.frame.orchard.sway.quat[3]) < 0.99999; }
    assert.ok(swayed, 'the tree rocks');
    assert.equal(g.frame.trees[tree] ?? 1, 1, 'the shaken tree is solid');
    const cam = g.frame.camera.pos, player = v.mul(g.debug.player.w.n, RADIUS);
    assert.ok(Math.hypot(...v.sub(cam, player)) > 4, 'far enough back to see the whole tree');
    // a little later the camera goes back to following, and the tree is let go
    run(g, 4);
    assert.equal(g.debug.cam.override, null);
    assert.equal(g.frame.orchard.sway, null);
  }
});

for (const family of ['bunny', 'axolotl']) test(family + ' sniffs a windfall, eats and settles', () => {
  const garden = newGarden(DEC8);
  garden.hatched = { name: 'Pip', family, at: new Date(DEC8).toISOString() };
  const g = createGame({ garden, now: DEC8, seed: 3, season: 'autumn' });
  const watch = seconds => {
    const seen = new Set();
    for (let i = 0; i < seconds * 30; i++) {
      g.update(1 / 30, {});
      seen.add(g.frame.hatchling.feeling);
    }
    return [...seen].filter(Boolean);
  };
  at(g, 0, 0.6); run(g, 0.3);
  g.tap('orchard:tree:1');
  assert.deepEqual(watch(4), ['curious']);
  g.tap('orchard:apple:0'); run(g, 3);
  g.act('orchard:give');
  assert.deepEqual(watch(13), ['happy', 'content']);
  assert.equal(g.frame.hatchling.feeling, null);
});
