// Reads a packed house: a line of JSON, then the lists of numbers it points to. The Nest's file and the cottage's are both written this way
// (tools/bake-nest.mjs, tools/packing.mjs). Engine-free: this hands back plain lists of points.
export function readPack(bytes) {
  const u = new Uint8Array(bytes.buffer ? bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) : bytes), end = u.indexOf(10) + 1, head = JSON.parse(new TextDecoder().decode(u.subarray(0, end))), pad = n => n + (4 - n % 4) % 4;
  function shape(i) {
    const { n, t, at, box: [lo, size], cut: [from, span] } = head.shapes[i]; let a = end + at; const take = (T, k) => { const x = new T(u.buffer, a, k); a += pad(x.byteLength); return x; };
    const P = take(Uint16Array, n * 3), U = take(Uint16Array, n * 2), N = take(Int8Array, n * 3), C = take(Uint8Array, n * 3), idx = take(n > 65535 ? Uint32Array : Uint16Array, t * 3), o = { positions: new Float32Array(n * 3), normals: new Float32Array(n * 3), uvs: new Float32Array(n * 2), colors: new Uint8Array(n * 4), indices: idx };
    for (let v = 0; v < n; v++) { for (let k = 0; k < 3; k++) { o.positions[v * 3 + k] = lo[k] + P[v * 3 + k] / 65535 * size[k]; o.normals[v * 3 + k] = N[v * 3 + k] / 127; o.colors[v * 4 + k] = C[v * 3 + k]; } o.colors[v * 4 + 3] = 255; for (let k = 0; k < 2; k++) o.uvs[v * 2 + k] = from[k] + U[v * 2 + k] / 65535 * span[k]; }
    return o;
  }
  // where each copy of a small thing goes: a turned and scaled square of sixteen numbers, as the engine's instancing wants them
  function spots([at, n, whole]) {
    if (whole) { const L = new Float32Array(u.buffer, end + at, n * 12), out = new Float32Array(n * 16); for (let i = 0; i < n; i++) for (let c = 0; c < 4; c++) { for (let k = 0; k < 3; k++) out[i * 16 + c * 4 + k] = L[i * 12 + c * 3 + k]; out[i * 16 + c * 4 + 3] = c === 3 ? 1 : 0; } return out; }
    const L = new Int16Array(u.buffer, end + at, n * 8), out = new Float32Array(n * 16);
    for (let i = 0; i < n; i++) { const o = i * 8, [x, y, z, w] = [3, 4, 5, 6].map(k => L[o + k] / 32767), s = L[o + 7] / 32000; out.set([(1 - 2 * (y * y + z * z)) * s, 2 * (x * y + z * w) * s, 2 * (x * z - y * w) * s, 0, 2 * (x * y - z * w) * s, (1 - 2 * (x * x + z * z)) * s, 2 * (y * z + x * w) * s, 0, 2 * (x * z + y * w) * s, 2 * (y * z - x * w) * s, (1 - 2 * (x * x + y * y)) * s, 0, L[o] / 5000, L[o + 1] / 5000, L[o + 2] / 5000, 1], i * 16); }
    return out;
  }
  // many copies as one piece. list: a small shape and where its copies stand. change: a last word on where, before they're joined
  function join(list, change = m => m) {
    let n = 0, t = 0; const all = list.map(([s, l]) => { const o = shape(s), m = change(spots(l)); n += o.positions.length / 3 * m.length / 16; t += o.indices.length * m.length / 16; return [o, m]; }), out = { positions: new Float32Array(n * 3), normals: new Float32Array(n * 3), uvs: new Float32Array(n * 2), colors: new Uint8Array(n * 4), indices: new Uint32Array(t) }; let v = 0, i = 0;
    for (const [o, M] of all) for (let c = 0; c < M.length; c += 16) {
      const s = Math.hypot(M[c], M[c + 1], M[c + 2]), many = o.positions.length / 3;
      for (let p = 0; p < many; p++) for (let k = 0; k < 3; k++) { out.positions[(v + p) * 3 + k] = M[c + k] * o.positions[p * 3] + M[c + 4 + k] * o.positions[p * 3 + 1] + M[c + 8 + k] * o.positions[p * 3 + 2] + M[c + 12 + k]; out.normals[(v + p) * 3 + k] = (M[c + k] * o.normals[p * 3] + M[c + 4 + k] * o.normals[p * 3 + 1] + M[c + 8 + k] * o.normals[p * 3 + 2]) / s; }
      out.uvs.set(o.uvs, v * 2); out.colors.set(o.colors, v * 4); for (const x of o.indices) out.indices[i++] = x + v; v += many;
    }
    return out;
  }
  return { head, shape, spots, join };
}
