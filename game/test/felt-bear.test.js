// The felt bear (CH-05, D-095): his chart colours, marks, ear patterns, tails, curls, faces, step and moves, from
// src/core/felt-bear.js; and why he makes each face, from src/core/feelings.js.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FAMILIES, prepareCreature, creaturePose, makeTrail } from '../src/core/creatures.js';
import { curls, stitches, line, pace, patchAt, MOODS, NF, CURLS } from '../src/core/felt-bear.js';
import { FEELS, feeling, habitFace } from '../src/core/feelings.js';
import { cleanChoices, settle } from '../src/core/tryout.js';
import { expressions } from '../src/core/expressions.mjs';

const spec = FAMILIES.bear, B = spec.bones, bytes = () => new Uint8Array(readFileSync(new URL('../../assets/hatchlings/' + spec.file, import.meta.url)));
const PEACH = '#ff9f86', SAGE = '#98cc86', BUTTER = '#ffd866', LAV = '#ad94ea';
const look = (a, b, o = {}) => ({ coat: [a, b], tail: 'short', markings: [], venus: [{ shape: 'waves', colour: a }, { shape: 'sprig', colour: b }], ...o });
const mean = (P, want) => { const c = P.coat, s = [0, 0, 0]; let n = 0; for (let i = 0; i < c.zone.length; i++) if (want(c.zone[i], i)) { for (let j = 0; j < 3; j++) s[j] += c.col[i * 4 + j]; n++; } return s.map(x => x / n); };
const run = (seconds, each, trail = {}, from = 0) => { let p; for (let t = from; t < from + seconds; t += 1 / 60) p = creaturePose(B, { t, eyes: 1, trail, ...each(t - from) }); return p; };

test('without charts he is painted exactly as approved, and wears the sheet’s scallops and sprig', () => {
  const a = prepareCreature(bytes(), 'bear').felt(), b = prepareCreature(bytes(), 'bear', { coat: null, markings: [], tail: null }).felt(), first = readFileSync(new URL('../../experiments/felt-bear/felt-bear.glb', import.meta.url));
  assert.deepEqual(a.coat.col, b.coat.col); assert.ok(first.equals(Buffer.from(bytes())), 'the model Serena accepted, byte for byte');
  const [r, g, bl] = mean(a, z => z < 0.5); assert.ok(r > g + 60 && g > bl + 60, 'warm honey: ' + [r, g, bl]);
});

test('every pair stays a honey bear: one person leans his coat, the other fills his ears and his front', () => {
  for (const c of [PEACH, SAGE, BUTTER, LAV]) { const [r, g, b] = mean(prepareCreature(bytes(), 'bear', look(c, c)).felt(), z => z < 1.5); assert.ok(r > g + 45 && g > b + 25, c + ' is still honey: ' + [r, g, b]); }
  const P = prepareCreature(bytes(), 'bear', look(SAGE, LAV)).felt(), ear = mean(P, z => z === 4), was = prepareCreature(bytes(), 'bear').felt();
  assert.ok(ear[2] > ear[1] + 30 && ear[2] > ear[0], 'lavender ears: ' + ear); assert.ok(P.lean.belly[2] > P.lean.belly[1] * 1.2, 'a lavender front');
  assert.deepEqual(mean(P, z => z === 8), mean(was, z => z === 8), 'his muzzle is always his own'); assert.deepEqual(mean(P, z => z === 5), mean(was, z => z === 5), 'and his nose');
  // his loose wool is dyed with the felt it grows from
  const blue = felt => { const W = curls(felt, 4000), seen = []; for (let i = 0; i < W.count; i++) { const [x, y, z] = W.root.slice(i * 3, i * 3 + 3); if (patchAt(1, x, y, z, 0) < -0.05 && z > 0.3 && y > 0.45) seen.push(W.tone[i * 4 + 2] - W.tone[i * 4 + 1]); } return seen.reduce((a, b) => a + b, 0) / seen.length; };
  assert.ok(blue(P) > blue(was) + 20, `lavender wool on his front: ${blue(P)}, cream ${blue(was)}`);
});

