// The nap: the loose, fuzzy fibres that stand off a companion's felt (founder, December 22, 2026, from Muse's
// felt version of the axolotl's turn). This half has no engine in it. It works out, for every point of a coat,
// which way the felt really faces and how long its fibres are; src/render/nap.js draws them.
const sstep = (e0, e1, x) => { const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };

// The sculpts arrive with their shading broken at almost every seam, which reads as faceted clay. Points that
// share a place get one direction between them, eased a little toward their neighbours'. The shape is untouched.
export function softNormals(positions, normals, indices, passes = 1) {
  const n = positions.length / 3, at = new Uint32Array(n), places = new Map();
  for (let i = 0; i < n; i++) {
    const key = Math.round(positions[i * 3] * 1e5) + ',' + Math.round(positions[i * 3 + 1] * 1e5) + ',' + Math.round(positions[i * 3 + 2] * 1e5);
    if (!places.has(key)) places.set(key, places.size);
    at[i] = places.get(key);
  }
  let sum = new Float32Array(places.size * 3);
  const unit = a => { for (let i = 0; i < a.length; i += 3) { const l = Math.hypot(a[i], a[i + 1], a[i + 2]) || 1; a[i] /= l; a[i + 1] /= l; a[i + 2] /= l; } return a; };
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) sum[at[i] * 3 + k] += normals[i * 3 + k];
  unit(sum);
  for (let pass = 0; pass < passes; pass++) {
    const next = new Float32Array(sum.length);
    for (let t = 0; t < indices.length; t += 3) {
      const v = [at[indices[t]], at[indices[t + 1]], at[indices[t + 2]]];
      for (const a of v) for (const b of v) for (let k = 0; k < 3; k++) next[a * 3 + k] += sum[b * 3 + k];
    }
    sum = unit(next);
  }
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) out[i * 3 + k] = sum[at[i] * 3 + k];
  return out;
}

// how far each point's direction is from the broad curve around it: near 0 on a smooth cheek, high on a stitch
export function roughness(positions, normals, indices) {
  const own = softNormals(positions, normals, indices, 0), broad = softNormals(positions, normals, indices, 8), out = new Float32Array(own.length / 3);
  for (let i = 0; i < out.length; i++) out[i] = Math.hypot(own[i * 3] - broad[i * 3], own[i * 3 + 1] - broad[i * 3 + 1], own[i * 3 + 2] - broad[i * 3 + 2]);
  return out;
}

// How long the fibres are at each point, 0 to 1, written into the coat colours' spare fourth channel. clear is
// what they must not grow over, [{ p, r }]: trimmed away under each eye, nose, stitch and mark, and back to full
// length a little way out.
// It is also cropped short along the middle seam (rough: how sharply the sculpt turns there), so the stitches show, but never on
// the tail (behind and below tail's [z, y] in a hatchling's own units), which is thin enough to go bald.
export const TRIM = 0.09, SEAM = { wide: 0.08, from: 0.06, to: 0.22, crop: 0, tail: [-0.4, 0] };
export function napLengths(positions, colours, clear, rough = null) {
  for (let i = 0; i < positions.length / 3; i++) {
    let k = 1;
    for (const { p, r } of clear) k = Math.min(k, sstep(r, r + TRIM, Math.hypot(positions[i * 3] - p[0], positions[i * 3 + 1] - p[1], positions[i * 3 + 2] - p[2])));
    const x = Math.abs(positions[i * 3]);
    if (rough && x < SEAM.wide && !(positions[i * 3 + 2] < SEAM.tail[0] && positions[i * 3 + 1] < SEAM.tail[1])) k *= 1 - (1 - SEAM.crop) * sstep(SEAM.from, SEAM.to, rough[i]);
    colours[i * 4 + 3] = Math.round(k * 255);
  }
  return colours;
}
