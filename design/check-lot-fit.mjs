// Run with node design/check-lot-fit.mjs. Read the private path samples without editing world.js.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { v } from '../game/src/core/math.js';
const url = new URL('../game/src/core/world.js', import.meta.url);
const source = readFileSync(url, 'utf8').replace(/from '\.\//g, "from '" + new URL('.', url).href);
const world = await import(
  'data:text/javascript;base64,' + Buffer.from(source + '\nexport { legs };').toString('base64')
);
const { SITES, legs, dist, buildDecor, OBSTACLES, TREES, BUSHES, COTTAGE, NEST, MOON_GARDEN } = world;
buildDecor();
const spec = readFileSync(new URL('lot-resident-placement.md', import.meta.url), 'utf8');
const plots = [
  [COTTAGE.n, 5.9],
  [NEST.n, 4.6],
  [MOON_GARDEN.n, 3.35],
];
const scenery = [...OBSTACLES, ...[...TREES, ...BUSHES].map((t) => [t.n, 0.35])];
const minGap = (p, list) => Math.min(...list.map(([q, r]) => dist(p, q) - r));
function segment(a, b) {
  const count = Math.max(1, Math.ceil(dist(a, b) / 0.025));
  return Array.from({ length: count + 1 }, (_, i) => v.norm(v.add(v.mul(a, 1 - i / count), v.mul(b, i / count))));
}
const loop = legs.flatMap(({ points }) => points.slice(1).flatMap((b, i) => segment(points[i], b)));
const routes = [];
const arc = (pts) => pts.slice(1).reduce((sum, b, i) => sum + dist(pts[i], b), 0);
const { COTTAGE_DOOR, WALK_SPEED, JOG_SPEED } = world;
const start = legs[0].points.findIndex((p) => dist(legs[0].points[0], p) >= 6.7);
const offset = dist(COTTAGE_DOOR, legs[0].points[start]) - arc(legs[0].points.slice(0, start + 1));
const lap = legs.reduce((d, l) => d + arc(l.points), offset) + dist(legs.at(-1).points.at(-1), COTTAGE_DOOR);
console.log('Loop metres, seconds', lap, lap / WALK_SPEED);
console.log(
  'Lot, spur gap, mark gap, talk, neighbour, loop gap, walk s, jog s, ground radius, rim, scenery, view',
);
for (const key of Object.keys(SITES)) {
  const { n, r } = SITES[key];
  const row = spec
    .split('\n')
    .find((l) => l.startsWith('| ' + key + ' |'))
    .split('|');
  const listed = spec.split('\n').find((line) => line.startsWith(key + '   '));
  assert(dist(n, v.norm(listed.slice(key.length).split(',').map(Number))) < 0.001, key + ' centre');
  assert.equal(parseFloat(row[2]), r);
  const [leg, k] = row[6].split(',').map(Number);
  const turns = row[8].trim() === 'direct' ? [] : row[8].split('→').map((s) => v.norm(s.split(',').map(Number)));
  const route = [n, ...turns, legs[leg].points[k]];
  const f = v.norm(v.sub(route[1], v.mul(n, v.dot(n, route[1])))),
    right = v.cross(n, f);
  const at = (x, z) => v.norm(v.add(v.mul(n, 15), v.add(v.mul(right, x), v.mul(f, z))));
  const other = [
    ...plots,
    ...Object.values(SITES)
      .filter((s) => s.n !== n)
      .map((s) => [s.n, s.r]),
  ];
  const blockers = [...scenery, ...other];
  const shift = key === 'bakery' ? 1.45 : 0;
  const marks = [at(-0.8, 1 + shift), at(0.8, 1 + shift), at(0, 2 + shift)];
  const stop = shift ? at(0, 1.15) : n;
  const samples = route.slice(1).flatMap((b, i) => segment(i ? route[i] : stop, b));
  const gap = Math.min(...samples.map((p) => minGap(p, blockers)));
  const markGap = Math.min(...marks.map((p) => minGap(p, blockers)));
  const talk = Math.max(...marks.slice(0, 2).map((p) => dist(p, marks[2])));
  const neighbour = minGap(n, other) - r;
  const path = Math.min(...loop.map((p) => dist(p, n))) - r;
  const along =
    legs.slice(0, leg).reduce((d, l) => d + arc(l.points), offset) + arc(legs[leg].points.slice(0, k + 1));
  const distance = Math.min(along, lap - along) + arc(route) - dist(n, marks[2]);
  assert(Math.abs(neighbour - Number(row[4].trim().split(' ').at(-1))) < 0.01, key + ' neighbouring gap');
  assert(Math.abs(dist(n, COTTAGE.n) - Number(row[5])) < 0.01, key + ' cottage distance');
  const values = [gap, markGap, talk, neighbour, path, distance / WALK_SPEED, distance / JOG_SPEED];
  assert(Math.abs(arc(route) - parseFloat(row[7])) < 0.01, key + ' spur length');
  assert(gap > 0.52 && markGap > 0.5 && talk < 1.9 && neighbour > 0 && path > 0.8, key + ' approach');
  routes.push({ key, samples });
  // Rounded boxes [centre x,z, half extents x,z, additional rounding radius].
  const shapes = {
    lanternwood: [
      [0, -3.6, 0.95, 0.3, 0],
      ...[-1, 1].flatMap((s) => [
        [4.1 * s, 0, 0, 0, 0.1],
        [2.45 * s, 2.95, 0, 0, 0.1],
        [2.45 * s, -2.95, 0, 0, 0.1],
      ]),
    ],
    bakery: [
      [0, -0.35, 2.8, 1.75, 0],
      [-2.1, 1.85, 0.58, 0.25, 0],
    ],
    workshop: [[0, -1.3, 1.6, 1, 0]],
    whisperingGrove: [[0, -1.65, 1.3, 0.8, 0]],
    // Both possible blanket positions are reserved. Only one blanket appears at a time.
    railway: [[0, -1.05, 2.15, 0.38, 0]], // Combined portal shells and track bed
    farMeadow: [
      [0, -1.85, 0, 0, 0.75],
      [-1.85, -1.85, 0.9, 0.9, 0],
      [1.85, -1.85, 0.9, 0.9, 0],
    ],
    nettlesGate: [
      [0, -1.05, 1.92, 0.22, 0], // Gate, posts and hedge
      [-0.82, -0.54, 0.24, 0.21, 0], // Path chair
      [-0.82, -1.56, 0.24, 0.21, 0], // Garden chair
      [0.76, -1.91, 0.5, 0.18, 0], // Wall and flower box
    ],
    moonmirror: [[0, -2.32, 0.75, 0.24, 0]],
    mushroomHollow: [
      [-1.04, -1.25, 0, 0, 0.95],
      [1.04, -1.25, 0, 0, 1],
      [0, -2.65, 0.55, 0, 0.35],
    ],
  }[key];
  if (!shapes) {
    console.log(key, ...values.map((x) => x.toFixed(3)));
    continue;
  }
  function clearance([x, z, w, h, d], [X, Z, W, H, D]) {
    return Math.hypot(Math.max(0, Math.abs(x - X) - w - W), Math.max(0, Math.abs(z - Z) - h - H)) - d - D;
  }
  if (key === 'railway') {
    // Straight, level blockout. Clip only behind the portal faces.
    const body = 0.5 + 2 * 0.38 + 2 * 0.04;
    const visible = 2 * 1.55;
    const speed = (visible + body) / 45;
    const side = (0.44 - 0.3) / 2,
      top = 0.5 - 0.38;
    assert(side >= 0.06 && top >= 0.1 && body < visible, 'Train and portal fit');
    assert(1.95 > visible / 2 && 1.95 < shapes[0][2], 'Hidden clip plane');
    // From P the two speakers can mask the mouths. Test a second voluntary viewing point.
    for (const sign of [-1, 1]) {
      const ray = segment(at(0, 0.35), at(sign * 1.55, -1.05));
      assert(
        ray.every((p) => minGap(p, blockers) > 0.5 && marks.slice(0, 2).every((m) => dist(m, p) > 0.8)),
        'Lookout to portal sightline',
      );
    }
    console.log('Railway length, speed, side and top margins', body, speed, side, top);
  }
  if (key === 'farMeadow') {
    // A separate performance pose replaces the conversation pose at A.
    const sweep = [-1.7, 0.5, 0, 0, 0.9];
    assert(
      shapes.every((s) => clearance(sweep, s) > 0.2),
      'Lute and picnic clearance',
    );
    assert(clearance(sweep, [0, 2.5, 0.5, 2.5, 0]) > 0.25, 'Lute and approach');
    assert(minGap(at(sweep[0], sweep[1]), blockers) > sweep[4], 'Lute and scenery');
  }
  if (key === 'nettlesGate') {
    // Sweep a 0.40 m body radius from A around the hedge to the garden chair.
    const exit = [
      [-0.8, 1],
      [-2.48, 0.25],
      [-2.48, -1.52],
      [-2.35, -1.79],
      [-1.54, -1.79],
    ];
    for (const [i, [x, z]] of exit.slice(1).entries()) {
      const [a, b] = exit[i];
      for (let j = 0; j <= 100; j++) {
        const u = a + ((x - a) * j) / 100,
          w = b + ((z - b) * j) / 100;
        assert(Math.hypot(u, w) + 0.4 < r && minGap(at(u, w), blockers) > 0.42, 'Nettle exit scenery');
        assert(
          shapes.every((s) => clearance(s, [u, w, 0, 0, 0.4]) > 0.02),
          'Nettle exit props',
        );
      }
    }
  }
  // Flush stepping stones may cross the walking lane. Only the raised seat blocks it.
  if (key === 'moonmirror') {
    const stones = Array.from({ length: 8 }, (_, i) => {
      const angle = ((2 * i + 1) * Math.PI) / 8;
      return [2.05 * Math.sin(angle), 0.35 + 2.05 * Math.cos(angle), 0, 0, 0.45];
    });
    const gaps = stones.map((stone, i) => clearance(stone, stones[(i + 1) % stones.length]));
    const seatGap = Math.min(...stones.map((stone) => clearance(stone, shapes[0])));
    const extent = Math.max(...stones.map(([x, z]) => Math.hypot(x, z) + 0.45));
    assert(Math.min(...gaps) > 0.66 && seatGap > 0.08 && extent < r, 'Moonmirror stone spacing');
    assert(minGap(n, scenery) > 15 * Math.atan(extent / 15), 'Moonmirror ring clearance');
    console.log('Moonmirror stone gap, seat gap, ring reach', Math.min(...gaps), seatGap, extent);
  }
  const radius = Math.max(...shapes.map(([x, z, w, h, d]) => Math.hypot(Math.abs(x) + w, Math.abs(z) + h) + d));
  const rim = r - radius;
  const existing = minGap(n, scenery) - 15 * Math.atan(radius / 15);
  const front = 1 + shift;
  // The full rectangle contains both sight lines from P to the speakers.
  const view = [0, front + 0.5, 0.8, 0.5, 0];
  const lane = [0, front + 2, 0.5, 2, 0];
  const sight = Math.min(...shapes.map((s) => clearance(s, view)));
  shapes.forEach((s, i) => {
    for (const t of [...shapes.slice(i + 1), lane]) assert(clearance(s, t) > 0, key + ' overlapping proxies');
  });
  assert(radius <= Number(row[3]), key + ' ground budget');
  assert(sight > 0.25 && rim > 0 && existing > 0, key + ' footprint');
  console.log(key, ...[...values, radius, rim, existing, sight].map((x) => x.toFixed(3)));
}

let closest = Infinity;
for (const [i, a] of routes.entries())
  for (const b of routes.slice(i + 1)) {
    for (const p of a.samples)
      for (const q of b.samples) {
        const chord2 = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2;
        closest = Math.min(closest, chord2);
      }
  }
const separation = 30 * Math.asin(Math.sqrt(closest) / 2);
console.log('Minimum sampled spur separation', separation);
assert(separation > 1.05);

// Sensitivity only. A larger world would also require new planting and spur coordinates.
for (const radius of [18, 20]) {
  const variant = source.replace(/export const RADIUS = [\d.]+;/, 'export const RADIUS = ' + radius + ';');
  const sim = await import(
    'data:text/javascript;base64,' + Buffer.from(variant + '\nexport { legs };').toString('base64')
  );
  assert.equal(sim.RADIUS, radius);
  const first = sim.legs[0].points;
  const cut = first.findIndex((p) => sim.dist(first[0], p) >= 6.7);
  const points = [
    sim.COTTAGE_DOOR,
    ...first.slice(cut),
    ...sim.legs.slice(1).flatMap((l) => l.points),
    sim.COTTAGE_DOOR,
  ];
  const metres = points.slice(1).reduce((d, p, i) => d + sim.dist(points[i], p), 0);
  console.log('Radius, metres, walk s, jog s', radius, metres, metres / sim.WALK_SPEED, metres / sim.JOG_SPEED);
}
