// The felt bunny (CH-06, D-079): her chart colours, marks, ear patterns, tails, curls, faces and hop, from src/core/felt-bunny.js.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FAMILIES, prepareCreature, creaturePose, makeTrail } from '../src/core/creatures.js';
import { curls, stitches, hopTime, MOODS, NF } from '../src/core/felt-bunny.js';
import { expressions } from '../src/core/expressions.mjs';

const spec = FAMILIES.bunny, B = spec.bones, bytes = () => new Uint8Array(readFileSync(new URL('../../assets/hatchlings/' + spec.file, import.meta.url)));
const PEACH = '#ff9f86', SAGE = '#98cc86', BUTTER = '#ffd866', LAV = '#ad94ea';
const look = (a, b, o = {}) => ({ coat: [a, b], tail: 'short', markings: [], venus: [{ shape: 'waves', colour: a }, { shape: 'sprig', colour: b }], ...o });
const mean = (P, want) => { const c = P.coat, s = [0, 0, 0]; let n = 0; for (let i = 0; i < c.zone.length; i++) if (want(c.zone[i], i)) { for (let j = 0; j < 3; j++) s[j] += c.col[i * 4 + j]; n++; } return s.map(x => x / n); };

test('without charts she is painted exactly as approved, and wears the sheet’s teardrops and scallops', () => {
  const a = prepareCreature(bytes(), 'bunny').felt(), b = prepareCreature(bytes(), 'bunny', { coat: null, markings: [], tail: null }).felt(), first = readFileSync(new URL('../../experiments/felt-bunny/felt-bunny.glb', import.meta.url));
  assert.deepEqual(a.coat.col, b.coat.col); assert.ok(first.equals(Buffer.from(bytes())), 'the model Serena approved, byte for byte');
  const [r, g, bl] = mean(a, z => z < 0.5); assert.ok(r > g && g > bl && r - bl < 70, 'warm cream: ' + [r, g, bl]);
});

test('one person colours her coat, the other her ears and her front', () => {
  const P = prepareCreature(bytes(), 'bunny', look(SAGE, LAV)).felt(), coat = mean(P, z => z === 3), was = mean(prepareCreature(bytes(), 'bunny').felt(), z => z === 3), ear = mean(P, z => z === 4), c = P.coat;
  const front = mean(P, (z, i) => z === 1 && Math.abs(c.pos[i * 3]) < 0.12 && c.pos[i * 3 + 1] > 0.2 && c.pos[i * 3 + 1] < 0.6 && c.pos[i * 3 + 2] > 0.3 && Math.abs(c.nor[i * 3]) < 0.4);
  assert.ok(coat[1] - coat[0] > was[1] - was[0] + 10 && coat[1] > coat[2] + 15, 'a pale sage coat: ' + coat); assert.ok(ear[2] > ear[1] + 30, 'lavender ears: ' + ear); assert.ok(front[2] > front[1] + 5, 'a lavender front: ' + front);
});

test('her three tails: a pom-pom sitting short, on an upward curl, or at the end of a long sweep', () => {
  const pom = tail => { const { coat: c } = prepareCreature(bytes(), 'bunny', look(PEACH, SAGE, { tail })).felt(), p = [0, 0, 0]; let n = 0; for (let i = 0; i < c.zone.length; i++) if (c.zone[i] === 2) { for (let j = 0; j < 3; j++) p[j] += c.pos[i * 3 + j]; n++; } return { at: p.map(x => x / n), zones: new Set([...c.idx].map(i => c.zone[i])) }; };
  const short = pom('short'), curl = pom('curl'), sweep = pom('sweep');
  assert.ok(curl.at[1] > short.at[1] + 0.5, 'the curl lifts it'); assert.ok(Math.abs(sweep.at[0]) > 0.9 && sweep.at[1] < 0.4, 'the sweep lays it along the ground');
  assert.ok(!short.zones.has(6) && !short.zones.has(7) && curl.zones.has(6) && !curl.zones.has(7) && sweep.zones.has(7) && !sweep.zones.has(6), 'each with its own stalk');
});

test('each person’s Venus is stitched in the ear on their side, and every piece is real yarn', () => {
  const sewn = (shape, first) => stitches(prepareCreature(bytes(), 'bunny', look(BUTTER, LAV, { venus: [{ shape, colour: first }, { shape, colour: LAV }], markings: ['freckles', 'spots', 'crescent'].map(kind => ({ kind, colour: SAGE })) })).felt());
  for (const shape of ['sprig', 'scallops', 'waves', 'teardrop']) {
    const Y = sewn(shape, BUTTER), Z = sewn(shape, PEACH);
    assert.ok(Y.pos.every(Number.isFinite) && Y.nor.every(Number.isFinite), shape); assert.ok(Y.idx.reduce((a, b) => Math.max(a, b), 0) < Y.twist.length, shape);
    // change the first person's colour, and only the pattern in her own left ear changes
    let changed = 0; for (let i = 0; i < Y.twist.length; i++) if ([0, 1, 2].some(j => Y.col[i * 4 + j] !== Z.col[i * 4 + j])) { changed++; assert.ok(Y.pos[i * 3] > 0.2 && Y.pos[i * 3 + 1] > 1.9, shape + ' is in her left ear'); }
    assert.ok(changed > 100, shape + ': ' + changed);
  }
});

