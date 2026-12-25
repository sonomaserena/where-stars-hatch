// ARC-001, The Hearth Between Two Stars: the outside of the player's cottage, from Serena's approved sheets in concept-art/places/:
// ARC-001-exterior-r01.png and pages 2 and 3 for the look, ARC-001-blueprint-r02.png for the sizes, COL-031 and COL-013 for the parts.
// This is the shapes only, in metres, with no engine in here: cottage-in-room.js draws them. The front faces +z, angles go round
// the house from the front toward the right, and 0 is the finished floor, as on the blueprint. The ground is at -SIZE.step.
//
// It comes apart the way page 1's lift-off roof does: ROOF (shingles, rafters, chimney, dormers), FRONT (the curved front wall with its
// door, windows, box and lantern) and BASE (floor, plinth, steps, back wall). Every piece says which of the three it belongs to.
//
// Where the sheets disagree: the blueprint gives the width, floor, door height and which way every opening faces. The painting is much
// squatter than the drawn house (eave 3.4 m, roof 7.25 m), so SIZE.eave, SIZE.apex and the wall's lean follow the painting (h0rjjg).
import { leaf, flower, spray } from './trees.js';
import { smooth, stand, triangles } from './nest.js';

const TAU = 2 * Math.PI, RAD = Math.PI / 180, mix = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => add(a, b, -1), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], norm = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], lerp = (a, b, t) => a.map((x, i) => mix(x, b[i], t));
const lin = h => [1, 3, 5].map(i => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2), seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = ease(0, 1, x - i), v = ease(0, 1, y - j); return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v); };
const fresh = () => ({ pos: [], uv: [], col: [], idx: [] }), wrapDeg = d => ((d % 360) + 540) % 360 - 180;
const curve = (P, n) => Array.from({ length: n + 1 }, (_, k) => { const f = k / n * (P.length - 1), i = Math.min(P.length - 2, Math.floor(f)), u = f - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; return b.map((_, m) => 0.5 * (2 * b[m] + (c[m] - a[m]) * u + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * u * u + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * u ** 3)); });

export const SIZE = {
  across: 7.5, thick: 0.25, step: 0.40, wall: 3.75, belly: 0.13, tuck: 0.36, eave: 3.04, apex: 5.55, high: 6.28,
  door: [1.33, 1.94], round: 1.36, roundUp: 1.46, roundAt: 31, arch: [0.94, 0.87], archUp: 0.96, archAt: -37.5,
  arc: 60,                                             // the front wall that comes away reaches this far either side of the door
};
export const STATES = {
  day: { name: 'Daylight', mood: 'day' },
  twilight: { name: 'Twilight', mood: 'dusk', lit: true, smoke: true },
  arrival: { name: 'Arrival', mood: 'day', lit: true, open: true },
};
/** What moves or comes off, and where it's held: the hinge line of the door, the box's two brackets, and so on. */
export const JOINTS = { hinge: [SIZE.door[0] / 2, 0, SIZE.wall - 0.045], swing: -90, roofLift: 4.6 };

// ---------- drawing ----------
// a sheet of points, rows by columns, turned to face the way `out` says
function grid(o, rows, cols, at, out) {
  const first = o.pos.length / 3, W = cols + 1; for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) { const q = at(j, i); o.pos.push(...q.p); o.uv.push(...q.uv); o.col.push(...q.c, 1); }
  const P = i => o.pos.slice((first + i) * 3, (first + i) * 3 + 3); let sign = 0; for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i += 2) { const k = j * W + i, m = P(k); sign += dot(cross(sub(P(k + 1), m), sub(P(k + W), m)), out(m, j, i)); }
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const a = first + j * W + i, b = a + W; if (sign > 0) o.idx.push(a, a + 1, b, a + 1, b + 1, b); else o.idx.push(a, b, a + 1, a + 1, b, b + 1); }
}
// a bar along points: each has a middle p, two directions across it (s, u) and its half-widths (a, b)
function sweep(o, S, { around = 8, square = 1, colour, caps = null, bump }) {
  let long = 0; const L = S.map((q, i) => i ? long += Math.hypot(...sub(q.p, S[i - 1].p)) : 0), pow = v => Math.sign(v) * Math.abs(v) ** square;
  const point = (j, i) => { const q = S[j], t = i / around * TAU, k = bump ? 1 + bump(L[j], t) : 1; return add(add(q.p, q.s, q.a * pow(Math.cos(t)) * k), q.u, q.b * pow(Math.sin(t)) * k); };
  grid(o, S.length - 1, around, (j, i) => ({ p: point(j, i), uv: [L[j], i / around * Math.PI * (S[j].a + S[j].b)], c: colour(L[j], i / around * TAU) }), (m, j) => sub(m, S[j].p));
  if (caps) for (const j of [0, S.length - 1]) { const f = o.pos.length / 3, q = S[j], d = norm(sub(q.p, S[j ? j - 1 : 1].p)); o.pos.push(...add(q.p, d, 0.004)); o.uv.push(0, 0); o.col.push(...caps, 1); for (let i = 0; i <= around; i++) { o.pos.push(...add(point(j, i), d, 0.0008)); o.uv.push(Math.cos(i / around * TAU) * q.a, Math.sin(i / around * TAU) * q.b); o.col.push(...caps, 1); } const up = dot(cross(sub(point(j, 1), q.p), sub(point(j, 2), q.p)), d) > 0; for (let i = 0; i < around; i++) o.idx.push(f, f + 1 + i + (up ? 0 : 1), f + 1 + i + (up ? 1 : 0)); }
}
function along(P, wide, high = wide, first = [0, 1, 0]) { let s = null; const f = (w, t) => typeof w === 'function' ? w(t) : w; return P.map((p, i) => { const t = norm(sub(P[Math.min(P.length - 1, i + 1)], P[Math.max(0, i - 1)])); s = s ? norm(sub(s, t.map(x => x * dot(s, t)))) : norm(cross(t, Math.abs(dot(t, first)) > 0.95 ? [1, 0, 0] : first)); const k = i / (P.length - 1); return { p, s, u: cross(s, t), a: f(wide, k), b: f(high, k) }; }); }
const ball = (o, at, r, c, n = 6) => grid(o, n, n * 2, (j, i) => { const v = j / n * Math.PI, a = i / (n * 2) * TAU, d = [Math.sin(v) * Math.cos(a), Math.cos(v), Math.sin(v) * Math.sin(a)]; return { p: d.map((x, k) => at[k] + x * (Array.isArray(r) ? r[k] : r)), uv: [a * 0.1, v * 0.1], c: typeof c === 'function' ? c(d) : c }; }, m => sub(m, at));
// a shape turned on a wheel, from [radius, height, colour] rows, about an upright line at (cx, cz)
// turned shapes. Which side is out comes from the whole outline, closed along its axis, so a bowl that folds back into itself is right too
const lathe = (o, rows, around, [cx, cz] = [0, 0], inside = false) => { const n = rows.length - 1, P = [[0, rows[0][1]], ...rows, [0, rows[n][1]]], k = Math.sign(P.reduce((s, [r, y], i) => { const [q, h] = P[(i + 1) % P.length]; return s + r * h - q * y; }, 0)) * (inside ? -1 : 1), wide = Math.max(...rows.map(q => q[0])); return grid(o, n, around, (j, i) => { const [r, y, c] = rows[j], a = i / around * TAU; return { p: [cx + Math.sin(a) * r, y, cz + Math.cos(a) * r], uv: [a * wide, y], c }; }, (m, j) => { const [r0, y0] = rows[j], [r1, y1] = rows[Math.min(n, j + 1)], l = Math.hypot(m[0] - cx, m[2] - cz) || 1; return [(m[0] - cx) / l * (y1 - y0) * k, (r0 - r1) * k, (m[2] - cz) / l * (y1 - y0) * k]; }); };

