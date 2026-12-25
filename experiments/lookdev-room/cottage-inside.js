// ARC-001, the inside of the player's cottage, bare: loft, stair, hearth, washroom, trim. From Serena's approved sheets in
// concept-art/places/: ARC-001-interior-r01 for the look, ARC-012-stair-clearance-r01 for the stair, FUR-018-dressing-nook-r01 for the
// cupboard, DEC-014 for the stained glass. Shapes only, in metres, measured the same way as cottage.js. Furniture is the next job.
//
// The sheets were drawn under a roof 1.7 m taller than the one she locked (e6dcd39). Under hers, a loft at +2.50 with the stair arriving
// where ARC-012 puts it leaves 1.05 m to stand in. So the loft is at LOFT.deck, its edge is a hand's width nearer the middle,
// and the stair's last flight climbs on toward the middle of the room, into a notch in the loft, before it arrives. WALK is every spot a
// 1.7 m doll has to stand on, and check.mjs measures the room over each one.
import { SIZE, OPENINGS, RING, wallAt, overhead, draw } from './cottage.js';
import { smooth } from './nest.js';
const { TAU, RAD, mix, clamp, ease, add, sub, dot, norm, cross, lerp, lin, hash, noise, seeded, fresh, grid, sweep, ball, lathe, HERE, to, inside, bar, round, outline, stone, casing, star, planks, grained, at, flat, Q, HONEY, STONE, BRASS, GOLD, IRON, ROSE } = draw;

const HERS = 1.70;                                                    // how tall the playable doll is
export const LOFT = { deck: 2.30, edge: -0.70, under: 2.12, rail: 1.0, strip: 0.70 };
const RISERS = 14, RISE = LOFT.deck / RISERS, LOWER = 7, FROM = 55, TURN = 88, IN = 2.65, WIDE = 0.75;
const FOOT = [2.62, -0.12], TOP = [1.24, -1.02], LONG = Math.hypot(TOP[0] - FOOT[0], TOP[1] - FOOT[1]), D = [(TOP[0] - FOOT[0]) / LONG, (TOP[1] - FOOT[1]) / LONG], P = [-D[1], D[0]], GO = LONG / 5;      // the upper flight: which way it climbs, and across it toward the back
const beside = (t, s) => [FOOT[0] + D[0] * t + P[0] * s, FOOT[1] + D[1] * t + P[1] * s];
const NEAR = beside(LONG, -WIDE / 2), FAR = beside(LONG, WIDE / 2), BACK = (() => { const t = (LOFT.edge - FAR[1]) / -D[1]; return [FAR[0] - D[0] * t, LOFT.edge]; })();      // the notch the flight arrives in
const inner = y => wallAt(y) - SIZE.thick, ring = (deg, r) => { const p = round(deg, r, 0); return [p[0], p[2]]; };
/** Where the loft's front edge runs, for a spot across the room. */
export const edgeAt = x => x < NEAR[0] || x > BACK[0] ? LOFT.edge : x < FAR[0] ? mix(NEAR[1], FAR[1], (x - NEAR[0]) / (FAR[0] - NEAR[0])) : mix(FAR[1], BACK[1], (x - FAR[0]) / (BACK[0] - FAR[0]));
const onDeck = (x, z) => z <= edgeAt(x);
// every step: its top, and its corners going round. The first two are its front edge
export const STEPS = [...Array(LOWER)].map((_, i) => { const w = (TURN - FROM) / LOWER, a = FROM + i * w, b = a + w, y = RISE * (i + 1), out = inner(y) + 0.02; return { y, P: [ring(a, IN), ring(a, out), ring(b, out), ring(b, IN)] }; })
  .concat([{ y: RISE * 8, P: [ring(TURN, IN), ring(TURN, inner(1.3) + 0.02), [inner(1.3) - 0.03, -0.36], beside(0, WIDE / 2 + 0.03), beside(0, -WIDE / 2 - 0.03)] }])
  .concat([...Array(5)].map((_, k) => ({ y: RISE * (9 + k), P: [beside(k * GO, -WIDE / 2), beside(k * GO, WIDE / 2), beside((k + 1) * GO, WIDE / 2), beside((k + 1) * GO, -WIDE / 2)] })));
const middle = P => { const n = P.length; return [P.reduce((s, p) => s + p[0], 0) / n, P.reduce((s, p) => s + p[1], 0) / n]; };
/** Everywhere she stands on the way up and along the rail: what it is, x, height, z. */
export const WALK = STEPS.map((s, i) => { const [x, z] = i < LOWER ? ring(FROM + (i + 0.5) * (TURN - FROM) / LOWER, 3.0) : middle(s.P); return { at: 'step ' + (i + 1), x, y: s.y, z }; })
  .concat([{ at: 'arriving', x: beside(LONG + 0.18, 0)[0], y: LOFT.deck, z: beside(LONG + 0.18, 0)[1] }], [0.8, 0.4, 0, -0.4, -0.8, -1.2].map(x => ({ at: `the rail walk, ${x} m across`, x, y: LOFT.deck, z: LOFT.edge - LOFT.strip / 2 })));
export const headroom = () => WALK.map(w => ({ ...w, room: overhead(w.x, w.z) - w.y })), TALL = HERS;

