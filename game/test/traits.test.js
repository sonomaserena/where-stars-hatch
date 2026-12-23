// What a hatchling inherits beyond its family (D-025): coat, markings and tail, each traceable to the charts.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { natal, synastry, signOf, elementOf, SIGNS } from '../src/core/chart.js';
import { inherit } from '../src/core/hatching.js';
import { traits, traitLines, MARK_OF, lookOf, profileOf, VENUS_SHAPE, SPOT_OF } from '../src/core/traits.js';
import { readFileSync } from 'node:fs';
import { FAMILIES, prepareCreature, readGlb, creaturePose, earAnchors } from '../src/core/creatures.js';

// synthetic births only
const A = { name: 'Wren', date: '1992-03-21', time: '06:40', place: { lat: 38.72, lon: -9.13, tz: 'Europe/Lisbon' } };
const B = { name: 'Rowan', date: '1990-10-09', time: null, place: { lat: 43.65, lon: -79.38, tz: 'America/Toronto' } };
const names = { a: 'Wren', b: 'Rowan' };

test('the coat takes one colour from each person, the same ones the stars and egg had', () => {
  const C = { a: natal(A), b: natal(B) }, t = traits(C), k = inherit(C);
  assert.equal(t.family, k.family);
  assert.deepEqual([t.coat.a.colour, t.coat.b.colour], k.colours);
  assert.deepEqual([t.coat.a.element, t.coat.b.element], [k.elements.a, k.elements.b]);
});

test('each Moon leaves the mark of its element, and one element twice gives one deeper mark', () => {
  const C = { a: natal(A), b: natal(B) }, t = traits(C);
  const el = w => elementOf(signOf(C[w].lon.moon));
  if (el('a') === el('b')) assert.equal(t.markings.length, 1);
  else assert.deepEqual(t.markings.map(m => m.kind), [MARK_OF[el('a')], MARK_OF[el('b')]]);
  for (const m of t.markings) assert.equal(m.sign, SIGNS[signOf(C[m.who].lon.moon)]);
  // the same Moon twice
  const same = traits({ a: C.a, b: C.a });
  assert.equal(same.markings.length, 1); assert.ok(same.markings[0].both);
});

test('the tail follows the closest Mars contact, and the line names that very contact', () => {
  const C = { a: natal(A), b: natal(B) }, t = traits(C), S = synastry(C.a, C.b);
  if (t.tail.aspect == null) { assert.equal(t.tail.kind, 'short'); assert.ok(!S.some(x => x.a === 'mars' || x.b === 'mars')); return; }
  const x = S[t.tail.aspect];
  assert.ok(x.a === 'mars' || x.b === 'mars');
  assert.equal(t.tail.kind, x.type === 'square' || x.type === 'opposition' ? 'sweep' : 'curl');
  // nothing closer to Mars was passed over among the certain contacts
  const first = S.findIndex(y => (y.a === 'mars' || y.b === 'mars') && !y.timeDependent);
  if (first >= 0) assert.equal(t.tail.aspect, first);
  const L = traitLines(t, names);
  assert.match(L.tail, new RegExp(`Wren’s ${x.a === 'mc' ? 'Midheaven' : x.a === 'asc' ? 'Ascendant' : x.a[0].toUpperCase() + x.a.slice(1)} ${x.type} Rowan’s`));
});

test('each Venus embroiders its own side, in its own colour and its element’s shape', () => {
  const C = { a: natal(A), b: natal(B) }, t = traits(C), L = traitLines(t, names);
  t.venus.forEach((x, i) => {
    assert.equal(x.who, 'ab'[i]);
    assert.equal(x.shape, VENUS_SHAPE[elementOf(signOf(C[x.who].lon.venus))]);
    assert.equal(x.colour, [t.coat.a.colour, t.coat.b.colour][i]);
  });
  assert.match(L.venus[0].text, /^Inside its left ear, .* Wren’s Venus in /);
  assert.match(L.venus[1].text, /^Inside its right ear, .* Rowan’s Venus in /);
  assert.match(traitLines({ ...t, family: 'axolotl' }, names).venus[0].text, /^On its left frills/);
});