// A frame is a place with its own right (x), up (y) and outward (z). Everything small is drawn flat and then set into one
const HERE = { o: [0, 0, 0], x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
const to = (F, p) => add(add(add(F.o, F.x, p[0]), F.y, p[1]), F.z, p[2]), turnTo = (F, d) => add(add(F.x.map(v => v * d[0]), F.y, d[1]), F.z, d[2]);
const inside = (F, x, y, z = 0, spin = 0) => { const c = Math.cos(spin), s = Math.sin(spin); return { o: to(F, [x, y, z]), x: add(F.x.map(v => v * c), F.y, s), y: add(F.y.map(v => v * c), F.x, -s), z: F.z }; };
const swung = (F, x, y, z, deg) => { const c = Math.cos(deg * RAD), s = Math.sin(deg * RAD); return { o: to(F, [x, y, z]), x: add(F.x.map(v => v * c), F.z, s), y: F.y, z: add(F.z.map(v => v * c), F.x, -s) }; };
const set = (o, F, make) => { const q = fresh(); make(q); const n = o.pos.length / 3; for (let i = 0; i < q.pos.length; i += 3) o.pos.push(...to(F, q.pos.slice(i, i + 3))); for (const k of ['uv', 'col']) for (const v of q[k]) o[k].push(v); for (const i of q.idx) o.idx.push(i + n); };
const bar = (o, P, w, h, colour, opt = {}) => sweep(o, along(P, w, h, opt.first), { around: opt.around || 10, square: opt.square ?? 0.5, colour: typeof colour === 'function' ? colour : () => colour, caps: opt.caps === undefined ? (typeof colour === 'function' ? colour(0, 1) : colour) : opt.caps, bump: opt.bump });
const merge0 = (a, b) => { const n = a.pos.length / 3; for (const k of ['pos', 'uv', 'col']) a[k].push(...b[k]); a.idx.push(...b.idx.map(i => i + n), ...b.idx.map((_, i) => b.idx[i - i % 3 + 2 - i % 3] + n)); return a; };      // b gets both its faces
export const merge = (...M) => { const o = fresh(); o.nor = []; for (const m of M) { const n = o.pos.length / 3; for (const k of ['pos', 'nor', 'uv', 'col']) for (const v of m[k]) o[k].push(v); for (const i of m.idx) o.idx.push(i + n); } return o; };
// many small things written out as one drawing
export function bake(shapes, lots) { const o = fresh(); o.nor = []; for (const k in lots) { const s = shapes[k], L = lots[k]; for (let m = 0; m < L.length; m += 16) { const n = o.pos.length / 3, X = L.slice(m, m + 3), Y = L.slice(m + 4, m + 7), Z = L.slice(m + 8, m + 11), at = L.slice(m + 12, m + 15), by = (p, w) => [0, 1, 2].map(i => X[i] * p[0] + Y[i] * p[1] + Z[i] * p[2] + w * at[i]); for (let i = 0; i < s.pos.length; i += 3) { o.pos.push(...by(s.pos.slice(i, i + 3), 1)); o.nor.push(...norm(by(s.nor.slice(i, i + 3), 0))); } for (const v of s.uv) o.uv.push(v); for (const v of s.col) o.col.push(v); for (const i of s.idx) o.idx.push(i + n); } } return o; }

// ---------- the dyes, from the sheet's own swatches ----------
const ROSE = lin('#c96872'), HONEY = [lin('#8a4f1c'), lin('#cf8434'), lin('#eca140')], STONE = ['#c6a582', '#b8947a', '#c49876', '#b58670', '#cba98c', '#ac8a78', '#bd917a', '#ad7a66', '#bc9a84'].map(lin), BRASS = lin('#c98d36'), GOLD = lin('#e9a63a'), IRON = lin('#8a6242'), CREAM = [1, 0.985, 0.95];
const grained = (l, t, s = 0) => { const k = noise(l * 1.7 + s, t * 4), fine = noise(l * 5 + s, t * 15); return lerp(lerp(HONEY[1], HONEY[2], 0.55 * k + 0.45 * fine), HONEY[0], 0.45 * ease(0.60, 0.9, noise(l * 3 + s * 3, t * 10 + 7)) + 0.30 * ease(0.2, -0.9, Math.sin(t))); };

// ---------- the round wall ----------
// a barrel: fullest at BULGE, coming in a little at the foot and more under the eave
const BULGE = 1.15;
export const wallAt = y => SIZE.wall + SIZE.belly - (y < BULGE ? SIZE.belly * ((BULGE - Math.max(y, -0.1)) / BULGE) ** 2 : SIZE.tuck * ((Math.min(y, SIZE.eave + 0.2) - BULGE) / (SIZE.eave - BULGE)) ** 2);
const round = (deg, r, y) => [Math.sin(deg * RAD) * r, y, Math.cos(deg * RAD) * r];
/** A place on the wall's face, leaning with it. */
export function onWall(deg, y, out = 0, upright = false) { const a = deg * RAD, b = upright ? 0 : Math.atan((wallAt(y - 0.05) - wallAt(y + 0.05)) / 0.1), O = [Math.sin(a), 0, Math.cos(a)], c = Math.cos(b), s = Math.sin(b); return { o: round(deg, wallAt(y) + out, y), x: [Math.cos(a), 0, -Math.sin(a)], y: [-O[0] * s, c, -O[2] * s], z: [O[0] * c, s, O[2] * c] }; }
// Every opening, by where the blueprint puts it. up is the sill for the arched and square ones and the middle for the round
export const OPENINGS = [
  { id: 'door', at: 0, kind: 'arch', w: SIZE.door[0], h: SIZE.door[1], up: 0, front: true },
  { id: 'companion', at: SIZE.roundAt, kind: 'round', w: SIZE.round, up: SIZE.roundUp, turn: 12, wide: 1.12, front: true, cell: 0 },      // ARC-005, looks into the companion nook
  { id: 'arched', at: SIZE.archAt, kind: 'arch', w: SIZE.arch[0], h: SIZE.arch[1], up: SIZE.archUp, turn: 8, front: true, cell: 1 },      // ARC-005 with the ARC-011 shutters
  { id: 'stained', at: -84, kind: 'round', w: 0.92, up: 1.58, cell: 2 },                                             // DEC-014
  { id: 'kitchen', at: -130, kind: 'square', w: 1.10, h: 0.78, up: 1.02, cell: 3 },
  { id: 'washroom', at: 137, kind: 'square', w: 0.52, h: 0.52, up: 1.72, cell: 4 },
];
const outline = (q, grow = 0, n = 40) => { const w = q.w / 2 + grow; if (q.kind === 'round') return Array.from({ length: n + 1 }, (_, i) => [Math.cos(i / n * TAU) * w * (q.wide || 1), Math.sin(i / n * TAU) * w]); const lo = -grow, P = [[w, lo]]; if (q.kind === 'square') { P.push([w, q.h + grow], [-w, q.h + grow]); } else { const rise = Math.min(q.rise || q.w / 2, q.h) + grow, s = q.h + grow - rise; for (let i = 0; i <= n - 12; i++) { const a = i / (n - 12) * Math.PI; P.push([Math.cos(a) * w, s + Math.sin(a) * rise]); } } P.push([-w, lo]); return P; };
const within = (q, x, y, grow = 0) => { const w = q.w / 2 + grow; if (q.kind === 'round') return Math.hypot(x / (q.wide || 1), y) < w; if (Math.abs(x) > w || y < -grow || y > q.h + grow) return false; if (q.kind === 'square') return true; const s = q.h - Math.min(q.rise || q.w / 2, q.h); return y < s || Math.hypot(x, (y - s) * (q.w / 2) / Math.min(q.rise || q.w / 2, q.h)) < w; };
/** Behind the door the wall opens out wider and flatter, or an arched door couldn't swing in through it. */
export const INNER = { kind: 'arch', w: 1.50, h: 2.12, rise: 0.22 };
const BACK = -0.08;      // where it widens: level with the shut door's back, so no gap shows from the garden
/** The wall from one angle to another, really open where its windows and door are, with an inside, a top and two cut ends. */
/** shaded: with the roof's shadow under the eave. Without it when the roof is lifted away. */
// side 'out': the wall as the garden sees it. 'in': only its face to the room, which has a paler felt of its own
export function wall(from, to_, shaded = true, side = null) {
  const o = fresh(), N = Math.round((to_ - from) / 1.2), M = 42, LOW = -0.10, TOP = SIZE.eave - 0.04;
  const hit = (deg, y, out) => OPENINGS.some(q => within(q.id === 'door' ? INNER : q, wrapDeg(deg - q.at) * RAD * wallAt(y), y - q.up, q.id !== 'door' ? 0.035 : out ? 0.04 : 0.075));
  const face = (n, m, r, k, out) => { const first = o.pos.length / 3; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const deg = mix(from, to_, i / n), y = mix(LOW, TOP, j / m), s = deg * RAD, c = k(deg, y), R = r(deg, y); o.pos.push(...round(deg, R, y)); o.uv.push(s * SIZE.wall, y); const deep = out && shaded ? ease(1.62, 2.36, y) : 0; o.col.push(c * mix(1, 0.44, deep), c * 0.97 * mix(1, 0.30, deep), c * 0.89 * mix(1, 0.20, deep), 1); } for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { if (hit(mix(from, to_, (i + 0.5) / n), mix(LOW, TOP, (j + 0.5) / m), out)) continue; const a = first + j * (n + 1) + i, b = a + n + 1; if (out) o.idx.push(a, a + 1, b, a + 1, b + 1, b); else o.idx.push(a, b, a + 1, a + 1, b, b + 1); } };
  const soft = (deg, y) => 0.022 * (noise(Math.sin(deg * RAD) * 3 + 5, Math.cos(deg * RAD) * 3 + y * 1.5) - 0.5) + 0.010 * (noise(deg * 0.35, y * 5) - 0.5);
  if (side === 'in') { face(N, M, (d, y) => wallAt(y) - SIZE.thick, (d, y) => mix(0.80, 1, ease(0, 0.45, y)) * mix(1, 0.93, ease(1.9, 3.0, y)), false); for (let i = 0; i < o.col.length; i += 4) { const k = o.col[i]; o.col[i + 1] = k * 0.992; o.col[i + 2] = k * 0.975; } return smooth(o); }
  face(N, M, (d, y) => wallAt(y) + soft(d, y), (d, y) => mix(0.80, 1, ease(0.25, 0.75, y)), true); if (side !== 'out') face(N, M, (d, y) => wallAt(y) - SIZE.thick, (d, y) => 0.92, false);
  grid(o, 1, N, (j, i) => ({ p: round(mix(from, to_, i / N), wallAt(TOP) - SIZE.thick * j, TOP + 0.002), uv: [i * 0.08, j * 0.25], c: [0.9, 0.88, 0.84] }), () => [0, 1, 0]);
  for (const d of [from, to_]) grid(o, 8, 1, (j, i) => { const y = mix(LOW, TOP, j / 8); return { p: round(d + (d === from ? 0.02 : -0.02), wallAt(y) - SIZE.thick * i, y), uv: [i * 0.25, y], c: [0.9, 0.88, 0.84] }; }, () => round(d === from ? d - 90 : d + 90, 1, 0));
  // the soft sides of each opening, from the outer face to the inner
  for (const q of OPENINGS) { const d = wrapDeg(q.at); if (from < -90 ? false : Math.abs(d) < SIZE.arc !== (from < 0 && to_ <= SIZE.arc)) continue; const F = onWall(q.at, q.up, 0, q.id === 'door'), P = outline(q, 0.02); if (q.id === 'door') { const I = outline(INNER, 0.01), T = outline(q, -0.006), k = [0.98, 0.95, 0.90], up = m => sub(to(F, [0, 1, 0]), m); grid(o, P.length - 1, 1, (j, i) => ({ p: to(F, i ? [...T[j], BACK] : [...P[j], 0.03]), uv: [j * 0.06, i * 0.3], c: [0.86, 0.83, 0.77] }), up); grid(o, P.length - 1, 2, (j, i) => ({ p: to(F, [mix(T[j][0], I[j][0], i / 2), mix(T[j][1], I[j][1], i / 2), BACK]), uv: [j * 0.06, i * 0.1], c: k.map(v => v * mix(0.80, 0.92, i / 2)) }), () => F.z.map(v => -v)); grid(o, I.length - 1, 1, (j, i) => ({ p: to(F, [...I[j], i ? -SIZE.thick - 0.05 : BACK]), uv: [j * 0.06, i * 0.3], c: k.map(v => v * mix(0.88, 1, i)) }), up); continue; } grid(o, P.length - 1, 1, (j, i) => ({ p: to(F, [...P[j], i ? -SIZE.thick - 0.05 : q.id === 'door' ? 0.03 : q.turn ? -0.04 : 0.03]), uv: [j * 0.06, i * 0.3], c: [0.86, 0.83, 0.77] }), m => sub(to(F, [0, q.kind === 'round' ? 0 : q.h / 2, 0]), m)); }
  return smooth(o);
}

