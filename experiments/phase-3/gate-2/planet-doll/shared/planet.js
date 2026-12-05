// Engine-neutral planet: world geometry, walking on a sphere and camera framing.
// Both engine adapters receive exactly these numbers, so the scenes match.

export const RADIUS = 7;            // metres; the doll is 1.7 m tall
export const WALK_RATE = 2.8;       // walk clip playback rate: a quick, scurrying cadence
export const STRIDE_SPEED = 0.32 / 1.375; // metres per second at rate 1 (the clip's own root travel)
// The doll's only walk takes very short steps. Founder tests on December 4, 2026 found matching it
// exactly far too slow, then 0.69 m/s still slow; the old prototype the founder prefers moved about two
// body heights a second. Ground speed now runs 55% ahead of the stride (about 1 m/s, a lap in about
// 45 s): visible foot slide, accepted for this test. The real fix is a jog cycle authored for the doll.
export const WALK_SPEED = STRIDE_SPEED * WALK_RATE * 1.55;
// P3-04B: the jog authored for the doll (h-doll-jog.glb). Its feet are planted for a ground speed of
// 2.0 m/s at playback rate 1 (a 0.5 s cycle), so the doll moves at JOG_SPEED x rate and the feet hold
// still. A lap of the planet (44 m) takes about 22 s at full stick.
export const JOG_SPEED = 2.0;
export const JOG_ON = 0.75, JOG_OFF = 0.65; // stick push that starts the jog, and the one that ends it

// ---------- small vector helpers (arrays of 3) ----------
export const v = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: a => Math.hypot(a[0], a[1], a[2]),
  norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
};
// Rodrigues rotation of vector p about unit axis k by angle t
export function rotate(p, k, t) {
  const c = Math.cos(t), s = Math.sin(t), d = v.dot(k, p) * (1 - c), x = v.cross(k, p);
  return [p[0] * c + x[0] * s + k[0] * d, p[1] * c + x[1] * s + k[1] * d, p[2] * c + x[2] * s + k[2] * d];
}
// tangent component of a, re-normalised
export const tangent = (a, n) => v.norm(v.sub(a, v.mul(n, v.dot(a, n))));

// Quaternion [x, y, z, w] whose local axes are X = right, Y = up, Z = forward.
export function basisQuat(up, fwd) {
  const r = v.cross(up, fwd);
  const m00 = r[0], m01 = up[0], m02 = fwd[0], m10 = r[1], m11 = up[1], m12 = fwd[1], m20 = r[2], m21 = up[2], m22 = fwd[2];
  const tr = m00 + m11 + m22;
  let x, y, z, w;
  if (tr > 0) { const s = 0.5 / Math.sqrt(tr + 1); w = 0.25 / s; x = (m21 - m12) * s; y = (m02 - m20) * s; z = (m10 - m01) * s; }
  else if (m00 > m11 && m00 > m22) { const s = 2 * Math.sqrt(1 + m00 - m11 - m22); w = (m21 - m12) / s; x = 0.25 * s; y = (m01 + m10) / s; z = (m02 + m20) / s; }
  else if (m11 > m22) { const s = 2 * Math.sqrt(1 + m11 - m00 - m22); w = (m02 - m20) / s; x = (m01 + m10) / s; y = 0.25 * s; z = (m12 + m21) / s; }
  else { const s = 2 * Math.sqrt(1 + m22 - m00 - m11); w = (m10 - m01) / s; x = (m02 + m20) / s; y = (m12 + m21) / s; z = 0.25 * s; }
  return [x, y, z, w];
}

// deterministic random numbers so both engines build the same world
export function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const toLin = c => (c / 255) ** 2.2;
export const hex = h => [toLin(parseInt(h.slice(1, 3), 16)), toLin(parseInt(h.slice(3, 5), 16)), toLin(parseInt(h.slice(5, 7), 16))];
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const fromLatLon = (lat, lon) => {
  const a = lat * Math.PI / 180, b = lon * Math.PI / 180;
  return [Math.cos(a) * Math.sin(b), Math.sin(a), Math.cos(a) * Math.cos(b)];
};

