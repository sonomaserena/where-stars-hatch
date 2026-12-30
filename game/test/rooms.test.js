// Living in the cottage (D-134): where you can walk, the stairs, the chairs, the little one coming too, and the way out
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRooms, toWorld, groundOK, loftOK, route, DOOR, STAIRS, SPOTS, BEDSIDE, BED } from '../src/core/rooms.js';
import { createGame } from '../src/core/game.js';
import { cleanChoices, tryoutGarden } from '../src/core/tryout.js';

const step = (r, secs, inp = {}) => { let f; for (let i = 0; i < secs * 30; i++) f = r.update(1 / 30, inp, 1.4); return f || r.frame(); };
const inside = (o = {}) => { const r = createRooms(); r.enter({ with_: true, ...o }); step(r, 0.2); return r; };

test('every spot worth walking to can be walked to', () => {
  assert.ok(groundOK(...DOOR));
  for (const s of SPOTS) { const way = route(...DOOR, ...s.at); assert.ok(way?.length, s.id); }
  assert.ok(route(...DOOR, ...STAIRS.foot)?.length, 'the stairs'); assert.ok(loftOK(...BEDSIDE));
});

test('you can’t be walked through a wall or the furniture', () => {
  for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, 0.7]]) { const r = inside(); for (let i = 0; i < 300; i++) { r.update(1 / 30, { x, y }, 1.4); const w = r.walker; if (w.floor === 'ground') assert.ok(groundOK(w.x, w.z, 0.1), `${w.x} ${w.z}`); } }
});

test('up the stairs to the loft, and the little one comes too', () => {
  const r = inside(); r.act('room:stairs'); step(r, 20);
  assert.equal(r.walker.floor, 'loft'); assert.ok(r.walker.y > 2.2); assert.ok(r.pet.on && r.pet.y > 2, 'the little one: ' + r.pet.y);
});

test('bed is somewhere you go, and get up from, with nothing decided for you (D-135)', () => {
  const r = inside(); r.act('room:bed'); let f = step(r, 14);
  assert.ok(f.bed.settled && f.bed.quilt === 1); assert.equal(f.player.lids, 1); assert.equal(f.player.lying, 1); assert.equal(f.pet.nap, 1); assert.equal(f.player.clip, 'Idle');
  assert.equal(r.tapFloor({}), false); assert.deepEqual(r.targets(), []); assert.equal(r.action().id, 'room:up');
  r.act('room:up'); f = step(r, BED.up + 1.5); assert.equal(f.bed, null); assert.equal(r.walker.floor, 'loft'); assert.ok(loftOK(r.walker.x, r.walker.z)); assert.equal(f.player.lids, 0); assert.ok(r.pet.nap === 0 && Math.abs(r.pet.y - r.walker.y) < 0.05);
  r.act('room:bed'); step(r, 8); step(r, BED.up + 0.5, { x: 0, y: 1 }); assert.equal(r.walker.bed, null, 'walking off gets you up as well');
  const q = inside(); q.act('room:stairs'); step(q, 9); q.calm(true); q.act('room:bed'); f = step(q, 9); assert.ok(f.bed.settled, 'with less motion you’re simply there');
  // and on the way in nothing jumps
  const s = inside(); s.act('room:bed'); let last = null; for (let i = 0; i < 600; i++) { const { pos } = s.update(1 / 60, {}, 0.56).player; if (last) assert.ok(Math.hypot(...pos.map((p, k) => p - last[k])) < 0.06, 'a jump at ' + i); last = pos; }
});

test('the stairs are easy to get to: there’s room beside the little one’s bed, and you needn’t be exact (D-135)', () => {
  const room = (x, z) => { let k = 0; while (k < 1 && groundOK(x - k, z)) k += 0.02; return k; }; assert.ok(room(1.9, 1.55) > 0.7, 'the way past: ' + room(1.9, 1.55));
  // with the stick held roughly the right way, from here and there on the floor
  for (const [x, z, sx, sy] of [[1.6, 1.5, 1, 0], [1.6, 1.5, 0.9, 0.25], [1.6, 1.5, 0.9, -0.3], [1.2, 1.7, 1, 0], [1.2, 1.7, 0.9, -0.3], [1.5, 1.2, 0.9, -0.3], [1.75, 1.42, 1, 0]]) {
    const r = inside({ with_: false }); Object.assign(r.walker, { x, z }); let t = 0; while (r.walker.floor === 'ground' && t < 1.5) { r.update(1 / 60, { x: sx, y: sy }, 0.56); t += 1 / 60; } assert.equal(r.walker.floor, 'stair', [x, z, sx, sy].join(' '));
  }
});

