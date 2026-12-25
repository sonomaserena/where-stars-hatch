// Rain and snow (D-128): which days are wet, when it clears, and where Mrs. Birdsong is meanwhile
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { wetDay } from '../src/core/weather.js';
import { createGame } from '../src/core/game.js';
import { newGarden } from '../src/core/save.js';
import { EVENING } from '../src/core/sky.js';

const now = Date.UTC(2026, 11, 9, 23), open = (visits, weather, season = 'summer') => { const garden = newGarden(now); garden.visits = visits; return createGame({ garden, now, seed: 3, weather, season }); };
const run = (g, s) => { const said = []; for (let i = 0; i < s * 30; i++) { g.update(1 / 30, {}); said.push(...g.events.splice(0).filter(e => e.type === 'caption').map(e => e.text)); } return said; };

test('about one day in four is wet, never for more than a week or so together', () => {
  let wet = 0, together = 0, most = 0, dry = 0, longest = 0; for (let i = 0; i < 1461; i++) { const w = wetDay(new Date(2026, 0, 1 + i)); wet += w; together = w ? together + 1 : 0; dry = w ? 0 : dry + 1; most = Math.max(most, together); longest = Math.max(longest, dry); }
  assert.ok(wet / 1461 > 0.2 && wet / 1461 < 0.3, 'wet days: ' + wet / 1461); assert.ok(most <= 7 && longest <= 30, most + ' wet together, ' + longest + ' dry');
});
test('it falls until dusk while she reads indoors, then clears and she comes out', () => {
  for (const season of ['summer', 'winter']) {
    const g = open(9, 'wet', season), said = run(g, 20); assert.equal(g.frame.nest.moment, 'reading'); assert.equal(g.frame.weather.fall, 1); assert.ok(said.some(t => (season === 'winter' ? /snowing/ : /raining/).test(t)));
    g.debug.setHour(EVENING.frog + 0.01); const after = run(g, 12); assert.equal(g.frame.nest.moment, 'out'); assert.equal(g.frame.weather.fall, 0); assert.equal(g.frame.weather.damp, 0); assert.equal(after.filter(t => /has stopped/.test(t)).length, 1);
  }
});
test('a dry day has none, and a new garden’s first visits are always dry', () => {
  const g = open(9, 'dry'); run(g, 3); assert.equal(g.frame.weather.fall, 0); assert.equal(g.frame.nest.moment, 'out');
  let day = now; while (!wetDay(new Date(day))) day += 864e5; for (const [visits, falls] of [[1, 0], [9, 1]]) { const garden = newGarden(day); garden.visits = visits; const g = createGame({ garden, now: day, seed: 3, weather: '' }); run(g, 2); assert.equal(g.frame.weather.fall, falls, visits + ' visits'); }
});
