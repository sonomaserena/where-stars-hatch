// What the Angler does on his bench, and when (CH-01; his making-room and snagged-line clips). Plain numbers:
// render/playcanvas.js plays his clips and src/app/main.js puts the rod in his hand. Engine-independent.
import { v, clamp, smooth, hex, quatMul, quatFromY as alongY } from './math.js';
import { readGlb } from './creatures.js';

import { RADIUS } from './world.js';
import { EVENING } from './sky.js';
import { DARK } from './juniper.js';
import { ROUND } from './lap-line.js';

// Morning is a separate sky blend over the afternoon clock. Packing ends fishing
// immediately, even when company keeps him on the bench a little longer.
export function anglerDay({ hour, morning }, season) {
  if (!morning && hour >= DARK) return 'packed';
  return season !== 'winter' && (morning || hour >= EVENING.frog) ? 'fish' : 'rest';
}

// A conservative sphere around the seated body. Reject the far side of
// the planet too, or looking downhill could hold him there all night.
export function dockInView({ pos, target, up }, seat, aspect, fov) {
  const centre = v.add(seat, v.mul(v.norm(seat), .7)), d = v.sub(centre, pos);
  const closest = v.add(pos, v.mul(d, clamp(-v.dot(pos, d) / v.dot(d, d), 0, 1)));
  if (v.len(closest) < RADIUS - 1) return false;
  const forward = v.norm(v.sub(target, pos)), right = v.norm(v.cross(forward, up));
  const depth = v.dot(forward, d), t = Math.tan(fov * Math.PI / 360);
  const inside = (axis, slope) => Math.abs(v.dot(axis, d)) <= depth * slope + Math.hypot(1, slope);
  return depth > -1 && inside(right, t * aspect) && inside(v.cross(right, forward), t);
}

const ramp = (t, a, b) => smooth((t - a) / (b - a));
// Making room is two small scoots to his right, his left hand flat on the seat he's giving up. The clip was made with the
// slide in it (experiments/resident-rigs/angler_moves.py, `room`), so this has to stay the same curve: his feet are planted by it.
export const ROOM = { seconds: 5, stop: 2.92, free: 4.2, far: 0.34 };   // free: his hand comes away and the seat is yours
export const scoot = t => (ramp(t, 1.28, 1.82) + ramp(t, 2.38, 2.92)) / 2;
// CH-01 LapRest with the upper arms pitched down 13° for bare hands. Leave Sit
// and the shifting weight of MakeRoom intact, without loading the winter outfit.
export const REST_ARMS = { L: {}, R: {} };
for (const [side, s] of [['L', 1], ['R', -1]]) {
  const arm = REST_ARMS[side];
  arm['UpperArm.' + side] = [-.73757, -.24452 * s, -.61528 * s, -.13280];
  arm['Forearm.' + side] = [-.28662, .08845 * s, -.15922 * s, .94057];
  arm['Hand.' + side] = [.08163, .14905 * s, -.25069 * s, .95304];
  arm['Fingers.' + side] = [-.15477, -.02951 * s, .22288 * s, .96203];
  arm['Thumb.' + side] = [.03841, .10517 * s, .0406 * s, .99288];
}

export const LIFT = 2.75;            // seconds he takes to raise the rod tip and let it down
export const LOOPS = ['Fish', 'Button'];
// a choice in the Test room, over and over with a rest between: which clip, and how far through it
const HELD = { fish: 'Fish', lift: 'Lift', room: 'MakeRoom', snag: 'Button' };
export function heldMoment(name, t) {
  const clip = HELD[name]; if (!clip) return null;
  const long = clip === 'MakeRoom' ? ROOM.seconds : clip === 'Lift' ? LIFT : 0, at = long ? t % (long + 2.5) : 0;
  return !long || at < long ? { clip, at } : { clip: 'Fish', at: 0, moved: clip === 'MakeRoom' };
}
// In winter there's no fishing. He has a length of line in his lap to see to, in a slow round: rest, gather, guide, lay it down, look up
// (experiments/resident-rigs/angler_winter.py, `beats`). A beat can be held still in the Test room.
export const LAP_BEATS = { lapRest: 0.6, lapGather: 2.1, lapGuide: 4.9, lapLay: 6.6, lapUp: 9.5 };
// clip, at: what he'd be doing anyway. t: seconds into the round. heeding: somebody has his attention, and his hands wait on his knees
export function lapMoment({ clip, at, t, heeding, held = '' }) {
  if (clip === 'MakeRoom') return { clip: 'LapRoom', at };
  if (heeding) return { clip: 'LapRest', at: 0 };
  return held in LAP_BEATS ? { clip: 'Lap', at: LAP_BEATS[held], held: true } : { clip: 'Lap', at: t % ROUND };
}
// what he's doing now. room: seconds since he began making room, or null. lift: seconds into raising the tip, or null
export function anglerClip({ room = null, lift = null, snagged = false }) {
  if (room != null && room < ROOM.seconds) return { clip: 'MakeRoom', at: room };
  if (snagged) return { clip: 'Button', at: 0 };
  return lift != null && lift < LIFT ? { clip: 'Lift', at: lift } : { clip: 'Fish', at: 0 };
}

