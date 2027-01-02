// What you do when something new is on you (2.17 D): a small pat of new hair, a glance at a new sleeve. Only the arms' and head's own numbers are here,
// worked out on the doll's bones in the frame of her chest (Spine). app/nook.js plays them, and test/reactions.test.js holds every frame of them clear of every style.
import { basisQuat, quatMul, smooth, v } from './math.js';

const { dot, cross, norm: unit } = v, add = (a, b, k = 1) => a.map((x, i) => x + b[i] * k), back = q => [-q[0], -q[1], -q[2], q[3]], Y = [0, 1, 0];
const rotate = (q, p) => { const t = cross(q, p).map(x => 2 * x), u = cross(q, t); return p.map((x, i) => x + q[3] * t[i] + u[i]); };
const swing = (from, to) => { const c = cross(from, to), q = [...c, 1 + dot(from, to)], l = Math.hypot(...q); return q.map(x => x / l); };
// her right arm at rest, from the model. The left is its mirror
const ARM = { shoulder: [-0.215, 0.225, -0.005], upper: 0.2051, fore: 0.2251, rest: [-0.8514, 0.366, 0.366, 0.0845], elbow: [-0.0294, 0.0405, -0.0214, 0.9985], palm: [0.0389, 0.0539, -0.0485] };
const PALM = unit([ARM.palm[0], 0, ARM.palm[2]]), OPEN = basisQuat(Y, PALM);
const mirrored = q => [q[0], -q[1], -q[2], q[3]];

/** The three turns that put her right palm at a spot. fingers, facing: which way they point and the palm looks. bend: where the elbow leans. twist: how much of the wrist's turn the forearm takes. from: where that turn is counted from, so a hand that keeps moving never flips right round */
export function reach({ at, fingers, facing, bend, from = -Math.PI / 2 }) {
  const hand = quatMul(basisQuat(unit(fingers), unit(facing)), back(OPEN)), { shoulder: s, upper: a, fore: b } = ARM;
  const wrist = add(at, rotate(hand, ARM.palm), -1), line = add(wrist, s, -1), far = Math.min(Math.hypot(...line), (a + b) * 0.998), dir = unit(line);
  const along = (a * a + far * far - b * b) / (2 * far), off = Math.sqrt(Math.max(0, a * a - along * along)), side = unit(add(bend, dir, -dot(bend, dir)));
  const elbow = add(add(s, dir, along), side, off), end = add(s, dir, far);
  let upper = quatMul(swing(rotate(ARM.rest, Y), unit(add(elbow, s, -1))), ARM.rest);
  const plain = quatMul(upper, ARM.elbow), on = unit(add(end, elbow, -1)); let fore = quatMul(swing(rotate(plain, Y), on), plain);
  // shared down the arm. The wrist would take the whole turn otherwise, and wool wrings
  const left = quatMul(back(fore), hand), t = 2 * Math.atan2(left[1], left[3]), turn = ((t - from) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) + from, roll = k => [0, Math.sin(turn * k / 2), 0, Math.cos(turn * k / 2)];
  upper = quatMul(upper, roll(0.4)); fore = quatMul(fore, roll(0.7));
  return { UpperArm: upper, Forearm: quatMul(back(upper), fore), Hand: quatMul(back(fore), hand), short: Math.hypot(...line) - far, turn };
}

const RAD = Math.PI / 180, HEAD = [0, 0.37, 0], TILT = 8, LONG = { pat: 1.9, glance: 2.1 };
/** Where the palm meets each style, on the head bone: how high, which way round (0 is straight ahead, 90 her right ear), how far out, and how far the hand lies back
 *  to cup it (0 is upright). Last, how far her head leans to meet it, where that isn't the usual. Her arms are short and most of the hair is wide, so she lifts it from the side or from just below. Fitted with the thickest sleeve on */
export const PAT = {
  buns: [0.02, 95, 0.59, 40], afro: [0.14, 65, 0.53, 40], puffs: [0.14, 80, 0.55, 40], locs: [-0.17, 78, 0.46, 80, 6], braids: [-0.16, 95, 0.60, 60],
  cornrows: [0.14, 95, 0.51, 20], crop: [0.14, 95, 0.51, 20], fade: [0.14, 95, 0.51, 20], shaved: [0.14, 95, 0.51, 20],
  curls: [-0.10, 95, 0.50, 30], waves: [-0.17, 78, 0.46, 80, 6], straight: [-0.16, 95, 0.57, 30], bob: [-0.16, 95, 0.54, 30],
};
const LIFT = 0.05;      // how far the hand comes away between the two pats
const arm = (side, turns) => Object.fromEntries(['UpperArm', 'Forearm', 'Hand'].map(k => [`${k}.${side}`, side === 'L' ? mirrored(turns[k]) : turns[k]]));
/** Her right hand at a style, `away` from it (0 touching) */
export function patPose(style, away = 0) {
  const [high, round, out, lie, tilt = TILT] = PAT[style] || PAT.crop, a = round * RAD, l = lie * RAD, lean = [0, 0, Math.sin(tilt * RAD / 2), Math.cos(tilt * RAD / 2)], dir = [-Math.sin(a), 0, Math.cos(a)];
  const at = [dir[0] * (out + away), high, dir[2] * (out + away)], fingers = [dir[0] * Math.sin(l), Math.cos(l), dir[2] * Math.sin(l)], facing = [-dir[0] * Math.cos(l), Math.sin(l), -dir[2] * Math.cos(l)];
  return reach({ at: add(HEAD, rotate(lean, at)), fingers: rotate(lean, fingers), facing: rotate(lean, facing), bend: [-1, -0.6, -0.1] });
}
/** Her left sleeve held out in front, turned a little one way and then back. Worked out on the right arm, and mirrored */
export function glancePose(turn = 0) {
  const a = turn * RAD; return reach({ at: [-0.32, 0.20, 0.33], fingers: unit([0.55, 0.30, 0.75]), facing: unit(cross(unit([0.55, 0.30, 0.75]), unit([Math.cos(a), Math.sin(a), -0.75]))), bend: [-1, -0.2, -0.1] });
}
/** One moment of a reaction: how much of it there is (k), the arm, and what the head does. Null once it's over */
export function reactionAt(kind, t, style) {
  if (!(t >= 0) || t >= LONG[kind]) return null;
  const k = smooth(t / 0.5) * smooth((LONG[kind] - t) / 0.55);
  if (kind === 'glance') return { k, arm: arm('L', glancePose(18 * Math.sin((t - 0.4) * 3.6) * smooth((t - 0.4) / 0.3))), head: { yaw: 20 * k, pitch: 13 * k } };
  const beat = smooth((t - 0.45) / 0.2) - smooth((t - 0.7) / 0.17) + smooth((t - 0.88) / 0.18) - smooth((t - 1.2) / 0.2);
  return { k, arm: arm('R', patPose(style, LIFT * (1 - beat))), head: { roll: (PAT[style]?.[4] ?? TILT) * k } };
}
