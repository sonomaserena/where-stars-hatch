// The felt fox (CH-04, D-096): his chart colours, marks, ear patterns, tails, curls, faces, trot and moves, from
// src/core/felt-fox.js; and the moments in the garden that bring them out.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FAMILIES, BUDLINGS, prepareCreature, creaturePose, makeTrail } from '../src/core/creatures.js';
import { curls, stitches, pace, MOODS, NF, CURLS, POUNCE, SWISH } from '../src/core/felt-fox.js';
import { FEELS } from '../src/core/feelings.js';
import { cleanChoices, settle, MOVES } from '../src/core/tryout.js';
import { expressions } from '../src/core/expressions.mjs';

const spec = FAMILIES.fox, B = spec.bones, bytes = () => new Uint8Array(readFileSync(new URL('../../assets/hatchlings/' + spec.file, import.meta.url)));
const PEACH = '#ff9f86', SAGE = '#98cc86', BUTTER = '#ffd866', LAV = '#ad94ea';
const look = (a, b, o = {}) => ({ coat: [a, b], tail: 'curl', markings: [], venus: [{ shape: 'teardrop', colour: a }, { shape: 'waves', colour: b }], ...o });
const mean = (P, want) => { const c = P.coat, s = [0, 0, 0]; let n = 0; for (let i = 0; i < c.zone.length; i++) if (want(c.zone[i], i)) { for (let j = 0; j < 3; j++) s[j] += c.col[i * 4 + j]; n++; } return s.map(x => x / n); };
const run = (seconds, each, trail = {}, from = 0) => { let p; for (let t = from; t < from + seconds; t += 1 / 60) p = creaturePose(B, { t, eyes: 1, trail, ...each(t - from) }); return p; };

test('without charts he is painted exactly as accepted, byte for byte', () => {
  const first = readFileSync(new URL('../../experiments/felt-fox/felt-fox.glb', import.meta.url)); assert.ok(first.equals(Buffer.from(bytes())));
  const P = prepareCreature(bytes(), 'fox').felt(), [r, g, b] = mean(P, z => z < 1.5 || z > 8.5); assert.ok(r > g + 90 && g > b + 50, 'burnt orange: ' + [r, g, b]);
  assert.deepEqual(P.sewn.map(m => m.k), ['moon'], 'the sheet’s crescent');
});

test('every pair stays an orange fox, and the second person has his bib', () => {
  const was = prepareCreature(bytes(), 'fox').felt();
  for (const c of [PEACH, SAGE, BUTTER, LAV]) { const [r, g, b] = mean(prepareCreature(bytes(), 'fox', look(c, c)).felt(), z => z < 1.5); assert.ok(r > g + 50 && g > b + 25, c + ' is still orange: ' + [r, g, b]); }
  const P = prepareCreature(bytes(), 'fox', look(SAGE, LAV)).felt(), bib = mean(P, z => z === 8); assert.ok(bib[2] > bib[1], 'a lavender bib: ' + bib);
  assert.deepEqual(mean(P, z => z === 5), mean(was, z => z === 5), 'his nose is always his own');
  const W = curls(P), V = curls(was), pale = w => { let n = 0; const s = [0, 0, 0]; for (let i = 0; i < w.count; i++) if (w.root[i * 3 + 2] < -1.5 && w.root[i * 3 + 1] < 0.7) { n++; for (let j = 0; j < 3; j++) s[j] += w.tone[i * 4 + j]; } return s.map(x => x / n); };
  assert.ok(pale(W).every((x, j) => Math.abs(x - pale(V)[j]) < 12), 'and so is the end of his tail');
});

test('you can see both people in him: the first person’s own colour runs through his curls and stitches their ear (D-097)', () => {
  const V = curls(prepareCreature(bytes(), 'fox').felt()), venus = (a, b) => [{ shape: 'sprig', colour: a }, { shape: 'scallops', colour: b }];
  const P = prepareCreature(bytes(), 'fox', look(LAV, PEACH, { venus: venus(LAV, PEACH), markings: [{ kind: 'crescent', colour: LAV }] })).felt(), W = curls(P);
  for (const k of ['root', 'shape', 'lie']) assert.ok(Buffer.from(W[k].buffer).equals(Buffer.from(V[k].buffer)), 'the same curls in the same places: ' + k);
  const lavender = w => { let n = 0; for (let i = 0; i < w.count; i++) if (w.tone[i * 4 + 2] > w.tone[i * 4 + 1] + 15) n++; return n / w.count; };
  assert.equal(lavender(V), 0, 'none without charts'); assert.ok(lavender(W) > 0.25 && lavender(W) < 0.5, 'lavender curls: ' + lavender(W));
  const Y = stitches(P); let left = 0, right = 0; for (let i = 0; i < Y.twist.length; i++) if (Y.col[i * 4 + 2] > Y.col[i * 4 + 1] + 15 && Y.pos[i * 3 + 1] > 1.7) { if (Y.pos[i * 3] > 0.2) left++; if (Y.pos[i * 3] < -0.2) right++; }
  assert.ok(left > 80 && !right, `a lavender sprig in the first person’s ear only: ${left}, ${right}`);
});

