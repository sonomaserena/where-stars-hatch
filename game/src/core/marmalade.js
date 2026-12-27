// Marmalade, for when you come out of the Nest (D-101, D-103, D-157): on your sleeve, and all over the little one's face.
// Nothing here is made for one body. It's laid on whatever felt or knitting it's given: seen from the front for a face, and from the arm
// outwards for a sleeve. So a new player, or a Budling with a model of its own, gets sticky without anybody drawing it again.
// Engine-free. render/marmalade.js draws it. It stays on for the rest of the evening (nestVisit.js).

export const EDGE = 0.25;      // where a blob stops. Outside it the wool is only damp
const DAMP = 0.05;

// Each blob: [x, y, size]. On a face the middle is between the eyes and 1 is from there to an eye, so it sits the same on all of them.
export const FACE = {
  // one cheek, then the other, round the mouth, the nose, the forehead (beside where a Moon mark goes), and a few that got away
  blobs: [[1.20, -0.88, 0.41], [1.58, -0.66, 0.26], [1.80, -0.42, 0.13], [0.84, -1.08, 0.27], [1.34, -1.16, 0.13], [1.36, -1.34, 0.11],
    [-1.16, -0.92, 0.37], [-1.54, -0.74, 0.23], [-0.82, -1.10, 0.23], [-1.66, -0.26, 0.10],
    [0.40, 0.04, 0.20, 'chin'], [0.04, -0.03, 0.26, 'chin'], [-0.38, 0.06, 0.17, 'chin'],
    [0.09, 0.03, 0.14, 'nose'], [-0.55, 0.80, 0.19], [-0.42, 0.98, 0.12], [1.92, -0.12, 0.08]],
  peel: [[1.16, -0.84, 0.7, 0.19], [0.92, -1.04, -0.5, 0.12], [-1.16, -0.90, 2.3, 0.16], [-0.53, 0.82, 0.9, 0.11]],      // x, y, which way it lies, how long
  eye: [0.50, 0.56], mouth: [0.50, 0.30],      // kept clean, so you can always see what it's thinking
};
// Round a sleeve 1 is the sleeve's own thickness from the middle: x round the arm, y along it from the elbow to the wrist
export const SLEEVE = {
  blobs: [[0.05, 0.20, 0.50], [0.55, 0.46, 0.33], [-0.42, -0.10, 0.34], [-0.10, -0.52, 0.27], [0.34, -0.40, 0.17], [0.62, 0.92, 0.15], [0.60, 0.74, 0.14], [-0.72, 0.42, 0.13], [-0.25, -0.98, 0.11]],
  peel: [[0.08, 0.22, 0.6, 0.27], [-0.36, -0.08, 2.2, 0.20], [0.50, 0.46, -0.4, 0.17]],
};

/** How much marmalade is at a spot. Over EDGE is a blob; it's most in the middle. */
export function amount(blobs, x, y) {
  const a = x + 0.035 * Math.sin(y * 6.1 + 1.3) + 0.010 * Math.sin(y * 15 + x * 5), b = y + 0.035 * Math.sin(x * 5.3 + 0.4) + 0.010 * Math.sin(x * 14 - y * 4);      // nobody spills in circles
  let f = 0; for (const [u, w, r] of blobs) { const k = 1 - ((a - u) ** 2 + (b - w) ** 2) / (2 * r * r); if (k > 0) f += k * k; } return f;
}
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** How far it stands off the wool, about 0 to 1: steep at the rim and rounded on top, as jam sits */
export const stand = f => { const g = Math.max(0, f - EDGE); return Math.sqrt(g / (g + 0.75)) * 1.2; };