// ---------- stones: rounded and pillowy, each one its own shape and its own dye ----------
// A cube's six sides, blown out toward a ball. fat: 0 is a block, 1 a pebble. half: half its width, height and depth
function stone(o, F, half, { fat = 0.55, seed = 1, n = 4, dye = null, back = false, rough = 0.055, wedge = 0 } = {}) {
  const r = seeded(seed * 7919 + 13), c0 = dye || STONE[Math.floor(r() * STONE.length)], k0 = 0.80 + 0.22 * r(), near = half.map(h => h / Math.max(...half));
  for (const [u, v, w, s] of [[0, 1, 2, 1], [0, 1, 2, -1], [2, 1, 0, 1], [2, 1, 0, -1], [0, 2, 1, 1], [0, 2, 1, -1]]) { if (!back && w === 2 && s < 0) continue;
    grid(o, n, n, (j, i) => { const q = [0, 0, 0]; q[u] = Math.sin((i / n * 2 - 1) * Math.PI / 4) / Math.SQRT1_2; q[v] = Math.sin((j / n * 2 - 1) * Math.PI / 4) / Math.SQRT1_2; q[w] = s; const e = q.map(x => x * x), ball = [q[0] * Math.sqrt(1 - e[1] / 2 - e[2] / 2 + e[1] * e[2] / 3), q[1] * Math.sqrt(1 - e[2] / 2 - e[0] / 2 + e[2] * e[0] / 3), q[2] * Math.sqrt(1 - e[0] / 2 - e[1] / 2 + e[0] * e[1] / 3)];
      const p = lerp(q, ball, fat), b = 1 + rough * 2 * (noise(p[0] * 1.6 + seed * 3.1, p[1] * 1.6 + p[2] * 1.3 + seed) - 0.5) + 0.055 * (noise(p[0] * 4.3 + seed, p[1] * 4.3 + p[2] * 3 + seed * 1.7) - 0.5), out = p.map((x, m) => x * half[m] * b * (m ? 1 : 1 + wedge * p[1])), g = noise(p[0] * 2.2 + seed, p[1] * 2.2 + p[2] * 2 + seed * 2), c = lerp(c0, STONE[(seed * 3) % STONE.length], 0.45 * g).map(x => x * k0 * mix(0.62, 1.10, ease(-1.0, 0.35, p[2] * 0.75 + p[1] * 0.4)) * mix(1, 0.76, ease(0.78, 1.0, Math.max(Math.abs(p[0]), Math.abs(p[1])))) * (0.88 + 0.24 * noise(p[0] * 3.7 + seed * 5, p[1] * 3.7 + seed)));
      return { p: to(F, out), uv: [p[u] * half[u] + seed * 0.37, p[v] * half[v] + seed * 0.61], c }; }, m => sub(m, F.o)); }
}
export const PORCH = { z: 3.45, top: [1.58, 1.22], low: [1.80, 1.62] };
const rim = ([w, d], a) => { const p = 2 / 2.5, c = Math.cos(a), s = Math.sin(a); return [Math.sign(c) * Math.abs(c) ** p * w, PORCH.z + Math.abs(s) ** p * d]; };
/** The two courses round the foot of the house, the two half-round steps, and a few flags to walk up. */
export function plinth() {
  const o = fresh(), r = seeded(17), G = -SIZE.step; let seed = 1; const dark = lin('#b3936c');
  grid(o, 3, 80, (j, i) => { const [R, y] = [[3.86, G - 0.1], [3.90, G + 0.3], [3.86, 0.18], [3.66, 0.24]][j]; return { p: round(mix(17.5, 342.5, i / 80), R, y), uv: [i * 0.28, y], c: dark }; }, m => [m[0], 1.5, m[2]]);
  // two courses with an uneven line between them, so a tall stone sits beside a squat one
  const seam = deg => G + 0.36 + 0.055 * Math.sin(deg * 0.21) + 0.05 * (noise(deg * 0.11, 7) - 0.5) * 2, crown = deg => G + 0.70 + 0.05 * (noise(deg * 0.17, 2) - 0.5) * 2;
  for (const [up, R] of [[0, 3.93], [1, 3.88]]) { let deg = 14 + 1.5 * r(); while (deg < 343) { const w = Math.min(0.27 + 0.27 * r() ** 1.2, Math.max(0.25, (346 - deg) * RAD * R)), step = w / R / RAD, m = deg + step / 2, y0 = up ? seam(m) : G - 0.03, y1 = up ? crown(m) : seam(m), F = onWall(m, (y0 + y1) / 2, R - wallAt((y0 + y1) / 2), true); stone(o, inside(F, 0, 0, 0.03 * (r() - 0.5), 0.10 * (r() - 0.5)), [w / 2 * 1.10, (y1 - y0) / 2 * 1.13, 0.15], { seed: seed++, fat: 0.40 + 0.20 * r(), rough: 0.08, n: 5, back: deg < 64 || deg > 290 }); deg += step; } }
  grid(o, 1, 90, (j, i) => ({ p: round(i * 4, j ? 3.88 : 3.40, 0.012), uv: [i * 0.26, j * 0.4], c: STONE[0].map(v => v * 0.9) }), () => [0, 1, 0]);      // what the wall stands on, seen when the front is away
  for (const [size, y] of [[PORCH.low, -0.30], [PORCH.top, -0.10]]) {
    const N = size === PORCH.low ? 15 : 12, L = []; let far = 0, was = null; for (let i = 0; i <= 200; i++) { const p = rim(size, mix(-0.12, Math.PI + 0.12, i / 200)); if (Math.sin(mix(-0.12, Math.PI + 0.12, i / 200)) < 0) p[1] = 2 * PORCH.z - p[1]; if (was) far += Math.hypot(p[0] - was[0], p[1] - was[1]); L.push([far, p]); was = p; } const at = d => { const i = Math.min(199, Math.max(0, L.findIndex(q => q[0] >= d) - 1)); return lerp([...L[i][1], 0], [...L[i + 1][1], 0], clamp((d - L[i][0]) / (L[i + 1][0] - L[i][0] || 1))); };
    // one thick slab, flat on top with a soft edge. The blocks it's laid in show as shallow seams and a change of colour
    let d = 0; const cuts = [0]; for (let i = 0; i < N; i++) cuts.push(d += 0.75 + 0.5 * r()); const joints = cuts.map(c => c / d * far), dyes = joints.map(() => lerp(STONE[Math.floor(r() * STONE.length)], STONE[1], 0.35).map(v => v * (0.92 + 0.16 * r()))), stops = []; joints.slice(0, -1).forEach((j, i) => { const l = joints[i + 1] - j; for (const q of [0, 0.022 / l, 0.07 / l, 0.35, 0.65, 1 - 0.07 / l, 1 - 0.022 / l]) stops.push([j + q * l, i, Math.min(q, 1 - q) * l]); });
    const EDGE = [[0.004, -0.11], [0.014, -0.05], [0.014, 0.03], [0.002, 0.070], [-0.026, 0.094], [-0.065, 0.102], [-0.20, 0.103], [-0.42, 0.103]];
    grid(o, EDGE.length, stops.length - 1, (j, i) => { const [s, n, near] = stops[i], p = at(s), q0 = at(Math.max(0, s - 0.03)), q1 = at(Math.min(far, s + 0.03)), t = norm([q1[0] - q0[0], 0, q1[1] - q0[1]]), out = [t[2], 0, -t[0]], sign = out[0] * p[0] + out[2] * (p[1] - PORCH.z) < 0 ? -1 : 1, last = j === EDGE.length, [e, h] = EDGE[Math.min(j, EDGE.length - 1)], gap = (1 - ease(0, 0.05, near)) * (1 - ease(3, 7, j)), wob = 0.012 * (noise(s * 3, n + j * 0.3) - 0.5);
      const x = last ? p[0] * 0.05 : p[0] + out[0] * sign * (e - 0.022 * gap + wob), z = last ? PORCH.z + 0.1 : p[1] + out[2] * sign * (e - 0.022 * gap + wob), warm = lerp(dyes[n], STONE[0], ease(3, 6, j) * 0.75), k = mix(0.78, 1.04, ease(0, 4, j)) * (1 - 0.36 * gap) * (0.93 + 0.14 * noise(x * 4, z * 4 + j)); return { p: [x, y + h - 0.006 * gap, z], uv: j < 4 ? [s, h] : [x, z], c: warm.map(v => v * k) }; }, (m, j) => j < 3 ? [m[0], 0, m[2] - PORCH.z] : j < 5 ? [m[0], 1.5, m[2] - PORCH.z] : [0, 1, 0]);
  }
  for (const [x, z, w, d, t] of FLAGS) stone(o, { o: [x, G + 0.005, z], x: [Math.cos(t), 0, Math.sin(t)], z: [0, 1, 0], y: [Math.sin(t), 0, -Math.cos(t)] }, [w, d, 0.045], { seed: seed++, fat: 0.62, n: 5 });
  return smooth(o);
}
export const FLAGS = [[-0.10, 5.62, 0.44, 0.27, 0.1], [0.42, 6.22, 0.36, 0.25, -0.2], [-0.34, 6.34, 0.33, 0.25, 0.3], [0.12, 6.92, 0.42, 0.26, 0.05], [0.72, 7.42, 0.33, 0.24, -0.3], [-0.12, 7.62, 0.36, 0.26, 0.2]];
/** The blocks round the door: four up each side and nine over the top. */
export function surround() {
  const o = fresh(), [w, h] = SIZE.door, R = w / 2 + 0.24, up = h - w / 2, F = onWall(0, 0, 0.02, true); let seed = 301; const r = seeded(5);
  for (const s of [-1, 1]) { let y = -0.02; for (let i = 0; i < 4; i++) { const t = (up + 0.02) / 4 * (s > 0 ? [1.12, 0.84, 1.16, 0.88] : [0.90, 1.18, 0.94, 0.98])[i]; stone(o, inside(F, s * R, y + t / 2, 0.02, 0.03 * (r() - 0.5)), [0.178 + 0.018 * r(), t / 2 * 1.05, 0.20], { seed: seed++, fat: 0.22 + 0.08 * r(), n: 5, rough: 0.05 }); y += t; } }
  const cut = [1.05, 0.88, 1.12, 0.94, 1.08, 0.86, 1.10, 0.92, 1.05]; let d = 0; for (let i = 0; i < 9; i++) { const a = (d + cut[i] / 2) / 9 * Math.PI, deep = 0.24 + 0.08 * Math.sin(a); d += cut[i]; stone(o, inside(F, Math.cos(a) * R, up + Math.sin(a) * R, 0.22 - deep, a - Math.PI / 2), [R * Math.PI / 18 * cut[i] * 1.07, 0.178 + 0.016 * r(), deep], { seed: seed++, fat: 0.22 + 0.08 * r(), n: 5, rough: 0.045, wedge: 0.20 }); }
  for (let i = 0; i < o.pos.length; i += 3) { const x = o.pos[i], back = Math.sqrt(Math.max(0, (wallAt(o.pos[i + 1]) - 0.15) ** 2 - x * x)); const deep = within(INNER, x, o.pos[i + 1], 0.12) ? Math.max(back, SIZE.wall - 0.012) : back; if (o.pos[i + 2] < deep) o.pos[i + 2] = deep; }      // they stop inside the wall, short of the room
  return smooth(o);
}

