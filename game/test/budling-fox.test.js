// The Fox Budling in the garden (2.12, CH-34): the look and the poses Serena accepted in the studio, and what the garden adds.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { BUDLINGS, FAMILIES, prepareCreature, creaturePose, modelFor } from '../src/core/creatures.js';
import { joints, placed } from '../src/core/budling-bear.js';
import * as him from '../src/core/budling-fox.js';
import * as moves from '../src/core/budling-fox-pose.js';
import * as studio from '../../experiments/fox-budling/pose.js';
import { createGame } from '../src/core/game.js';
import { cleanChoices, gamesFor, movesOf, settle, tryoutGarden } from '../src/core/tryout.js';
import { buildDecor, dist, DOCK, RADIUS, groundRise, onWalkway } from '../src/core/world.js';
import { v } from '../src/core/math.js';

buildDecor();
const at = p => new Uint8Array(readFileSync(new URL('../../' + p, import.meta.url))), sha = b => createHash('sha256').update(b).digest('hex'), TAILS = ['sweep', 'short', 'curl'];
const spec = BUDLINGS.fox, B = spec.bones, model = at('assets/budlings/' + spec.file), look = { coat: ['#ad94ea', '#98cc86'], markings: [{ kind: 'crescent', colour: '#ad94ea' }], venus: [{ shape: 'waves', colour: '#ad94ea' }, { shape: 'scallops', colour: '#98cc86' }] };
const made = (more = {}) => prepareCreature(model.slice(), 'fox', { ...look, ...more }, 'budling'), prep = made({ tail: 'curl' }), P = prep.felt(), id = n => P.bones.findIndex(b => b.name === n);
const pose = s => creaturePose(B, { t: 0, eyes: 1, tail: 'curl', ...s });
const near = (a, b, why) => { const go = (p, q, k) => { if (typeof p === 'number') assert.ok(Math.abs(p - q) < 1e-9, `${why}${k}: ${p} / ${q}`); else if (p && typeof p === 'object') for (const i of new Set([...Object.keys(p), ...Object.keys(q || {})])) { if (i !== 'places') go(p[i], q?.[i], k + '.' + i); } else assert.equal(p, q, why + k); }; go(a, b, ''); };
const skinned = (c, J, keep) => { const out = []; for (let i = 0; i < c.zone.length; i++) { if (!keep(c.zone[i], c.jnt[i * 4])) continue; let q = [0, 0, 0]; for (let j = 0; j < 4; j++) { const w = c.wgt[i * 4 + j] / 255, k = c.jnt[i * 4 + j]; if (w) q = v.add(q, v.mul(placed(J[k], [0, 1, 2].map(a => c.pos[i * 3 + a] - P.bones[k].rest[a])), w)); } out.push(q); } return out; };

