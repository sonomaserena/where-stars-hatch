// The cottage as it ships (D-134): the packs are the approved house, whole, and no older than what they were made from
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { cottagePack } from '../src/look/cottagePack.js';
import { readPack } from '../src/look/pack.js';
import { BULBS } from '../src/core/world.js';
import { stamp } from '../tools/cottage-sources.mjs';
import { ground, onSteps, standing, FLOOR, EDGE, PLAN } from '../src/core/cottageLot.js';
const HOME = new URL('../../assets/cottage/garden/', import.meta.url), files = JSON.parse(readFileSync(new URL('files.json', HOME)));

test('every pack is the one the build expects', () => {
  assert.deepEqual(Object.keys(files).sort(), ['cottage', 'cottage-autumn', 'cottage-inside', 'cottage-spring', 'cottage-summer', 'cottage-winter']);
  for (const [name, sum] of Object.values(files)) assert.equal(createHash('sha256').update(readFileSync(new URL(name, HOME))).digest('hex'), sum, name);
});

test('the packs are fresh: node tools/bake-cottage.mjs if this fails', () => {
  for (const [name] of Object.values(files)) { const p = cottagePack(readFileSync(new URL(name, HOME))); assert.equal(p.from ?? p.head?.from ?? p.stamp, stamp(), name); }
});

test('the ground is level under the house and only the planet’s past the edge of the plot', () => {
  assert.equal(ground(0, 0, -0.4), 0); assert.equal(ground(0, EDGE + 0.1, -0.4), -0.4); let was = 0;
  for (let z = 4; z < EDGE + 0.2; z += 0.05) { const h = ground(0, z, -0.4); assert.ok(Math.abs(h - was) < 0.05); was = h; }
});

test('you climb two steps to the door', () => { const z = PLAN.door?.z ?? 3.7; assert.ok(onSteps(0, 4.3)); assert.ok(Math.abs(standing(0, z, 0) - FLOOR) < 0.03); });

test('the fairy lights hang under the lip of the roof, not up through it', () => {
  const p = readPack(readFileSync(new URL('cottage.bin', HOME))), d = p.shape(p.head.parts.shingles[0]).positions;
  for (const [x, y, z] of BULBS) { let low = 9; for (let i = 0; i < d.length; i += 3) if (Math.hypot(d[i] - x, d[i + 2] - z) < 0.12) low = Math.min(low, d[i + 1]); assert.ok(low < 9 && y - FLOOR < low, `${y - FLOOR} against ${low}`); }
});
