// Time together (build plan 2.15): lying in the grass and being brushed. Both are there for the pleasure of it. Neither keeps anything, asks for anything or holds you to it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createGame } from '../src/core/game.js';
import { buildDecor, TREES } from '../src/core/world.js';
import { createRest, lieOf, youAt, LONG, TURNS } from '../src/core/resting.js';
import { createBrushing, mannerOf, partOf, MANNERS, FAVOURITE } from '../src/core/brushing.js';
import { tryoutGarden, cleanChoices, walkingPairs, CHOICES, TOGETHER, settle } from '../src/core/tryout.js';
import { FEATURES, ACTIVE_FEATURES, NATURAL, needsRestart } from '../src/core/live-tests.js';
import { WHERE } from '../src/core/quirks.js';
import { RESTING, BRUSHING } from '../src/core/content.js';
import { brushShot } from '../src/app/brush-play.js';
import { project } from '../src/core/movement.js';
import { STAGE_SCALE, HATCHLING_HEIGHT } from '../src/core/growth.js';
import { ORDER } from '../src/app/clouds.js';
import { v } from '../src/core/math.js';

buildDecor({});
const open = (pair = {}, more = {}, reducedMotion = false) => { const g = createGame({ ...tryoutGarden(cleanChoices({ ...pair, place: 'garden', evening: 'pause', weather: 'dry', light: 'afternoon', ...more })), reducedMotion }); g.jump('garden'); g.rooms.open = true; return g; };
const run = (g, s, input = { x: 0, y: 0 }, each) => { const ev = []; for (let i = 0; i < s * 60; i++) { g.update(1 / 60, input); each?.(g.frame); ev.push(...g.events.splice(0)); } return ev; };
const between = (a, b) => 2 * Math.acos(Math.min(1, Math.abs(a.reduce((s, x, i) => s + x * b[i], 0)))) * 180 / Math.PI;
const down = g => { assert.ok(g.tryRest()); for (let i = 0; i < 60 * 15 && g.resting?.c.phase !== 'lie'; i++) g.update(1 / 60, { x: 0, y: 0 }); assert.equal(g.resting?.c.phase, 'lie'); };
// the whole garden as it would be kept, without the minutes you've spent in it, which count whatever you do
const kept = g => { const { bond, ...rest } = JSON.parse(JSON.stringify(g.garden)); return JSON.stringify(rest); };

// ---------- the poses ----------
for (const { family, age } of walkingPairs) for (const still of [false, true]) test(`${age} ${family}: down, lying and up again with nothing jumping${still ? ', with less motion' : ''}`, () => {
  assert.ok(lieOf(age, family)); for (const cut of [99, 0.3, 1, 2.2, 3.4, 6]) {
    const r = createRest({ stage: age, family }, { still, drop: 4, neck: 12 }); let was = null, hold = null, T = 0, turn = 0, move = 0, its = 0;
    while (r.phase !== 'gone' && T < 60) {
      T += 1 / 60; if (T > cut || r.phase === 'lie' && r.t > 26) r.rise(); const f = r.step(1 / 60), h = r.hold().turn;
      assert.ok([...f.hips, ...Object.values(f.bones).flat(), ...Object.values(h).flat()].every(Number.isFinite)); assert.ok(f.hips[1] > 0.05, 'not under the grass');
      if (was) { for (const b in f.bones) turn = Math.max(turn, between(f.bones[b], was.bones[b])); move = Math.max(move, v.len(v.sub(f.hips, was.hips))); } if (hold) for (const b in h) its = Math.max(its, between(h[b], hold[b])); was = f; hold = h;
    }
    assert.equal(r.phase, 'gone'); assert.ok(turn < 20, 'you turned ' + turn); assert.ok(move < 0.03, 'you moved ' + move); assert.ok(its < 9, 'it turned ' + its);
  }
});
test('your feet stay where you put them, and your hands get to where they’re going', () => {
  for (const [way, long] of Object.entries(LONG)) for (let t = 0; t <= long; t += 0.05) { const { short } = youAt(way, t); assert.ok(Math.max(short.L, short.R) < 0.03, `${way} ${t.toFixed(2)} leg ${short.L} ${short.R}`); }
});
test('every cloud you’re told about is a cloud that’s drawn', () => { assert.equal(ORDER.length, RESTING.clouds.length); assert.ok(TURNS.long < TURNS.every); });

