// Asked into the Nest (D-101, D-156), played through with no renderer
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createGame } from '../src/core/game.js';
import { newGarden } from '../src/core/save.js';
import { HILL, NEST, dist, OBSTACLES } from '../src/core/world.js';
import { asksTonight, GAP, INSIDE } from '../src/core/nestVisit.js';
import { BIRDSONG } from '../src/core/content.js';

const NOW = Date.UTC(2026, 11, 8, 23), SPOT = [HILL.chair[0] + 0.4, HILL.chair[1] - 0.8];
const run = (g, s, each) => { const out = []; for (let i = 0; i < s * 30; i++) { g.update(1 / 30, {}); each?.(g.frame, i / 30); out.push(...g.events.splice(0)); } return out; };
const says = evs => evs.filter(e => e.type === 'say'), words = evs => evs.filter(e => e.type === 'caption').map(e => e.text);
const hatched = g => { g.hatched = { family: 'bunny', name: 'Pip', stage: 'hatchling', shownAs: 'bunny', felt: true, quirks: [], hatchedAt: new Date(NOW).toISOString() }; return g; };
function evening({ visits = 4, known = true, nest = '', little = true, spot = SPOT, last = 0 } = {}) {
  const garden = newGarden(NOW); garden.visits = visits; garden.angler.met = true; garden.birdsong.met = known; garden.birdsong.nestAsked = last; if (little) hatched(garden);
  const g = createGame({ garden, now: NOW, seed: 5, nest, start: 'hill', weather: 'dry' }); g.player.auto = null; g.debug.teleport(HILL.at(...spot)); return g;
}
// after dusk, the telescope looked through, and back in her chair
function later(g) { g.visit.hour = 19.6; g.birdsong.night.looked = g.birdsong.night.metBirdsong = true; run(g, 1); return g; }
const ask = g => { g.tap('birdsong'); return says(run(g, 4))[0]; };
const wantsYou = e => !!e?.choices.some(c => c.id === 'nest:in');

test('she asks some evenings, and never the first one you meet', () => {
  assert.ok(wantsYou(ask(later(evening()))));
  assert.ok(!wantsYou(ask(later(evening({ known: false })))));
  const garden = newGarden(NOW); garden.birdsong.met = true; const asked = [];
  for (garden.visits = 1; garden.visits < 11; garden.visits++) if (asksTonight(garden)) { asked.push(garden.visits); garden.birdsong.nestAsked = garden.visits; }
  assert.deepEqual(asked, [1, 1 + GAP, 1 + 2 * GAP, 1 + 3 * GAP]);
});
test('not before the telescope, and not when the little one is ready to grow', () => {
  assert.ok(!wantsYou(ask(evening())));
  const g = later(evening()); g.visit.sleepyAt = g.visit.time + 99; assert.ok(!wantsYou(ask(g)));
});
test('say no and nothing happens, and it still stands that evening', () => {
  const g = later(evening()); assert.ok(wantsYou(ask(g))); g.act('later'); run(g, 12);
  assert.equal(g.nestVisit.on, false); assert.equal(g.frame.nest.moment, 'out'); assert.equal(g.birdsong.home, '');
  const again = ask(g); assert.notEqual(again.text, BIRDSONG.nest.ask.both); assert.ok(wantsYou(again)); g.act('nest:in'); assert.ok(g.nestVisit.on);
});
for (const [name, opts] of [['from beside her chair', {}], ['from the other side', { spot: [2.0, 0.4] }], ['on your own', { little: false }]]) test('in, a while, and out again: ' + name, () => {
  const g = later(evening(opts)), seen = []; assert.ok(!g.frame.player.marmalade && !g.frame.hatchling.marmalade, 'clean going in'); assert.ok(wantsYou(ask(g))); g.act('nest:in');
  let was = null, away = 0;
  const evs = run(g, 75, f => {
    const k = [g.nestVisit.phase, f.nest.moment, f.birdsong.show, !f.player.hidden, !f.hatchling.hidden].join(); if (seen.at(-1) !== k) seen.push(k);
    if (f.player.hidden) { away++; assert.ok(f.nest.moment !== 'out'); } if (g.nestVisit.phase === 'inside') { assert.equal(f.nest.moment, 'asked'); assert.equal(f.birdsong.show, false); assert.equal(f.action.id, 'nest:out'); }
    if (was) assert.ok(dist(was, g.player.w.n) < 0.06, 'nobody jumps'); was = g.player.w.n;
  });
  const order = seen.map(s => s.split(',')[1]).filter((m, i, a) => m !== a[i - 1]);
  assert.deepEqual(order, ['out', 'open', 'asked', 'goodnight', 'asked'], seen.join(' | '));
  assert.ok(away / 30 > INSIDE); const said = words(evs); for (const o of BIRDSONG.nest.outside) assert.ok(said.includes(o.text), o.text);
  assert.ok(said.some(t => /marmalade on your sleeve/.test(t))); assert.equal(said.some(t => /Pip has it on its whole face/.test(t)), opts.little !== false);
  assert.equal(g.frame.player.marmalade, true); assert.equal(g.frame.hatchling.marmalade, opts.little !== false, 'only if it came in too');
  assert.equal(g.player.mode, 'free'); assert.equal(g.nestVisit.on, false); assert.equal(g.birdsong.home, 'asked', 'she stays in'); assert.equal(g.camera.override, null);
  if (opts.little !== false) assert.ok(['follow', 'quirk'].includes(g.debug.hatch.mode), g.debug.hatch.mode);
  for (const [n, r, , water, passable] of OBSTACLES) if (!water && !passable) assert.ok(dist(g.player.w.n, n) > r + 0.25, 'you aren’t left inside something');
  assert.ok(!g.birdsong.targets().some(t => t.id === 'birdsong')); assert.equal(g.birdsong.telescopeTap(), 'capped');
  const at = g.player.w.n; for (let i = 0; i < 30; i++) g.update(1 / 30, { x: 0, y: -1 }); assert.ok(dist(at, g.player.w.n) > 0.4, 'and you can walk off');
});
test('while it lasts nothing else can be tapped, and you can say goodnight early', () => {
  const g = later(evening()); ask(g); g.act('nest:in'); g.tap('door'); g.act('home'); assert.equal(g.player.auto, null); assert.equal(g.setView('planet'), 'wander');
  let t = 0; while (g.nestVisit.phase !== 'inside' && t++ < 60 * 30) { g.update(1 / 30, { x: 1, y: 1 }); g.events.length = 0; } assert.equal(g.nestVisit.phase, 'inside');
  run(g, 2); g.act('nest:out'); assert.equal(g.nestVisit.phase, 'out'); run(g, 7); assert.equal(g.nestVisit.phase, 'back'); g.update(1 / 30, { x: 0, y: 1 }); assert.equal(g.nestVisit.on, false, 'the stick is yours the moment you want it');
});
test('the Test room can have her ask straight away', () => { const g = evening({ nest: 'invite', known: false, visits: 1 }); run(g, 8); assert.equal(g.frame.nest.moment, 'out'); assert.ok(wantsYou(ask(g))); });
test('nothing she says gives away who else might be in', () => { assert.doesNotMatch(JSON.stringify(BIRDSONG.nest), /Mr\.|somebody|someone|shadow|husband| he | they /i); });
