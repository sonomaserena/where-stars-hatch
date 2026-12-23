// Button (CH-03), Mrs. Birdsong's songbird: his marking, his wool and rope, his faces, and how he moves. No engine in
// here; src/render/felt-button.js draws him, in the studio in felt.js. Where he is and why is in songbird.js. Made in
// experiments/felt-button, whose test page uses these same two files. The art leads: match CH-03, not this file. He stands on y = 0, faces +z, and his own left is +x.
import { readGlb } from './creatures.js';
import { read, needle, measure, spline } from './felt.js';
import { v, basisQuat, quatAxis, quatMul, smooth, clamp } from './math.js';

export const NF = 12, HEIGHT = 3.5;
const c255 = (...a) => a.map(x => x / 255);

export function buttonParts(bytes) {
  const g = readGlb(bytes), { json } = g, at = json.meshes[0].primitives[0].attributes, bones = json.skins[0].joints.map(i => json.nodes[i]);
  const up = bones.map(() => -1); bones.forEach((b, i) => (b.children || []).forEach(k => { up[k] = i; }));
  const rest = []; bones.forEach((b, i) => { rest[i] = up[i] < 0 ? [...b.translation] : v.add(rest[up[i]], b.translation); });
  return { kind: 'button', rides: 1, X: json.extras, bones: bones.map((b, i) => ({ name: b.name, up: up[i], at: b.translation, rest: rest[i], scale: [1, 1, 1] })),
    coat: { pos: read(g, at.POSITION, 3), nor: read(g, at.NORMAL, 3), col: read(g, at.COLOR_0, 4), jnt: read(g, at.JOINTS_0, 4), wgt: read(g, at.WEIGHTS_0, 4), zone: read(g, at._ZONE, 1), idx: read(g, json.meshes[0].primitives[0].indices, 1) } };
}

// ---------- his marking: two round cream cheeks meeting in a V over the beak, and a cream breast ----------
// How far inside the cream a point is, in his own units. src/render/felt-button.js has the same sum for the felt underneath.
export const DISC = [0.62, 1.93, 0.64, 0.47], EDGE = [[0.20, 3.3], [0.33, 2.05], [0.50, 1.55], [0.75, 1.24], [1.2, 1.08], [1.55, 1.18], [1.9, 1.22]];
export function cream(x, y, z) {
  const th = Math.atan2(Math.abs(x), z), disc = (1 - Math.hypot((th - DISC[0]) / DISC[2], (y - DISC[1]) / DISC[3])) * 0.5;
  let e = EDGE[0][1]; for (let i = 1; i < EDGE.length; i++) e += (EDGE[i][1] - EDGE[i - 1][1]) * clamp((y - EDGE[i - 1][0]) / (EDGE[i][0] - EDGE[i - 1][0]), 0, 1);
  return Math.max(disc, Math.min((e - th) * 0.95, 1.86 - y));
}

