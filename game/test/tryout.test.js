// The test room's pretend gardens: every choice makes a sound garden whose charts really give the chosen looks.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CHOICES, GROUPS, LOOKS, cleanChoices, settle, shuffleLooks, chartsFor, looksOf, choicesFrom, dateFor, tryoutGarden, HOUR } from '../src/core/tryout.js';
import { validate, encode, decode } from '../src/core/save.js';
import { createGame } from '../src/core/game.js';
import { stageOf } from '../src/core/growth.js';
import { moonTonight, season } from '../src/core/sky.js';
import { RADIUS } from '../src/core/world.js';

test('the animal, colors, marks and ears always come out as chosen', () => {
  let s = 7; const rnd = () => (s = s * 48271 % 2147483647) / 2147483647;
  for (let i = 0; i < 60; i++) {
    const c = shuffleLooks({ family: CHOICES.family[1][i % 4][0] }, rnd), { charts, missed } = chartsFor(c), got = looksOf(charts);
    for (const k of ['family', 'coatA', 'coatB']) assert.equal(got[k], c[k], k);
    // two Moon marks of one kind are drawn as one, so the pair is what counts
    for (const k of ['markA', 'markB', 'earA', 'earB']) assert.equal(got[k], c[k], k);
    assert.ok(missed.every(k => ['tail', 'spot', 'habit'].includes(k)), missed.join());
  }
});
test('every choice is in one group, and “Surprise me” only changes how it looks', () => {
  assert.deepEqual(GROUPS.flatMap(([, keys]) => keys).sort(), Object.keys(CHOICES).sort());
  const c = cleanChoices({ family: 'fox', age: 'budling', season: 'winter' }), s = shuffleLooks(c, () => 0.99); for (const k in c) if (!LOOKS.includes(k)) assert.equal(s[k], c[k], k);
  assert.deepEqual(Object.keys(choicesFrom(tryoutGarden(c).garden)).sort(), Object.keys(c).sort()); assert.equal(cleanChoices({ textures: 'original', body: 'old' }).textures, undefined);
});
test('two people with one color hatch that color’s animal, and the room says so', () => {
  const r = settle({ family: 'axolotl', coatA: 'fire', coatB: 'fire' });
  assert.equal(r.choices.coatB, 'water'); assert.match(r.note, /always hatch a fox/);
  assert.equal(settle({ family: 'fox', coatA: 'fire', coatB: 'fire' }).note, '');
});
test('every animal at every age, in every season and evening, makes a garden that opens', () => {
  for (const [family] of CHOICES.family[1]) for (const [age] of CHOICES.age[1]) for (const [evening] of CHOICES.evening[1]) {
    const c = cleanChoices({ family, age, evening }), { garden } = tryoutGarden(c);
    assert.deepEqual(validate(garden), []);
    const game = createGame({ garden, now: dateFor(c).getTime(), morning: age === 'waking' });
    for (let i = 0; i < 30; i++) game.update(1 / 30, { x: 0, y: 0 });
    assert.equal(!!game.opening, age === 'egg');
    if (age !== 'egg') { assert.equal(garden.hatched.family, family); assert.equal(stageOf(garden.hatched), ['budling', 'waking'].includes(age) ? 'budling' : 'hatchling'); }
    if (evening !== 'first' && age === 'hatchling') assert.equal(garden.visits % 2 === 0, evening === 'snag');
  }
});
test('the date matches the season and the Moon', () => {
  for (const [s] of CHOICES.season[1]) for (const [m] of CHOICES.moon[1]) {
    const d = dateFor({ season: s, moon: m }), moon = moonTonight(d);
    assert.equal(season(d), s === 'festival' ? 'winter' : s); assert.equal(d.getMonth() === 11, s === 'festival');
    assert.equal(moon.up, m !== 'none'); if (m === 'full') assert.ok(moon.lit > 0.995);
  }
});
test('a chosen habit shows first, and the room opens on your own little one', () => {
  const { garden } = tryoutGarden({ habit: 'zoomies' });
  assert.equal(garden.hatched.quirks[0].kind, 'zoomies');
  assert.deepEqual(looksOf(garden.charts), (({ family, coatA, coatB, markA, markB, earA, earB, tail, spot }) => ({ family, coatA, coatB, markA, markB, earA, earB, tail, spot }))(choicesFrom(garden)));
  assert.deepEqual(cleanChoices({ family: 'dragon' }), cleanChoices(null));
  for (const [l] of CHOICES.light[1]) { if (l === 'noon') assert.equal(HOUR[l], 12); else assert.ok(HOUR[l] > 17); }
});

