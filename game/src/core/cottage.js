// The cottage greybox (ARC-001 blockout, D-061): the first walkable test of the round home's inside at
// true scale. Plain walls, the ground floor, a sleeping loft over the back third, a curved stair with its
// rail, the door and round windows, and a see-through overlay of every zone of cottage-spec.md §2, the
// furniture envelopes, a second person and the largest companion. Every size here is provisional: the
// blockout is how they get tested (cottage-spec.md §1 and §9, step 1). Engine-independent.
//
// The room's own frame: origin at the middle of the ground floor, y up, +z toward the door, +x to your
// right as you come in. Angles (theta, degrees) run from the door (0) toward your right: 90 is the right
// wall, 180 the back. The room is drawn on its own layer away from the planet, as Look Closer's stage is
// (D-031): the inside is bigger than the stand-in shell outside, the stylized enlargement §1 allows.
import { v, basisQuat, clamp, hex } from './math.js';
import { MeshBuilder, box, disc, tube, subFrame } from './mesh.js';
import { WALK_SPEED, JOG_SPEED, WALK_RATE, JOG_ON, JOG_OFF } from './world.js';

export const ROOM_AT = [0, 40, 0];   // where the room stands in the world, well clear of the planet
const FRAME = { o: ROOM_AT, r: [1, 0, 0], u: [0, 1, 0], f: [0, 0, 1] };
export const toWorld = (x, y, z) => [ROOM_AT[0] + x, ROOM_AT[1] + y, ROOM_AT[2] + z];

export const DIM = {
  radius: 3.0,        // inside face of the wall: a 6 m round room, the top of the 5–6 m test range
  wall: 0.22,         // wall thickness
  eaves: 3.4,         // wall height inside: a 0.8 m knee wall above the loft floor
  pitch: 1.5,         // the roof's rise per metre inward, as steep as the present stand-in's
  door: { half: 0.5, height: 2.1 },
  loft: { edge: -0.8, floor: 2.6, depth: 0.2, rail: 0.9 },   // the loft covers z < edge
  // the stair hugs the right wall, from beside the door round toward the back, onto a landing at the loft
  stair: { inner: 2.0, outer: 2.9, from: 36, to: 100, landing: 118, steps: 12, rise: 0.2 },
  body: 0.25,         // a walker's radius
  headroom: 1.75,     // where a 1.7 m doll can stand upright under the roof
};
const R = DIM.radius, L = DIM.loft, S = DIM.stair, DEG = Math.PI / 180;
const TREAD = (S.to - S.from) / S.steps;            // degrees per step
export const STAIR_LINE = (S.inner + S.outer) / 2;   // the walking line
export const polar = (x, z) => [Math.hypot(x, z), Math.atan2(x, z) / DEG];
export const at = (r, theta) => [r * Math.sin(theta * DEG), r * Math.cos(theta * DEG)];

// ---------- measures the tests and the blockout record read ----------
export const roofAt = r => DIM.eaves + (R - r) * DIM.pitch;               // underside of the roof above radius r
export const loftReach = R - (DIM.headroom - (DIM.eaves - L.floor)) / DIM.pitch;   // standing room on the loft
export const stairHeight = theta => S.rise * clamp((theta - S.from) / TREAD + 0.5, 0, S.steps + 1);
export function measures() {
  const c = -L.edge, floor = Math.PI * R * R;
  const loft = R * R * Math.acos(c / R) - c * Math.sqrt(R * R - c * c);
  return {
    diameter: 2 * R, outside: 2 * (R + DIM.wall), floor, loft, loftShare: loft / floor,
    going: STAIR_LINE * TREAD * DEG, rise: S.rise, risers: S.steps + 1, climb: S.rise * (S.steps + 1),
    pitchDeg: Math.atan(S.rise / (STAIR_LINE * TREAD * DEG)) / DEG,
    underLoft: L.floor - L.depth, loftReach, apex: roofAt(0), door: [2 * DIM.door.half, DIM.door.height],
  };
}