test('you can see both people in him: the first person’s own colour runs through his curls and tints their lace (D-097)', () => {
  const blue = (c, i) => c[i * 4 + 2] > c[i * 4 + 1] + 15, moon = c => ({ markings: [{ kind: 'crescent', colour: c }], venus: [{ shape: 'sprig', colour: c }, { shape: 'scallops', colour: PEACH }] });
  const part = c => { const P = prepareCreature(bytes(), 'bear', look(c, PEACH, moon(c))).felt(), W = curls(P); let n = 0; for (let i = 0; i < W.count; i++) if (blue(W.tone, i)) n++; return [P, n / W.count]; };
  const [P, much] = part(LAV), [, none] = part(BUTTER); assert.ok(much > 0.2 && much < 0.5, 'lavender curls: ' + much); assert.ok(none < 0.01, 'and none in a butter bear: ' + none);
  const Y = stitches(P); let left = 0, right = 0; for (let i = 0; i < Y.twist.length; i++) if (blue(Y.col, i) && Y.pos[i * 3 + 1] > 1.7) { if (Y.pos[i * 3] > 0.2) left++; if (Y.pos[i * 3] < -0.2) right++; }
  assert.ok(left > 60 && !right, `a lavender sprig in the first person’s ear only: ${left}, ${right}`);
});

test('his three tails: a pom-pom sitting short, on an upward curl, or at the end of a long sweep', () => {
  const pom = tail => { const { coat: c } = prepareCreature(bytes(), 'bear', look(PEACH, SAGE, { tail })).felt(), p = [0, 0, 0]; let n = 0; for (let i = 0; i < c.zone.length; i++) if (c.zone[i] === 2) { for (let j = 0; j < 3; j++) p[j] += c.pos[i * 3 + j]; n++; } return { at: p.map(x => x / n), zones: new Set([...c.idx].map(i => c.zone[i])) }; };
  const short = pom('short'), curl = pom('curl'), sweep = pom('sweep');
  assert.ok(curl.at[1] > short.at[1] + 0.4, 'the curl lifts it'); assert.ok(Math.abs(sweep.at[0]) > 0.6 && sweep.at[1] < 0.4, 'the sweep lays it along the ground');
  assert.ok(!short.zones.has(6) && !short.zones.has(7) && curl.zones.has(6) && !curl.zones.has(7) && sweep.zones.has(7) && !sweep.zones.has(6), 'each with its own stalk');
});

test('each person’s Venus is stitched in the ear on their side, and a crescent and petals never overlap', () => {
  const kinds = l => l.map(kind => ({ kind, colour: SAGE })), felt = (shape, first, marks) => prepareCreature(bytes(), 'bear', look(BUTTER, LAV, { venus: [{ shape, colour: first }, { shape, colour: LAV }], markings: kinds(marks) })).felt();
  for (const shape of ['sprig', 'scallops', 'waves', 'teardrop']) {
    const Y = stitches(felt(shape, BUTTER, ['freckles', 'spots', 'crescent'])), Z = stitches(felt(shape, PEACH, ['freckles', 'spots', 'crescent']));
    assert.ok(Y.pos.every(Number.isFinite) && Y.nor.every(Number.isFinite), shape); assert.ok(Y.idx.reduce((a, b) => Math.max(a, b), 0) < Y.twist.length, shape);
    let changed = 0; for (let i = 0; i < Y.twist.length; i++) if ([0, 1, 2].some(j => Y.col[i * 4 + j] !== Z.col[i * 4 + j])) { changed++; assert.ok(Y.pos[i * 3] > 0.3 && Y.pos[i * 3 + 1] > 1.7, shape + ' is in his left ear'); }
    assert.ok(changed > 100, shape + ': ' + changed);
  }
  const S = felt('sprig', PEACH, ['spots', 'crescent']).sewn, moon = S.find(m => m.k === 'moon'), petals = S.filter(m => m.k === 'petal');
  assert.equal(petals.length, 3); for (const m of petals) for (const p of m.p) for (const q of moon.p) assert.ok(Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) > 0.02, 'clear of the moon');
  const L = line([[0, 0, 0], [0.1, 0, 0], [1, 0, 0]]); assert.ok(Math.abs(L.at(0.5)[0] - 0.5) < 0.02 && Math.abs(L.length - 1) < 0.01, 'thread runs at an even pace');
});