// ---------- small joinery ----------
// a quieter grain for the broad faces, treads most of all
const calm = (l, t, s) => lerp(lerp(HONEY[1], HONEY[2], 0.62), grained(l, t, s), 0.45);
const deep = (k, s) => (l, t) => grained(l, t, s).map(v => v * k);
const BEAM = 0.80, post = (o, x, z, y0, h, r, dye = 1, s = 0) => { const c = k => HONEY[2].map((v, i) => mix(HONEY[1][i], v, 0.55) * k * dye * (0.92 + 0.16 * hash(x * 9 + s, z * 7))); lathe(o, [[r * 0.80, 0], [r * 0.80, 0.10], [r * 0.52, 0.13], [r, 0.24], [r * 0.92, 0.36], [r * 0.50, 0.56], [r * 0.82, 0.62], [r * 0.52, 0.70], [r * 0.80, 0.86], [r * 0.80, 1]].map(([a, v], i) => [a, y0 + v * h, c([0.9, 1, 0.72, 1.05, 1, 0.80, 1.04, 0.78, 1, 0.9][i])]), 7, [x, z]); };      // a turned baluster
const newel = (o, x, z, y0, h) => { const c = k => HONEY[1].map((v, i) => mix(v, HONEY[2][i], 0.45) * k), r = 0.052; lathe(o, [[r, 0], [r, 0.30], [r * 0.7, 0.33], [r * 1.05, 0.40], [r, 0.62], [r * 0.7, 0.68], [r * 1.05, 0.72], [r * 1.05, 0.95], [r * 1.25, 0.965], [r * 1.25, 0.99], [r * 0.5, 1]].map(([a, v], i) => [a, y0 + v * h, c([0.8, 1, 0.7, 1, 1, 0.72, 1, 1, 1.1, 1.1, 0.7][i])]), 9, [x, z]); ball(o, [x, y0 + h + 0.05, z], 0.066, c(1.12), 6); };
const rod = (o, A, w, h, s, k = 1) => bar(o, A, w, h, deep(k, s), { around: 10, square: 0.6 }), dots = (A, B, gap) => { const l = Math.hypot(B[0] - A[0], B[2] - A[2]), n = Math.max(1, Math.round(l / gap)); return [...Array(n)].map((_, i) => lerp(A, B, (i + 0.5) / n)); };
// a flat piece of wood with any outline seen from above, its edges eased
function slab(o, P, y, thick, s, k = 1, lip = 0.012) {
  const m = middle(P), E = []; P.forEach((a, i) => { const b = P[(i + 1) % P.length], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.22)); for (let j = 0; j < n; j++) E.push([mix(a[0], b[0], j / n), mix(a[1], b[1], j / n)]); }); E.push(E[0]);
  const way = norm([P[1][0] - P[0][0], 0, P[1][1] - P[0][1]]), rows = [[1, y], [0, y], [0, y - lip], [0, y - thick]];
  grid(o, 3, E.length - 1, (j, i) => { const [v, h] = rows[j], e = E[i], d = Math.hypot(e[0] - m[0], e[1] - m[1]), q = j === 1 ? (d - lip) / d : 1, x = v ? m[0] : m[0] + (e[0] - m[0]) * q, z = v ? m[1] : m[1] + (e[1] - m[1]) * q, l = x * way[0] + z * way[2], w = -x * way[2] + z * way[0]; return { p: [x, h, z], uv: j < 2 ? [l, w] : [l, w + h], c: calm(l, w * 9, s).map(c => c * k * [1.02, 1.04, 0.92, 0.66][j]) }; }, (q, j) => j < 1 ? [0, 1, 0] : [q[0] - m[0], j === 1 ? 0.3 : 0, q[2] - m[1]]);
}
const wallArc = (o, y, from, to_, w, h, s, out = 0.02) => { const n = Math.max(2, Math.round((to_ - from) / 4)); sweep(o, [...Array(n + 1)].map((_, i) => { const d = mix(from, to_, i / n); return { p: round(d, inner(y) - out, y), s: round(d, 1, 0), u: [0, 1, 0], a: w, b: h }; }), { around: 8, square: 0.45, colour: deep(1, s), caps: HONEY[1] }); };

// ---------- the loft ----------
/** The deck's boards, running side to side across its joists, and the pale ceiling they make underneath. */
export function deck() {
  const o = fresh(), N = 64, X = i => { const k = i / N * 2 - 1; return Math.sin(k * Math.PI / 2 * 0.93) / Math.sin(Math.PI / 2 * 0.93) * 3.36; }, back = x => -Math.sqrt(Math.max(0, inner(LOFT.deck) ** 2 - x * x)) + 0.005;
  for (const [y, up, k] of [[LOFT.deck, 1, 1], [LOFT.deck - 0.035, -1, 0.62]]) grid(o, 10, N, (j, i) => { const x = X(i), z = mix(edgeAt(x), Math.min(back(x), edgeAt(x) - 0.001), j / 10); return { p: [x, y, z], uv: [x, z], c: [1, 1, 1].map(v => v * k * mix(1, 0.70, ease(2.7, 3.45, Math.hypot(x, z)))) }; }, () => [0, up, 0]);
  return smooth(o);
}
/** What carries it, and the rail along its edge. The rail comes down at each end with the slope of the roof. */
export function loft() {
  const o = fresh(), y = LOFT.deck - 0.095, X = Math.sqrt(inner(2.2) ** 2 - LOFT.edge ** 2) - 0.01, L = [-X, LOFT.edge], R = [X, LOFT.edge]; let s = 200;
  for (const [a, b] of [[L, NEAR], [NEAR, FAR], [FAR, BACK], [BACK, R]]) { const n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.4)); rod(o, [...Array(n + 1)].map((_, i) => { const q = lerp([a[0], y, a[1]], [b[0], y, b[1]], i / n); return q; }), 0.060, 0.098, s++, 0.94); }
  for (let x = -3.0; x < 3.1; x += 0.5) { const z0 = edgeAt(x) - 0.05, z1 = -Math.sqrt(Math.max(0, inner(2.2) ** 2 - x * x)); if (z0 - z1 > 0.3) rod(o, [z0, mix(z0, z1, 0.5), z1].map(z => [x, LOFT.under + 0.072, z]), 0.052, 0.072, s++, BEAM * 0.9); }
  // the two curved brackets that hold the edge at the wall. No posts
  for (const k of [-1, 1]) for (const z of [LOFT.edge]) { const A = [...Array(9)].map((_, i) => { const t = i / 8 * Math.PI / 2, y = mix(1.36, 2.10, Math.sin(t)); return [k * (X - 0.70 * (1 - Math.cos(t)) ** 0.9), y, z]; }); rod(o, A, 0.060, 0.075, s++, BEAM); rod(o, [[k * (X + 0.02), 1.26, z], [k * (X + 0.02), 1.70, z], [k * (X - 0.02), 2.1, z]], 0.060, 0.05, s++, BEAM); }
  const top = (x, z) => Math.min(LOFT.deck + LOFT.rail, overhead(x, z) - 0.10), run = (A, B, gap = 0.29) => { const a = [A[0], 0, A[1]], b = [B[0], 0, B[1]], n = Math.max(2, Math.round(Math.hypot(B[0] - A[0], B[1] - A[1]) / 0.3)), l = [...Array(n + 1)].map((_, i) => lerp(a, b, i / n)); rod(o, l.map(p => [p[0], top(p[0], p[2]), p[2]]), 0.042, 0.032, s++, 1.05); rod(o, l.map(p => [p[0], LOFT.deck + 0.075, p[2]]), 0.026, 0.020, s++); for (const p of dots(a, b, gap)) post(o, p[0], p[2], LOFT.deck + 0.09, top(p[0], p[2]) - LOFT.deck - 0.11, 0.040); };
  const e = 0.03, l = [-X + 0.10, LOFT.edge - e], n = [NEAR[0] - 0.05, LOFT.edge - e], f = [FAR[0] + 0.045, FAR[1] - 0.035], b = [BACK[0] + 0.02, LOFT.edge - e - 0.01], r = [X - 0.10, LOFT.edge - e]; run(l, n); run(f, b); run(b, r);
  for (const [q, h] of [[n, 1.0], [f, 1.0], [b, 1.0], [[-2.42, l[1]], 1.0]]) newel(o, q[0], q[1], LOFT.deck - 0.02, Math.min(h, top(q[0], q[1]) - LOFT.deck) + 0.05);
  return smooth(o);
}

