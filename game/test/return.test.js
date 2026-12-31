// Coming back: what the hatchling was doing, the Angler's snag, and conversations remembered across evenings.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame } from '../src/core/game.js';
import { newGarden } from '../src/core/save.js';
import { DOCK } from '../src/core/world.js';

const run = (g, seconds, input = {}) => { const out = []; for (let i = 0; i < seconds * 30; i++) { g.update(1 / 30, typeof input === 'function' ? input() : input); out.push(...g.events.splice(0)); } return out; };
const texts = evs => evs.filter(e => e.type === 'say' || e.type === 'caption').map(e => e.text);
const toBench = g => { g.player.auto = null; g.debug.teleport(DOCK.at(DOCK.seats.player[0] + 0.1, DOCK.seats.player[1] - 0.6)); };
const firstEvening = () => { const garden = newGarden(Date.UTC(2026, 11, 5)); createGame({ garden }); garden.angler.met = true; return garden; };

test('the second evening: asleep on the doormat, a snag, then a question', () => {
  const garden = firstEvening();
  const g = createGame({ garden, seed: 3, season: 'summer', hour: 18.5 });
  g.visit.heardFrog = true; // isolate the snag conversation after the dusk clue
  const start = g.events.splice(0);
  assert.equal(g.visit.scene, 'doorstep');
  assert.ok(!start.some(e => e.type === 'diary'), 'the diary line waits for it to wake');
  assert.ok(start.some(e => e.type === 'caption' && /asleep on the doormat/.test(e.text)));
  assert.equal(g.debug.hatch.mode, 'waiting');
  g.tap('hatchling');
  const woke = run(g, 3);
  assert.notEqual(g.debug.hatch.mode, 'waiting', 'it woke when the player came to it');
  assert.ok(woke.some(e => e.type === 'diary'));

  toBench(g);
  let evs = run(g, 4);
  assert.equal(g.debug.angler.activity, 'snag');
  g.tap('angler');
  evs = run(g, 2);
  const welcome = evs.find(e => e.type === 'say');
  assert.match(welcome.text, /There you are/);
  assert.equal(welcome.choices.length, 0, 'no questions during a snag');
  g.tap('angler');
  assert.match(run(g, 1).find(e => e.type === 'say').text, /sleeve free/);
  evs = run(g, 12);
  assert.equal(g.debug.angler.activity, 'pause');
  assert.ok(texts(evs).some(t => /keeps time against a knee/.test(t)));

  g.tap('angler');
  const line = run(g, 1).find(e => e.type === 'say');
  const asks = line.choices.map(c => c.id);
  assert.deepEqual(asks, ['ask:tune', 'ask:hat', 'later']);
  g.act('later');
  g.tap('angler');
  assert.deepEqual(run(g, 1).find(e => e.type === 'say').choices.map(c => c.id), asks, 'tapping again offers the same');
  g.act('ask:tune');
  assert.match(run(g, 3).find(e => e.type === 'say').text, /look at my shoes/);
  assert.equal(garden.angler.heard.tune, 2);
  g.tap('angler');
  assert.equal(run(g, 1).find(e => e.type === 'say').choices.length, 0, 'one personal opening a visit');
});

test('the third evening: the bench is saved for you, and the tune has an ending', () => {
  const garden = firstEvening();
  garden.visits = 2; garden.hatchling.returnCursor = 1; garden.angler.met = true; garden.angler.heard = { tune: 2 };
  const g = createGame({ garden, seed: 3 });
  g.events.splice(0);
  assert.equal(g.visit.scene, 'bench');
  assert.equal(g.debug.angler.madeRoom, true);
  assert.equal(g.debug.angler.activity, 'pause');
  toBench(g);
  run(g, 5);
  assert.equal(g.debug.hatch.mode, 'bench');
  g.tap('angler');
  const choices = run(g, 1).find(e => e.type === 'say').choices.map(c => c.id);
  assert.deepEqual(choices, ['ask:tuneEnd', 'ask:hat', 'later']);
  g.act('ask:tuneEnd');
  const evs = run(g, 4);
  assert.ok(texts(evs).some(t => /taps twice, rests/.test(t)));
  assert.equal(garden.angler.heard.tuneEnd, 3);
});

test('an older save without conversation memory still loads into a later evening', () => {
  const garden = firstEvening();
  delete garden.angler.heard; delete garden.hatchling.returnCursor;
  const g = createGame({ garden: { ...garden, angler: { ...newGarden().angler, ...garden.angler } }, seed: 1 });
  assert.equal(g.visit.scene, 'doorstep');
});
