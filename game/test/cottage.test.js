// The cottage as it ships (D-134): the packs are the approved house, whole, and no older than what they were made from
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { cottagePack } from '../src/look/cottagePack.js';
import { readPack } from '../src/look/pack.js';
import { BULBS } from '../src/core/world.js';
import { TEA } from '../src/core/rooms.js';
import { STARS, BACK, HARDWARE, starAt } from '../src/look/doorStars.js';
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

// ---------- the pair's two stars on the door (3.2) ----------
const open = () => cottagePack(readFileSync(new URL('cottage.bin', HOME))), DOOR = open().weights('doorBrass');
const split = d => { const at = { upper: [], lower: [], hardware: [] }; for (let i = 0; i < d.positions.length / 3; i++) at[starAt(d.positions[i * 3], d.positions[i * 3 + 1])?.who || 'hardware'].push(i); return at; };
const rgba = (d, i) => [...d.colors.slice(i * 4, i * 4 + 4)].join();

test('the packed door still keeps its two stars and its hardware apart', () => {
  const counts = [[149, 105, 582], [91, 83, 406], [66, 27, 205], [20, 19, 113]]; assert.equal(DOOR, 4);
  counts.forEach((want, far) => {
    const d = open().part('doorBrass', far), at = split(d), who = []; assert.deepEqual([at.upper.length, at.lower.length, at.hardware.length], want, 'weight ' + far);
    for (const k in at) for (const i of at[k]) who[i] = k;
    for (let t = 0; t < d.indices.length; t += 3) assert.equal(new Set([0, 1, 2].map(j => who[d.indices[t + j]])).size, 1, 'a triangle joins two of them');
    for (const s of STARS) for (const i of at[s.who]) assert.ok(Math.hypot(d.positions[i * 3] - s.x, d.positions[i * 3 + 1] - s.y) < s.r * 1.03 && d.positions[i * 3 + 2] > BACK - 0.002, 'outside its star');
    for (const i of at.hardware) assert.ok(d.positions[i * 3] > HARDWARE + 0.05);
  });
});

test('a pair’s colours go inside both stars, at every weight, and touch nothing else', () => {
  for (let far = 0; far < DOOR; far++) for (const facet of [0, 1, 2, 3, 4, null]) {
    const p = open(), plain = p.part('doorBrass', far); p.emblem = { upper: '#ff9f86', lower: '#98cc86', facet }; const d = p.part('doorBrass', far), at = split(d);
    for (const k of ['positions', 'normals', 'uvs', 'indices']) assert.deepEqual(d[k], plain[k], k);
    for (const i of at.hardware) assert.equal(rgba(d, i), rgba(plain, i));
    for (const s of STARS) {
      const dyed = at[s.who].filter(i => rgba(d, i) !== rgba(plain, i)); assert.ok(dyed.length >= 5, `${s.who} at ${far}: ${dyed.length}`);
      for (const i of at[s.who]) { assert.equal(d.colors[i * 4 + 3], 255); if (d.positions[i * 3 + 2] - BACK < s.thick * 0.6) assert.equal(rgba(d, i), rgba(plain, i), 'the gold edge'); }
      assert.ok(at[s.who].length - dyed.length >= 10, 'some of it stays gold');
    }
  }
});

test('another pair’s stars never show through, and the packed file is left as it was', () => {
  const bytes = readFileSync(new URL('cottage.bin', HOME)), sum = b => createHash('sha256').update(b).digest('hex'), was = sum(bytes), p = cottagePack(bytes);
  const A = { upper: '#ff9f86', lower: '#98cc86', facet: 2 }, B = { upper: '#ad94ea', lower: '#ffd866', facet: 3 };
  for (let far = 0; far < DOOR; far++) {
    const look = e => { p.emblem = e; return p.part('doorBrass', far).colors; }, gold = look(null), a = look(A), b = look(B); assert.deepEqual(look(A), a); assert.notDeepEqual(a, b); assert.deepEqual(look(null), gold);
    const turned = look({ ...A, facet: 4 }); if (far < 3) assert.notDeepEqual(turned, a); else assert.deepEqual(turned, a);
  }
  p.emblem = A; for (const k of ['potStar', 'frontMetal', 'door']) assert.deepEqual(p.part(k, 0).colors, open().part(k, 0).colors, k);
  assert.equal(sum(bytes), was);
});

test('the last fittings are packed in, and the kettle and both cups are where tea expects them (3.3)', () => {
  const p = open(); p.inside(readFileSync(new URL('cottage-inside.bin', HOME)));
  // how many different points of a stuff fall in a box, with the ordinary cutaway view's pieces (the first two runs)
  const count = (stuff, at, [wide, low, high], run = 1) => { const d = p.part('things-' + stuff), seen = new Set(), end = d.ends[run]; for (let i = 0; i < end; i++) { const k = d.indices[i] * 3, [x, y, z] = d.positions.subarray(k, k + 3); if (Math.hypot(x - at[0], z - at[1]) < wide && y > low && y < high) seen.add([x, y, z].join()); } return seen.size; };
  const on = (deg, r) => [Math.sin(deg * Math.PI / 180) * r, Math.cos(deg * Math.PI / 180) * r];
  assert.ok(count('brass', [-0.20, -2.90], [0.14, 0.807, 1.2]) > 150, 'the kettle'); for (const x of [-1.82, -1.42]) assert.ok(count('glaze', [x, -1.12], [0.063, 0.739, 0.98]) > 90, 'a cup');
  assert.ok(Math.hypot(TEA.cup[0] + 1.42, TEA.cup[2] + 1.12) < 0.001);
  assert.ok(count('wood', [-0.49, -2.42], [0.16, 0.06, 0.45]) > 20, 'logs'); for (const a of [152, 208]) assert.ok(count('wood', on(a, 3.2), [0.5, 2.6, 2.95]) > 20, 'a shelf ' + a); assert.ok(count('wood', on(292, 3.35), [0.45, 1.45, 2.03]) > 20, 'the letter board');
});