// The outermost felt over a grid: the corners as [across, up, out], flat, and the triangles between them
function cover(p, idx, { x0, y0, step, nx, ny }) {
  const out = new Float32Array(nx * ny).fill(NaN);
  for (let t = 0; t < idx.length; t += 3) {
    const a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3, ax = p[a], ay = p[a + 1], bx = p[b] - ax, by = p[b + 1] - ay, cx = p[c] - ax, cy = p[c + 1] - ay, D = bx * cy - by * cx; if (!(Math.abs(D) > 1e-12)) continue;
    const i0 = Math.max(0, Math.ceil((ax + Math.min(0, bx, cx) - x0) / step)), i1 = Math.min(nx - 1, Math.floor((ax + Math.max(0, bx, cx) - x0) / step)), j0 = Math.max(0, Math.ceil((ay + Math.min(0, by, cy) - y0) / step)), j1 = Math.min(ny - 1, Math.floor((ay + Math.max(0, by, cy) - y0) / step));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const x = x0 + i * step - ax, y = y0 + j * step - ay, u = (x * cy - y * cx) / D, w = (bx * y - by * x) / D; if (u < -1e-6 || w < -1e-6 || u + w > 1 + 1e-6) continue;
      const d = p[a + 2] + u * (p[b + 2] - p[a + 2]) + w * (p[c + 2] - p[a + 2]), k = j * nx + i; if (!(out[k] >= d)) out[k] = d;
    }
  }
  return out;
}
// Lays it on. p is in the spread's own measure, `put` takes a spot back to where it is on the body, `thick` is the deepest it gets
function lay(p, idx, box, much, thick, put) {
  const step = box.step, nx = Math.round((box.x1 - box.x0) / step) + 1, ny = Math.round((box.y1 - box.y0) / step) + 1, at = (i, j) => j * nx + i;
  let d = cover(p, idx, { ...box, nx, ny });
  for (let n = 0; n < 2; n++) d = d.map((x, k) => { if (Number.isNaN(x)) return x; let s = 0, c = 0; const i = k % nx, j = (k - i) / nx; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const q = i + a >= 0 && i + a < nx && j + b >= 0 && j + b < ny ? d[at(i + a, j + b)] : NaN; if (Math.abs(q - x) < step * 3) { s += q; c++; } } return s / c; });      // it fills the small dips
  // it thins to nothing where the felt runs out, so it's never torn off short
  const room = (i, j) => { let r = 5; for (let b = -4; b <= 4; b++) for (let a = -4; a <= 4; a++) { const x = i + a, y = j + b; if (x >= 0 && x < nx && y >= 0 && y < ny && Number.isNaN(d[at(x, y)])) r = Math.min(r, Math.hypot(a, b)); } return smooth(0.5, 4.5, r); };
  const f = new Float32Array(nx * ny), spots = new Array(nx * ny);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const k = at(i, j), x = box.x0 + i * step, y = box.y0 + j * step; f[k] = Number.isNaN(d[k]) ? 0 : much(x, y); if (f[k] > 0) f[k] *= room(i, j); spots[k] = Number.isNaN(d[k]) ? null : put(x, y, d[k] + thick * (0.10 + 0.90 * stand(f[k]))); }
  const pos = [], nor = [], jam = [], tris = [], seen = new Map();
  const corner = (i, j) => {
    const k = at(i, j); if (seen.has(k)) return seen.get(k);
    const near = (a, b) => (a >= 0 && a < nx && b >= 0 && b < ny && spots[at(a, b)] && Math.abs(d[at(a, b)] - d[k]) < step * 5 ? spots[at(a, b)] : spots[k]);
    const l = near(i - 1, j), r = near(i + 1, j), u = near(i, j + 1), w = near(i, j - 1), A = [0, 1, 2].map(q => r[q] - l[q]), B = [0, 1, 2].map(q => u[q] - w[q]);
    let n = [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]]; const L = Math.hypot(...n) || 1; n = n.map(q => q / L);
    pos.push(...spots[k]); nor.push(...n); jam.push(f[k], box.x0 + i * step, box.y0 + j * step); seen.set(k, seen.size); return seen.size - 1;
  };
  for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const q = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)], h = q.map(k => d[k]); if (q.some(k => !spots[k]) || Math.max(...q.map(k => f[k])) < DAMP || Math.max(...h) - Math.min(...h) > step * 5) continue;      // never a skin across a gap
    const [a, b, c, e] = [corner(i, j), corner(i + 1, j), corner(i + 1, j + 1), corner(i, j + 1)]; tris.push(a, b, c, a, c, e);
  }
  return { pos: new Float32Array(pos), nor: new Float32Array(nor), jam: new Float32Array(jam), idx: new Uint32Array(tris) };
}