// ---------- the stair ----------
// a rail's line over the steps: along the lower run's open side, round the turn, and up either side of the upper flight
const nose = i => i < LOWER ? STEPS[i].P[0] : STEPS[i].P[0], up = t => RISE * (8 + t / GO);
export const CUPBOARD = { from: 70, to: 80, w: 0.23 };
// how high it is at x across it: it comes down with the stair, toward the foot
const under = x => 0.46 + 0.34 * (CUPBOARD.w - x) / 2 / CUPBOARD.w;
export function stair() {
  const o = fresh(); let s = 300;
  STEPS.forEach((q, i) => {
    const [a, b] = q.P, c = q.P[2], f = norm([a[0] - q.P[q.P.length - 1][0], 0, a[1] - q.P[q.P.length - 1][1]]), n = i === LOWER ? norm([-(b[1] - a[1]), 0, b[0] - a[0]]) : f, k = dot(n, [a[0] - middle(q.P)[0], 0, a[1] - middle(q.P)[1]]) < 0 ? -1 : 1, lip = 0.028 * k, out = [n[0] * lip, n[2] * lip], open = i < LOWER ? norm([-a[0], 0, -a[1]]) : [0, 0, 0];      // each tread leans out a little over the one below, and over the open side
    const T = q.P.map((p, j) => j < 2 ? [p[0] + out[0] + (j ? 0 : open[0] * 0.03), p[1] + out[1] + (j ? 0 : open[2] * 0.03)] : j === q.P.length - 1 ? [p[0] + open[0] * 0.03, p[1] + open[2] * 0.03] : p); slab(o, T, q.y, 0.042, s++, 0.98 + 0.08 * hash(i, 5));
    grid(o, 1, 4, (j, m) => { const p = lerp([...a, 0], [...b, 0], i > LOWER ? 0.04 + 0.92 * m / 4 : m / 4), y = j ? q.y - 0.02 : q.y - RISE - 0.01; return { p: [p[0], y, p[1]], uv: [m * 0.2, y], c: calm(m * 0.2 + i, j * 2, 9).map(v => v * mix(0.86, 0.62, j)) }; }, () => n.map(v => v * k));
  });
  // the upper flight's two stringers, and the boards that close it underneath
  for (const w of [-1, 1]) rod(o, [...Array(6)].map((_, i) => { const t = mix(-0.02, LONG - 0.02, i / 5), [x, z] = beside(t, w * (WIDE / 2 - 0.005)); return [x, up(t) - 0.035, z]; }), 0.028, 0.125, s++, 0.90);
  grid(o, 4, 2, (j, i) => { const t = mix(0, LONG, j / 4), [x, z] = beside(t, (i - 1) * (WIDE / 2 - 0.02)); return { p: [x, up(t) - 0.13, z], uv: [t, i * 0.3], c: HONEY[1].map(v => v * 0.55) }; }, () => [0, -1, 0]);
  { const q = STEPS[LOWER]; slab(o, q.P, q.y - 0.045, 0.16, s++, 0.72, 0.03); }
  // rails. The foot, the two at the turn, and the loft's own newels at the top
  const H = 0.90, foot = ring(FROM + 0.6, IN + 0.045), front = beside(-0.02, -WIDE / 2 + 0.035), back = beside(0.0, WIDE / 2 - 0.035), hand = (P, k) => rod(o, P, 0.040, 0.030, k, 1.05);
  newel(o, foot[0], foot[1], 0, RISE + H + 0.02); newel(o, front[0], front[1], RISE * 6.5, RISE * 1.9 + H + 0.04); newel(o, back[0], back[1], RISE * 8 - 0.02, H + 0.10);
  hand([...Array(10)].map((_, i) => { const u = i / 9, d = mix(FROM + 0.6, TURN - 0.5, u), p = ring(d, IN + 0.045); return [p[0], RISE * (1 + u * LOWER) + H, p[1]]; }).concat([[front[0], RISE * 8.3 + H, front[1]]]), s++);
  for (let i = 0; i < LOWER * 2; i++) { const u = (i + 0.7) / (LOWER * 2), p = ring(mix(FROM, TURN, u), IN + 0.045), y = STEPS[Math.min(LOWER - 1, Math.floor(u * LOWER))].y; post(o, p[0], p[1], y, RISE * (1 + u * LOWER) + H - y - 0.02, 0.027, 1, i); }
  for (const [w, q] of [[-1, front], [1, back]]) { const line = t => { const [x, z] = beside(t, w * (WIDE / 2 - 0.035)); return [x, up(t) + RISE * 0.6 + H, z]; }, end = w < 0 ? [NEAR[0] - 0.05, LOFT.deck + LOFT.rail - 0.02, LOFT.edge - 0.03] : [FAR[0] + 0.045, LOFT.deck + LOFT.rail - 0.02, FAR[1] - 0.035]; hand([line(0.0), line(LONG * 0.35), line(LONG * 0.7), lerp(line(LONG), end, 0.6), end], s++); for (let i = 0; i < 10; i++) { const t = (i + 0.5) / 10 * LONG, [x, z] = beside(t, w * (WIDE / 2 - 0.035)), y = STEPS[8 + Math.floor(i / 2)].y; post(o, x, z, y, line(t)[1] - y - 0.02, 0.026, 1, i); } }
  { const w = [inner(2) - 0.05, -0.37], a = [...back]; hand([[a[0], RISE * 8 + H, a[1]], [w[0], RISE * 8 + H, w[1]]], s++); for (const p of dots([a[0], 0, a[1]], [w[0], 0, w[1]], 0.16)) post(o, p[0], p[2], RISE * 8, H - 0.02, 0.026); }
  // the cupboard in its low end (FUR-018): its frame, and inside, honey boards, a low shelf, and a rail with two bare hangers
  { const F = nook(), w = CUPBOARD.w, D0 = -0.46, e = [[-w - 0.015, 0.012], [w + 0.015, 0.012], [w + 0.015, under(w) + 0.018], [-w - 0.015, under(-w) + 0.018]]; e.forEach((p, i) => { const q = e[(i + 1) % 4]; rod(o, [p, lerp([...p, 0], [...q, 0], 0.5), q].map(v => to(F, [v[0], v[1], 0.006])), 0.022, 0.020, s++, 0.86); });
    const wall = (rows, cols, at, out, k) => grid(o, rows, cols, (j, i) => { const [x, y, z] = at(i / cols, j / rows); return { p: to(F, [x, y, z]), uv: [y + x, z], c: calm(x * 2 + z, y * 5, s).map(c => c * k * mix(0.62, 1, ease(D0, 0, z))) }; }, () => out);
    for (const k of [-1, 1]) wall(3, 4, (u, v) => [k * w, mix(0.012, under(k * w), v), mix(D0, 0, u)], F.x.map(v => -v * k), 0.80); wall(4, 6, (u, v) => { const x = mix(-w, w, u); return [x, mix(0.012, under(x), v), D0]; }, F.z, 1.0); wall(3, 4, (u, v) => { const x = mix(-w, w, v); return [x, under(x), mix(D0, 0, u)]; }, [0, -1, 0], 0.55); wall(3, 4, (u, v) => [mix(-w, w, v), 0.014, mix(D0, 0, u)], [0, 1, 0], 0.9);
    bar(o, [-w, 0, w].map(x => to(F, [x, 0.145, D0 / 2 - 0.02])), 0.185, 0.012, deep(1.05, s++), { first: F.y }); const y = 0.60; rod(o, [-w, -0.08, 0.055].map(x => to(F, [x, y, -0.20])), 0.010, 0.010, s++, 1.1);
    for (const [x, t] of [[-0.155, 0.35], [-0.035, 0.12]]) { const G = { o: to(F, [x, y, -0.20]), x: norm(add(F.x.map(v => v * Math.cos(t)), F.z, Math.sin(t))), y: F.y, z: norm(add(F.z.map(v => v * Math.cos(t)), F.x, -Math.sin(t))) }; sweep(o, draw.along(draw.curve([[-0.012, 0.006, 0], [0, 0.017, 0], [0.012, 0.006, 0], [0.004, -0.016, 0], [0, -0.034, 0]], 10).map(p => to(G, p)), 0.0035), { around: 5, colour: () => BRASS }); rod(o, [[-0.056, -0.066, 0], [-0.03, -0.044, 0], [0, -0.034, 0], [0.03, -0.044, 0], [0.056, -0.066, 0]].map(p => to(G, p)), 0.006, 0.008, s++, 1.15); } }
  return smooth(o);
}
const nook = () => { const d = (CUPBOARD.from + CUPBOARD.to) / 2, p = ring(d, IN + 0.02), a = d * RAD; return { o: [p[0], 0, p[1]], x: [-Math.cos(a), 0, Math.sin(a)], y: [0, 1, 0], z: [-Math.sin(a), 0, -Math.cos(a)] }; };
const GLASS = [-0.018, 0.335], LEAF = { ...HERE, o: [CUPBOARD.w, 0, 0] };
export const NOOK_HINGE = { ...nook(), at: to(nook(), [-CUPBOARD.w, 0, 0.014]), swing: -142 };      // hung on its tall side, it opens out into the room
/** The cupboard's door, from its hinge: planks cut to the slope of the stair, a wooden turn latch, and the mirror's back boards. */
export function nookDoor() {
  const o = fresh(), F = LEAF, w = CUPBOARD.w - 0.006, high = x => under(x) - 0.010, y0 = 0.030; for (let b = 0; b < 4; b++) grid(o, 6, 6, (j, i) => { const v = [0, 0.05, 0.13, 0.5, 0.87, 0.95, 1][i], x = mix(-w, w, (b + v) / 4), y = mix(y0, high(x), j / 6), g = 1 - ease(0, 0.10, Math.min(v, 1 - v)); return { p: to(F, [x, y, 0.016 - 0.008 * g]), uv: [y, x], c: grained(y + b * 3, x * 30, b).map(c => c * mix(1.02, 0.45, g)) }; }, () => F.z);
  grid(o, 4, 4, (j, i) => { const x = mix(-w, w, i / 4), y = mix(y0, high(x), j / 4); return { p: to(F, [x, y, -0.012]), uv: [y, x], c: calm(y, x * 20, 9).map(c => c * 0.9) }; }, () => F.z.map(v => -v)); const E = [[-w, y0], [w, y0], [w, high(w)], [-w, high(-w)], [-w, y0]]; for (let i = 0; i < 4; i++) grid(o, 1, 2, (j, n) => { const p = lerp([...E[i], 0], [...E[i + 1], 0], n / 2); return { p: to(F, [p[0], p[1], j ? 0.010 : -0.012]), uv: [n * 0.2, j * 0.03], c: HONEY[1].map(c => c * 0.8) }; }, () => { const d = sub([...E[i + 1], 0], [...E[i], 0]); return to({ ...F, o: [0, 0, 0] }, [d[1], -d[0], 0]); });
  for (const y of [0.12, 0.42]) bar(o, [-w + 0.03, 0, w - 0.03].map(x => to(F, [x, y, -0.020])), 0.010, 0.026, deep(0.95, 330 + y), { first: F.y });
  rod(o, [[0.215, 0.27, 0.030], [0.180, 0.27, 0.036], [0.145, 0.27, 0.030]].map(p => to(F, p)), 0.012, 0.014, 335, 0.7); return smooth(o);
}
/** What shines on it: the round mirror, its painted rim of flowers, two hinges and the knob. */
export function nookMirror() {
  const o = fresh(), F = inside(LEAF, GLASS[0], GLASS[1], 0.020), R = 0.200, pale = lin('#d9dee3'), ringOf = (r, a, b, z, dye, n = 32) => sweep(o, [...Array(n + 1)].map((_, i) => { const t = i / n * TAU, d = [Math.cos(t), Math.sin(t)]; return { p: to(F, [d[0] * r, d[1] * r, z]), s: add(F.x.map(v => v * d[0]), F.y, d[1]), u: F.z, a, b }; }), { around: 7, colour: () => dye });
  grid(o, 3, 32, (j, i) => { const r = R * 0.86 * j / 3, t = i / 32 * TAU; return { p: to(F, [Math.cos(t) * r, Math.sin(t) * r, 0.006]), uv: [Math.cos(t) * r, Math.sin(t) * r], c: pale.map(v => v * mix(1.05, 0.72, j / 3) * (0.94 + 0.12 * ease(-0.1, 0.1, Math.sin(t + 0.8) * r))) }; }, () => F.z); ringOf(R * 0.93, 0.024, 0.017, 0.008, lin('#e9c9a6'));
  for (let i = 0; i < 12; i++) { const t = i / 12 * TAU, c = [Math.cos(t) * R * 0.93, Math.sin(t) * R * 0.93, 0.026], dye = [ROSE, lin('#a99bc9'), lin('#d49a9c')][i % 3]; for (let k = 0; k < 5; k++) { const a = k / 5 * TAU + i; ball(o, to(F, [c[0] + Math.cos(a) * 0.012, c[1] + Math.sin(a) * 0.012, c[2]]), 0.0085, dye, 3); } ball(o, to(F, add(c, [0, 0, 0.004])), 0.006, GOLD, 3); }
  ball(o, to(LEAF, [0.195, 0.19, 0.034]), 0.015, BRASS, 5); for (const y of [0.13, 0.62]) bar(o, [y - 0.03, y, y + 0.03].map(v => [0.006, v, 0.014]), 0.008, 0.008, BRASS, { first: [1, 0, 0] }); return smooth(o);
}
/** Every bit of metal indoors that stays put. */
export function metal() {
  const o = fresh();
  // the iron fireback, arched, at the back of the inglenook
  { const F = breast(), z = -HEARTH.deep + 0.085, q = { kind: 'arch', w: 0.92, h: 0.86 }, E = [...outline(q, 0, 32), [0.3, 0], [0, 0], [-0.3, 0], outline(q, 0, 32)[0]], k = lin('#5c4a42'); grid(o, 2, E.length - 1, (j, i) => { const v = [0, 0.86, 1][j]; return { p: to(F, [E[i][0] * v, 0.10 + mix(0.36, E[i][1], v), z + [0.02, 0.02, 0][j]]), uv: [E[i][0] * v, E[i][1] * v], c: k.map(c => c * [1, 1.1, 0.7][j]) }; }, () => F.z); star(o, inside(F, 0, 0.56, z + 0.018), 0.13, k.map(v => v * 1.5), 0.018); }
  return smooth(o);
}

