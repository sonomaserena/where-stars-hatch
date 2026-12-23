// Checks the movement with numbers, sixty moments a second: nothing goes through the pad, feet that are down don't slide,
// legs are never asked to reach further than they can, the belly stays clear at rest, and it ends where it began. node check.mjs
import fs from 'node:fs';
import { frogParts, rig, idle, still, trip, TRIP, SIZE, AHEAD } from './motion.js';
import { DOCK as D, RADIUS, frameAt } from '../../game/src/core/world.js';
import { v, basisQuat, quatAxis, quatMul } from '../../game/src/core/math.js';
const P = frogParts(new Uint8Array(fs.readFileSync(new URL('./felt-frog.glb', import.meta.url)))), C = P.coat, W = i => C.wgt[i] / (C.wgt[0] + C.wgt[1] + C.wgt[2] + C.wgt[3]), N = C.pos.length / 3;
const rot = (q, a) => { const u = [q[0], q[1], q[2]], t = v.mul(v.cross(u, a), 2); return v.add(v.add(a, v.mul(t, q[3])), v.cross(u, t)); };
export function pose(p) {
  const r = rig(P.X, p), B = [];
  P.bones.forEach((b, i) => { const l = { p: v.add(b.at, r.more.shifts[b.name] || [0, 0, 0]), q: r.more.spins[b.name] || [0, 0, 0, 1], s: r.more.sizes[b.name] || [1, 1, 1] }, u = B[b.up]; B[i] = u ? { p: v.add(u.p, rot(u.q, l.p.map((x, k) => x * u.s[k]))), q: quatMul(u.q, l.q), s: l.s.map((x, k) => x * u.s[k]) } : l; });
  return { B, reach: r.reach };
}
const point = (B, i) => { let o = [0, 0, 0]; const a = [C.pos[i * 3], C.pos[i * 3 + 1], C.pos[i * 3 + 2]]; for (let k = 0; k < 4; k++) { const w = W(i * 4 + k); if (!w) continue; const j = C.jnt[i * 4 + k], b = B[j]; o = v.add(o, v.mul(v.add(b.p, rot(b.q, v.sub(a, P.bones[j].rest).map((x, n) => x * b.s[n]))), w)); } return o; };
// the lily's seven petals and its heart, as world.js builds them, seen from where the page puts the frog. Under 1 is inside.
const lily = D.at(...D.lily), up = lily, d0 = v.sub(D.at(...D.lookSpot), lily), fwd = v.norm(v.sub(d0, v.mul(up, v.dot(d0, up)))), right = v.cross(up, fwd), base = v.add(v.mul(lily, RADIUS + 0.05), v.mul(fwd, AHEAD)), g = frameAt(lily, 0.7);
const petals = Array.from({ length: 7 }, (_, k) => { const a = k / 7 * Math.PI * 2; return { c: [Math.cos(a) * 0.08 - 0.16, 0.1, Math.sin(a) * 0.08 + 0.08], r: [0.06, 0.03, 0.035], a }; }); petals.push({ c: [-0.16, 0.13, 0.08], r: [0.04, 0.04, 0.04], a: 0 });
const petal = q => { const w = v.sub(v.add(base, v.mul(v.add(v.add(v.mul(right, q[0]), v.mul(up, q[1])), v.mul(fwd, q[2])), SIZE)), g.o), l = [v.dot(w, g.r), v.dot(w, g.u), v.dot(w, g.f)]; let m = 9; for (const { c, r, a } of petals) { const e = v.sub(l, c), x = e[0] * Math.cos(a) + e[2] * Math.sin(a), z = -e[0] * Math.sin(a) + e[2] * Math.cos(a); m = Math.min(m, Math.hypot(x / r[0], e[1] / r[1], z / r[2])); } return m; };
let bloom = [9, 0], edge = 0;
const by = P.bones.map(() => []); for (let i = 0; i < N; i++) { const j = C.jnt[i * 4]; if (!(j < 3 ? i % 3 : i % 2)) by[j].push(i); }
const feet = P.bones.map((b, i) => (/Foot|Ankle/.test(b.name) ? i : -1)).filter(i => i > 0), low = {}, slide = {}; let jolt = [0, 0, ''], turnWas = {}; let reach = [0, 0], before = {};
const root = a => ({ q: quatAxis([0, 1, 0], a.turn), o: [0, 0, a.z] }), ends = [];
for (let t = 0; t <= TRIP + 1e-6; t += 1 / 60) {
  const a = trip(t), { B, reach: r } = pose(a.p), w = root(a); if (r > reach[0]) reach = [r, t];
  P.bones.forEach((b, j) => { const o = turnWas[j]; if (o) { const d = 2 * Math.acos(Math.min(1, Math.abs(o.reduce((s, x, k) => s + x * B[j].q[k], 0)))); if (d > jolt[0]) jolt = [d, t, b.name]; } turnWas[j] = B[j].q; });
  P.bones.forEach((b, j) => { if (!by[j].length) return; const pts = by[j].map(i => v.add(w.o, rot(w.q, point(B, i)))); let m = 9; for (const q of pts) { m = Math.min(m, q[1]); const f = petal(q); if (f < bloom[0]) bloom = [f, t, b.name]; if (q[1] < 0.2) edge = Math.max(edge, Math.hypot(q[0] * SIZE, q[2] * SIZE + AHEAD)); } if (!low[b.name] || m < low[b.name][0]) low[b.name] = [m, t];
    if (feet.includes(j)) { const was = before[j]; if (was) for (let n = 0; n < pts.length; n++) if (pts[n][1] < 0.05 && was[n][1] < 0.05) { const d = Math.hypot(pts[n][0] - was[n][0], pts[n][2] - was[n][2]); if (d > (slide[b.name]?.[0] || 0)) slide[b.name] = [d, t]; } before[j] = pts; } });
}
const mm = x => (x * SIZE * 1000).toFixed(1) + ' mm', rest = pose(still()).B; let belly = 9; for (let i = 0; i < N; i++) if (C.jnt[i * 4] < 3) belly = Math.min(belly, point(rest, i)[1]);
let bad = 0; const say = (ok, s) => { if (!ok) bad++; console.log(ok ? 'ok  ' : 'BAD ', s); };
for (const [n, [m, t]] of Object.entries(low)) say(m > -0.09, `${n} lowest ${mm(m)} at ${t.toFixed(2)} s`);
for (const [n, [d, t]] of Object.entries(slide)) say(d < 0.06, `${n} most slide while down ${mm(d)} a frame at ${t.toFixed(2)} s`);
say(reach[0] < 1.0, `longest leg reach ${(reach[0] * 100).toFixed(0)}% at ${reach[1].toFixed(2)} s`);
say(jolt[0] < 0.62, `quickest turn of any piece ${(jolt[0] * 57.3).toFixed(0)} degrees in a frame, ${jolt[2]} at ${jolt[1].toFixed(2)} s`);
say(bloom[0] > 1.05, `nearest it comes to a petal: ${bloom[0].toFixed(2)} times its size from the middle, ${bloom[2]} at ${bloom[1].toFixed(2)} s`); say(edge < 0.29, `furthest it stands from the middle of the pad ${(edge * 100).toFixed(1)} cm of 30`);
let worst = 0; for (let t = 0; t < 8; t += 0.05) { const { B } = pose(idle(t)); for (const j of feet) for (const i of by[j]) worst = Math.max(worst, v.len(v.sub(point(B, i), [C.pos[i * 3], C.pos[i * 3 + 1], C.pos[i * 3 + 2]]))); }
say(worst < 1e-6, `feet move ${mm(worst)} while it breathes`); say(belly > 0.2, `belly ${mm(belly)} above the pad at rest`);
const e = trip(TRIP); say(Math.abs(e.z) < 1e-6 && Math.abs(Math.cos(e.turn) - 1) < 1e-6, 'home again, facing the way it started');
process.exit(bad ? 1 : 0);