// ---------- his loose wool: short combed russet, longer curling cream ----------
export const STRANDS = 34000;
export function buttonWool({ coat: { pos, nor, col, jnt, wgt, zone, idx }, X }, count = STRANDS) {
  const D = [1, 1.05, 0, 0, 0, 0.55], CREAM = [253, 230, 198], WARM = [228, 184, 136], [ex, ey, ez] = X.eyeAt, [bx, by] = X.blush;
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, F = idx.length / 3, sum = new Float32Array(F); let total = 0;
  for (let f = 0; f < F; f++) { const [a, b, c] = [0, 1, 2].map(k => idx[f * 3 + k] * 3), e = [0, 1, 2].map(k => pos[b + k] - pos[a + k]), q = [0, 1, 2].map(k => pos[c + k] - pos[a + k]); total += v.len(v.cross(e, q)) * D[zone[idx[f * 3]] | 0] * (zone[idx[f * 3]] < 0.5 && cream(pos[a], pos[a + 1], pos[a + 2]) > 0 ? 1.7 : 1); sum[f] = total; }
  const root = new Float32Array(count * 3), shape = new Float32Array(count * 4), way = new Int8Array(count * 4), lie = new Int8Array(count * 4), tone = new Uint8Array(count * 4), bone = new Uint8Array(count * 4), hold = new Uint8Array(count * 4);
  const threads = X.threads.flatMap(t => t.p);
  let n = 0;
  for (let tries = 0; n < count && tries < count * 3; tries++) {
    const r = rnd() * total; let lo = 0, hi = F - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (sum[m] < r) lo = m + 1; else hi = m; }
    let a = rnd(), b = rnd(); if (a + b > 1) { a = 1 - a; b = 1 - b; }
    const w = 1 - a - b, [i0, i1, i2] = [idx[lo * 3], idx[lo * 3 + 1], idx[lo * 3 + 2]], flat = zone[i0] === 0.25, z = zone[i0] | 0, at = (q, s, j) => q[i0 * s + j] * w + q[i1 * s + j] * a + q[i2 * s + j] * b;
    const x = at(pos, 3, 0), y = at(pos, 3, 1), zz = at(pos, 3, 2), ax = Math.abs(x), pale = z === 0 && cream(x, y, zz) + (rnd() - 0.5) * 0.05 > 0; let short = z ? 0.62 : flat ? 0.45 : 1, blush = 0;
    if (z === 1 && threads.some(q => Math.abs(q[0] - ax) < 0.075 && Math.hypot(q[0] - ax, q[1] - y, q[2] - zz) < 0.075)) continue;
    if (z === 0) {   // clear of his eyes and beak, and pink over the blush
      const eye = zz > 0.3 ? Math.hypot((ax - ex) / 0.105, (y - ey) / 0.15) : 9, beak = zz > 0.6 ? Math.hypot(x / 0.20, (y - 1.85) / 0.17) : 9;
      if (eye < 1 || beak < 0.8) continue; short *= Math.min(1, 0.35 + 0.8 * Math.min(eye - 1, beak - 0.8));
      if (y < 0.60) short *= 0.45 + 0.55 * smooth((y - 0.25) / 0.35);
      if (zz > 0.2) blush = Math.exp(-(((ax - bx) / 0.165) ** 2 + ((y - by) / 0.145) ** 2) * 1.2);
    }
    root.set([x, y, zz], n * 3); for (let j = 0; j < 3; j++) way[n * 4 + j] = at(nor, 3, j) * 127; way[n * 4 + 3] = at(col, 4, 3) / 255 * 127;
    // combed downward, the cream more loosely than the russet
    // in short locks that lean left, then right, like loose knitting
    const loose = pale ? 0.6 : 0.42, th = Math.atan2(x, zz), col_ = Math.floor(th * (pale ? 5.5 : 6.5) + 40), row = Math.floor(y * (pale ? 5 : 6.5) + (col_ & 1) * 0.5), vee = z === 0 ? (col_ & 1 ? 1 : -1) * (pale ? 0.35 : 0.5) : 0, lock = z === 0 ? hash(col_ * 13 + row * 57) - 0.5 : 0;
    const d = v.norm([Math.cos(th) * vee + (rnd() - 0.5) * 2 * loose, -0.75 + (rnd() - 0.5) * loose, -Math.sin(th) * vee + (rnd() - 0.5) * 2 * loose]); lie.set([d[0] * 127, d[1] * 127, d[2] * 127, rnd() * 127], n * 4);
    const stray = rnd() < (pale ? 0.025 : 0.04), luck = rnd(), low = pale ? 1 + 0.3 * smooth((1.75 - y) / 0.8) : 1, len = (pale ? 0.125 : 0.105) * low;
    for (let j = 0; j < 3; j++) {
      const felt = at(col, 4, j), c = pale ? CREAM[j] + (WARM[j] - CREAM[j]) * (luck > 0.6 ? 0.35 + 0.65 * rnd() : 0) : Math.min(255, luck < 0.42 ? felt + ([240, 158, 126][j] - felt) * (0.25 + 0.5 * rnd()) : luck > 0.78 ? felt * 0.80 : felt * 1.05);
      tone[n * 4 + j] = Math.min(255, (c + ([238, 150, 138][j] - c) * blush * 0.8) * (1 + lock * (pale ? [0.05, 0.09, 0.15][j] : 0.30)));
    }
    tone[n * 4 + 3] = 255; const big = w > a ? (w > b ? i0 : i2) : a > b ? i1 : i2; for (let j = 0; j < 4; j++) { bone[n * 4 + j] = jnt[big * 4 + j]; hold[n * 4 + j] = wgt[big * 4 + j]; }
    shape.set([(stray ? len * (1.2 + rnd() * 0.9) : len * (0.7 + rnd() * 0.8)) * short, stray && !flat ? 0.22 + rnd() * 0.34 : 0.05 + rnd() * 0.18, (rnd() < 0.5 ? -1 : 1) * (pale ? 0.6 + rnd() * (stray ? 1 : 2.6) : 0.4 + rnd() * 1.7), rnd() * 6.283], n * 4); n++;
  }
  return { count: n, root, shape, way, lie, tone, bone, hold };
}