// ---------- the roof ----------
// its line from the rolled lip of the eave up to the finial: how far out, how high. Low and wide, flaring at the foot like a bell
const LINE = curve([[4.35, 2.39], [4.42, 2.49], [4.29, 2.65], [3.94, 2.86], [3.30, 3.17], [2.56, 3.58], [1.84, 4.08], [1.13, 4.68], [0.53, 5.21], [0.14, 5.55]], 120), RUN = LINE.reduce((L, p, i) => (L.push(i ? L[i - 1] + Math.hypot(p[0] - LINE[i - 1][0], p[1] - LINE[i - 1][1]) : 0), L), []), LONG = RUN[120];
/** A spot on the roof's line, s metres up from the lip: [out, up] and the way it faces. */
function line(s) { let i = 0; const q = clamp(s, 0, LONG); while (i < 119 && RUN[i + 1] < q) i++; const t = (q - RUN[i]) / (RUN[i + 1] - RUN[i] || 1), a = LINE[i], b = LINE[i + 1], d = norm([b[0] - a[0], b[1] - a[1], 0]); return { r: mix(a[0], b[0], t) + (s > LONG ? d[0] * (s - LONG) : 0), y: mix(a[1], b[1], t), n: [d[1], -d[0]] }; }
export const roofAt = r => { let i = 14; while (i < 119 && LINE[i + 1][0] > r) i++; const a = LINE[i], b = LINE[i + 1]; return mix(a[1], b[1], clamp((a[0] - r) / (a[0] - b[0] || 1))); };
const onRoof = (deg, s, h = 0) => { const q = line(s); return round(deg, q.r + q.n[0] * h, q.y + q.n[1] * h); };
/** The same spot, with the way out of the felt there. */
export const roofSpot = (deg, s, h = 0) => { const q = line(s); return { p: onRoof(deg, s, h), n: norm(round(deg, q.n[0], q.n[1])) }; };
// One shingle: a fat tongue of felt with rounded corners, tucked under the course above and lying on the one below. place(a, s, h) puts
// a point of it on whatever it covers: a along the course, s up the slope, h off it
function shingle(o, place, mid, half, tip, long, { thick = 0.085, tall = 0, curl = 0.36, dye, seed, sew }) {
  const U = [-1, -0.97, -0.88, -0.70, -0.42, 0, 0.42, 0.70, 0.88, 0.97, 1], end = u => 1 - curl * (1 - Math.sqrt(Math.max(0, 1 - Math.abs(u) ** 4.2))), rr = thick / 2, turn = [0, 40, 85, 130, 180];
  const rows = [0, 0.22, 0.45, 0.72, 0.90].map(v => [v, 0]).concat(turn.map(t => [1, t]), [[0.62, 180]]), lift = v => mix(0.005, 0.045 + tall, v);
  const at = (j, i) => { const u = U[i], [v, t] = rows[j], E = long * end(u), side = Math.sqrt(Math.max(0, 1 - Math.abs(u) ** 9)), T = thick * mix(0.10, 1, side) * (0.94 + 0.12 * noise(u * 1.3 + seed, v * 2)), low = lift(v), s = tip + long - v * (E - rr) - rr * Math.sin(t * RAD), h = low + (t ? T - T / 2 * (1 - Math.cos(t * RAD)) : T); return { s, h, u, v, t }; };
  grid(o, rows.length - 1, U.length - 1, (j, i) => { const q = at(j, i), k = mix(0.70, 1, ease(0.20, 0.52, q.v)) * (q.t > 90 ? 0.80 : 1) * mix(0.84, 1, ease(1.0, 0.86, Math.abs(q.u))), pale = q.t > 0 && q.t < 90 ? 0.22 : 0, w = 0.90 + 0.20 * noise(q.u * 2.5 + seed * 1.7, q.v * 3 + seed); return { p: place(mid + half * q.u, q.s, q.h), uv: [seed * 0.37 + q.u * 0.45, q.s], c: lerp(dye, [1, 0.72, 0.68], pale).map(x => x * k * w) }; }, (m, j, i) => { const q = at(j, i), a = mid + half * q.u; return q.t >= 85 ? sub(place(a, q.s, q.h - 0.02), place(a, q.s, q.h)) : sub(place(a, q.s, q.h + 0.02), place(a, q.s, q.h)); });
  // the running stitch, a finger's width in from the edge
  if (sew) for (let i = 0; i < 6; i++) { const u = (i + 0.5) / 6 * 1.72 - 0.86, p = d => { const x = u + d, E = long * end(x) - 0.052; return place(mid + half * x, tip + long - E, lift(1) + thick * 0.99 + 0.004); }, a = p(-0.040), b = p(0.040), m = lerp(a, b, 0.5), n = norm(sub(place(mid + half * u, tip + 0.1, 0.2), place(mid + half * u, tip + 0.1, 0))), d = sub(b, a), l = Math.hypot(...d), z = d.map(x => x / l), x = cross(n, z); sew.push(...x, 0, ...n, 0, ...z.map(v => v * l), 0, ...m, 1); }
}
/** One stitch of pale thread, lying along z and a metre long until it's placed. */
export function stitch(far = false) { const o = fresh(), pale = lin('#e09a86'); grid(o, far ? 2 : 3, far ? 3 : 4, (j, i) => { const a = i / (far ? 3 : 4) * TAU, w = (far ? [0.35, 1.1, 0.35] : [0.35, 1, 1, 0.35])[j]; return { p: [Math.cos(a) * 0.0062 * w, Math.sin(a) * 0.0050 * w, (far ? [-0.5, 0, 0.5] : [-0.5, -0.32, 0.32, 0.5])[j]], uv: [i * 0.01, j * 0.03], c: pale }; }, m => [m[0], m[1], 0]); return smooth(o); }
const ROSES = ['#bd4a55', '#b43f4c', '#c95a56', '#c2515a', '#b03e4b', '#c75d5a', '#bf4d54', '#b84a5c'].map(lin);
const CHIMNEY = { x: 2.06, z: -1.16, w: 0.62, top: 5.90 }, DORMERS = [-151, 152], HOOD = { r: 3.46, sill: 3.18, w: 0.84, h: 0.53 };
export const smokeFrom = [CHIMNEY.x, CHIMNEY.top + 0.44, CHIMNEY.z];
const square = (a, w, k = 5) => { const c = Math.cos(a), s = Math.sin(a), q = 1 / (Math.abs(c) ** k + Math.abs(s) ** k) ** (1 / k); return [c * q * w, s * q * w]; };
/** Everything rose: ten courses of shingles, the finial, the chimney's cap and the dormers' little hoods. sew is every stitch in it. */
export function rose() {
  const o = fresh(), r = seeded(29), sew = []; let seed = 1, tip = 0.02;
  const dyed = () => ROSES[Math.floor(r() * ROSES.length)].map(x => x * (0.92 + 0.15 * r()));
  const shows = [0.46, 0.53, 0.54, 0.53, 0.52, 0.50, 0.48, 0.46, 0.44, 0.42, 0.40]; shows.forEach((show, k) => { const R = line(tip + 0.1).r, wide = mix(0.74, 0.46, (k / 10) ** 1.2), N = Math.max(6, Math.round(TAU * R / wide)), off = (k % 2) / 2 + 0.06 * (r() - 0.5); for (let i = 0; i < N; i++) { const mid = (i + off) / N * 360; shingle(o, onRoof, mid + (k ? 8 : 3) * (r() - 0.5) / R, 180 / N * 1.045, tip + (k ? 0.035 : 0.012) * (r() - 0.5), show + 0.30, { thick: k ? mix(0.125, 0.095, k / 10) : 0.105, tall: k ? 0.022 : 0.005, curl: k ? 0.30 : 0.25, dye: k ? dyed() : lerp(dyed(), lin('#d08078'), 0.22).map(x => x * 0.90), seed: seed++, sew }); } tip += show; });
  const under = ROSE.map(x => x * 0.85); grid(o, 14, 72, (j, i) => ({ p: onRoof(i * 5, mix(0.10, LONG, j / 14), -0.006), uv: [i * 0.3, j * 0.3], c: under }), m => [m[0], 3, m[2]]);
  // the finial: a rolled collar and an onion with a turned-up tip
  const F = (w, y) => [w, SIZE.apex + y, ROSES[0].map(x => x * mix(0.7, 0.95, ease(-0.05, 0.25, y)))]; lathe(o, [[0.05, 0.735], [0.022, 0.70], [0.045, 0.62], [0.115, 0.53], [0.195, 0.42], [0.215, 0.32], [0.175, 0.225], [0.135, 0.185], [0.20, 0.175], [0.285, 0.13], [0.305, 0.07], [0.27, 0.0], [0.20, -0.04]].map(([w, y], i) => F(i ? w : 0.001, y)), 28);
  // the cap: eight soft blocks, and a ninth sunk in the middle for the flue
  { const { x, z, w, top } = CHIMNEY, s = w * 0.76; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const mid = !i && !j; stone(o, { o: [x + i * s, top + (mid ? 0.10 : 0.17) + 0.012 * (r() - 0.5), z + j * s], x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }, [s / 2 * 1.12, mid ? 0.13 : 0.195, s / 2 * 1.12], { seed: seed++, fat: 0.34, n: 5, back: true, rough: 0.04, dye: mid ? ROSE.map(v => v * 0.35) : dyed().map(v => v * 0.98) }); } }
  for (const deg of DORMERS) { const Q = hood(deg); [[-0.02, 0.36], [0.30, 0.36], [0.62, 0.36], [0.94, 0.34]].forEach(([t, show], k) => { const N = 7 - k % 2; for (let i = 0; i < N; i++) shingle(o, Q, ((i + 0.5) / N * 2 - 1) * 86, 86 / N * 1.04, t, show + 0.14, { thick: 0.065, dye: dyed(), seed: seed++, sew }); }); }
  return { felt: smooth(o), sew };
}
// a dormer's hood, as a place for shingles: a goes over the arch from side to side, s runs back into the roof, h is off it
const dormer = deg => ({ o: round(deg, HOOD.r, HOOD.sill), x: [Math.cos(deg * RAD), 0, -Math.sin(deg * RAD)], y: [0, 1, 0], z: [Math.sin(deg * RAD), 0, Math.cos(deg * RAD)] });
const hood = deg => { const F = dormer(deg); return (a, s, h) => { const t = a * RAD, flare = 0.07 * ease(0.45, -0.05, s), rx = HOOD.w / 2 + 0.17 + flare + h, ry = HOOD.h + 0.13 + flare * 0.4 + h; return to(F, [Math.sin(t) * rx * 1, Math.cos(t) * ry - 0.02, 0.30 - s]); }; };
// indoors the rafters are shallower than their tails outside, and the ring beam sits high, so there's more room to stand on the loft
const TIMBER = [0.100, 0.055], slim = s => ease(0.95, 1.35, s); export const RING = [1.05, 4.50];
/** The lowest timber over a spot on the floor plan: a rafter's underside, or the ring beam's. */
export function overhead(x, z) { const r = Math.hypot(x, z); let a = 0.4, b = LONG; for (let i = 0; i < 30; i++) { const s = (a + b) / 2, q = line(s), h = -mix(0.24, TIMBER[0] + TIMBER[1], slim(s)); if (q.r + q.n[0] * h > r) a = s; else b = s; } const q = line(a), y = q.y - q.n[1] * mix(0.24, TIMBER[0] + TIMBER[1], slim(a)); return Math.abs(r - RING[0]) < 0.08 ? Math.min(y, RING[1] - 0.077) : y; }
/** What holds it up: boards, twenty-four rafters, two ring beams, and the dormers' frames. */
// where a dormer's light comes through the ceiling, measured up the slope
const downTo = y => { let a = 0.2, b = LONG; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (onRoof(0, m, -0.05)[1] < y) a = m; else b = m; } return (a + b) / 2; }, SKY = { top: downTo(HOOD.sill + HOOD.h), low: downTo(HOOD.sill + 0.02) };
// a dormer's bay: an arched hollow running from its window in to the ceiling. BAY is a hair wider than the window
const BAY = { w: HOOD.w / 2 + 0.04, h: HOOD.h + 0.03, back: -0.055 }, arch = n => Array.from({ length: n + 1 }, (_, i) => { const a = i / n * Math.PI; return [Math.cos(a) * BAY.w, Math.sin(a) * BAY.h]; });
/** Where a spot on the bay's arch comes through the ceiling: degrees round from the dormer's middle, metres up the slope, metres in from the window. */
const through = ([x, y], off = -0.05) => { const s = downTo(HOOD.sill + y), q = line(s), r = q.r + q.n[0] * off; return { a: Math.asin(x / r) / RAD, s, z: Math.sqrt(r * r - x * x) - HOOD.r }; };
/** The two dormers from indoors: a little arched bay with a sill to lean on, honey boards all round it and the window at its end. frame: false for the glass. */
export function skylights(frame) {
  const o = fresh(); if (!frame) o.nor = []; DORMERS.forEach((deg, n) => { const F = dormer(deg), P = arch(32), { w, h, back } = BAY;
    if (!frame) { const f = o.pos.length / 3; for (const p of [[0, 0.2], ...P, P[0]]) { o.pos.push(...to(F, [p[0], p[1], back])); o.nor.push(...F.z.map(v => -v)); o.uv.push((0.02 + 0.96 * (p[0] / 2 / w + 0.5)) / 2, (0.02 + 0.96 * (1 - p[1] / h)) / 2); o.col.push(1, 1, 1, 1); } for (let i = 1; i <= P.length; i++) o.idx.push(f, f + i + 1, f + i); return; }
    const deep = (i, j) => { const z = through(P[i]).z; return mix(back, z, j / 6); }, dim = j => mix(1.0, 0.86, j / 6);
    grid(o, 32, 6, (i, j) => { const z = deep(i, j), b = Math.floor(i / 4); return { p: to(F, [...P[i], z]), uv: [z, i * 0.045], c: lin('#f6c98a').map(v => v * (0.84 + 0.18 * hash(b, 40 + n)) * dim(j) * (i % 4 ? 1 : 0.80)) }; }, m => sub(add(F.o, [0, 0.2, 0]), m));
    grid(o, 6, 8, (j, i) => { const x = (i / 4 - 1) * w, z = mix(back, through([x, 0]).z - 0.05, j / 6); return { p: to(F, [x, 0.004, z]), uv: [x, z], c: lerp(HONEY[2], grained(x, z * 6, 730 + n), 0.45).map(v => v * 1.1) }; }, () => [0, 1, 0]);      // the sill
    casing(o, { ...F, z: F.z.map(v => -v), x: F.x.map(v => -v) }, { kind: 'arch', w: 2 * w - 0.10, h: h - 0.05 }, 0.030, 0.026, 735 + n, 0.075); bars(o, F, { kind: 'arch', w: 2 * w - 0.06, h: h - 0.03 }, 740 + n, 1, back - 0.025, 0.018);
    // honey trim where the bay meets the ceiling
    const lay = p => { const t = through(p, -0.075); return onRoof(deg + t.a, t.s, -0.075); }, Q = [...arch(32), [-w * 0.5, 0], [0, 0], [w * 0.5, 0], [w, 0]].map(lay); sweep(o, Q.map((p, i) => { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(Q.length - 1, i + 1)], t = norm(sub(b, a)), u = norm(cross(cross(t, [p[0], 2.6, p[2]]), t)); return { p, s: norm(cross(t, u)), u, a: 0.050, b: 0.045 }; }), { around: 8, square: 0.45, colour: (l, t) => grained(l, t, 730 + n), caps: HONEY[2] });
  }); return frame ? smooth(o) : o;
}
const inBay = p => DORMERS.some(deg => { const F = dormer(deg), d = sub(p, F.o), x = dot(d, F.x) / (BAY.w + 0.02), z = dot(d, F.z); return z < -0.03 && z > -1.35 && d[1] > -0.02 && Math.abs(x) < 1 && d[1] < (BAY.h + 0.02) * Math.sqrt(1 - x * x); });
/** Takes out whatever the roof has inside a dormer's bay, where nobody outdoors can see it. */
export function hollow(m) { const out = m.pos.reduce((L, _, i) => (i % 3 || L.push(inBay(m.pos.slice(i, i + 3))), L), []), o = { ...m, idx: [] }; for (let t = 0; t < m.idx.length; t += 3) { const I = m.idx.slice(t, t + 3); if (!I.some(i => out[i])) o.idx.push(...I); } return o; }
/** The same for the stitches, and for any that hang below the ceiling. */
export const unpicked = sew => { const out = []; for (let i = 0; i < sew.length; i += 16) { const p = sew.slice(i + 12, i + 15), r = Math.hypot(p[0], p[2]); if (!inBay(p) && !(r < 3.42 && p[1] < roofAt(r) - 0.03)) out.push(...sew.slice(i, i + 16)); } return out; };
const RINGED = (() => { let q = LONG; while (line(q).r < RING[0]) q -= 0.02; return q; })();
export function rafters() {
  const o = fresh(), pale = HONEY[2]; const board = (deg, s, off = -0.05) => { const i = deg / 5, j = (s - 0.16) / (LONG - 0.26) * 12, k = 0.62 + 0.14 * hash(Math.round(i), 3) + 0.10 * noise(i * 0.8, j); return { p: onRoof(deg, s, off), uv: [s, i * 0.12], c: lerp(HONEY[1].map(x => x * k * mix(0.55, 1, ease(0.3, 1.2, s))), lin('#f6c98a').map(x => x * (0.88 + 0.16 * hash(Math.round(i), 3))), ease(3.75, 3.3, line(s).r) * 0.85) }; }, down = m => [-m[0], -3, -m[2]];
  // the ceiling boards, with an arched hole left for each dormer's bay
  const rows = [...Array(13)].map((_, j) => mix(0.16, LONG - 0.1, j / 12)), j0 = rows.findLastIndex(v => v < SKY.low - 0.05), j1 = rows.findIndex(v => v > SKY.top + 0.08); grid(o, j0, 72, (j, i) => board(i * 5, rows[j]), down); grid(o, 12 - j1, 72, (j, i) => board(i * 5, rows[j + j1]), down);
  const holes = DORMERS.map(d => (d + 360) % 360).sort((a, b) => a - b).map(d => [5 * Math.floor((d - 10) / 5), d, 5 * Math.ceil((d + 10) / 5)]), solid = [[holes[1][2] - 360, holes[0][0]], [holes[0][2], holes[1][0]]]; for (const [a, b] of solid) grid(o, j1 - j0, (b - a) / 5, (j, i) => board((a + i * 5 + 360) % 360, rows[j + j0]), down);
  for (const [a, d, b] of holes) { const E = [...arch(32), ...[-0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75].map(k => [k * BAY.w, 0]), [BAY.w, 0]].map(p => { const t = through(p); return [d + t.a, t.s]; }), m = [d, (SKY.low + SKY.top) / 2], edge = E.map(e => { const u = e[0] - m[0], v = e[1] - m[1], k = Math.min(u > 0 ? (b - m[0]) / u : u < 0 ? (a - m[0]) / u : 1e9, v > 0 ? (rows[j1] - m[1]) / v : v < 0 ? (rows[j0] - m[1]) / v : 1e9); return [m[0] + u * k, m[1] + v * k]; });
    // the four corners of the square the hole is cut from: the nearest spot on the rim goes to each
    for (const c of [[a, rows[j0]], [a, rows[j1]], [b, rows[j0]], [b, rows[j1]]]) { let n = 0; edge.forEach((e, i) => { const far = q => ((q[0] - c[0]) * 0.055) ** 2 + (q[1] - c[1]) ** 2; if (far(e) < far(edge[n])) n = i; }); edge[n] = c; if (n === 0) edge[edge.length - 1] = c; if (n === edge.length - 1) edge[0] = c; }
    grid(o, 3, E.length - 1, (j, i) => { const t = [0, 0.4, 0.8, 1.10][j]; return board(mix(E[i][0], edge[i][0], t), mix(E[i][1], edge[i][1], t), j > 2 ? -0.036 : -0.05); }, down); }      // its rim tucks behind the boards round it
  for (let i = 0; i < 24; i++) { const deg = i * 15 + 7.5, top = i % 2 ? RINGED : LONG - 0.42; const by = DORMERS.some(d => Math.abs(((deg - d) % 360 + 540) % 360 - 180) < 11), parts = by ? [[0.34, SKY.low - 0.10], ...(top > SKY.top + 0.4 ? [[SKY.top + 0.10, top]] : [])] : [[0.34, top]]; for (const [s0, s1] of parts) sweep(o, Array.from({ length: 13 }, (_, k) => { const s = mix(s0, s1, k / 12), q = line(s), t = slim(s); return { p: onRoof(deg, s, -mix(0.145, TIMBER[0], t)), s: round(deg + 90, 1, 0), u: round(deg, q.n[0], q.n[1]), a: 0.065, b: mix(0.095, TIMBER[1], t) }; }), { around: 8, square: 0.45, colour: (l, t) => grained(l, t, i), caps: pale }); }
  for (const [r, y, w, n] of [[wallAt(SIZE.eave) - 0.125, SIZE.eave - 0.02, 0.085, 72], [RING[0], RING[1], 0.070, 48]]) sweep(o, Array.from({ length: n + 1 }, (_, i) => ({ p: round(i / n * 360, r, y), s: round(i / n * 360, 1, 0), u: [0, 1, 0], a: w, b: w * 1.1 })), { around: 8, square: 0.45, colour: (l, t) => grained(l, t, 50 + r) });
  for (const deg of DORMERS) { const F = dormer(deg), q = { kind: 'arch', w: HOOD.w, h: HOOD.h }; casing(o, F, q, 0.055, 0.07, 80 + deg); bars(o, F, q, 81); sill(o, F, HOOD.w + 0.20, 82); }
  return smooth(o);
}
/** The dormers' cream fronts and cheeks. */
export function cheeks() { const o = fresh(); for (const deg of DORMERS) { const F = dormer(deg), w = HOOD.w / 2 + 0.15, h = HOOD.h + 0.11; grid(o, 5, 24, (j, i) => { const a = i / 24 * Math.PI, k = mix(0.70, 1, j / 5); return { p: to(F, [Math.cos(a) * w * k, Math.sin(a) * h * k - 0.01, -0.02]), uv: [Math.cos(a) * k, Math.sin(a) * k], c: [0.92, 0.9, 0.86] }; }, () => F.z); grid(o, 8, 24, (j, i) => { const a = i / 24 * Math.PI; return { p: to(F, [Math.cos(a) * w, Math.sin(a) * h - 0.01, mix(-0.02, -1.0, j / 8)]), uv: [i * 0.06, j / 8], c: [0.8, 0.78, 0.74] }; }, m => sub(m, F.o)); grid(o, 1, 1, (j, i) => ({ p: to(F, [(i * 2 - 1) * w, j ? -0.36 : 0.0, -0.02]), uv: [i, j * 0.3], c: [0.85, 0.83, 0.79] }), () => F.z); } return smooth(o); }
/** The stack: plump stones round a square flue, a little narrower at the top. */
export function chimney() {
  const o = fresh(), r = seeded(71), { x, z, w, top } = CHIMNEY, low = 3.05; let seed = 501; const wide = y => w * mix(1.0, 0.88, clamp((y - low) / (top - low))), dark = lin('#9a7c5a');
  grid(o, 14, 32, (j, i) => { const y = mix(low, top, j / 14), [a, b] = square(i / 32 * TAU, wide(y) - 0.055); return { p: [x + a, y, z + b], uv: [i * 0.06, y], c: dark }; }, m => [m[0] - x, 0, m[2] - z]);
  let y = low, row = 0; while (y < top - 0.1) { const high = Math.min(0.25 + 0.05 * r(), top - y + 0.02), R = wide(y); let a = row * 0.55; const stop = a + TAU - 0.12; while (a < stop) { const w0 = 0.27 + 0.12 * r(), [px, pz] = square(a, R), step = Math.min(w0 / Math.hypot(px, pz) * 0.98, stop - a + 0.12), m = a + step / 2, [cx, cz] = square(m, R - 0.045), e = 0.05, [ax, az] = square(m - e, R), [bx, bz] = square(m + e, R), t = norm([ax - bx, 0, az - bz]), n = [-t[2], 0, t[0]], out = dot(n, [cx, 0, cz]) > 0 ? n : n.map(v => -v), xx = cross([0, 1, 0], out); stone(o, inside({ o: [x + cx, y + high / 2 + 0.03 * (r() - 0.5), z + cz], x: xx, y: [0, 1, 0], z: out }, 0, 0, 0, 0.16 * (r() - 0.5)), [Math.hypot(px, pz) * step / 2 * 1.10, high / 2 * (1.05 + 0.12 * r()), 0.115], { seed: seed++, fat: 0.68, rough: 0.09 }); a += step; } y += high; row++; }
  return smooth(o);
}
/** Brass where the stack meets the shingles. */
export function flashing() { const o = fresh(), { x, z, w } = CHIMNEY; sweep(o, Array.from({ length: 49 }, (_, i) => { const a = i / 48 * TAU, [p, q] = square(a, w + 0.045), X = x + p, Z = z + q, d = norm([p, 0, q]); return { p: [X, roofAt(Math.hypot(X, Z)) + 0.145, Z], s: d, u: [0, 1, 0], a: 0.055, b: 0.035 }; }), { around: 8, square: 0.8, colour: (l, t) => BRASS.map(v => v * (0.8 + 0.35 * Math.max(0, Math.sin(t)))) }); return smooth(o); }