test('his Budling is dressed just as before, whatever the Hatchling wears', () => {
  const { coat, tint } = BUDLINGS.fox; assert.equal(coat.base, '#D99258'); assert.equal(coat.tip, '#FFF3DF'); assert.equal(coat.eye, '#3b2f4a'); assert.deepEqual(tint, { base: ['A', 0.3], belly: ['B', 0.3], muzzle: ['B', 0.18], inner: ['B', 0.3], rim: ['A', 0.2] });
});

test('his three tails: curled up over his back, sitting short, or swept round along the ground', () => {
  const p = tail => creaturePose(B, { t: 0, eyes: 1, reduced: true, tail }), up = q => B.tail.reduce((a, b) => a + q.turns[b][0], 0), side = q => B.tail.reduce((a, b) => a + Math.abs(q.turns[b][1]), 0), long = q => q.shifts.tail3[2];
  const [curl, short, sweep] = ['curl', 'short', 'sweep'].map(p); assert.ok(up(curl) > up(short) + 1 && up(sweep) < 0.4, `${up(curl)} ${up(short)} ${up(sweep)}`); assert.ok(side(sweep) > 1 && side(curl) < 0.2); assert.ok(long(short) > long(curl) + 0.08, 'the short one is short');
  assert.ok(creaturePose(B, { t: 0, asleep: true, eyes: 1, tail: 'short' }).shifts.tail3[2] > creaturePose(B, { t: 0, asleep: true, eyes: 1, tail: 'curl' }).shifts.tail3[2], 'and still short asleep');
});

test('each person’s Venus is stitched in the ear on their side, and a crescent and petals never overlap', () => {
  const kinds = l => l.map(kind => ({ kind, colour: SAGE })), felt = (shape, first, marks) => prepareCreature(bytes(), 'fox', look(BUTTER, LAV, { venus: [{ shape, colour: first }, { shape, colour: LAV }], markings: kinds(marks) })).felt();
  for (const shape of ['sprig', 'scallops', 'waves', 'teardrop']) {
    const Y = stitches(felt(shape, BUTTER, ['freckles', 'spots', 'crescent'])), Z = stitches(felt(shape, PEACH, ['freckles', 'spots', 'crescent']));
    assert.ok(Y.pos.every(Number.isFinite) && Y.nor.every(Number.isFinite), shape); assert.ok(Y.idx.reduce((a, b) => Math.max(a, b), 0) < Y.twist.length, shape);
    let changed = 0; for (let i = 0; i < Y.twist.length; i++) if ([0, 1, 2].some(j => Y.col[i * 4 + j] !== Z.col[i * 4 + j])) { changed++; assert.ok(Y.pos[i * 3] > 0.2 && Y.pos[i * 3 + 1] > 1.7, shape + ' is in his left ear'); }
    assert.ok(changed > 80, shape + ': ' + changed);
  }
  const S = felt('sprig', PEACH, ['spots', 'crescent']).sewn, moon = S.find(m => m.k === 'moon'), petals = S.filter(m => m.k === 'petal'); assert.equal(petals.length, 3);
  for (const m of petals) for (const p of m.p) for (const q of moon.p) assert.ok(Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) > 0.02, 'clear of the moon');
  assert.ok(prepareCreature(bytes(), 'fox', look(SAGE, LAV, { markings: kinds(['blush']) })).felt().rosy, 'rosier cheeks');
});

