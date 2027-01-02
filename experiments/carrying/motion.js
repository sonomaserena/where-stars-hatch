// Reads clips.json: turns and places at any moment, blended between frames. No engine, so check.py's numbers and the page agree.
export const mulQ = ([ax, ay, az, aw], [bx, by, bz, bw]) => [aw * bx + ax * bw + ay * bz - az * by, aw * by - ax * bz + ay * bw + az * bx, aw * bz + ax * by - ay * bx + az * bw, aw * bw - ax * bx - ay * by - az * bz];
export function slerp(a, b, k) { let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3], s = 1; if (d < 0) { d = -d; s = -1; } let p = 1 - k, q = k; if (d < .9995) { const th = Math.acos(d), n = Math.sin(th); p = Math.sin((1 - k) * th) / n; q = Math.sin(k * th) / n; } const o = a.map((x, i) => x * p + b[i] * q * s), l = Math.hypot(...o); return o.map(x => x / l); }
const about = (i, a) => { const q = [0, 0, 0, Math.cos(a / 2)]; q[i] = Math.sin(a / 2); return q; };
export const euler = (x, y, z) => mulQ(about(1, y), mulQ(about(0, x), about(2, z)));
const lerp = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k);
/** her joints, her hips, and where the little one is, at t seconds into a movement */
export function play(data, who, name, t) {
  const c = data.who[who].clips[name], n = c.at.length - 1, x = c.loop ? ((t / c.long) % 1 + 1) % 1 * n : Math.max(0, Math.min(1, t / c.long)) * n, i = Math.min(n, Math.floor(x)), j = Math.min(n, i + 1), u = x - i, bones = {};
  for (const b in c.bones) { const r = c.bones[b]; bones[b] = r.length === 1 ? r[0] : slerp(r[i], r[j], u); }
  return { bones, hips: lerp(c.hips[i], c.hips[j], u), at: lerp(c.at[i], c.at[j], u), turn: slerp(c.turn[i], c.turn[j], u), k: c.k[i] + (c.k[j] - c.k[i]) * u };
}
/** part of the way from one moment to another, so a walk begins without a jolt */
export function blend(a, b, k) { if (k >= 1) return b; const bones = {}; for (const n in b.bones) bones[n] = slerp(a.bones[n], b.bones[n], k); return { bones, hips: lerp(a.hips, b.hips, k), at: lerp(a.at, b.at, k), turn: slerp(a.turn, b.turn, k), k: a.k + (b.k - a.k) * k }; }
