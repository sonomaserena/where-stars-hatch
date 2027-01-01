// The Bear Budling in the garden (2.12, CH-30): the look and the poses Serena accepted in the studio, and what the garden adds.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { BUDLINGS, FAMILIES, prepareCreature, creaturePose, modelFor } from '../src/core/creatures.js';
import * as him from '../src/core/budling-bear.js';
import * as studio from '../../experiments/bear-budling/pose.js';
import { OWN, own, budlingBearCloth } from '../src/render/budling-bear.js';
import { bearCloth } from '../src/render/felt-bear.js';
import { createGame } from '../src/core/game.js';
import { cleanChoices, gamesFor, movesOf, settle, tryoutGarden } from '../src/core/tryout.js';
import { buildDecor, dist } from '../src/core/world.js';
import { v } from '../src/core/math.js';

buildDecor();
const at = p => new Uint8Array(readFileSync(new URL('../../' + p, import.meta.url))), sha = b => createHash('sha256').update(b).digest('hex');
const spec = BUDLINGS.bear, B = spec.bones, model = at('assets/budlings/' + spec.file), look = { coat: ['#ad94ea', '#98cc86'] };
const prep = prepareCreature(model.slice(), 'bear', look, 'budling'), P = prep.felt(), id = n => P.bones.findIndex(b => b.name === n);
const pose = s => creaturePose(B, { t: 0, eyes: 1, ...s });
const near = (a, b, why) => { const x = [], go = (p, q, k) => { if (typeof p === 'number') { if (Math.abs(p - q) > 1e-9) x.push(k + ': ' + p + ' / ' + q); } else if (p && typeof p === 'object') for (const i of new Set([...Object.keys(p), ...Object.keys(q || {})])) go(p[i], q?.[i], k + '.' + i); else if (p !== q) x.push(k); }; go(a, b, ''); assert.deepEqual(x.slice(0, 3), [], why); };

