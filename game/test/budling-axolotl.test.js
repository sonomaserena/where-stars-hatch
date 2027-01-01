// The Axolotl Budling in the garden (2.12, CH-32): the look and the poses Serena accepted in the studio, and what the garden adds.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { BUDLINGS, FAMILIES, prepareCreature, creaturePose, modelFor } from '../src/core/creatures.js';
import { joints, placed } from '../src/core/budling-bear.js';
import * as him from '../src/core/budling-axolotl.js';
import * as moves from '../src/core/budling-axolotl-pose.js';
import * as studio from '../../experiments/axolotl-budling/pose.js';
import { createGame } from '../src/core/game.js';
import { cleanChoices, gamesFor, movesOf, settle, tryoutGarden } from '../src/core/tryout.js';
import { buildDecor, dist } from '../src/core/world.js';
import { v } from '../src/core/math.js';

buildDecor();
const at = p => new Uint8Array(readFileSync(new URL('../../' + p, import.meta.url))), sha = b => createHash('sha256').update(b).digest('hex'), TAILS = ['sweep', 'short', 'curl'];
const spec = BUDLINGS.axolotl, B = spec.bones, model = at('assets/budlings/' + spec.file), look = { coat: ['#ad94ea', '#98cc86'], venus: [{ shape: 'waves', colour: '#ad94ea' }, { shape: 'scallops', colour: '#98cc86' }] };
const made = (more = {}) => prepareCreature(model.slice(), 'axolotl', { ...look, ...more }, 'budling'), prep = made({ tail: 'sweep' }), P = prep.felt(), id = n => P.bones.findIndex(b => b.name === n);
const pose = s => creaturePose(B, { t: 0, eyes: 1, tail: 'sweep', ...s });
const xyz = ([x, y, z]) => ({ x, y, z }), near = (a, b, why) => { const go = (p, q, k) => { if (typeof p === 'number') assert.ok(Math.abs(p - q) < 1e-9, `${why}${k}: ${p} / ${q}`); else if (p && typeof p === 'object') for (const i of new Set([...Object.keys(p), ...Object.keys(q || {})])) go(p[i], q?.[i], k + '.' + i); else assert.equal(p, q, why + k); }; go(a, b, ''); };
// the felt of some of his bones, as a pose leaves it: [[x, y, z], ...]
const skinned = (c, J, keep) => { const out = []; for (let i = 0; i < c.zone.length; i++) { if (!keep(c.zone[i], c.jnt[i * 4])) continue; let q = [0, 0, 0]; for (let j = 0; j < 4; j++) { const w = c.wgt[i * 4 + j] / 255, k = c.jnt[i * 4 + j]; if (w) q = v.add(q, v.mul(placed(J[k], [0, 1, 2].map(a => c.pos[i * 3 + a] - P.bones[k].rest[a])), w)); } out.push(q); } return out; };