test('his curls: every one held by his bones, none standing in front of an eye', () => {
  const P = prepareCreature(bytes(), 'bear').felt(), W = curls(P); assert.equal(W.count, CURLS);
  for (let i = 0; i < W.count; i++) {
    let h = 0; for (let j = 0; j < 4; j++) { h += W.hold[i * 4 + j]; if (W.bone[i * 4 + j] >= P.bones.length) assert.fail('no such bone'); } if (h < 240 || h > 270) assert.fail('held: ' + h);
    for (const e of P.eyes) if (Math.hypot(W.root[i * 3] - e.at[0], W.root[i * 3 + 1] - e.at[1], W.root[i * 3 + 2] - e.at[2]) < 0.08) assert.fail('in front of his eye');
  }
  assert.ok(patchAt(1, 0, 0.7, 0.5, 0) < 0 && patchAt(1, 0, 0.7, -0.5, 0) > 0, 'the cream is on his front, not his back');
});

test('he can make all fourteen faces: one eye winks, the mouth opens and frowns, and his eyebrows help', () => {
  assert.deepEqual(Object.keys(MOODS).sort(), Object.keys(expressions.companion).sort());
  const f = e => creaturePose(B, { t: 0.4, eyes: 1, reduced: true, expression: e }).face;
  for (const e of Object.keys(MOODS)) { const x = f(e); assert.ok(x.length === NF && x.every(Number.isFinite), e); }
  assert.ok(f('delighted')[10] > 0.9 && f('neutral')[10] === 0, 'open'); assert.ok(f('upset')[12] < 0 && f('neutral')[12] > 0, 'frown'); assert.ok(f('surprised')[13] > 0.5, 'an o');
  const w = f('mischievous'); assert.ok(w[1] > 0.9 && w[6] < 0.1, 'a wink of his left eye'); assert.ok(f('determined')[19] > 0.3 && f('upset')[19] < 0, 'brows down when he means it, up when he minds');
});

test('asleep he curls up, in bed he dozes sitting up; reduced motion stays still', () => {
  const nap = creaturePose(B, { t: 3, asleep: true, eyes: 1 }), bed = creaturePose(B, { t: 3, asleep: true, tucked: true, eyes: 1 });
  assert.ok(nap.eyes < 0.2 && nap.asleep === 1 && nap.nap === 1); assert.ok(bed.shifts.head[1] > -0.1 && bed.eyes < 0.2 && bed.nap === 0);
  const trail = makeTrail(); creaturePose(B, { t: 0, eyes: 1, trail }); assert.ok(creaturePose(B, { t: 1 / 60, asleep: true, eyes: 1, trail }).asleep < 0.1, 'he settles, never in one frame');
  const [a, b] = [1, 4.4].map(t => creaturePose(B, { t, moving: true, reduced: true, eyes: 1, cheer: 1, rock: 1, paw: 1 })); for (const n of ['frontUpr.L', 'tail1', 'ear1.L', 'head']) assert.deepEqual(a.turns[n], b.turns[n], n);
});

test('his paws hold the ground at every speed the garden asks for', () => {
  for (const speed of [0.6, 0.95, 1.5, 1.9, 2.3, 3.6]) {
    const go = speed * B.unit, { f, duty, reach } = pace(go);
    assert.ok(Math.abs(2 * reach / (duty / f) - go) < go * 0.01, `${speed} m/s: a paw on the ground goes back as fast as he goes forward`);
    assert.ok(f <= 4 && duty > 0.2 && reach <= 0.47, `${speed}: ${f} strides a second, down for ${duty}, reaching ${reach}`);
  }
  // never bobs off the ground, sets off without a jolt, and keeps his face as he goes
  const trail = {}; run(1, () => ({}), trail); const a = run(1 / 60, () => ({ moving: true, speed: 1.5 }), trail, 1); assert.ok(a.walk < 0.1, 'eases into a walk');
  const w = run(2, () => ({ moving: true, speed: 1.5, expression: 'upset' }), trail, 1.1); assert.ok(w.walk > 0.99 && w.face[12] < 0 && w.air === 0);
});