// ---------- the hearth ----------
// dead centre between the dormers, as ARC-001-interior-r01 paints it (its plan says 172 degrees)
export const HEARTH = { at: 180, r: 2.76, deep: 0.56, open: 1.44, pier: 0.34, high: 1.36, lintel: 0.27, flue: 0.64, slab: [2.16, 0.72] };
const breast = () => { const a = HEARTH.at * RAD; return { o: round(HEARTH.at, HEARTH.r, 0), x: [-Math.cos(a), 0, Math.sin(a)], y: [0, 1, 0], z: [-Math.sin(a), 0, -Math.cos(a)] }; };
const sideways = (F, x, z, k) => ({ o: to(F, [x, 0, z]), x: F.z.map(v => -v * k), y: F.y, z: F.x.map(v => v * k) });
/** The fieldstone inglenook under the loft, the slab in front of it, and the breast going up through the deck to the roof. */
export function hearth() {
  const o = fresh(), F = breast(), r = seeded(19), { open, pier, high, deep: DP, flue, slab: [sw, sd] } = HEARTH; let seed = 900; const w = open / 2, dark = lin('#8a6a55');
  const lay = (F, x0, x1, y0, y1, z, size, opt = {}) => { let y = y0, row = 0; while (y < y1 - 0.05) { const h = Math.min(size * (0.86 + 0.3 * r()), y1 - y < size * 1.4 ? y1 - y : 9), lim = opt.top ? opt.top : null; let x = x0 - (row % 2) * size * 0.5 * r(); while (x < x1 - 0.03) { let l = size * (0.95 + 0.75 * r()); if (x1 - x - l < size * 0.5) l = x1 - x; const a = Math.max(x, x0), b = Math.min(x1, x + l), m = (a + b) / 2, t = lim ? Math.min(h, lim(m) - y) : h; if (b - a > 0.05 && t > 0.09) stone(o, inside(F, m, y + t / 2, z, 0.10 * (r() - 0.5)), [(b - a) / 2 * 1.10, t / 2 * 1.12, opt.fat || 0.10], { seed: seed++, fat: 0.48 + 0.16 * r(), rough: 0.07, n: opt.n || 3, dye: opt.dye && opt.dye() }); x += l; } y += h; row++; } };
  // piers: their fronts, the cheeks you see inside, and the outer side that faces the kitchen
  for (const s of [-1, 1]) { lay(F, s > 0 ? w : -w - pier, s > 0 ? w + pier : -w, 0, high + 0.08, -0.09, 0.25, { fat: 0.12 }); lay(sideways(F, s * (w + 0.02), -DP / 2 - 0.02, -s), -DP / 2 + 0.05, DP / 2 - 0.06, 0, high + 0.05, -0.05, 0.27, { fat: 0.09, dye: () => STONE[Math.floor(r() * STONE.length)].map(v => v * 0.74) }); }
  for (const s of [-1, 1]) lay(sideways(F, s * (w + pier - 0.02), -DP / 2 - 0.02, s), -DP / 2 - 0.05, DP / 2 - 0.06, 0, high + HEARTH.lintel - 0.03, -0.05, 0.27, { fat: 0.09 });
  lay(F, -w, w, 0, high + 0.05, -DP - 0.02, 0.27, { fat: 0.09, n: 3, dye: () => STONE[Math.floor(r() * STONE.length)].map(v => v * 0.34) });
  // the hood: it draws in from the mantel to the width of the breast, and goes up into the loft
  { const y0 = high + HEARTH.lintel - 0.02, y1 = LOFT.under + 0.04, n = 2, step = (y1 - y0) / n; for (let k = 0; k < n; k++) { const x = mix(w + pier - 0.06, flue + 0.02, (k + 0.6) / n); lay(F, -x, x, y0 + step * k, y0 + step * (k + 1), -0.10, step * 0.99, { fat: 0.11 }); for (const s of [-1, 1]) lay(sideways(F, s * (x - 0.02), -DP / 2 - 0.06, s), -DP / 2, DP / 2 - 0.02, y0 + step * k, y0 + step * (k + 1), -0.04, step * 0.99, { fat: 0.09 }); } }
  // a dark plane behind every stone, so no light shows between them
  const block = (x0, x1, y0, y1, z0, z1, k) => { const C = [[x0, z0], [x1, z0], [x1, z1], [x0, z1], [x0, z0]], c = [(x0 + x1) / 2, (z0 + z1) / 2]; for (let i = 0; i < 4; i++) grid(o, 1, 1, (j, n) => ({ p: to(F, [C[i + n][0], j ? y1 : y0, C[i + n][1]]), uv: [n, j], c: dark.map(v => v * k) }), () => sub(to(F, [(C[i][0] + C[i + 1][0]) / 2, 0, (C[i][1] + C[i + 1][1]) / 2]), to(F, [c[0], 0, c[1]]))); }, W = w + pier, lid = high + HEARTH.lintel - 0.05;
  for (const s of [-1, 1]) block(Math.min(s * (w + 0.05), s * (W - 0.05)), Math.max(s * (w + 0.05), s * (W - 0.05)), 0, lid, -DP - 0.10, -0.10, 0.34); block(-w - 0.06, w + 0.06, 0, lid, -DP - 0.20, -DP - 0.05, 0.20); block(-flue, flue, high + 0.1, LOFT.under + 0.05, -DP, -0.16, 0.4); grid(o, 1, 1, (j, i) => ({ p: to(F, [(i * 2 - 1) * W, high + HEARTH.lintel - 0.03, -DP * j]), uv: [i, j], c: dark }), () => [0, 1, 0]);
  grid(o, 1, 1, (j, i) => ({ p: to(F, [(i * 2 - 1) * w, high + 0.05, -DP * j]), uv: [i, j], c: dark.map(v => v * 0.25) }), () => [0, -1, 0]); grid(o, 1, 6, (j, i) => ({ p: to(F, [(i / 3 - 1) * w, 0.022, -DP * j - 0.02]), uv: [i * 0.3, j * 0.6], c: dark.map(v => v * mix(1.0, 0.55, j)) }), () => [0, 1, 0]);
  // one worn slab, a finger above the floor
  stone(o, { o: to(F, [0, 0.012, sd / 2 - 0.10]), x: F.x, y: F.z, z: [0, 1, 0] }, [sw / 2 * 1.04, sd / 2 * 1.04, 0.050], { seed: 77, fat: 0.30, n: 9, rough: 0.012, dye: STONE[4] });
  // the breast upstairs. It stops just under the roof, and slopes with it, so the roof can lift away
  const top = (x, z) => { const p = to(F, [x, 0, z]); return overhead(p[0], p[2]) - 0.01; }, y0 = LOFT.deck - 0.02, z0 = -0.02; lay(F, -flue, flue, y0, 9, z0, 0.25, { fat: 0.11, top: x => top(x, z0 - 0.02) }); for (const s of [-1, 1]) lay(sideways(F, s * (flue - 0.02), -DP / 2, s), -DP / 2 + 0.02, DP / 2, y0, 9, -0.04, 0.25, { fat: 0.09, top: q => top(s * flue, -DP / 2 - s * q) });
  grid(o, 4, 6, (j, i) => { const x = (i / 3 - 1) * (flue + 0.03), z = mix(0.02, -DP, j / 4), hole = i > 1 && i < 5 && j > 0 && j < 4, p = to(F, [x, top(x, z) - (hole ? 0.10 : 0.05), z]), k = Math.min(1, (inner(3) - 0.03) / Math.hypot(p[0], p[2])); return { p: [p[0] * k, p[1], p[2] * k], uv: [x, z], c: STONE[1].map(v => v * (hole ? 0.12 : 0.62)) }; }, () => [0, 1, 0]); block(-flue + 0.06, flue - 0.06, y0, top(flue, -DP + 0.20) - 0.06, -DP + 0.20, -0.08, 0.5);
  return smooth(o);
}
/** The honey beam over the fire, thick as a man's thigh, and the collar where the breast comes through the boards. */
export function lintel() {
  const o = fresh(), F = breast(), W = HEARTH.open / 2 + HEARTH.pier + 0.09, y = HEARTH.high + HEARTH.lintel / 2; bar(o, [...Array(7)].map((_, i) => to(F, [mix(-W, W, i / 6), y + 0.012 * Math.sin(i * 1.7), 0.055])), 0.190, HEARTH.lintel / 2, deep(0.92, 411), { around: 14, square: 0.42 });
  const f = HEARTH.flue + 0.07; for (const [a, b] of [[[-f, 0.12], [f, 0.12]], [[-f, 0.12], [-f, -0.5]], [[f, 0.12], [f, -0.5]]]) rod(o, [a, lerp([...a, 0], [...b, 0], 0.5), b].map(p => to(F, [p[0], LOFT.deck + 0.012, p[1]])), 0.035, 0.020, 420 + a[0]);
  return smooth(o);
}

