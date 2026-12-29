import test from 'node:test';
import assert from 'node:assert/strict';
import { speedChoices, speedStop, sampling, launchLine, lapChange } from '../src/core/speed.js';
import { createTiming } from '../src/core/timing.js';

test('garden repeat starts clean and follows the same six seconds', () => {
  const lap = () => {
    const { game, garden } = speedStop('garden');
    assert.equal(game.visit.hour, 18);
    assert.equal(garden.pretend, true);
    assert.equal(game.opening, null);
    for (let i = 0; i < 180; i++) game.update(1 / 30, { dir: game.testHeading() });
    return game.frame.player.pos;
  };
  assert.equal(speedChoices.season, 'winter');
  assert.equal(speedChoices.clock, 'hold');
  assert.deepEqual(lap(), lap());
});

test('long test can go inside the Nest and reset both marmalade marks', () => {
  const { game } = speedStop('hill');
  game.update(0.05, {});
  game.act('nest:in');
  for (let i = 0; i < 600 && game.nestVisit.phase !== 'inside'; i++) game.update(0.05, {});
  assert.equal(game.nestVisit.phase, 'inside');
  assert.deepEqual(game.nestVisit.marmalade, { you: true, little: true });
  for (const place of ['garden', 'moongarden', 'orchard']) {
    const fresh = speedStop(place).game;
    fresh.update(0.05, {});
    assert.equal(fresh.frame.player.marmalade, false);
    assert.equal(fresh.frame.hatchling.marmalade, false);
  }
});

test('slow windows extend to eight frames or the deadline and peeking preserves the walk', () => {
  const timing = createTiming();
  timing.open();
  for (let i = 0; i < 4; i++) timing.push(0.16);
  assert.equal(timing.peek().frames, 4);
  assert.ok(sampling(640, timing.frames));
  assert.ok(!sampling(2400, 1));
  assert.ok(sampling(500, 30));
  for (let i = 0; i < 4; i++) timing.push(0.16);
  assert.ok(!sampling(1280, timing.frames));
  assert.equal(timing.take().frames, 8);
});

test('only compare garden laps at a matching, steady size', () => {
  const a = { width: 750, height: 1094, changes: 0 }, b = { ...a, changes: 3 };
  const compare = (...sizes) => lapChange({ fps: 12.5 }, { fps: 20.5 }, ...sizes);
  assert.match(compare(a, b, b), /8.0 fps/);
  assert.doesNotMatch(compare(a, b, { ...b, changes: 5 }), /fps/);
  assert.doesNotMatch(compare({ ...a, changed: true }, b, b), /fps/);
  const small = { ...b, width: 525, height: 765 };
  assert.doesNotMatch(compare(a, small, small), /fps/);
});

test('startup report includes only known timing milestones', () => {
  assert.equal(launchLine({ playerReady: 950, birth: 123, worldReady: 250 }, 1000),
    'Milliseconds from reload: worldReady 250, playerReady 950, walk 1000');
});
