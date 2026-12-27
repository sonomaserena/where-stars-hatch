// Juniper in the orchard (CH-20): where they stand, when they're about, who they make way for, and what they say
import test from 'node:test';
import assert from 'node:assert/strict';
import { createJuniper, SECONDS, HELD, HOME, WORK, REACH, DARK } from '../src/core/juniper.js';
import { v } from '../src/core/math.js';
import { ORCHARD, WAYMARKS, buildDecor } from '../src/core/world.js';
import { FACES } from '../src/core/acting.js';
import { JUNIPER } from '../src/core/content.js';
import { CHOICES } from '../src/core/tryout.js';
import { residents } from '../src/core/hearthspeech.js';
import { createGame } from '../src/core/game.js';
import { newGarden, createStore } from '../src/core/save.js';

const DT = 1 / 30, trunks = ORCHARD.trees;
const day = (opts, seconds, how) => {
  const drops = [], j = createJuniper({ ...opts, drop: n => drops.push(n) }), seen = new Set(); let was = j.at(), jump = 0, swing = 0, worked = false;
  for (let t = 0; t < seconds; t += DT) {
    j.update(DT, how?.(t, j) || {}); const now = j.at(), S = j.S; jump = Math.max(jump, v.len(v.sub(now.pos, was.pos))); swing = Math.max(swing, Math.acos(Math.min(1, v.dot(now.f, was.f)))); was = now; seen.add(S.clip); worked ||= S.place === 'work';
    assert.ok(S.at >= 0 && S.at <= SECONDS[S.clip] + 1e-6, S.clip); assert.ok(S.face in FACES, S.face);
    for (const [x, z] of trunks) assert.ok(Math.hypot(S.x - x, S.z - z) > 0.6, 'clear of the trunks');
    assert.ok(Math.abs(S.x - ORCHARD.basket[0]) > 0.62 || Math.abs(S.z - ORCHARD.basket[1]) > 0.62, 'clear of the basket’s roof');
  }
  return { j, seen, jump, swing, worked, drops };
};

test('the places are the ones in the approved plan', () => {
  assert.deepEqual([...HOME], [-1, -0.6]); assert.ok(Math.hypot(WORK[0], WORK[1] - 1.6) < 0.2, 'within a hand of (0, 1.6)'); assert.ok(Math.abs(WORK[0] - ORCHARD.basket[0] - REACH) < 1e-9);
});
test('left alone on an autumn afternoon they do all of it, and never jump or snap about', () => {
  const { seen, jump, swing, worked, drops } = day({ season: 'autumn' }, 130);
  for (const c of ['Idle', 'Walk', 'Pockets', 'Pencil', 'Basket', 'Branches', 'Apple']) assert.ok(seen.has(c), c);
  assert.ok(worked); assert.equal(drops.length, 1, 'one apple gets away while you’re about'); assert.ok(jump < 0.03, 'a step of ' + jump); assert.ok(swing < 0.12, 'a turn of ' + swing);
});
test('apples only get away when there are ripe ones, and nobody counts in the rain or at dusk', () => {
  for (const season of ['spring', 'summer', 'winter']) { const d = day({ season }, 130); assert.ok(!d.seen.has('Apple'), season); assert.ok(d.worked, season); }
  assert.ok(!day({ season: 'autumn', reduced: true }, 130).seen.has('Apple'));
  for (const how of [{ wet: true }, { hour: 19.2 }]) assert.ok(!day({ season: 'autumn' }, 130, () => how).worked);
  // caught out by the rain, they come home from the basket
let wet = false; const { j } = day({}, 90, (t, k) => ({ wet: wet ||= k.S.clip === 'Basket' })); assert.ok(wet); assert.equal(j.S.place, 'home');
});
test('they go home after dark, and only when nobody could see them go', () => {
  assert.ok(createJuniper({ late: true }).gone); assert.ok(!createJuniper({ late: true, held: 'wave' }).gone);
  assert.ok(!day({}, 20, () => ({ hour: DARK, you: [0, -1.5] })).j.gone); const { j } = day({}, 20, () => ({ hour: DARK, unseen: true })); assert.ok(j.gone); assert.ok(!j.free);
  j.update(DT, { hour: 17.2, unseen: true }); assert.ok(!j.gone, 'and are back by day');
});
test('come near and they wave the once. On the path they say hello, then let you by', () => {
  const home = day({}, 40, () => ({ you: [0, -1.5] })); assert.ok(home.seen.has('Wave') && home.seen.has('Pencil'), 'they got on'); assert.ok(home.j.S.greeted);
  let since = 0; const { j } = day({}, 60, (t, k) => { if (k.S.clip === 'Basket') since ||= t; return since ? { you: [-0.45 + 0.2, 3.2] } : {}; }); assert.ok(since); assert.equal(j.S.place, 'home');
});
test('while they talk they stay put, and turn to you', () => { const { j } = day({}, 30, () => ({ you: [0, -1.5], told: true })); assert.equal(j.S.place, 'home'); assert.ok(Math.abs(j.S.yaw) < 12); });
test('the test room has every one of them, and every face', () => {
  for (const k in HELD) { assert.ok(CHOICES.juniper[1].some(([c]) => c === k), k); day({ held: k }, 25); } assert.equal(CHOICES.juniper[1].length, Object.keys(HELD).length + 1);
  for (const [f] of CHOICES.juniperface[1]) assert.ok(!f || f in FACES, f);
  for (const l of [JUNIPER.welcomeFirst, JUNIPER.welcomeFamiliar, JUNIPER.welcomeAgain, ...JUNIPER.ordinary, ...Object.values(JUNIPER.topics)]) assert.ok(l.face in FACES, l.face);
});

