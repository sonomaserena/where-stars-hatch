import { HAIR } from '../src/core/you.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { TEATIME, FITTINGS, ANGLER_TIMES, anglerTime, cleanChoices, settle, tryoutGarden } from '../src/core/tryout.js';
import { createGame } from '../src/core/game.js';
import { NATURAL, FEATURES, ACTIVE_FEATURES, COMPARE, FOLK, PLACES, nextValue, needsRestart, optionsFor } from '../src/core/live-tests.js';
import { testCamera } from '../src/app/test-camera.js';

const start = cleanChoices({ place: 'orchard', season: 'autumn', family: 'bunny', planting: 'fast' });
function trial(c, personal = false) {
  const { garden } = tryoutGarden(c);
  if (personal) delete garden.pretend;
  return createGame({ garden, season: c.season, start: c.place, trialPlanting: c.planting });
}

for (const FEATURE of FEATURES) test('the ' + FEATURE.title + ' checklist starts once and every step after launch can run live', () => {
  let c = FEATURE.start;
  for (const {patch, place} of FEATURE.steps) {
    const next = settle({ ...c, ...patch, ...(place ? { place } : {}) }).choices;
    assert.equal(needsRestart(c, next), false);
    for (const k in patch) assert.equal(next[k], patch[k]);
    if (place) assert.ok(PLACES[place]);
    c = next;
  }
});

test('accepted dressing keeps the permanent scenario and comparisons rather than an active checklist', () => {
  const f = FEATURES.find(f => f.id === 'getting-dressed');
  assert.equal(f.retired, true);
  assert.equal(f.start.dressing, 'new');
  assert.equal(f.start.age, 'egg');
  assert.ok(COMPARE.some(([label]) => label === 'Afro and hoodie'));
});

test('accepted stills, little films, dressing, garden faces, garden games, rug play, looking back, the Angler’s day and winter, all four Budlings, both Walking together checkpoints, the Pebble pilot, Copycat and Carrying them are absent from active checklist launch menus', () => {
  for (const id of ['stills', 'little-films', 'getting-dressed', 'faces', 'games', 'rug', 'introductions', 'angler-day', 'angler-winter', 'bear-budling', 'axolotl-budling', 'fox-budling', 'bunny-budling', 'bunny-budling-first', 'walking-together', 'nearby', 'pebble', 'copycat', 'carrying']) {
    assert.equal(FEATURES.find(f => f.id === id)?.retired, true);
    assert.ok(!ACTIVE_FEATURES.some(f => f.id === id));
  }
  assert.deepEqual(ACTIVE_FEATURES, FEATURES.filter(f => !f.retired));
  const carrying = FEATURES.find(f => f.id === 'carrying');
  assert.equal(carrying.tab, 'Animals'); assert.equal(carrying.steps.length, 3); assert.equal(carrying.start.carry, 'lift');
  assert.ok(optionsFor(carrying.start, 'carry').some(([key]) => key === 'home'));
  const pebble = FEATURES.find(f => f.id === 'pebble');
  assert.equal(pebble.tab, 'Animals'); assert.equal(pebble.steps.length, 3); assert.equal(pebble.start.pebble, 'garden');
  assert.ok(optionsFor(pebble.start, 'pebble').some(([key]) => key === 'close'));
  const copycat = FEATURES.find(f => f.id === 'copycat');   // accepted, with its scenario retained
  assert.equal(copycat.tab, 'Animals'); assert.equal(copycat.steps.length, 4); assert.equal(copycat.start.closeGame, 'copy');
  assert.ok(optionsFor(copycat.start, 'closeGame').some(([key]) => key === 'copy'));
  const nearby = FEATURES.find(f => f.id === 'nearby');
  assert.equal(nearby.tab, 'Animals'); assert.equal(nearby.steps.length, 6); assert.equal(nearby.start.pause, 'investigate');
  const walk = FEATURES.find(f => f.id === 'walking-together');
  assert.equal(walk.tab, 'Animals'); assert.equal(walk.steps.length, 4);
  const bunny = FEATURES.find(f => f.id === 'bunny-budling');
  assert.equal(bunny.start.family + bunny.start.age + bunny.tab, 'bunnybudlingAnimals'); assert.equal(bunny.steps.length, 3);
  const bunnyFirst = FEATURES.find(f => f.id === 'bunny-budling-first');
  assert.equal(bunnyFirst.start.family + bunnyFirst.start.age + bunnyFirst.tab, 'bunnybudlingAnimals'); assert.equal(bunnyFirst.steps.length, 6);
  const fox = FEATURES.find(f => f.id === 'fox-budling');   // accepted, with its scenario retained
  assert.equal(fox.start.family + fox.start.age + fox.tab, 'foxbudlingAnimals'); assert.equal(fox.steps.length, 6);
  const newt = FEATURES.find(f => f.id === 'axolotl-budling');   // accepted, with its scenario retained
  assert.equal(newt.start.family + newt.start.age + newt.tab, 'axolotlbudlingAnimals'); assert.equal(newt.steps.length, 6);
  const bear = FEATURES.find(f => f.id === 'bear-budling');
  assert.equal(bear.start.family, 'bear');
  assert.equal(bear.start.age, 'budling');
  assert.equal(bear.tab, 'Animals');
  assert.equal(bear.steps.length, 6);
  assert.equal(FEATURES.find(f => f.id === 'introductions').start.introductions, 'first');
  assert.deepEqual(cleanChoices({ introductions: 'known' }).introductions, 'known');
  assert.equal(FEATURES.find(f => f.id === 'angler-day').folk, 'angler');
  assert.deepEqual(ANGLER_TIMES.map(([time]) => time), ['afternoon', 'dusk', 'night', 'morning', 'winter']);
  assert.deepEqual(anglerTime('winter'), { angler:'', clock:'hold', light:'dusk', season:'winter', place:'dock', evening:'first' });
});