test('a visit can start up the hill, facing Mrs. Birdsong', () => {
  const garden = tryoutGarden(cleanChoices({ evening: 'pause', place: 'hill' })).garden, g = createGame({ garden, start: 'hill' });
  g.update(1 / 60, {});
  const n = g.player.w.n, b = g.frame.birdsong, L = Math.hypot(...b.pos), to = b.pos.map((x, i) => x / L - n[i]);
  assert.ok(b.show && Math.hypot(...to) * RADIUS < 3.5); assert.ok(to.reduce((s, x, i) => s + x * g.player.w.f[i], 0) > 0);
});

test('your skin offers all eight, starts Very light, survives an old choice, and is never shuffled or saved', () => {
  const keys = CHOICES.skin[1].map(([k]) => k); assert.equal(keys.length, 8); assert.equal(keys[0], 'very-light');
  for (const k of keys) { assert.equal(cleanChoices({ skin: k }).skin, k); assert.equal(shuffleLooks(cleanChoices({ skin: k })).skin, k); }
  for (const old of [undefined, 7, 'Deep', 'gone']) assert.equal(cleanChoices({ skin: old }).skin, 'very-light');
  assert.ok(!LOOKS.includes('skin')); assert.deepEqual(tryoutGarden({ skin: 'deep' }).garden, tryoutGarden({}).garden);
});

test('your hands start as the evening has them, survive an old choice, and never touch the garden', () => {
  assert.deepEqual(CHOICES.hands[1].map(([k]) => k), ['', 'open', 'hold', 'repeat']);
  for (const old of [undefined, 3, 'fist']) assert.equal(cleanChoices({ hands: old }).hands, '');
  assert.ok(!LOOKS.includes('hands')); assert.deepEqual(tryoutGarden({ hands: 'hold' }).garden, tryoutGarden({}).garden);
});

test('hair and its colour are chosen apart from each other and your skin, start as the buns, and are never shuffled or saved', () => {
  assert.deepEqual(CHOICES.haircolour[1].at(-1), ['crimson', 'Crimson']);
  for (const [hair] of CHOICES.hair[1]) for (const [haircolour] of CHOICES.haircolour[1]) { const c = cleanChoices({ hair, haircolour, skin: 'deep' }); assert.deepEqual([c.hair, c.haircolour, c.skin], [hair, haircolour, 'deep']); assert.deepEqual(shuffleLooks(c).hair, hair); }
  assert.deepEqual([cleanChoices({ hair: 'gone', haircolour: 3 }).hair, cleanChoices({}).haircolour], ['buns', 'honey']);
  assert.deepEqual(tryoutGarden({ hair: 'afro', haircolour: 'dark-brown' }).garden, tryoutGarden({}).garden);
});
test('Getting dressed starts from a pretend garden that saves and opens again', () => {
  for (const [kind, tab, page] of [['new', 'you', 0], ['half', 'hair', 1], ['older']]) {
    const c = settle(cleanChoices({ dressing: kind, freckles: 'dense', brow: 'thick' })).choices, g = tryoutGarden(c).garden, kept = decode(encode(g)); assert.ok(kept.ok);
    if (tab) { assert.equal(c.age, 'egg'); assert.deepEqual([g.dressing.status, g.dressing.tab, g.dressing.page, g.dressing.look.freckles, g.dressing.look.name], ['draft', tab, page, 'dense', 'Rowan']); assert.deepEqual(kept.data.dressing, g.dressing); } else { assert.notEqual(c.age, 'egg'); assert.equal(g.dressing, undefined); }
    assert.ok(g.pretend);
  }
  assert.equal(cleanChoices({}).dressing, '');
});
