// Lying in the grass (build plan 2.15): the two of you going down, lying there, and getting up. It only knows about the two of you: which patch of
// grass it is belongs to the garden (game.js). Nothing here is saved, and nothing counts it. Engine-free.
// You are in your own model's space, 1.9 tall, standing at nothing, facing +z, with the little one on your left (+x). Your feet stay where they
// stood and your hands stay on the grass while they're leaning on it: both are found again every frame, so neither slides.
import { v, quatMul, quatAxis, basisQuat, smooth, clamp } from './math.js';
import { slerp, euler } from './carry-clips.js';
import { reach } from './reactions.js';
import { SIZE } from './you.js';

const D = Math.PI / 180, X = [1, 0, 0], Y = [0, 1, 0], back = q => [-q[0], -q[1], -q[2], q[3]];
const turned = (q, p) => { const u = [q[0], q[1], q[2]], c = v.cross(u, p); return v.add(p, v.add(v.mul(c, 2 * q[3]), v.mul(v.cross(u, c), 2))); };
const mirrored = q => [q[0], -q[1], -q[2], q[3]];

/** A smooth line through rows of numbers, [when, ...numbers], that never swings past any of them */
export function through(rows, t) {
  const n = rows.length; if (t <= rows[0][0]) return rows[0].slice(1); if (t >= rows[n - 1][0]) return rows[n - 1].slice(1);
  let i = 0; while (t > rows[i + 1][0]) i++;
  const a = rows[i], b = rows[i + 1], h = b[0] - a[0], u = (t - a[0]) / h;
  const slope = (j, c) => { if (j === 0 || j === n - 1) return 0; const p = rows[j - 1], q = rows[j], r = rows[j + 1], l = (q[c] - p[c]) / (q[0] - p[0]), m = (r[c] - q[c]) / (r[0] - q[0]); return l * m <= 0 ? 0 : 2 * l * m / (l + m); };
  return a.slice(1).map((_, k) => { const c = k + 1, m = slope(i, c) * h, w = slope(i + 1, c) * h; return a[c] * (2 * u ** 3 - 3 * u * u + 1) + m * (u ** 3 - 2 * u * u + u) + b[c] * (3 * u * u - 2 * u ** 3) + w * (u ** 3 - u * u); });
}

// ---------- you ----------
const THIGH = [0.17, -0.06, 0.005], LEG = [0.18035, 0.16125], FOOT = [-0.5691965862555665, 0.06302508760701153, -0.06302508760701153, 0.8173560563544302], FLAT = quatMul(X.concat(0), FOOT);
export const ANKLE = [0.17, 0.1486, 0.035];      // where they are, standing
/** One leg, from your hips to a foot that stays put. knee: which way it points. tip: how far the toes come up, in degrees */
function leg(side, pq, pp, foot, knee, tip, out) {
  const m = side === 'L' ? 1 : -1, at = v.add(pp, turned(pq, [THIGH[0] * m, THIGH[1], THIGH[2]])), line = v.sub(foot, at), [a, b] = LEG;
  const far = clamp(v.len(line), 0.06, (a + b) * 0.9995), dir = v.norm(line), along = (a * a + far * far - b * b) / (2 * far), off = Math.sqrt(Math.max(0, a * a - along * along));
  const pole = v.norm(v.sub(knee, v.mul(dir, v.dot(knee, dir)))), joint = v.add(at, v.add(v.mul(dir, along), v.mul(pole, off))), end = v.add(at, v.mul(dir, far));
  const bone = d => { const f = v.norm(v.sub(pole, v.mul(d, v.dot(pole, d)))); return basisQuat(d, v.mul(f, -1)); };
  const thigh = bone(v.norm(v.sub(joint, at))), shin = bone(v.norm(v.sub(end, joint)));
  const sole = quatMul(quatMul(quatAxis(Y, (out || 0) * m * D), quatAxis(X, -tip * D)), side === 'L' ? FLAT : mirrored(FLAT));
  return { [`Thigh.${side}`]: quatMul(back(pq), thigh), [`Shin.${side}`]: quatMul(back(thigh), shin), [`Foot.${side}`]: quatMul(back(shin), sole), short: v.len(line) - far };
}
/** One arm, to a palm that stays put. Everything in your own space; `reach` works it out on the right arm, in your chest's */
function arm(side, sq, sp, h) {
  const m = side === 'L' ? -1 : 1, flip = p => [p[0] * m, p[1], p[2]], own = p => flip(turned(back(sq), p));
  const out = v.norm(h.fingers), palm = v.norm(v.sub(h.facing, v.mul(out, v.dot(out, h.facing))));
  const r = reach({ at: own(v.sub(h.at, sp)), fingers: own(out), facing: own(palm), bend: own(h.bend), from: -3.5 }), q = side === 'L' ? mirrored : x => x;
  return { [`UpperArm.${side}`]: q(r.UpperArm), [`Forearm.${side}`]: q(r.Forearm), [`Hand.${side}`]: q(r.Hand), short: r.short, twist: r.turn };
}