// ---------- woodwork. These are drawn flat, facing z, and set into a place on the wall ----------
function casing(o, F, q, w, deep, seed, z = 0.03) { const P = outline(q, w * 0.85, 56), closed = q.kind === 'round'; const S = P.map(([x, y], i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], first = closed && (i === 0 || i === P.length - 1), t = first ? [0, 1, 0] : norm([b[0] - a[0], b[1] - a[1], 0]), s = [t[1], -t[0], 0], corner = q.kind === 'square' && i > 0 && i < P.length - 1 ? 1.41 : 1; return { p: to(F, [x, y, z]), s: turnTo(F, s), u: F.z, a: w * corner, b: deep }; }); sweep(o, S, { around: 14, square: 0.55, colour: (l, t) => grained(l, t, seed), caps: closed ? null : HONEY[1] }); }
const lining = (o, id) => { const F = flat(id), q = Q(id), z = -SIZE.thick - 0.02; casing(o, F, q, 0.105, 0.150, 90, z); if (q.kind !== 'round') bar(o, [-1, 0, 1].map(x => to(F, [x * (q.w / 2 + 0.10), Math.min(...outline(q, 0, 56).map(p => p[1])) - 0.04, z])), 0.105, 0.155, (l, t) => grained(l, t, 91), { first: F.z }); };      // the plain trim indoors
function bars(o, F, q, seed, across = 1, z = -0.055, k = 0.026) { const mid = q.kind === 'round' ? 0 : q.h * (q.kind === 'arch' ? 0.52 : 0.5), up = q.kind === 'round' ? q.w / 2 : q.h, low = q.kind === 'round' ? -up : 0, c = (l, t) => grained(l, t, seed); for (let i = 0; i < across; i++) { const x = ((i + 1) / (across + 1) - 0.5) * q.w; bar(o, [low, 0, up].map(y => to(F, [x, y, z])), k, k * 1.15, c, { caps: null, first: F.z }); } bar(o, [-1, 0, 1].map(x => to(F, [x * q.w / 2 * (q.wide || 1), mid, z])), k, k * 1.15, c, { caps: null, first: F.z }); }
function sill(o, F, w, seed, y = -0.045, out = 0.10) { bar(o, [-1, -0.4, 0.4, 1].map(x => to(F, [x * w / 2, y, out])), 0.105, 0.036, (l, t) => grained(l, t, seed), { first: F.y }); for (const s of [-1, 1]) bar(o, [[0.02, -0.02], [0.10, -0.045], [0.05, -0.14], [0.0, -0.18]].map(([z, d]) => to(F, [s * w * 0.32, y + d, z])), 0.030, 0.036, (l, t) => grained(l, t, seed + s), { first: F.x }); }
// a leaf made of planks with a rounded top: the door, and the shutters. x runs from 0 at its left edge
function planks(o, F, { w, h, rise, B, thick, dye, seed = 0, along: lie = [0, 1] }) {
  const mid = w / 2, top = x => h - rise + rise * Math.sqrt(Math.max(0, 1 - ((x - mid) / (mid + 0.004)) ** 2)), at = (x, y, z) => to(F, [x, y, z]);
  for (const side of [1, -1]) for (let b = 0; b < B; b++) { const x0 = b / B * w, x1 = (b + 1) / B * w, tone = 0.90 + 0.18 * hash(b + seed, 4); grid(o, 22, 6, (j, i) => { const v = [0, 0.05, 0.13, 0.5, 0.87, 0.95, 1][i], x = mix(x0, x1, v), y = j / 22 * top(x), g = 1 - ease(0.0, 0.10, Math.min(v, 1 - v)), k = tone * (0.90 + 0.20 * noise(x * 60 + b * 9, y * 3 + seed)) * mix(1, 0.42, g); return { p: at(x, y, side * (thick / 2 - 0.012 * g)), uv: [y, x + seed * 0.2], c: dye.map(c => c * k) }; }, () => F.z.map(v => v * side)); }
  const E = [[0, 0]]; for (let b = 0; b < B; b++) for (const v of [0, 0.05, 0.13, 0.5, 0.87, 0.95, 1]) if (v || !b) { const x = (b + v) / B * w; E.push([x, top(x), thick - 0.024 * (1 - ease(0.0, 0.10, Math.min(v, 1 - v)))]); } E.push([w, 0], [0, 0]); grid(o, E.length - 1, 1, (j, i) => { const [x, y, deep = thick - 0.024] = E[j]; return { p: at(clamp(x, 0.001, w - 0.001), Math.max(0, y - 0.001), (i - 0.5) * deep), uv: [x + y, i * thick], c: dye.map(c => c * 0.80) }; }, m => sub(m, at(mid, h / 2, 0)));
}
function star(o, F, R, dye, thick = 0.035) { const P = curve(Array.from({ length: 13 }, (_, i) => { const a = (i - 1) / 10 * TAU + Math.PI / 2, r = (i - 1) % 2 ? R * 0.52 : R; return [Math.cos(a) * r, Math.sin(a) * r, 0]; }), 60).slice(5, 56), rows = [[0, 1], [0.55, 1], [0.86, 0.82], [0.99, 0.42], [1, 0]]; grid(o, 4, 50, (j, i) => { const q = P[i]; return { p: to(F, [q[0] * rows[j][0], q[1] * rows[j][0], thick * rows[j][1]]), uv: [q[0] * rows[j][0], q[1] * rows[j][0]], c: dye.map(v => v * mix(1.06, 0.72, j / 4)) }; }, (m, j) => j < 2 ? F.z : add(sub(m, F.o), F.z, 0.02)); }
const Q = id => OPENINGS.find(q => q.id === id), flat = id => { const q = Q(id); return onWall(q.at, q.up, 0, id === 'door'); };
/** Where a window sits. Those with a turn face a little more toward the path than their bit of wall does. */
const at = id => { const F = flat(id), t = -Math.sign(Q(id).at) * (Q(id).turn || 0) * RAD, c = Math.cos(t), s = Math.sin(t), spin = v => [v[0] * c + v[2] * s, v[1], v[2] * c - v[0] * s]; return t ? { o: F.o, x: spin(F.x), y: spin(F.y), z: spin(F.z) } : F; };
// the wooden sleeve behind a turned window, from its frame back into the wall
const sleeve = (o, id, grow, from) => { const F = at(id), W = flat(id), P = outline(Q(id), grow, 48); grid(o, 48, 1, (j, i) => { const p = P[Math.min(j, P.length - 1)], a = to(F, [p[0], p[1], from]); return { p: i ? add(a, W.z, -0.42) : a, uv: [i * 0.4, j * 0.05], c: HONEY[1].map(v => v * mix(0.95, 0.55, i) * (0.9 + 0.2 * hash(j, 6))) }; }, m => sub(m, F.o)); };
export const BOX = { x: 0.15, y: -0.91, z: 0.19, w: 1.08 };      // the window box, from the middle of the round window
/** Honey wood on the front: door trim and threshold, both windows, and the arched one's sill. */
export function frontWood() {
  const o = fresh(), door = at('door'), T = { kind: 'arch', w: SIZE.door[0] + 0.02, h: SIZE.door[1] + 0.01 }; casing(o, door, T, 0.034, 0.055, 3, 0.055); bar(o, [-1, -0.3, 0.3, 1].map(x => to(door, [x * (SIZE.door[0] / 2 + 0.06), 0.004, -0.06])), 0.16, 0.020, (l, t) => grained(l, t, 9), { first: door.y });
  { const F = at('companion'), q = Q('companion'); casing(o, F, { ...q, w: q.w + 0.05 }, 0.092, 0.105, 11, 0.055); casing(o, F, q, 0.026, 0.060, 12, 0.03); bars(o, F, q, 13, 1, 0.0, 0.034); sleeve(o, 'companion', 0.15, 0.02); }
  { const F = at('arched'), q = Q('arched'); casing(o, F, q, 0.078, 0.085, 21, 0.05); bars(o, F, q, 22, 1, 0.0, 0.031); sleeve(o, 'arched', 0.12, 0.02); sill(o, F, 1.22, 23, -0.075, 0.12); }
  for (const id of ['companion', 'arched']) lining(o, id);
  return smooth(o);
}
/** The window box by itself, so it can come off (ARC-010). */
export function box() { const o = fresh(), F = inside(at('companion'), BOX.x, BOX.y, BOX.z), w = BOX.w / 2, c = s => (l, t) => grained(l, t, s); for (const [z, y] of [[0.11, 0.05], [0.11, -0.055], [-0.11, 0.05], [-0.11, -0.055]]) bar(o, [-1, -0.3, 0.3, 1].map(x => to(F, [x * w, y, z])), 0.022, 0.054, c(31 + y * 90 + z), { first: F.y.map((v, i) => v + F.z[i] * 0.01) }); for (const s of [-1, 1]) for (const y of [0.05, -0.055]) bar(o, [-0.12, 0, 0.12].map(z => to(F, [s * (w - 0.02), y, z])), 0.020, 0.053, c(37 + s + y), { first: F.y.map((v, i) => v + F.x[i] * 0.01) }); bar(o, [-1, 1].map(x => to(F, [x * w * 0.95, 0.045, 0])), 0.095, 0.012, lin('#5b3a26'), { first: F.y }); for (const s of [-1, 1]) bar(o, [[0.10, -0.12], [0.02, -0.15], [-0.12, -0.24], [-0.34, -0.30]].map(([z, y]) => to(F, [s * w * 0.62, y, z])), 0.034, 0.036, c(41 + s), { first: F.x }); return smooth(o); }
const SHUT = 0.37;
export function shutters() { const o = fresh(), F = at('arched'), q = Q('arched'), sage = lin('#918a59'), w = SHUT, h = 0.94; for (const s of [-1, 1]) { const hinge = swung(F, s * (q.w / 2 + 0.135), -0.05, 0.135, s * 10 - q.turn); planks(o, { ...hinge, o: to(hinge, [s < 0 ? -w : 0, 0, 0]) }, { w, h, rise: 0.15, B: 3, thick: 0.085, dye: sage, seed: 20 + s }); } return smooth(o); }
/** The lavender door, from its hinge on the right: it hangs away to the left, and 0 is the hinge. */
export function doorLeaf() { const o = fresh(), [w, h] = SIZE.door; planks(o, { ...HERE, o: [-w + 0.008, 0.028, 0] }, { w: w - 0.016, h: h - 0.036, rise: w / 2 - 0.008, B: 6, thick: 0.075, dye: [1, 0.70, 0.60], seed: 0 }); return smooth(o); }
export function doorBrass() { const o = fresh(), w = SIZE.door[0], F = { ...HERE, o: [-w / 2, 0, 0.040] }; star(o, inside(F, 0.0, 1.55, 0, 0.03), 0.225, GOLD); star(o, inside(F, -0.01, 1.14, 0, -0.05), 0.118, GOLD, 0.03); const x = w / 2 - 0.20, y = 0.94; ball(o, to(F, [x, y, 0.016]), [0.062, 0.078, 0.022], BRASS, 7); ball(o, to(F, [x, y + 0.015, 0.045]), 0.032, BRASS, 6); sweep(o, Array.from({ length: 33 }, (_, i) => { const a = i / 32 * TAU, d = [Math.cos(a), Math.sin(a), 0]; return { p: to(F, [x + d[0] * 0.105, y - 0.095 + d[1] * 0.105, 0.052 - 0.012 * d[1]]), s: d, u: [0, 0, 1], a: 0.020, b: 0.020 }; }), { around: 9, colour: (l, t) => BRASS.map(v => v * (0.85 + 0.3 * Math.sin(t + 1))) }); for (const y of [0.42, 1.52]) bar(o, [-0.10, 0, 0.10].map(d => [-0.03, y + d, 0.048]), 0.026, 0.014, BRASS, { first: [0, 0, 1] }); return smooth(o); }
/** Metal on the front that stays put: the shutters' stars and straps, the lantern on its curl. */
export const LANTERN = { deg: -19.0, y: 1.48 };
export function frontMetal() {
  const o = fresh(), F = at('arched'), q = Q('arched'), w = SHUT; for (const s of [-1, 1]) { const H = swung(F, s * (q.w / 2 + 0.135), -0.05, 0.182, s * 10 - q.turn); star(o, inside(H, s * w / 2, 0.50, 0, s * 0.06), 0.115, lin('#d98f3e'), 0.026); for (const y of [0.20, 0.78]) { bar(o, [0, 0.10, 0.19].map(x => to(H, [s * (x - 0.015), y, 0.006])), 0.018, 0.010, IRON, { first: F.z }); ball(o, to(H, [s * 0.0, y, 0.010]), 0.026, IRON, 5); } }
  const L = onWall(LANTERN.deg, LANTERN.y, 0, true), Y = LANTERN.y, hang = 0.30, P = [[0, 0.30, 0.03], [0.01, 0.42, 0.04], [0, 0.52, 0.10], [0, 0.585, 0.19], [0, 0.57, hang - 0.01], [0, 0.49, hang + 0.045], [0, 0.43, hang - 0.015], [0, 0.47, hang - 0.075], [0, 0.51, hang - 0.03]]; sweep(o, along(curve(P, 48).map(p => to(L, p)), t => 0.031 * (1 - 0.40 * t)), { around: 8, colour: () => IRON, caps: IRON }); bar(o, [0.20, 0.33, 0.46].map(y => to(L, [0, y, 0.026])), 0.046, 0.022, IRON, { first: L.x });
  const [cx, , cz] = to(L, [0, 0, hang]), ring = [[0.001, 0.335], [0.018, 0.33], [0.022, 0.29], [0.045, 0.27], [0.13, 0.19], [0.155, 0.165], [0.15, 0.145], [0.10, 0.14]].map(([r, y]) => [r, Y + y, IRON.map(v => v * (0.8 + y))]); lathe(o, ring, 12, [cx, cz]); lathe(o, [[0.09, -0.155], [0.115, -0.165], [0.115, -0.19], [0.05, -0.215], [0.020, -0.245], [0.001, -0.25]].map(([r, y]) => [r, Y + y, IRON]), 12, [cx, cz]); sweep(o, along(Array.from({ length: 13 }, (_, i) => { const a = i / 12 * TAU; return [cx, Y + 0.375 + Math.sin(a) * 0.035, cz + Math.cos(a) * 0.035]; }), 0.012), { around: 5, colour: () => IRON });
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, d = [Math.sin(a), Math.cos(a)]; bar(o, [[0.125, 0.15], [0.100, -0.16]].map(([r, y]) => [cx + d[0] * r, Y + y, cz + d[1] * r]), 0.019, 0.017, IRON, { caps: null }); } sweep(o, Array.from({ length: 25 }, (_, i) => { const a = i / 24 * TAU, d = [Math.sin(a), 0, Math.cos(a)]; return { p: [cx + d[0] * 0.113, Y + 0.0, cz + d[2] * 0.113], s: d, u: [0, 1, 0], a: 0.014, b: 0.015 }; }), { around: 6, colour: () => IRON });
  return smooth(o);
}
export const lanternAt = (() => { const L = onWall(LANTERN.deg, LANTERN.y, 0, true); return to(L, [0, 0, 0.30]); })();
export const lanternGlass = () => { const o = fresh(), [x, y, z] = lanternAt; lathe(o, [[0.118, y + 0.145, [1, 1, 1]], [0.094, y - 0.155, [1, 1, 1]]], 6, [x, z]); const c = 5; for (let i = 0; i < o.uv.length; i += 2) { const u = 0.5 + 0.42 * Math.cos((i / 2 % 7) / 6 * TAU * 1.5 + 0.6), v = i / 2 < 7 ? 0.05 : 0.95; [o.uv[i], o.uv[i + 1]] = cellUV(c, u, v); } return smooth(o); };
/** The back wall's three frames: the round stained glass, the kitchen's and the washroom's. */
export function backWood() { const o = fresh(); { const F = at('stained'), q = Q('stained'); casing(o, F, q, 0.085, 0.11, 51, 0.04); sill(o, inside(F, 0, -q.w / 2 - 0.10), 0.66, 52, -0.045, 0.06); } { const F = at('kitchen'), q = Q('kitchen'); casing(o, F, q, 0.060, 0.09, 53, 0.05); bars(o, F, q, 54, 2, 0.0); bar(o, [-1, 0, 1].map(x => to(F, [x * (q.w / 2 + 0.05), -0.05, 0.05])), 0.06, 0.09, (l, t) => grained(l, t, 55), { first: F.z }); sill(o, F, 1.36, 55, -0.11); } { const F = at('washroom'), q = Q('washroom'); casing(o, F, q, 0.055, 0.085, 57, 0.04); bar(o, [-1, 0, 1].map(x => to(F, [x * (q.w / 2 + 0.04), -0.045, 0.04])), 0.055, 0.08, (l, t) => grained(l, t, 58), { first: F.z }); sill(o, F, 0.74, 58, -0.10); } for (const id of ['stained', 'kitchen', 'washroom']) lining(o, id); return smooth(o); }