test('cycling wraps, respects each family and leaves other controls alone', () => {
  const c = { ...start, hands: 'repeat' }, seen = new Set();
  for (let i = 0; i < 8; i++) { seen.add(c.skin); c.skin = nextValue(c, 'skin', 1); }
  assert.equal(seen.size, 8); assert.equal(c.skin, 'very-light'); assert.equal(c.hands, 'repeat');
  assert.equal(nextValue(c, 'skin', -1), 'deep');
  assert.equal(optionsFor(c, 'move').length, 1);
  assert.ok(optionsFor({ ...c, family: 'fox' }, 'move').some(([k]) => k === 'swish'));
  for (const patch of [{ age: 'budling' }, { family: 'fox' }, { weather: 'wet' }, { light: 'night' }, { hands: 'repeat' }])
    assert.equal(needsRestart(c, { ...c, ...patch }), false);
  for (const patch of [{ age: 'egg' }, { season: 'winter' }, { planting: '' }, { place: 'bed' }, { evening: 'snag' }])
    assert.equal(needsRestart(c, { ...c, ...patch }), true);
  for (const from of HAIR) for (const to of HAIR)
    assert.equal(needsRestart({ ...c, hair: from.key }, { ...c, hair: to.key }), false, from.key + ' to ' + to.key);
  for (const outfit of ['default', 'star-sweater', 'blue-jumpsuit', 'green-overalls', 'star-hoodie', 'golden-pinafore', 'embroidered-cardigan']) for (const pose of ['', 'Jog', 'KneelDown']) assert.equal(needsRestart(c, { ...c, outfit, pose }), false);
  assert.equal(needsRestart(c, { ...c, haircolour: 'dark-brown' }), false);
  assert.equal(nextValue({ ...c, haircolour: 'rose' }, 'haircolour', 1), 'crimson');
  assert.equal(nextValue({ ...c, haircolour: 'crimson' }, 'haircolour', 1), 'honey');
});

test('travel and resident choices keep the same visit, orchard and companion, and only exist in pretend gardens', () => {
  const own = trial(start, true);
  assert.equal(own.jump, undefined); assert.equal(own.rehearse, undefined);
  const g = trial(start), { visit, orchard, garden } = g;
  const frame = () => g.update(1/30, { x: 0, y: 0 });
  frame();
  for (const place of Object.keys(PLACES).filter(k => k !== 'cottage')) {
    assert.ok(g.jump(place), place);
    const f = frame(), expected = trial({ ...start, place }).update(1/30, { x: 0, y: 0 });
    assert.deepEqual(f.player.pos, expected.player.pos);
    assert.ok(f.camera.pos.every(Number.isFinite));
  }
  for (const [key,[,place]] of Object.entries(FOLK)) {
    assert.ok(g.jump(place));
    for (const [value] of optionsFor(start,key)) {
      g.rehearse({ [key]: value }, [key]);
      frame();
    }
  }
  g.rehearse({ weather: 'wet' }, ['weather']);
  assert.equal(frame().weather.fall, 1);
  g.rehearse({ weather: 'dry' }, ['weather']);
  assert.equal(frame().weather.fall, 0);
  assert.equal(g.garden, garden); assert.equal(g.orchard, orchard); assert.equal(g.visit, visit);
  assert.ok(visit.time > 0);
  g.player.mode = 'sitting'; assert.equal(g.jump('hill'), false);
});

test('the inspection camera can lock a moving subject and release the unmodified garden camera', () => {
  const camera = testCamera(), f = trial(start).update(1/60, { x: 0, y: 0 });
  const base = f.camera, take = () => camera.frame(base, f, { player: {} }, 'juniper', 0.51);
  camera.set('Body'); const shot = take();
  assert.ok(shot.pos.every(Number.isFinite));
  camera.set('Lock'); f.player.pos[0] += 1;
  assert.deepEqual(take(), shot);
  camera.set('Play'); assert.equal(take(), base);
});