// ---------- in the garden ----------
for (const { family, age } of walkingPairs) for (const still of [false, true]) test(`${age} ${family}: lies down beside you, looks at the clouds and gets up${still ? ', with less motion' : ''}`, () => {
  const g = open({ family, age }, {}, still), before = kept(g); down(g); const at = g.debug.player.w.n.slice(); assert.equal(g.frame.action.id, 'rest:up'); assert.equal(g.debug.hatch.mode, 'resting');
  let last = null, worst = 0; const near = f => { if (!g.resting) { last = null; return; } const p = f.hatchling.pos; if (last) worst = Math.max(worst, v.len(v.sub(p, last))); last = p.slice(); };
  const ev = run(g, 24, undefined, near).filter(e => e.type === 'caption').map(e => e.text); assert.ok(g.resting.c.seen >= 2); assert.ok(ev.length >= 2, ev.join()); assert.deepEqual(g.debug.player.w.n, at);
  assert.ok(g.act('rest:up') !== false); run(g, 6, undefined, near); assert.equal(g.resting, null); assert.notEqual(g.debug.hatch.mode, 'resting'); assert.equal(g.debug.player.mode, 'free'); assert.ok(worst < 0.08, 'a jump of ' + worst); assert.equal(kept(g), before, 'nothing about it is kept');
});
test('walking off gets you up, at any moment', () => {
  for (const after of [0.1, 1, 2.5, 4, 9, 15]) { const g = open({ family: 'bear' }); assert.ok(g.tryRest()); run(g, after); run(g, 5, { x: 0, y: 1 }); assert.equal(g.resting, null, 'after ' + after); const was = g.debug.player.w.n.slice(); run(g, 1, { x: 0, y: 1 }); assert.ok(v.len(v.sub(was, g.debug.player.w.n)) > 0); }
});
test('there’s no lying down in the wet', () => {
  const g = open({ family: 'fox' }), wet = { ...cleanChoices({ weather: 'wet' }) }; down(g); const r = g.resting; g.rehearse(wet, ['weather']); assert.equal(g.resting, null); run(g, 2); assert.equal(g.canRest, false); assert.equal(g.tryRest(), false);
  assert.ok(r);
});
test('with your arms full, or the brush out, it waits', () => {
  const g = open({ family: 'bunny' }); down(g); assert.equal(g.canRest, false); assert.equal(g.canCarry, false); assert.equal(g.canBrush, false); g.act('rest:up'); run(g, 6);
  assert.ok(g.tryBrush()); const s = g.claimBrush(); assert.ok(s); assert.equal(g.canRest, false); assert.equal(g.claimBrush(), null); s.finish(true); assert.ok(g.canRest); assert.ok(g.canBrush);
});
test('the trees between you and the sky stand aside while you’re down, and come back', () => {
  const g = open({ family: 'fox' }); down(g); run(g, 3); assert.ok(g.resting.open); const open_ = [...g.resting.open]; assert.ok(open_.length, 'there are trees all round here'); for (const i of open_) { assert.ok(TREES[i]); assert.ok(g.frame.trees[i] < 0.1, 'tree ' + i); } g.act('rest:up'); run(g, 9); for (const i of open_) assert.equal(g.frame.trees[i], 1);
});