// ---------- what's in the windows: one picture with six squares in it, painted once by day and once by lamplight ----------
export const CELLS = [3, 2], cellUV = (n, u, v) => [(n % 3 + 0.01 + 0.98 * u) / 3, (Math.floor(n / 3) + 0.01 + 0.98 * v) / 2];
export function panes(ids) { const o = fresh(); o.nor = []; for (const id of ids) { const q = Q(id) || { kind: 'arch', w: HOOD.w, h: HOOD.h, cell: 1 }, F = Q(id) ? at(id) : dormer(+id), P = outline(q, 0.015, 40), tall = q.kind === 'round' ? q.w : q.h, y0 = q.kind === 'round' ? -tall / 2 : 0, f = o.pos.length / 3, mid = [0, y0 + tall / 2]; for (const p of [mid, ...P]) { o.pos.push(...to(F, [...p, Q(id)?.turn ? -0.045 : Q(id) ? -0.075 : -0.03])); o.nor.push(...F.z); o.uv.push(...cellUV(q.cell, clamp(p[0] / q.w / (q.wide || 1) + 0.5), clamp(1 - (p[1] - y0) / tall))); o.col.push(1, 1, 1, 1); } for (let i = 1; i < P.length; i++) o.idx.push(f, f + i, f + i + 1); o.idx.push(f, f + P.length, f + 1); } return o; }
// What's painted in them is game/src/look/cottagePictures.js, windowPicture