test('the favourite spot comes from the strongest certain contact, and without one it says it is a stand-in', () => {
  for (const [a, b] of [[A, B], [B, A], [A, A]]) {
    const C = { a: natal(a), b: natal(b) }, t = traits(C), S = synastry(C.a, C.b);
    assert.equal(t.spot.aspect, S.findIndex(x => !x.timeDependent));
    const x = S[t.spot.aspect];
    assert.ok([x.a, x.b].includes(t.spot.planet));
    assert.equal(t.spot.place, SPOT_OF[t.spot.planet]);
    const L = traitLines(t, { a: a.name, b: b.name });
    assert.match(L.spot, /^Its favourite spot is .*, the strongest contact between your charts: /);
    assert.deepEqual(profileOf(t).motif, { aspect: x.type, planets: [x.a, x.b] }, 'the same contact will paint its wings');
  }
  const t = traits({ a: natal(A), b: natal(B) });
  const none = { ...t, spot: { place: 'step', symbolic: true, aspect: null, contact: null } };
  assert.match(traitLines(none, names).spot, /stand-in, not a reading/);
  assert.deepEqual(profileOf(none).motif, { aspect: 'symbolic', planets: [] });
});

test('every line says where it came from, honestly, and never judges the pair', () => {
  for (const [a, b] of [[A, B], [B, A], [A, A]]) {
    const C = { a: natal(a), b: natal(b) }, t = traits(C), L = traitLines(t, { a: a.name, b: b.name + ' ' });
    const all = [L.coat, L.tail, L.spot, ...L.markings.map(m => m.text), ...L.venus.map(x => x.text)];
    for (const s of all) assert.doesNotMatch(s, /destin|meant to be|soulmate|doomed|compatib|perfect match|undefined|NaN/i, s);
    assert.match(L.coat, /felted/);
    for (const m of L.markings) assert.match(m.text, /Moon/);
  }
  // Rowan's birth time is unknown: if that leaves the Moon's element in doubt, the line says so
  const C = { a: natal(A), b: natal(B) }, t = traits(C), L = traitLines(t, names);
  t.markings.forEach((m, i) => assert.equal(/hold this one loosely/.test(L.markings[i].text), !!(m.unsure || m.other?.unsure)));
});

// Dressing the hatchling (creatures.js): the felt leans toward both colours, each mark is pinned where it
// belongs, and the tail's shape is set in the rig and its movement.
const glb = f => new Uint8Array(readFileSync(new URL('../../assets/hatchlings/' + FAMILIES[f].file, import.meta.url)));
const feltOf = prep => {
  const g = readGlb(prep.glb), prim = g.json.meshes[0].primitives[0], acc = g.json.accessors[prim.attributes.COLOR_0], bv = g.json.bufferViews[acc.bufferView];
  const sum = [0, 0, 0];
  for (let i = 0; i < acc.count; i++) for (let k = 0; k < 3; k++) sum[k] += g.bin[bv.byteOffset + i * 4 + k];
  return { g, mean: sum.map(x => x / acc.count) };
};

test('the felt leans toward each person’s colour but stays its family’s', () => {
  for (const family of ['bunny', 'fox', 'bear', 'axolotl']) {
    const plain = feltOf(prepareCreature(glb(family), family)).mean;
    const lav = feltOf(prepareCreature(glb(family), family, { coat: ['#ad94ea', '#ad94ea'], markings: [], tail: 'curl' })).mean;
    const sage = feltOf(prepareCreature(glb(family), family, { coat: ['#98cc86', '#98cc86'], markings: [], tail: 'curl' })).mean;
    assert.ok(lav[2] - lav[1] > plain[2] - plain[1], family + ': lavender leans blue');
    assert.ok(sage[1] - sage[0] > plain[1] - plain[0], family + ': sage leans green');
    for (const k of [0, 1, 2]) assert.ok(Math.abs(lav[k] - plain[k]) < 70, family + ': still its own felt');
  }
});

test('the sample couple’s look dresses the hatchling, and each kind of mark sits where it belongs', () => {
  const C = { a: natal(A), b: natal(B) }, look = lookOf(traits(C));
  assert.deepEqual(look.markings.map(m => m.kind), ['freckles', 'crescent']);
  for (const family of ['bunny', 'fox', 'bear', 'axolotl']) {
    const all = { coat: ['#ff9f86', '#ffd866'], tail: 'curl', markings: ['freckles', 'spots', 'crescent', 'blush'].map(kind => ({ kind, colour: '#98cc86' })) };
    const prep = prepareCreature(glb(family), family, all), at = n => prep.pins.filter(p => p.name === n);
    const [eyeL, eyeR] = [at('eyeL')[0], at('eyeR')[0]], eyeY = (eyeL.p[1] + eyeR.p[1]) / 2;
    // (the fox's sheet draws three on each cheek)
    assert.equal(at('freckle').length, family === 'fox' ? 6 : 8, family + ' freckles');
    assert.ok(at('freckle').filter(p => p.p[0] < 0).length === at('freckle').length / 2, family + ' freckles on both cheeks');
    assert.ok(at('spot').length >= 3, family + ' spots: ' + at('spot').length);
    assert.equal(at('crescent').length, 1);
    assert.ok(at('crescent')[0].p[1] > eyeY && Math.abs(at('crescent')[0].p[0]) < 0.05, family + ' crescent above and between the eyes');
    assert.equal(at('blush').length, 2);
    // the plain face is untouched by a look with no marks
    const plain = prepareCreature(glb(family), family, { coat: ['#ff9f86', '#ffd866'], markings: [], tail: 'curl' });
    assert.deepEqual(plain.pins.map(p => p.name).filter(n => !['eyeL', 'eyeR', 'blush', 'mouth', 'nose'].includes(n)), []);
  }
});