test('his moves: a stretch with a yawn, a happy hop, a sway, a paw pat and sitting back, each easing in and out', () => {
  const still = run(6, () => ({}));
  const mouth = [], T = {}; for (let t = 0; t < 7; t += 1 / 60) mouth.push(creaturePose(B, { t, eyes: 1, trail: T, stretch: t > 1 ? Math.max(0, 1.6 - (t - 1)) : 0 }).face[13]);
  assert.ok(Math.max(...mouth) > 0.7 && mouth.at(-1) < 0.02, 'a yawn, and then it’s over');
  let up = 0; const H = {}; for (let t = 0; t < 4; t += 1 / 60) { const p = creaturePose(B, { t, eyes: 1, trail: H, cheer: t - 0.5 }); up = Math.max(up, p.air); } assert.ok(up > 0.5, 'off the ground');
  const S = {}; let sway = 0; for (let t = 0; t < 6; t += 1 / 60) sway = Math.max(sway, Math.abs((creaturePose(B, { t, eyes: 1, trail: S, rock: t - 0.5 }).turns.head || [0, 0, 0])[2])); assert.ok(sway > 0.03, 'he leans');
  const paw = run(1.2, t => ({ paw: t })), sat = run(3, () => ({ lounge: true })); assert.ok(paw.turns['frontUpr.L'][0] < -0.5, 'his paw is up'); assert.ok(sat.turns['hindUpr.L'][0] !== still.turns['hindUpr.L'][0], 'his feet come forward');
  // nothing jumps: no bone turns further in one frame than a quick movement would take it
  const J = {}; let last = null, worst = 0; for (let t = 0; t < 24; t += 1 / 60) {
    const p = creaturePose(B, { t, eyes: 1, trail: J, paw: t > 2 && t < 4.6 ? t - 2 : null, lounge: t > 7 && t < 10, moving: t > 10 && t < 13, speed: 1.5, stretch: t > 14 && t < 15.6 ? 15.6 - t : 0, expression: t > 20 && t < 22 ? 'proud' : null });
    if (last && !(t > 9.9 && t < 13.6)) for (const n in p.turns) for (let j = 0; j < 3; j++) worst = Math.max(worst, Math.abs(p.turns[n][j] - (last.turns[n]?.[j] ?? 0))); last = p; }
  assert.ok(worst < 0.25, 'a jump of ' + worst);
});