test('his curls: every one held by his bones, none standing in front of an eye', () => {
  const P = prepareCreature(bytes(), 'fox').felt(), W = curls(P); assert.equal(W.count, CURLS);
  for (let i = 0; i < W.count; i++) { let h = 0; for (let j = 0; j < 4; j++) { h += W.hold[i * 4 + j]; if (W.bone[i * 4 + j] >= P.bones.length) assert.fail('no such bone'); } if (h < 240 || h > 270) assert.fail('held: ' + h);
    for (const e of P.eyes) if (Math.hypot(W.root[i * 3] - e.at[0], W.root[i * 3 + 1] - e.at[1], W.root[i * 3 + 2] - e.at[2]) < 0.08) assert.fail('in front of his eye'); }
});

test('he can make all fourteen faces, and his eyebrows only show when he needs them', () => {
  assert.deepEqual(Object.keys(MOODS).sort(), Object.keys(expressions.companion).sort());
  const f = e => creaturePose(B, { t: 0.4, eyes: 1, reduced: true, expression: e }).face;
  for (const e of Object.keys(MOODS)) { const x = f(e); assert.ok(x.length === NF && x.every(Number.isFinite), e); }
  assert.ok(f('delighted')[10] > 0.5 && f('neutral')[10] === 0, 'open'); assert.ok(f('upset')[12] < 0 && f('neutral')[12] > 0, 'frown'); assert.ok(f('surprised')[13] > 0.5, 'an o'); assert.equal(f('neutral')[20], 0, 'no eyebrows at rest');
});

test('asleep he curls up under his tail; reduced motion stays still', () => {
  const nap = creaturePose(B, { t: 3, asleep: true, eyes: 1 }), bed = creaturePose(B, { t: 3, asleep: true, tucked: true, eyes: 1 }); assert.ok(nap.eyes < 0.2 && nap.nap === 1); assert.ok(bed.eyes < 0.2 && bed.nap === 0);
  const trail = makeTrail(); creaturePose(B, { t: 0, eyes: 1, trail }); assert.ok(creaturePose(B, { t: 1 / 60, asleep: true, eyes: 1, trail }).asleep < 0.1, 'he settles, never in one frame');
  const [a, b] = [1, 4.4].map(t => creaturePose(B, { t, moving: true, reduced: true, eyes: 1, cheer: 1, pounce: 1, swish: 1 })); for (const n of ['frontUpr.L', 'tail1', 'ear1.L', 'head']) assert.deepEqual(a.turns[n], b.turns[n], n);
});

test('his paws hold the ground at every speed the garden asks for', () => {
  for (const speed of [0.6, 0.95, 1.5, 1.9, 2.3, 3.6]) { const go = speed * B.unit, { f, duty, reach } = pace(go);
    assert.ok(Math.abs(2 * reach / (duty / f) - go) < go * 0.01, `${speed} m/s: a paw on the ground goes back as fast as he goes forward`); assert.ok(f <= 4.7 && duty > 0.2 && reach <= 0.47, `${speed}: ${f} strides a second, down for ${duty}, reaching ${reach}`); }
  const trail = {}; run(1, () => ({}), trail); const a = run(1 / 60, () => ({ moving: true, speed: 1.5 }), trail, 1); assert.ok(a.walk < 0.1, 'eases into a trot');
  const w = run(2, () => ({ moving: true, speed: 1.5, expression: 'upset' }), trail, 1.1); assert.ok(w.walk > 0.99 && w.face[12] < 0, 'and keeps his face as he goes');
});

test('his moves: a yawn, a happy hop, a pounce and a sweep of the tail, and nothing jumps between them', () => {
  const T = {}; let yawn = 0; for (let t = 0; t < 7; t += 1 / 60) { const p = creaturePose(B, { t, eyes: 1, trail: T, stretch: t > 1 ? Math.max(0, 2.6 - t) : 0 }); yawn = Math.max(yawn, p.face[10]); if (t > 6.5) assert.ok(p.face[10] < 0.02, 'and then it’s over'); } assert.ok(yawn > 0.6);
  const high = o => { const H = {}; let up = 0; for (let t = 0; t < 6; t += 1 / 60) up = Math.max(up, creaturePose(B, { t, eyes: 1, trail: H, ...o(t) }).air); return up; };
  assert.ok(high(t => ({ cheer: t - 0.5 })) > 0.5); assert.ok(high(t => ({ pounce: t - 0.5 })) > 0.5); assert.equal(high(t => ({ swish: t - 0.5 })), 0);
  // cut short, begun in the middle, one straight after another: no bone turns further in a frame than a quick movement takes it
  const J = {}; let last = null, worst = 0, who = ''; for (let t = 0; t < 30; t += 1 / 60) {
    const p = creaturePose(B, { t, eyes: 1, trail: J, pounce: t > 2 && t < 2 + POUNCE ? t - 2 : t > 8 && t < 10.2 ? 2.05 + t - 8 : null, swish: t > 12 && t < 12 + SWISH ? t - 12 : t > 19 && t < 21 ? t - 19 : null, stretch: t > 23 && t < 24.6 ? 24.6 - t : 0, expression: t > 27 && t < 29 ? 'proud' : null });
    const leaping = (t > 3.9 && t < 4.75) || (t > 7.95 && t < 8.75);   // (off the ground is as quick as he gets)
    if (last && !leaping) for (const n in p.turns) for (let j = 0; j < 3; j++) { const d = Math.abs(p.turns[n][j] - (last.turns[n]?.[j] ?? 0)); if (d > worst) { worst = d; who = n + ' at ' + t.toFixed(2); } } last = p; }
  assert.ok(worst < 0.25, `a jump of ${worst}: ${who}`);
});