test('Garden faces uses natural reactions in one pretend garden, including both live bench swaps', () => {
  const feature = FEATURES.find(f => f.id === 'faces');
  let c = feature.start;
  const g = trial(c), h = g.debug.hatch;
  const play = seconds => {
    const faces = new Set();
    for (let i = 0; i < seconds * 30; i++) {
      g.update(1 / 30, {});
      faces.add(g.frame.hatchling.feeling);
    }
    return [...faces].filter(Boolean);
  };
  assert.equal(g.garden.hatched.family, 'bear');
  assert.ok(h.asleep);
  g.tap('hatchling');
  play(9);
  for (const expected of ['bashful', 'bashful', 'proud']) {
    g.tap('hatchling');
    assert.ok(g.act('admire'));
    assert.deepEqual(play(4), [expected]);
  }
  for (const { patch, place } of feature.steps.slice(1)) {
    assert.ok(g.jump(place));
    c = settle({ ...c, ...patch, place }).choices;
    assert.equal(c.mood, '');
    assert.equal(c.move, '');
    const { hatched, charts, bond } = tryoutGarden(c).garden;
    Object.assign(g.garden, { hatched, charts, bond });
    assert.equal(hatched.family, patch.family);
    g.tap('gardenbench');
    assert.deepEqual(play(25), ['content', 'affectionate']);
    assert.equal(g.frame.hatchling.feeling, null);
    g.act('stand');
    play(5);
  }
});

test('Our door checklist is retired after approval while its pretend-pair scenarios stay in the room', () => {
  const f = FEATURES.find(f => f.id === 'our-door'); assert.equal(f.retired, true); assert.ok(!ACTIVE_FEATURES.some(f => f.id === 'our-door')); assert.ok(f.door); assert.equal(f.tab, 'Places'); assert.equal(f.start.place, 'doorstep'); assert.equal(f.start.light, 'afternoon');
  assert.deepEqual(f.steps.map(s => s.patch.door), ['look', 'look', 'look', 'open', 'dark']); assert.ok(f.steps.every(s => s.play));
  assert.deepEqual(optionsFor(f.start, 'door').map(([k]) => k), ['', 'look', 'open', 'dark']);
  assert.ok(tryoutGarden(f.start).garden.pretend); assert.deepEqual(tryoutGarden({ ...f.start, door: 'open' }).garden, tryoutGarden({ ...f.start, door: '' }).garden);
});

test('the door camera stays in front of the door, whatever it’s asked, and lets go', () => {
  const camera = testCamera(), f = trial(start).update(1/60, { x: 0, y: 0 }), take = aspect => camera.frame(f.camera, f, { player: {} }, 'juniper', aspect);
  assert.ok(!camera.door); camera.set('Door'); assert.ok(camera.door); const tall = take(390 / 664); f.player.pos[0] += 3; assert.deepEqual(take(390 / 664), tall);
  for (const shot of [tall, take(664 / 390)]) assert.ok([...shot.pos, ...shot.target].every(Number.isFinite));
  camera.set('Play'); assert.ok(!camera.door); assert.equal(take(0.6), f.camera);
});

test('Tea at home checklist is retired after approval, and its scenarios still start inside the cottage and follow the real cup', () => {
  const f = FEATURES.find(f => f.id === 'tea'); assert.equal(f.retired, true); assert.ok(!ACTIVE_FEATURES.some(f => f.id === 'tea')); assert.ok(f.tea); assert.equal(f.start.place, 'cottage'); assert.deepEqual(f.steps.map(s => s.patch.tea), ['make', 'easy', 'leave', 'quiet', 'look']); assert.ok(f.steps.every(s => s.play));
  assert.deepEqual(tryoutGarden(f.start).garden, tryoutGarden({ ...f.start, tea: '' }).garden); assert.equal(NATURAL.tea, '');
  for (const tea of ['make', 'easy', 'leave', 'quiet']) assert.ok(!needsRestart(f.start, { ...f.start, tea }), tea);
  const at = (tea, s) => TEATIME({ here: true, nook: 'kitchen', ...s }, { tea });
  assert.equal(at('make', { nook: null }), 'Double tap the little table on the left.'); assert.equal(at('make', {}), 'Tap Make tea.'); assert.match(at('make', { step: 'pour', poured: 0 }), /^Hold the ring/); assert.match(at('easy', { step: 'pour', poured: 0 }), /Pour it for me/);
  assert.match(at('make', { step: 'ready' }), /Step back/); assert.match(at('quiet', { step: 'ready' }), /hangs still/); assert.match(at('leave', { nook: null, left: true, floor: 'ground' }), /up to yours/); assert.match(at('leave', { nook: null, left: true, floor: 'loft' }), /everything/); assert.match(at('make', { here: false }), /back inside/);
  assert.equal(FITTINGS.length, 4); FITTINGS.forEach((t, thing) => assert.equal(at('look', { nook: 'fitting', thing }), t.says));
});