test('he is the model the studio approved, byte for byte, and the Hatchling’s file is untouched', () => {
  assert.equal(sha(model), spec.sha256); assert.equal(sha(at('experiments/bear-budling/bear-budling.glb')), spec.sha256);
  assert.equal(sha(at('assets/hatchlings/hatchling-bear-felt.glb')), FAMILIES.bear.sha256);
  assert.equal(modelFor('bear', 'budling').key, 'budling-bear'); assert.equal(modelFor('bear', 'bloom').stage, 'hatchling');
});
test('he holds himself exactly as he did in the studio', () => {
  for (let t = 0; t < 9; t += 0.37) {
    for (const k of ['look', 'belly', 'nap', 'stretch', 'pawpat', 'peek', 'carry']) near(him[k](t), studio[k](t), k + ' at ' + t);
    for (const m in him.MOODS) if (m !== 'neutral') near(him.mood(m, t, 1), studio.mood(m === 'upset' ? 'pouty' : m, t, 1), m);
    near(him.walk(t / studio.STEP + 0.0037, t), studio.walk(t / studio.STEP + 0.0037, t), 'his step, at the pace it was approved');
  }
});
test('his cloth is the Hatchling’s with his own numbers in it, and every one of them is still found', () => {
  const tools = { VERT: '', skin: () => '', air: () => '' }, whole = c => ['chin', 'WOOL_FS', 'YARN_FS', 'SHADE_FS'].map(k => c[k]).join('\n') + c.COAT_VS(21) + c.COAT_FS(P), his = budlingBearCloth(tools), was = whole(bearCloth(tools)), hit = new Set();
  const face = readFileSync(new URL('../src/render/felt-bear.js', import.meta.url), 'utf8'); own(was, i => hit.add(i)); own(face, i => hit.add(i));
  assert.deepEqual(OWN.filter((_, i) => !hit.has(i)).map(r => String(r[0])), []); assert.equal(his.like, 'bear'); assert.notEqual(whole(his), was);
  assert.match(his.COAT_FS(P), /\.360\*sqrt/);
});
test('the flecks are honey with a little of somebody’s colour in them, never the bare dye', () => {
  const grown = him.curls(P), loud = him.curls(P, undefined, 0.45, 0.25), sum = W => { const c = W.tint || W.col || W.rgb || W.colour; return c; };
  assert.ok(grown.count > 15000); assert.ok(him.STRANDS < 0.4 && him.SOAK > 0.5); assert.equal(grown.count, loud.count);
  if (sum(grown)) assert.notDeepEqual(sum(grown).slice(0, 999), sum(loud).slice(0, 999));
  // his leaves are theirs: one colour each
  assert.notDeepEqual(P.leaves.colours[0], P.leaves.colours[1]); assert.deepEqual(prep.buds, []);
});
test('whatever his pace, a paw that is down goes back exactly as fast as he goes forward', () => {
  for (const speed of [0.14, 0.6, 1.155, 1.9, 2.3]) {
    const go = speed * B.unit, trail = {}, J = []; for (let i = 0; i < 200; i++) { const p = pose({ t: i / 60, moving: true, speed, trail }); if (i > 60) J.push(him.joints(P.bones, p)); }
    for (const n of ['hindFoot.L', 'hindFoot.R', 'frontPaw.L', 'frontPaw.R']) {
      const k = id(n), low = Math.min(...J.map(j => j[k][3][1])); let run = 0, worst = 0, down = 0;
      for (let i = 1; i < J.length; i++) { const a = J[i - 1][k][3], b = J[i][k][3]; if (a[1] < low + 0.006 && b[1] < low + 0.006) { run += b[2] - a[2] + go / 60; worst = Math.max(worst, Math.abs(run)); down++; } else run = 0; }
      assert.ok(down > 2 && worst / B.unit < 0.026, `${n} at ${speed} slips ${(worst / B.unit).toFixed(3)} m`);
    }
  }
});
test('the pebble lies on both pads and against his front, standing or walking', () => {
  const c = P.coat, half = [0.44, 0.17, 0.33].map(x => x * 0.23 * B.unit);
  for (const s of [{ t: 0 }, { t: 0.7 }, { t: 1.4 }, { t: 0.5, moving: true, speed: 0.26 }, { t: 1.1, moving: true, speed: 0.26 }]) {
    const p = pose({ ...s, carry: 1 }), J = him.joints(P.bones, p), L = J[id('frontPaw.L')], o = him.placed([...L.slice(0, 3).map(v.norm), L[3]], prep.grip.p); assert.equal(p.held, 1);
    const gap = [9, 9];   // how far each paw's felt is from the stone: below 0 is pressed into it
    for (let i = 0; i < c.zone.length; i++) { if (c.zone[i] !== 9 && c.zone[i] !== 11) continue; let q = [0, 0, 0]; for (let j = 0; j < 4; j++) { const w = c.wgt[i * 4 + j] / 255; if (w) { const k = c.jnt[i * 4 + j]; q = v.add(q, v.mul(him.placed(J[k], [0, 1, 2].map(a => c.pos[i * 3 + a] - P.bones[k].rest[a])), w)); } }
      const d = v.sub(q, o), r = Math.hypot(d[0] / half[0], d[1] / half[1], d[2] / half[2]), g = v.len(d) * (1 - 1 / r), side = c.pos[i * 3] > 0 ? 0 : 1; gap[side] = Math.min(gap[side], g); }
    for (const g of gap) assert.ok(g / B.unit < 0.012 && g / B.unit > -0.026, 'a paw is ' + (g / B.unit).toFixed(3) + ' m from the stone at ' + JSON.stringify(s));
  }
});
test('nothing jumps when he goes from one thing to another, and held still he is still', () => {
  const states = { sit: {}, walk: { moving: true, speed: 0.14 }, run: { moving: true, speed: 1.9 }, nap: { asleep: true }, paw: { paw: 1 }, carry: { carry: 1 }, belly: { lounge: true }, peek: { peek: 2 }, glad: { expression: 'delighted' } };
  for (const a in states) for (const b in states) if (a !== b) {
    const trail = {}; let last; for (let i = 0; i < 150; i++) { const t = i / 60, p = pose({ t, trail, ...(t < 1.2 ? states[a] : states[b]) });
      if (last && t > 1.1) for (const n in p.turns) for (let k = 0; k < 3; k++) assert.ok(Math.abs(p.turns[n][k] - (last.turns[n]?.[k] || 0)) < 0.5, `${n}, ${a} to ${b}`); last = p; } }
  near(pose({ t: 1, reduced: true }).turns, pose({ t: 7, reduced: true }).turns, 'reduced motion');
});
test('his leaves stay as clear of his head as in the poses Serena approved', () => {
  const head = P.bones[id('head')].rest; for (const nod of [[9, 9], [-9, -9]]) { const a = pose({ nod }).turns.head, b = pose({}).turns.head; assert.ok(a[0] - b[0] <= 0.1801 && a[0] - b[0] >= -0.0401 && Math.abs(a[2] - b[2]) <= 0.1001); }
  assert.ok(head[1] > 1); for (const s of [{}, { moving: true, speed: 1.9 }, { asleep: true }, { carry: 1 }]) for (const b of pose(s).buds) assert.ok(b > -0.72 && b < 0.8, JSON.stringify(s));
});
const grown = (extra = {}) => createGame({ ...tryoutGarden(cleanChoices({ family: 'bear', age: 'budling', evening: 'pause', ...extra })), reducedMotion: false });
test('grown, he fetches the pebble, carries it over slowly, sets it down and pats it to you', () => {
  const g = grown(), h = g.debug.hatch; assert.equal(g.garden.hatched.stage, 'budling'); assert.ok(g.tryGame('stone'));
  let carried = 0, quick = 0, patted = false, least = 9, rolled = false, hop = 0, prev;
  for (let i = 0; i < 600 && h.mode === 'play'; i++) { g.update(0.05, { x: 0, y: 0 }); const H = g.frame.hatchling, s = g.frame.stone; hop = Math.max(hop, H.bounce ? 0 : h.lift);
    if (H.carry) { carried++; if (prev) quick = Math.max(quick, dist(prev, h.w.n) / 0.05); prev = h.w.n; assert.ok(s, 'there is a pebble to carry'); } else prev = null;
    if (H.paw != null) patted = true; if (s) least = Math.min(least, dist(s.n, g.player.w.n)); if (g.frame.action?.id === 'play:roll') { rolled = true; g.act('play:roll'); } }
  assert.ok(carried > 40 && quick < 0.3 && patted && rolled && least < 0.4, [carried, quick, patted, rolled, least].join()); assert.equal(h.mode, 'follow'); assert.ok(!g.frame.stone);
});
test('the other games end by themselves with no hop in them, and the tall step waits', () => {
  for (const kind of ['hide', 'copy', 'pond']) { const g = grown(), h = g.debug.hatch, pages = JSON.stringify(g.garden.bond.pages), was = JSON.stringify(g.garden.hatched); assert.ok(g.tryGame(kind), kind); let n = 0;
    for (; n < 700 && h.mode === 'play'; n++) { g.update(0.05, { x: 0, y: 0 }); assert.ok(!h.jump, kind); const a = g.frame.action?.id; if (a?.startsWith('play:')) g.act(a); }
    assert.equal(h.mode, 'follow', kind); assert.equal(JSON.stringify(g.garden.bond.pages), pages); assert.equal(JSON.stringify(g.garden.hatched), was, 'his age and what he was born with are as they were'); }
  assert.equal(grown().tryGame('step'), false);
  assert.ok(!createGame({ ...tryoutGarden(cleanChoices({ family: 'fox', age: 'budling', evening: 'pause' })) }).tryGame('stone'), 'the other three wait for models of their own');
});
test('the Test room offers what he can do at each age', () => {
  const c = (family, age) => cleanChoices({ family, age });
  assert.deepEqual(gamesFor(c('bear', 'budling')).map(x => x[0]), ['hide', 'stone', 'copy', 'pond']); assert.equal(gamesFor(c('bear', 'hatchling')).length, 5); assert.equal(gamesFor(c('fox', 'budling')).length, 0);
  assert.ok(movesOf(c('bear', 'budling')).includes('carry') && !movesOf(c('bear', 'hatchling')).includes('carry')); assert.equal(settle({ ...c('bear', 'hatchling'), move: 'peek' }).choices.move, '');
});