// ---------- where a walker may stand ----------
// Under the stair you can walk once it is high enough overhead: past about its eleventh step.
const UNDER_FROM = S.from + TREAD * (2.15 / S.rise - 0.5);
export const STOVE = { at: [0, -(R - 0.45)], half: [0.375, 0.3] };   // the fire at the back, solid
const inBand = r => r >= S.inner + 0.2 && r <= S.outer - 0.2;
export function groundOK(x, z) {
  const [r, t] = polar(x, z);
  if (r > R - DIM.body) return false;
  if (Math.abs(x - STOVE.at[0]) < STOVE.half[0] + DIM.body && Math.abs(z - STOVE.at[1]) < STOVE.half[1] + DIM.body) return false;
  return !(r > S.inner - DIM.body && t > S.from - 4 && t < UNDER_FROM);
}
export function loftOK(x, z) {
  const [r, t] = polar(x, z);
  if (z <= L.edge - 0.2 && r <= loftReach) return true;
  return inBand(r) && t >= S.to + 1 && t <= S.landing - 1;   // the landing
}
// Try a step to (nx, nz); changes level at the foot of the stair and at its landing. True if it moved.
function step(w, nx, nz) {
  const [r, t] = polar(nx, nz);
  if (w.level === 'ground') {
    if (groundOK(nx, nz)) return put(w, nx, nz);
    if (inBand(r) && t >= S.from - 4 && t <= S.from + 4 && t > polar(w.x, w.z)[1]) return put(w, nx, nz, 'stair');
    return false;
  }
  if (w.level === 'stair') {
    if (t < S.from - 5) return groundOK(nx, nz) && put(w, nx, nz, 'ground');
    if (t > S.to + 4) return loftOK(nx, nz) && put(w, nx, nz, 'loft');
    const rr = clamp(r, S.inner + 0.2, S.outer - 0.2), [cx, cz] = at(rr, t);   // slide along the band
    return put(w, cx, cz);
  }
  if (inBand(r) && t < S.to + 2 && t > S.from) return put(w, nx, nz, 'stair');
  return loftOK(nx, nz) && put(w, nx, nz);
}
function put(w, x, z, level = w.level) { w.x = x; w.z = z; w.level = level; return true; }
export function moveBy(w, dx, dz) {
  const nx = w.x + dx, nz = w.z + dz;
  if (step(w, nx, nz)) return true;
  // along the wall: keep the new angle at the old radius
  const [r0] = polar(w.x, w.z), [, t1] = polar(nx, nz), [sx, sz] = at(r0, t1);
  if (Math.hypot(dx, dz) > 1e-6 && step(w, sx, sz)) return true;
  return step(w, nx, w.z) || step(w, w.x, nz);
}
export const floorOf = w => w.level === 'loft' ? L.floor : w.level === 'stair' ? stairHeight(polar(w.x, w.z)[1]) : 0;

// ---------- what is drawn ----------
const C = {
  floor: hex('#d9b98a'), wall: hex('#f3e6cf'), wallTop: hex('#e4d2b4'), loft: hex('#cfae7f'), loftEdge: hex('#a8835a'),
  tread: hex('#c9a273'), rail: hex('#8f6a4a'), roof: hex('#e9bcc1'), glass: hex('#9fb3d6'), frame: hex('#a07a55'),
  fire: hex('#ffb35c'), flue: hex('#6d625c'),
};
// the zones of cottage-spec.md §2, with their colours in the overlay
const Z = {
  entry: hex('#f2d27a'), kitchen: hex('#9fd29b'), hearth: hex('#f0a272'), living: hex('#e9b6c8'), wash: hex('#8fc3e0'),
  stair: hex('#c8b6e2'), nook: hex('#f5b3a8'), reading: hex('#b9c98a'), loft: hex('#d6c2f0'), person: hex('#7c6bb0'), companion: hex('#ef8fa6'),
};