// ---------- the washroom's curved wall ----------
export const WASH = { from: 118, to: 148, r: 2.15 }, DOOR = { at: 137.4, w: 0.68, h: 1.79 };
const washroom = () => { const p = ring(DOOR.at, WASH.r * Math.cos(Math.asin(DOOR.w / 2 / WASH.r)) + 0.01), a = DOOR.at * RAD; return { o: [p[0], 0, p[1]], x: [-Math.cos(a), 0, Math.sin(a)], y: [0, 1, 0], z: [-Math.sin(a), 0, -Math.cos(a)] }; };
export const WASH_HINGE = { ...washroom(), at: to(washroom(), [-DOOR.w / 2, 0, 0]), swing: 78 };      // it opens into the washroom, off its left edge
// under the loft the wall goes up to the boards. Where its corner stands under the stair, it stops at the stair's underside
const below = (x, z) => { if (onDeck(x, z)) return LOFT.under + 0.10; const t = (x - FOOT[0]) * D[0] + (z - FOOT[1]) * D[1]; return Math.min(LOFT.under + 0.10, up(clamp(t, 0, LONG)) - 0.11); };
/** Cream felt over a timber frame, and the cream that fills in under the stair's lower run. */
export function plaster() {
  const o = fresh(), { from, to: end, r } = WASH, half = Math.asin((DOOR.w / 2 + 0.02) / r) / RAD, path = []; for (let i = 0; i <= 8; i++) path.push([from, mix(inner(1.2), r, i / 8)]); const N = 60; for (let i = 1; i <= N; i++) path.push([mix(from, end, i / N), r]); for (let i = 1; i <= 8; i++) path.push([end, mix(r, inner(1.2), i / 8)]);
  const M = 60, rows = j => j / M, doorway = (d, R, y) => Math.abs(d - DOOR.at) < half + 0.7 && Math.abs(R - r) < 0.01 && y < 0.03 + (DOOR.h - DOOR.w / 2) + Math.sqrt(Math.max(0, 1 - ((d - DOOR.at) / (half + 0.7)) ** 2)) * DOOR.w / 2;
  for (const side of [0, 1]) { const f = o.pos.length / 3, pt = i => { const [d, R] = path[i], [x, z] = ring(d, R); if (!side) return [x, z]; const c = ring((from + end) / 2, 2.75), l = Math.hypot(c[0] - x, c[1] - z) || 1; return [x + (c[0] - x) / l * 0.075, z + (c[1] - z) / l * 0.075]; };
    for (let j = 0; j <= M; j++) for (let i = 0; i < path.length; i++) { const [x, z] = pt(i), y = rows(j) * below(x, z), k = (side ? 0.72 : 1) * mix(0.84, 1, ease(0, 0.4, y)) * mix(1, 0.72, ease(1.5, 2.2, y)); o.pos.push(x, y, z); o.uv.push(i * 0.11, y); o.col.push(k, k * 0.985, k * 0.95, 1); }
    const W = path.length; for (let j = 0; j < M; j++) for (let i = 0; i < W - 1; i++) { const d = (path[i][0] + path[i + 1][0]) / 2, R = Math.min(path[i][1], path[i + 1][1]) === r && path[i][1] === path[i + 1][1] ? r : 9, y = (rows(j) + rows(j + 1)) / 2 * below(...pt(i)); if (doorway(d, R, y)) continue; const a = f + j * W + i, b = a + W; if (side) o.idx.push(a, a + 1, b, a + 1, b + 1, b); else o.idx.push(a, b, a + 1, a + 1, b, b + 1); } }
  // under the stair: one smooth face, sloping with the steps, and the end that closes it
  const n = 26, low = d => RISE * ((d - FROM) / (TURN - FROM) * LOWER + 1) - 0.05, face = (d, R, y, k) => { const p = round(d, R, y); return { p, uv: [d * RAD * R, y], c: [k, k * 0.985, k * 0.95] }; };
  { const top = d => STEPS[Math.min(LOWER - 1, Math.floor((d - FROM) / (TURN - FROM) * LOWER * 0.9999))].y - 0.03, mid = (CUPBOARD.from + CUPBOARD.to) / 2, side = Math.asin((CUPBOARD.w + 0.01) / (IN + 0.02)) / RAD, foot = d => under((IN + 0.02) * Math.sin((mid - d) * RAD)) + 0.01;
    for (const [a, b, low, c] of [[FROM + 0.4, mid - side, () => 0, 12], [mid - side, mid + side, foot, 10], [mid + side, TURN, () => 0, 8]]) grid(o, 6, c, (j, i) => { const d = mix(a, b, i / c), y = mix(Math.min(low(d), top(d)), top(d), j / 6); return face(d, IN + 0.02, y, mix(0.82, 1, clamp(y / 0.6))); }, m => [-m[0], 0, -m[2]]); }
  grid(o, 4, 3, (j, i) => { const d = TURN - 1.5, p = round(d, mix(IN + 0.02, inner(0.8), i / 3), low(d) * j / 4 * 0.95); return { p, uv: [i * 0.28, j * 0.28], c: [0.80, 0.785, 0.75] }; }, () => [0, 0, -1]);
  return smooth(o);
}
/** The rose door, from its hinge: it hangs away to the right, and 0 is the hinge. */
export function washDoor() { const o = fresh(); planks(o, { ...HERE, o: [0.012, 0.02, -0.01] }, { w: DOOR.w - 0.024, h: DOOR.h - 0.035, rise: DOOR.w / 2 - 0.012, B: 5, thick: 0.055, dye: lin('#c96872'), seed: 60 });      // its iron hinges and latch hang on it
  bar(o, [0.98, 1.02, 1.06].map(y => [DOOR.w - 0.11, y, 0.036]), 0.022, 0.012, IRON, { first: [1, 0, 0] }); sweep(o, draw.along([[DOOR.w - 0.11, 1.0, 0.05], [DOOR.w - 0.17, 1.0, 0.056], [DOOR.w - 0.22, 0.995, 0.05]], 0.011), { around: 6, colour: () => IRON, caps: IRON }); for (const y of [0.35, 1.42]) bar(o, [0.02, 0.17, 0.32].map(x => [x, y, 0.024]), 0.020, 0.010, IRON, { first: [0, 1, 0] }); return smooth(o); }