test('he is the model Serena approved, byte for byte, and the Hatchling’s file is untouched', () => {
  assert.equal(sha(model), spec.sha256); assert.equal(sha(at('experiments/fox-budling/fox-budling.glb')), spec.sha256);
  assert.equal(sha(at('assets/hatchlings/' + FAMILIES.fox.file)), FAMILIES.fox.sha256);
  assert.equal(modelFor('fox', 'budling').key, 'budling-fox'); assert.equal(modelFor('fox', 'bloom').stage, 'hatchling');
});
test('he holds himself exactly as he did in the studio', () => {
  const xyz = ([x, y, z]) => ({ x, y, z }); studio.rig(P.bones.map(b => ({ name: b.name, par: b.up, at: xyz(b.at), rest: xyz(b.rest) })));
  for (let t = 0; t < 9; t += 0.23) {
    for (const k of ['rest', 'look', 'stand', 'tall', 'hop', 'pounce', 'nap', 'stretch', 'swish', 'peek', 'carry']) near(moves[k](t), studio[k](t), `${k} at ${t.toFixed(2)}`);
    for (const m in moves.MOODS) if (m !== 'neutral') near(moves.mood(m, t, 1), studio.mood({ upset: 'pouty', surprised: 'startled' }[m] || m, t, 1), m);
    near(moves.walk(t / studio.STEP + 0.0037, t), studio.walk(t / studio.STEP + 0.0037, t), 'his trot, at the pace it was approved'); near(moves.lean(t / 9), studio.lean(t / 9), 'pat');
  }
  for (const [n, [want, own]] of Object.entries({ calm: [studio.look(2.3), pose({ t: 2.3 })], nap: [studio.nap(3), pose({ t: 3, asleep: true })], pounce: [studio.pounce(1.9), pose({ t: 1, pounce: 1.9 })], peek: [studio.peek(2.6), pose({ t: 1, peek: 2.6 })] })) {
    for (const b in own.turns) { const o = want[b] || {}, r = (o.r || [0, 0, 0]).slice(); r[0] += o.w || 0; if (b !== 'root') near(own.turns[b], r, `${n}, ${b}`); } near(own.face, want.f, n + ' face'); near(own.buds, want.bud, n + ' buds'); }
});
test('the only thing added to a studio pose is how far back a bud is laid, and only when his cheek comes down to it', () => {
  for (const s of [{}, { t: 1.5 }, { moving: true, speed: 1.155, t: 0.4 }, { swish: 2 }, { expression: 'happy' }, { cheer: 1 }]) assert.ok(Math.max(...pose(s).folds) < 0.5, JSON.stringify(s) + pose(s).folds);
  for (const s of [{ t: 3, asleep: true }, { pounce: 1.5 }]) assert.ok(Math.max(...pose(s).folds) > 0.5, JSON.stringify(s) + pose(s).folds);
  for (let t = 0; t < 7; t += 0.1) for (const s of [{ t, asleep: true }, { pounce: t }, { peek: t }]) { const f = pose(s).folds; assert.ok(f.every(x => x >= 0 && x <= 2.4001), f); }
});
test('his cords are drawn with fewer rings and never leave the line they were approved on', () => {
  const light = him.cords(P), full = him.cords(P, 0); assert.ok(light.idx.length < full.idx.length * 0.9, `lighter: ${light.idx.length} / ${full.idx.length}`);
  for (let i = 0; i < 3; i++) { const ends = Y => { let lo = 9, hi = -9; for (let j = i; j < Y.pos.length; j += 3) { lo = Math.min(lo, Y.pos[j]); hi = Math.max(hi, Y.pos[j]); } return [lo, hi]; }, a = ends(light), b = ends(full); assert.ok(Math.abs(a[0] - b[0]) < 0.006 && Math.abs(a[1] - b[1]) < 0.006); }
});
test('the two people’s colours are in him by the Hatchling’s own rule, and his mask, socks and pads stay his own', () => {
  const none = prepareCreature(model.slice(), 'fox', null, 'budling').felt(), other = made({ coat: ['#98cc86', '#ad94ea'] }).felt(), mean = (p, keep) => { const s = [0, 0, 0]; let n = 0; for (let i = 0; i < p.coat.zone.length; i++) if (keep(p.coat.zone[i])) { for (let j = 0; j < 3; j++) s[j] += p.coat.col[i * 4 + j]; n++; } return s.map(x => x / n); };
  for (const part of [z => z === 1, z => z === 8]) { assert.ok(v.len(v.sub(mean(P, part), mean(other, part))) > 3); assert.ok(v.len(v.sub(mean(P, part), mean(none, part))) < 90, 'a tint, not a dye'); }
  for (const z of [5, 11]) near(mean(P, k => k === z), mean(none, k => k === z), 'his own');
  const small = prepareCreature(at('assets/hatchlings/' + FAMILIES.fox.file), 'fox', { ...look, tail: 'curl' }).felt(); near(P.lean, small.lean, 'the same dyes as when he was small');
  assert.deepEqual(P.leaves.colours, [...other.leaves.colours].reverse()); assert.deepEqual(prep.buds, [], 'his buds are felt, so none are added'); assert.equal(P.leaves.hinge.length, 2); assert.ok(P.leaves.hinge[0].rest[0] > 0, 'the first person’s is on his own left');
});
test('his Moon marks are what his genetics say, and none without them', () => {
  const kinds = m => made({ markings: m }).felt().sewn.map(x => x.name), one = (k, both) => ({ kind: k, colour: '#ffd866', both });
  assert.deepEqual(kinds([]), []); assert.deepEqual(kinds([one('crescent')]), ['crescent']); assert.equal(kinds([one('spots')]).length, 4); assert.equal(kinds([one('freckles')]).length, 6); assert.equal(kinds([one('crescent'), one('spots')]).length, 4);
  assert.ok(made({ markings: [one('crescent', true)] }).felt().sewn[0].r > made({ markings: [one('crescent')] }).felt().sewn[0].r); assert.ok(made({ markings: [one('blush', true)] }).felt().rosy.by > made({ markings: [one('blush')] }).felt().rosy.by); assert.equal(P.rosy, null);
});
test('his curls keep clear of his eyes, his mouth and his marks', () => {
  const W = him.curls(P), [ex, ey] = P.X.eyeAt, m = P.sewn[0], q = m.p[m.p.length >> 1]; assert.ok(W.count > 33000, W.count);
  for (let i = 0; i < W.count; i++) { const [x, y, z] = W.root.subarray(i * 3, i * 3 + 3); if (y < 1.5) continue; assert.ok(!(z > 0.3 && Math.hypot((Math.abs(x) - ex) / 0.12, (y - ey) / 0.175) < 1), 'over an eye'); assert.ok(!(z > 0.3 && Math.hypot(x - q[0], y - q[1]) < m.r), 'over his moon'); }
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
  const trail = {}; let last, high = 0, least = 9; for (let i = 0; i < 60 * 9; i++) { const t = i / 60, p = pose({ t, trail, carry: t > 1 && t < 5 ? 1 : 0 }); if (p.held > 0) { if (last) assert.ok(v.len(v.sub(p.stone, last)) < 0.05, 'the stone jumps at ' + t); last = p.stone; high = Math.max(high, last[1]); least = Math.min(least, last[1]); } else last = null; }
  assert.ok(high > 0.6 && Math.abs(least - moves.pebble(B.unit)[1]) < 0.01, [high, least].join());
});
const STATES = { sit: {}, walk: { moving: true, speed: 0.14 }, run: { moving: true, speed: 1.9 }, nap: { asleep: true }, bed: { asleep: true, tucked: true }, carry: { carry: 1 }, peek: { peek: 2 }, rock: { rock: 2 }, cheer: { cheer: 1 }, pounce: { pounce: 1.5 }, tall: { tall: 1 }, spring: { spring: 0.9 }, glad: { expression: 'delighted' }, hurt: { expression: 'upset' } };
const BONES = Object.fromEntries(TAILS.map(tail => [tail, made({ tail }).felt().bones]));
test('nothing jumps when he goes from one thing to another, and held still he is still', () => {
  const worst = { d: 0, far: 0 }; for (const tail of TAILS) for (const a in STATES) for (const b in STATES) if (a !== b) {
    const trail = {}, bones = BONES[tail]; let last; for (let i = 0; i < 150; i++) { const t = i / 60, k = { peek: 'peek', rock: 'rock', cheer: 'cheer', pounce: 'pounce', tall: 'tall', spring: 'spring' }[b], p = pose({ t, tail, trail, ...(t < 1.2 ? STATES[a] : STATES[b]), ...(t >= 1.2 && k ? { [k]: t - 1.2 } : {}) }), J = joints(bones, p);
      if (last && t > 1.1) J.forEach((j, n) => { for (let e = 0; e < 3; e++) { const d = Math.acos(Math.min(1, v.dot(v.norm(j[e]), v.norm(last[n][e])))); if (d > worst.d) Object.assign(worst, { d, where: `${bones[n].name}, ${a} to ${b}, ${tail} at ${t.toFixed(2)}` }); } const far = v.len(v.sub(j[3], last[n][3])) / B.unit; if (far > worst.far) Object.assign(worst, { far, place: `${bones[n].name}, ${a} to ${b}, ${tail} at ${t.toFixed(2)}` }); }); last = J; } }
  assert.ok(worst.d < 0.5 && worst.far < 0.115, JSON.stringify(worst)); near(pose({ t: 1, reduced: true }).turns, pose({ t: 7, reduced: true }).turns, 'reduced motion');
});
test('every face in the Hearthspeech has one of his behind it', () => {
  const plain = pose({}).face; for (const m of ['happy', 'delighted', 'curious', 'sleepy', 'surprised', 'content', 'affectionate', 'mischievous', 'determined', 'bashful', 'confused', 'proud', 'upset']) assert.notDeepEqual(pose({ expression: m }).face, plain, m);
  assert.throws(() => pose({ expression: 'furious' }), RangeError);
});
// ---------- in the garden ----------
const grown = (extra = {}, still = false) => createGame({ ...tryoutGarden(cleanChoices({ family: 'fox', age: 'budling', evening: 'pause', ...extra })), reducedMotion: still });
// what the garden asks of him on this frame, as main.js passes it on, and where that puts each paw: [metres above the ground it stands on, the place on the planet]
const stepped = trail => g => {
  const H = g.frame.hatchling, h = g.debug.hatch, p = creaturePose(B, { t: H.t, eyes: 1, tail: 'curl', trail, moving: H.moving, speed: H.speed, asleep: H.asleep, pounce: H.pounce, swish: H.swish, cheer: H.cheer, carry: H.carry, peek: H.peek, nod: H.nod, tall: H.tall, spring: H.spring, expression: H.feeling || undefined }), J = joints(P.bones, p), up = h.w.n, f = h.w.f, side = v.cross(up, f);
  const paws = ['frontPaw.L', 'frontPaw.R', 'hindFoot.L', 'hindFoot.R'].map(n => { const k = id(n), sole = placed(J[k], [0, -P.bones[k].rest[1], 0]), q = v.mul(sole, 1 / B.unit), at = v.add(v.add(v.mul(up, RADIUS + h.lift + q[1]), v.mul(side, q[0])), v.mul(f, q[2])); return { up: v.len(at) - RADIUS, n: v.norm(at) }; });
  return { p, H, paws, lift: h.lift };
};
test('the garden’s clock for his hop and his pounce is his own', () => {
  const src = readFileSync(new URL('../src/core/game.js', import.meta.url), 'utf8'), n = x => x.toFixed(2); assert.ok(src.includes(`SPRING = { up: ${n(moves.SPRING.up)}, down: ${n(moves.SPRING.down)} }, LEAPS = { up: ${n(moves.LEAPS.up)}, down: ${n(moves.LEAPS.down)} }`));
});
test('up the tall step: he steps high, gathers himself, clears the edge and lands with all four paws on it, and comes down the same way', () => {
  const g = grown(), h = g.debug.hatch, look = stepped({}); assert.ok(g.tryGame('step'));
  let high = 0, gathered = 0, flights = 0, flying = false, least = 9, topped = 0, prev, quick = 0; const landed = [];
  for (let i = 0; i < 1500 && h.mode === 'play'; i++) { g.update(1 / 60, { x: 0, y: 0 }); const { H, paws } = look(g); if (H.tall != null) high++; if (H.spring != null && H.spring < 0.72) gathered++;
    assert.notEqual(g.frame.action?.id, 'play:feet', 'nobody has to push him'); const air = h.jump?.wait <= 0; if (air && !flying) flights++;
    for (const q of paws) if (onWalkway(q.n)) least = Math.min(least, q.up - groundRise(q.n));   // never through the boards
    if (!air && flying) landed.push(paws.map(q => [onWalkway(q.n), q.up])); flying = air; if (onWalkway(h.w.n) && !h.jump) topped++; if (prev && H.tall > 0.1) quick = Math.max(quick, dist(prev, h.w.n) * 60); prev = h.w.n; }
  assert.ok(high > 200 && gathered >= 34 && flights === 2 && topped > 100, [high, gathered, flights, topped].join()); assert.ok(quick < 0.03, 'his high steps cover as much ground as his paws do: ' + quick);
  assert.ok(least > -0.02, `a paw goes ${(-least).toFixed(3)} m into the boards`); assert.ok(landed[0].every(([on]) => on), 'all four on the walkway ' + JSON.stringify(landed[0])); assert.ok(landed[1].every(([on]) => !on), 'and all four off it again'); assert.equal(h.mode, 'follow');
});
test('onto the bench and the cushion he gathers first; with reduced motion he simply goes', () => {
  for (const still of [false, true]) { const g = grown({}, still), h = g.debug.hatch; assert.ok(g.tryGame('step')); let wait = 0; for (let i = 0; i < 1500 && h.mode === 'play'; i++) { g.update(1 / 60, { x: 0, y: 0 }); if (h.jump?.wait > 0) wait++; } assert.equal(wait > 0, !still); assert.equal(h.mode, 'follow'); }
});
test('grown, he fetches the pebble, carries it over slowly, sets it down and lets it roll to you', () => {
  const g = grown(), h = g.debug.hatch; assert.ok(g.tryGame('stone')); let carried = 0, quick = 0, least = 9, rolled = false, prev;
  for (let i = 0; i < 600 && h.mode === 'play'; i++) { g.update(0.05, { x: 0, y: 0 }); const H = g.frame.hatchling, s = g.frame.stone;
    if (H.carry) { carried++; if (prev) quick = Math.max(quick, dist(prev, h.w.n) / 0.05); prev = h.w.n; assert.ok(s, 'there is a pebble to carry'); } else prev = null;
    if (s) least = Math.min(least, dist(s.n, g.player.w.n)); if (g.frame.action?.id === 'play:roll') { rolled = true; g.act('play:roll'); } }
  assert.ok(carried > 40 && quick < 0.24 && rolled && least < 0.4, [carried, quick, rolled, least].join()); assert.equal(h.mode, 'follow'); assert.ok(!g.frame.stone);
});
test('the other games end by themselves, and change nothing about him', () => {
  for (const kind of ['hide', 'copy', 'pond']) { const g = grown(), h = g.debug.hatch, pages = JSON.stringify(g.garden.bond.pages), was = JSON.stringify(g.garden.hatched); assert.ok(g.tryGame(kind), kind);
    for (let n = 0; n < 700 && h.mode === 'play'; n++) { g.update(0.05, { x: 0, y: 0 }); assert.ok(!h.jump, kind); const a = g.frame.action?.id; if (a?.startsWith('play:')) g.act(a); }
    assert.equal(h.mode, 'follow', kind); assert.equal(JSON.stringify(g.garden.bond.pages), pages); assert.equal(JSON.stringify(g.garden.hatched), was, 'his age and what he was born with are as they were'); }
});
test('standing about with you, he asks you to play, sweeps his brush and looks round at his buds, one at a time', () => {
  const g = grown(), seen = {}; g.tryGame('copy'); for (let i = 0; i < 900 && g.debug.hatch.mode === 'play'; i++) g.update(1 / 60, { x: 0, y: 0 });
  for (let i = 0; i < 60 * 50; i++) { g.update(1 / 60, { x: 0, y: 0 }); const H = g.frame.hatchling, on = ['pounce', 'swish', 'peek'].filter(k => H[k] != null); assert.ok(on.length < 2, on.join()); on.forEach(k => seen[k] = 1); } assert.ok(seen.pounce && seen.swish && seen.peek, Object.keys(seen).join());
});
test('the Test room offers what he can do at each age', () => {
  const c = age => cleanChoices({ family: 'fox', age }); assert.deepEqual(gamesFor(c('budling')).map(x => x[0]).sort(), ['copy', 'hide', 'pond', 'step', 'stone']);
  assert.deepEqual(movesOf(c('budling')), ['cheer', 'stretch', 'pounce', 'swish', 'peek', 'carry', 'tall']); assert.deepEqual(movesOf(c('hatchling')), ['cheer', 'stretch', 'pounce', 'swish']); assert.equal(settle({ ...c('hatchling'), move: 'tall' }).choices.move, '');
});
test('when it’s your fingers he’s after he goes forward only while he’s off the ground, and lands where he meant to', () => {
  const g = createGame({ ...tryoutGarden(cleanChoices({ family: 'fox', age: 'budling', evening: 'pause' })), reducedMotion: false }), h = g.debug.hatch; g.tryGame('copy'); for (let i = 0; i < 900 && h.mode === 'play'; i++) g.update(1 / 60, { x: 0, y: 0 });
  g.debug.quirk('pounce'); for (let i = 0; i < 60 * 3; i++) g.update(1 / 60, { x: 0, y: 0 }); g.act('quirk'); assert.equal(h.q.phase, 'resolve'); const to = h.q.to, trail = {}; let prev = h.w.n, far = 0, high = 0, ran = 0;
  while (h.mode === 'quirk') { g.update(1 / 60, { x: 0, y: 0 }); const H = g.frame.hatchling; if (h.mode !== 'quirk') break; const p = creaturePose(B, { t: H.t, eyes: 1, trail, pounce: H.pounce, expression: H.feeling || undefined }), step = dist(prev, h.w.n); prev = h.w.n; if (H.speed > 0) { assert.equal(H.pounce, null, 'he runs up on his feet'); ran += step; } else if (step > 1e-6) { far += step; assert.ok(H.pounce > moves.LEAPS.up - 0.03 && H.pounce < moves.LEAPS.down + 0.03, 'he slides at ' + H.pounce); } high = Math.max(high, p.air); }
  assert.ok(ran > 0.3 && far > 0.1 && far < 0.27 && high > 0.5 && dist(prev, to) < 0.02, [ran, far, high, dist(prev, to)].join());
});