test('he is the model Serena approved, byte for byte, and the Hatchling’s file is untouched', () => {
  assert.equal(sha(model), spec.sha256); assert.equal(sha(at('experiments/axolotl-budling/axolotl-budling.glb')), spec.sha256);
  assert.equal(sha(at('assets/hatchlings/' + FAMILIES.axolotl.file)), FAMILIES.axolotl.sha256);
  assert.equal(modelFor('axolotl', 'budling').key, 'budling-axolotl'); assert.equal(modelFor('axolotl', 'bloom').stage, 'hatchling');
});
test('he holds himself exactly as he did in the studio, with each of his fins', () => {
  for (const f of TAILS) { studio.rig(made({ tail: f }).felt().bones.map(b => ({ name: b.name, par: b.up, at: xyz(b.at), rest: xyz(b.rest) }))); moves.fin(f); studio.fin(f);
    for (let t = 0; t < 9; t += 0.61) {
      for (const k of ['look', 'rest', 'stand', 'nap', 'stretch', 'wiggle', 'flare', 'peek', 'paddle', 'carry']) near(moves[k](t), studio[k](t), `${f} ${k} at ${t}`);
      for (const m in moves.MOODS) if (m !== 'neutral') near(moves.mood(m, t, 1), studio.mood({ upset: 'pouty', surprised: 'startled' }[m] || m, t, 1), m);
      near(moves.walk(t / studio.STEP + 0.0037, t), studio.walk(t / studio.STEP + 0.0037, t), 'his step, at the pace it was approved');
    } }
});
test('he wears one fin, with everything sewn to it, and leaves the other two behind', () => {
  const all = {}; for (const tail of TAILS) { const p = made({ tail }).felt(), fins = new Set([...p.coat.zone].filter(z => him.petal(z) && z !== 3)); assert.equal(p.tail, tail); assert.equal(fins.size, 1); all[tail] = [...fins][0];
    assert.ok(p.coat.idx.every(i => i < p.coat.zone.length)); assert.deepEqual(p.bones[id('tail4')].rest.map(x => +x.toFixed(4)), p.X.tails[tail].bones[3].map(x => +x.toFixed(4))); }
  assert.equal(new Set(Object.values(all)).size, 3); assert.equal(made({ tail: 'plain' }).felt().tail, 'sweep');
});
test('his cords are drawn with fewer rings and never leave the line they were approved on', () => {
  const light = him.cords(P), full = him.cords(P, 0); assert.ok(light.idx.length < full.idx.length * 0.87, 'lighter');
  for (let i = 0; i < 3; i++) { const ends = Y => { let lo = 9, hi = -9; for (let j = i; j < Y.pos.length; j += 3) { lo = Math.min(lo, Y.pos[j]); hi = Math.max(hi, Y.pos[j]); } return [lo, hi]; }, a = ends(light), b = ends(full); assert.ok(Math.abs(a[0] - b[0]) < 0.006 && Math.abs(a[1] - b[1]) < 0.006); }
});
test('the two people’s colours are in him, each in their own places, and his cheeks stay his own', () => {
  const none = prepareCreature(model.slice(), 'axolotl', null, 'budling').felt(), other = made({ coat: ['#98cc86', '#ad94ea'] }).felt(), mean = (p, keep) => { const s = [0, 0, 0]; let n = 0; for (let i = 0; i < p.coat.zone.length; i++) if (keep(p.coat.zone[i])) { for (let j = 0; j < 3; j++) s[j] += p.coat.col[i * 4 + j]; n++; } return s.map(x => x / n); };
  for (const part of [z => z === 1, him.petal]) { assert.ok(v.len(v.sub(mean(P, part), mean(other, part))) > 3); assert.ok(v.len(v.sub(mean(P, part), mean(none, part))) < 90, 'a tint, not a dye'); }
  assert.deepEqual(P.leaves.colours, [...other.leaves.colours].reverse()); assert.deepEqual(prep.buds, [], 'his buds are felt, so none are added');
  const gold = p => p.leaves.side.some(s => s > 1); assert.ok(gold(none)); assert.ok(!gold(P)); assert.ok(gold(made({ motif: { aspect: 'opposition' } }).felt()));
});
test('whatever his pace, a paw that is down goes back exactly as fast as he goes forward', () => {
  for (const speed of [0.14, 0.6, 1.155, 1.9, 2.3]) {
    const go = speed * B.unit, trail = {}, J = []; for (let i = 0; i < 200; i++) { const p = pose({ t: i / 60, moving: true, speed, trail }); if (i > 60) J.push(joints(P.bones, p)); }
    for (const n of ['hindFoot.L', 'hindFoot.R', 'frontPaw.L', 'frontPaw.R']) {
      const k = id(n), low = Math.min(...J.map(j => j[k][3][1])); let run = 0, worst = 0, down = 0;
      for (let i = 1; i < J.length; i++) { const a = J[i - 1][k][3], b = J[i][k][3]; if (a[1] < low + 0.006 && b[1] < low + 0.006) { run += b[2] - a[2] + go / 60; worst = Math.max(worst, Math.abs(run)); down++; } else run = 0; }
      assert.ok(down > 2 && worst / B.unit < 0.026, `${n} at ${speed}: down ${down}, slips ${(worst / B.unit).toFixed(3)} m`);
    }
  }
});
test('the pebble lies between both paws, on the grass and in the air, standing or walking', () => {
  const half = [0.44, 0.17, 0.33].map(x => x * 0.23 * B.unit), L = id('frontPaw.L'), R = id('frontPaw.R');
  for (const s of [{ t: 0 }, { t: 1.4 }, { t: 0.5, moving: true, speed: 0.2 }, { t: 1.1, moving: true, speed: 0.2 }]) {
    const p = pose({ ...s, carry: 1 }), J = joints(P.bones, p); assert.equal(p.held, 1);
    for (const paw of [L, R]) { let gap = 9; for (const q of skinned(P.coat, J, (z, j) => j === paw)) { const d = v.sub(q, p.stone), r = Math.hypot(d[0] / half[0], d[1] / half[1], d[2] / half[2]); gap = Math.min(gap, v.len(d) * (1 - 1 / r)); }
      assert.ok(gap / B.unit < 0.012 && gap / B.unit > -0.036, `a paw is ${(gap / B.unit).toFixed(3)} m from the stone at ${JSON.stringify(s)}`); }
  }
  // picked up from where the game leaves it, and set down there again, with no jump on the way
  const trail = {}; let last, high = 0, least = 9; for (let i = 0; i < 60 * 9; i++) { const t = i / 60, p = pose({ t, trail, carry: t > 1 && t < 5 ? 1 : 0 }); if (p.held > 0) { if (last) assert.ok(v.len(v.sub(p.stone, last)) < 0.05, 'the stone jumps at ' + t); last = p.stone; high = Math.max(high, last[1]); least = Math.min(least, last[1]); } else last = null; }
  assert.ok(high > 0.6 && Math.abs(least - moves.pebble(B.unit)[1]) < 0.01, [high, least].join());
});
const STATES = { sit: {}, walk: { moving: true, speed: 0.14 }, run: { moving: true, speed: 1.9 }, nap: { asleep: true }, bed: { asleep: true, tucked: true }, carry: { carry: 1 }, peek: { peek: 2 }, flare: { flare: 1.6 }, rock: { rock: 2 }, cheer: { cheer: 1 }, paddle: { paddle: 3 }, glad: { expression: 'delighted' }, hurt: { expression: 'upset' } };
const BONES = Object.fromEntries(TAILS.map(tail => [tail, made({ tail }).felt().bones]));
test('nothing jumps when he goes from one thing to another, and held still he is still', () => {
  for (const tail of TAILS) for (const a in STATES) for (const b in STATES) if (a !== b) {
    const trail = {}, bones = BONES[tail]; let last; for (let i = 0; i < 150; i++) { const t = i / 60, p = pose({ t, tail, trail, ...(t < 1.2 ? STATES[a] : STATES[b]), ...(t >= 1.2 && b === 'peek' ? { peek: t - 1.2 } : {}) }), J = joints(bones, p);
      if (last && t > 1.1) J.forEach((j, k) => { for (let e = 0; e < 3; e++) { const d = Math.acos(Math.min(1, v.dot(v.norm(j[e]), v.norm(last[k][e])))); assert.ok(d < 0.5, `${bones[k].name}, ${a} to ${b}, ${tail}: ${d.toFixed(2)} at ${t.toFixed(2)}`); } const far = v.len(v.sub(j[3], last[k][3])) / B.unit; assert.ok(far < 0.115, `${bones[k].name}, ${a} to ${b}, ${tail}: ${far.toFixed(3)} m at ${t.toFixed(2)}`); }); last = J; } }
  near(pose({ t: 1, reduced: true }).turns, pose({ t: 7, reduced: true }).turns, 'reduced motion');
});
test('every face in the Hearthspeech has one of his behind it', () => {
  const plain = pose({}).face; for (const m of ['happy', 'delighted', 'curious', 'sleepy', 'surprised', 'content', 'affectionate', 'mischievous', 'determined', 'bashful', 'confused', 'proud', 'upset']) assert.notDeepEqual(pose({ expression: m }).face, plain, m);
  assert.throws(() => pose({ expression: 'furious' }), RangeError);
});
test('he keeps his paws down for every move he’s asked for: no hop, and nothing off the ground', () => {
  for (const s of [{ cheer: 0.6 }, { cheer: 1.2 }, { rock: 2 }, { flare: 1.5 }, { peek: 3 }, { lounge: true }, { pounce: 0.5 }, { stretch: 1 }]) { const p = pose(s); assert.equal(p.air, 0); assert.equal(p.turns.root[1] === undefined, false); assert.ok(Math.abs(p.shifts.root?.[1] || 0) < 1e-6, JSON.stringify(s)); }
});
const grown = (extra = {}) => createGame({ ...tryoutGarden(cleanChoices({ family: 'axolotl', age: 'budling', evening: 'pause', ...extra })), reducedMotion: false });
test('grown, he fetches the pebble, carries it over slowly, sets it down and lets it roll to you', () => {
  const g = grown(), h = g.debug.hatch; assert.equal(g.garden.hatched.stage, 'budling'); assert.ok(g.tryGame('stone'));
  let carried = 0, quick = 0, least = 9, rolled = false, prev;
  for (let i = 0; i < 600 && h.mode === 'play'; i++) { g.update(0.05, { x: 0, y: 0 }); const H = g.frame.hatchling, s = g.frame.stone; assert.equal(H.paw ?? null, null, 'no pat: the sheet gives him none');
    if (H.carry) { carried++; if (prev) quick = Math.max(quick, dist(prev, h.w.n) / 0.05); prev = h.w.n; assert.ok(s, 'there is a pebble to carry'); } else prev = null;
    if (s) least = Math.min(least, dist(s.n, g.player.w.n)); if (g.frame.action?.id === 'play:roll') { rolled = true; g.act('play:roll'); } }
  assert.ok(carried > 40 && quick < 0.24 && rolled && least < 0.4, [carried, quick, rolled, least].join()); assert.equal(h.mode, 'follow'); assert.ok(!g.frame.stone);
});
test('the other games end by themselves with no hop in them, and the tall step waits', () => {
  for (const kind of ['hide', 'copy', 'pond']) { const g = grown(), h = g.debug.hatch, pages = JSON.stringify(g.garden.bond.pages), was = JSON.stringify(g.garden.hatched); assert.ok(g.tryGame(kind), kind);
    for (let n = 0; n < 700 && h.mode === 'play'; n++) { g.update(0.05, { x: 0, y: 0 }); assert.ok(!h.jump, kind); const a = g.frame.action?.id; if (a?.startsWith('play:')) g.act(a); }
    assert.equal(h.mode, 'follow', kind); assert.equal(JSON.stringify(g.garden.bond.pages), pages); assert.equal(JSON.stringify(g.garden.hatched), was, 'his age and what he was born with are as they were'); }
  assert.equal(grown().tryGame('step'), false);
});
test('the Test room offers what he can do at each age, and no hop once he’s grown', () => {
  const c = age => cleanChoices({ family: 'axolotl', age }); assert.deepEqual(gamesFor(c('budling')).map(x => x[0]), ['hide', 'stone', 'copy', 'pond']);
  assert.deepEqual(movesOf(c('budling')), ['rock', 'stretch', 'flare', 'peek', 'carry', 'paddle']); assert.ok(movesOf(c('hatchling')).includes('cheer') && !movesOf(c('hatchling')).includes('paddle'));
  assert.equal(settle({ ...c('hatchling'), move: 'paddle' }).choices.move, '');
});