// ---------- trim. A picture rail all the way round, a skirting, and honey wood lining every window's depth ----------
const RAIL = 2.065, GAPS = [[-4.4, 4.4], [OPENINGS[1].at - 14, OPENINGS[1].at + 14], [276 - 9.5, 276 + 9.5], [WASH.from - 1, HEARTH.at + 21]], FEET = [[-12, 12], [FROM - 0.5, TURN], [WASH.from - 0.5, WASH.to + 0.5], [HEARTH.at - 19, HEARTH.at + 21]];
const spans = (from, to_, gaps) => { let L = [[from, to_]]; for (const [a, b] of gaps) L = L.flatMap(([x, y]) => b <= x || a >= y ? [[x, y]] : [[x, a], [b, y]].filter(([p, q]) => q - p > 2)); return L; };
/** front: the part on the wall that comes away. Otherwise everything that stays. */
export function trim(front) {
  const o = fresh(), [a, b] = front ? [-SIZE.arc + 0.3, SIZE.arc - 0.3] : [SIZE.arc + 0.3, 359.7 - SIZE.arc]; let s = 500;
  for (const [x, y] of spans(a, b, GAPS)) { wallArc(o, RAIL, x, y, 0.026, 0.034, s++); wallArc(o, RAIL + 0.036, x, y, 0.040, 0.012, s++, 0.026); } for (const [x, y] of spans(a, b, FEET)) wallArc(o, 0.045, x, y, 0.026, 0.075, s++, 0.014);
  for (const q of OPENINGS) if (q.id !== 'door' && !!q.front === front) { const F = flat(q.id), P = outline(q, 0.005, 48), z = [-0.10, -SIZE.thick - 0.10]; grid(o, P.length - 1, 1, (j, i) => ({ p: to(F, [...P[j], z[i]]), uv: [i * 0.25, j * 0.06], c: calm(i * 0.25, j * 0.3, s).map(v => v * mix(1.30, 1.45, i)) }), m => sub(to(F, [0, q.kind === 'round' ? 0 : q.h / 2, 0]), m)); s++;
    const low = q.kind === 'round' ? -q.w / 2 - 0.10 : -0.10, w = q.kind === 'round' ? q.w * 0.42 : q.w / 2 + 0.16; bar(o, [-1, -0.4, 0.4, 1].map(x => to(F, [x * w, low, -SIZE.thick - 0.13])), 0.120, 0.030, deep(1.04, s++), { first: F.y }); }
  // round the front door, the same honey frame the entry painting has, and wood to fill the wall's edge behind it
  if (front) { const F = flat('door'), q = Q('door'), z = -SIZE.thick; casing(o, F, { ...q, w: q.w + 0.10, h: q.h + 0.05 }, 0.066, 0.10, 650, z - 0.02); const A = outline(q, 0.015, 48), B = outline(q, 0.11, 48); grid(o, 48, 1, (j, i) => ({ p: to(F, [...(i ? B : A)[Math.min(j, A.length - 1)], z - 0.055]), uv: [j * 0.06, i * 0.1], c: HONEY[1].map(v => v * 0.75) }), () => F.z.map(v => -v)); }
  if (!front) { const F = washroom(); casing(o, F, { kind: 'arch', w: DOOR.w, h: DOOR.h }, 0.042, 0.055, 640, 0.005); }
  return smooth(o);
}

