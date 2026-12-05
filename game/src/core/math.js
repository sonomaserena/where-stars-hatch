// Small vector and rotation helpers. Plain arrays of 3 (vectors) and 4 (quaternions, x y z w).
// Engine-independent: nothing in src/core may import an engine.

export const v = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: a => Math.hypot(a[0], a[1], a[2]),
  norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  lerp: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
};

// Rodrigues rotation of vector p about unit axis k by angle t
export function rotate(p, k, t) {
  const c = Math.cos(t), s = Math.sin(t), d = v.dot(k, p) * (1 - c), x = v.cross(k, p);
  return [p[0] * c + x[0] * s + k[0] * d, p[1] * c + x[1] * s + k[1] * d, p[2] * c + x[2] * s + k[2] * d];
}
// tangent component of a on the plane with normal n, re-normalised
export const tangent = (a, n) => v.norm(v.sub(a, v.mul(n, v.dot(a, n))));
// signed angle from a to b about axis n
export const signedAngle = (a, b, n) => Math.atan2(v.dot(v.cross(a, b), n), v.dot(a, b));

// Quaternion whose local axes are X = right, Y = up, Z = forward.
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
export const quatAxis = (axis, angle) => { const s = Math.sin(angle / 2); return [axis[0] * s, axis[1] * s, axis[2] * s, Math.cos(angle / 2)]; };
export const quatMul = (a, b) => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];
// quaternion turning +Y onto unit direction d (for stretching a unit cylinder along a line)
export function quatFromY(d) {
  const y = [0, 1, 0], c = v.dot(y, d);
  if (c < -0.9999) return [1, 0, 0, 0];
  const a = v.cross(y, d), q = [a[0], a[1], a[2], 1 + c], l = Math.hypot(...q);
  return q.map(x => x / l);
}

// deterministic random numbers, so every build makes the same world
export function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
export const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
// sRGB hex to linear colour, the form the vertex colours use
const toLin = c => (c / 255) ** 2.2;
export const hex = h => [toLin(parseInt(h.slice(1, 3), 16)), toLin(parseInt(h.slice(3, 5), 16)), toLin(parseInt(h.slice(5, 7), 16))];
export const fromLatLon = (lat, lon) => {
  const a = lat * Math.PI / 180, b = lon * Math.PI / 180;
  return [Math.cos(a) * Math.sin(b), Math.sin(a), Math.cos(a) * Math.cos(b)];
};
