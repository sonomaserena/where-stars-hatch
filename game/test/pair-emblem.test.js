// The pair's two stars (3.2): the same two people always get the same pair of marks, and only two colours and one of five points ever leave here
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pairEmblem, emblemOf } from '../src/core/pair-emblem.js';
import { STAR_COLOURS as DYE } from '../src/core/hatching.js';
import { natal, synastry, elements } from '../src/core/chart.js';
import { DOOR_PAIRS, DOOR, cleanChoices, settle, chartsFor, tryoutGarden } from '../src/core/tryout.js';
import { encode, decode } from '../src/core/save.js';

const PLACE = { name: 'Pretend town', lat: 40, lon: 0, tz: 'UTC' }, born = (date, time = '12:30') => natal({ date, time, place: PLACE });
const A = born('1990-04-02'), B = born('1988-11-20');

test('the first person has the upper star and the second the lower, in the egg’s own colours', () => {
  for (const a in DYE) for (const b in DYE) { const e = pairEmblem(a, b, ['trine']); assert.deepEqual([e.upper, e.lower], [DYE[a], DYE[b]]); }
  assert.notDeepEqual(pairEmblem('fire', 'earth'), pairEmblem('earth', 'fire'));
  assert.notEqual(pairEmblem('fire', 'earth').upper, pairEmblem('air', 'earth').upper); assert.equal(pairEmblem('fire', 'earth').lower, pairEmblem('air', 'earth').lower);
  assert.notEqual(pairEmblem('fire', 'earth').lower, pairEmblem('fire', 'water').lower);
  const same = pairEmblem('water', 'water', ['square']); assert.equal(same.upper, same.lower);
});

test('the commonest kind of contact picks the point, whatever order they come in', () => {
  const kinds = ['conjunction', 'sextile', 'square', 'trine', 'opposition'];
  kinds.forEach((k, i) => assert.equal(pairEmblem('air', 'air', [k, ...kinds, 'quincunx', 'quincunx', 'quincunx']).facet, i, k));
  const list = ['trine', 'square', 'trine', 'sextile']; assert.deepEqual(pairEmblem('air', 'fire', list), pairEmblem('air', 'fire', [...list].reverse()));
  assert.equal(pairEmblem('air', 'fire', ['opposition', 'trine', 'trine', 'opposition']).facet, 3, 'a tie goes to the first');
  for (const none of [[], undefined, ['quincunx', '', null]]) assert.equal(pairEmblem('air', 'fire', none).facet, null);
});

test('two charts always give the same stars, and nothing but the charts has a say', () => {
  const e = emblemOf({ a: A, b: B }); assert.deepEqual(emblemOf(JSON.parse(JSON.stringify({ a: A, b: B }))), e);
  assert.deepEqual(Object.keys(e).sort(), ['facet', 'lower', 'upper']); assert.ok(Object.values(DYE).includes(e.upper) && Object.values(DYE).includes(e.lower) && [0, 1, 2, 3, 4].includes(e.facet));
  const { garden } = tryoutGarden({}), was = emblemOf(garden.charts), older = tryoutGarden({ age: 'budling', evening: 'snag', pages: 'all' }).garden;
  assert.deepEqual(emblemOf(older.charts), was); const kept = decode(encode(garden)); assert.ok(kept.ok); assert.deepEqual(emblemOf(kept.data.charts), was);
  assert.ok(!/emblem|facet/.test(encode(garden)), 'nothing about it is saved');
});

test('an unknown birth time leaves out what it can’t be sure of, and a missing chart leaves the stars gold', () => {
  const loose = natal({ date: '1990-04-02', time: '', place: PLACE }); assert.equal(loose.timeKnown, false);
  const all = synastry(loose, B), sure = all.filter(c => !c.timeDependent); assert.ok(sure.length < all.length);
  const top = e => ['fire', 'earth', 'air', 'water'].reduce((m, k) => e[k] > e[m] + 1e-9 ? k : m, 'fire');
  assert.deepEqual(emblemOf({ a: loose, b: B }), pairEmblem(top(elements(loose)), top(elements(B)), sure.map(c => c.type)));
  for (const c of [null, undefined, {}, { a: A }, { b: B }, { a: {}, b: B }, { a: A, b: { lon: {} } }]) assert.equal(emblemOf(c), null);
  assert.equal(pairEmblem('fire', undefined, ['trine']), null); assert.equal(pairEmblem('aether', 'fire'), null); assert.equal(pairEmblem('toString', 'fire'), null);
});

test('it knows nothing of names, degrees, orbs or today', () => {
  const src = readFileSync(new URL('../src/core/pair-emblem.js', import.meta.url), 'utf8').replace(/\/\/.*$|\/\*\*.*\*\//gm, '');
  for (const word of ['orb', 'angle', 'strength', 'birth', 'name', 'utc', 'inherit', 'Date', 'random', 'fetch']) assert.ok(!new RegExp('\\b' + word + '\\b').test(src), word);
});

test('the Test room’s pairs are real charts that show what the checklist says they do', () => {
  const shown = DOOR_PAIRS.map(([label, patch]) => {
    const c = settle(cleanChoices({ ...patch, door: 'look' })), { charts, missed } = chartsFor(c.choices); assert.equal(c.note, '', label); assert.deepEqual(missed, [], label);
    for (const k in patch) assert.equal(c.choices[k], patch[k]); return emblemOf(charts);
  });
  const [first, other, swapped, butter, lavender] = shown;
  assert.deepEqual([first.upper, first.lower], [other.upper, other.lower]); assert.notEqual(first.facet, other.facet);
  assert.deepEqual([swapped.upper, swapped.lower], [first.lower, first.upper]);
  assert.deepEqual([butter.upper, butter.lower], [DYE.air, DYE.water]); assert.deepEqual([lavender.upper, lavender.lower], [DYE.water, DYE.water]);
  assert.equal(new Set(shown.map(e => JSON.stringify(e))).size, DOOR_PAIRS.length);
  assert.match(DOOR({ ready: true, emblem: first }, { door: 'look' }), /^Peach above, sage below\. .* lower left point/);
});
