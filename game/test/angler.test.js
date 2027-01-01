// The Angler on his bench: he makes room the way his clip does, and the rod goes where his hand is.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createGame } from '../src/core/game.js';
import { newGarden } from '../src/core/save.js';
import { DOCK } from '../src/core/world.js';
import { REST_ARMS, ROOM, LIFT, scoot, anglerClip, heldMoment, rodAt, rodMeshes, take, ROD } from '../src/core/angler.js';
import { readGlb } from '../src/core/creatures.js';
import { v, quatMul } from '../src/core/math.js';

const file = f => new Uint8Array(readFileSync(new URL('../../assets/residents/' + f, import.meta.url)));
test('he slides exactly as his planted feet do in the clip', () => {
  const g = readGlb(file('angler.glb')), a = g.json.animations.find(x => x.name === 'MakeRoom'), c = a.channels.find(x => g.json.nodes[x.target.node].name === 'Root' && x.target.path === 'translation'), s = a.samplers[c.sampler];
  const at = take(g, s.input), to = take(g, s.output);
  at.forEach((t, i) => assert.ok(Math.abs(to[i * 3] + ROOM.far * scoot(t)) < 0.002, `${t.toFixed(2)} s`));
  const [from, end] = [DOCK.seats.anglerStart, DOCK.seats.anglerEnd]; assert.ok(Math.abs(end[0] - from[0] - ROOM.far) < 1e-9, 'and the bench is laid out for that far');
  for (const name of ['Fish', 'Lift', 'Button']) assert.ok(g.json.animations.some(x => x.name === name), name);
});
test('he shifts to his right when you come, and only then can the little one hop up', () => {
  const g = createGame({ garden: newGarden(), start: 'dock', season: 'summer', hour: 18.5 }), A = g.debug.angler, seen = new Set(); for (let i = 0; i < 40; i++) g.update(1 / 30, { x: 0, y: 0 });
  assert.equal(A.room, null, 'the Test room puts you down before he has seen you'); g.debug.teleport(DOCK.at(-2.2, 0.6));
  for (let i = 0; i < 30 * 9; i++) { g.update(1 / 30, { x: 0, y: 0 }); seen.add(g.frame.angler.clip); if (A.room < ROOM.free) assert.ok(A.shift); }
  assert.deepEqual([...seen].slice(0, 2), ['MakeRoom', 'Fish']); assert.equal(A.shift, null); assert.ok(Math.abs(A.seat[0] - DOCK.seats.anglerEnd[0]) < 1e-9);
});
test('one thing at a time: room first, then the snag, then the rod tip', () => {
  assert.equal(anglerClip({ room: 1, snagged: true }).clip, 'MakeRoom'); assert.equal(anglerClip({ room: 6, snagged: true, lift: 1 }).clip, 'Button');
  assert.deepEqual(anglerClip({ lift: 1 }), { clip: 'Lift', at: 1 }); assert.equal(anglerClip({ lift: LIFT }).clip, 'Fish');
  assert.equal(heldMoment('', 3), null); assert.ok(heldMoment('room', 6).moved);
});
test('the rod keeps its length, .17 of it behind his hand, and lies across his knee while he has none free', () => {
  const m = rodMeshes(file('angler-rod.glb')); assert.ok(m.Rod.indices.length < 4000 && m.Cork.indices.length < 4000);
  const q = [0.2, -0.4, 0.1, Math.sqrt(1 - 0.21)], hand = { pos: [1, 2, 3], quat: q }, seat = { pos: [0, 0, 0], quat: [0, 0, 0, 1] }, r = rodAt(hand, seat, 0);
  assert.ok(Math.abs(v.len(v.sub(r.tip, r.pos)) - ROD.long) < 1e-6); assert.ok(Math.abs(v.len(v.sub(hand.pos, r.pos)) - ROD.butt) < 1e-3);
  const p = quatMul(quatMul(q, [...ROD.up, 0]), [-q[0], -q[1], -q[2], q[3]]), along = v.norm(v.sub(r.tip, r.pos)); assert.ok(v.dot(p, along) > 0.999, 'along his grip');
  const down = rodAt(hand, seat, 1); assert.ok(down.tip[2] > 1.2 && down.tip[1] < 1.35, 'out over the water, below his brim');
});
test('spoken to while he shifts along, he looks round at you once he has settled', () => {
  const g = createGame({ garden: newGarden(), start: 'dock' }), A = g.debug.angler, step = s => { for (let i = 0; i < s * 30; i++) g.update(1 / 30, { x: 0, y: 0 }); };
  step(1.4); g.debug.teleport(DOCK.at(-1.0, 0.5)); step(0.5); g.tap('angler'); step(1); assert.equal(g.frame.angler.clip, 'MakeRoom'); assert.equal(g.frame.angler.yaw, 0);
  step(4.5); assert.notEqual(g.frame.angler.yaw, 0); step(12); assert.equal(g.frame.angler.yaw, 0, 'and goes back to his float');
});
test('his page keeps what he has not told you to himself', async () => {
  const { ANGLER } = await import('../src/core/content.js'), { hat, tune, now, ...open } = ANGLER.notes;
  assert.doesNotMatch(Object.values(open).join(' '), /hum|tune|caught this hat/i); for (const c of ['Fish', 'Lift', 'MakeRoom', 'Button']) assert.ok(now[c], c); assert.ok(hat && tune);
});

test('empty hands use the fitted lap rotations without moving the seat or feet', () => {
  const g = readGlb(file('light/angler-winter.glb'));
  const lap = g.json.animations.find(a => a.name === 'LapRest');
  for (const side of ['L', 'R']) {
    const arm = REST_ARMS[side];
    assert.deepEqual(Object.keys(arm), ['UpperArm','Forearm','Hand','Fingers','Thumb'].map(n => n + '.' + side));
    for (const [name, q] of Object.entries(arm)) {
      const c = lap.channels.find(c => g.json.nodes[c.target.node].name === name && c.target.path === 'rotation');
      const lapQ = take(g, lap.samplers[c.sampler].output);
      const angle = 13 * Math.PI / 360;
      const ref = name.startsWith('UpperArm.') ? quatMul([Math.sin(angle), 0, 0, Math.cos(angle)], lapQ) : lapQ;
      const sign = Math.sign(q[3] * ref[3]);
      assert.ok(q.every((x,i) => Math.abs(x - sign * ref[i]) < .00001), name);
    }
  }
});
