// The lighter triangle lists for people at walking distance (D-171), and when to use them. Engine-free.
// A file holds, for each piece of a model, which of its own points to join up: `walk` for the picture, `shade` for its shadow.
const MAGIC = 0x4b4c4157;      // "WALK"

/** A small sum of a model's bytes, so the test can tell when a list was made for another version of it */
export function fingerprint(bytes) { let h = 0x811c9dc5; for (let i = 0; i < bytes.length; i++) h = Math.imul(h ^ bytes[i], 0x01000193); return h >>> 0; }

/** parts: [{ mesh, part, count, walk, shade }]. walk or shade null: that one stays as it was */
export function packWalking(parts, of) {
  const words = [MAGIC, of, parts.length], lists = [];
  for (const p of parts) { words.push(p.mesh, p.part, p.count, p.walk ? p.walk.length : 0xffffffff, p.shade ? p.shade.length : 0xffffffff); lists.push(p.walk, p.shade); }
  const wide = parts.some(p => p.count > 65535), Kind = wide ? Uint32Array : Uint16Array; words.push(wide ? 4 : 2);
  const head = Uint32Array.from(words), n = lists.reduce((s, l) => s + (l?.length || 0), 0), all = new Kind(n); let at = 0;
  for (const l of lists) if (l) { all.set(l, at); at += l.length; }
  const out = new Uint8Array(head.byteLength + all.byteLength); out.set(new Uint8Array(head.buffer)); out.set(new Uint8Array(all.buffer), head.byteLength); return out;
}
/** Null if it isn't one. Whoever uses it checks each piece's count of points against the model */
export function openWalking(bytes) {
  const all = bytes.slice().buffer, w = new DataView(all), u = i => w.getUint32(i * 4, true);
  if (all.byteLength < 16 || u(0) !== MAGIC) return null;
  const n = u(2), Kind = u(3 + n * 5) === 4 ? Uint32Array : Uint16Array, parts = []; let at = (4 + n * 5) * 4;
  const list = k => { if (k === 0xffffffff) return null; const l = new Kind(all, at, k); at += k * Kind.BYTES_PER_ELEMENT; return l; };
  for (let i = 0; i < n; i++) { const [mesh, part, count, a, b] = [0, 1, 2, 3, 4].map(k => u(3 + i * 5 + k)); parts.push({ mesh, part, count, walk: list(a), shade: list(b) }); }
  return parts;
}
/** Full detail up close, the light lists further off. share: how much of the screen's height they fill. Standing beside
 * the Angler at the dock is about 0.65, and walking about is 0.35. A little give, so it never flickers at the edge */
export const NEAR = 0.75;
export const lighter = (share, was) => share < NEAR * (was ? 1.08 : 0.95);