// ---------- the brush ----------
const touch = (part, side = 0.4) => ({ part, side, high: 0.6, speed: 0.7 }), PARTS = ['crown', 'cheek', 'ear', 'tummy', 'side', 'tail', 'paw'];
for (const { family, age } of walkingPairs) for (const still of [false, true]) test(`${age} ${family}: brushed all over, every way it might take it${still ? ', with less motion' : ''}`, () => {
  for (const manner of MANNERS) {
    const m = createBrushing({ stage: age, family, manner }, { still }); let was = null, worst = 0, shut = 1; const faces = new Set(), said = new Set();
    for (let i = 0; i < 60 * 40; i++) {
      const t = i / 60, part = PARTS[Math.floor(t / 2) % PARTS.length]; m.step(1 / 60, t % 2 < 1.5 ? touch(part, Math.sin(t)) : null, [0.6, 0.3]); const h = m.hold().turn; shut = Math.min(shut, m.eyes); faces.add(m.feeling); if (m.speaks) said.add(m.speaks);
      assert.ok(Object.values(h).flat().every(Number.isFinite)); assert.ok(m.up >= 0 && m.up < 0.2); if (still) assert.equal(m.up, 0); if (was) for (const b in h) if (was[b]) worst = Math.max(worst, between(h[b], was[b])); was = h;
    }
    assert.ok(worst < 12, `${manner} turned ${worst}`); assert.ok(!faces.has('sad') && !faces.has('upset')); for (const k of said) assert.ok(BRUSHING.says[k], k); if (manner === 'melts') assert.ok(shut < 0.2); if (manner === 'plays') assert.ok(said.has('landed') && (still || said.has('moth')));
  }
});
test('each family leans into the brush its own way, and the young ones go further', () => {
  const lean = (stage, family, part) => { const m = createBrushing({ stage, family }); for (let i = 0; i < 120; i++) m.step(1 / 60, touch(part)); return m.hold().turn; }, size = q => between(q, [0, 0, 0, 1]), seen = new Set();
  for (const family of Object.keys(FAVOURITE)) { const young = lean('hatchling', family, 'cheek'), grown = lean('budling', family, 'cheek'); assert.ok(size(young.head) > size(grown.head), family); seen.add(young.head.map(x => x.toFixed(3)).join()); } assert.equal(seen.size, 4);
});
test('what it makes of it comes from its own habits', () => { for (const kind of Object.keys(WHERE)) assert.ok(MANNERS.includes(mannerOf([{ kind }])), kind); assert.equal(mannerOf([{ kind: 'zoomies' }]), 'plays'); assert.equal(mannerOf([]), 'melts'); assert.equal(mannerOf(undefined), 'melts'); });
test('the bristles know which bit of it they’re on', () => { assert.equal(partOf('frill2.L', 0, 1), 'ear'); assert.equal(partOf('head', 0.9, 0), 'crown'); assert.equal(partOf('head', 0, 1), 'cheek'); assert.equal(partOf('chest', 0, 0.9), 'tummy'); assert.equal(partOf('hips', 0, 0), 'side'); assert.equal(partOf('tail3', 0, 0), 'tail'); assert.equal(partOf('hindLwr.L', 0, 1), 'paw'); });
test('brushing keeps nothing and costs nothing, and leaving at once is fine', () => {
  const g = open({ family: 'axolotl' }), before = kept(g), at = JSON.stringify(g.debug.player.w); assert.ok(g.tryBrush()); g.events.length = 0; let s = g.claimBrush(); s.finish(true); assert.ok(!s.valid()); assert.ok(g.canBrush);
  s = g.claimBrush(); for (let i = 0; i < 600; i++) { s.mind.step(1 / 60, touch('tummy')); assert.ok(!s.sample(1 / 60).done); } assert.ok(s.send()); assert.ok(!s.send()); s.finish(true); s.finish(true);
  const ev = g.events.splice(0).filter(e => e.type === 'caption'); assert.equal(ev.length, 1); assert.equal(kept(g), before); assert.equal(JSON.stringify(g.debug.player.w), at);
});
test('all of it fits on any screen, ears and frills and all', () => {
  for (const { family, age } of walkingPairs) for (const aspect of [0.46, 0.59, 1, 2.1]) { const c = brushShot([0, 40, 0], age, family, aspect), high = HATCHLING_HEIGHT * STAGE_SCALE[age]; for (const y of [0.04, high]) { const p = project(c, 34, aspect, [0, 40 + y, 0]); assert.ok(p[1] > 0.06 && p[1] < 0.9, [family, age, aspect, p].join()); } }
});

// ---------- the Test room ----------
test('the accepted Test room launch is retired, but retains all three comparisons and live guidance', () => {
  const f = FEATURES.find(x => x.id === 'affection'); assert.equal(f.retired, true); assert.ok(!ACTIVE_FEATURES.some(x => x.id === 'affection')); assert.equal(f.steps.length, 3); for (const s of f.steps) { assert.ok(CHOICES.affection[1].some(([k]) => k === s.patch.affection)); assert.ok(CHOICES.manner[1].some(([k]) => k === s.patch.manner)); }
  assert.equal(NATURAL.affection, ''); const c = cleanChoices({ affection: 'lie' }); assert.equal(needsRestart(c, { ...c, affection: 'brush', manner: 'plays', family: 'bear', age: 'budling' }), false); assert.equal(settle({ affection: 'lie', carry: 'lift' }).choices.affection, '');
  for (const { family, age } of walkingPairs) for (const phase of ['', 'meet', 'down', 'lie', 'up', 'entering', 'ready', 'replying']) for (const moth of [null, 'up', 'down']) assert.ok(TOGETHER({ phase, moth }, { family, age, manner: '' }).length > 5);
  assert.notEqual(TOGETHER({ phase: 'replying', done: true }, c), TOGETHER({ phase: '', done: true }, c));
});
test('either can be started over, whatever you were doing', () => {
  for (const pair of walkingPairs) { const g = open(pair); for (let i = 0; i < 2; i++) { assert.ok(g.tryRest()); run(g, 3); assert.ok(g.tryBrush()); const s = g.claimBrush(); assert.ok(s); s.finish(); } }
});