test('the Test room offers his moves to him, and nobody else’s', () => {
  const pick = (family, move) => settle({ ...cleanChoices(null), family, move }).choices.move;
  for (const m of MOVES.fox) assert.equal(pick('fox', m), m); assert.equal(pick('fox', 'lounge'), ''); assert.equal(pick('bear', 'pounce'), ''); assert.equal(pick('bunny', 'swish'), '');
});

// ---------- the same moments, in the game itself ----------
import { natal } from '../src/core/chart.js';
import { createGame } from '../src/core/game.js';
import { newGarden } from '../src/core/save.js';
// synthetic births only
const WREN = { name: 'Wren', date: '1992-03-21', time: '06:40', place: { lat: 38.72, lon: -9.13, tz: 'Europe/Lisbon' } }, ROWAN = { name: 'Rowan', date: '1990-10-09', time: null, place: { lat: 43.65, lon: -79.38, tz: 'America/Toronto' } };
function evening(family = 'fox', quirks = []) {
  const now = Date.UTC(2026, 11, 9, 23), garden = newGarden(now); garden.visits = 5; garden.charts = { a: natal(WREN), b: natal(ROWAN), choice: {} }; garden.birth = { a: WREN, b: ROWAN };
  garden.hatched = { at: new Date(now).toISOString(), name: 'Pip', family, shownAs: family, felt: true };
  const g = createGame({ garden, now, seed: 3 }); garden.hatched.quirks = quirks; garden.angler.met = garden.birdsong.met = true;
  g.debug.visit.scene = null; Object.assign(g.debug.hatch, { mode: 'follow', asleep: false, stretch: 0 });
  return { g, h: g.debug.hatch, d: g.debug, play(s, input = {}) { const seen = []; for (let i = 0; i < s * 30; i++) { g.update(1 / 30, input); g.events.splice(0); const H = g.frame.hatchling; seen.push({ f: H.feeling, pounce: H.pounce, swish: H.swish }); } return seen; } };
}

test('in the garden: you stand about, he asks you to play, then his tail goes; off you go, and he comes', () => {
  assert.ok(FEELS.includes('fox')); const { d, h, play } = evening(); d.teleport(d.player.w.n); h.w.n = [...d.player.w.n];
  const s = play(22), leap = s.findIndex(x => x.pounce != null), sweep = s.findIndex(x => x.swish != null); assert.ok(leap > 0 && sweep > leap, `pounce ${leap}, sweep ${sweep}`);
  const off = play(2, { x: 0, y: 1 }).at(-1); assert.ok(off.pounce == null && off.swish == null);
  const bear = evening('bear'); bear.d.teleport(bear.d.player.w.n); assert.ok(bear.play(22).every(x => x.pounce == null && x.swish == null), 'the bear is just as he was');
});

test('in the garden: he leaps for your fingers, and being admired makes him bashful', () => {
  { const { g, d, h, play } = evening('fox', [{ kind: 'pounce', symbolic: true }]); h.w.n = [...d.player.w.n]; d.quirk('pounce'); if (h.q.phase === 'go') h.q.walk = 99; const s = play(4); assert.ok(s.some(x => x.f === 'mischievous')); g.act('quirk'); const r = play(2); assert.ok(r.some(x => x.pounce > 2 && x.pounce < 2.3), 'mid-leap'); assert.ok(r.some(x => x.f === 'delighted')); }
  { const { g, d, h, play } = evening(); h.w.n = [...d.player.w.n]; assert.ok(g.act('admire')); assert.ok(play(3).some(x => x.f === 'bashful')); }
});
