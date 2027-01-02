// The accepted movements for carrying a little one (build plan 2.16): how you bend, where it is in your arms, and how far it has settled into them.
// tools/pack-carrying.mjs makes the two files from experiments/carrying/clips.json, one for the Hatchlings and one for the Budlings who are too big.
// Everything is in the player's own space, 1.9 tall, standing at nothing and facing +z. Engine-free.
import { quatMul, quatAxis } from './math.js';

export const SCALE = 4096;      // a turn is kept to a fortieth of a degree, a place to a quarter of a millimetre
/** Every row of numbers in a clip that changes, in the order they're packed: bones that move, then hips, at, turn and k */
export const rowsOf = c => [...c.moving.map(() => 4), 3, 3, 4, 1];

/** bytes: a packed file. Gives { bear: { hold, clips: { pickup: { long, loop, bones, hips, at, turn, k } } }, … }, as the studio read it */
export function unpackCarrying(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength), n = view.getUint32(0, true), who = JSON.parse(new TextDecoder().decode(bytes.subarray(4, 4 + n)));
  const from = 4 + n, half = (bytes.length - from) / 2; let p = 0;
  const row = count => { const out = new Float32Array(count); let was = 0, step = 0; for (let i = 0; i < count; i++) { const z = bytes[from + p] | bytes[from + half + p] << 8, d = z >>> 1 ^ -(z & 1); p++; step = i ? step + d : d; was = i ? was + step : d; if (!i) step = 0; out[i] = was / SCALE; } return out; };
  const rows = (wide, count) => { const all = Array.from({ length: wide }, () => row(count)); return Array.from({ length: count }, (_, i) => all.map(r => r[i])); };
  const unit = q => { const l = Math.hypot(...q); return q.map(x => x / l); };
  for (const w of Object.values(who)) for (const c of Object.values(w.clips)) {
    const bones = {}; for (const b in c.still) bones[b] = [unit(c.still[b])]; for (const b of c.moving) bones[b] = rows(4, c.frames).map(unit);
    Object.assign(c, { bones, hips: rows(3, c.frames), at: rows(3, c.frames), turn: rows(4, c.frames).map(unit), k: rows(1, c.frames).map(r => r[0]) });
  }
  return who;
}

export function slerp(a, b, k) {
  let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3], s = 1; if (d < 0) { d = -d; s = -1; }
  let p = 1 - k, q = k; if (d < 0.9995) { const th = Math.acos(d), n = Math.sin(th); p = Math.sin((1 - k) * th) / n; q = Math.sin(k * th) / n; }
  const o = a.map((x, i) => x * p + b[i] * q * s), l = Math.hypot(...o); return o.map(x => x / l);
}
export const euler = (x, y, z) => quatMul(quatAxis([0, 1, 0], y), quatMul(quatAxis([1, 0, 0], x), quatAxis([0, 0, 1], z)));
const lerp = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k);
/** Your joints, your hips, and where the little one is, t seconds into a movement */
export function play(c, t) {
  const n = c.at.length - 1, x = c.loop ? ((t / c.long) % 1 + 1) % 1 * n : Math.max(0, Math.min(1, t / c.long)) * n, i = Math.min(n, Math.floor(x)), j = Math.min(n, i + 1), u = x - i, bones = {};
  for (const b in c.bones) { const r = c.bones[b]; bones[b] = r.length === 1 ? r[0] : slerp(r[i], r[j], u); }
  return { bones, hips: lerp(c.hips[i], c.hips[j], u), at: lerp(c.at[i], c.at[j], u), turn: slerp(c.turn[i], c.turn[j], u), k: c.k[i] + (c.k[j] - c.k[i]) * u };
}
/** Part of the way from one moment to another, so a walk begins without a jolt */
export function blend(a, b, k) {
  if (k >= 1) return b; const bones = {}; for (const n in b.bones) bones[n] = slerp(a.bones[n], b.bones[n], k);
  return { bones, hips: lerp(a.hips, b.hips, k), at: lerp(a.at, b.at, k), turn: slerp(a.turn, b.turn, k), k: a.k + (b.k - a.k) * k };
}
