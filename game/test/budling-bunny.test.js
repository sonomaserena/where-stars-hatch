// The Bunny Budling in the garden (2.12, CH-28): the look and the poses Serena accepted in the studio, and what the garden adds.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { BUDLINGS, FAMILIES, prepareCreature, creaturePose, modelFor } from '../src/core/creatures.js';
import { joints, placed } from '../src/core/budling-bear.js';
import * as her from '../src/core/budling-bunny.js';
import * as moves from '../src/core/budling-bunny-pose.js';
import * as studio from '../../experiments/bunny-budling/pose.js';
import { hopTime } from '../src/core/felt-bunny.js';
import { createGame } from '../src/core/game.js';
import { cleanChoices, gamesFor, movesOf, settle, tryoutGarden } from '../src/core/tryout.js';
import { PLAN } from '../src/core/cottagePlan.js';
import { buildDecor, COTTAGE, dist, RADIUS, groundRise, onWalkway } from '../src/core/world.js';
import { v } from '../src/core/math.js';

buildDecor();
const at = p => new Uint8Array(readFileSync(new URL('../../' + p, import.meta.url))), sha = b => createHash('sha256').update(b).digest('hex'), TAILS = ['short', 'curl', 'sweep'];
const spec = BUDLINGS.bunny, B = spec.bones, model = at('assets/budlings/' + spec.file), look = { coat: ['#ad94ea', '#98cc86'], markings: [{ kind: 'crescent', colour: '#ad94ea' }], venus: [{ shape: 'waves', colour: '#ad94ea' }, { shape: 'scallops', colour: '#98cc86' }] };
const made = (more = {}) => prepareCreature(model.slice(), 'bunny', { ...look, ...more }, 'budling'), prep = made({ tail: 'short' }), P = prep.felt(), id = n => P.bones.findIndex(b => b.name === n);
const pose = s => creaturePose(B, { t: 0, eyes: 1, tail: 'short', ...s });
const near = (a, b, why) => { const go = (p, q, k) => { if (typeof p === 'number') assert.ok(Math.abs(p - q) < 1e-9, `${why}${k}: ${p} / ${q}`); else if (p && typeof p === 'object') for (const i of new Set([...Object.keys(p), ...Object.keys(q || {})])) { if (i !== 'places') go(p[i], q?.[i], k + '.' + i); } else assert.equal(p, q, why + k); }; go(a, b, ''); };
const skinned = (c, J, keep) => { const out = []; for (let i = 0; i < c.zone.length; i++) { if (!keep(c.zone[i], c.jnt[i * 4])) continue; let q = [0, 0, 0]; for (let j = 0; j < 4; j++) { const w = c.wgt[i * 4 + j] / 255, k = c.jnt[i * 4 + j]; if (w) q = v.add(q, v.mul(placed(J[k], [0, 1, 2].map(a => c.pos[i * 3 + a] - P.bones[k].rest[a])), w)); } out.push(q); } return out; };

// how far into her felt something goes: measured from the nearest bit of it, in her own units, with that part of her held still
const main = i => { let b = 0; for (let j = 1; j < 4; j++) if (P.coat.wgt[i * 4 + j] > P.coat.wgt[i * 4 + b]) b = j; return P.coat.jnt[i * 4 + b]; };
const patch = (bone, zone) => { const b = id(bone), c = P.coat, out = []; let n = 0; for (let i = 0; i < c.zone.length; i++) if (c.zone[i] === zone && main(i) === b && n++ % 4 === 0) out.push({ p: [0, 1, 2].map(a => c.pos[i * 3 + a] - P.bones[b].rest[a]), n: v.norm([0, 1, 2].map(a => c.nor[i * 3 + a])) }); return { b, out }; };
const some = (names, every) => { let n = 0; return (z, j) => names.includes(P.bones[j].name) && n++ % every === 0; };
const into = (J, T, Q) => { const M = J[T.b]; let most = -9; for (const q of Q) { const d = v.sub(q, M[3]), l = [0, 1, 2].map(a => v.dot(d, M[a]) / v.dot(M[a], M[a])); let bd = 1e9, near; for (const t of T.out) { const e = (t.p[0] - l[0]) ** 2 + (t.p[1] - l[1]) ** 2 + (t.p[2] - l[2]) ** 2; if (e < bd) { bd = e; near = t; } } most = Math.max(most, v.dot(v.sub(near.p, l), near.n)); } return most; };
const CHEEK = patch('head', 0), BODY = patch('chest', 1), EARS = ['L', 'R'].flatMap(s => [2, 3, 4].map(i => `ear${i}.${s}`)), PAWS = ['frontPaw.L', 'frontPaw.R'];
const ears = J => skinned(P.coat, J, some(EARS, 16)), paws = J => skinned(P.coat, J, some(PAWS, 8));