// ---------- the lavender rope round each wing, and the small pale stitches inside it ----------
export function buttonYarn({ coat, X }) {
  const { tube, nearest, done } = needle(coat), { nor } = coat, LAV = c255(208, 164, 196), PALE = c255(226, 200, 214);
  for (const { k, p } of X.threads) for (const m of [1, -1]) {
    const line = spline(p.map(q => [q[0] * m, q[1], q[2]]), k === 'rope' ? 150 : 200), { length, at } = measure(line);
    if (k === 'rope') {   // two fat strands laid round each other, so it bulges like the drawing's
      const S = 2, turns = Math.round(length / 0.34);
      for (let s = 0; s < S; s++) tube(line.map((c, i) => { const T = v.norm(v.sub(line[Math.min(line.length - 1, i + 1)], line[Math.max(0, i - 1)])), out = v.norm(v.cross(T, Math.abs(T[0]) < 0.9 ? [m, 0, 0] : [0, 1, 0])), b = v.cross(T, out), a = (i / (line.length - 1) * turns + s / S) * Math.PI * 2 * m; return v.add(c, v.add(v.mul(out, Math.cos(a) * 0.036), v.mul(b, Math.sin(a) * 0.036))); }), 0.053, LAV, turns * 2.2, 0.86, 1);
    } else for (let s = 0.02; s + 0.09 < length; s += 0.165) { const i = nearest(at(s + 0.045), 1), up = [nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]]; tube(Array.from({ length: 8 }, (_, j) => v.add(at(s + 0.09 * j / 7), v.mul(up, Math.sin(j / 7 * Math.PI) * 0.018 + 0.004))), 0.0135, PALE, 2, 0.9, 1); }
  }
  return done();
}

// ---------- how he moves ----------
// A pose is a flat list of numbers, so any two mix. Everything is at rest at 0.
//   y lift, px pitch, rz roll: all of him     by bz bodies up and forward, bx pitch, br roll, sq squash (+ is flatter), puff
//   hx nod, hy turn, hz tilt, hd head sinks   open 0..1 the wing spreads, beat -1..1 down and up, lift its hem rises, wrap round his front
//   tb tuft bends back(-) or forward, ts to the side, flop over    tl tail lifts, tf fans    tuck feet, reach forward, foot his left one lifted
//   z along the ground, turn all of him about, tucked his left foot up in his belly, grip toes round a rail, shake side to side, wake his left eye while the other sleeps
//   jaw opens, lid, cheek (closing as a smile), size, blush, air (for the shadow)
const KEYS = ['y', 'px', 'rz', 'by', 'bz', 'bx', 'br', 'sq', 'puff', 'hx', 'hy', 'hz', 'hd', 'open', 'beat', 'lift', 'wrap', 'tb', 'ts', 'flop', 'tl', 'tf', 'tuck', 'reach', 'foot', 'jaw', 'lid', 'cheek', 'size', 'blush', 'air', 'turn', 'z', 'tucked', 'grip', 'shake', 'wake'];
export const still = (o = {}) => { const p = {}; for (const k of KEYS) p[k] = o[k] || 0; return p; };
export const between = (a, b, t) => { const p = {}; for (const k of KEYS) p[k] = a[k] + (b[k] - a[k]) * t; return p; };
const S = Math.sin, PI = Math.PI, ez = (a, b, x) => smooth((x - a) / (b - a)), bell = (a, b, c, x) => Math.min(ez(a, b, x), 1 - ez(b, c, x));
const plus = (p, o) => { for (const k in o) p[k] += o[k]; return p; };

