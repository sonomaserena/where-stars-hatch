// The short lists of triangles that cast a person's shadow (D-171), so the sun isn't drawing every loop of wool. Engine-free.
// A file holds, for each piece of a model, which of its own points to join up. Made by tools/bake-light.mjs with the model itself.
const MAGIC = 0x44414853;      // "SHAD"

/** A small sum of a file's bytes, so the test can tell when one was made for another version of the model */
export function fingerprint(bytes) { let h = 0x811c9dc5; for (let i = 0; i < bytes.length; i++) h = Math.imul(h ^ bytes[i], 0x01000193); return h >>> 0; }

/** parts: [{ mesh, part, count, shade }] */
export function packShade(parts, of) {
  const wide = parts.some(p => p.count > 65535), Kind = wide ? Uint32Array : Uint16Array, words = [MAGIC, of, parts.length, wide ? 4 : 2];
  for (const p of parts) words.push(p.mesh, p.part, p.count, p.shade.length);
  const head = Uint32Array.from(words), all = new Kind(parts.reduce((s, p) => s + p.shade.length, 0)); let at = 0;
  for (const p of parts) { all.set(p.shade, at); at += p.shade.length; }
  const out = new Uint8Array(head.byteLength + all.byteLength); out.set(new Uint8Array(head.buffer)); out.set(new Uint8Array(all.buffer), head.byteLength); return out;
}
/** Null if it isn't one. Whoever uses it checks each piece's count of points against the model */
export function openShade(bytes) {
  const all = bytes.slice().buffer, w = new DataView(all), u = i => w.getUint32(i * 4, true);
  if (all.byteLength < 16 || u(0) !== MAGIC) return null;
  const n = u(2), Kind = u(3) === 4 ? Uint32Array : Uint16Array, parts = []; let at = (4 + n * 4) * 4;
  for (let i = 0; i < n; i++) { const [mesh, part, count, size] = [0, 1, 2, 3].map(k => u(4 + i * 4 + k)); parts.push({ mesh, part, count, shade: new Kind(all, at, size) }); at += size * Kind.BYTES_PER_ELEMENT; }
  return parts;
}