// ---------- landmarks and the loop path ----------
export const PLACES = {
  cottage: fromLatLon(90, 0),
  dock: fromLatLon(12, 0),
  hill: fromLatLon(-48, 115),
  orchard: fromLatLon(8, 235),
};
const LOOP = ['cottage', 'dock', 'hill', 'orchard', 'cottage'];
// angular distance from unit point p to the great-circle arc a-b
function arcDistance(p, a, b) {
  const nrm = v.norm(v.cross(a, b));
  const proj = tangent(p, nrm); // projection onto the arc's plane, normalised
  const ang = Math.acos(Math.min(1, Math.max(-1, v.dot(a, b))));
  const ta = Math.acos(Math.min(1, Math.max(-1, v.dot(a, proj)))), tb = Math.acos(Math.min(1, Math.max(-1, v.dot(b, proj))));
  if (Math.abs(ta + tb - ang) < 1e-3) return Math.asin(Math.min(1, Math.abs(v.dot(p, nrm))));
  return Math.min(Math.acos(Math.min(1, v.dot(p, a))), Math.acos(Math.min(1, v.dot(p, b))));
}
export function pathDistance(p) { // metres along the surface to the nearest path
  let d = Infinity;
  for (let i = 0; i < LOOP.length - 1; i++) d = Math.min(d, arcDistance(p, PLACES[LOOP[i]], PLACES[LOOP[i + 1]]));
  return d * RADIUS;
}
const placeDistance = p => Math.min(...Object.values(PLACES).map(q => Math.acos(Math.min(1, v.dot(p, q))) * RADIUS));

// ---------- mesh building ----------
class MeshBuilder {
  constructor() { this.pos = []; this.nrm = []; this.col = []; this.idx = []; }
  get count() { return this.pos.length / 3; }
  vertex(p, n, c) { this.pos.push(p[0], p[1], p[2]); this.nrm.push(n[0], n[1], n[2]); this.col.push(c[0], c[1], c[2], 1); }
  tri(a, b, c) { this.idx.push(a, b, c); }
  finish() {
    return { positions: new Float32Array(this.pos), normals: new Float32Array(this.nrm),
      colors: new Float32Array(this.col), indices: new Uint32Array(this.idx) };
  }
}

// a placed primitive: local frame (right, up, forward) at a point on the planet
function frameAt(n, heading = 0) {
  const ref = Math.abs(n[1]) > 0.95 ? [0, 0, 1] : [0, 1, 0];
  let f = tangent(ref, n); f = rotate(f, n, heading);
  return { o: v.mul(n, RADIUS), r: v.cross(n, f), u: n, f };
}
const place = (fr, x, y, z) => v.add(fr.o, v.add(v.mul(fr.r, x), v.add(v.mul(fr.u, y), v.mul(fr.f, z))));
const dirOf = (fr, x, y, z) => v.norm(v.add(v.mul(fr.r, x), v.add(v.mul(fr.u, y), v.mul(fr.f, z))));

