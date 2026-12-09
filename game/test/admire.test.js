// Admire and the door in the pocket toolbar (D-033).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { natal } from '../src/core/chart.js';
import { createGame } from '../src/core/game.js';
import { newGarden } from '../src/core/save.js';
import { COTTAGE_DOOR, dist } from '../src/core/world.js';

// synthetic births only
const A = { name: 'Wren', date: '1992-03-21', time: '06:40', place: { lat: 38.72, lon: -9.13, tz: 'Europe/Lisbon' } };
const B = { name: 'Rowan', date: '1990-10-09', time: null, place: { lat: 43.65, lon: -79.38, tz: 'America/Toronto' } };
function setup() {
  const now = Date.UTC(2026, 11, 9, 23), garden = newGarden(now);
  garden.visits = 5; garden.charts = { a: natal(A), b: natal(B), choice: {} }; garden.birth = { a: A, b: B };
  garden.hatched = { at: new Date(now).toISOString(), name: 'Pip', family: 'axolotl', shownAs: 'axolotl', felt: true };
  const g = createGame({ garden, now, seed: 3 });
  g.debug.visit.scene = null; Object.assign(g.debug.hatch, { mode: 'follow', asleep: false });
  g.debug.hatch.w.n = [...g.debug.player.w.n];
  return { g, garden, h: g.debug.hatch };
}
const run = (g, s) => { const ev = []; for (let i = 0; i < s * 30; i++) { g.update(1 / 30, {}); ev.push(...g.events.splice(0)); } return ev; };

test('admiring it: it sits up, turns slowly round, looks back, and a line notices something the charts gave it', () => {
  const { g, garden, h } = setup();
  run(g, 1);
  const seen = [];
  for (let k = 0; k < 5; k++) {
    assert.equal(g.act('admire'), true);
    assert.equal(h.mode, 'admire');
    const ev = [...g.events.splice(0), ...run(g, 0.5)];
    seen.push(ev.find(e => e.type === 'caption').text);
    assert.ok(Math.abs(h.pose.pitch) + h.pose.tall + h.pose.ears > 0.3, 'it holds itself up for you');
    run(g, 4);
    assert.equal(h.mode, 'follow');
  }
  assert.equal(new Set(seen).size, 5, 'a different line each time');
  assert.ok(seen.every(t => t.includes('Pip')));
  assert.ok(seen.some(t => /frills/.test(t)) && !seen.some(t => /\bears\b/.test(t)), 'an axolotl has frills');
  assert.equal(garden.hatchling.admireCursor, 5);
});

test('it can’t be admired in the middle of something else', () => {
  const { g, h } = setup();
  h.mode = 'quirk'; h.q = { kind: 'circles', phase: 'do', t: 0, said: {} };
  assert.equal(g.act('admire'), false);
});

test('Go inside walks you home and ends the evening', () => {
  const { g } = setup();
  g.debug.teleport(g.debug.hatch.w.n);
  g.act('home');
  const ev = run(g, 30);
  assert.ok(dist(g.debug.player.w.n, COTTAGE_DOOR) < 1.7);
  assert.ok(ev.some(e => e.type === 'end'));
});