// a piece of the round wall from a0 to a1 degrees, y0 to y1 high: inside face, outside face, top and ends
function wallPiece(mb, a0, a1, y0, y1, ends = true) {
  const n = Math.max(1, Math.ceil((a1 - a0) / 5)), t = DIM.wall, ring = [];
  for (let i = 0; i <= n; i++) ring.push(a0 + (a1 - a0) * i / n);
  const quad = (p, nrm, col) => { const s = mb.count; for (const q of p) mb.vertex(v.add(ROOM_AT, q), nrm, col); mb.tri(s, s + 1, s + 2); mb.tri(s, s + 2, s + 3); };
  for (let i = 0; i < n; i++) {
    const [a, b] = [ring[i], ring[i + 1]], m = (a + b) / 2, [nx, nz] = at(1, m);
    const P = (r, th, y) => { const [x, z] = at(r, th); return [x, y, z]; };
    quad([P(R, a, y0), P(R, a, y1), P(R, b, y1), P(R, b, y0)], [-nx, 0, -nz], C.wall);
    quad([P(R + t, b, y0), P(R + t, b, y1), P(R + t, a, y1), P(R + t, a, y0)], [nx, 0, nz], C.wallTop);
    quad([P(R, a, y1), P(R + t, a, y1), P(R + t, b, y1), P(R, b, y1)], [0, 1, 0], C.wallTop);
  }
  if (ends) for (const [th, s] of [[a0, -1], [a1, 1]]) {
    const [tx, tz] = at(1, th + 90 * s), P = (r, y) => { const [x, z] = at(r, th); return [x, y, z]; };
    quad(s < 0 ? [P(R, y0), P(R + t, y0), P(R + t, y1), P(R, y1)] : [P(R + t, y0), P(R, y0), P(R, y1), P(R + t, y1)], [tx, 0, tz], C.wallTop);
  }
}
// the roof's underside over a sector, from the eaves up to the apex
function roofPiece(mb, a0, a1) {
  const n = Math.ceil((a1 - a0) / 5), rows = [R, R * 0.66, R * 0.33, 0.02];
  for (let i = 0; i < n; i++) {
    const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n;
    for (let k = 0; k < rows.length - 1; k++) {
      const s = mb.count, pts = [[rows[k], a], [rows[k], b], [rows[k + 1], b], [rows[k + 1], a]];
      for (const [r, th] of pts) { const [x, z] = at(r, th); mb.vertex(toWorld(x, roofAt(Math.min(r, R)), z), [0, -1, 0], C.roof); }
      mb.tri(s, s + 1, s + 2); mb.tri(s, s + 2, s + 3);
    }
  }
}
// a round window on the inside face of the wall: glass and a timber ring
function windowAt(mb, theta, y, radius) {
  const [x, z] = at(R - 0.012, theta), fr = { o: toWorld(x, y, z), u: v.norm([-x, 0, -z]), f: [0, 1, 0], r: null };
  fr.r = v.cross(fr.u, fr.f);
  disc(mb, fr, [0, 0, 0], radius, C.glass, 20);
  const ring = Array.from({ length: 21 }, (_, i) => { const a = i / 20 * Math.PI * 2; return [Math.cos(a) * radius, 0.01, Math.sin(a) * radius]; });
  tube(mb, fr, ring, 0.045, C.frame, 6);
}
// a flat slab over a convex outline in x, z (counter-clockwise or not: both faces are written)
function slab(mb, outline, yTop, yBot, top, side) {
  const cx = outline.reduce((s, p) => s + p[0], 0) / outline.length, cz = outline.reduce((s, p) => s + p[1], 0) / outline.length;
  for (const [y, n] of [[yTop, [0, 1, 0]], [yBot, [0, -1, 0]]]) {
    const s = mb.count; mb.vertex(toWorld(cx, y, cz), n, top);
    for (const [x, z] of outline) mb.vertex(toWorld(x, y, z), n, top);
    for (let i = 0; i < outline.length; i++) { const a = s + 1 + i, b = s + 1 + (i + 1) % outline.length; if (n[1] > 0) mb.tri(s, b, a); else mb.tri(s, a, b); }
  }
  for (let i = 0; i < outline.length; i++) {
    const [x0, z0] = outline[i], [x1, z1] = outline[(i + 1) % outline.length], s = mb.count, nn = v.norm([z1 - z0, 0, x0 - x1]);
    for (const p of [[x0, yBot, z0], [x1, yBot, z1], [x1, yTop, z1], [x0, yTop, z0]]) mb.vertex(toWorld(...p), nn, side);
    mb.tri(s, s + 1, s + 2); mb.tri(s, s + 2, s + 3);
  }
}
const sector = (r0, r1, a0, a1, n = 4) => [...Array.from({ length: n + 1 }, (_, i) => at(r1, a0 + (a1 - a0) * i / n)), ...Array.from({ length: n + 1 }, (_, i) => at(r0, a1 - (a1 - a0) * i / n))];
// a box standing on the floor at (x, z), turned so its front faces `face` degrees; w, d, h in metres
const standing = (mb, x, y, z, face, w, d, h, col, a = 1) => box(mb, subFrame(FRAME, x, y, z, face * DEG), [0, h / 2, 0], [w / 2, h / 2, d / 2], [...col, a]);
// a box against the wall at angle theta, its back to the wall
const against = (mb, theta, w, d, h, col, a, y = 0) => { const [x, z] = at(R - d / 2 - 0.02, theta); standing(mb, x, y, z, theta + 180, w, d, h, col, a); };

