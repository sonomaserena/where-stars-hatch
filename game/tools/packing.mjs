// What it takes to pack a thing made in code into a small file: joining points that are the same, taking out the ones nobody would miss, and
// writing the rest down briefly. bake-cottage.mjs uses it. bake-nest.mjs carries its own copy of the same steps, because the Nest's file is
// stamped with that script's exact words, and it's locked. src/look/pack.js reads what this writes.
import { createHash } from 'node:crypto';
import { MeshoptSimplifier as S } from 'meshoptimizer/simplifier';
await S.ready;
export const WORTH = { form: 9, paint: 22, cloth: 0.35 };             // what else counts as moving: a normal or a colour that's all wrong counts as this many mm, and cloth that slides counts this much of its slide
export const count = m => m.idx.length / 3;

// one point for each place, facing, colour and bit of cloth
export function weld(m, plain = false) {      // plain: a thing so small that where its cloth is cut doesn't show
  const seen = new Map(), P = [], At = [], out = [], n = m.pos.length / 3, to = new Uint32Array(n);
  for (let i = 0; i < n; i++) { const p = [0, 1, 2].map(k => m.pos[i * 3 + k]), a = [...[0, 1, 2].map(k => m.nor[i * 3 + k]), ...[0, 1, 2].map(k => Math.min(1, Math.max(0, m.col[i * 4 + k])) ** (1 / 2.2)), m.uv[i * 2], m.uv[i * 2 + 1]], id = [...p.map(x => Math.round(x * 2e4)), ...a.map((x, k) => Math.round(x * (k < 3 ? plain ? 8 : 40 : k < 6 ? plain ? 40 : 120 : plain ? 0 : 3000)))].join(); let v = seen.get(id); if (v === undefined) { seen.set(id, v = P.length / 3); P.push(...p); At.push(...a); } to[i] = v; }
  for (let t = 0; t < m.idx.length; t += 3) { const [a, b, c] = [0, 1, 2].map(k => to[m.idx[t + k]]); if (a !== b && b !== c && a !== c) out.push(a, b, c); }
  return { P: new Float32Array(P), At: new Float32Array(At), idx: new Uint32Array(out) };
}
// size: how big one of these ends up beside the house, for small shapes drawn many times over. floor: never fewer triangles than this
// loose: this many times as far as the rest may stray (or one number for each weight). seams: cloth may be sewn over where it was cut
export function slim(m, mm, { size = 1, floor = 0, worth = {}, seams = false } = {}) {
  const w = m.P ? m : weld(m), W = { ...WORTH, ...worth }, scale = S.getScale(w.P, 3), k = 1 / 1000 / size / scale, c = W.cloth / size / scale;
  const [idx] = S.simplifyWithAttributes(w.idx, w.P, 3, w.At, 8, [W.form * k, W.form * k, W.form * k, W.paint * k, W.paint * k, W.paint * k, c, c], null, floor * 3, mm * k, seams ? ['Permissive'] : []);
  const map = new Map(), o = { pos: [], nor: [], uv: [], col: [], idx: [] }; for (const i of idx) { let v = map.get(i); if (v === undefined) { map.set(i, v = map.size); o.pos.push(...w.P.subarray(i * 3, i * 3 + 3)); const a = w.At.subarray(i * 8, i * 8 + 8); o.nor.push(a[0], a[1], a[2]); o.col.push(...[3, 4, 5].map(j => a[j] ** 2.2), 1); o.uv.push(a[6], a[7]); } o.idx.push(v); } return o;
}
export const join = L => { const o = { pos: [], nor: [], uv: [], col: [], idx: [] }; for (const m of L) { const f = o.pos.length / 3; for (const k of ['pos', 'nor', 'uv', 'col']) for (const x of m[k]) o[k].push(x); for (const i of m.idx) o.idx.push(i + f); } return o; };
function quatOf(m, i, size) {
  const e = (r, c) => m[i + c * 4 + r] / size, t = e(0, 0) + e(1, 1) + e(2, 2); let x, y, z, w;
  if (t > 0) { const s = 0.5 / Math.sqrt(t + 1); w = 0.25 / s; x = (e(2, 1) - e(1, 2)) * s; y = (e(0, 2) - e(2, 0)) * s; z = (e(1, 0) - e(0, 1)) * s; }
  else if (e(0, 0) > e(1, 1) && e(0, 0) > e(2, 2)) { const s = 2 * Math.sqrt(1 + e(0, 0) - e(1, 1) - e(2, 2)); w = (e(2, 1) - e(1, 2)) / s; x = 0.25 * s; y = (e(0, 1) + e(1, 0)) / s; z = (e(0, 2) + e(2, 0)) / s; }
  else if (e(1, 1) > e(2, 2)) { const s = 2 * Math.sqrt(1 + e(1, 1) - e(0, 0) - e(2, 2)); w = (e(0, 2) - e(2, 0)) / s; x = (e(0, 1) + e(1, 0)) / s; y = 0.25 * s; z = (e(1, 2) + e(2, 1)) / s; }
  else { const s = 2 * Math.sqrt(1 + e(2, 2) - e(0, 0) - e(1, 1)); w = (e(1, 0) - e(0, 1)) / s; x = (e(0, 2) + e(2, 0)) / s; y = (e(1, 2) + e(2, 1)) / s; z = 0.25 * s; }
  return [x, y, z, w];
}