// lathe: profile of [radius, height] pairs revolved around the local up axis
function lathe(mb, fr, profile, color, seg = 10, base = [0, 0, 0], tilt = null) {
  const start = mb.count;
  for (let i = 0; i < profile.length; i++) {
    const [r, h] = profile[i];
    const [r0, h0] = profile[Math.max(0, i - 1)], [r1, h1] = profile[Math.min(profile.length - 1, i + 1)];
    const dr = r1 - r0, dh = h1 - h0; // outward normal in the profile plane
    for (let s = 0; s < seg; s++) {
      const a = s / seg * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
      let lp = [ca * r, h, sa * r], ln = [ca * dh, -dr, sa * dh];
      if (tilt) { lp = rotate(lp, [1, 0, 0], tilt); ln = rotate(ln, [1, 0, 0], tilt); }
      const c = typeof color === 'function' ? color(i / (profile.length - 1), s) : color;
      mb.vertex(place(fr, base[0] + lp[0], base[1] + lp[1], base[2] + lp[2]), dirOf(fr, ln[0], ln[1], ln[2]), c);
    }
  }
  for (let i = 0; i < profile.length - 1; i++) for (let s = 0; s < seg; s++) {
    const a = start + i * seg + s, b = start + i * seg + (s + 1) % seg, c = a + seg, d = b + seg;
    mb.tri(a, c, b); mb.tri(b, c, d);
  }
}
// a disc that follows the planet's curve (for the pond), lifted slightly above the ground
function cap(mb, centre, radius, lift, color, rings = 6, seg = 28) {
  const fr = frameAt(centre, 0), start = mb.count;
  for (let i = 0; i <= rings; i++) for (let s = 0; s < (i ? seg : 1); s++) {
    const rr = radius * i / rings, a = s / seg * Math.PI * 2;
    const n = v.norm(v.add(v.mul(centre, RADIUS), v.add(v.mul(fr.r, Math.cos(a) * rr), v.mul(fr.f, Math.sin(a) * rr))));
    mb.vertex(v.mul(n, RADIUS + lift), n, color);
  }
  for (let s = 0; s < seg; s++) mb.tri(start, start + 1 + (s + 1) % seg, start + 1 + s);
  for (let i = 1; i < rings; i++) for (let s = 0; s < seg; s++) {
    const a = start + 1 + (i - 1) * seg + s, b = start + 1 + (i - 1) * seg + (s + 1) % seg, c = a + seg, d = b + seg;
    mb.tri(a, b, c); mb.tri(b, d, c);
  }
}
const blob = (r, h, n = 6) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n * Math.PI; return [Math.max(0.001, Math.sin(t) * r), h * (1 - Math.cos(t)) / 2]; });

// ---------- palette (Celestial Folkcraft anchors) ----------
const P = {
  grass: hex('#94b876'), grass2: hex('#a9c483'), moss: hex('#7fa66a'), path: hex('#ead8b0'),
  trunk: hex('#8a6448'), blossom: hex('#f0bccb'), cream: hex('#fff3df'), lavender: hex('#b9a9d8'),
  leaf: hex('#6e9a5e'), leaf2: hex('#86ad6b'), fir: hex('#5e8a68'),
  roof: hex('#d98c9c'), wall: hex('#f6e8cf'), stone: hex('#cbbba6'), door: hex('#6b4f7a'),
  water: hex('#8cc2c4'), lily: hex('#7fae73'), timber: hex('#a07a55'), lantern: hex('#ffd68a'),
  brass: hex('#c9a45c'), brick: hex('#c08a74'), apple: hex('#cf6f78'),
  flowers: [hex('#cf6f78'), hex('#e8bd77'), hex('#a99bc9'), hex('#fff3df'), hex('#f0bccb')],
};

export function buildPlanet() {
  // icosphere, subdivision 5
  const t = (1 + Math.sqrt(5)) / 2;
  let verts = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(v.norm);
  let faces = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  for (let k = 0; k < 5; k++) {
    const cache = new Map(), next = [];
    const mid = (a, b) => { const key = a < b ? a + '_' + b : b + '_' + a; if (!cache.has(key)) { cache.set(key, verts.length); verts.push(v.norm(v.mul(v.add(verts[a], verts[b]), 0.5))); } return cache.get(key); };
    for (const [a, b, c] of faces) { const ab = mid(a, b), bc = mid(b, c), ca = mid(c, a); next.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]); }
    faces = next;
  }
  const mb = new MeshBuilder();
  for (const p of verts) {
    const pd = pathDistance(p);
    // broad, gentle meadow variation rather than speckle
    const n1 = 0.5 + 0.5 * Math.sin(p[0] * 3.1 + p[1] * 1.7) * Math.cos(p[2] * 2.6 - p[0] * 1.3);
    let c = mix(P.moss, P.grass2, n1 * 0.8 + 0.1);
    if (pd < 0.6) c = mix(P.path, c, Math.max(0, (pd - 0.38) / 0.22));
    mb.vertex(v.mul(p, RADIUS), p, c);
  }
  for (const [a, b, c] of faces) mb.tri(a, b, c);
  return mb.finish();
}

