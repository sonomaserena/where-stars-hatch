// The Gardener's round of the Moon Garden (CH-17): they stay off the bench side, never jump, and the tools are where the clips expect them
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createGardener, toolAt, STANDS, SECONDS, HELD, TOOLS } from '../src/core/gardener.js';
import { v } from '../src/core/math.js';
import { MOON_GARDEN } from '../src/core/world.js';
import { FACES } from '../src/core/acting.js';
import { CHOICES } from '../src/core/tryout.js';
import { createGame } from '../src/core/game.js';
import { newGarden } from '../src/core/save.js';

const FILE = new URL('../../assets/residents/gardener-props.json', import.meta.url), paths = existsSync(FILE) ? JSON.parse(readFileSync(FILE)) : null, DT = 1 / 30;
const day = (opts, seconds, you) => { const g = createGardener(opts), seen = new Set(); let was = g.at(), jump = 0, swing = 0; for (let t = 0; t < seconds; t += DT) { g.update(DT, you?.(t, g) || {}); const now = g.at(); jump = Math.max(jump, v.len(v.sub(now.pos, was.pos))); swing = Math.max(swing, Math.acos(Math.min(1, v.dot(now.f, was.f)))); was = now; seen.add(g.S.clip); assert.ok(g.S.angle > 119 && g.S.angle < 211, 'kept off the bench side'); assert.ok(g.S.at >= 0 && g.S.at <= SECONDS[g.S.clip] + 1e-6, g.S.clip + ' ' + g.S.at); assert.ok(g.S.face in FACES, g.S.face); } return { g, seen, jump, swing }; };

test('left alone they go all the way round, and never jump or snap about', () => {
  const { seen, jump, swing } = day({}, 260); for (const c of ['Dig', 'Kneel', 'KneelDown', 'Water', 'Tray', 'SitDown', 'Rest', 'Consider', 'Angle', 'Cuff', 'Open', 'Walk']) assert.ok(seen.has(c), c);
  assert.ok(jump < 0.03, 'a step of ' + jump); assert.ok(swing < 0.12, 'a turn of ' + swing);
});
test('nobody waters a garden in winter', () => assert.ok(!day({ season: 'winter' }, 260).seen.has('Water')));
test('come near and they look up, wave the once, and get on again', () => {
  const by = [-2.9, -2.1], low = day({}, 9, () => ({ you: by })); assert.equal(low.g.S.clip, 'Kneel'); assert.ok(Math.abs(low.g.S.yaw) > 15);
  const { g, seen } = day({}, 200, t => ({ you: by })); assert.ok(seen.has('Greet')); assert.ok(seen.has('Water') || seen.has('Tray') || seen.has('Rest'), 'they got on'); assert.ok(g.S.greeted);
});
test('while they’re talking they stay where they are and look at you', () => { const by = [-3.5, 0.5], { g } = day({}, 40, () => ({ you: by, told: true })); assert.equal(g.S.clip, 'Kneel'); assert.ok(g.low()); });
test('the test room has every one of them', () => { for (const k in HELD) { assert.ok(CHOICES.gardener[1].some(([c]) => c === k), k); day({ held: k }, 30); } assert.equal(CHOICES.gardener[1].length, Object.keys(HELD).length + 1); for (const [f] of CHOICES.gardenerface[1]) assert.ok(!f || f in FACES, f); });
test('the tools are where their clips were made for', { skip: !paths }, () => {
  for (const [name, [clip, place]] of Object.entries(TOOLS)) {
    assert.equal(paths.angle[place], STANDS[place].angle); assert.ok(Math.abs(paths.room[place] - STANDS[place].out) < 0.011, place); assert.ok(Math.abs((paths[clip].at.length / 3 - 1) / paths[clip].fps - SECONDS[clip]) < 0.05);
    const home = toolAt(paths, name, { clip: 'Idle', at: 0 }), start = toolAt(paths, name, { clip, at: 0 }), end = toolAt(paths, name, { clip, at: SECONDS[clip] }); assert.ok(v.len(v.sub(home.pos, start.pos)) < 1e-6); assert.ok(v.len(v.sub(home.pos, end.pos)) < 0.03, name + ' goes back where it was: ' + v.len(v.sub(home.pos, end.pos)));
    assert.ok(v.len(v.sub(home.pos, v.mul(MOON_GARDEN.n, v.dot(home.pos, MOON_GARDEN.n)))) < 2.6);
  }
});
test('you can walk up, talk, and ask one question an evening', () => {
  const garden = newGarden(0); Object.assign(garden, { visits: 3 }); garden.gardener.met = true;
  const game = createGame({ garden, start: 'moongarden', now: 0 }); let said = [];
  const run = s => { for (let t = 0; t < s; t += DT) { game.update(DT, { x: 0, y: 0 }); said.push(...game.events.splice(0).filter(e => e.type === 'say')); } };
  if (game.opening) return; run(1); game.tap('gardener'); run(12); assert.equal(said[0]?.who, 'The Gardener'); assert.equal(said[0].voice, 'gardener'); assert.equal(garden.gardener.named, true);
  game.spoken?.(); run(1); game.act('gardener'); run(0.2); const asked = said.at(-1); assert.ok(asked.choices.some(c => c.id === 'gardener:more')); game.act('gardener:more'); run(0.2); assert.equal(garden.gardener.heard.more, garden.visits); assert.ok(said.at(-1).text.startsWith('Oh, I wouldn’t'));
});

test('standing replies relax between lines and never hold the arms-wide pose', () => {
  for (const reduced of [false, true]) {
    const g = createGardener({ reduced });
    for (let i = 0; i < 1800 && g.S.clip !== 'Cuff'; i++) g.update(DT);
    assert.equal(g.S.clip, 'Cuff');
    const talk = () => g.update(DT, { you: [-3.5, 0.5], told: true });
    for (let i = 0; i < 90; i++) talk();
    for (const [face, clip] of [['gWelcome','Idle'], ['gDoubt','Consider'], ['gShy','Cuff'], ['gDelight','Idle']]) {
      g.say('Oh, I wouldn’t say that.', face);
      talk();
      assert.equal(g.S.clip, reduced ? 'Idle' : clip);
      assert.equal(g.S.face, face);
      for (let i = 0; i < 150; i++) { talk(); assert.notEqual(g.S.clip, 'Open'); }
      assert.equal(g.S.clip, 'Idle');
    }
  }
});
