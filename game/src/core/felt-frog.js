// The pond frog (WLD-005, D-107). Made in experiments/felt-frog, whose test page uses this same file; src/render/felt-frog.js
// is its felt. The art leads: match WLD-005, not this file.
// How it sits, breathes, croaks and hops, from the five poses on WLD-005. No engine in here. It stands on y = 0 and
// faces +z; its own left is +x. Feet are placed first and the legs worked out from them, so a foot on the pad stays where it is.
import { readGlb } from './creatures.js';
import { read } from './felt.js';
import { v, basisQuat, quatAxis, quatMul, smooth, clamp } from './math.js';

export const SIZE = 0.0345;     // one of its units in metres: 11 cm tall and 16 long, as big as the placeholder it takes over from
export const AHEAD = 0.07;       // metres forward of the lily's middle: any nearer and its hind feet brush the petals as it takes off
export function frogParts(bytes) {
  const g = readGlb(bytes), { json } = g, prim = json.meshes[0].primitives[0], at = prim.attributes, bones = json.skins[0].joints.map(i => json.nodes[i]);
  const up = bones.map(() => -1); bones.forEach((b, i) => (b.children || []).forEach(k => { up[k] = i; }));
  const rest = []; bones.forEach((b, i) => { rest[i] = up[i] < 0 ? [...b.translation] : v.add(rest[up[i]], b.translation); });
  const X = { ...json.extras, at: Object.fromEntries(bones.map((b, i) => [b.name, rest[i]])) };
  return { kind: 'frog', X, bones: bones.map((b, i) => ({ name: b.name, up: up[i], at: b.translation, rest: rest[i], scale: [1, 1, 1] })),
    coat: { pos: read(g, at.POSITION, 3), nor: read(g, at.NORMAL, 3), col: read(g, at.COLOR_0, 4), jnt: read(g, at.JOINTS_0, 4), wgt: read(g, at.WEIGHTS_0, 4), zone: read(g, at._ZONE, 1), cut: read(g, at._SPOT, 1), idx: read(g, prim.indices, 1) } };
}

// A pose is a flat list of numbers, 0 at rest, so any two mix.
//   by bz body up and forward, nose lifts the front, sq squash (+ is flatter), breath, puff the throat 0..1
//   fy fz front feet up and forward, fp their toes hang down     hy hz the hind toe tips, hp heels lift over them (radians), hs hind feet drawn in
//   air how far off the pad (for the shadow)
const KEYS = ['by', 'bz', 'nose', 'sq', 'breath', 'puff', 'fy', 'fz', 'fp', 'hy', 'hz', 'hp', 'hs', 'air'];
export const still = (o = {}) => { const p = {}; for (const k of KEYS) p[k] = o[k] || 0; return p; };
export const between = (a, b, t) => { const p = {}; for (const k of KEYS) p[k] = a[k] + (b[k] - a[k]) * t; return p; };
const ez = (a, b, x) => smooth((x - a) / (b - a)), bell = (a, b, c, x) => Math.min(ez(a, b, x), 1 - ez(b, c, x)), lerp = (a, b, t) => a + (b - a) * t;

// breathing: small and quick, the way a frog's throat goes, with a slower rise in the body
export const idle = t => still({ breath: Math.sin(t * 1.9), puff: 0.07 + 0.07 * Math.sin(t * 5.2) });
// a croak: the throat fills, holds, trembles, and lets go
export const CROAK = 1.5;
export const croak = u => (u < 0 || u > CROAK ? 0 : ez(0, 0.30, u) * (1 - ez(0.95, CROAK, u)) * (1 + 0.07 * Math.sin(u * 42) * bell(0.25, 0.5, 1.0, u)));

