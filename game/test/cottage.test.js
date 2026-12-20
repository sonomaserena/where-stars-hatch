// The cottage greybox (D-061, rebuilt to blueprint r02 by D-062): its measures, where you can stand, the
// layout r02 asks for, and walking the stair both ways.
import test from 'node:test';
import assert from 'node:assert/strict';
import { STOVE, HEARTH, WINDOWS, DIM, measures, at, groundOK, loftOK, createCottage, buildCottage, LABELS, polar, roofAt, loftReach, stairHeight, ROOM_AT } from '../src/core/cottage.js';

test('the measures are blueprint r02 ones: 7 m across, a loft of about a third, a gentler stair', () => {
  const m = measures();
  assert.equal(m.diameter, 7, `diameter ${m.diameter}`);
  assert.ok(Math.abs(m.floor - 38.5) < 0.1, `floor ${m.floor.toFixed(1)} m²`);
  assert.ok(Math.abs(m.apex - 7.25) < 1e-9 && m.risers === 13);
  assert.ok(Math.abs(m.loftShare - 1 / 3) < 0.03, `loft share ${m.loftShare.toFixed(3)}`);
  assert.ok(Math.abs(m.climb - DIM.loft.floor) < 1e-9, 'the risers add up to the loft floor');
  assert.ok(m.rise <= 0.22 && m.going >= 0.22, `rise ${m.rise} going ${m.going.toFixed(3)}`);
  assert.ok(m.pitchDeg <= 38, `stair pitch ${m.pitchDeg.toFixed(1)} degrees`);
  assert.ok(m.underLoft >= 2.3, 'standing room under the loft');
  assert.ok(roofAt(loftReach) - DIM.loft.floor >= DIM.headroom - 1e-9, 'the loft stops where the roof gets too low');
  assert.ok(m.door[1] >= 2.0, 'the doorway clears a 1.7 m doll');
});

test('where you can stand: the floor, not the wall or under the low stair; the loft only above', () => {
  assert.ok(groundOK(0, 0) && groundOK(0, DIM.radius - 0.6));
  assert.ok(!groundOK(0, DIM.radius - 0.1), 'not in the wall');
  const [x, z] = at(3.05, 62);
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

test('the r02 layout: the fire in an inglenook under the loft, the round window over the nook, the beds clear of the chimney breast', () => {
  assert.ok(STOVE.at[1] < DIM.loft.edge, 'the stove stands under the loft');
  assert.ok(STOVE.at[1] + HEARTH.half[1] < DIM.loft.edge - 1.5, 'in a recess well back from the loft edge');
  assert.ok(STOVE.at[0] > 0, 'its chimney rises just right of the back, as CF-03 shows it right of the apex');
  const round = WINDOWS.find(([th]) => th > 0 && th < 60);
  assert.ok(round && round[0] >= 25 && round[0] <= 52, 'the round front window opens onto the companion nook');
  assert.ok(round[0] < DIM.stair.from - 10, 'and not onto the stair');
  // the beds either side of the chimney breast keep at least 0.6 m from it (r02 §9)
  for (const th of [134, 210]) {
    const [bx, bz] = at(DIM.radius - 1.05, th), [cx, cz] = STOVE.at;
    const gap = Math.hypot(bx - cx, bz - cz) - 0.5 - HEARTH.half[0];
    assert.ok(gap >= 0.6, `bed at ${th}° is ${gap.toFixed(2)} m from the breast`);
    assert.ok(loftOK(...at(DIM.radius - 1.6, th)) || bz < DIM.loft.edge, `bed at ${th}° is on the loft`);
  }
});