test('a slow picture never slows your feet (D-135)', () => {
  const gone = fps => { const r = inside({ with_: false }), z = r.walker.z; for (let i = 0; i < fps; i++) r.update(1 / fps, { x: 0, y: 1 }, 1.4); return z - r.walker.z; }, quick = gone(60);
  for (const fps of [30, 12, 5]) assert.ok(Math.abs(gone(fps) - quick) < 0.2, fps + ' a second: ' + gone(fps) + ' against ' + quick);
});

test('sitting by the fire shows the hearth, and getting up gives the room back', () => {
  const r = inside(); r.act('room:sit1'); const f = step(r, 12);
  assert.ok(r.walker.seat); assert.equal(r.cam.nook, 'hearth'); assert.equal(f.action.id, 'room:stand');
  r.act('room:stand'); step(r, 3); assert.ok(!r.walker.seat); assert.equal(r.cam.nook, null);
});

test('two taps on the stove look at the hearth, two more come back', () => {
  const r = inside(), f = step(r, 0.5), eye = f.camera.pos, d = toWorld(0, 0.9, -2.8).map((x, i) => x - eye[i]), l = Math.hypot(...d), ray = { o: eye, d: d.map(x => x / l) };
  r.tapTwice(ray); assert.equal(r.cam.nook, 'hearth'); r.tapTwice(ray); assert.equal(r.cam.nook, null);
});

test('without a little one along, nobody follows', () => { const r = createRooms(); r.enter({ with_: false }); assert.equal(step(r, 1).pet, null); });

test('the way out is where you came in', () => { const r = inside(); assert.equal(step(r, 0.5).action.id, 'room:out'); assert.equal(r.act('room:out'), 'out'); });

test('the purple door: up the path, in, and out again on the step with the garden running on', () => {
  const { garden } = tryoutGarden(cleanChoices({ place: 'doorstep' })), g = createGame({ garden, start: 'doorstep' }); g.rooms.open = true;
  g.act('door'); let went = null; for (let i = 0; i < 900 && !went; i++) { g.update(1 / 30, {}); went = g.events.splice(0).find(e => e.type === 'indoors'); }
  assert.ok(went, 'never got to the door'); g.comeOut(true); g.update(1 / 30, {}); assert.equal(g.frame.action?.id, 'door');
});

test('Look here turns you to the camera and back again, inside and out, and walking lets go of it (D-137)', () => {
  const r = inside(); step(r, 1); const was = [...r.walker.face], turn = (on, n = 60) => { let ok; for (let i = 0; i < n; i++) { ok = r.gaze(on, 1 / 30); r.update(1 / 30, {}, 1.4); } return ok; };
  assert.equal(turn(false), true); assert.deepEqual(r.walker.face, was, 'nothing turns until you ask');
  turn(true); assert.ok(r.walker.face[1] > 0.7, 'towards the open side, where the camera is'); turn(false); assert.ok(r.walker.face[0] * was[0] + r.walker.face[1] * was[1] > 0.999);

  const g = createGame({ garden: tryoutGarden(cleanChoices({ place: 'garden' })).garden, seed: 7 }), go = (n, inp = {}, at) => { let ok; for (let i = 0; i < n; i++) { ok = g.gaze(at || null, 1 / 30); g.update(1 / 30, inp); } return ok; }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  go(120); const f = [...g.player.w.f], n = g.player.w.n, pet = [...g.frame.hatchling.pos], cam = n.map((x, i) => x * 16.5 - f[i] * 4);
  assert.equal(go(60, {}, cam), true); assert.ok(dot(g.player.w.f, f) < -0.98, 'round to face the camera'); assert.ok(Math.hypot(...g.frame.hatchling.pos.map((x, i) => x - pet[i])) < 0.4, 'and the little one stays where it was');
  go(60); assert.ok(dot(g.player.w.f, f) > 0.998, 'and back');
  go(30, {}, cam); go(20, { x: 0, y: 1 }, cam); const on = [...g.player.w.f]; go(40); assert.ok(dot(g.player.w.f, on) > 0.99, 'once you’ve walked, there’s nothing to turn back to');
});

test('framing a held moment moves only the cottage camera and obeys the tripod', () => {
  const r = inside(), before = structuredClone([r.walker,r.pet]), eye = r.frame().camera.pos;
  r.cam.turn(.7,.1);
  let camera;
  for (let i=0;i<90;i++) camera = r.reframe(1/30,.5);
  assert.notDeepEqual(camera.pos,eye);
  r.cam.hold(true); r.cam.turn(-2,.1);
  assert.deepEqual(r.reframe(.1,.5),camera);
  assert.deepEqual([r.walker,r.pet],before);
});
