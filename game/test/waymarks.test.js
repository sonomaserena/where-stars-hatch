// The signposts and ribbons (D-130): they stand clear of everything, tell the truth, and there’s always one in sight.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildDecor, WAYMARKS, PLACES, TREES, BUSHES, RADIUS, dist, pathDistance } from '../src/core/world.js';
import { signShape, ribbonShape, SIZE } from '../src/core/waymarks.js';
import { WAYMARK_LINES } from '../src/core/content.js';
import { createGame } from '../src/core/game.js';
import { tryoutGarden, cleanChoices } from '../src/core/tryout.js';
import { v, tangent } from '../src/core/math.js';
buildDecor({ season: 'summer' });
const signs = WAYMARKS.filter(w => w.kind === 'sign'), LOOP = ['cottage', 'dock', 'hill', 'orchard'];

test('one signpost at every place, beside the path and clear of the trees, with a board for everywhere else', () => {
  assert.deepEqual(signs.map(s => s.at), LOOP);
  for (const s of signs) assert.deepEqual(s.boards.map(b => b.to), ['dock', 'hill', 'orchard', 'cottage'].filter(p => p !== s.at));
  for (const w of WAYMARKS) { const d = pathDistance(w.n); assert.ok(d > 1.1 && d < 2, 'it’s ' + d + ' m from the path'); for (const t of TREES) assert.ok(dist(t.n, w.n) > t.reach, 'one’s in a ' + t.kind); for (const b of BUSHES) assert.ok(dist(b.n, w.n) > 1); }
});
test('a board to the next place points towards it, and the two ways never point the same way', () => {
  for (const s of signs) {
    const i = LOOP.indexOf(s.at), F = s.frame, way = to => { const b = s.boards.find(b => b.to === to); return v.add(v.mul(F.r, b.side * Math.cos(b.tilt)), v.mul(F.f, Math.sin(b.tilt))); }, next = [LOOP[(i + 1) % 4], LOOP[(i + 3) % 4]];
    for (const to of next) assert.ok(v.dot(way(to), tangent(PLACES[to], s.n)) > 0.7, `${s.at} to ${to}: ${v.dot(way(to), tangent(PLACES[to], s.n))}`);
    assert.ok(v.dot(...next.map(way)) < 0);
  }
});
test('wherever you are on the path, there’s a waymark within sight', () => {
  // the camera is 2.5 m up and 3.9 m behind you, and has to see the top half-metre of a ribbon post over the curve of the planet
  const see = h => Math.acos(RADIUS / (RADIUS + h)) * RADIUS, far = see(2.5) + see(SIZE.ribbon - 0.5) - 3.9;
  for (let k = 0; k < 6000; k++) { const y = 1 - 2 * (k + 0.5) / 6000, a = k * 2.39996, r = Math.sqrt(1 - y * y), p = [r * Math.cos(a), y, r * Math.sin(a)]; if (pathDistance(p) > 0.3) continue; const near = Math.min(...WAYMARKS.map(w => dist(p, w.n))); assert.ok(near < far, near + ' m to the nearest, and you can see ' + far); }
});
test('the shapes are whole, light, and in winter wear snow', () => {
  const all = s => [s.wood, s.boards, s.brass, s.tie, ...(s.tails || []).flatMap(t => [t.cloth, t.stitches]), s.leaves, s.snow].filter(Boolean), tris = L => L.reduce((n, d) => n + d.indices.length / 3, 0);
  for (const season of ['spring', 'summer', 'autumn', 'winter']) for (const s of [signShape(signs[0].boards, season), ribbonShape(season)]) { const L = all(s); for (const d of L) { assert.ok(d.positions.every(Number.isFinite) && d.normals.every(Number.isFinite)); assert.ok(d.indices.every(i => i < d.positions.length / 3)); } assert.ok(tris(L) < 4500, tris(L) + ' triangles'); assert.equal(!!s.snow, season === 'winter'); }
});
test('tap one and you walk over and look at it', () => {
  const { garden } = tryoutGarden(cleanChoices({ place: 'dock' })), g = createGame({ garden, start: 'dock' }), i = WAYMARKS.findIndex(w => w.at === 'dock'), said = []; g.update(1 / 60, {});
  assert.ok(g.targets().some(t => t.id === 'waymark:' + i)); g.tap('waymark:' + i);
  for (let k = 0; k < 60 * 12; k++) { g.update(1 / 60, {}); for (const e of g.events.splice(0)) if (e.type === 'caption') said.push(e.text); }
  assert.ok(said.includes(WAYMARK_LINES.dock), said.join(' / ')); assert.ok(dist(g.player.w.n, WAYMARKS[i].n) < 2.6);
});
test('the camera has room to look at each one, and hands back when you’ve read it', () => {
  WAYMARKS.forEach((w, i) => {
    const { garden } = tryoutGarden(cleanChoices({ place: 'dock' })), g = createGame({ garden, start: 'dock' }); g.update(1 / 60, {}); g.debug.teleport(v.norm(v.add(w.n, v.mul(w.frame.f, 1.8 / RADIUS)))); g.update(1 / 60, {}); g.tap('waymark:' + i);
    for (let k = 0; k < 60 * 3; k++) g.update(1 / 60, {}); const p = g.frame.camera.pos, n = v.norm(p); assert.ok(dist(n, w.n) < 3.6 * Math.tan(25 * Math.PI / 180) / Math.tan(g.frame.camera.fov * Math.PI / 360), `${w.at || 'ribbon'} ${dist(n, w.n)}`);
    for (const t of TREES) assert.ok(dist(n, t.n) > t.reach * 0.85, `the camera’s in a ${t.kind} at the ${w.at || 'ribbon ' + i}`);
    for (let k = 0; k < 60 * 5; k++) g.update(1 / 60, {}); assert.ok(dist(v.norm(g.frame.camera.pos), g.player.w.n) > 2.5);
  });
});
test('stood right in front of a sign, you don’t hide it from yourself', () => {
  WAYMARKS.forEach((w, i) => [-0.5, 0, 0.5].forEach(aside => {
    const { garden } = tryoutGarden(cleanChoices({ place: 'dock' })), g = createGame({ garden, start: 'dock' }); g.update(1 / 60, {}); g.debug.teleport(v.norm(v.add(w.n, v.add(v.mul(w.frame.f, 1.5 / RADIUS), v.mul(w.frame.r, aside / RADIUS))))); g.update(1 / 60, {}); g.tap('waymark:' + i);
    for (let k = 0; k < 60 * 3; k++) g.update(1 / 60, {}); const c = g.frame.camera, me = v.mul(g.player.w.n, RADIUS), ray = v.sub(c.target, c.pos), t = v.dot(v.sub(me, c.pos), ray) / v.dot(ray, ray), off = v.sub(v.sub(me, c.pos), v.mul(ray, t)), flat = v.sub(off, v.mul(g.player.w.n, v.dot(off, g.player.w.n)));
    assert.ok(t > 1 || v.len(flat) > 0.45, `${w.at || 'ribbon ' + i}, ${aside}: ${v.len(flat).toFixed(2)}`);
  }));
});
