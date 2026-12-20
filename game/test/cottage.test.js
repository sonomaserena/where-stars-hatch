// The cottage greybox (D-061): its measures, where you can stand, and walking the stair both ways.
import test from 'node:test';
import assert from 'node:assert/strict';
import { STOVE, DIM, measures, groundOK, loftOK, createCottage, buildCottage, LABELS, polar, roofAt, loftReach, stairHeight, ROOM_AT } from '../src/core/cottage.js';

test('the measures sit inside the brief: 5–6 m across, a loft of about a third, a usable stair', () => {
  const m = measures();
  assert.ok(m.diameter >= 5 && m.diameter <= 6, `diameter ${m.diameter}`);
  assert.ok(Math.abs(m.loftShare - 1 / 3) < 0.03, `loft share ${m.loftShare.toFixed(3)}`);
  assert.ok(Math.abs(m.climb - DIM.loft.floor) < 1e-9, 'the risers add up to the loft floor');
  assert.ok(m.rise <= 0.22 && m.going >= 0.22, `rise ${m.rise} going ${m.going.toFixed(3)}`);
  assert.ok(m.pitchDeg <= 42, `stair pitch ${m.pitchDeg.toFixed(1)} degrees`);
  assert.ok(m.underLoft >= 2.3, 'standing room under the loft');
  assert.ok(roofAt(loftReach) - DIM.loft.floor >= DIM.headroom - 1e-9, 'the loft stops where the roof gets too low');
  assert.ok(m.door[1] >= 2.0, 'the doorway clears a 1.7 m doll');
});

test('where you can stand: the floor, not the wall or under the low stair; the loft only above', () => {
  assert.ok(groundOK(0, 0) && groundOK(0, DIM.radius - 0.6));
  assert.ok(!groundOK(0, DIM.radius - 0.1), 'not in the wall');
  const [x, z] = [2.45 * Math.sin(60 * Math.PI / 180), 2.45 * Math.cos(60 * Math.PI / 180)];
  assert.ok(!groundOK(x, z), 'not inside the stair while it is low');
  assert.ok(loftOK(0, -2) && !loftOK(0, 0), 'the loft is over the back');
  assert.ok(stairHeight(DIM.stair.from - 3) === 0 && Math.abs(stairHeight(DIM.stair.to + 3) - DIM.loft.floor) < 1e-9);
});

function run(room, input, seconds, until = () => false) {
  for (let t = 0; t < seconds; t += 1 / 30) { room.update(1 / 30, input); if (until()) return true; }
  return false;
}

test('tap-to-travel climbs from the door to the loft and back down again', () => {
  const room = createCottage(); room.enter();
  const w = room.walker;
  assert.equal(room.frame().action.id, 'cottage:out', 'by the door: go outside');
  room.act('cottage:stairs');
  assert.ok(run(room, {}, 30, () => w.level === 'loft' && !room.auto), 'reached the loft');
  assert.ok(Math.abs(w.y - DIM.loft.floor) < 0.05, `standing on the loft floor, y ${w.y.toFixed(2)}`);
  assert.ok(loftOK(w.x, w.z));
  room.act('cottage:stairs');
  assert.ok(run(room, {}, 30, () => w.level === 'ground' && !room.auto), 'back downstairs');
  assert.ok(w.y < 0.05 && groundOK(w.x, w.z));
});

test('the stick walks to the hearth under the loft, and the walls stop you', () => {
  const room = createCottage(); room.enter();
  const w = room.walker;
  run(room, { x: 0, y: 1 }, 6);   // straight in, away from the camera at the door
  assert.ok(w.z < -1.9 && groundOK(w.x, w.z), `walked up to the fire, z ${w.z.toFixed(2)}`);
  assert.ok(w.z > STOVE.at[1] + STOVE.half[1], 'and stopped in front of it, not inside');
  assert.ok(polar(w.x, w.z)[0] <= DIM.radius - DIM.body + 1e-6);
  assert.equal(room.frame().loft, false, 'the loft lifts away while you are under it');
  const f = room.frame();
  assert.equal(f.show.filter(Boolean).length, 7, 'the wall pieces toward the camera are hidden');
  assert.ok(f.camera.pos[1] > ROOM_AT[1] + 3, 'the camera looks down into the room');
});

test('the greybox builds: twelve wall pieces, the loft, the stair, the overlay and its labels', () => {
  const g = buildCottage();
  assert.equal(g.shell.length, 12);
  for (const m of [g.floor, g.stair, g.loft, g.edge, g.fire, g.glow, g.overlay.ground, g.overlay.upper, ...g.shell.map(s => s.mesh)]) {
    assert.ok(m.indices.length > 0 && m.indices.length % 3 === 0);
    assert.ok(Math.max(...m.indices) < m.positions.length / 3);
    assert.ok(m.positions.every(Number.isFinite));
  }
  for (const zone of ['Door', 'Keepsakes', 'Kitchen', 'Hearth', 'Living', 'Washroom', 'Stairs', 'Companion nook', 'Reading and Orrery', 'Two beds', 'Second person', 'Largest companion'])
    assert.ok(LABELS.some(l => l.text === zone), zone);
});