// a box in a local frame (centre and half-sizes in right/up/forward), flat-shaded faces
function box(mb, fr, c, h, color) {
  const ax = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  for (let k = 0; k < 3; k++) for (const s of [1, -1]) {
    const N = ax[k].map(x => x * s), a = ax[(k + 1) % 3].map(x => x * s), b = ax[(k + 2) % 3];
    const start = mb.count;
    for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const lp = [0, 1, 2].map(m => c[m] + (N[m] + a[m] * i + b[m] * j) * h[m]);
      mb.vertex(place(fr, lp[0], lp[1], lp[2]), dirOf(fr, N[0], N[1], N[2]), color);
    }
    mb.tri(start, start + 1, start + 2); mb.tri(start, start + 2, start + 3);
  }
}
const ball = (mb, fr, x, y, z, r, color, seg = 16) => lathe(mb, fr, blob(r, 2 * r, Math.max(6, seg / 2 | 0)), color, seg, [x, y - r, z]);
const dist = (p, q) => Math.acos(Math.min(1, v.dot(p, q))) * RADIUS;

export const OBSTACLES = [];
export const DECOR_COUNTS = {}; // [unit point, radius in metres] the doll walks around

// busy: the Busy planet variant (P3-04C). It keeps every baseline item in the same place, then a
// second pass from the same seeded builder roughly doubles the groves' trees and bushes.
export function buildDecor(busy = false) {
  const mb = new MeshBuilder(), rand = rng(42);
  OBSTACLES.length = 0;

  // cottage at the north pole, sized to the 1.7 m doll: stone plinth, round cream walls,
  // a curved rose roof with eaves, a plum door with a lantern, two round windows and a chimney
  {
    const fr = frameAt(PLACES.cottage, 0);
    lathe(mb, fr, [[1.72, -0.3], [1.72, 0.32], [1.62, 0.4]], P.stone, 36);
    lathe(mb, fr, [[1.6, 0.38], [1.6, 2.5]], P.wall, 36);
    lathe(mb, fr, [[1.55, 2.46], [2.1, 2.3], [1.85, 2.72], [1.45, 3.3], [1.0, 3.95], [0.55, 4.6], [0.22, 5.15], [0.02, 5.45]], P.roof, 36);
    lathe(mb, fr, [[0.24, 3.4], [0.24, 4.75], [0.3, 4.8], [0.3, 4.95], [0.001, 4.95]], P.brick, 12, [0.75, 0, -0.55]);
    box(mb, fr, [0, 1.3, 1.56], [0.52, 0.98, 0.1], P.timber);     // door frame
    box(mb, fr, [0, 1.26, 1.6], [0.43, 0.9, 0.1], P.door);         // door
    box(mb, fr, [0, 0.12, 1.95], [0.6, 0.1, 0.32], P.stone);       // step
    ball(mb, fr, 0.28, 1.25, 1.72, 0.05, P.brass, 8);              // knob
    box(mb, fr, [0.72, 2.0, 1.55], [0.05, 0.05, 0.22], P.timber);  // lantern bracket
    ball(mb, fr, 0.72, 1.82, 1.74, 0.13, P.lantern, 12);
    for (const hd of [1.05, -1.05, 2.4]) {
      const fw = frameAt(PLACES.cottage, hd);
      lathe(mb, fw, [[0.36, 0], [0.36, 0.16], [0.001, 0.16]], P.timber, 24, [0, 1.55, 1.5], Math.PI / 2);
      lathe(mb, fw, [[0.27, 0], [0.27, 0.2], [0.001, 0.2]], P.lantern, 24, [0, 1.55, 1.5], Math.PI / 2);
    }
    OBSTACLES.push([PLACES.cottage, 2.0, 5.6]); // third value: height the camera must not enter
  }

  // dock: a round pond with lily pads, a plank jetty, a bench and a lantern post
  {
    const fr = frameAt(PLACES.dock, Math.PI / 2); // pond beside the path, jetty reaching into it
    const pc = v.norm(place(fr, 0, 0, -1.6));
    cap(mb, pc, 2.4, 0.03, P.water, 8, 48);
    const fp = frameAt(pc, 0);
    const jetty = v.norm(place(fr, 0, 0, 0.5));
    for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, sp = v.norm(place(fp, Math.cos(a) * 2.45, 0, Math.sin(a) * 2.45)); if (dist(sp, jetty) < 0.75) continue; ball(mb, frameAt(sp, 0), 0, 0.02, 0, 0.11 + rand() * 0.05, P.stone, 10); }
    for (const [x, z] of [[0.9, -0.6], [-1.1, 0.3], [0.3, 0.9], [-0.4, -1.2]]) cap(mb, v.norm(place(fp, x, 0, z)), 0.28, 0.05, P.lily, 2, 14);
    box(mb, fr, [0, 0.14, -0.2], [0.45, 0.05, 1.1], P.timber);
    for (const [x, z] of [[-0.42, -1.2], [0.42, -1.2], [-0.42, 0.8], [0.42, 0.8]]) lathe(mb, fr, [[0.06, -0.2], [0.06, 0.32], [0.001, 0.32]], P.timber, 8, [x, 0, z]);
    box(mb, fr, [-1.25, 0.45, 1.3], [0.6, 0.05, 0.22], P.timber);
    box(mb, fr, [-1.25, 0.72, 1.5], [0.6, 0.18, 0.04], P.timber);
    for (const x of [-1.75, -0.75]) box(mb, fr, [x, 0.2, 1.3], [0.05, 0.22, 0.18], P.timber);
    lathe(mb, fr, [[0.06, 0], [0.05, 1.9], [0.001, 1.9]], P.timber, 8, [1.05, 0, 1.2]);
    ball(mb, fr, 1.05, 2.0, 1.2, 0.16, P.lantern, 12);
    OBSTACLES.push([PLACES.dock, 0.4]);
    OBSTACLES.push([pc, 2.5]);
    OBSTACLES.push([v.norm(place(fr, -1.25, 0, 1.3)), 0.5]);
  }

  // stargazing hill: a brass telescope on a tripod, and a folded blanket
  {
    const fr = frameAt(PLACES.hill, 0.6);
    for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; lathe(mb, fr, [[0.035, 0], [0.03, 1.15]], P.timber, 8, [Math.cos(a) * 0.28, 0, Math.sin(a) * 0.28]); }
    lathe(mb, fr, [[0.001, -0.65], [0.1, -0.65], [0.13, 0.6], [0.15, 0.62], [0.15, 0.68], [0.001, 0.68]], P.brass, 18, [0, 1.2, 0], -0.9);
    box(mb, fr, [0.9, 0.04, 0.6], [0.55, 0.05, 0.45], P.lavender);
    OBSTACLES.push([PLACES.hill, 0.5]);
  }

  // a round tree: tapered trunk and a cloud of three soft canopy balls
  const roundTree = (fr, s, color, fruit) => {
    lathe(mb, fr, [[0.2 * s, -0.1], [0.14 * s, 1.2 * s], [0.1 * s, 1.8 * s]], P.trunk, 10);
    ball(mb, fr, 0, 2.15 * s, 0, 1.0 * s, color, 18);
    ball(mb, fr, 0.62 * s, 1.85 * s, 0.2 * s, 0.68 * s, mix(color, P.cream, 0.06), 14);
    ball(mb, fr, -0.5 * s, 1.95 * s, -0.35 * s, 0.72 * s, mix(color, P.moss, 0.12), 14);
    if (fruit) for (let k = 0; k < 9; k++) {
      const a = rand() * 6.28, y = 1.6 + rand() * 1.0;
      ball(mb, fr, Math.cos(a) * 0.98 * s, y * s, Math.sin(a) * 0.98 * s, 0.09, P.apple, 8);
    }
  };
  // a tall soft spire, like a felted fir
  const spire = (fr, s, color) => {
    lathe(mb, fr, [[0.15 * s, -0.1], [0.11 * s, 0.8 * s]], P.trunk, 10);
    const prof = Array.from({ length: 15 }, (_, i) => { const t = i / 14; return [Math.max(0.001, 0.9 * s * (1 - t ** 1.7) ** 0.75 * Math.min(1, t / 0.12) ** 0.5), 0.55 * s + t * 3.1 * s]; });
    lathe(mb, fr, prof, color, 20);
  };

  // orchard: four apple trees in two rows, with a basket
  {
    const fr = frameAt(PLACES.orchard, 0.3);
    for (const [x, z] of [[-1.8, -1.5], [1.8, -1.5], [-1.8, 1.5], [1.8, 1.5]]) {
      roundTree(frameAt(v.norm(place(fr, x, 0, z)), rand() * 6.28), 0.85, P.leaf2, true);
      OBSTACLES.push([v.norm(place(fr, x, 0, z)), 0.35]);
    }
    lathe(mb, fr, [[0.001, 0], [0.3, 0], [0.38, 0.32], [0.34, 0.32], [0.001, 0.08]], P.timber, 16, [0, 0, 2.6]);
    for (let k = 0; k < 4; k++) ball(mb, fr, (rand() - 0.5) * 0.3, 0.3, 2.6 + (rand() - 0.5) * 0.3, 0.09, P.apple, 8);
  }

  // woodland: fewer, rounder trees in loose groves, kept off the paths and away from the places
  const randomPoint = () => { const z = rand() * 2 - 1, a = rand() * Math.PI * 2, r = Math.sqrt(1 - z * z); return [r * Math.cos(a), z, r * Math.sin(a)]; };
  const grove = p => Math.sin(p[0] * 2.3 + 1.1) * Math.cos(p[1] * 2.1 - p[2] * 1.7); // > 0 inside a grove
  const trees = [];
  let guard = 0;
  const bushSpots = [];
  const addTrees = (target, spacing, clearance) => {
    let guard = 0;
    while (trees.length < target && guard++ < 20000) {
      const p = randomPoint();
      if (grove(p) < -0.05 || pathDistance(p) < 1.9 || placeDistance(p) < 4.0) continue;
      if (trees.some(q => dist(p, q) < spacing) || OBSTACLES.some(([q, r]) => dist(p, q) < r + clearance)) continue;
      if (bushSpots.some(q => dist(p, q) < 0.9)) continue;
      const fr = frameAt(p, rand() * 6.28), kind = rand(), s = 0.85 + rand() * 0.35;
      if (kind < 0.45) roundTree(fr, s, mix(P.leaf, P.leaf2, rand()), false);
      else if (kind < 0.7) roundTree(fr, s * 0.9, mix(P.blossom, P.cream, rand() * 0.3), false);
      else spire(fr, s, rand() < 0.5 ? P.lavender : P.fir);
      trees.push(p);
      OBSTACLES.push([p, 0.35 * s]);
    }
  };
  // soft round bushes
  const addBushes = (target, spacing = 0) => {
    let guard = 0;
    while (bushSpots.length < target && guard++ < 20000) {
      const p = randomPoint();
      if (pathDistance(p) < 1.0 || placeDistance(p) < 2.6 || OBSTACLES.some(([q, r]) => dist(p, q) < r + 0.6)) continue;
      if (spacing && bushSpots.some(q => dist(p, q) < spacing)) continue;
      const fr = frameAt(p, rand() * 6.28), c = mix(P.moss, P.leaf2, rand());
      ball(mb, fr, 0, 0.3, 0, 0.36, c, 14);
      ball(mb, fr, 0.33, 0.22, 0.1, 0.26, mix(c, P.grass2, 0.3), 12);
      bushSpots.push(p);
    }
  };
  addTrees(34, 2.3, 1.4);
  addBushes(46);
  // flowers gathered in little patches along the path edges
  let patches = 0; guard = 0;
  while (patches < 22 && guard++ < 20000) {
    const p = randomPoint(), pd = pathDistance(p);
    if (pd < 0.7 || pd > 1.3 || placeDistance(p) < 2.4 || OBSTACLES.some(([q, r]) => dist(p, q) < r + 0.3)) continue;
    const fr = frameAt(p, rand() * 6.28), col = P.flowers[(rand() * P.flowers.length) | 0];
    for (let k = 0; k < 6; k++) {
      const x = (rand() - 0.5) * 0.7, z = (rand() - 0.5) * 0.7, h = 0.22 + rand() * 0.12;
      lathe(mb, fr, [[0.012, 0], [0.01, h]], P.moss, 4, [x, 0, z]);
      ball(mb, fr, x, h + 0.03, z, 0.055, col, 8);
    }
    patches++;
  }
  if (busy) { // second pass: tighter spacing inside the same groves, still off the paths and places
    addTrees(68, 1.3, 0.7);
    addBushes(92, 0.8);
  }
  DECOR_COUNTS.trees = trees.length; DECOR_COUNTS.bushes = bushSpots.length;
  return mb.finish();
}