// Going down: you bend your knees, reach back for the grass, sit, have a look at who's with you, and lie back.
// [when, hips up, hips along, leaning back, chest forward, head forward, head round to your left]
const BODY = {
  down: [[0, .55, .03, 0, 0, 0, 0], [.5, .47, -.04, -12, 14, -4, 10], [1.15, .30, -.19, 8, 10, 0, 14], [1.55, .235, -.22, 16, 6, 4, 20], [2.35, .235, -.22, 18, 4, 4, 30], [3.0, .24, -.225, 48, 16, 20, 12], [3.7, .265, -.23, 84, 8, 30, 4], [4.2, .265, -.23, 86, 6, 30, 0]],
  up: [[0, .265, -.23, 86, 6, 30, 0], [.35, .265, -.23, 80, 16, 36, 4], [1.05, .235, -.22, 24, 14, 6, 16], [1.5, .235, -.215, 10, 12, 2, 16], [2.05, .33, -.12, -14, 24, -8, 6], [2.5, .47, -.01, -8, 12, -4, 2], [2.9, .55, .03, 0, 0, 0, 0]],
};
// [when, the left foot, its toes, the right foot, its toes]
const FEET = {
  down: [[0, .17, .1486, .035, 0, -.17, .1486, .035, 0], [1.1, .17, .1486, .035, 0, -.17, .1486, .035, 0], [1.6, .18, .15, .05, 12, -.18, .15, .05, 12], [2.35, .18, .15, .05, 12, -.18, .15, .05, 12], [3.0, .18, .152, .03, 8, -.18, .16, .09, 30], [3.8, .18, .1486, .0, 0, -.19, .135, .155, 62], [4.2, .18, .1486, .0, 0, -.19, .135, .155, 62]],
  up: [[0, .18, .1486, .0, 0, -.19, .135, .155, 62], [.5, .18, .1486, .01, 0, -.19, .15, .12, 40], [1.15, .17, .1486, .035, 0, -.17, .1486, .035, 6], [1.4, .17, .1486, .035, 0, -.17, .1486, .035, 0], [2.9, .17, .1486, .035, 0, -.17, .1486, .035, 0]],
};
// each hand: [when, palm, which way the fingers point, which way the palm looks, which way the elbow leans]. Written for the right, mirrored for the left
const SIDE = [-.40, .50, .06, -.1, -1, .15, 1, 0, .2, -.6, 0, -1], KNEE = [-.21, .335, .02, .1, -.35, 1, .15, -1, -.3, -1, .1, -.2];
const GRASS = [-.47, .08, -.36, -.35, -.05, .9, 0, -1, .1, -.8, .2, -.5], TUMMY = [-.10, .575, -.40, .85, 0, .35, 0, -1, 0, -1, .1, 0], LEAN = [-.50, .10, -.56, -.95, -.2, .3, 0, -1, .1, -.6, .3, -.9];
const HANDS = {
  near: {
    down: [[0, ...SIDE], [.6, -.42, .50, .20, -.35, -.5, .8, .3, -1, .2, -.8, 0, -.6], [1.1, -.40, .44, .10, -.2, -.5, .9, .3, -1, .1, -.9, 0, -.5], [1.6, ...KNEE], [2.35, ...KNEE], [3.0, ...LEAN], [3.75, ...GRASS], [4.2, ...GRASS]],
    up: [[0, ...GRASS], [.5, ...LEAN], [1.1, -.36, .46, -.02, 0, -.3, 1, .2, -1, 0, -1, .1, -.3], [1.45, ...KNEE], [1.95, -.24, .36, .08, .1, -.5, 1, .15, -1, -.3, -1, .1, -.2], [2.9, ...SIDE]],
  },
  far: {
    down: [[0, ...SIDE], [.65, -.43, .52, .18, -.35, -.5, .8, .3, -1, .2, -.8, 0, -.6], [1.15, -.40, .44, .10, -.2, -.5, .9, .3, -1, .1, -.9, 0, -.5], [1.65, ...KNEE], [2.25, ...KNEE], [2.95, -.38, .40, -.16, .1, .1, 1, .3, -1, 0, -1, 0, -.4], [3.75, ...TUMMY], [4.2, ...TUMMY]],
    up: [[0, ...TUMMY], [.55, -.36, .56, -.10, .2, .1, 1, .2, -1, 0, -1, 0, -.4], [1.2, ...KNEE], [1.95, -.24, .36, .08, .1, -.5, 1, .15, -1, -.3, -1, .1, -.2], [2.9, ...SIDE]],
  },
};
export const LONG = { down: 4.2, up: 2.9 };
/** You, t seconds into going down or getting up. lay: how much lower the grass is under your head. breath: -1 to 1. look: [round, forward] for your head, in degrees.
 *  point: 0 to 1, your free hand lifted at something up there */
