// Living in the cottage (D-134): where you can walk, the stairs, the chairs, the little one coming too, and the way out
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRooms, toWorld, groundOK, loftOK, route, DOOR, STAIRS, SPOTS, BEDSIDE } from '../src/core/rooms.js';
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
  assert.equal(r.act('room:bed'), 'bed');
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
