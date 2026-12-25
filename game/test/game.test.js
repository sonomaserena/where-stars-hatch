// The evening at the dock, played through in plain code with no renderer.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createGame } from '../src/core/game.js';
import { newGarden } from '../src/core/save.js';
import { PLACES, dist } from '../src/core/world.js';

const run = (g, seconds, input = {}) => { const out = []; for (let i = 0; i < seconds * 30; i++) { g.update(1 / 30, typeof input === 'function' ? input() : input); out.push(...g.events.splice(0)); } return out; };
const types = evs => evs.map(e => e.type);

test('the first evening: dock, welcome, frog, bench, home', () => {
  const g = createGame({ garden: newGarden(Date.UTC(2026, 11, 5)), seed: 7 });
  run(g, 20, () => dist(g.player.w.n, PLACES.dock) > 2 ? { dir: g.testHeading() } : {});
  assert.ok(dist(g.player.w.n, PLACES.dock) < 3, 'walked over the rise to the dock');
  assert.equal(g.debug.angler.madeRoom, true, 'the Angler made room');

  g.tap('angler');
  const welcome = run(g, 6).filter(e => e.type === "say");
  assert.ok(welcome.length, 'the Angler spoke');
  assert.match(welcome[0].text, /sun on your knees/);

  g.debug.setHour(18.5);
  run(g, 1);
  g.tap('angler');
  const frogLine = run(g, 3).find(e => e.type === 'say');
  assert.match(frogLine.text, /Little fellow under the dock/);
  g.act('look');
  const found = run(g, 10);
  assert.ok(types(found).includes('discovery'), 'the frog went into the journal');
  assert.ok(g.garden.journal.pondFrog);

  g.tap('bench');
  run(g, 10);
  assert.equal(g.player.mode, 'sitting');
  assert.equal(g.garden.flags.satTogether, true);
  assert.equal(g.debug.hatch.mode, 'bench');
  assert.equal(g.frame.hatchling.moving, false, 'the little one sits on the bench, rather than walking on the spot');

  g.act('stand');
  run(g, 2);
  g.tap('door');
  const home = run(g, 45);
  assert.ok(types(home).includes('end'), 'the evening ended at the door');
});

test('the core never imports the renderer', () => {
  const dir = new URL('../src/core/', import.meta.url);
  for (const f of readdirSync(dir)) {
    const text = readFileSync(new URL(f, dir), 'utf8');
    assert.doesNotMatch(text, /from\s+['"]playcanvas['"]|import\(['"]playcanvas/, f + ' imports playcanvas');
    assert.doesNotMatch(text, /\b(window|document)\./, f + ' touches the browser');
  }
});