// ---------- the ceiling, which goes up with the roof ----------
export const MEDAL = { r: 0.30, y: 5.08 };
/** DEC-015 at the very top: two quiet rings and a wheel of petals, carved. And the brass hook the lantern will hang from. */
export function medallion() {
  const o = fresh(), { r, y } = MEDAL, c = k => HONEY[1].map((v, i) => mix(v, HONEY[2][i], 0.5) * k); lathe(o, [[r * 0.80, 0.16, 0.6], [r, 0.075, 0.9], [r, 0.02, 1.05], [r * 0.93, 0, 1.1], [r * 0.84, 0.004, 0.95], [r * 0.80, 0.028, 0.55], [r * 0.60, 0.028, 0.62], [r * 0.56, 0.004, 1.0], [r * 0.47, 0, 1.12], [r * 0.41, 0.006, 0.95], [r * 0.38, 0.026, 0.55], [r * 0.24, 0.022, 0.7], [r * 0.18, -0.012, 1.1], [0.001, -0.030, 1.15]].map(([a, h, k]) => [a, y + h, c(k)]), 36);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, d = [Math.sin(a), 0, Math.cos(a)]; sweep(o, [0.62, 0.66, 0.70, 0.74, 0.78].map((k, j) => ({ p: [d[0] * r * k, y + 0.020, d[2] * r * k], s: [d[2], 0, -d[0]], u: [0, 1, 0], a: 0.026 * [0.2, 0.8, 1, 0.8, 0.2][j], b: 0.014 })), { around: 6, colour: () => c(1.1) }); }
  return smooth(o);
}
export function hook() { const o = fresh(), y = RING[1] - 0.077, z = -RING[0]; lathe(o, [[0.001, y - 0.022, BRASS], [0.045, y - 0.018, BRASS], [0.050, y, BRASS], [0.045, y + 0.012, BRASS]], 12, [0, z]); sweep(o, draw.along(draw.curve([[0, y - 0.01, z], [0, y - 0.07, z], [0, y - 0.11, z + 0.035], [0, y - 0.155, z], [0, y - 0.115, z - 0.038], [0, y - 0.095, z - 0.036]], 20), 0.010), { around: 6, colour: () => BRASS, caps: BRASS }); return smooth(o); }

