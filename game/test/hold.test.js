// The camera keeps hold of someone, and looks round from a bench (build plan 2.4; D-089, D-106).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createGame } from '../src/core/game.js';
import { createRooms } from '../src/core/rooms.js';
import { everyday } from '../src/core/lens.js';
import { project } from '../src/core/movement.js';
import { hidden, STEADY } from '../src/core/hold.js';
import { DOCK, HILL, RADIUS, dist } from '../src/core/world.js';
import { v, tangent, signedAngle } from '../src/core/math.js';
import { newGarden } from '../src/core/save.js';
import { sow } from '../src/core/planting.js';

const PHONE = 390 / 844, STILL = { x: 0, y: 0 };
const evening = (o = {}) => { const garden = newGarden(new Date('2026-07-01T18:00:00')); garden.hatched = { name: 'Pip', family: 'bunny' }; const g = createGame({ garden, now: Date.parse('2026-07-01T18:00:00'), season: 'summer', ...o }); run(g, 0.2); return g; };
function run(g, s, input = STILL, see) { for (let t = 0; t < s; t += 1 / 30) { const f = g.update(1 / 30, input); g.events.length = 0; see?.(f, g); } return g.frame; }
const put = (g, n, look) => { const p = g.player; p.auto = null; g.debug.teleport(n); p.w.f = tangent(look ? v.sub(look, n) : p.w.f, p.w.n); g.camera.heading = p.w.f; run(g, 0.2); };
const seen = (g, p) => project(g.frame.camera, g.frame.camera.fov, PHONE, p), on = (q, m = 0.02, foot = 0.8) => !!q && q[0] > m && q[0] < 1 - m && q[1] > m && q[1] < foot;
const face = g => g.debug.hold.face, body = (n, r = 0.3) => ({ a: v.mul(n, RADIUS + 0.15), b: v.mul(n, RADIUS + 1.2), r });

test('tap someone and they stay in the picture while you walk all round them, and nothing of you is across their face', () => {
  const g = evening(), n = HILL.at(...HILL.chair); put(g, HILL.at(0.9, -1.6), n); g.tap('telescope'); run(g, 2);
  assert.equal(g.held, 'telescope'); assert.equal(g.frame.held.id, 'telescope'); let out = 0, all = 0, both = 0;
  for (const [x, y, s] of [[1, 0, 1], [0, 1, 0.8], [-1, 0, 1.6], [0, -1, 1], [0, 0, 1.5]]) run(g, s, { x: x * 0.6, y: y * 0.6 }, () => { if (!g.held) return; all++; if (!on(seen(g, face(g)))) out++; if (on(seen(g, v.mul(g.player.w.n, RADIUS + 0.7)), 0, 0.95)) both++; });
  assert.ok(all > 100, 'still held: ' + all); assert.equal(out, 0, out + ' of ' + all + ' frames without it'); assert.ok(both / all > 0.9, 'you too: ' + both / all);
  assert.ok(!hidden(g.frame.camera.pos, [face(g)], [body(g.player.w.n)]), 'and you aren’t in the way');
});

test('standing right between the camera and the little one, the view steps to the clear side', () => {
  const g = evening(), n = DOCK.at(-4.5, 3); put(g, n, DOCK.at(0, 3)); g.tap('hatchling'); run(g, 4);
  assert.equal(g.held, 'hatchling'); assert.ok(!hidden(g.frame.camera.pos, [face(g)], [body(g.player.w.n)])); assert.ok(on(seen(g, face(g))));
  const side = g.camera.heading; run(g, 3); assert.ok(Math.abs(signedAngle(side, g.camera.heading, g.player.w.n)) < 0.25, 'and then keeps still');
});

test('a drag circles whoever is held, and your finger is never argued with', () => {
  const g = evening(); put(g, HILL.at(0.9, -1.6), HILL.at(0, 0)); g.tap('telescope'); run(g, 3); const h = [...g.camera.heading], u = v.norm(face(g)); let turned = 0, last = h;
  run(g, 3, STILL, () => { g.turnCamera(0.05, 0); turned += signedAngle(last, g.camera.heading, u); last = g.camera.heading; assert.ok(on(seen(g, face(g)))); });
  assert.ok(turned > 3.6, 'round it goes: ' + turned);
});

test('it lets go at a tap on the ground, when you walk well away, and when you sit down', () => {
  const g = evening(); put(g, HILL.at(0.9, -1.6), HILL.at(0, 0)); g.tap('telescope'); run(g, 1); g.letGo(); run(g, 1); assert.equal(g.held, null); assert.equal(g.frame.held, null);
  g.tap('telescope'); run(g, 1); let jump = 0, was = g.frame.camera.pos; run(g, 8, { x: 0, y: -1 }, f => { jump = Math.max(jump, v.len(v.sub(f.camera.pos, was))); was = f.camera.pos; }); assert.equal(g.held, null, 'walked off, ' + dist(g.player.w.n, HILL.at(0, 0))); assert.ok(jump < 0.7, 'without a jump: ' + jump);
  put(g, DOCK.at(-1.6, 0.4), DOCK.at(-0.5, 1)); g.tap('angler'); run(g, 0.3); assert.equal(g.held, 'angler'); g.tap('bench'); run(g, 5); assert.equal(g.player.mode, 'sitting'); assert.equal(g.held, null);
});