test('there is a moment in the garden for every one of his faces, and it passes', () => {
  assert.ok(FEELS.includes('bear'));
  const seen = new Set([null]), at = s => { const f = feeling({ mode: 'follow', ...s }); assert.ok(f === null || MOODS[f], f); seen.add(f); return f; };
  assert.equal(at({}), null, 'an ordinary moment is a calm one');
  assert.equal(at({ croak: 0.5 }), 'surprised'); assert.equal(at({ croak: 2 }), 'confused'); assert.equal(at({ croak: 9 }), null);
  assert.equal(at({ mode: 'bench', snag: 1 }), 'upset'); assert.equal(at({ mode: 'bench', snag: 8 }), null, 'he never sulks for long');
  assert.equal(at({ mode: 'apple', eating: true }), 'happy'); assert.equal(at({ ate: 3 }), 'content'); assert.equal(at({ mode: 'apple', sniffing: true }), 'curious'); assert.equal(at({ woke: 1 }), 'happy'); assert.equal(at({ woke: -1 }), null, 'still stretching');
  assert.equal(at({ mode: 'bench', beside: 2 }), 'content'); assert.equal(at({ mode: 'bench', beside: 8 }), 'affectionate'); assert.equal(at({ mode: 'bench', beside: 20 }), null);
  assert.equal(at({ mode: 'admire', admired: { t: 1, before: 0 } }), 'bashful'); assert.equal(at({ mode: 'admire', admired: { t: 1, before: 5 } }), 'proud');
  for (const kind of ['showoff', 'circles', 'chatter', 'preen', 'pounce', 'tiptoe', 'stillness', 'zoomies', 'staring', 'digging']) for (const done of [false, true]) for (let t = 0; t < 9; t += 0.1) { const f = habitFace(kind, t, done); assert.ok(MOODS[f], kind); seen.add(f); }
  for (const f of Object.keys(MOODS)) if (!['neutral', 'sleepy'].includes(f)) assert.ok(seen.has(f), 'nothing calls for ' + f);   // (calm is the rest of the time; sleepy is his drowsy walk home)
  const awake = creaturePose(B, { t: 2, eyes: 1 }), sleepy = creaturePose(B, { t: 2, eyes: 1, drowsy: true }); assert.ok(sleepy.eyes < awake.eyes - 0.2, 'drowsy on the way home');
});

test('the Test room offers his moves to him, and to nobody who lacks them', () => {
  const pick = (family, move) => settle({ ...cleanChoices(null), family, move }).choices.move;
  for (const m of ['cheer', 'rock', 'stretch', 'paw', 'lounge']) assert.equal(pick('bear', m), m);
  assert.equal(pick('axolotl', 'stretch'), 'stretch'); assert.equal(pick('axolotl', 'paw'), ''); assert.equal(pick('bunny', 'cheer'), '');
});

// ---------- the same moments, in the game itself ----------
import { natal } from '../src/core/chart.js';
import { createGame } from '../src/core/game.js';
import { newGarden } from '../src/core/save.js';
import { DOCK } from '../src/core/world.js';
// synthetic births only
const WREN = { name: 'Wren', date: '1992-03-21', time: '06:40', place: { lat: 38.72, lon: -9.13, tz: 'Europe/Lisbon' } }, ROWAN = { name: 'Rowan', date: '1990-10-09', time: null, place: { lat: 43.65, lon: -79.38, tz: 'America/Toronto' } };
function evening(family = 'bear', quirks = [], reducedMotion = false, fishing = false) {
  const now = Date.UTC(2026, 11, 9, 23), garden = newGarden(now); garden.visits = 5; garden.charts = { a: natal(WREN), b: natal(ROWAN), choice: {} }; garden.birth = { a: WREN, b: ROWAN };
  garden.hatched = { at: new Date(now).toISOString(), name: 'Pip', family, shownAs: family, felt: true };
  const g = createGame({ garden, now, seed: 3, reducedMotion, ...(fishing ? { season: 'summer', hour: 18.5 } : {}) }); garden.hatched.quirks = quirks; garden.angler.met = garden.birdsong.met = true;
  g.debug.visit.scene = null; Object.assign(g.debug.hatch, { mode: 'follow', asleep: false, stretch: 0 });
  return { g, h: g.debug.hatch, d: g.debug, play(s, input = {}) { const seen = []; for (let i = 0; i < s * 30; i++) { g.update(1 / 30, input); g.events.splice(0); const H = g.frame.hatchling; seen.push({ f: H.feeling, paw: H.paw, lounge: H.lounge, mode: H.mode }); } return seen; } };
}
const faces = seen => [...new Set(seen.map(s => s.f).filter(Boolean))];

test('in the garden: you stand about, and he pats for you to look, then sits back; off you go, and he’s up', () => {
  const { g, d, h, play } = evening(); d.teleport(d.player.w.n); h.w.n = [...d.player.w.n];
  const s = play(20), pat = s.findIndex(x => x.paw != null), sat = s.findIndex(x => x.lounge);
  assert.ok(pat > 0 && sat > pat, `pat ${pat}, sat ${sat}`); assert.ok(play(2, { x: 0, y: 1 }).at(-1).lounge === false);
  const other = evening('bunny'); other.d.teleport(other.d.player.w.n); const o = other.play(20); assert.ok(o.every(x => !x.lounge && x.paw == null && x.f === null), 'the bunny is just as she was');
});

