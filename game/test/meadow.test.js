// The planet's ground, grass and moss (D-112)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildPlanet, buildDecor, pathDistance, nearPathDistance, dist, OBSTACLES, TREES, BUSHES, COTTAGE_DOOR, RADIUS, NEST, groundRise, SITES, PLACES } from '../src/core/world.js';
import { onStep } from '../src/core/nest.js';
import { plantMeadow, inSight, share, PATCHES, NEAR, nearCapacity } from '../src/core/meadow.js';
import { v } from '../src/core/math.js';

buildDecor({ season: 'summer' });
const kinds = plantMeadow(), grass = kinds.filter(k => ['tall', 'middle', 'short'].includes(k.name));
const spots = k => Array.from({ length: k.spots.length / 16 }, (_, i) => v.norm([...k.spots.slice(i * 16 + 12, i * 16 + 15)]));

test('nothing grows on the path, in the water, or through the furniture', () => {
  for (const k of [...grass, kinds.find(k => k.name === 'daisy')]) for (const p of spots(k)) {
    assert.ok(pathDistance(p) > 0.5, k.name + ' on the path');
    if (NEST.near(p)) { const [x, z] = NEST.local(p); assert.ok(Math.hypot(x, z) > 2.12 && onStep(x, z, 0) <= 0, k.name + ' in the Nest or on its doorstep'); }
    for (const [q, r, tall, water] of OBSTACLES) if (!(tall && NEST.near(q))) assert.ok(dist(p, q) > (water ? r + 0.3 : r - 0.02), k.name + ' inside something');
  }
  for (const k of kinds.filter(k => k.name.startsWith('moss'))) for (const p of spots(k)) assert.ok(pathDistance(p) > 0.55, 'moss on the path');
});
test('grass by the path is short, so little ones stay in sight', () => {
  for (const p of spots(grass.find(k => k.name === 'tall'))) assert.ok(pathDistance(p) > 0.85);
});
test('it stands on the ground, and there is moss by the trees', () => {
  for (const k of kinds) for (let i = 0; i < k.spots.length; i += 16) assert.ok(Math.abs(Math.hypot(...k.spots.slice(i + 12, i + 15)) - RADIUS - groundRise(v.norm(k.spots.slice(i + 12, i + 15)))) < 0.02);
  const moss = kinds.filter(k => k.name.startsWith('moss')).flatMap(spots);
  assert.ok(TREES.filter(t => moss.some(p => dist(p, t.n) < 0.9)).length > TREES.length * 0.8);
});
test('it grows in the same places in every season', () => {
  const before = OBSTACLES.length; for (const season of ['winter', 'autumn']) { OBSTACLES.length = 0; TREES.length = 0; buildDecor({ season }); assert.equal(OBSTACLES.length, before); plantMeadow().forEach((k, i) => assert.deepEqual(k.spots, kinds[i].spots, season + ' ' + k.name)); }
});
test('patches account for everything, and a phone is only handed what is in sight', () => {
  for (const k of kinds) { assert.equal(k.from[PATCHES], k.spots.length / 16); assert.equal(k.spots.length % 16, 0); }
  const count = seen => kinds.reduce((sum, k) => { for (let i = 0; i < PATCHES; i++) if (seen[i]) sum += share(k, i, seen[i]) * (seen[i] === 2 ? k.near : k.far).indices.length / 3; return sum; }, 0);
  const eye = v.mul(v.norm([2.3, 9.7, 2.8]), RADIUS + 3.36), ahead = v.norm([-0.7, -0.5, -0.5]), seen = inSight(eye, (p, r) => { const d = v.sub(p, eye), z = v.dot(d, ahead); return z > -r && Math.hypot(...v.sub(d, v.mul(ahead, z))) < Math.max(0, z) * 0.62 + r * 1.2; });
  assert.ok(count(seen) > 5000 && count(seen) < 140000, 'triangles in view: ' + count(seen));
  assert.ok(inSight(eye, () => true).some(s => s === 0), 'the far side of the planet is left out');
});
test('the path keeps its own colour, and the ground says where it is', () => {
  const d = buildPlanet(), alpha = []; for (let i = 0; i < d.positions.length / 3; i++) { const p = v.norm([...d.positions.slice(i * 3, i * 3 + 3)]), a = d.colors[i * 4 + 3]; if (pathDistance(p) < 0.35) assert.equal(a, 0); if (pathDistance(p) > 0.62) assert.equal(a, 1); alpha.push(a); }
  assert.ok(alpha.includes(0) && alpha.includes(1));
});
test('the ground picture is the approved one, hosted, and the garden can open without it', () => {
  assert.match(readFileSync(new URL('../build.mjs', import.meta.url), 'utf8'), /'mat_moss_terrain_normal\.jpg': '258be705/);
  assert.match(readFileSync(new URL('../src/app/main.js', import.meta.url), 'utf8'), /mossReady\.then/);
});

test('every place still to come has its clearing, with room to walk between (D-129)', () => {
  const all = [...Object.values(SITES), { n: PLACES.cottage, r: 6 }, { n: PLACES.dock, r: 3 }, { n: PLACES.hill, r: 3.6 }, { n: NEST.n, r: 3.6 }, { n: PLACES.orchard, r: 4 }];
  for (const [name, s] of Object.entries(SITES)) {
    for (const o of all) if (o.n !== s.n) assert.ok(dist(s.n, o.n) - s.r - o.r > 3, name + ' is too near something: ' + (dist(s.n, o.n) - s.r - o.r));
    for (const t of TREES) assert.ok(dist(t.n, s.n) > s.r, 'a tree in ' + name); assert.ok(pathDistance(s.n) > s.r + 0.8, 'the path runs through ' + name);
  }
});

test('the Bakery is beyond the cottage steps, with room for the full frontage and a walk from the orchard', () => {
  const { n, r } = SITES.bakery;
  assert.ok(dist(n, COTTAGE_DOOR) > 20);
  assert.ok(dist(n, PLACES.orchard) < dist(n, PLACES.dock));
  assert.ok(r >= 3.5);
  for (const t of TREES) assert.ok(dist(n, t.n) > r + 0.6);
  for (const b of BUSHES) assert.ok(dist(n, b.n) > r);
  for (const [p, radius] of OBSTACLES) assert.ok(dist(n, p) - radius > 3.5);
});

test('short-range path search keeps every distance used by grass and ground', () => {
  for (let i = 0; i < 8192; i++) {
    const y = 1 - i / 4096, r = Math.sqrt(1 - y*y), a = i * 2.399963;
    const p = [r * Math.cos(a), y, r * Math.sin(a)];
    assert.equal(Math.min(1.3, nearPathDistance(p)), Math.min(1.3, pathDistance(p)));
  }
});

test('close buffers fit every near patch even without camera clipping', () => {
  const split = kinds.filter(k => k.far !== k.near).map(k => ({ k, capacity: nearCapacity(k.from) }));
  assert.ok(split.some(({ k, capacity }) => capacity < k.spots.length / 32));
  for (let i = 0; i <= 300; i++) {
    const y = 1 - i / 150, r = Math.sqrt(1 - y * y), a = i * 2.4;
    const eye = v.mul([r * Math.cos(a), y, r * Math.sin(a)], RADIUS + (i % 6) * 0.45);
    const seen = inSight(eye, () => true, new Uint8Array(PATCHES), NEAR);
    for (const { k, capacity } of split) {
      let count = 0;
      for (let j = 0; j < PATCHES; j++) if (seen[j] === 2) count += share(k, j, 2);
      assert.ok(count <= capacity, k.name);
    }
  }
});