test('she is the model Serena approved, byte for byte, and the Hatchling’s file is untouched', () => {
  assert.equal(sha(model), spec.sha256); assert.equal(sha(at('experiments/bunny-budling/bunny-budling.glb')), spec.sha256);
  assert.equal(sha(at('assets/hatchlings/' + FAMILIES.bunny.file)), FAMILIES.bunny.sha256);
  assert.equal(modelFor('bunny', 'budling').key, 'budling-bunny'); assert.equal(modelFor('bunny', 'bloom').stage, 'hatchling');
  assert.ok(Math.abs(prep.scale * (spec.bounds.top - spec.bounds.floor) - 0.62 * 1.25) < 1e-9, 'a quarter bigger than she was'); assert.ok(Math.abs(B.unit * prep.scale - 1) < 1e-3);
});
test('she holds herself exactly as she did in the studio', () => {
  const xyz = ([x, y, z]) => ({ x, y, z }); studio.rig(P.bones.map(b => ({ name: b.name, par: b.up, at: xyz(b.at), rest: xyz(b.rest) })));
  for (const tail of TAILS) { studio.wearTail(tail); moves.wearTail(tail);
    for (let t = 0; t < 9; t += 0.37) {
      for (const k of ['rest', 'look', 'stand', 'tall', 'hop', 'loaf', 'nap', 'stretch', 'twitch', 'peek', 'carry']) near(moves.finish(moves[k](t)), studio.finish(studio[k](t)), `${k} at ${t.toFixed(2)}`);
      for (const m in moves.MOODS) if (m !== 'neutral') near(moves.finish(moves.mood(m, t, 1)), studio.finish(studio.mood({ upset: 'pouty', surprised: 'startled' }[m] || m, t, 1)), m);
      near(moves.pat(t / 9), studio.pat(t / 9), 'pat');
    } }
  studio.wearTail('short'); moves.wearTail('short');
  for (const [n, [want, own]] of Object.entries({ calm: [studio.look(2.3), { t: 2.3 }], nap: [studio.nap(3), { t: 3, asleep: true }], loaf: [studio.loaf(3), { t: 3, lounge: true }], tall: [studio.tall(1.3), { t: 1, tall: 1.3 }] })) { const w = studio.finish(want), p = pose(own);
    for (const b in p.turns) { const o = w[b] || {}, r = (o.r || [0, 0, 0]).slice(); r[0] += o.w || 0; if (b !== 'root') near(p.turns[b], r, `${n}, ${b}`); } near(p.face, w.f, n + ' face'); near(p.buds, w.bud, n + ' buds'); }
});
test('her cords are drawn with fewer rings and never leave the line they were approved on', () => {
  const light = her.cords(P), full = her.cords(P, 0); assert.ok(light.idx.length < full.idx.length * 0.9, `lighter: ${light.idx.length} / ${full.idx.length}`);
  for (let i = 0; i < 3; i++) { const ends = Y => { let lo = 9, hi = -9; for (let j = i; j < Y.pos.length; j += 3) { lo = Math.min(lo, Y.pos[j]); hi = Math.max(hi, Y.pos[j]); } return [lo, hi]; }, a = ends(light), b = ends(full); assert.ok(Math.abs(a[0] - b[0]) < 0.006 && Math.abs(a[1] - b[1]) < 0.006, [a, b].join()); }
});
test('the two people’s colours are in her by the Hatchling’s own rule, and her nose stays her own', () => {
  const none = prepareCreature(model.slice(), 'bunny', null, 'budling').felt(), other = made({ coat: ['#98cc86', '#ad94ea'] }).felt(), mean = (p, keep) => { const s = [0, 0, 0]; let n = 0; for (let i = 0; i < p.coat.zone.length; i++) if (keep(i, p.coat.zone[i])) { for (let j = 0; j < 3; j++) s[j] += p.coat.col[i * 4 + j]; n++; } return s.map(x => x / n); };
  const front = i => P.coat.zone[i] === 1 && P.coat.pos[i * 3 + 2] > 0.5 && Math.abs(P.coat.pos[i * 3]) < 0.3 && P.coat.pos[i * 3 + 1] < 1.1, crown = (i, z) => z === 0;
  for (const part of [crown, front]) { assert.ok(v.len(v.sub(mean(P, part), mean(other, part))) > 3); assert.ok(v.len(v.sub(mean(P, part), mean(none, part))) < 90, 'a tint, not a dye'); }
  near(mean(P, (i, z) => z === 5), mean(none, (i, z) => z === 5), 'her own');
  const small = prepareCreature(at('assets/hatchlings/' + FAMILIES.bunny.file), 'bunny', { ...look, tail: 'short' }).felt(); near(P.dyes, small.lean, 'the same dyes as when she was small'); for (let j = 0; j < 3; j++) assert.ok(Math.abs(P.lean.inner[j] - 1) < Math.abs(small.lean.inner[j] - 1) * 0.5, 'worn softly enough that her ears stay rosy');
  assert.deepEqual(P.leaves.colours, [...other.leaves.colours].reverse()); assert.deepEqual(prep.buds, [], 'her buds are felt, so none are added'); assert.ok(P.leaves.hinge[0].rest[0] > 0, 'the first person’s is on her own left');
});
test('each tail Mars can give her is one tail', () => {
  const zones = tail => new Set([...made({ tail }).felt().coat.idx].map(i => P.coat.zone[i])); for (const [t, six, seven] of [['short', false, false], ['plain', false, false], ['curl', true, false], ['sweep', false, true]]) { const z = zones(t); assert.ok(z.has(2), t); assert.equal(z.has(6), six, t); assert.equal(z.has(7), seven, t); }
});
test('her Moon marks are what her genetics say, and none without them', () => {
  const kinds = m => made({ markings: m }).felt().sewn.map(x => x.name), one = (k, both) => ({ kind: k, colour: '#ffd866', both });
  assert.deepEqual(kinds([]), []); assert.deepEqual(kinds([one('crescent')]), ['crescent']); assert.equal(kinds([one('spots')]).length, 4); assert.equal(kinds([one('freckles')]).length, 14); assert.equal(kinds([one('crescent'), one('spots')]).length, 2);
  assert.ok(made({ markings: [one('crescent', true)] }).felt().sewn[0].r > made({ markings: [one('crescent')] }).felt().sewn[0].r); assert.ok(made({ markings: [one('blush', true)] }).felt().rosy.by > made({ markings: [one('blush')] }).felt().rosy.by); assert.equal(P.rosy, null);
});
test('her curls keep clear of her eyes, her mouth and her marks', () => {
  const W = her.curls(P), [ex, ey] = P.X.eyeAt, m = P.sewn[0], q = m.p[m.p.length >> 1]; assert.ok(W.count > 33000, W.count);
  for (let i = 0; i < W.count; i++) { const [x, y, z] = W.root.subarray(i * 3, i * 3 + 3); if (y < 1.5) continue; assert.ok(!(z > 0.5 && Math.hypot((Math.abs(x) - ex) / 0.13, (y - ey) / 0.195) < 1), 'over an eye'); assert.ok(!(z > 0.5 && Math.hypot(x - q[0], y - q[1]) < m.r), 'over her moon'); }
});
// ---------- her ears ----------
const DEEP = 0.115;   // by this same measure the hop Serena accepted in the studio puts an ear .13 into the wool of her cheek
test('whatever she does her ears hang clear of her body, her paws and the ground, and only brush her cheeks', () => {
  const worst = { cheek: -9, body: -9, low: 9 }, run = (name, s, from, to, step) => { for (let t = from; t < to; t += step) { const J = joints(P.bones, pose({ t, ...s(t) })), q = ears(J), c = into(J, CHEEK, q), b = into(J, BODY, q), l = Math.min(...q.map(x => x[1])); if (c > worst.cheek) Object.assign(worst, { cheek: c, where: name }); worst.body = Math.max(worst.body, b); if (l < worst.low) Object.assign(worst, { low: l, lies: name }); } };
  run('sit', () => ({}), 0, 6, 0.5); run('nap', () => ({ asleep: true }), 0, 3, 1); run('bed', () => ({ asleep: true, tucked: true }), 0, 2, 1); run('loaf', () => ({ lounge: true }), 0, 7, 0.9); run('ears', t => ({ twitch: t }), 0, 6.2, 0.3); run('peek', t => ({ peek: t }), 0, 6.2, 0.4); run('cheer', t => ({ cheer: t }), 0, 1.3, 0.1); run('tall', t => ({ tall: t }), 0, 4, 0.4); run('carry', () => ({ carry: 1 }), 0, 3, 1);
  for (const speed of [0.14, 0.6, 1.9]) run('at ' + speed, () => ({ moving: true, speed }), 0, 1, 0.11); for (const m in moves.MOODS) run(m, () => ({ expression: m }), 0.2, 1, 0.5);
  assert.ok(worst.cheek < DEEP && worst.body < 0 && worst.low > -0.02, JSON.stringify(worst));
});
test('each ear moves on its own, and both fall to wherever down is', () => {
  const J = s => joints(P.bones, pose(s)), tip = (j, s) => j[id('ear4.' + s)][3]; let apart = 0; for (let t = 0.3; t < 5.5; t += 0.1) { const a = J({ t: 1, twitch: t }), rest = J({ t: 1 }); apart = Math.max(apart, Math.abs(v.len(v.sub(tip(a, 'L'), tip(rest, 'L'))) - v.len(v.sub(tip(a, 'R'), tip(rest, 'R'))))); } assert.ok(apart > 0.3, 'one lifts while the other hangs: ' + apart);
  for (const s of [{ nod: [0, 0, 0.14] }, { nod: [0, 0, -0.14] }]) { const a = J({ t: 1, ...s }); for (const e of ['L', 'R']) { const r = a[id('ear1.' + e)][3], q = tip(a, e); assert.ok(r[1] - q[1] > 0.5 && Math.hypot(r[0] - q[0], r[2] - q[2]) < 0.8 * (r[1] - q[1]), 'it hangs'); } }
  const tr = { root: 0.3, tip: 0.4, tail: 0, tailTip: 0, eyes: 1 }, left = J({ t: 1, trail: tr }), still = J({ t: 1 }); assert.ok(v.len(v.sub(tip(left, 'L'), tip(still, 'L'))) > 0.03, 'they swing after a turn');
});
// what she does over a while, thirty times a second
const over = (f, long, look) => { const trail = {}; for (let i = 0; i < long * 30; i++) { const t = i / 30, p = pose({ t, trail, ...f(t) }); look(p, t, i); } };
test('from a stretch to sleep, and from a paw held to her face, she always sits down in between', () => {
  const yawn = from => t => (t < from ? 0 : Math.max(0, from + 1.6 - t)), sat = joints(P.bones, pose({ t: 1 })), WRIST = id('frontPaw.R'), HEAD = id('head');
  for (const [name, f, from] of [['asleep as she starts', t => ({ stretch: yawn(1)(t), asleep: t > 1.2 }), 1], ['in the middle', t => ({ stretch: yawn(1)(t), asleep: t > 3 }), 1], ['near the end', t => ({ stretch: yawn(1)(t), asleep: t > 5.4 }), 1], ['bashful', t => ({ expression: t < 2 ? 'bashful' : undefined, asleep: t > 2 }), 2]]) {
    let deep = -9, up = 0, lay = false, first = null; over(f, 10, (p, t, i) => { if (t < from) return; const J = joints(P.bones, p); if (i % 3 === 0) deep = Math.max(deep, into(J, CHEEK, paws(J)), into(J, CHEEK, ears(J))); if (p.asleep > 0 && first == null) { first = t; up = Math.max(v.len(v.sub(J[WRIST][3], sat[WRIST][3])), Math.abs(J[HEAD][3][1] - sat[HEAD][3][1])); } if (p.asleep === 1) lay = true; });
    assert.ok(lay, name + ': she does go to sleep'); assert.ok(up < 0.2, `${name}: sitting when she starts to lie down, not ${up.toFixed(2)} away`); assert.ok(deep < 0.1, `${name}: ${deep.toFixed(2)} into her cheek`);
  }
  let deep = -9, both = 0; over(t => ({ asleep: t < 2, stretch: yawn(2)(t) }), 9, (p, t, i) => { if (i % 3) return; const J = joints(P.bones, p); deep = Math.max(deep, into(J, CHEEK, paws(J))); if (p.asleep > 0 && p.face[10] > 0.2) both++; }); assert.ok(deep < 0.1 && !both, 'and from sleep to a stretch: ' + deep);
});
test('whatever her pace, a paw that is down goes back exactly as fast as she goes forward', () => {
  for (const speed of [0.14, 0.32, 0.6, 1.155, 1.9, 2.3]) {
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
test('going along she is only ever off the ground as long as a thing that high should be, and never stands in it', () => {
  for (const speed of [0.14, 0.32, 0.6, 1.155, 1.9, 2.3]) { const g = moves.pace(speed * B.unit), up = g.a / g.f, high = g.high / B.unit; assert.ok(Math.abs(9.8 * up * up / 8 - high) < 1e-4 && up < 0.2 && high < 0.05, [speed, up, high].join()); assert.ok(g.down.every(d => d > 0.25));
    let low = 9; over(() => ({ moving: true, speed }), 2, (p, t) => { if (t > 1) { const J = joints(P.bones, p); low = Math.min(low, ...skinned(P.coat, J, some(['hindFoot.L', 'frontPaw.R'], 6)).map(q => q[1])); } }); assert.ok(low / B.unit > -0.008, `${speed}: ${(low / B.unit).toFixed(3)} m`); }
  const air = Math.sqrt(8 * moves.SPRING.high / B.unit / 9.8); let was = 0, n = 0, top = 0; for (let t = 0; t < 1.6; t += 1 / 240) { const y = pose({ t: 1, cheer: t }).shifts.root[1] / B.unit; if (y > 0.002) n++; top = Math.max(top, y); was = y; } assert.ok(Math.abs(n / 240 - air) < 0.02 && top < 0.16 && was < 0.002, [n / 240, air, top].join());
});
// Serena, January 1, 2027: it looked like walking. At a walk she took three flat steps a second and rose 3 cm, where the Hatchling takes two hops and rises 12
test('going along she hops, as plainly as she did when she was small: gathers, pushes off with both hind feet, is caught by her forepaws, and brings her hind feet in after', () => {
  const ids = ['frontPaw.L', 'frontPaw.R', 'hindFoot.L', 'hindFoot.R', 'hips', 'ear4.L', 'head'].map(id), all = skinned(P.coat, joints(P.bones, pose({})), some(P.bones.map(b => b.name), 1)).length;
  for (const speed of [0.3, 0.6, 1.155, 1.4, 2, 2.3]) {
    const g = moves.pace(speed * B.unit), N = 48, trail = {}, rows = []; assert.ok(g.f < 2.8 && g.f < 1.15 / hopTime(speed), `${speed}: ${g.f.toFixed(2)} hops a second`);
    let t = 0; const step = dt => pose({ t: t += dt, moving: true, speed, trail }); for (let i = 0; i < 90; i++) step(1 / 60); for (let i = 0, was = 1; i < 900; i++) { const y = step(1 / 400).shifts.root[1]; if (y > 0 && was === 0) break; was = y; }
    let low = 9; for (let i = 0; i < N; i++) { const p = step(1 / g.f / N), J = joints(P.bones, p); rows.push({ air: p.shifts.root[1] > 0.004, q: ids.map(k => J[k][3]) }); if (i % 4 === 0) low = Math.min(low, ...skinned(P.coat, J, some(P.bones.map(b => b.name), 9)).map(q => q[1])); }
    const col = (k, e) => rows.map(r => r.q[k][e]), range = a => Math.max(...a) - Math.min(...a), floor = ids.map((_, k) => Math.min(...col(k, 1))), down = (k, i) => rows[i].q[k][1] < floor[k] + 0.02, lands = k => rows.findIndex((_, i) => i > 2 && down(k, i) && !down(k, i - 1));
    assert.ok(range(col(4, 1)) / B.unit > 0.075 && range(col(4, 1)) / B.unit < 0.12, `${speed}: she rises ${(range(col(4, 1)) / B.unit).toFixed(3)} m`);
    for (const [l, r] of [[0, 1], [2, 3]]) for (const { q } of rows) assert.ok(Math.abs(q[l][1] - q[r][1]) < 0.01 && Math.abs(q[l][2] - q[r][2]) < 0.01, 'paws go in pairs');
    assert.ok(rows.some((r, i) => r.air && [0, 2].every(k => r.q[k][1] > floor[k] + 0.25)), `${speed}: all four are off the ground together`);
    assert.ok(lands(0) > 0 && lands(2) - lands(0) >= N * 0.1, `${speed}: forepaws at ${lands(0)}, then hind feet at ${lands(2)}`); assert.ok(rows.filter((_, i) => down(0, i) && down(2, i)).length > N * 0.08, 'she gathers on all four');
    const ear = rows.map(r => r.q[5][2] - r.q[6][2]); assert.ok(range(ear) > 0.5, 'her ears follow: ' + range(ear)); assert.ok(low / B.unit > -0.009, `${speed}: no part of her goes ${(-low / B.unit).toFixed(3)} m into the ground`);
  } assert.ok(all > 1000);
});
test('stopped anywhere in a hop she lands, keeps the paws that are down where they are, and is sitting within a second', () => {
  const ids = ['frontPaw.L', 'hindFoot.L', 'hips'].map(id), sat = ids.map(k => joints(P.bones, pose({}))[k][3][1]); let slip = 0, jump = 0, late = 0, end = 0;
  for (const speed of [0.6, 1.4, 2]) for (let s = 0; s < 12; s++) { const trail = {}, stop = 90 + s * 4; let last, run = [0, 0]; for (let i = 0; i < stop + 90; i++) { const moving = i < stop, p = pose({ t: i / 60, trail, moving, speed: moving ? speed : 0 }); if (i < stop - 1) continue; const q = ids.map(k => joints(P.bones, p)[k][3]);
    if (last) { for (const e of [0, 1]) { if (q[e][1] < sat[e] + 0.006 && last[e][1] < sat[e] + 0.006) { run[e] += Math.abs(q[e][2] - last[e][2]); slip = Math.max(slip, run[e] / B.unit); } else run[e] = 0; } const d = v.len(v.sub(q[2], last[2])) / B.unit; jump = Math.max(jump, d); if (d > 0.0006) end = Math.max(end, (i - stop) / 60); if (p.shifts.root[1] > 0.004) late = Math.max(late, (i - stop) / 60); } last = q; } }
  assert.ok(slip < 0.03 && jump < 0.025 && late < 0.21 && end < 1, JSON.stringify({ slip, jump, late, end }));
});
const STATES = { sit: {}, walk: { moving: true, speed: 0.14 }, run: { moving: true, speed: 1.9 }, nap: { asleep: true }, bed: { asleep: true, tucked: true }, loaf: { lounge: true }, carry: { carry: 1 }, peek: { peek: 2 }, twitch: { twitch: 2 }, cheer: { cheer: 1 }, tall: { tall: 1 }, spring: { spring: 0.95 }, glad: { expression: 'delighted' }, hurt: { expression: 'upset' }, shy: { expression: 'bashful' } };
const BONES = Object.fromEntries(TAILS.map(tail => [tail, made({ tail }).felt().bones]));
// (a hind leg folds to nothing under her as she runs, so which way the short of it points can change quickly where nobody sees)
test('nothing jumps when she goes from one thing to another, and held still she is still', () => {
  const worst = { d: 0, far: 0 }; for (const tail of TAILS) for (const a in STATES) for (const b in STATES) if (a !== b) {
    const trail = {}, bones = BONES[tail]; let last; for (let i = 0; i < 130; i++) { const t = i / 60, k = ['peek', 'twitch', 'cheer', 'tall', 'spring'].includes(b) ? b : null, p = pose({ t, tail, trail, ...(t < 1.2 ? STATES[a] : STATES[b]), ...(t >= 1.2 && k ? { [k]: t - 1.2 } : {}) }), J = joints(bones, p);
      if (last && t > 1.1) J.forEach((j, n) => { for (let e = 0; e < 3; e++) { const d = Math.acos(Math.min(1, v.dot(v.norm(j[e]), v.norm(last[n][e])))); if (d * (/Upr/.test(bones[n].name) ? 0.55 : 1) > worst.d) Object.assign(worst, { d: d * (/Upr/.test(bones[n].name) ? 0.55 : 1), where: `${bones[n].name}, ${a} to ${b}, ${tail} at ${t.toFixed(2)}` }); } const far = v.len(v.sub(j[3], last[n][3])) / B.unit; if (far > worst.far) Object.assign(worst, { far, place: `${bones[n].name}, ${a} to ${b}, ${tail} at ${t.toFixed(2)}` }); }); last = J; } }
  assert.ok(worst.d < 0.5 && worst.far < 0.122, JSON.stringify(worst)); near(pose({ t: 1, reduced: true }).turns, pose({ t: 7, reduced: true }).turns, 'reduced motion');
});
test('every face in the Hearthspeech has one of hers behind it', () => {
  const plain = pose({}).face; for (const m of ['happy', 'delighted', 'curious', 'sleepy', 'surprised', 'content', 'affectionate', 'mischievous', 'determined', 'bashful', 'confused', 'proud', 'upset']) assert.notDeepEqual(pose({ expression: m }).face, plain, m);
  assert.throws(() => pose({ expression: 'furious' }), RangeError);
});
// ---------- in the garden ----------
const grown = (extra = {}, still = false) => createGame({ ...tryoutGarden(cleanChoices({ family: 'bunny', age: 'budling', evening: 'pause', ...extra })), reducedMotion: still });
// what the garden asks of him on this frame, as main.js passes it on, and where that puts each paw: [metres above the ground it stands on, the place on the planet]
const stepped = trail => g => {
  const H = g.frame.hatchling, h = g.debug.hatch, p = creaturePose(B, { t: H.t, eyes: 1, tail: 'short', trail, moving: H.moving, speed: H.speed, asleep: H.asleep, twitch: H.twitch, lounge: H.lounge, cheer: H.cheer, carry: H.carry, peek: H.peek, nod: H.nod, tall: H.tall, spring: H.spring, expression: H.feeling || undefined }), J = joints(P.bones, p), up = h.w.n, f = h.w.f, side = v.cross(up, f);
  const paws = ['frontPaw.L', 'frontPaw.R', 'hindFoot.L', 'hindFoot.R'].map(n => { const k = id(n), sole = placed(J[k], [0, -P.bones[k].rest[1], 0]), q = v.mul(sole, 1 / B.unit), at = v.add(v.add(v.mul(up, RADIUS + h.lift + q[1]), v.mul(side, q[0])), v.mul(f, q[2])); return { up: v.len(at) - RADIUS, n: v.norm(at) }; });
  return { p, H, paws, lift: h.lift };
};
test('the garden’s clock for her hop is her own', () => {
  const src = readFileSync(new URL('../src/core/game.js', import.meta.url), 'utf8'), n = x => x.toFixed(2); assert.ok(src.includes(`BOUND = { up: ${n(moves.SPRING.up)}, down: ${n(moves.SPRING.down)} }`));
});
test('up the tall step: she steps high, gathers herself, clears the edge and lands with all four paws on it, and comes down the same way', () => {
  const g = grown(), h = g.debug.hatch, look = stepped({}); assert.ok(g.tryGame('step'));
  let high = 0, gathered = 0, flights = 0, flying = false, least = 9, topped = 0, prev, quick = 0; const landed = [];
  for (let i = 0; i < 1500 && h.mode === 'play'; i++) { g.update(1 / 60, { x: 0, y: 0 }); const { H, paws } = look(g); if (H.tall != null) high++; if (H.spring != null && H.spring < 0.34) gathered++;
    assert.notEqual(g.frame.action?.id, 'play:feet', 'nobody has to push her'); const air = h.jump?.wait <= 0; if (air && !flying) flights++;
    for (const q of paws) if (onWalkway(q.n)) least = Math.min(least, q.up - groundRise(q.n));   // never through the boards
    if (!air && flying) landed.push(paws.map(q => [onWalkway(q.n), q.up])); flying = air; if (onWalkway(h.w.n) && !h.jump) topped++; if (prev && H.tall > 0.1) quick = Math.max(quick, dist(prev, h.w.n) * 60); prev = h.w.n; }
  assert.ok(high > 200 && gathered >= 32 && flights === 2 && topped > 100, [high, gathered, flights, topped].join()); assert.ok(quick < 0.03, 'her high steps cover as much ground as her paws do: ' + quick);
  assert.ok(least > -0.02, `a paw goes ${(-least).toFixed(3)} m into the boards`); assert.ok(landed[0].every(([on]) => on), 'all four on the walkway ' + JSON.stringify(landed[0])); assert.ok(landed[1].every(([on]) => !on), 'and all four off it again'); assert.equal(h.mode, 'follow');
});
test('onto the bench and the cushion she gathers first; with reduced motion she simply goes', () => {
  for (const still of [false, true]) { const g = grown({}, still), h = g.debug.hatch; assert.ok(g.tryGame('step')); let wait = 0; for (let i = 0; i < 1500 && h.mode === 'play'; i++) { g.update(1 / 60, { x: 0, y: 0 }); if (h.jump?.wait > 0) wait++; } assert.equal(wait > 0, !still); assert.equal(h.mode, 'follow'); }
});
test('grown, she fetches the pebble, carries it over slowly, sets it down and lets it roll to you', () => {
  const g = grown(), h = g.debug.hatch; assert.ok(g.tryGame('stone')); let carried = 0, quick = 0, least = 9, rolled = false, prev;
  for (let i = 0; i < 600 && h.mode === 'play'; i++) { g.update(0.05, { x: 0, y: 0 }); const H = g.frame.hatchling, s = g.frame.stone;
    if (H.carry) { carried++; if (prev) quick = Math.max(quick, dist(prev, h.w.n) / 0.05); prev = h.w.n; assert.ok(s, 'there is a pebble to carry'); } else prev = null;
    if (s) least = Math.min(least, dist(s.n, g.player.w.n)); if (g.frame.action?.id === 'play:roll') { rolled = true; g.act('play:roll'); } }
  assert.ok(carried > 40 && quick < 0.24 && rolled && least < 0.4, [carried, quick, rolled, least].join()); assert.equal(h.mode, 'follow'); assert.ok(!g.frame.stone);
});
test('the other games end by themselves, and change nothing about her', () => {
  for (const kind of ['hide', 'copy', 'pond']) { const g = grown(), h = g.debug.hatch, pages = JSON.stringify(g.garden.bond.pages), was = JSON.stringify(g.garden.hatched); assert.ok(g.tryGame(kind), kind);
    for (let n = 0; n < 700 && h.mode === 'play'; n++) { g.update(0.05, { x: 0, y: 0 }); assert.ok(!h.jump, kind); const a = g.frame.action?.id; if (a?.startsWith('play:')) g.act(a); }
    assert.equal(h.mode, 'follow', kind); assert.equal(JSON.stringify(g.garden.bond.pages), pages); assert.equal(JSON.stringify(g.garden.hatched), was, 'her age and what she was born with are as they were'); }
});
test('standing about with you, she plays with her ears, settles in a loaf and looks round at her buds, one at a time', () => {
  const g = grown(), seen = {}; g.tryGame('copy'); for (let i = 0; i < 900 && g.debug.hatch.mode === 'play'; i++) g.update(1 / 60, { x: 0, y: 0 });
  for (let i = 0; i < 60 * 50; i++) { g.update(1 / 60, { x: 0, y: 0 }); const H = g.frame.hatchling, on = ['twitch', 'peek', 'lounge', 'flare', 'pounce', 'swish', 'paw'].filter(k => H[k]); assert.ok(on.length < 2, on.join()); on.forEach(k => seen[k] = 1); } assert.deepEqual(Object.keys(seen).sort(), ['lounge', 'peek', 'twitch']);
});
test('the Test room offers what she can do at each age', () => {
  const c = age => cleanChoices({ family: 'bunny', age }); assert.deepEqual(gamesFor(c('budling')).map(x => x[0]).sort(), ['copy', 'hide', 'pond', 'step', 'stone']);
  assert.deepEqual(movesOf(c('budling')), ['cheer', 'stretch', 'twitch', 'lounge', 'peek', 'carry', 'tall']); assert.equal(movesOf(c('hatchling')), undefined); assert.equal(settle({ ...c('hatchling'), move: 'tall' }).choices.move, '');
});
test('when it’s your fingers she’s after she gathers herself, goes forward only while she’s off the ground, and lands where she meant to', () => {
  const g = grown(), h = g.debug.hatch; g.tryGame('copy'); for (let i = 0; i < 900 && h.mode === 'play'; i++) g.update(1 / 60, { x: 0, y: 0 });
  g.debug.quirk('pounce'); for (let i = 0; i < 60 * 3; i++) g.update(1 / 60, { x: 0, y: 0 }); g.act('quirk'); assert.equal(h.q.phase, 'resolve'); const to = h.q.to; let prev = h.w.n, far = 0, high = 0, ran = 0;
  while (h.mode === 'quirk') { g.update(1 / 60, { x: 0, y: 0 }); const H = g.frame.hatchling; if (h.mode !== 'quirk') break; const step = dist(prev, h.w.n); prev = h.w.n; if (H.speed > 0) ran += step; else if (step > 1e-6) { far += step; assert.ok(H.spring > moves.SPRING.up - 0.03 && H.spring < moves.SPRING.down + 0.03, 'she slides at ' + H.spring); } high = Math.max(high, h.lift - groundRise(h.w.n)); }
  assert.ok(ran > 0.3 && far > 0.1 && far < 0.27 && high > 0.1 && high < 0.12 && dist(prev, to) < 0.02, [ran, far, high, dist(prev, to)].join());
});
test('asleep where she waits for you, her ears lie on the lawn where it rises ahead of her, and nothing presses her flatter than she lies', () => {
  const g = grown(), h = g.debug.hatch; g.update(1 / 60, { x: 0, y: 0 }); const H = g.frame.hatchling; assert.ok(h.asleep && H.asleep); assert.deepEqual(H.scale, [1, 1, 1]); for (const q of ears(joints(P.bones, pose({ t: 1, asleep: true }))).concat(paws(joints(P.bones, pose({ t: 1, asleep: true }))))) { const s = v.cross(h.w.n, h.w.f), [x, z] = COTTAGE.local(v.norm(v.add(v.mul(h.w.n, RADIUS), v.add(v.mul(s, q[0] / B.unit), v.mul(h.w.f, q[2] / B.unit))))); for (const [a, b, w, d, t] of PLAN.flags) { const X = x - a, Z = z - b; assert.ok(Math.abs(X * Math.cos(t) + Z * Math.sin(t)) > w || Math.abs(X * Math.sin(t) - Z * Math.cos(t)) > d, `on the stone at ${a}, ${b}`); } }
  // as she's drawn: turned by H.level, over the ground as it's drawn. Near the cottage standing square to the house would put her chin and paws in the grass
  const turn = a => { const q = H.level, u = q.slice(0, 3), d = v.add(v.cross(u, a), v.mul(a, q[3])); return v.add(a, v.mul(v.cross(u, d), 2)); }, J = joints(P.bones, pose({ t: 1, asleep: true, rise: H.rise }));
  const up = q => { const at = v.add(H.pos, turn(v.mul(q, 1 / B.unit))); return v.len(at) - RADIUS - groundRise(v.norm(at)); }, lowest = Q => Math.min(...Q.map(up));
  assert.ok(lowest(ears(J)) > -0.004, 'ears: ' + lowest(ears(J))); assert.ok(Math.abs(lowest(paws(J))) < 0.03, 'paws: ' + lowest(paws(J))); assert.ok(lowest(skinned(P.coat, J, (z, j) => z === 0 && j === id('head'))) > 0, 'her chin');
});
test('walking round by the cottage she leans with the lawn, smoothly, and her paws come down on it', () => {
  const g = grown(), h = g.debug.hatch, turn = (q, a) => { const u = q.slice(0, 3), d = v.add(v.cross(u, a), v.mul(a, q[3])); return v.add(a, v.mul(v.cross(u, d), 2)); }, trail = {}; g.act('hatchling'); g.tap?.('hatchling');
  let last, jerk = 0, seen = 0, off = 0, near = 9; for (let i = 0; i < 60 * 34; i++) {
    g.update(1 / 60, { x: 0.35 * Math.sin(i / 200), y: i > 420 ? 1 : 0 }); const H = g.frame.hatchling; if (h.jump || !['follow', 'waiting', 'waking'].includes(h.mode)) { last = null; continue; }
    const up = turn(H.level, [0, 1, 0]); if (last) jerk = Math.max(jerk, Math.acos(Math.min(1, v.dot(last, up)))); last = up; const d = dist(h.w.n, COTTAGE.n); near = Math.min(near, d); if (d > 8 || d < 5.2 || i % 7) continue;
    const J = joints(P.bones, pose({ t: i / 60, trail, moving: H.moving, asleep: H.asleep, speed: H.speed, rise: H.rise })), low = Math.min(...paws(J).concat(skinned(P.coat, J, some(['hindFoot.L', 'hindFoot.R'], 8))).map(q => { const at = v.add(H.pos, turn(H.level, v.mul(q, 1 / B.unit))); return v.len(at) - RADIUS - groundRise(v.norm(at)); })); seen++; off = Math.max(off, -low); }
  assert.ok(seen > 20 && near < 7, [seen, near].join()); assert.ok(jerk < 0.06, 'she never tips suddenly: ' + jerk); assert.ok(off < 0.04, 'no paw goes into the lawn: ' + off);
});