// ---------- the floor, and what stands on the porch and beside the path ----------
/** Bare honey boards, all lying one way. The room itself is a later job. */
export function floor() { const o = fresh(); grid(o, 10, 60, (j, i) => { const p = round(i * 6, (wallAt(0) - 0.05) * j / 10, 0.013); return { p, uv: [p[2], p[0]], c: [1, 1, 1].map(() => mix(1, 0.72, ease(0.8, 1, j / 10))) }; }, () => [0, 1, 0]); return smooth(o); }
export const POT = [1.08, 0, 4.02], MAT = [-0.02, 0, 4.18], POST = [2.80, -SIZE.step, 5.15];
export function mat() { const o = fresh(), [x, y, z] = MAT, w = 0.52, d = 0.23; grid(o, 8, 26, (j, i) => { const u = i / 26 * 2 - 1, v = j / 8 * 2 - 1, k = 0.75 + 0.25 * ((i + j) % 2); return { p: [x + u * w, y + 0.034 + 0.005 * ((i + j) % 2) - 0.02 * (Math.max(Math.abs(u), Math.abs(v)) > 0.98), z + v * d], uv: [x + u * w, v * d], c: lin('#d9a85e').map(c => c * k) }; }, () => [0, 1, 0]); const R = Array.from({ length: 65 }, (_, i) => { const a = i / 64 * TAU, [p, q] = square(a, 1, 14); return [x + p * w, y + 0.030, z + q * d]; }); sweep(o, along(R, 0.026, 0.026), { around: 7, bump: (l, t) => 0.16 * Math.sin(t * 2 + l * 90), colour: (l, t) => lin('#c08a45').map(c => c * (0.85 + 0.3 * Math.sin(t * 2 + l * 90))) }); return smooth(o); }
export function pot() { const o = fresh(), [x, y, z] = POT, c = lin('#d99a80'), k = v => c.map(q => q * v); lathe(o, [[0.001, 0.30, lin('#5b3a26')], [0.185, 0.31, lin('#5b3a26')], [0.20, 0.345, k(0.9)], [0.235, 0.36, k(1.08)], [0.25, 0.33, k(1.05)], [0.24, 0.285, k(0.85)], [0.222, 0.27, k(0.72)], [0.245, 0.20, k(1)], [0.235, 0.11, k(0.96)], [0.195, 0.03, k(0.8)], [0.17, 0.0, k(0.6)]].map(([r, h, q]) => [r, y + h, q]), 26, [x, z]); return smooth(o); }
/** What the Starpost (PRP-023) stands in and wears. The mailbox itself is Meshy's, readied by mailbox.py; this is its little heap of
 *  stones with moss between, the felt edge under its roof, and the letter. Measured from the foot of its post, facing z. */
export function footing() {
  const o = fresh(), r = seeded(41); [[0.215, 9, 0.030, 0.095], [0.120, 6, 0.095, 0.085]].forEach(([R, n, y, big], row) => { for (let i = 0; i < n; i++) { const a = (i + row * 0.5) / n * TAU + 0.2 * r(), d = [Math.sin(a), 0, Math.cos(a)], w = big * (0.85 + 0.35 * r()); stone(o, { o: [d[0] * R, y, d[2] * R], x: [d[2], 0, -d[0]], y: norm([-d[0] * 0.45, 1, -d[2] * 0.45]), z: norm([d[0], 0.45, d[2]]) }, [w * 0.80, 0.052, w * 0.55], { seed: 500 + i + row * 20, fat: 0.6, rough: 0.07, n: 5 }); } }); return smooth(o);
}
export function mailFelt() {
  const o = fresh(), r = seeded(43), moss = ['#6f8233', '#8d9c45', '#a5ae5c'].map(lin), wool = lin('#4f7475'); for (let i = 0; i < 26; i++) { const a = r() * TAU, R = 0.10 + 0.20 * r() ** 0.7, k = 0.022 + 0.026 * r(); ball(o, [Math.sin(a) * R, 0.135 - 0.42 * Math.max(0, R - 0.09), Math.cos(a) * R], [k * 1.5, k * 0.7, k * 1.5], moss[Math.floor(r() * 3)], 4); }
  for (const z of [0.2435, -0.2435]) { const P = [...Array(25)].map((_, i) => { const a = mix(0.10, 0.90, i / 24) * Math.PI; return [Math.cos(a) * 0.181, 0.672 + Math.sin(a) * 0.150, z]; }); sweep(o, along(P, 0.0085), { around: 6, colour: () => wool, caps: wool }); } return smooth(o);
}
/** A letter with a red seal, half in the slot. back: lying inside instead, where it's found when the door is opened. */
export function letter() { const o = fresh(), w = 0.088, h = 0.058, cream = lin('#f5e6cc'), fold = lin('#cdb489'), wax = lin('#b8402f'); grid(o, 6, 8, (j, i) => { const u = i / 4 - 1, v = j / 3 - 1, crease = Math.min(1, Math.abs(v - Math.abs(u) * 0.9 + 0.15) * 9); return { p: [u * w, v * h, 0.003 + 0.002 * (1 - Math.abs(u))], uv: [u * w, v * h], c: lerp(fold, cream, crease) }; }, () => [0, 0, 1]); grid(o, 1, 1, (j, i) => ({ p: [(i * 2 - 1) * w, (j * 2 - 1) * h, 0], uv: [i * 0.1, j * 0.1], c: cream }), () => [0, 0, -1]); ball(o, [0, -0.004, 0.007], [0.015, 0.014, 0.005], wax, 5); return smooth(o); }
export const potStar = () => { const o = fresh(), [x, y, z] = POT; star(o, { o: [x - 0.03, y + 0.165, z + 0.236], x: [1, 0, 0.12], y: [0, 1, 0], z: [-0.12, 0, 1] }, 0.082, GOLD, 0.022); return smooth(o); };