test('her curls: every one held by her bones, none standing in front of an eye', () => {
  const P = prepareCreature(bytes(), 'bunny').felt(), W = curls(P); assert.equal(W.count, 32000);
  for (let i = 0; i < W.count; i++) {
    let h = 0; for (let j = 0; j < 4; j++) { h += W.hold[i * 4 + j]; assert.ok(W.bone[i * 4 + j] < P.bones.length); } assert.ok(h > 240 && h < 270, 'held: ' + h);
    for (const e of P.eyes) assert.ok(Math.hypot(W.root[i * 3] - e.at[0], W.root[i * 3 + 1] - e.at[1], W.root[i * 3 + 2] - e.at[2]) > 0.08, 'clear of her eyes');
  }
});

test('she can make all fourteen faces: one eye winks, the mouth opens and frowns', () => {
  assert.deepEqual(Object.keys(MOODS).sort(), Object.keys(expressions.companion).sort());
  const f = e => creaturePose(B, { t: 0.4, eyes: 1, reduced: true, expression: e }).face;
  for (const e of Object.keys(MOODS)) { const x = f(e); assert.ok(x.length === NF && x.every(Number.isFinite), e); }
  assert.ok(f('delighted')[10] > 0.9 && f('neutral')[10] === 0, 'open'); assert.ok(f('upset')[12] < 0 && f('neutral')[12] > 0, 'frown'); assert.ok(f('surprised')[13] > 0.9, 'an o');
  const w = f('mischievous'); assert.ok(w[1] > 0.9 && w[6] < 0.1, 'a wink of her left eye');
});

test('asleep she loafs with her ears fallen forward, in bed she dozes sitting up; reduced motion stays still', () => {
  const nap = creaturePose(B, { t: 3, asleep: true, eyes: 1 }), bed = creaturePose(B, { t: 3, asleep: true, tucked: true, eyes: 1 });
  assert.ok(nap.shifts.head[1] < -0.35 && nap.eyes < 0.2 && nap.asleep === 1); assert.ok(bed.shifts.head[1] > -0.1 && bed.eyes < 0.2);
  assert.ok(nap.turns['ear1.L'][0] + nap.turns['ear2.L'][0] + nap.turns['ear3.L'][0] > 2 && Math.abs(nap.turns['ear1.L'][0] - nap.turns['ear1.R'][0]) < 0.01);
  const trail = makeTrail(); creaturePose(B, { t: 0, eyes: 1, trail }); assert.ok(creaturePose(B, { t: 1 / 60, asleep: true, eyes: 1, trail }).asleep < 0.1, 'she settles, never in one frame');
  const [a, b] = [1, 4.4].map(t => creaturePose(B, { t, moving: true, reduced: true, eyes: 1 })); for (const n of ['frontUpr.L', 'tail1', 'ear1.L', 'head']) assert.deepEqual(a.turns[n], b.turns[n], n);
});

test('she hops: planted while she’s on the ground, up once a hop, ears forward after landing, and she lands before she stops', () => {
  for (const speed of [0.6, 1.5, 2.3, 3.6]) {
    const trail = {}, dt = 1 / 60, T = hopTime(speed); let slipped = 0, high = 0, back = 0, forward = 0, last = null;
    for (let i = 0; i < 240; i++) {
      const t = i * dt, p = creaturePose(B, { t, eyes: 1, moving: true, speed, trail }), z = speed * t + (p.shifts.root?.[2] || 0) / B.unit;   // where her feet are in the garden
      if (t > 1.2) { if (last && p.air === 0 && last.air === 0) slipped = Math.max(slipped, Math.abs(z - last.z) / dt); high = Math.max(high, p.shifts.hips[1] / B.unit); back = Math.min(back, p.turns['ear1.L'][0]); forward = Math.max(forward, p.turns['ear3.L'][0]); }
      last = { z, air: p.air };
    }
    assert.ok(slipped < speed * 0.75, speed + ' m/s, feet slip at ' + slipped.toFixed(2)); assert.ok(high > 0.08 && high < 0.16, 'height ' + high); assert.ok(back < -0.6 && forward > 0.12, `ears ${back} ${forward}`); assert.ok(T >= 0.36 && T <= 1.1);
  }
  const trail = {}; let t = 0, p; for (; t < 2; t += 1 / 60) p = creaturePose(B, { t, eyes: 1, moving: true, speed: 1.5, trail }); while (p.air < 0.5) { t += 1 / 60; p = creaturePose(B, { t, eyes: 1, moving: true, speed: 1.5, trail }); }
  const drop = []; for (let i = 0; i < 90; i++) { t += 1 / 60; p = creaturePose(B, { t, eyes: 1, moving: false, trail }); drop.push(p.air); }
  assert.ok(drop[0] > 0.3, 'still in the air the moment the game stops her'); assert.ok(drop.slice(60).every(a => a === 0) && Math.abs(p.shifts.root?.[2] || 0) < 0.02, 'then down, and where the game has her');
});

test('a moving bunny keeps the sheet face through takeoff, flight and landing', () => {
  for (const expression of ['curious', 'happy', 'surprised', 'determined']) {
    for (let i = 0; i < 12; i++) {
      const t = hopTime(1.4) * i / 12, pose = opts => creaturePose(B, { t, speed: 1.4, ...opts });
      const moving = pose({ moving: true, expression }), hop = pose({ moving: true });
      assert.deepEqual(moving.face, pose({ expression }).face);
      assert.deepEqual(moving.turns, hop.turns);
      assert.equal(moving.air, hop.air);
    }
  }
});

test('surprise eases back to calm during a hop', () => {
  const trail = {}, at = (t, expression) => creaturePose(B, { t, expression, trail, moving: true }).face;
  const peak = at(0, 'surprised'), fading = at(0.08), calm = at(0.3);
  assert.notDeepEqual(peak, fading);
  assert.notDeepEqual(fading, calm);
  assert.deepEqual(calm, creaturePose(B, { t: 0.3, moving: true }).face);
});
