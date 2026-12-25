// The trees and bushes from their approved sheets (D-115 to D-117): the packed files, and where each one stands.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { openGrove, SIZES, KIND } from '../src/core/grove.js';
import { RADIUS, buildDecor, TREES, BUSHES, ORCHARD, PLACES, SPRUCE, dist, frameAt, pathDistance } from '../src/core/world.js';
import { v } from '../src/core/math.js';

const SEASONS = ['spring', 'summer', 'autumn', 'winter'], DIR = new URL('../../assets/trees/garden/', import.meta.url), file = s => readFileSync(new URL('grove-' + s + '.bin', DIR));
const packs = Object.fromEntries(SEASONS.map(s => [s, openGrove(file(s))])), kindOf = a => Math.floor(a / 32), TREE = Object.keys(SIZES).filter(k => SIZES[k].reach);

test('every season holds all eleven kinds, each lighter the further off it stands', () => {
  for (const s of SEASONS) {
    assert.deepEqual([...packs[s].kinds].sort(), Object.keys(SIZES).sort());
    for (const id of packs[s].kinds) {
      const n = [0, 1, 2, 3].map(k => { const d = packs[s].grow(id, k), points = d.positions.length / 3; assert.ok(d.positions.every(Number.isFinite) && d.indices.every(i => i < points), s + ' ' + id); return d.indices.length / 3; });
      assert.ok(n[0] > n[1] && n[1] > n[2] && n[2] > n[3], s + ' ' + id + ': ' + n);
      assert.ok(n[0] < 90000 && n[3] < 13000, s + ' ' + id + ' is light enough for a phone: ' + n);
    }
  }
});

test('the crown and spread the camera steps aside for are the ones the trees really have', () => {
  for (const id of TREE) {
    const d = packs.summer.grow(id, 2), ys = [], out = []; for (let i = 0; i < d.positions.length / 3; i++) if (kindOf(d.colors[i * 4 + 3]) === KIND.felt) { ys.push(d.positions[i * 3 + 1]); out.push(Math.hypot(d.positions[i * 3], d.positions[i * 3 + 2])); }
    out.sort((a, b) => a - b); const wide = out[Math.floor(out.length * 0.95)], mid = ys.reduce((a, b) => a + b, 0) / ys.length;
    assert.ok(Math.abs(wide - SIZES[id].reach) < 0.13, id + ' spreads ' + wide.toFixed(2)); assert.ok(Math.abs(mid - SIZES[id].crown) < 0.12, id + ' crown at ' + mid.toFixed(2));
  }
});

test('a tree\'s foot follows the planet, with no saucer of moss standing out over the curve (D-117)', () => {
  const size = id => (SIZES[id].least + SIZES[id].tall) / 2 / RADIUS;
  for (const s of ['spring', 'winter']) for (const id of TREE) for (const level of [0, 1, 2, 3]) {
    const d = packs[s].grow(id, level), rim = []; let most = 0;
    for (let i = 0; i < d.positions.length / 3; i++) { const [x, y, z] = d.positions.slice(i * 3, i * 3 + 3), r = Math.hypot(x, z); if (kindOf(d.colors[i * 4 + 3]) === KIND.wood && y < 0.04 && r > 0.1) { rim.push([r, y + r * r * size(id) / 2]); most = Math.max(most, r); } }
    const outer = rim.filter(([r]) => r > most * 0.85).map(q => q[1]).sort((a, b) => a - b), mid = outer[outer.length >> 1];
    assert.ok(mid < 0.02, `${s} ${id} ${level}: the end of its roots stands ${mid.toFixed(3)} above the ground`);
  }
});

test('winter brings snow and bare boughs; only then', () => {
  for (const s of SEASONS) for (const id of TREE) { const c = packs[s].grow(id, 1).colors, has = new Set(); for (let i = 3; i < c.length; i += 4) has.add(kindOf(c[i])); assert.equal(has.has(KIND.snow), s === 'winter', s + ' ' + id); assert.ok(has.has(KIND.wood)); if (s !== 'winter') assert.ok(has.has(KIND.felt)); }
});