// the seven faces on his expression sheet
export const FACES = {
  perch: ['Quiet perch', still()],
  what: ['What was that?', still({ hz: 0.42, hy: 0.10, hx: -0.04, br: 0.03, ts: -0.18, size: 0.05, by: 0.02 })],
  see: ['Did you see?', still({ hx: -0.16, hy: 0.18, by: 0.05, sq: -0.05, jaw: 0.42, lift: 0.25, tb: -0.10, tl: 0.2, blush: 0.25, size: 0.05 })],
  scold: ['One sharp scold', still({ jaw: 1, puff: 1, by: 0.05, hx: -0.06, sq: -0.03, lift: 0.42, tb: 0.05, tl: 0.35, tf: 0.8, size: 0.03 })],
  where: ['Where did it go?', still({ bx: 0.50, by: 0.17, bz: -0.24, br: -0.07, hx: 0.52, tb: 0.30, tl: 0.35, foot: 1, lift: 0.05 })],
  room: ['I’ll make room', still({ br: 0.10, hz: -0.14, hy: 0.32, sq: 0.03, by: -0.03, hd: 0.02, ts: 0.12, blush: 0.2 })],
  settled: ['Settled', still({ by: -0.13, sq: 0.10, hd: 0.13, hx: 0.12, wrap: 1, flop: 1, lid: 1, foot: 0, hz: 0.04 })],
};
// a hop: a small crouch, both feet together, about half a second in the air, wings lifting on the way down, the tuft late
export const HOP = 1.25;
export function hop(u, tall = 0.62) {
  const a = clamp((u - 0.22) / 0.46, 0, 1), air = 4 * a * (1 - a), down = bell(0, 0.14, 0.27, u), land = bell(0.66, 0.76, 1.05, u), up = bell(0.20, 0.32, 0.50, u), wob = u > 0.72 ? S((u - 0.72) * 17) * Math.exp(-(u - 0.72) * 6) : 0;
  return still({ y: air * tall, air, by: -down * 0.12 - land * 0.10, sq: down * 0.08 + land * 0.09 - air * 0.05, bx: down * 0.10 - up * 0.10 + land * 0.08, hx: -down * 0.05 + land * 0.05, lift: bell(0.34, 0.60, 0.92, u) * 0.85 + down * 0.10, tb: -up * 0.55 + bell(0.62, 0.78, 0.96, u) * 0.45 + wob * 0.25, tl: -up * 0.25 + bell(0.60, 0.74, 1.0, u) * 0.4, tuck: ez(0.30, 0.42, u) * (1 - ez(0.54, 0.66, u)), reach: bell(0.50, 0.62, 0.74, u) * 0.4, lid: bell(0.02, 0.10, 0.20, u) });
}
// carried over the ground while he's in the air: from one spot to another, up or down
const leap = (u, z0, z1, y0 = 0, y1 = 0) => { const p = hop(u), k = clamp((u - 0.22) / 0.46, 0, 1); p.y += y0 + (y1 - y0) * k; p.z = z0 + (z1 - z0) * k; return p; };
// turning on the spot, a sixth of the way round with each hop
export function turning(t) { const T = 1.05, n = Math.floor(t / T), p = hop(t - n * T, 0.42), k = clamp((t - n * T - 0.22) / 0.46, 0, 1), a = (n % 6 + smooth(k)) * PI / 3; p.turn = a; p.hy = bell(0.04, 0.24, 0.62, t - n * T) * 0.35; return p; }
// looking back over his shoulder: only the head goes round
export function back(t) { const u = t % 5.2, k = ez(0.3, 0.75, u) * (1 - ez(3.6, 4.1, u)); return idle(t, still({ hy: 1.85 * k, hx: -0.05 * k, hz: 0.10 * bell(1.4, 1.9, 3.2, u) }), 0.12 + 0.6 * (1 - k)); }
// shaking off a drip: eyes shut, a quick shiver that starts in the head, and the tuft whips after it
export function shiver(t) { const u = t % 3.4, a = ez(0.25, 0.45, u) * (1 - ez(0.95, 1.45, u)), s = S((u - 0.25) * 46); return idle(t, still({ shake: s * a, lift: a * 0.35, puff: a * 0.8 + bell(1.3, 1.6, 2.6, u) * 0.4, lid: bell(0.12, 0.35, 1.5, u), ts: S((u - 0.33) * 46) * a * 0.75, tf: a, hd: a * 0.04 }), 1 - a); }
// on a rail: toes round it, a look about, then one foot up in the warm
export function perched(t) { const u = t % 11, k = ez(3.2, 3.9, u) * (1 - ez(8.6, 9.2, u)); return idle(t, still({ grip: 1, tucked: k, br: -0.055 * k, by: -0.03 - 0.02 * k, sq: 0.015 + 0.02 * k, hd: 0.03 * k, tl: -0.12, puff: 0.35 * k }), 1 - 0.55 * k); }
// The pebble. He hops onto it, wonders where it went, looks underneath himself, hops back, finds it, and stands on it again, very proud.
export const PEBBLE = { z: 0.55, top: 0.20 };
export function pebbling(t) {
  const u = t % 14, A = -0.62, B = PEBBLE.z, H = PEBBLE.top, on = o => ({ ...still(o), z: B, y: H, by: (o.by || 0) - 0.05, grip: 0.35 }), off = o => ({ ...still(o), z: A }), LOOK = off({ hx: 0.24, hz: 0.12, bx: 0.06 }), mixed = (a, b, k) => between(a, b, smooth(k));
  if (u < 1.0) return mixed(off({}), LOOK, u / 0.35); if (u < 2.25) return leap(u - 1.0, A, B, 0, H);
  if (u < 4.3) { const w = u - 2.25; return on({ hy: 0.75 * ez(0.25, 0.42, w) - 1.5 * ez(1.05, 1.25, w) + 0.75 * ez(1.85, 2.0, w), hx: 0.05, hz: 0.10 * bell(0.3, 0.5, 1.9, w) }); }
  if (u < 6.7) { const w = u - 4.3, k = ez(0, 0.45, w) * (1 - ez(2.0, 2.4, w)); return mixed(on({}), { ...FACES.where[1], z: B, y: H, grip: 0.35, hz: 0.10 * S(w * 3.2), foot: ez(0.6, 0.95, w) }, k); }
  if (u < 7.95) return leap(u - 6.7, B, A, H, 0);
  if (u < 9.3) { const w = u - 7.95, k = ez(0, 0.25, w); return mixed(off({}), off({ bx: 0.14, hx: 0.20, jaw: 0.75 * (1 - ez(0.9, 1.2, w)), lift: 0.35, tb: 0.1 * S(w * 9), by: 0.03, blush: 0.3, size: 0.06 }), k); }
  if (u < 10.55) return leap(u - 9.3, A, B, 0, H);
  if (u < 12.7) { const k = ez(0, 0.35, u - 10.55) * (1 - ez(1.8, 2.15, u - 10.55)); return mixed(on({}), on({ sq: -0.05, hx: -0.12, by: 0.06, puff: 0.7, tl: 0.15, blush: 0.25 }), k); }
  return leap(Math.min(u - 12.7, HOP), B, A, H, 0);
}
// What he does when he's asked (Volume I, "Conversational Curiosity through action"; D-090). Each gives his pose, how far the
// pebble has turned over since it lay dull side up (PI and the pale fleck is on top), how far it has rolled, and how far he has
// shuffled along a rail. on: he was already standing on it. yaw: where you are. from: how the pebble lay when you asked.
export const ASKED = { found: on => (on ? 0 : HOP) + 6.9, again: on => (on ? HOP : 0) + 10.4, room: () => 6 };
export const SHOWN = { found: on => (on ? 0 : HOP) + 2.7, again: on => (on ? HOP : 0) + 7.4, room: () => 0.4 };
const A = -0.62, atA = o => ({ ...still(o), z: A }), atop = o => ({ ...still(o), z: PEBBLE.z, y: PEBBLE.top, by: (o.by || 0) - 0.05, grip: 0.35 });
// the pebble is flat, so turning over it stands on its edge halfway and lifts whoever is on it
export const edge = a => Math.hypot(0.17 * Math.cos(a), 0.33 * S(a));
export function found(t, on, yaw = 0, from = 0) {
  if (!on) { if (t < HOP) return { p: leap(t, A, PEBBLE.z, 0, PEBBLE.top), turn: from, roll: 0, slide: 0 }; t -= HOP; }
  const turn = from + (PI + (from ? PI : 0)) * ez(0.75, 1.75, t), busy = bell(0.6, 1.2, 1.9, t); let p;
  if (t < 2.0) p = atop({ hx: 0.22 * ez(0, 0.35, t) * (1 - ez(1.7, 2.0, t)), lift: 0.5 * busy, br: S(t * 15) * 0.09 * busy, bx: 0.05 * busy, tb: 0.12 * busy });
  else if (t < 2.0 + HOP) p = leap(t - 2.0, PEBBLE.z, A, PEBBLE.top, 0);           // off it, just long enough for you to see
  else if (t < 5.65) { const w = t - 2.0 - HOP; p = between(atA({}), atA({ hx: -0.04, hy: yaw * 0.8, jaw: 0.4 * bell(0.3, 0.45, 0.8, w), lift: 0.25, tl: 0.2, blush: 0.25, size: 0.05, by: 0.03 }), ez(0, 0.3, w) * (1 - ez(1.95, 2.35, w))); }
  else p = leap(Math.min(t - 5.65, HOP), A, PEBBLE.z, 0, PEBBLE.top);               // and back on top of it
  if (t < 2.0) p.y += edge(turn) - 0.17;
  return { p, turn, roll: 0, slide: 0 };
}
export function again(t, on, yaw = 0, from = 0) {
  if (on) { if (t < HOP) return { p: leap(t, PEBBLE.z, A, PEBBLE.top, 0), turn: from, roll: 0, slide: 0 }; t -= HOP; }
  const FAR = 1.15, dull = from ? 3 * PI : 2 * PI, out = ez(0.45, 1.6, t), turn = dull * out + (from ? from * (1 - out) : 0) + PI * ez(6.5, 7.2, t), peck = bell(0.1, 0.45, 0.75, t); let p, roll = FAR * out;
  const reach = atA({ bx: 0.34, by: 0.08, bz: -0.06, hx: 0.34, tb: 0.15 }), LEAN = 0.20;
  if (t < 0.9) p = between(atA({}), reach, peck);
  else if (t < 2.0) p = between(atA({}), { ...FACES.what[1], z: A, hx: 0.05 }, bell(0.95, 1.2, 1.95, t));       // it's still going
  else if (t < 2.0 + HOP) p = leap(t - 2.0, A, A + FAR);
  else if (t < 5.95) {                                                                                          // by the beak, backwards, two hops
    const w = t - 2.0 - HOP, hold = ez(0, 0.35, w), u = clamp((w - 0.35) / 1.9, 0, 1) * 2, n = Math.min(1, Math.floor(u)), k = u - n, back = n === 1 && u >= 2 ? 1 : (n + smooth(clamp((k - 0.15) / 0.6, 0, 1))) / 2, up = 4 * Math.max(0, (k - 0.15) / 0.6) * Math.max(0, 1 - (k - 0.15) / 0.6);
    p = between(atA({}), reach, hold); p.z = A + FAR * (1 - back); p.y = 0.16 * up; p.lift = 0.35 * up; p.jaw = 0.12 * hold; roll = FAR * (1 - back);
  } else {
    const w = t - 5.95, foot = ez(0.05, 0.4, w) * (1 - ez(3.6, 4.1, w)), look = ez(1.35, 1.7, w) * (1 - ez(3.4, 3.9, w)); roll = 0;
    p = between(reach, atA({ foot, hx: 0.22, bx: 0.10 + 0.10 * bell(0.5, 0.8, 1.3, w) }), ez(0, 0.35, w)); p = between(p, atA({ foot, hx: -0.02, hy: yaw * 0.75, jaw: 0.4 * bell(1.5, 1.65, 2.0, w), lift: 0.2 * look, blush: 0.25, size: 0.05, tl: 0.15 }), look);
    p = between(p, atA({}), ez(3.9, 4.4, w));
  }
  return { p, turn, roll, slide: 0, lean: LEAN };
}
// "Room for one more?" A bird's width. He looks at you. Then a good deal further.
export function room(t, yaw = 0) {
  const steps = [[0.35, 0.75, 0.26], [3.0, 3.35, 0.36], [3.45, 3.8, 0.36]]; let slide = 0, up = 0;
  for (const [a, b, d] of steps) { slide += d * ez(a, b, t); up += bell(a, (a + b) / 2, b, t); }
  const look = ez(1.0, 1.15, t) * (1 - ez(2.75, 2.95, t)), last = ez(4.0, 4.3, t) * (1 - ez(5.4, 5.8, t));
  return { p: still({ grip: 1 - 0.7 * Math.min(1, up), y: 0.13 * up, lift: 0.35 * up, tb: -0.08 * up, hy: yaw * 0.9 * Math.max(look, last), hz: 0.16 * look, hd: 0.05 * last, puff: 0.5 * last, by: -0.03 * last }), turn: 0, roll: 0, slide };
}
// The letter, by its corner. He brings it in one hop, leans his whole body down, lets go, and looks at it a moment longer.
export function posting(t) {
  const u = t % 9, k = ez(2.0, 2.7, u) * (1 - ez(4.4, 5.0, u)); let p = u > 0.6 && u < 1.85 ? leap(u - 0.6, -0.75, -0.1) : still({ z: u <= 0.6 ? -0.75 : -0.1 });
  p = between(p, { ...still({ bx: 0.40, by: 0.13, bz: -0.10, hx: 0.34, tl: 0.4, tb: 0.15, lift: 0.06 }), z: -0.1 }, k); p.jaw = Math.max(p.jaw, 0.10, 0.5 * bell(3.0, 3.15, 3.7, u)); if (u > 3.7) p.jaw = 0;
  if (u > 5) p = plus(p, { hx: 0.12 * bell(5.0, 5.4, 6.4, u), hz: 0.18 * bell(5.1, 5.5, 6.6, u), hy: 0.3 * bell(6.8, 7.0, 8.4, u) });
  return { p, drop: ez(3.05, 3.45, u), swing: u < 3 ? S((u - 0.5) * 7) * 0.13 * bell(0.5, 0.9, 2.4, u) + S(u * 2.2) * 0.03 : 0, show: ez(0, 0.25, u) * (1 - ez(8.6, 9, u)), let: 3.05 };
}
// flying on the spot, two beats a second; he rises a little on each downstroke. It begins with a deep crouch and a jump.
export function fly(t) { const j = ez(0.28, 0.75, t); return t > 0.75 ? flying(t) : plus(between(still(), flying(t), j), { by: -0.17 * bell(0, 0.2, 0.36, t), sq: 0.12 * bell(0, 0.2, 0.36, t), hx: 0.06 * bell(0, 0.2, 0.36, t) }); }
function flying(t) { const p = t * 2 * 2 * PI, b = S(p); return still({ y: 0.80 + S(p - 1.9) * 0.09 + S(t * 1.1) * 0.05, air: 1, px: -0.16, open: 1, beat: b, tuck: 1, jaw: 0.45, tb: S(p - 2.2) * 0.16 - 0.08, tl: S(p - 2.6) * 0.15 + 0.1, tf: 0.75, hx: -0.02 + S(p - 1.2) * 0.02, sq: S(p + 0.4) * 0.015, blush: 0.2, br: S(t * 0.9) * 0.04 }); }
export function nap(t) { const b = S(t * 1.5); return plus({ ...FACES.settled[1] }, { sq: -b * 0.012, by: b * 0.008, flop: b * 0.02 }); }
// awake and standing: breathing, quick little looks about with a rest between, and a blink
const hash = n => { const x = S(n * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
export function idle(t, base = still(), much = 1) {
  const p = { ...base }, step = 1.7, n = Math.floor(t / step), f = ez(0, 0.13, (t / step - n)), at = (k, m) => (hash(m * 3 + k) < 0.45 ? 0 : hash(m * 7 + k) * 2 - 1), g = (k, a) => (at(k, n - 1) + (at(k, n) - at(k, n - 1)) * f) * a * much, move = f > 0 && f < 1 ? S(f * PI) : 0;
  const q = t % 3.7, blink = q < 0.20 ? S(q / 0.20 * PI) : 0;
  return plus(p, { hy: g(1, 0.45), hz: g(2, 0.16), hx: g(3, 0.07), sq: -S(t * 2.6) * 0.008, puff: S(t * 2.6) * 0.03, tb: S(t * 2.1) * 0.02 - move * 0.10 * much, ts: S(t * 1.3) * 0.02, tl: S(t * 1.7) * 0.03, lid: Math.max(0, blink * (1 - p.lid) * (1 - p.cheek)) });
}

// from those numbers to his bones: turns, shifts, stretches, whole turns for the wings, and what the eyes are drawn from
const qmix = (a, b, t) => { let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3], s = d < 0 ? -1 : 1; const q = a.map((x, i) => x * (1 - t) + b[i] * s * t), l = Math.hypot(...q); return q.map(x => x / l); }, conj = q => [-q[0], -q[1], -q[2], q[3]];
const frame = (d, u) => { d = v.norm(d); u = v.norm(v.sub(u, v.mul(d, v.dot(u, d)))); return basisQuat(u, v.cross(u, d)); };
// the wings wrapped round his front, resting on the wool and meeting under his beak (hug.py worked it out)
const HUG = { q: [-0.1209, -0.9271, 0.3548, -0.0089], q2: [-0.2145, -0.2403, 0.2242, 0.9198], q3: [-0.0874, -0.0473, 0.1083, 0.9891], t: [0.171, -0.462, 0.065] }, ONE = [0, 0, 0, 1];
export function rig(X, p) {
  const W = X.wing, R = conj(frame(W.d, W.u)), to = (d, u) => quatMul(frame(d, u), R), phi = 0.22 + p.beat * 0.82, c = Math.cos(phi), s = Math.sin(phi);
  const turns = {}, shifts = {}, sizes = {}, spins = {}, o = clamp(p.open, 0, 1), wr = clamp(p.wrap, 0, 1), flat = 1 + p.sq + p.puff * 0.045, tall = 1 - p.sq * 0.95 + p.puff * 0.02;
  turns.root = [p.px, p.turn, p.rz]; shifts.root = [Math.sin(p.turn) * p.z, p.y, Math.cos(p.turn) * p.z];
  turns.body = [p.bx, p.shake * 0.10, -p.br - p.shake * 0.05]; shifts.body = [p.br * 0.5, p.by, p.bz]; sizes.body = [flat, tall, flat + p.puff * 0.03];
  for (const n of ['neck1', 'neck2', 'head']) turns[n] = [p.hx / 3, (p.hy + p.shake * 0.55) / 3, -p.hz / 3]; shifts.head = [-p.hz * 0.06, -p.hd, 0.05 * Math.max(0, p.hx)];
  turns.jaw = [p.jaw * 0.80, 0, 0];
  turns.tuft = [p.tb * 0.55 + p.flop * 0.50, 0, -p.ts * 0.6 - p.flop * 0.62 - p.tb * 0.25]; turns.tuftTall = [p.tb * 0.75 + p.flop * 0.95, 0, -p.ts * 0.6 - p.flop * 1.05 - p.tb * 0.35]; turns.tuftSide = [p.tb * 0.3 + p.flop * 0.4, 0, -p.flop * 0.55];
  turns.tail = [p.tl * 0.6, 0, 0]; turns['tailFan.L'] = [0, p.tf * 0.42, p.tf * 0.15]; turns['tailFan.R'] = [0, -p.tf * 0.42, -p.tf * 0.15];
  // the wing is set as a whole: folded, spread at some height, or round his front; the joints then bend it
  const lean = quatAxis(v.norm(W.d), p.lift * 0.95), raise = quatMul(quatAxis([0, 0, 1], p.lift * 0.16), lean), spread = to([c, s, 0.02], [-s * 0.85, c * 0.85, 0.52]);
  let q = qmix(raise, spread, o); if (wr > 0) { const m = q.map((x, i) => x * (1 - wr) + HUG.q[i] * wr), l = Math.hypot(...m); q = m.map(x => x / l); }   // the long way, out and round, not through him
  const bend = (a, tip) => quatAxis(v.norm(W.u), a), late = p.open * 0.16 * -p.beat, b2 = quatMul(qmix(ONE, HUG.q2, wr), bend(late)), b3 = quatMul(qmix(ONE, HUG.q3, wr), bend(late * 1.4));
  for (const [k, m] of [['L', 1], ['R', -1]]) {
    const side = r => (m > 0 ? r : [r[0], -r[1], -r[2], r[3]]), sh = a => [a[0] * m, a[1], a[2]];
    spins['wing1.' + k] = side(q); spins['wing2.' + k] = side(b2); spins['wing3.' + k] = side(b3);
    shifts['wing1.' + k] = sh([HUG.t[0] * wr - 0.02 * o, -0.26 * o + HUG.t[1] * wr, -0.46 * o + HUG.t[2] * wr]);
    shifts['wing3.' + k] = sh(v.mul(W.d, -0.06 * o)); shifts['hem.' + k] = sh(v.mul(W.u, 0.27 * o));
    X.feathers.forEach((f, i) => { const n = `f${i + 1}.${k}`, g = ez(0.10 + i * 0.04, 0.75, o), z = 0.001 + 0.999 * g; sizes[n] = [z, z, z]; spins[n] = side(quatAxis(v.norm(W.n), (1 - g) * f.turn * PI / 180 * 0.9 + late * 0.3)); shifts[n] = sh(v.mul(W.u, 0.10 * o)); });
    const lifted = k === 'L' ? p.foot : 0; const up = k === 'L' ? p.tucked : 0; turns['foot.' + k] = [-p.reach * 0.7 + p.tuck * 0.55 + lifted * 0.10 + up * 0.25, 0, 0]; shifts['foot.' + k] = [m * -0.02 * p.tuck - lifted * 0.10 - up * 0.10 - p.grip * 0.09, p.tuck * 0.10 + lifted * 0.42 - p.wrap * 0.02 + up * 0.47, lifted * 0.66 + p.reach * 0.12 + p.tuck * 0.03 + up * 0.66]; turns['toes.' + k] = [p.tuck * 0.75 + lifted * 0.80 + up * 0.70 + p.grip * 0.95 * (1 - up), 0, 0];
  }
  const lid = smooth((p.lid - 0.2) / 0.7), e = [lid * (1 - p.cheek), p.cheek, 0, 0, 1 + p.size];
  const left = [lid * (1 - p.cheek) * (1 - p.wake), ...e.slice(1)];
  return { turns, chest: null, more: { shifts, sizes, spins, face: [...left, ...e, p.blush, p.jaw], air: p.air, asleep: 0 } };
}

// Where the letter is: hanging from the tip of his beak by its corner, or lying on the ground where he let it go.
const turnBy = (q, a) => { const [x, y, z, w] = q, t = v.mul(v.cross([x, y, z], a), 2); return v.add(v.add(a, v.mul(t, w)), v.cross([x, y, z], t)); }, euler = ([x, y, z]) => quatMul(quatMul(quatAxis([0, 1, 0], y), quatAxis([1, 0, 0], x)), quatAxis([0, 0, 1], z));
export function beakTip(P, p) {
  const { turns, more } = rig(P.X, p), up = {}; let q = [0, 0, 0, 1], o = [0, 0, 0], s = [1, 1, 1];
  for (const n of ['root', 'body', 'neck1', 'neck2', 'head']) { const b = P.bones.find(b => b.name === n), at = v.add(b.at, more.shifts[n] || [0, 0, 0]); o = v.add(o, turnBy(q, at.map((x, i) => x * s[i]))); q = quatMul(q, euler(turns[n] || [0, 0, 0])); if (more.sizes[n]) s = more.sizes[n]; if (n === 'head') up.rest = b.rest; }
  return v.add(o, turnBy(q, v.sub(P.X.tip, up.rest).map((x, i) => x * s[i])));
}
export function letterAt(P, p, drop, swing) {
  const tip = v.add(beakTip(P, p), [0, 0, -0.035]), flat = [tip[0], 0.03, tip[2]], k = drop;
  return { p: v.add(v.mul(tip, 1 - k * k), v.mul(flat, k * k)), r: quatMul(quatMul(quatAxis([0, 1, 0], p.turn), quatAxis([1, 0, 0], -PI / 2 * smooth(k))), quatAxis([0, 0, 1], -0.34 * (1 - k) + swing)) };
}