test('after a talk the view stays on the side it left you, still holding them', () => {
  const g = evening(); put(g, DOCK.at(-1.0, 0.1), DOCK.at(-0.5, 1)); g.tap('angler'); run(g, 2); assert.equal(g.camera.override, 'talk'); const way = v.sub(g.frame.camera.target, g.frame.camera.pos);
  run(g, 14); assert.equal(g.camera.override, null); assert.equal(g.held, 'angler'); assert.ok(on(seen(g, face(g))));
  const u = g.player.w.n; assert.ok(Math.abs(signedAngle(tangent(way, u), tangent(v.sub(g.frame.camera.target, g.frame.camera.pos), u), u)) < 1.0);
});

test('nobody held: walking toward the camera doesn’t spin it, walking on brings it round behind you, and it never tilts to the ground', () => {
  const g = evening(); const free = () => { put(g, DOCK.at(-5, 5), DOCK.at(-9, 9)); };
  free(); g.turnCamera(1.2, 0); run(g, 1.5); const h = [...g.camera.heading]; run(g, 0.7, { dir: g.player.w.f }); assert.ok(Math.abs(signedAngle(h, g.camera.heading, g.player.w.n)) < 0.1, 'not at once');
  run(g, 6, { dir: g.player.w.f }); assert.ok(Math.abs(signedAngle(g.camera.heading, g.player.w.f, g.player.w.n)) < 0.35, 'but before long');
  free(); let turned = 0, last = g.camera.heading; run(g, 3, { x: 0, y: -1 }, () => { turned += Math.abs(signedAngle(last, g.camera.heading, g.player.w.n)); last = g.camera.heading; }); assert.ok(turned < 0.5, 'toward it: ' + turned);
  free(); for (let i = 0; i < 60; i++) { g.turnCamera(0, 0.1); run(g, 0.05); } assert.ok(g.camera.pitch <= STEADY.high + 0.01); for (let i = 0; i < 120; i++) { g.turnCamera(0, -0.1); run(g, 0.05); } assert.ok(g.camera.pitch >= STEADY.low - 0.01);
  // these two are left as they came, for whoever plays next
  for (let i = 0; i < 10 && g.camera.pitch < 0.36; i++) { g.turnCamera(0, 0.03); run(g, 1); }
});