test('they stand where the plain ones stood, the same in every season, with the path left open', () => {
  let first = null;
  for (const season of SEASONS) { buildDecor({ season }); const now = JSON.stringify([TREES, BUSHES]); first ??= now; assert.equal(now, first, season); }
  assert.equal(TREES[0].kind, 'willow'); assert.deepEqual(new Set(TREES.map(t => t.kind)), new Set(TREE)); assert.equal(TREES.filter(t => t.kind === 'apple').length, 4); assert.ok(ORCHARD.treeInfo.every(t => t.kind === 'apple'));
  assert.equal(new Set(BUSHES.map(b => b.kind)).size, 3);
  for (const t of TREES) { const K = SIZES[t.kind]; assert.ok(t.high >= K.least - 1e-9 && t.high <= K.tall + 1e-9); assert.ok(pathDistance(t.n) > 1.4); }
  const lit = TREES.filter(t => t.lit); assert.ok(lit.length >= 3 && lit.length <= 10, lit.length + ' with lanterns'); for (const t of lit) assert.ok(packs.winter.lamps(t.kind).length && packs.winter.lights(t.kind), t.kind);
});

test('the build ships exactly these files', () => {
  const build = readFileSync(new URL('../build.mjs', import.meta.url), 'utf8');
  for (const s of SEASONS) assert.ok(build.includes(createHash('sha256').update(file(s)).digest('hex')), s);
});

test('the Mitten Spruces keep their mittens on all winter, and the old one has its hollow, its lantern and the room to stand (D-121)', () => {
  buildDecor(); const old = TREES.filter(t => t.kind === 'nightcap'), young = TREES.filter(t => t.kind === 'mitten');
  assert.equal(old.length, 1); assert.equal(young.length, 3); assert.ok(TREES.length > 100 && TREES.length < 140); assert.ok(old[0].lit && old[0].n === SPRUCE.n);
  assert.ok(dist(SPRUCE.n, PLACES.cottage) > 5 && pathDistance(SPRUCE.stand) < 1.5, 'you see it from the path'); assert.ok(young.every(t => t.high < SPRUCE.high * 0.8));
  for (const t of TREES) if (t !== old[0]) assert.ok(dist(t.n, SPRUCE.n) > t.reach + 2.4, 'nothing grows into it: ' + t.kind);
  for (const id of ['mitten', 'nightcap']) { const c = packs.winter.grow(id, 1).colors; let felt = 0; for (let i = 3; i < c.length; i += 4) if (kindOf(c[i]) === KIND.felt) felt++; assert.ok(felt > 5000, id); }
  // the game sends the little one to where the model's hollow really is: bark all round, and nothing in the way of it
  const d = packs.summer.grow('nightcap', 0), fr = frameAt(SPRUCE.n, SPRUCE.turn), spot = (n, h) => { const p = v.sub(v.mul(n, RADIUS + h), fr.o); return [v.dot(p, fr.r), v.dot(p, fr.u), v.dot(p, fr.f)].map(x => x / SPRUCE.high); };
  const near = at => { let best = 9; for (let i = 0; i < d.positions.length; i += 3) best = Math.min(best, Math.hypot(d.positions[i] - at[0], d.positions[i + 1] - at[1], d.positions[i + 2] - at[2])); return best * SPRUCE.high; };
  for (const m of [0.35, 0.5, 0.7, 1.0]) assert.ok(near(spot(SPRUCE.out(m), 0.28)) > 0.14, m + ' m out is clear: ' + near(spot(SPRUCE.out(m), 0.28)));
  for (const side of [-0.42, 0.42]) assert.ok(near(spot(SPRUCE.out(0.46, side), 0.28)) < 0.2, 'bark at its side');
});

test('a pinecone hangs from its cord at every distance (Serena’s pictures, December 24, 2026)', () => {
  for (const [id, [x, y, z]] of [['nightcap', [-0.550, 0.200, 0.089]], ['mitten', [-0.556, 0.200, 0.021]]]) for (const season of ['summer', 'winter']) for (let k = 0; k < 4; k++) {
    const { positions: P, indices: I } = packs[season].grow(id, k), held = new Set();
    for (let i = 0; i < I.length; i += 3) { const at = [0, 1, 2].map(j => I[i + j] * 3); if (!at.every(a => Math.hypot(P[a] - x, P[a + 2] - z) < 0.036)) continue; const h = at.map(a => P[a + 1] - y); for (let b = -7; b < 4; b++) if (Math.min(...h) < (b + 1) / 100 && Math.max(...h) > b / 100) held.add(b); }
    assert.equal(held.size, 11, `${season} ${id} ${k}: no gap from the mitten to the tip`);
  }
});