export const SECTORS = 12;   // the wall in 30-degree pieces, each hidden when it stands between camera and room
export const WINDOWS = [[-58, 1.45, 0.34], [-112, 1.5, 0.3], [70, 1.95, 0.3], [140, 1.85, 0.22], [180, 3.05, 0.28], [-150, 3.0, 0.24]];
export function buildCottage() {
  const shell = [], dt = DIM.door.half / R / DEG;
  for (let i = 0; i < SECTORS; i++) {
    const mb = new MeshBuilder(), a0 = i * 30 - 15, a1 = a0 + 30;
    if (i === 0) { wallPiece(mb, a0, -dt, 0, DIM.eaves, false); wallPiece(mb, -dt, dt, DIM.door.height, DIM.eaves, false); wallPiece(mb, dt, a1, 0, DIM.eaves, false);
      // the doorway's sides, and its frame
      for (const s of [-1, 1]) { const [x, z] = at(R + DIM.wall / 2, s * dt); box(mb, FRAME, [x, DIM.door.height / 2, z], [0.05, DIM.door.height / 2, DIM.wall / 2 + 0.03], C.frame); }
      box(mb, FRAME, [0, DIM.door.height + 0.05, R + DIM.wall / 2], [DIM.door.half + 0.05, 0.05, DIM.wall / 2 + 0.03], C.frame);
    } else wallPiece(mb, a0, a1, 0, DIM.eaves, false);
    roofPiece(mb, a0, a1);
    for (const [th, y, r] of WINDOWS) if (((th - a0) % 360 + 360) % 360 < 30) windowAt(mb, th, y, r);
    shell.push({ mesh: mb.finish(), mid: i * 30 });
  }
  // the ground floor and its edge
  const floor = new MeshBuilder();
  slab(floor, Array.from({ length: 48 }, (_, i) => at(R + DIM.wall, i * 7.5)), 0, -0.18, C.floor, C.wallTop);
  // the stair: a block under each tread, and the landing onto the loft
  const stair = new MeshBuilder();
  for (let k = 1; k <= S.steps; k++) slab(stair, sector(S.inner, S.outer, S.from + (k - 1) * TREAD, S.from + k * TREAD, 2), k * S.rise, (k - 1) * S.rise, C.tread, C.loftEdge);
  slab(stair, sector(S.inner, S.outer, S.to, S.landing, 4), L.floor, L.floor - L.depth, C.loft, C.loftEdge);
  // its rail on the open side, rising with the steps, and along the landing to the loft's edge
  const railPts = [], posts = [];
  for (let k = 0; k <= S.steps; k++) { const th = S.from + k * TREAD, [x, z] = at(S.inner + 0.05, th), y = stairHeight(th) + L.rail; railPts.push([x, y, z]); if (k % 2 === 0) posts.push([x, z, stairHeight(th)]); }
  const tEdge = Math.acos(L.edge / (S.inner + 0.05)) / DEG;
  for (const th of [S.to + 6, tEdge]) { const [x, z] = at(S.inner + 0.05, th); railPts.push([x, L.floor + L.rail, z]); posts.push([x, z, L.floor]); }
  tube(stair, FRAME, railPts, 0.035, C.rail, 6);
  for (const [x, z, y] of posts) tube(stair, FRAME, [[x, y, z], [x, y + L.rail, z]], 0.025, C.rail, 5);
  // the loft: a slab over the back third, its edge beam, and a rail along the edge as far as the landing
  const loft = new MeshBuilder(), edge = new MeshBuilder();
  const tA = Math.acos(L.edge / R) / DEG, arc = Array.from({ length: 25 }, (_, i) => at(R, tA + (360 - 2 * tA) * i / 24));
  slab(loft, arc, L.floor, L.floor - L.depth, C.loft, C.loftEdge);
  const xs = -Math.sqrt(R * R - L.edge * L.edge), xe = at(S.inner + 0.05, tEdge)[0];
  box(edge, FRAME, [0, L.floor - L.depth / 2, L.edge + 0.04], [Math.abs(xs) - 0.02, L.depth / 2 + 0.01, 0.05], C.loftEdge);
  const rail = [[xs + 0.05, L.floor + L.rail, L.edge + 0.05], [xe, L.floor + L.rail, L.edge + 0.05]];
  tube(loft, FRAME, rail, 0.035, C.rail, 6);
  for (let x = xs + 0.3; x < xe; x += 0.55) tube(loft, FRAME, [[x, L.floor, L.edge + 0.05], [x, L.floor + L.rail, L.edge + 0.05]], 0.025, C.rail, 5);
  // the fire: a stove-shaped block and its flue, up through the loft and the roof
  const fire = new MeshBuilder(), [hx, hz] = STOVE.at;
  standing(fire, hx, 0, hz, 0, STOVE.half[0] * 2, STOVE.half[1] * 2, 0.85, C.flue);
  tube(fire, FRAME, [[hx, 0.85, hz], [hx, roofAt(R - 0.45) + 0.2, hz]], 0.09, C.flue, 8);
  const glow = new MeshBuilder();
  box(glow, FRAME, [hx, 0.42, hz + 0.31], [0.22, 0.17, 0.01], C.fire);
  return { shell, floor: floor.finish(), stair: stair.finish(), loft: loft.finish(), edge: edge.finish(), fire: fire.finish(), glow: glow.finish(),
    hearth: toWorld(hx, 0.6, hz + 0.6), overlay: buildOverlay() };
}