// The rod, in the frame of the bone it hangs on, and where it lies while both his hands are at the button: butt beside his
// hip, over his right knee and out above the water, so the line comes to him under the brim of his hat. Measured from where he sits: x to his left, y up, z to the water.
export const ROD = { bone: 'Grip.R', up: [-0.567, 0.1081, -0.8166], butt: 0.17, long: 1.85,
  laid: { p: [-0.27, 0.42, -0.12], q: alongY(v.norm([-0.12, 0.42, 0.9])) } };
export const BUTTON_AT = { bone: 'Spine', p: [0.147, 0.18, 0.297] };   // the upper button, where the line catches
const turned = (q, p) => { const [x, y, z, w] = q, t = v.mul(v.cross([x, y, z], p), 2); return v.add(v.add(p, v.mul(t, w)), v.cross([x, y, z], t)); };
const blend = (a, b, k) => { const s = a.reduce((n, x, i) => n + x * b[i], 0) < 0 ? -1 : 1, q = a.map((x, i) => x * (1 - k) + b[i] * s * k), l = Math.hypot(...q); return q.map(x => x / l); };
const HOLD = alongY(v.norm(ROD.up));
// hand: the grip bone's { pos, quat }. seat: the Angler's own. down: 0 in his hand, 1 across his knee
export function rodAt(hand, seat, down) {
  const hq = quatMul(hand.quat, HOLD), hp = v.sub(hand.pos, turned(hq, [0, ROD.butt, 0]));
  const k = smooth(down), sq = quatMul(seat.quat, ROD.laid.q), sp = v.add(seat.pos, turned(seat.quat, ROD.laid.p));
  const quat = blend(hq, sq, k), pos = v.lerp(hp, sp, k);
  return { pos, quat, tip: v.add(pos, turned(quat, [0, ROD.long, 0])) };
}

// where the cork hangs while the line is round his button: over his lap, a little out from the cardigan
export const corkAt = (snag, seat) => v.add(snag, turned(seat.quat, [-0.05, -0.2, 0.12]));

// a face for each moment, on the pieces every resident has (core/acting.js poses them)
export const anglerFace = (clip, at) => (clip === 'Button' ? 'snag' : clip === 'MakeRoom' && at > 0.9 ? 'room' : 'neutral');
export const glance = a => clamp(a * 57.3, -30, 30);   // how far he turns his head to whoever's talking to him

// the sculpted rod and cork as plain meshes, coloured as on his sheet
export function take({ json, bin }, i) {   // one accessor, wherever it starts in its view
  const a = json.accessors[i], T = { 5126: Float32Array, 5125: Uint32Array, 5123: Uint16Array }[a.componentType], n = { SCALAR: 1, VEC3: 3, VEC4: 4 }[a.type];
  const o = bin.byteOffset + (json.bufferViews[a.bufferView].byteOffset || 0) + (a.byteOffset || 0); return new T(bin.buffer.slice(o, o + a.count * n * T.BYTES_PER_ELEMENT));
}
export function rodMeshes(bytes) {
  const g = readGlb(bytes), out = {};
  for (const [name, shade] of [['Rod', hex('#92683e')], ['Cork', hex('#ba7a46')]]) {
    const p = g.json.meshes.find(m => m.name === name).primitives[0], positions = take(g, p.attributes.POSITION), n = positions.length / 3, colors = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) colors.set([...shade, 1], i * 4);
    out[name] = { positions, normals: take(g, p.attributes.NORMAL), colors, indices: take(g, p.indices) };
  }
  return out;
}