for (const family of ['bear', 'bunny', 'axolotl']) test(family + ': waking, admiring, habits, frog, bench and snag in play', () => {
  const here = () => evening(family);
  { const { g, h, play } = here(); Object.assign(h, { mode: 'waiting', asleep: true }); g.debug.teleport(h.w.n); g.tap('hatchling'); const s = play(12); assert.notEqual(h.mode, 'waiting'); assert.ok(faces(s).includes('happy'), 'woken: ' + faces(s)); assert.ok(s.slice(0, family === 'bear' ? 120 : family === 'axolotl' ? 105 : 40).every(x => x.f === null), 'not until he’s stretched'); }
  { const { g, d, h, play } = here(); h.w.n = [...d.player.w.n]; assert.ok(g.act('admire')); assert.deepEqual(faces(play(3)), ['bashful']); play(6); for (let i = 0; i < 3; i++) { g.act('admire'); play(7); } g.act('admire'); assert.ok(faces(play(3)).includes('proud'), 'used to you now'); }
  for (const kind of ['showoff', 'circles', 'chatter', 'preen', 'pounce', 'tiptoe', 'zoomies', 'staring', 'digging']) {
    const { g, d, h, play } = evening(family, [{ kind, symbolic: true }]); h.w.n = [...d.player.w.n]; d.quirk(kind); if (h.q.phase === 'go') { h.q.walk = 99; }
    const s = play(4); assert.ok(faces(s).length, kind); g.act('quirk'); const r = play(3); assert.ok(faces(r).length, kind + ' answered'); if (family === 'bear' && kind === 'digging') assert.ok(r.some(x => x.paw != null), 'pats the earth back down');
  }
  { const { d, h, play } = here(); d.teleport(DOCK.at(0.95, -1.3)); h.w.n = DOCK.at(0.95, -1.3); d.visit.hour = 20.5; d.frog.croakT = 99; const s = play(6); assert.ok(faces(s).includes('surprised') && faces(s).includes('confused'), 'the frog: ' + faces(s)); }
  { const { g, d, h, play } = here(); d.angler.madeRoom = true; d.angler.activity = 'pause'; h.croakAt = d.visit.time; d.teleport(DOCK.at(...DOCK.lookSpot)); h.w.n = [...d.player.w.n]; play(5); g.tap('bench'); const s = play(26);
    assert.equal(d.player.mode, 'sitting'); assert.equal(h.mode, 'bench'); assert.ok(faces(s).includes('content') && faces(s).includes('affectionate'), 'beside you: ' + faces(s)); assert.equal(s.at(-1).f, null, 'and then he’s calm'); }
  { const { g, d, h, play } = evening(family, [], false, true); d.angler.madeRoom = true; d.angler.activity = 'snag'; h.croakAt = d.visit.time; d.teleport(DOCK.at(...DOCK.lookSpot)); h.w.n = [...d.player.w.n]; g.tap('bench'); const s = play(20); assert.ok(faces(s).includes('upset'), 'the Angler’s line: ' + faces(s)); assert.ok(s.filter(x => x.f === 'upset').length < 5 * 30, 'he never minds for long'); }
});

for (const family of ['bunny', 'axolotl']) test(family + ' answers the short wake and hill lamp, then settles', () => {
  const { g, h, d, play } = evening(family, [], true);
  Object.assign(h, { mode: 'waiting', asleep: true });
  d.teleport(h.w.n);
  g.tap('hatchling');
  const wake = play(6);
  assert.equal(wake[55].f, 'happy');
  assert.equal(wake.at(-1).f, null);
  Object.assign(h, { mode: 'lead', leadT: 0 });
  const lamp = play(6);
  assert.equal(lamp[0].f, 'curious');
  assert.equal(lamp.at(-1).f, null);
});