/** One file being written: a line of JSON, then the lists of numbers it points to. */
export function parcel(head) {
  const blobs = [], kept = new Map(); let at = 0; Object.assign(head, { shapes: [] });
  const push = b => { const u = new Uint8Array(b.buffer, b.byteOffset, b.byteLength), pad = (4 - u.length % 4) % 4; blobs.push(u, new Uint8Array(pad)); const was = at; at += u.length + pad; return was; };
  return {
    shape(m) {
      if (!m.idx.length) throw new Error('there’s nothing left of this one. Loosen less, or drop it');
      const same = createHash('sha256').update(JSON.stringify(m)).digest('hex'); if (kept.has(same)) return kept.get(same);      // two weights that came out alike are stored once
      const n = m.pos.length / 3, span = (l, k) => { const lo = Array(k).fill(Infinity), hi = Array(k).fill(-Infinity); l.forEach((x, i) => { lo[i % k] = Math.min(lo[i % k], x); hi[i % k] = Math.max(hi[i % k], x); }); return [lo, hi.map((x, i) => Math.max(1e-6, x - lo[i]))]; }, whole = (l, k, [lo, size]) => Uint16Array.from(l, (x, i) => Math.round((x - lo[i % k]) / size[i % k] * 65535)), box = span(m.pos, 3), cut = span(m.uv, 2);
      const start = push(whole(m.pos, 3, box)); push(whole(m.uv, 2, cut)); push(Int8Array.from(m.nor, x => Math.round(Math.max(-1, Math.min(1, x)) * 127))); push(Uint8Array.from(m.col.filter((_, i) => i % 4 < 3), x => Math.round(Math.max(0, Math.min(1, x)) * 255))); push((n > 65535 ? Uint32Array : Uint16Array).from(m.idx));
      head.shapes.push({ n, t: count(m), at: start, box, cut }); kept.set(same, head.shapes.length - 1); return head.shapes.length - 1;
    },
    spots(list) { const n = list.length / 16, out = new Int16Array(n * 8); for (let i = 0; i < n; i++) { const m = i * 16, s = Math.hypot(list[m], list[m + 1], list[m + 2]), q = quatOf(list, m, s); if (s > 1.02 || [0, 1, 2].some(k => Math.abs(list[m + 12 + k]) > 6.5)) throw new Error('something is too big, or too far from the house, for the file'); out.set([...[0, 1, 2].map(k => Math.round(list[m + 12 + k] * 5000)), ...q.map(x => Math.round(x * 32767)), Math.round(s * 32000)], i * 8); } return [push(out), n]; },
    /** For copies that are stretched more one way than another: the whole of each, nothing rounded off. */
    placed(list) { const n = list.length / 16; return [push(Float32Array.from(list.filter((_, i) => i % 4 < 3))), n, 1]; },
    bytes() { const line = Buffer.from(JSON.stringify(head) + '\n'), pad = Buffer.alloc((4 - line.length % 4) % 4, 32); return Buffer.concat([line.subarray(0, -1), pad, Buffer.from('\n'), ...blobs]); },
  };
}