/** On a face. pos, idx: the head's own felt, y up and looking along z. eye: [x, y] of its left eye; mouth, nose: how high they are. */
export function onFace(pos, idx, { eye: [ex, ey], mouth, nose }) {
  const p = new Float32Array(pos.length); for (let i = 0; i < pos.length; i += 3) { p[i] = pos[i] / ex; p[i + 1] = (pos[i + 1] - ey) / ex; p[i + 2] = pos[i + 2] / ex; }
  const m = (mouth - ey) / ex, from = { chin: m - 0.52, nose: (nose - ey) / ex }, blobs = FACE.blobs.map(([x, y, r, of]) => [x, y + (from[of] || 0), r]), [a, b] = FACE.eye, [c, e] = FACE.mouth;
  const clear = (x, y) => smooth(1, 1.28, Math.hypot((Math.abs(x) - 1) / a, y / b)) * smooth(1, 1.35, Math.hypot(x / c, (y - m + 0.08) / e));
  return lay(p, idx, { x0: -2, x1: 2, y0: -2.2, y1: 1.5, step: 0.04 }, (x, y) => amount(blobs, x, y) * clear(x, y), 0.125, (x, y, d) => [x * ex, y * ex + ey, d * ex]);
}
/** On a sleeve. from, to: the elbow and the wrist. out: which way the arm's outer side faces. pos, idx: everything that goes with the forearm. */
export function onSleeve(pos, idx, { from, to, out }) {
  const sub = (a, b) => a.map((x, i) => x - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); };
  const len = Math.hypot(...sub(to, from)), Y = unit(sub(to, from)), Z = unit(sub(out, Y.map(x => x * dot(out, Y)))), X = [Y[1] * Z[2] - Y[2] * Z[1], Y[2] * Z[0] - Y[0] * Z[2], Y[0] * Z[1] - Y[1] * Z[0]];
  const n = pos.length / 3, turn = new Float32Array(n), along = new Float32Array(n), far = new Float32Array(n), mid = [];
  for (let i = 0; i < n; i++) { const q = [pos[i * 3] - from[0], pos[i * 3 + 1] - from[1], pos[i * 3 + 2] - from[2]], x = dot(q, X), z = dot(q, Z); turn[i] = Math.atan2(x, z); along[i] = dot(q, Y); far[i] = Math.hypot(x, z); if (along[i] > len * 0.35 && along[i] < len * 0.85) mid.push(far[i]); }
  if (!mid.length) return null;
  const r = mid.sort((a, b) => a - b)[Math.floor(mid.length * 0.7)], centre = len * 0.60, p = new Float32Array(n * 3), keep = [];
  for (let i = 0; i < n; i++) { p[i * 3] = turn[i]; p[i * 3 + 1] = (along[i] - centre) / r; p[i * 3 + 2] = far[i] / r; }
  for (let t = 0; t < idx.length; t += 3) { const a = turn[idx[t]], b = turn[idx[t + 1]], c = turn[idx[t + 2]]; if (Math.max(a, b, c) - Math.min(a, b, c) < 3) keep.push(idx[t], idx[t + 1], idx[t + 2]); }      // not the ones across the inside of the arm
  const top = Math.min(1.5, (len * 0.97 - centre) / r), low = Math.max(-1.5, (len * 0.08 - centre) / r);
  return lay(p, keep, { x0: -1.5, x1: 1.5, y0: -1.5, y1: 1.5, step: 0.04 }, (x, y) => amount(SLEEVE.blobs, x, y) * smooth(top, top - 0.12, y) * smooth(low, low + 0.12, y), 0.17,
    (x, y, d) => { const s = Math.sin(x) * d * r, c = Math.cos(x) * d * r, h = y * r + centre; return [0, 1, 2].map(k => from[k] + X[k] * s + Z[k] * c + Y[k] * h); });
}