// ---------- walking ----------
export function createWalker() {
  const start = PLACES.cottage;
  const fr = frameAt(start, 0);
  // start on the path a little way from the cottage, looking back at home
  const n = v.norm(place(fr, 0, 0, 5.6));
  return { n, f: tangent(PLACES.cottage, n) };
}
// move along the surface by a tangent direction d (unit) for a distance in metres
export function walk(w, d, dist) {
  const axis = v.norm(v.cross(w.n, d));
  const ang = dist / RADIUS;
  let n = v.norm(rotate(w.n, axis, ang));
  // keep clear of obstacles by pushing back out along the surface
  for (const [q, r] of OBSTACLES) {
    const sep = Math.acos(Math.min(1, v.dot(n, q))) * RADIUS, min = r + 0.3;
    if (sep < min) { const away = tangent(v.sub(n, q), q); n = v.norm(rotate(q, v.norm(v.cross(q, away)), min / RADIUS)); }
  }
  // carry the facing direction along with the move
  w.f = tangent(rotate(w.f, axis, ang), n);
  w.n = n;
}
export function turnToward(w, d, maxAngle) {
  const target = tangent(d, w.n), cur = w.f;
  const ang = Math.atan2(v.dot(v.cross(cur, target), w.n), v.dot(cur, target));
  const step = Math.max(-maxAngle, Math.min(maxAngle, ang));
  w.f = tangent(rotate(cur, w.n, step), w.n);
}

// ---------- camera ----------
// The camera keeps its own heading on the tangent plane, carried along as the doll walks.
export function cameraPose(w, cam) {
  const h = tangent(cam.heading, w.n);
  const tgt = v.add(v.mul(w.n, RADIUS + cam.lift), [0, 0, 0]);
  const back = v.mul(h, -Math.cos(cam.pitch)), up = v.mul(w.n, Math.sin(cam.pitch));
  let pos = v.add(tgt, v.mul(v.add(back, up), cam.distance));
  // never put the camera inside the cottage: swing round it, nearest side first
  const blocked = p => { const n = v.norm(p), h = v.len(p) - RADIUS; return OBSTACLES.some(([q, r, top]) => top && h < top && dist(n, q) < r + 0.4); };
  for (let i = 1; i <= 12 && blocked(pos); i++) {
    const a = Math.ceil(i / 2) * 0.26 * (i % 2 ? 1 : -1);
    const hb = v.mul(rotate(h, w.n, a), -Math.cos(cam.pitch));
    pos = v.add(tgt, v.mul(v.add(hb, up), cam.distance));
  }
  // look up vector: surface normal, except in the far "whole planet" view
  return { pos, target: tgt, up: w.n };
}
