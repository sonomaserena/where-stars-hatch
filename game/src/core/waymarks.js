// The shapes of the waymarks (LM-03, D-130): a walnut post with three cream boards, each cut to an arrow and carved with a picture, and a
// short post with a knitted ribbon tied round it. No words on any of them. Where they stand is world.js (WAYMARKS), the carving is
// painted in render/waymarks.js, and sizes are the sheet's, in metres beside a 1.7 m doll. Each stands at its own origin, y up, facing z.
import { v, rng, hex } from './math.js';

export const SIZE = { sign: 2.1, ribbon: 1.1, wide: 0.1, board: { tail: -0.25, neck: 0.55, tip: 0.76, half: 0.165, thick: 0.036 }, heights: [1.70, 1.31, 0.92], knot: [0, 0.86, 0.135] };
// which corner of the painted picture each board has, and how much of the board it covers
export const PICTURES = ['dock', 'hill', 'orchard', 'cottage'], CELL = { x: -0.30, wide: 1.12, high: 0.56 };
const TAU = Math.PI * 2, WALNUT = hex('#b07c56'), CREAM = [1, 1, 1], END = hex('#a9764a'), YARN = hex('#f7dfa6'), LEAF = { spring: '#aebf58', summer: '#95aa4a', autumn: '#d0973f' };
const shade = (c, k) => c.map(x => x * k);

class Shape {
  constructor() { this.pos = []; this.nor = []; this.uv = []; this.uv1 = []; this.col = []; this.idx = []; }
  get count() { return this.pos.length / 3; }
  point(p, n, c, cloth = [p[0], p[1]], paint = cloth) { this.pos.push(...p); this.nor.push(...v.norm(n)); this.col.push(...c, 1); this.uv.push(...paint); this.uv1.push(...cloth); return this.count - 1; }
  // whichever way round the three are given, the side the light falls on is the outside
  tri(a, b, c) { const P = i => this.pos.slice(i * 3, i * 3 + 3), n = v.cross(v.sub(P(b), P(a)), v.sub(P(c), P(a))), m = v.add(v.add(this.nor.slice(a * 3, a * 3 + 3), this.nor.slice(b * 3, b * 3 + 3)), this.nor.slice(c * 3, c * 3 + 3)); v.dot(n, m) < 0 ? this.idx.push(a, c, b) : this.idx.push(a, b, c); }
  quad(a, b, c, d) { this.tri(a, b, c); this.tri(a, c, d); }
  finish() { return { positions: this.pos, normals: this.nor, uvs: this.uv, uvs1: this.uv1, colors: this.col.map((x, i) => Math.round(255 * (i % 4 === 3 ? 1 : Math.min(1, Math.max(0, x))))), indices: this.idx }; }
}
// a round lump, squashed and turned however it's wanted. ax: three directions, r: how far it goes along each
function lump(S, c, r, col, { ax = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], sides = 8, rows = 5, from = -1, rough = 0, rand = null, tint = null } = {}) {
  const rings = []; for (let j = 0; j <= rows; j++) { const y = from + (1 - from) * j / rows, w = Math.sqrt(Math.max(0, 1 - y * y)), ring = []; for (let i = 0; i <= sides; i++) { const a = i / sides * TAU, d = [Math.sin(a) * w, y, Math.cos(a) * w], k = 1 + (rough && i % sides ? rough * (rand() - 0.5) : 0), out = m => ax.reduce((s, A, q) => v.add(s, v.mul(A, m(q))), [0, 0, 0]); ring.push(S.point(v.add(c, out(q => d[q] * r[q] * k)), out(q => d[q] / r[q]), tint ? tint(d) : col, [i / sides * r[0] * 6, y * r[1] * 1.5])); } rings.push(ring); }
  for (let j = 0; j < rows; j++) for (let i = 0; i < sides; i++) S.quad(rings[j][i], rings[j][i + 1], rings[j + 1][i + 1], rings[j + 1][i]);
}

