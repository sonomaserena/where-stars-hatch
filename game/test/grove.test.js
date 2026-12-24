// The trees and bushes from their approved sheets (D-115 to D-117): the packed files, and where each one stands.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { openGrove, SIZES, KIND } from '../src/core/grove.js';
import { RADIUS, buildDecor, TREES, BUSHES, ORCHARD, pathDistance } from '../src/core/world.js';

const SEASONS = ['spring', 'summer', 'autumn', 'winter'], DIR = new URL('../../assets/trees/garden/', import.meta.url), file = s => readFileSync(new URL('grove-' + s + '.bin', DIR));
const packs = Object.fromEntries(SEASONS.map(s => [s, openGrove(file(s))])), kindOf = a => Math.floor(a / 32), TREE = Object.keys(SIZES).filter(k => SIZES[k].reach);

test('every season holds all nine kinds, each lighter the further off it stands', () => {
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
  const lit = TREES.filter(t => t.lit); assert.ok(lit.length >= 3 && lit.length <= 8, lit.length + ' with lanterns'); for (const t of lit) assert.ok(packs.winter.lamps(t.kind).length && packs.winter.lights(t.kind), t.kind);
});

test('the build ships exactly these files', () => {
  const build = readFileSync(new URL('../build.mjs', import.meta.url), 'utf8');
  for (const s of SEASONS) assert.ok(build.includes(createHash('sha256').update(file(s)).digest('hex')), s);
});