// One hop: crouch, compress, push off, in the air with the hind legs out behind, front feet down first, then the hind legs fold.
// far: how far it goes. small: a turning hop, low, with the legs kept in.
export const HOP = { down: 0.24, off: 0.40, touch: 0.74, land: 0.86, end: 1.30 };
export function hop(u, far = 3.4, high = 1.7, small = 0) {
  const H = HOP, p = still(), low = bell(0, H.down, H.off, u), push = ez(H.down, H.off, u), fly = clamp((u - H.off) / (H.touch - H.off), 0, 1), up = u > H.off && u < H.touch ? 4 * fly * (1 - fly) : 0;
  const lift = lerp(1.05, 0.42, small), start = far * 0.44, sink = bell(H.touch - 0.06, H.land + 0.02, H.end, u);
  p.by = -low * 0.11 + push * lift * (1 - ez(H.off, H.touch + 0.04, u)) + up * high - sink * 0.10;
  p.bz = low * 0.10 * (1 - small) + start * push + (far - start) * (u < H.off ? 0 : lerp(fly, smooth(fly), 0.3));
  p.nose = -low * 0.05 + bell(H.down, H.off + 0.02, H.touch, u) * lerp(0.46, 0.14, small) - bell(H.off + 0.14, H.touch, H.end, u) * lerp(0.13, 0.05, small);
  p.sq = low * 0.13 - bell(H.down, H.off, H.touch, u) * 0.06 + sink * 0.09;
  // the front feet leave first, tuck back under the chest, then reach out and are down before anything else
  const f = ez(H.down + 0.08, H.touch - 0.03, u), rise = ez(H.down, H.off - 0.05, u), fair = ez(H.down + 0.06, H.off + 0.02, u) * (1 - ez(H.touch - 0.12, H.touch - 0.03, u)), drop = 1 - ez(H.touch - 0.12, H.touch, u);
  p.fz = lerp(far * f, p.bz + bell(H.down, H.off, H.touch, u) * 0.10, 0.9 * fair) + bell(H.off + 0.04, H.touch - 0.12, H.touch - 0.03, u) * 0.20 * (1 - small); p.fy = rise * drop * (Math.max(0, p.by) * 0.92 + lerp(0.42, 0.5, small)); p.fp = fair * lerp(lerp(0.9, 0.35, ez(H.off, H.touch, u)), 0.25, small);
  // the hind feet: the heels peel up, the toes push off last, the legs trail straight out behind, then swing forward and fold
  const trail = ez(H.off - 0.02, H.off + 0.13, u) * (1 - ez(H.touch - 0.13, H.land + 0.10, u)) * (1 - small), home = ez(H.off, H.land + 0.02, u) * far, arch = bell(H.touch - 0.14, H.touch + 0.04, H.land + 0.14, u);
  p.hp = small ? bell(H.off - 0.05, H.off + 0.10, H.touch, u) * 0.22 : lerp(ez(H.down + 0.05, H.off + 0.04, u) * 0.85 * (1 - ez(H.touch, H.land + 0.10, u)), 2.45, trail); p.hs = trail;
  p.hz = small ? 0 : lerp(home, p.bz - 5.50, trail); p.hy = small ? ez(H.off - 0.03, H.off + 0.05, u) * (1 - ez(H.touch - 0.05, H.touch + 0.01, u)) * Math.max(0, p.by) * 0.62 : Math.max(0, trail * (p.by - 0.20)) + arch * 0.50;
  p.air = ez(H.off, H.off + 0.1, u) * (1 - ez(H.touch - 0.06, H.touch + 0.02, u)); p.puff = 0.05;
  return p;
}

// Off the lily and back again. Four hops: away, half round, home, half round. It ends exactly where and how it began.
// Gives the pose, how far along the pad it has got, and which way it faces.
const PI = Math.PI, OUT = 3.4, LOOK = 1.15;
const PLAN = [['far', 0, 0, 0], ['turn', OUT, 0, PI], ['far', OUT, PI, PI], ['turn', 0, PI, 2 * PI]], WAIT = [LOOK, 0.35, LOOK * 0.7, 0];
export const TRIP = PLAN.length * HOP.end + WAIT.reduce((a, b) => a + b);
export function trip(t) {
  for (let i = 0; i < PLAN.length; i++) {
    const [kind, z, a, b] = PLAN[i], n = HOP.end + WAIT[i];
    if (t < n || i === PLAN.length - 1) {
      const u = Math.min(t, HOP.end), done = t >= HOP.end;
      if (kind === 'far') return done ? { p: still(), z: z + OUT * Math.cos(a), turn: a, u } : { p: hop(u, OUT), z, turn: a, u };
      return { p: done ? still() : hop(u, 0, 0.55, 1), z, turn: lerp(a, b, ez(HOP.off + 0.03, HOP.touch - 0.03, u)), u };
    }
    t -= n;
  }
}

// Somebody wants a closer look: it leaves out the rest of a pause between hops and comes straight home.
export function homeward(t) {
  let from = 0;
  for (let i = 0; i < PLAN.length; i++) { const n = HOP.end + WAIT[i]; if (t < from + n) return t > from + HOP.end ? from + n : t; from += n; }
  return t;
}
// What it's doing now. t: the evening's clock. away: how far into a trip it is, or -1. sang: seconds since it last croaked.
export function now({ t, away, sang, calm }) {
  const rest = idle(calm ? 0 : t); let p = rest, z = 0, turn = 0;
  if (away >= 0) { const a = trip(away); z = a.z; turn = a.turn; if (a.p.air || a.p.by || a.p.bz) p = { ...a.p, breath: rest.breath, puff: rest.puff }; }
  return { p: { ...p, puff: p.puff + croak(sang) }, z, turn };
}