// ---------- the windows, seen from indoors: a picture with four squares ----------
const CELL = { companion: 0, arched: 0, kitchen: 0, washroom: 1, stained: 2 };
/** Each window's glass, facing in. The stained one stands a little proud, so its leads read. */
export function lookingOut(ids) { const o = fresh(); o.nor = []; for (const id of ids) { const q = Q(id), F = q.turn ? at(id) : flat(id), P = [...outline(q, 0.02, 40), outline(q, 0.02, 40)[0]], tall = q.kind === 'round' ? q.w : q.h, y0 = q.kind === 'round' ? -tall / 2 : 0, f = o.pos.length / 3, n = CELL[id]; for (const p of [[0, y0 + tall / 2], ...P]) { o.pos.push(...to(F, [...p, q.turn ? -0.075 : -0.105])); o.nor.push(...F.z.map(v => -v)); const u = clamp(p[0] / q.w / (q.wide || 1) + 0.5), v = clamp(1 - (p[1] - y0) / tall); o.uv.push((n % 2 + 0.01 + 0.98 * u) / 2, (Math.floor(n / 2) + 0.01 + 0.98 * v) / 2); o.col.push(1, 1, 1, 1); } for (let i = 1; i < P.length; i++) o.idx.push(f, f + i + 1, f + i); } return o; }
/** Paints it: garden light by day, a lavender dusk after. The stained glass is DEC-014: gold, lavender, gold, in leaded quarters. */
export function outsidePicture(g, W, H, dusk) {
  const cell = (n, f) => { g.save(); g.translate(n % 2 * W / 2, Math.floor(n / 2) * H / 2); g.beginPath(); g.rect(0, 0, W / 2, H / 2); g.clip(); g.scale(W / 2, H / 2); f(); g.restore(); }, wash = (...C) => { const q = g.createLinearGradient(0, 0, 0, 1); C.forEach((c, i) => q.addColorStop(i / (C.length - 1), c)); g.fillStyle = q; g.fillRect(0, 0, 1, 1); }, oval = (x, y, a, b, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, TAU); g.fill(); };
  cell(0, () => { wash(...(dusk ? ['#6d5fa6', '#a98dbd', '#c9a0b4'] : ['#cfe3ea', '#eaf0e2', '#f3ecd2'])); for (let i = 0; i < 16; i++) oval(hash(i, 1), 0.80 + 0.16 * hash(i, 2), 0.10 + 0.10 * hash(i, 3), 0.09, dusk ? 'rgba(70,72,104,.55)' : 'rgba(150,172,104,.55)'); });
  cell(1, () => wash(...(dusk ? ['#8575b0', '#b79ac0'] : ['#eef0e6', '#f6ead0'])));
  cell(2, () => { const lead = '#5a3a26', gold = dusk ? '#b98a4a' : '#f3bd52', rim = dusk ? '#a8743a' : '#e9a63a', lav = dusk ? '#7f6aa8' : '#b7a3d6', ringed = (r, c) => { oval(0.5, 0.5, r, r, c); g.strokeStyle = lead; g.lineWidth = 0.020; g.beginPath(); g.arc(0.5, 0.5, r, 0, TAU); g.stroke(); }; g.fillStyle = rim; g.fillRect(0, 0, 1, 1); ringed(0.36, lav); ringed(0.19, gold); for (let i = 0; i < 70; i++) oval(hash(i, 4), hash(i, 5), 0.05, 0.05, `rgba(255,248,220,${dusk ? 0.03 : 0.07})`); g.strokeStyle = lead; g.lineWidth = 0.022; g.beginPath(); g.moveTo(0.5, 0); g.lineTo(0.5, 1); g.moveTo(0, 0.5); g.lineTo(1, 0.5); g.stroke(); });
  cell(3, () => wash('#fff', '#fff'));
}