export function youAt(way, t, { drop = 0, breath = 0, look = [0, 0], neck = 0, point = 0, drift = 0 } = {}) {
  const [hy, hz, lean, chest, nod, round] = through(BODY[way], t), lying = smooth((lean - 20) / 64), rise = breath * 0.006 * lying;
  const pq = quatAxis(X, -(lean + drop * lying) * D), pp = [0, hy, hz], sq = quatMul(pq, quatAxis(X, (chest + breath * 0.5 * lying) * D)), sp = v.add(pp, turned(pq, [0, 0.17, 0]));
  const head = quatMul(quatAxis(Y, (round + look[0]) * D), quatAxis(X, (nod + look[1] + neck * lying) * D)), F = through(FEET[way], t);
  const hand = (side, rows) => { const r = through(rows, t), m = side === 'L' ? -1 : 1, p = i => [r[i] * m, r[i + 1], r[i + 2]]; return { at: p(0), fingers: p(3), facing: p(6), bend: p(9) }; };
  const near = hand('L', HANDS.near[way]), far = hand('R', HANDS.far[way]); far.at[1] += rise * 2.5;
  if (point > 0) { const k = smooth(point), m = (a, b) => v.lerp(a, b, k), up = [-.25 + drift * .06, .72, -.50]; far.at = v.add(m(far.at, up), [-.16 * Math.sin(Math.PI * k), 0, 0]); far.fingers = m(far.fingers, [.1 + drift * .3, 1, -.1]); far.facing = m(far.facing, [.9, 0, .5]); far.bend = m(far.bend, [-1, .1, .4]); }
  const L = leg('L', pq, pp, F.slice(0, 3), v.norm([.12, 1, .55]), F[3]), R = leg('R', pq, pp, F.slice(4, 7), v.norm([-.12, 1, .55]), F[7]), A = arm('L', sq, sp, near), B = arm('R', sq, sp, far);
  const short = { L: L.short, R: R.short, near: A.short, far: B.short }; for (const q of [L, R, A, B]) { delete q.short; delete q.twist; }
  return { bones: { Root: [0, 0, 0, 1], Pelvis: pq, Spine: quatMul(back(pq), sq), Head: head, ...L, ...R, ...A, ...B }, hips: pp, lean, lying, short };
}