// ---------- the overlay: zones, furniture envelopes, a second person and the largest companion ----------
// Envelopes are rough boxes the size a piece of furniture needs, not designs; all positions provisional.
export const LABELS = [];   // { text, at: [x, y, z] local, loft }
function buildOverlay() {
  const ground = new MeshBuilder(), upper = new MeshBuilder(), A = 0.24, E = 0.3;
  LABELS.length = 0;
  const label = (text, x, y, z, loft = false) => LABELS.push({ text, at: [x, y, z], loft });
  const patch = (mb, outline, col, y = 0.012) => { const s = mb.count; for (const [x, z] of outline) mb.vertex(toWorld(x, y, z), [0, 1, 0], col, A); for (let i = 1; i < outline.length - 1; i++) mb.tri(s, s + i + 1, s + i); };
  const round = (x, z, r, n = 28) => Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * Math.PI * 2) * r, z + Math.sin(i / n * Math.PI * 2) * r]);
  // entry and keepsakes, by the door
  patch(ground, round(0, R - 0.65, 0.6), Z.entry); label('Door', 0, 2.3, R + 0.05);
  against(ground, -24, 0.9, 0.32, 1.2, Z.entry, E); label('Keepsakes', ...xyz(-24, R - 0.3, 1.35));
  // reading and correspondence, with the Garden Orrery
  patch(ground, sector(1.2, R - 0.1, -78, -32, 8), Z.reading);
  against(ground, -40, 0.9, 0.35, 1.9, Z.reading, E); against(ground, -60, 1.1, 0.55, 0.76, Z.reading, E);
  { const [x, z] = at(1.55, -55); standing(ground, x, 0, z, 0, 0.6, 0.6, 0.7, Z.reading, E); }
  label('Reading and Orrery', ...xyz(-55, 1.9, 1.1));
  // kitchen and dining: a counter round the left wall, a table for two
  patch(ground, sector(1.0, R - 0.1, -135, -88, 8), Z.kitchen);
  against(ground, -100, 1.25, 0.6, 0.9, Z.kitchen, E); against(ground, -124, 1.25, 0.6, 0.9, Z.kitchen, E);
  { const [x, z] = at(1.45, -112); standing(ground, x, 0, z, -112, 0.8, 0.8, 0.75, Z.kitchen, E);
    for (const s of [-1, 1]) { const [cx, cz] = at(1.45, -112 + s * 26); standing(ground, cx, 0, cz, -112, 0.45, 0.45, 0.9, Z.kitchen, E); } }
  label('Kitchen', ...xyz(-112, R - 0.35, 1.1)); label('Table for two', ...xyz(-112, 1.45, 0.95));
  // the hearth and the living space in front of it: a round rug, two armchairs facing the fire
  patch(ground, sector(1.75, R - 0.05, 160, 200, 8), Z.hearth); label('Hearth', ...xyz(180, R - 0.4, 1.25));
  patch(ground, round(0, -0.55, 1.0, 36), Z.living); label('Living', 0, 0.3, -0.25);
  for (const s of [-1, 1]) { const [x, z] = at(1.45, 180 - s * 30); standing(ground, x, 0, z, 180 - s * 30 + 180, 0.8, 0.8, 0.95, Z.living, E); }
  // a discreet washroom, back right, behind a partition (drawn faintly: its line is provisional)
  patch(ground, sector(1.85, R - 0.05, 122, 158, 8), Z.wash); label('Washroom', ...xyz(140, 2.4, 1.0));
  against(ground, 132, 1.5, 0.72, 0.55, Z.wash, E); against(ground, 150, 0.5, 0.4, 0.85, Z.wash, E);
  for (const [r0, r1, th] of [[1.85, R, 122], [1.85, R, 158]]) { const [x0, z0] = at(r0, th), [x1, z1] = at(r1, th); standing(ground, (x0 + x1) / 2, 0, (z0 + z1) / 2, th + 90, 0.06, r1 - r0, 2.3, Z.wash, 0.22); }
  // the stair zone, its foot, and the companion nook inside its curve
  patch(ground, sector(S.inner, S.outer, S.from - 10, S.from, 3), Z.stair); label('Stairs', ...xyz(S.from - 4, STAIR_LINE, 0.5));
  patch(ground, round(...at(1.35, 58), 0.75), Z.nook); label('Companion nook', ...xyz(58, 1.35, 0.15));
  { const [x, z] = at(1.35, 58); standing(ground, x, 0, z, 58 + 180, 0.7, 0.55, 0.14, Z.nook, 0.55);
    // the largest companion: a Bloom (150% of the hatchling, 0.93 m to the ear tips), wings spread to about
    // 1.1 m (the bunny's 170% of its body length is the widest; an estimate until a Bloom is modelled)
    standing(ground, x, 0.14, z, 58 + 180, 1.1, 0.55, 0.93, Z.companion, 0.38); label('Largest companion', x, 1.3, z); }
  against(ground, 21, 0.6, 0.12, 1.5, Z.nook, E, 0.1);   // the dressing mirror, by the door
  // a second person, 1.7 m tall, in the armchair's place by the fire
  person(ground, ...at(1.15, 205), Z.person); label('Second person', ...xyz(205, 1.15, 1.95));
  // the loft: two equal beds under the eaves, heads to the wall, and the bedside window
  { const tA = Math.acos(L.edge / R) / DEG; patch(upper, Array.from({ length: 25 }, (_, i) => at(R - 0.05, tA + (360 - 2 * tA) * i / 24)), Z.loft, L.floor + 0.012); }
  for (const th of [158, -158]) { const [x, z] = at(R - 1.05, th); standing(upper, x, L.floor, z, th, 0.95, 2.0, 0.55, Z.loft, E); }
  label('Two beds', 0, L.floor + 0.9, -2.2, true);
  return { ground: ground.finish(), upper: upper.finish() };
}
const xyz = (theta, r, y) => { const [x, z] = at(r, theta); return [x, y, z]; };
// a standing person's envelope: a 1.7 m column with a head, see-through
function person(mb, x, z, col) {
  const fr = subFrame(FRAME, x, 0, z);
  box(mb, fr, [0, 0.72, 0], [0.22, 0.72, 0.14], [...col, 0.45]);
  box(mb, fr, [0, 1.56, 0], [0.12, 0.14, 0.12], [...col, 0.45]);
}