/** A square post with its corners taken off, not quite straight, its grain running up it. point: a little pointed top, or a soft flat one */
function post(S, high, { point = false, seed = 1 } = {}) {
  const r = rng(seed), w = SIZE.wide, lean = Array.from({ length: 6 }, () => [(r() - 0.5) * 0.012, (r() - 0.5) * 0.012, 1 + (r() - 0.5) * 0.07]), top = point ? high - 0.17 : high - 0.035;
  const ring = (y, k, i) => { const [x, z, m] = lean[Math.min(5, Math.max(0, i))], h = w * k * m, c = h * 0.74; return [[c, h], [h, c], [h, -c], [c, -h], [-c, -h], [-h, -c], [-h, c], [-c, h]].map(([a, b]) => [a + x, y, b + z]); };
  const levels = [...Array.from({ length: 6 }, (_, i) => ring(i ? top * i / 5 : -0.2, i ? 1 : 1.12, i))], caps = point ? [[top, 1], [top + 0.022, 0.93], [high, 0.13]] : [[top, 1], [high - 0.008, 0.86], [high, 0.72]];
  const strip = (A, B, i, dark) => { const j = (i + 1) % 8, n = v.cross(v.sub(A[j], A[i]), v.sub(B[i], A[i])), out = v.dot(n, [A[i][0] + A[j][0], 0, A[i][2] + A[j][2]]) < 0 ? v.mul(n, -1) : n, at = [A[i], A[j], B[j], B[i]]; S.quad(...at.map((p, k) => S.point(p, out, shade(WALNUT, dark * (0.74 + 0.26 * Math.min(1, Math.max(0, p[1] / 0.35)))), [p[1], (i + (k === 1 || k === 2 ? 1 : 0)) * 0.085 + seed * 0.31]))); };
  const side = Array.from({ length: 8 }, (_, i) => (i % 2 ? 0.93 : 1.12) * (0.94 + 0.12 * r()));
  for (let k = 0; k < 5; k++) for (let i = 0; i < 8; i++) strip(levels[k], levels[k + 1], i, side[i]);
  for (let k = 0; k < 2; k++) for (let i = 0; i < 8; i++) strip(ring(caps[k][0], caps[k][1], 5), ring(caps[k + 1][0], caps[k + 1][1], 5), i, 1.06 * side[i]);
  const lid = ring(high, caps[2][1], 5), mid = S.point([lean[5][0], high + (point ? 0.006 : 0.004), lean[5][1]], [0, 1, 0], shade(WALNUT, 1.2), [0.5, 0.5]), rim = lid.map(p => S.point(p, [0, 1, 0], shade(WALNUT, 1.12), [0.5 + p[0], 0.5 + p[2]])); rim.forEach((a, i) => S.tri(mid, a, rim[(i + 1) % 8]));
}
/** One board, cut to an arrow by hand. It hangs from its tail, so its picture is clear of the post from in front and behind. */
function board(S, brass, snow, { to, side, tilt }, y, seed) {
  const r = rng(seed), B = SIZE.board, d = [side * Math.cos(tilt), 0, Math.sin(tilt)], n = [-side * Math.sin(tilt), 0, Math.cos(tilt)], roll = (r() - 0.5) * 0.05, off = SIZE.wide * (Math.cos(tilt) + Math.abs(Math.sin(tilt))) + B.thick + 0.004;
  const put = (x, h, z) => { const a = x * Math.cos(roll) - h * Math.sin(roll), b = x * Math.sin(roll) + h * Math.cos(roll); return [d[0] * a + n[0] * (z + off), y + b, d[2] * a + n[2] * (z + off)]; };
  const k = PICTURES.indexOf(to), cell = (x, h) => [((k % 2) + (x - CELL.x) / CELL.wide) / 2, ((k >> 1) + 0.5 - h / CELL.high) / 2];
  // the outline, a point every hand's width, none of it quite true, and a bite or two out of the tail end
  const line = []; const run = (x0, h0, x1, h1, m) => { for (let i = 0; i < m; i++) { const t = i / m; line.push([x0 + (x1 - x0) * t + (i ? (r() - 0.5) * 0.008 : 0), h0 + (h1 - h0) * t + (i ? (r() - 0.5) * 0.010 : 0)]); } };
  run(B.tail, -B.half, B.neck, -B.half, 6); run(B.neck, -B.half, B.tip, 0, 3); run(B.tip, 0, B.neck, B.half, 3); run(B.neck, B.half, B.tail, B.half, 6); run(B.tail, B.half, B.tail, -B.half, 4); line[line.length - 2][0] += 0.018;
  const inner = line.map(([x, h]) => [x - Math.sign(x - 0.2) * 0.011, h - Math.sign(h) * 0.011]), N = line.length, grain = (x, h) => [x + seed * 0.37, h + seed * 0.13];
  for (const s of [1, -1]) { const mid = S.point(put(0.2, 0, s * B.thick), v.mul(n, s), CREAM, grain(0.2, 0), cell(0.2, 0)), rim = inner.map(([x, h]) => S.point(put(x, h, s * B.thick), v.mul(n, s), CREAM, grain(x, h), cell(x, h))); for (let i = 0; i < N; i++) S.tri(mid, rim[i], rim[(i + 1) % N]); }
  for (let i = 0; i < N; i++) { const j = (i + 1) % N, [a, b] = [line[i], line[j]], [p, q] = [inner[i], inner[j]], e = v.norm([b[1] - a[1], a[0] - b[0], 0]), out = v.add(v.mul(d, e[0]), [0, e[1], 0]); for (const s of [1, -1]) { const m = v.norm(v.add(out, v.mul(n, s))); S.quad(...[[p, B.thick], [q, B.thick], [b, B.thick - 0.011], [a, B.thick - 0.011]].map(([c, z]) => S.point(put(c[0], c[1], s * z), m, shade(END, 1.5), grain(c[0], c[1]), [0.004, 0.496]))); }
    S.quad(...[[a, 1], [b, 1], [b, -1], [a, -1]].map(([c, s]) => S.point(put(c[0], c[1], s * (B.thick - 0.011)), out, END, grain(c[0] + s * 0.03, c[1]), [0.004, 0.496]))); }
  for (const h of [0.095, -0.095]) lump(brass, put(-0.002, h, B.thick), [0.027, 0.020, 0.027], hex('#e0ae52'), { ax: [d, n, [0, 1, 0]], sides: 9, rows: 3, from: 0 });
  if (snow) lump(snow, put(0.14, B.half + 0.002, 0), [0.40, 0.040, 0.050], [0.86, 0.89, 0.95], { ax: [d, [0, 1, 0], n], sides: 12, rows: 3, from: -0.15, rough: 0.16, rand: r });
}
// a few leaves and white flowers round the foot, or in winter a skirt of snow
function foot(S, snow, season, r) {
  if (snow) { lump(snow, [0, -0.02, 0], [0.24, 0.10, 0.24], [0.86, 0.89, 0.95], { sides: 12, rows: 4, from: 0, rough: 0.2, rand: r }); return; }
  const base = hex(LEAF[season] || LEAF.summer);
  for (let i = 0; i < 18; i++) { const a = i / 9 * TAU + r() * 0.5 + (i > 8 ? 0.35 : 0), long = (i > 8 ? 0.21 : 0.29) + 0.09 * r(), wide = 0.062 + 0.022 * r(), out = [Math.sin(a), 0, Math.cos(a)], side = [Math.cos(a), 0, -Math.sin(a)], c = shade(base, 0.75 + 0.5 * r()), rows = [];
    for (let j = 0; j <= 3; j++) { const t = j / 3, w = wide * [0.4, 1, 0.92, 0.10][j], p = v.add(v.mul(out, 0.10 + long * 0.62 * t), [0, -0.01 + long * (0.95 * t - 0.45 * t * t), 0]), n = v.norm(v.add([0, 1, 0], v.mul(out, -0.6 + 0.9 * t))); rows.push([-1, 0, 1].map(s => S.point(v.add(v.add(p, v.mul(side, s * w)), v.mul(n, s ? 0.010 : 0)), v.add(n, v.mul(side, s * -0.35)), shade(c, s ? 1.08 : 0.86), [s * w, t * long]))); }
    for (let j = 0; j < 3; j++) for (let s = 0; s < 2; s++) S.quad(rows[j][s], rows[j][s + 1], rows[j + 1][s + 1], rows[j + 1][s]); }
  if (season !== 'autumn') for (let i = 0; i < 3; i++) { const a = i * 2.3 + 0.5 + r(), m = 0.24 + 0.06 * r(), p = [Math.sin(a) * m, 0.24 + 0.06 * r(), Math.cos(a) * m]; for (let k = 0; k < 5; k++) { const b = k / 5 * TAU; lump(S, v.add(p, [Math.sin(b) * 0.034, 0, Math.cos(b) * 0.034]), [0.027, 0.009, 0.027], hex('#fbf4e4'), { sides: 5, rows: 2 }); } lump(S, v.add(p, [0, 0.006, 0]), [0.018, 0.014, 0.018], hex('#e3b23c'), { sides: 5, rows: 2 }); }
}