// ---------- the little one ----------
// How each of them lies, fitted to its own bones at its own age. at: where, from you: [to your left, along], in your own units, and which way round
// (0 is the way you're facing, in degrees). turn: bone -> degrees round x, y and z, over how it usually sits. shift: how far its hips go, in its own units.
// A fourth number rolls it about its own length first.
const pair = o => Object.fromEntries(Object.entries(o).flatMap(([b, [x, y, z]]) => [[b + '.L', [x, y, z]], [b + '.R', [x, -y, -z]]]));
const tail = (first, rest, n) => Object.fromEntries(Array.from({ length: n }, (_, i) => ['tail' + (i + 1), i ? rest : first]));
export const LIES = {
  hatchling: {
    // flat on his back with his feet in the air
    bear: { at: [.76, -.44], face: -8, turn: { hips: [-84, 0, 0, 0], chest: [4, 0, 0], head: [20, 0, 0], ...pair({ frontUpr: [-24, 0, 36], hindUpr: [-30, 0, 24] }), ...tail([-60, 0, 0], [0, 0, 0], 2) }, shift: { hips: [0, 0.26, .1] } },
    // rolled over against you, with his tail up over his feet
    fox: { at: [.74, -.44], face: 4, turn: { hips: [-76, 0, 0, -16], chest: [4, 0, 0], head: [38, 4, 8], 'frontUpr.L': [4, 0, 26], 'frontUpr.R': [-10, 0, -22], 'hindUpr.L': [0, 0, 40], 'hindUpr.R': [-14, 0, -40], ...tail([-128, 0, 0], [-7, 0, 0], 6) }, shift: { hips: [0, 0.09, .1] } },
    // tummy down with her back feet kicked out behind her
    bunny: { at: [.72, -.46], face: 6, turn: { hips: [58, 0, 0, 0], chest: [14, 0, 0], head: [-76, 0, 0], ...pair({ frontUpr: [-110, 0, 16], hindUpr: [76, 0, 20] }), ...tail([-30, 0, 0], [0, 0, 0], 2) }, shift: { hips: [0, 0.32, 0] } },
    // on his back, like something floating
    axolotl: { at: [.84, -.40], face: -4, turn: { hips: [-66, 0, 0, 0], chest: [6, 0, 0], head: [46, 0, 0], ...pair({ frontUpr: [-10, 0, 62], hindUpr: [0, 0, 46] }), ...tail([-60, 0, 0], [-4, 0, 0], 4) }, shift: { hips: [0, -0.01, .1] } },
  },
  budling: {
    // on his back with his paws on his tummy
    bear: { at: [.92, -.34], face: -8, turn: { hips: [-74, 0, 0, 0], chest: [8, 0, 0], head: [38, 0, 0], ...pair({ frontUpr: [14, 0, -10], hindUpr: [34, 0, 34] }), ...tail([-50, 0, 0], [0, 0, 0], 2) }, shift: { hips: [0, 0.37, .1] } },
    fox: { at: [.80, -.52], face: 6, turn: { hips: [62, 0, 0, 0], chest: [14, 0, 0], head: [-84, 0, 0], ...pair({ frontUpr: [-130, 0, 8], hindUpr: [70, 0, 16] }), ...tail([-40, 0, 0], [-4, 6, 0], 6) }, shift: { hips: [0, 0.35, 0] } },
    bunny: { at: [.92, -.40], face: 4, turn: { hips: [-74, 0, 0, -40], chest: [6, 0, 0], head: [44, 26, 10], 'frontUpr.L': [0, 0, 0], 'frontUpr.R': [20, 0, 0], 'hindUpr.L': [40, 0, 10], 'hindUpr.R': [56, 0, 0], ...tail([20, 0, 0], [10, 0, 0], 2) }, shift: { hips: [0, 0.05, 0] } },
    axolotl: { at: [.95, -.34], face: 0, turn: { hips: [44, 0, 0, 0], chest: [12, 0, 0], head: [-58, 0, 0], ...pair({ frontUpr: [-46, 0, 74], hindUpr: [-20, 0, 60] }), ...tail([-36, 0, 0], [-4, 7, 0], 4) }, shift: { hips: [0, 0.47, 0] } },
  },
};
const part = ([x, y, z, roll = 0]) => quatMul(euler(x * D, y * D, z * D), quatAxis(Y, roll * D));
/** What carrying.js's `settled` wants */
export const lieOf = (stage, family) => { const L = LIES[stage]?.[family]; return L && { at: L.at, face: L.face, shift: L.shift, turn: Object.fromEntries(Object.entries(L.turn).map(([b, r]) => [b, part(r)])) }; };