// ---------- from those numbers to its bones ----------
const conj = q => [-q[0], -q[1], -q[2], q[3]], turned = (q, a) => { const u = [q[0], q[1], q[2]], t = v.mul(v.cross(u, a), 2); return v.add(v.add(a, v.mul(t, q[3])), v.cross(u, t)); };
const frame = (d, u) => { d = v.norm(d); u = v.norm(v.sub(u, v.mul(d, v.dot(u, d)))); return basisQuat(u, d); };
const aim = (d0, u0, d1, u1) => quatMul(frame(d1, u1), conj(frame(d0, u0)));
// the shortest turn from one direction to another, so a leg never rolls about its own length
const swing = (a, b) => { a = v.norm(a); b = v.norm(b); const c = v.cross(a, b), w = 1 + v.dot(a, b), n = Math.hypot(c[0], c[1], c[2], w) || 1; return [c[0] / n, c[1] / n, c[2] / n, w / n]; };
export function rig(X, p) {
  const A = X.at, T = { Root: { p: A.Root, q: [0, 0, 0, 1] } }, shifts = {}, spins = {}, sizes = {};
  const b = p.breath * 0.012, S = [1 + p.sq + b, 1 - p.sq * 0.9 + b * 0.8, 1 + p.sq * 0.5], qb = quatAxis([1, 0, 0], -p.nose), pivot = v.add(A.Body, [0, p.by, p.bz]);
  const inBody = a => v.add(pivot, turned(qb, v.sub(a, A.Body).map((x, i) => x * S[i])));
  shifts.Body = [0, p.by, p.bz]; spins.Body = qb; sizes.Body = S;
  const f = p.puff; sizes.Throat = [1 + f * 0.44, 1 + f * 0.56, 1 + f * 0.50]; shifts.Throat = [0, -f * 0.16, f * 0.11];
  let reach = 0;
  for (const [k, m] of [['L', 1], ['R', -1]]) {
    // front: the foot is where it's put, and the leg points from it to the shoulder, sliding a little inside the body
    const FL = 'FrontLeg_' + k, FF = 'FrontFoot_' + k, w0 = A[FF], w = v.add(w0, [0, p.fy, p.fz]), s0 = A[FL], s = inBody(s0), q = aim(v.sub(s0, w0), [m, 0, -0.6], v.sub(s, w), [m, 0, -0.6]);
    spins[FL] = q; shifts[FL] = v.sub(v.add(w, turned(q, v.sub(s0, w0))), s0);
    spins[FF] = quatAxis([1, 0, 0], p.fp); shifts[FF] = v.sub(w, w0);
    // hind: from the toe tips to the heel, so a lifting heel rolls over toes that stay put, then two bones up to the hip with the knee kept out and forward
    const [HN, KN, AN] = ['Hip', 'Knee', 'Ankle'].map(n => `HindLeg_${k}_${n}`), side = a => [a[0] * m, a[1], a[2]], ball0 = side(v.add(X.ball, [0.46, 0, 0.97])), h0 = A[HN], k0 = A[KN], a0 = A[AN];
    const qf = quatMul(quatAxis([0, 1, 0], -m * p.hs * 0.36), quatAxis([1, 0, 0], p.hp)), hip = v.add(inBody(h0), [0, Math.max(0, -p.by) * 0.55 + Math.max(0, p.sq) * 0.5, 0]); let heel = v.add(v.add(ball0, [-m * p.hs * 0.30, p.hy, p.hz]), turned(qf, v.sub(a0, ball0)));
    const l1 = v.len(v.sub(k0, h0)), l2 = v.len(v.sub(a0, k0)), most = (l1 + l2) * 0.985; let d = v.sub(heel, hip), l = v.len(d); reach = Math.max(reach, l / (l1 + l2)); if (l > most) { heel = v.add(hip, v.mul(d, most / l)); d = v.sub(heel, hip); l = most; }
    const pole0 = turned(qb, v.sub(v.sub(k0, h0), v.mul(v.sub(a0, h0), v.dot(v.sub(k0, h0), v.sub(a0, h0)) / v.dot(v.sub(a0, h0), v.sub(a0, h0))))), open = smooth((l - 0.75) / 0.9), pole = v.add(v.mul(v.norm(pole0), 1 - open), v.mul(turned(qb, [m * 0.80, 0.60, 0.20]), open)), dir = v.mul(d, 1 / l), c = (l1 * l1 + l * l - l2 * l2) / (2 * l1 * l);
    // where the knee goes, tipped up only as far as it needs to be to clear the pad
    const bend = n => { const o = v.norm(v.sub(n, v.mul(dir, v.dot(n, dir)))); return v.add(hip, v.add(v.mul(dir, c * l1), v.mul(o, l1 * Math.sqrt(Math.max(0, 1 - c * c))))); }, tip = t => v.add(v.mul(v.norm(pole), 1 - t), v.mul([m * 0.75, 0.75, 0.3], t));
    let knee = bend(pole); if (knee[1] < 0.66) { let lo = 0, hi = 1; for (let i = 0; i < 12; i++) { const t = (lo + hi) / 2; if (bend(tip(t))[1] < 0.66) lo = t; else hi = t; } knee = bend(tip(hi)); }
    const qh = swing(v.sub(k0, h0), v.sub(knee, hip)), qk = swing(v.sub(a0, k0), v.sub(heel, knee));
    shifts[HN] = v.sub(hip, h0); spins[HN] = qh; spins[KN] = quatMul(conj(qh), qk); spins[AN] = quatMul(conj(qk), qf);
  }
  return { turns: {}, chest: null, more: { shifts, spins, sizes, air: p.air, under: p.bz }, reach };
}