test('a short tail shrinks from its nub, a sweeping one grows and swings wider, a curl bends up', () => {
  for (const family of ['axolotl']) {   // (the others' tails are three shapes of their own: felt-bunny.test.js, felt-bear.test.js, felt-fox.test.js)
    const B = FAMILIES[family].bones, scaleOf = (tail, bone) => readGlb(prepareCreature(glb(family), family, { coat: ['#ff9f86', '#ffd866'], markings: [], tail }).glb).json.nodes.find(n => n.name === bone).scale?.[0] ?? 1;
    assert.ok(scaleOf('short', B.nub) < 0.7, family + ' short');
    assert.ok(scaleOf('sweep', B.tail[0]) > 1.1, family + ' sweep');
    assert.equal(scaleOf('curl', B.tail[0]), 1);
    const pose = tail => creaturePose(B, { t: 1.3, eyes: 1, tail }).turns;
    assert.ok(pose('curl')[B.tail[1]][0] > pose(null)[B.tail[1]][0] + 0.2, family + ' curl');
    assert.ok(Math.abs(pose('sweep')[B.tail[0]][1]) > Math.abs(pose(null)[B.tail[0]][1]) * 1.5, family + ' sweep swings');
  }
});

test('a Venus ornament sits inside each ear, facing you, and rides the bone that moves that ear', () => {
  const SIZES = { VEC3: 3, VEC4: 4 };
  for (const family of ['bunny', 'fox', 'bear', 'axolotl']) {
    const g = readGlb(glb(family)), prim = g.json.meshes[0].primitives[0];
    const acc = i => { const a = g.json.accessors[i], bv = g.json.bufferViews[a.bufferView], T = a.componentType === 5126 ? Float32Array : Uint16Array, off = g.bin.byteOffset + (bv.byteOffset || 0) + (a.byteOffset || 0); return new T(g.bin.buffer.slice(off, off + a.count * SIZES[a.type] * T.BYTES_PER_ELEMENT)); };
    const idx = g.json.accessors[prim.indices], E = earAnchors(acc(prim.attributes.POSITION), acc(prim.attributes.NORMAL), acc(prim.attributes.JOINTS_0), acc(prim.attributes.WEIGHTS_0), FAMILIES[family], (() => { const bv = g.json.bufferViews[idx.bufferView], T = idx.componentType === 5125 ? Uint32Array : Uint16Array, off = g.bin.byteOffset + (bv.byteOffset || 0) + (idx.byteOffset || 0); return new T(g.bin.buffer.slice(off, off + idx.count * T.BYTES_PER_ELEMENT)); })());
    assert.ok(E.left.p[0] > 0.3 && E.right.p[0] < -0.3, family + ': one each side');
    assert.ok(Math.abs(E.left.p[1] - E.right.p[1]) < 0.1, family + ': level');
    assert.ok(E.left.n[2] > 0.5 && E.right.n[2] > 0.5, family + ': facing forward');
    const look = { coat: ['#ff9f86', '#ad94ea'], markings: [], tail: 'curl', venus: [{ shape: 'teardrop', colour: '#ff9f86' }, { shape: 'waves', colour: '#ad94ea' }] };
    const V = prepareCreature(glb(family), family, look).pins.filter(p => p.name === 'venus');
    assert.equal(V.length, 2, family);
    assert.ok(V.every(p => p.bone !== FAMILIES[family].bones.head), family + ': on the ear, not the head');
    for (const shape of ['sprig', 'scallops']) assert.equal(prepareCreature(glb(family), family, { ...look, venus: [{ shape, colour: '#98cc86' }, { shape, colour: '#ffd866' }] }).pins.filter(p => p.name === 'venus').length, 2);
  }
});