// ---------- the walker, its camera and what can be tapped ----------
export const DOOR_SPOT = [0, R - 0.55];
export function createCottage() {
  const w = { x: 0, z: 0, y: 0, level: 'ground', face: [0, -1], speed: 0, gait: 'Walk', clip: 'Idle', rate: 1 };
  const cam = { heading: 0, pitch: 0.86, distance: 8.4 };
  let auto = null;
  const stairWay = up => {
    const arc = Array.from({ length: 7 }, (_, i) => at(STAIR_LINE, S.from - 2 + (S.to + 8 - S.from + 2) * i / 6));
    const into = at(STAIR_LINE - 0.15, S.landing - 2);   // from the landing well onto the loft
    return up ? [at(STAIR_LINE, S.from - 12), ...arc, into, at(1.3, 150)] : [into, ...arc.reverse(), at(STAIR_LINE, S.from - 12), at(1.4, 30)];
  };
  function travel() { auto = { way: w.level === 'ground' ? stairWay(true) : stairWay(false), best: Infinity, stall: 0 }; }
  function pose() {
    const tx = w.x * 0.4, tz = w.z * 0.4, ty = w.y * 0.75 + 0.9, h = cam.heading, cp = Math.cos(cam.pitch);
    const target = toWorld(tx, ty, tz);
    return { pos: v.add(target, [Math.sin(h) * cp * cam.distance, Math.sin(cam.pitch) * cam.distance, Math.cos(h) * cp * cam.distance]), target, up: [0, 1, 0] };
  }
  return {
    walker: w, cam,
    enter() { Object.assign(w, { x: DOOR_SPOT[0], z: DOOR_SPOT[1], y: 0, level: 'ground', face: [0, -1], speed: 0, clip: 'Idle' }); cam.heading = 0; cam.pitch = 0.86; cam.distance = 8.4; auto = null; },
    update(dt, input) {
      dt = Math.min(dt, 0.1);
      let ix = input.x || 0, iy = input.y || 0, mag = Math.min(1, Math.hypot(ix, iy)), dir = null;
      if (mag > 0.15) { auto = null; const h = cam.heading, f = [-Math.sin(h), -Math.cos(h)], r = [Math.cos(h), -Math.sin(h)];
        dir = [f[0] * iy + r[0] * ix, f[1] * iy + r[1] * ix]; const l = Math.hypot(...dir); dir = [dir[0] / l, dir[1] / l]; }
      else if (auto) {
        while (auto.way.length && Math.hypot(auto.way[0][0] - w.x, auto.way[0][1] - w.z) < 0.22) { auto.way.shift(); auto.best = Infinity; auto.stall = 0; }
        if (!auto.way.length) auto = null;
        else { const [gx, gz] = auto.way[0], d = Math.hypot(gx - w.x, gz - w.z);
          if (d < auto.best - 0.01) { auto.best = d; auto.stall = 0; } else if ((auto.stall += dt) > 1.2) auto = null;
          dir = [(gx - w.x) / d, (gz - w.z) / d]; mag = 0.7; }
      }
      if (dir) {
        // turn toward the way, then step
        const a = Math.atan2(w.face[0], w.face[1]), b = Math.atan2(dir[0], dir[1]);
        let da = b - a; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
        const na = a + clamp(da, -dt * 7, dt * 7); w.face = [Math.sin(na), Math.cos(na)];
        if (w.gait === 'Walk' && mag >= JOG_ON && w.level !== 'stair') w.gait = 'Jog'; else if (w.gait === 'Jog' && (mag < JOG_OFF || w.level === 'stair')) w.gait = 'Walk';
        const target = (w.gait === 'Jog' ? JOG_SPEED : WALK_SPEED) * mag;
        w.speed += (target - w.speed) * Math.min(1, dt * 10);
        const along = Math.abs(da) < 1.2 ? w.speed * dt : 0;
        if (along) moveBy(w, dir[0] * along, dir[1] * along);
        if (w.gait === 'Jog') { w.clip = 'Jog'; w.rate = Math.max(0.5, w.speed / JOG_SPEED); }
        else { w.clip = 'Walk'; w.rate = WALK_RATE * Math.max(0.5, w.speed / WALK_SPEED); }
      } else { w.speed = 0; w.gait = 'Walk'; w.clip = 'Idle'; w.rate = 1; }
      w.y += (floorOf(w) - w.y) * Math.min(1, dt * 14);
      return this.frame();
    },
    frame() {
      const camera = pose(), hd = ((cam.heading / DEG) % 360 + 360) % 360;
      const show = Array.from({ length: SECTORS }, (_, i) => { let d = Math.abs(i * 30 - hd) % 360; if (d > 180) d = 360 - d; return d > 75; });
      // the loft hides what is under it: lift it away while you are down there, near it
      const loft = !(w.level === 'ground' && w.z < L.edge + 0.9);
      return {
        player: { pos: toWorld(w.x, w.y, w.z), quat: basisQuat([0, 1, 0], [w.face[0], 0, w.face[1]]), clip: w.clip, rate: w.rate, level: w.level },
        camera, show, loft, action: this.action(),
      };
    },
    action() {
      if (auto) return null;
      const [r, t] = polar(w.x, w.z);
      if (w.level === 'ground' && Math.hypot(w.x - DOOR_SPOT[0], w.z - DOOR_SPOT[1]) < 0.9) return { id: 'cottage:out', label: 'Go outside' };
      if (w.level === 'ground' && r > 1.7 && t > S.from - 22 && t < S.from + 2) return { id: 'cottage:stairs', label: 'Go up to the loft' };
      if (w.level === 'loft' && t > S.to - 4 && t < S.landing + 25 && r > 1.6) return { id: 'cottage:stairs', label: 'Go downstairs' };
      return null;
    },
    targets() {
      const [sx, sz] = at(STAIR_LINE, (S.from + S.to) / 2);
      return [{ id: 'cottage:stairs', centre: toWorld(sx, 1.3, sz), radius: 0.75 }, { id: 'cottage:out', centre: toWorld(0, 1.05, R), radius: 0.6 }];
    },
    // true when the player is going out of the door
    act(id) {
      if (id === 'cottage:stairs') { travel(); return false; }
      return id === 'cottage:out';
    },
    turnCamera(dx, dy) { cam.heading += dx; cam.pitch = clamp(cam.pitch + dy, 0.35, 1.35); },
    zoom(k) { cam.distance = clamp(cam.distance * k, 3.5, 12); },
    get auto() { return auto; },
  };
}

// where a world point falls on the screen (0..1 from the top left), or null behind the camera
export function project(pose, fovDeg, aspect, p) {
  const f = v.norm(v.sub(pose.target, pose.pos)), r = v.norm(v.cross(f, pose.up)), u = v.cross(r, f), d = v.sub(p, pose.pos);
  const z = v.dot(d, f); if (z < 0.1) return null;
  const t = Math.tan(fovDeg * Math.PI / 360);
  return [(v.dot(d, r) / (z * t * aspect) + 1) / 2, (1 - v.dot(d, u) / (z * t)) / 2];
}