/** A signpost: { wood, boards, brass, leaves or snow } */
export function signShape(boards, season, seed = 1) {
  const winter = season === 'winter', wood = new Shape(), B = new Shape(), brass = new Shape(), green = new Shape(), snow = winter ? new Shape() : null, r = rng(seed * 97 + 5);
  post(wood, SIZE.sign, { point: true, seed }); boards.forEach((b, i) => board(B, brass, snow, b, SIZE.heights[i], seed * 13 + i)); foot(green, snow, season, r);
  if (snow) lump(snow, [0, SIZE.sign - 0.13, 0], [0.125, 0.155, 0.125], [0.86, 0.89, 0.95], { sides: 10, rows: 4, from: 0, rough: 0.12, rand: r });
  return { wood: wood.finish(), boards: B.finish(), brass: brass.finish(), ...(snow ? { snow: snow.finish() } : { leaves: green.finish() }) };
}

// a soft rope of knitting along some points
function rope(S, pts, wide, thick, col, sides = 8, closed = false) {
  const n = pts.length, rings = pts.map((p, i) => { const a = pts[closed ? (i + n - 1) % n : Math.max(0, i - 1)], b = pts[closed ? (i + 1) % n : Math.min(n - 1, i + 1)], t = v.norm(v.sub(b, a)), out = v.norm(v.sub([p[0], 0, p[2]], v.mul(t, v.dot([p[0], 0, p[2]], t)))), up = v.cross(t, out); return Array.from({ length: sides + 1 }, (_, k) => { const q = k / sides * TAU, d = v.add(v.mul(up, Math.sin(q) * wide), v.mul(out, Math.cos(q) * thick)); return S.point(v.add(p, d), v.add(v.mul(up, Math.sin(q) / wide), v.mul(out, Math.cos(q) / thick)), shade(col, 0.86 + 0.14 * Math.cos(q)), [i * 0.05, k / sides * wide * 4]); }); });
  for (let i = 0; i < (closed ? n : n - 1); i++) for (let k = 0; k < sides; k++) S.quad(rings[i][k], rings[i][k + 1], rings[(i + 1) % n][k + 1], rings[(i + 1) % n][k]);
}
/** One tail of the ribbon, hanging from the knot at its own origin: { cloth, stitches } */
function tail(side) {
  const S = new Shape(), T = new Shape(), ROWS = 9, long = 0.43, wide = t => 0.036 + 0.052 * Math.pow(t, 0.8), mid = t => [side * (0.030 + 0.150 * t), -0.015 - long * t, 0.022 + 0.030 * Math.sin(t * 3.4) + 0.012 * t], across = v.norm([1, side * 0.16, 0]);
  const at = (t, s) => { const p = mid(t), w = wide(t), drop = t > 0.99 ? s * side * 0.034 : 0; return v.add(p, v.add(v.mul(across, s * w), [0, drop, 0.010 * Math.cos(s * 2.6 + t * 5) - 0.010])); }, face = (t, s) => v.norm(v.cross(v.sub(at(Math.min(1, t), s + 0.05), at(Math.min(1, t), s - 0.05)), v.sub(at(Math.max(0, t - 0.03), s), at(Math.min(0.98, t + 0.03), s))));
  const C = [1, 1, 1], thick = 0.009; for (const f of [1, -1]) { const rows = []; for (let j = 0; j <= ROWS; j++) rows.push([-1, -0.5, 0, 0.5, 1].map(s => { const n = v.mul(face(j / ROWS, s), f); return S.point(v.add(at(j / ROWS, s), v.mul(n, thick * (Math.abs(s) === 1 ? 0.35 : 1))), v.add(n, v.mul(across, Math.abs(s) === 1 ? s * 0.8 : 0)), shade(C, 0.80 + 0.20 * Math.min(1, j / 3)), [s * wide(j / ROWS), j / ROWS * long]); })); for (let j = 0; j < ROWS; j++) for (let s = 0; s < 4; s++) S.quad(rows[j][s], rows[j][s + 1], rows[j + 1][s + 1], rows[j + 1][s]); }
  const stitch = (a, b, w = 0.0055) => { const y = v.norm(v.sub(b, a)), z = v.norm(v.cross(v.norm(v.cross(y, [0, 0, 1])), y)), x = v.cross(y, z); lump(T, v.mul(v.add(a, b), 0.5), [w, v.len(v.sub(b, a)) / 2, w * 0.8], YARN, { ax: [x, y, z], sides: 5, rows: 4 }); }, on = (t, s) => v.add(at(t, s), v.mul(face(t, s), thick + 0.002));
  for (const s of [-0.80, 0.80]) for (let j = 1; j < 9; j++) stitch(on(j / 9.6 - 0.030, s), on(j / 9.6 + 0.030, s)); for (const s of [-0.5, 0, 0.5]) stitch(on(0.945, s - 0.17), on(0.945, s + 0.17));
  const c = on(0.68, 0); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + 0.26, d = [Math.sin(a), Math.cos(a), 0]; stitch(v.add(c, v.mul(d, 0.007)), v.add(c, v.mul(d, 0.060)), 0.0095); } lump(T, c, [0.011, 0.011, 0.009], YARN, { sides: 5, rows: 3 });
  return { cloth: S.finish(), stitches: T.finish() };
}
/** A ribbon post: { wood, tie, tails: [two of { cloth, stitches }], leaves or snow }. The tails hang from SIZE.knot. */
export function ribbonShape(season, seed = 1) {
  const winter = season === 'winter', wood = new Shape(), tie = new Shape(), green = new Shape(), snow = winter ? new Shape() : null, r = rng(seed * 53 + 11), [, y, z] = SIZE.knot, C = [1, 1, 1];
  post(wood, SIZE.ribbon, { seed: seed + 20 }); foot(green, snow, season, r);
  // twice round the post, gathered in towards the knot
  for (const [up, lift, out] of [[0.030, 0.018, 0.118], [-0.028, -0.014, 0.122]]) { const pts = Array.from({ length: 20 }, (_, i) => { const a = i / 20 * TAU, c = Math.cos(a), s = Math.sin(a), k = out / Math.pow(Math.abs(c) ** 5 + Math.abs(s) ** 5, 0.2), near = Math.max(0, c) ** 3; return [s * k, y + up * (1 - 0.6 * near) + lift * s * 0.6, c * k]; }); rope(tie, pts, 0.040, 0.021, C, 8, true); }
  lump(tie, [0, y - 0.004, z + 0.012], [0.046, 0.058, 0.036], C, { sides: 12, rows: 7, tint: d => shade(C, 0.84 + 0.16 * d[2]) }); rope(tie, [[-0.030, y + 0.052, z + 0.020], [-0.012, y + 0.030, z + 0.046], [0.008, y - 0.006, z + 0.053], [0.024, y - 0.040, z + 0.036], [0.028, y - 0.062, z + 0.010]], 0.022, 0.012, C, 7);
  if (snow) lump(snow, [0, SIZE.ribbon - 0.02, 0], [0.128, 0.085, 0.128], [0.86, 0.89, 0.95], { sides: 12, rows: 4, from: -0.1, rough: 0.14, rand: r });
  return { wood: wood.finish(), tie: tie.finish(), tails: [tail(-1), tail(1)], ...(snow ? { snow: snow.finish() } : { leaves: green.finish() }) };
}