// How each goes down and gets up again: how long after you begin, and how far over it is by when (past 1 and back is a rock)
const WAYS = {
  'hatchling-bear': { after: 2.3, over: [[0, 0], [.45, .12], [.95, 1.07], [1.2, .95], [1.5, 1]] },      // sits, tips, and can't stop
  'hatchling-fox': { after: 2.4, round: 1.15, over: [[0, 0], [1.1, .06], [1.75, 1.03], [2.0, 1]] },      // once round first, the way they do
  'hatchling-bunny': { after: 2.5, over: [[0, 0], [.5, .3], [.9, .62], [1.5, 1]] },      // front half, then the back
  'hatchling-axolotl': { after: 2.2, over: [[0, 0], [1.0, .5], [1.9, 1]] },
  'budling-bear': { after: 2.0, over: [[0, 0], [.6, .1], [1.5, 1.03], [1.9, 1]] },
  'budling-fox': { after: 2.4, round: 1.3, over: [[0, 0], [1.2, .05], [2.1, 1]] },
  'budling-bunny': { after: 2.9, over: [[0, 0], [.25, .1], [.62, 1.06], [.85, .98], [1.05, 1]] },      // all at once, as rabbits do
  'budling-axolotl': { after: 2.2, over: [[0, 0], [.9, .45], [2.0, 1]] },
};
const MIXED = 0.3; export const TURNS = { first: 5.5, every: 15, long: 4.2 };      // when there's something up there, how often, and how long you point
const swell = (t, a, b) => (t <= 0 || t >= b ? 0 : smooth(Math.min(1, t / a)) * smooth(Math.min(1, (b - t) / a)));
/** still: reduced motion. drop: how much lower the grass is at your head than at your feet, in degrees. neck: how much further your hair lifts your head */
export function createRest({ stage = 'hatchling', family = 'bear' } = {}, { still = false, drop = 0, neck = 0 } = {}) {
  const key = stage + '-' + family, lie = lieOf(stage, family), way = WAYS[key], last = way.over.at(-1)[0];
  let phase = 'down', t = 0, clock = 0, weight = 0, was = null, mix = 1, f = youAt('down', 0), k = 0, left = 0, seen = 0, up = 0, spin = 0, life = 0;
  const C = {
    key, lie, get phase() { return phase; }, get t() { return t; }, get clock() { return clock; }, get f() { return f; }, get weight() { return smooth(weight); }, get still() { return still; }, calm(on) { still = on; },
    /** how far the little one is into lying down */ get k() { return k; }, get spin() { return spin; },
    /** 0 to 1: how far you've noticed something up there, and how many things that is so far */ get up() { return up; }, get seen() { return seen; },
    get settled() { return phase === 'lie'; },
    /** Up again, from however far down you'd got */
    rise() {
      if (phase === 'up' || phase === 'gone') return false;
      const lean = f.lean; let from = 0; if (phase === 'down') { from = LONG.up; while (from > 0 && through(BODY.up, from)[2] < lean && from > .35) from -= 0.02; if (t < 1.5) from = Math.max(from, 1.55 + (1.5 - t) * 0.9); from = clamp(from, 0, LONG.up); }
      was = f; mix = 0; phase = 'up'; t = from; left = k; return true;
    },
    step(dt) {
      if (phase === 'gone') return f; t += dt; clock += dt; life = clamp(life + (phase === 'lie' ? dt / 1.5 : -dt / 0.5), 0, 1);      // what it does with itself once it's there, which dies away as it gets up
      if (phase === 'down' && t >= Math.max(LONG.down, way.after + last)) { phase = 'lie'; t = 0; }
      // now and then there's something up there worth showing somebody
      const turn = phase === 'lie' ? (t - TURNS.first) % TURNS.every : -1, n = phase === 'lie' && t >= TURNS.first ? Math.floor((t - TURNS.first) / TURNS.every) + 1 : seen; up = phase === 'lie' && t >= TURNS.first ? swell(turn, 0.9, TURNS.long) : Math.max(0, up - dt * 2); seen = Math.max(seen, n);
      const lively = still ? 0 : 1, settle = phase === 'lie' ? smooth(t / 2) : 0;
      let next = youAt(phase === 'up' ? 'up' : 'down', phase === 'lie' ? LONG.down : t, { drop, neck, breath: Math.sin(clock * 1.5) * (still ? 0.3 : 1), look: [(Math.sin(clock * 0.21) * 7 * lively - up * 6) * settle, Math.sin(clock * 0.17 + 1) * 2 * lively * settle], point: still ? (up > 0.5 ? 1 : up * 2) : up, drift: Math.sin(clock * 0.9) * lively });
      if (was && mix < 1) { mix = Math.min(1, mix + dt / MIXED); const m = smooth(mix), bones = {}; for (const b in next.bones) bones[b] = slerp(was.bones[b], next.bones[b], m); next = { ...next, bones, hips: v.lerp(was.hips, next.hips, m) }; } f = next;
      if (phase === 'up') { k = left * (1 - smooth((t - 0.25) / 1.1)); spin = 0; if (t >= LONG.up) { weight -= dt / MIXED; if (weight <= 0) { phase = 'gone'; weight = 0; } } }
      else { weight = Math.min(1, weight + dt / MIXED); const s = (phase === 'lie' ? last : t - way.after); k = still ? smooth(s / last) : s <= 0 ? 0 : through(way.over, s)[0]; spin = way.round && !still ? smooth(s / way.round) % 1 : 0; }
      return f;
    },
    /** How the little one is this moment, for `settled`: its own way of lying, and what it does with itself once it's there */
    hold() {
      const turn = { ...lie.turn }, there = smooth(life), lively = still ? 0 : there, on = (b, x, y = 0, z = 0) => { if (turn[b]) turn[b] = quatMul(turn[b], euler(x * D * lively, y * D * lively, z * D * lively)); }, s = Math.sin, c = clock;
      const at = up * there, glance = swell((c + 6) % 15, 0.6, 2.6);      // it looks where you're pointing, and now and then at you
      turn.head = quatMul(quatAxis(Y, ((s(c * 0.23) * 8 * lively + at * 9) - glance * 20 * there) * D), turn.head); on('head', s(c * 0.31 + 2) * 2, 0, s(c * 0.27) * 3);
      const bout = Math.max(0, s(c * 0.5)) ** 2, toes = s(c * 4.4) * 9 * bout;
      if (family === 'bear') { on('hindUpr.L', toes, 0, s(c * 0.7) * 4); on('hindUpr.R', -toes, 0, s(c * 0.7 + 1) * 4); on('frontUpr.L', s(c * 1.1) * 4); on('frontUpr.R', s(c * 1.1 + 2) * 4); }
      if (family === 'bunny') { on('hindUpr.L', toes * 0.8); on('hindUpr.R', -toes * 0.8); on('tail1', 0, s(c * 9) * 8 * bout); }
      if (family === 'fox') for (let i = 1; i < 7; i++) on('tail' + i, 0, s(c * 1.3 - i * 0.55) * (stage === 'budling' ? 4.5 : 3));
      if (family === 'axolotl') { for (let i = 1; i < 5; i++) on('tail' + i, 0, s(c * 1.1 - i * 0.7) * 6); on('frontUpr.L', s(c * 0.9) * 5); on('frontUpr.R', s(c * 0.9 + 1.4) * 5); }
      return { turn, shift: lie.shift };
    },
  };
  return C;
}
/** Where the little one is, in metres from you: to your left, along, and which way round (radians). It comes here first, and stands with its back to where it'll lie */
export const lieBeside = (stage, family) => { const L = LIES[stage][family]; return { left: L.at[0] * SIZE, along: L.at[1] * SIZE, face: L.face * D }; };
/** How much of your patch of grass the two of you need, as [to your left, along] in metres: every one of these has to be clear */
export const PATCH = [[0, 0], [0, -0.45], [0, -0.95], [0, -1.35], [-0.5, -0.4], [-0.5, -0.95], [0.5, -0.1], [0.75, -0.45], [0.75, -0.95], [1.1, -0.45]];
/** How much further each style lifts your head off the grass, in degrees */
export const PILLOW = { afro: 12, braids: 7, locs: 5, cornrows: 5, curls: 5, waves: 5, bob: 5 };