const visit = (garden, opts = {}) => {
  const game = createGame({ garden, start: 'orchard', now: 0, season: 'summer', ...opts }), said = [], heard = [];
  const run = s => { for (let t = 0; t < s; t += DT) { game.update(DT, { x: 0, y: 0 }); for (const e of game.events.splice(0)) (e.type === 'say' ? said : heard).push(e); } };
  return { game, said, heard, run };
};
test('walk up, talk in their own voice, and ask only about what you’ve seen or heard', () => {
  assert.ok(residents.includes('juniper')); const garden = newGarden(0); garden.visits = 3;
  const a = visit(garden); a.run(1); a.game.tap('juniper'); a.run(8); assert.deepEqual([a.said[0]?.who, a.said[0]?.voice, a.said[0]?.text], ['Juniper', 'juniper', JUNIPER.welcomeFirst.text]); assert.deepEqual(a.said[0].choices, []);
  a.game.speak({ who: 'juniper' }); a.run(1); assert.equal(a.game.frame.juniper.clip === 'Walk', false); a.game.spoken(); a.run(1);
  a.game.act('juniper'); a.run(0.2); assert.ok(!a.said.at(-1).choices.some(c => c.id === 'juniper:idea'), 'nothing to remember yet');
  garden.visits = 4; const b = visit(garden); b.run(1); b.game.tap('juniper'); b.run(8); assert.equal(b.said[0].text, JUNIPER.welcomeFamiliar.text); b.game.spoken(); b.run(1);
  b.game.act('juniper'); b.run(0.2); assert.ok(b.said.at(-1).choices.some(c => c.id === 'juniper:idea')); b.game.act('juniper:idea'); b.run(0.2); assert.ok(b.said.at(-1).text.startsWith('You remembered!')); assert.equal(garden.juniper.heard.idea, garden.visits);
});
test('held to one thing in the test room, they still stop to answer you, and the signpost isn’t in the shot', () => { buildDecor({ season: 'summer' });
  const garden = newGarden(0); garden.visits = 3; const { game, run } = visit(garden, { juniper: 'pockets' }); run(1); game.tap('juniper'); run(3); assert.equal(game.frame.juniper.face, JUNIPER.welcomeFirst.face);
  const sign = WAYMARKS.find(w => w.at === 'orchard').n, eye = v.norm(game.frame.camera.pos), n = game.juniper.at().n;
  for (const k of [0, 0.2, 0.4, 0.6, 0.8]) assert.ok(v.len(v.sub(v.norm(v.lerp(eye, n, k)), sign)) * 15 > 0.8, 'the sign at ' + k);
  game.spoken(); run(8); assert.equal(game.frame.juniper.face, 'jPockets');
});
test('after dark there’s nobody to tap, talk to or bump into', () => {
  const garden = newGarden(0); garden.visits = 3; const { game, said, run } = visit(garden, { hour: 20.6 }); game.visit.hour = 20.6; run(1);
  assert.equal(game.frame.juniper.show, false); assert.ok(!game.targets().some(t => t.id === 'juniper')); game.tap('juniper'); run(3); assert.equal(said.length, 0); assert.notEqual(game.frame.action?.id, 'juniper');
});
test('the runaway apple is an ordinary windfall you can pick up', () => {
  const garden = newGarden(0); garden.visits = 3; const { game, run } = visit(garden, { season: 'autumn', juniper: 'apple' }); run(4); assert.equal(game.orchard.st.apples.length, 1); assert.equal(game.orchard.st.apples[0].state, 'resting');
});
test('what you’ve said to each other is there when you come back, and an older garden opens without it', () => {
  const m = new Map(), be = { get: k => m.get(k) ?? null, set: (k, t) => m.set(k, t), remove: k => m.delete(k) }, store = createStore(be), g = newGarden(0); g.juniper = { ...g.juniper, met: true, named: true, thought: 3, heard: { fun: 4 } };
  store.save(g); const back = createStore(be).load().data; assert.deepEqual(back.juniper, g.juniper);
  const old = newGarden(0); delete old.juniper; store.save(old); assert.equal(store.load().data.juniper.met, false);
});