const sit = (o) => { const g = evening(o); put(g, DOCK.at(-1.4, 0.6)); g.debug.hatch.w.n = DOCK.at(-0.9, 0.6); g.tap('bench'); run(g, 6); assert.equal(g.player.mode, 'sitting'); return g; };
test('the bench opens looking at the water, just as it did', () => {
  const g = sit(), raw = g.camera.lastPose; assert.ok(v.len(v.sub(raw.pos, [0, 1, 2].map(i => DOCK.frame.o[i] + DOCK.frame.r[i] * -0.72 + DOCK.frame.u[i] * 3.1 + DOCK.frame.f[i] * 5.3))) < 0.02);
});
test('from the bench you can look all the way round. Both faces are clear from the pond side, the water never comes near, and nothing but Stand up gets you up', () => {
  const g = sit({ hour: 18.5 }), turned = []; let low = 9;
  run(g, 9, STILL, f => { g.turnCamera(0.03, -0.02); low = Math.min(low, v.len(f.camera.pos) - RADIUS); turned.push(g.debug.seat.turn); }); assert.ok(Math.max(...turned) > 3 && Math.min(...turned) < -3, 'all the way round'); assert.ok(low > 0.9, 'over the water: ' + low);
  g.debug.seat.turn = Math.PI; run(g, 4); const L = g.debug.faces(); assert.equal(L.length, 3, 'you, the Angler and the little one'); for (const p of L) assert.ok(on(seen(g, p)), 'in the picture ' + seen(g, p));
  assert.ok(!hidden(g.frame.camera.pos, L, [{ a: g.frame.rod.grip, b: g.frame.rod.tip, r: 0.05 }]), 'the rod isn’t across anybody'); const float = seen(g, g.frame.rod.tip); assert.ok(on(float, 0), 'and it comes out toward you');
  const t = g.debug.seat.turn; run(g, 1, { x: 1, y: 0 }); assert.equal(g.player.mode, 'sitting'); assert.ok(Math.abs(g.debug.seat.turn - t) > 0.5, 'the stick turns it');
  for (const id of ['door', 'birdsong', 'telescope', 'orchard:basket']) { g.tap(id); run(g, 0.5); assert.equal(g.player.mode, 'sitting', id); }
  g.act('stand'); run(g, 1); assert.equal(g.player.mode, 'free');
});
test('Go inside, in the bar, still takes you home from either bench', () => {
  const g = sit(); g.act('home'); run(g, 3); assert.equal(g.player.mode, 'free'); assert.ok(dist(g.player.w.n, DOCK.at(-1.55, 1.08)) > 1);
  const m = evening({ start: 'moongarden' }); m.tap('gardenbench'); run(m, 16); const n = m.player.w.n; m.act('home'); run(m, 6); assert.equal(m.player.mode, 'free'); assert.ok(dist(m.player.w.n, n) > 1.5);
});
test('the rod as it’s drawn is kept off faces too, from a quarter of the way round', () => {
  const g = sit(), n = DOCK.at(-1.0, -0.4), grip = v.mul(DOCK.at(-0.05, 0.8), RADIUS + 0.55), tip = v.mul(n, RADIUS + 1.45); g.rodAt(grip, tip);
  for (const from of [1.2, 2.2, 2.7, -2.7, -2.2]) { g.debug.seat.turn = from; run(g, 4); assert.ok(!hidden(g.frame.camera.pos, g.debug.faces(), [{ a: grip, b: tip, r: 0.05 }]), 'from ' + from); }
});
test('the frog can be looked at from the bench, and the view comes back to the two of you', () => {
  const g = sit(); g.debug.setHour(18.8); run(g, 1); assert.ok(g.debug.frog.visible); g.tap('frog'); run(g, 1.5); assert.equal(g.camera.override, 'frog'); assert.ok(g.garden.journal.pondFrog); assert.equal(g.player.mode, 'sitting'); run(g, 8); assert.equal(g.camera.override, 'bench');
});
test('the Moon Garden’s bench works the same way', () => {
  const g = evening({ start: 'moongarden' }); g.tap('gardenbench'); run(g, 16); assert.equal(g.player.mode, 'sitting'); let low = 9; run(g, 8, STILL, f => { g.turnCamera(0.035, 0); low = Math.min(low, v.len(f.camera.pos) - RADIUS); }); assert.ok(low > 0.9);
  g.debug.seat.turn = Math.PI; run(g, 4); for (const p of g.debug.faces()) assert.ok(on(seen(g, p)), String(seen(g, p))); run(g, 1, { x: 0, y: 1 }); assert.equal(g.player.mode, 'sitting');
});
test('and by the fire, the stick looks about and doesn’t get you up', () => {
  const r = createRooms(); r.enter({ with_: false }); const go = (s, i = STILL) => { for (let t = 0; t < s; t += 1 / 30) r.update(1 / 30, i, PHONE); }; go(0.5); r.act('room:sit1'); go(10); assert.ok(r.walker.seat);
  const was = r.cam.yaw; go(1.5, { x: -1, y: 0 }); assert.ok(r.walker.seat); assert.ok(Math.abs(r.cam.yaw - was) > 0.15); r.act('room:out'); go(1); assert.ok(r.walker.seat); r.act('room:stand'); go(1); assert.ok(!r.walker.seat);
});
test('with motion reduced it’s there almost at once', () => {
  const g = evening({ reducedMotion: true }); put(g, HILL.at(0.9, -1.6), HILL.at(0, 0)); g.tap('telescope'); run(g, 0.6); const a = g.camera.lastPose.pos; run(g, 1); assert.ok(v.len(v.sub(a, g.camera.lastPose.pos)) < 0.1, String(v.len(v.sub(a, g.camera.lastPose.pos))));
});
test('a flower that’s growing can be held too, and bare soil can’t', () => {
  const garden = newGarden(new Date('2026-07-01T18:00:00')), now = Date.parse('2026-07-01T18:00:00'); garden.hatched = { name: 'Pip', family: 'bunny' }; garden.seeds = [sow(3, now - 80 * 3600000)];
  const g = createGame({ garden, now, wallTime: () => now, canPlant: () => true, season: 'summer', start: 'moongarden' }); run(g, 0.2); g.tap('soil:3'); run(g, 3); assert.equal(g.held, 'soil:3'); assert.ok(on(seen(g, face(g))), String(seen(g, face(g))));
  const u = evening({ start: 'moongarden', canPlant: () => true }); u.tap('soil:4'); assert.equal(u.held, null);
});

test('Photo selects without an action and circles without advancing a visit', () => {
  const g = evening(), state = () => structuredClone([g.visit, g.frame.player, g.frame.hatchling, g.events, g.player.auto]);
  const before = state(), eye = g.frame.camera.pos;
  g.photoHold('hatchling');
  assert.equal(g.held,'hatchling');
  g.turnCamera(.75,.1); g.zoom(.8);
  let camera;
  for (let i=0;i<120;i++) camera = g.reframe(1/30);
  assert.notDeepEqual(camera.pos,eye);
  assert.deepEqual(state(),before);
  const t = g.visit.time;
  g.update(1/30,STILL);
  assert.equal(g.visit.time,t+1/30);
});