// ---------- what grows, and what each season leaves ----------
const GREEN = { spring: ['#57701f', '#8a9c37', '#aab650', '#ccd07c'], summer: ['#4b6619', '#7d9229', '#9fae3e', '#c5cb68'], autumn: ['#8a3d1c', '#cc692a', '#e69a38', '#f3c273'], winter: ['#5d6b3a', '#7f8a52', '#98a06a', '#b8bc8c'] };
/** One season's growing things, in the three groups they belong to. Winter keeps the pot and the box, as painted. */
export function dressing(season, loose = false) {
  const r = seeded(131), warm = season === 'autumn', green = GREEN[season].map(lin), leafy = GREEN[warm ? 'summer' : season].map(lin), gold = lin('#e8a92f'), shapes = {
    vine: spray(warm ? 'lobed' : 'oval', green, { ring: warm ? 3 : 4, top: warm ? 1 : 2, long: warm ? 0.78 : 0.60, droop: 0.24, seed: 5, wide: warm ? 1.45 : 1.55, tilt: 0.3 }), leaves: spray('oval', leafy, { ring: 5, top: 2, long: 0.62, droop: 0.30, seed: 9, wide: 1.1, tilt: 0.5 }),
    blossom: flower(lin('#fbd9d6'), lin('#ee9fae'), gold), daisy: flower(lin('#fdf8ea'), lin('#efe4c8'), gold, { petals: 6 }), violet: flower(lin('#a98ad6'), lin('#7a58b0'), gold), maple: (() => { const o = { ...fresh(), nor: [] }; for (const a of [-1.5, -0.75, 0, 0.75, 1.5]) leaf(o, 'lobed', { turn: a, long: a ? Math.abs(a) > 1 ? 0.62 : 0.85 : 1, wide: 0.85, droop: 0.10, cup: 0.10, base: lin('#a8491d'), tip: lin('#ee9a3a'), vein: lin('#8a3a18'), puff: 0.3 }); return o; })(),
    sprig: (() => { const o = { ...fresh(), nor: [] }, g = lin('#7f9443'); for (let i = 0; i < 3; i++) leaf(o, 'willow', { turn: i * 2.1, rise: 1.15, long: 0.75, wide: 0.5, droop: 0.2, base: green[0], tip: g, vein: g, puff: 0.7 }); const b = fresh(); for (let i = 0; i < 9; i++) { const a = i * 2.4, v = i / 8; ball(b, [Math.cos(a) * 0.07 * (1 - 0.6 * v), 0.50 + 0.50 * v, Math.sin(a) * 0.07 * (1 - 0.6 * v)], 0.075 * (1 - 0.35 * v), lin(i % 3 ? '#8f76c6' : '#ad95da'), 3); } return merge(o, smooth(b)); })(),
  };
  const roof = {}, front = {}, base = {}, put = (lots, k, p, up, size, turn = r() * TAU) => stand(lots[k] ||= [], p, norm(up), turn, size), any = k => (r() - 0.5) * k;
  // the garland along the eave, thick on the left and thinning out over the door, with an end trailing down past the shutters
  if (season !== 'winter') {
    const climb = (deg, s, size, flowers) => { const q = roofSpot(deg, s, 0.10 + 0.05 * r()); put(roof, 'vine', q.p, add(q.n, [any(0.9), 0.15 + any(0.6), any(0.9)]), size); if (r() < flowers) { const b = roofSpot(deg + any(2), s + any(0.1), 0.20); put(roof, 'blossom', b.p, add(b.n, [any(0.3), 0.1, any(0.3)]), 0.22 + 0.06 * r()); } }, much = warm ? 0.55 : season === 'spring' ? 0.75 : 1.15, bloom = season === 'spring' ? 0.42 : 0;
    for (let i = 0; i < 74 * much; i++) { const t = r() ** 0.85, deg = mix(-88, -7, t); climb(deg, mix(0.30, 0.12, t) * r() ** 1.5 + 0.03 * Math.sin(deg * 0.3), mix(0.42, 0.28, t) * (0.8 + 0.4 * r()), bloom); }
    for (let i = 0; i < 12 * much; i++) climb(mix(10, 25, r()), 0.10 * r(), 0.27 + 0.08 * r(), bloom * 0.9);
    for (let i = 0; i < 26 * much; i++) { const t = r(), p = round(-59 + any(7) * (1 - 0.6 * t) + 1.5 * Math.sin(t * 5), wallAt(1.6) + 0.42 - 0.16 * t + any(0.08), mix(2.44, 1.28, t)); put(roof, 'vine', p, [p[0] * 0.3 + any(0.5), 0.3 + any(0.6), p[2] * 0.3 + any(0.5)], 0.36 - 0.13 * t); if (r() < bloom * 0.8) put(roof, 'blossom', add(p, norm([p[0], 0, p[2]]), 0.09), [p[0] * 0.3, 0.1, p[2] * 0.3], 0.21); }
    // and a little of it up the chimney's right side
    for (let i = 0; i < 30 * much; i++) { const t = r(), { x, z, w } = CHIMNEY, right = r() < 0.6, p = right ? [x + w + 0.07, 0, z + mix(w, -w * 0.6, r())] : [x + mix(w, 0.05, r() ** 1.5), 0, z + w + 0.07]; p[1] = mix(roofAt(Math.hypot(p[0], p[2])) + 0.12, 5.15, t ** 1.3); put(roof, 'vine', p, right ? [1, 0.3 + any(0.8), any(0.8)] : [any(0.8), 0.3 + any(0.8), 1], 0.30 - 0.07 * t); if (r() < bloom) put(roof, 'blossom', add(p, right ? [0.10, 0, 0] : [0, 0, 0.10]), right ? [1, 0.2, 0.2] : [0.2, 0.2, 1], 0.24); }
  }
  // the window box: violets in spring, lavender in summer, daisies after. The pot by the door is always daisies
  { const F = inside(at('companion'), BOX.x, BOX.y, BOX.z), tall = season === 'summer', main = tall ? 'sprig' : season === 'spring' ? 'violet' : 'daisy'; for (let i = 0; i < 26; i++) { const x = ((i + 0.5) / 26 * 2 - 1) * 0.44, z = 0.08 * Math.sin(i * 2.4); put(front, 'leaves', to(F, [x, 0.09 + 0.05 * r(), z]), add(turnTo(F, [x * 0.7, 1, 0.55 + z * 3]), [any(0.4), 0, any(0.4)]), 0.17 + 0.04 * r()); } for (let i = 0; i < (tall ? 30 : 24); i++) { const x = ((i + 0.5) / (tall ? 30 : 24) * 2 - 1) * 0.43, k = i % 3, z = [0.10, -0.02, 0.05][k]; put(front, !tall && i % 5 === 4 && season === 'spring' ? 'daisy' : main, to(F, [x, tall ? 0.09 : [0.13, 0.25, 0.20][k] + 0.03 * r(), z]), add(turnTo(F, tall ? [x * 0.5, 1, 0.25] : [x * 0.5, 0.7, 0.9]), [any(0.3), 0, any(0.3)]), tall ? 0.27 + 0.07 * r() : 0.135 + 0.03 * r()); } }
  { const [x, y, z] = POT; for (let i = 0; i < 17; i++) { const a = i * 2.4, d = 0.17 * Math.sqrt(i / 17); put(base, 'leaves', [x + Math.sin(a) * d, y + 0.40, z + Math.cos(a) * d], [Math.sin(a) * 0.9, 0.9, Math.cos(a) * 0.9], 0.20 + 0.05 * r()); } for (let i = 0; i < 13; i++) { const a = i * 2.4 + 1, d = 0.19 * Math.sqrt((i + 0.4) / 13); put(base, 'daisy', [x + Math.sin(a) * d, y + 0.55 - 1.2 * d * d + 0.13 * r(), z + Math.cos(a) * d + 0.02], [Math.sin(a) * d * 3.4, 0.8, Math.cos(a) * d * 3.4 + 0.45], 0.155 + 0.04 * r()); } }
  if (warm) { for (let i = 0; i < 34; i++) { const q = roofSpot(mix(-95, 95, r()), 0.35 + 3.4 * r() ** 1.4, 0.21); put(roof, 'maple', q.p, add(q.n, [any(0.5), 0, any(0.5)]), 0.20 + 0.10 * r()); } for (let i = 0; i < 46; i++) { const a = any(150) * RAD, d = 4.4 + 2.6 * r(), x = Math.sin(a) * d, z = Math.cos(a) * d; if (Math.abs(x) < 2.05 && z < PORCH.z + 1.75) { if (i % 3) continue; put(base, 'maple', [x * 0.8, onPorch(x * 0.8, 4.35 + 0.3 * r()), 4.45], [any(0.2), 1, 0.1], 0.20); continue; } put(base, 'maple', [x, -SIZE.step + 0.10, z], [any(0.5), 1, any(0.5)], 0.19 + 0.09 * r()); } }
  if (season === 'spring') for (let i = 0; i < 40; i++) { const a = any(120) * RAD, d = 4.5 + 2 * r(), x = Math.sin(a) * d, z = Math.cos(a) * d; if (Math.abs(x) < 2.1 && z < 5.3) continue; put(base, 'blossom', [x, -SIZE.step + 0.07, z], [any(0.5), 1, any(0.5)], 0.10 + 0.04 * r()); }
  if (loose) return { shapes, lots: { roof, front, base } };      // one of each leaf and flower, and where every copy goes, for packing
  return Object.fromEntries(Object.entries({ roof, front, base }).map(([k, lots]) => [k, bake(shapes, lots)]));
}
/** How high the ground is at the door: the top step, the lower one, or the grass. */
export const onPorch = (x, z) => { const on = ([w, d]) => z > 3 && (Math.abs(x) / w) ** 2.5 + (Math.max(0, z - PORCH.z) / d) ** 2.5 < 1; return on(PORCH.top) ? 0 : on(PORCH.low) ? -0.20 : -SIZE.step; };
/** Snow that has built up where the painting shows it thickest: on the cap, and along the box, the sills and the steps. */
export function drifts() { const o = fresh(), white = [0.90, 0.92, 0.98], blue = [0.70, 0.75, 0.90], { x, z, w, top } = CHIMNEY; grid(o, 9, 48, (j, i) => { const v = Math.min(1, j / 7), down = [0, 0.07, 0.14][Math.max(0, j - 7)] * (0.5 + 1.3 * noise(i / 48 * 11, 3) * ease(0, 0.1, Math.min(i, 48 - i) / 48)), [a, b] = square(i / 48 * TAU, w * (j < 8 ? 1.20 * v : j === 8 ? 1.235 : 1.19), 6); return { p: [x + a, top + 0.36 + 0.10 * Math.sqrt(Math.max(0, 1 - v ** 5)) - down, z + b], uv: [a, b + down], c: lerp(white, blue, ease(0.9, 1.25, j / 7)) }; }, (m, j) => j > 7 ? [m[0] - x, 0, m[2] - z] : [0, 1, 0]); return smooth(o); }
/** A plain stand-in for the whole roof or wall, so the sun has something light to cast shadows from. */
export function shade(part) { const o = fresh(), c = [1, 1, 1]; if (part === 'roof') { lathe(o, [...Array(15)].map((_, i) => { const q = line(LONG * (1 - i / 14)); return [Math.max(0.01, q.r), q.y + 0.05, c]; }), 48); lathe(o, [[0.01, CHIMNEY.top + 0.3, c], [0.60, CHIMNEY.top + 0.3, c], [0.60, CHIMNEY.top, c], [0.50, CHIMNEY.top, c], [0.50, 3.4, c]], 4, [CHIMNEY.x, CHIMNEY.z]); } else { const [a, b] = part === 'front' ? [-SIZE.arc, SIZE.arc] : [SIZE.arc, 360 - SIZE.arc]; grid(o, 1, 40, (j, i) => ({ p: round(mix(a, b, i / 40), wallAt(j * 2.9) - 0.14, j ? 2.9 : -0.4), uv: [0, 0], c }), m => [m[0], 0, m[2]]); } return smooth(o); }
export { triangles };
// the drawing tools, for cottage-inside.js
/** Drops whatever reaches down through the ceiling, which nobody could see until the house came apart. */
export function aboveCeiling(m) { const over = i => { const r = Math.hypot(m.pos[i * 3], m.pos[i * 3 + 2]); return r < 3.42 ? m.pos[i * 3 + 1] - roofAt(r) : 1; }, o = { ...m, idx: [] }; for (let t = 0; t < m.idx.length; t += 3) { const I = m.idx.slice(t, t + 3), h = I.map(over); if (!(Math.min(...h) < -0.045 && Math.max(...h) < 0.07)) o.idx.push(...I); }
  o.pos = m.pos.slice(); for (const i of new Set(o.idx)) if (over(i) < -0.035) o.pos[i * 3 + 1] = roofAt(Math.hypot(m.pos[i * 3], m.pos[i * 3 + 2])) - 0.035; return o; }      // and what's left of anything that hung through is tucked up above the boards
/** The roof with its front quarter taken out, as ARC-001-interior-r01 cuts it: from `half` degrees either side of the door. Small things
 *  (a shingle, a leaf, a rafter) stay or go whole. Anything that runs all the way round is cut through, except within `core` of the top. */
export const WEDGE = 60;
export function cutaway(m, core = 0, half = WEDGE) {
  const n = m.pos.length / 3, up = new Int32Array(n).map((_, i) => i), find = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }, at = new Map(); for (let i = 0; i < n; i++) { const k = m.pos.slice(i * 3, i * 3 + 3).map(v => Math.round(v * 4000)).join(); at.has(k) ? up[find(i)] = find(at.get(k)) : at.set(k, i); }
  for (let t = 0; t < m.idx.length; t += 3) { const a = find(m.idx[t]); up[find(m.idx[t + 1])] = a; up[find(m.idx[t + 2])] = a; } const whole = new Map(); for (let i = 0; i < n; i++) { const k = find(i), q = whole.get(k) || whole.set(k, { x: 0, z: 0, n: 0, far: 0 }).get(k), x = m.pos[i * 3], z = m.pos[i * 3 + 2]; q.x += x; q.z += z; q.n++; q.far = Math.max(q.far, Math.hypot(x, z)); }
  const front = (x, z) => Math.abs(Math.atan2(x, z)) / RAD < half, o = { ...m, idx: [] }; for (let t = 0; t < m.idx.length; t += 3) { const I = m.idx.slice(t, t + 3), q = whole.get(find(I[0])), x = q.x / q.n, z = q.z / q.n, r = Math.hypot(x, z), round_ = q.far > 0.6 && r < q.far * 0.3, X = I.reduce((s, i) => s + m.pos[i * 3], 0), Z = I.reduce((s, i) => s + m.pos[i * 3 + 2], 0); if (q.far < 0.6 || round_ && Math.hypot(X, Z) / 3 < core || q.far < RING[0] + 0.2 && round_ || !(round_ ? front(X, Z) : front(x, z))) o.idx.push(...I); } return o;
}
export const cutStitches = many => { const o = []; for (let i = 0; i < many.length; i += 16) if (Math.abs(Math.atan2(many[i + 12], many[i + 14])) / RAD >= WEDGE) o.push(...many.slice(i, i + 16)); return o; };
/** The thick honey timbers that finish the cut, from the top of the roof down to the eave. */
export function cutEdge() { const o = fresh(); for (const k of [-1, 1]) sweep(o, [...Array(17)].map((_, i) => { const s = mix(0.30, LONG - 0.02, i / 16), q = line(s); return { p: onRoof(k * (WEDGE + 0.4), s, -0.05), s: round(k * WEDGE + 90, 1, 0), u: round(k * WEDGE, q.n[0], q.n[1]), a: 0.085, b: 0.135 }; }), { around: 10, square: 0.45, colour: (l, t) => grained(l, t, 700 + k), caps: HONEY[2] }); return smooth(o); }

export const draw = { DORMERS, BAY, HOOD, dormer, TAU, RAD, mix, clamp, ease, add, sub, dot, norm, cross, lerp, lin, hash, noise, seeded, fresh, curve, grid, sweep, along, ball, lathe, HERE, to, turnTo, inside, swung, bar, round, outline, stone, casing, bars, sill, star, planks, grained, at, flat, Q, HONEY, STONE, BRASS, GOLD, IRON, ROSE, SIZE_THICK: SIZE.thick };
