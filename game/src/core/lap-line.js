// The Angler's winter line (CH-01, build plan 2.14 B): one length of it, from the left mitten, through a loose coil in their lap, to the right
// mitten. It's worked out again from where the mittens are each frame, so it can't come apart when a movement is cut short. Everything is in
// the model's own space (soles at 0, y up, z ahead, x to their left), sitting. Engine-free: render/angler-winter.js draws it and
// experiments/resident-rigs/angler_winter.py checks it against the cloth.
import { v, clamp, smooth } from './math.js';

export const LINE = { radius: .0056, sides: 6, pelvis: [0, .346, -.16], coil: [0, .579, .252],
  // where each mitten has hold of it, under the fingertips, in the sculpt's rest space, and the bone that carries it
  pinch: { L: { bone: 'Fingers.L', p: [.792, .938, .165] }, R: { bone: 'Fingers.R', p: [-.818, .938, .150] } },
  slack: .25, far: [.34, .46] };      // far: a hand this far off has let go
export const ROUND = 12;      // seconds from rest, through gathering, guiding, laying down and looking up, to rest

const TAU = Math.PI * 2, N = 132, END = 14;
/** The coil as it lies, from where the left strand goes in to where the right one comes out. */
export function coil() {
  const [cx, cy, cz] = LINE.coil, out = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N, a = Math.PI * .5 + u * TAU * 6.5, b = a * .137 + 1.1;
    // loops of different sizes that lean different ways, heaped a little in the middle
    const r = .062 + .017 * Math.sin(a * .41 + .6) + .007 * Math.sin(a * 1.7), x = Math.cos(a) * r * 1.22, z = Math.sin(a) * r * .86;
    const mx = .013 * Math.sin(b * 2.3), mz = .010 * Math.cos(b * 3.1);
    out.push([cx + x + mx, cy + .012 * Math.sin(a * .5 + b) + .011 * Math.cos(a * 1.31) + .010 * Math.sin(u * Math.PI), cz + z + mz]);
  }
  return out;
}
// a slack strand between two points: it hangs by as much line as there is to spare, and lies on the lap when it gets there
function strand(from, to, k) {
  const d = v.len(v.sub(to, from)), spare = Math.max(0, LINE.slack - d), drop = Math.min(.05, Math.sqrt(spare * LINE.slack) * .42), out = [];
  for (let i = k; i < END; i++) { const t = i / END, p = v.lerp(from, to, t); p[1] -= drop * 4 * t * (1 - t); p[1] = Math.max(p[1], Math.min(from[1], to[1], LINE.coil[1] - .004)); out.push(p); }
  return out;
}
/** hands: { L, R }, the points that hold it. pelvis: how far the seat has moved from where it usually is. Returns the whole line as points, left to right. */
export function lapLine(hands, pelvis = [0, 0, 0], still = coil()) {
  const mid = pelvis.some(Boolean) ? still.map(p => v.add(p, pelvis)) : still, ends = {};
  for (const s of ['L', 'R']) {
    const way = s === 'L' ? 1 : -1, lies = v.add(pelvis, v.add(LINE.coil, [way * .098, -.004, .030])), far = v.len(v.sub(hands[s], v.add(pelvis, LINE.coil)));
    ends[s] = v.lerp(hands[s], lies, smooth(clamp((far - LINE.far[0]) / (LINE.far[1] - LINE.far[0]), 0, 1)));
  }
  // the last bit sticks out past each mitten
  const tail = (p, way) => v.add(p, [way * .012, -.020, .016]);
  return [tail(ends.L, 1), ...strand(ends.L, mid[0], 0), ...mid, ...strand(ends.R, mid[mid.length - 1], 0).reverse(), tail(ends.R, -1)];
}
const unit = a => { const l = v.len(a); return l > 1e-9 ? v.mul(a, 1 / l) : [0, 1, 0]; };
/** The line as a mesh. Given one it made before, it moves that one's points. */
export function lineTube(path, into = null) {
  const k = LINE.sides, n = path.length, d = into || { positions: new Float32Array(n * k * 3), normals: new Float32Array(n * k * 3), colors: new Float32Array(n * k * 4), indices: new Uint32Array((n - 1) * k * 6) };
  let side = [0, 0, 1];
  for (let i = 0; i < n; i++) {
    const t = unit(v.sub(path[Math.min(n - 1, i + 1)], path[Math.max(0, i - 1)])); let s = v.sub(side, v.mul(t, v.dot(side, t))); if (v.len(s) < 1e-4) s = v.cross(t, Math.abs(t[1]) > .9 ? [1, 0, 0] : [0, 1, 0]); side = unit(s);
    const up = v.cross(t, side), thick = i && i < n - 1 ? LINE.radius : LINE.radius * .4;
    for (let j = 0; j < k; j++) { const a = j / k * TAU, q = v.add(v.mul(side, Math.cos(a)), v.mul(up, Math.sin(a))), o = (i * k + j) * 3; for (let c = 0; c < 3; c++) { d.positions[o + c] = path[i][c] + q[c] * thick; d.normals[o + c] = q[c]; } }
  }
  if (!into) {
    for (let i = 0, o = 0; i < n - 1; i++) for (let j = 0; j < k; j++) { const a = i * k + j, b = i * k + (j + 1) % k; d.indices.set([a, b, a + k, b, b + k, a + k], o); o += 6; }
    for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const s = .86 + .14 * Math.cos((i * 1.9 + j * TAU / k)); d.colors.set([.66 * s, .50 * s, .29 * s, 1], (i * k + j) * 4); }      // laid twine
  }
  return d;
}
