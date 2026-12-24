// The Nest as tools/bake-nest.mjs packed it, from the shapes Serena accepted in the look-dev room (D-124). The room and the
// garden both open this one file, so there's only one house. Everything comes in four weights: close by (0), with the whole
// house in view (1), across the garden (2) and far off (3). Pieces that share a cloth are already joined, because every separate piece is another trip for the phone.
// Engine-free: this hands back plain lists of points.
// how much of the world, in metres from top to bottom, the picture takes in at the house: past each number the next lighter
// weight will do. Metres of distance alone wouldn't say, because the room looks through a longer lens than the garden
export const FAR = [4.6, 9.5, 20];
/** Which weight to draw. was: the one there now, so it doesn't flicker between two. fov: from top to bottom, in degrees. */
export const weightAt = (metres, fov, was = 0) => { const seen = 2 * metres * Math.tan(fov * Math.PI / 360); const i = FAR.findIndex((f, i) => seen < f * (was > i ? 0.95 : 1.05)); return i < 0 ? FAR.length : i; };

export function openNest(bytes) {
  const u = new Uint8Array(bytes.buffer ? bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) : bytes), end = u.indexOf(10) + 1, head = JSON.parse(new TextDecoder().decode(u.subarray(0, end))), pad = n => n + (4 - n % 4) % 4;
  function shape(i) {
    const { n, t, at, box: [lo, size], cut: [from, span] } = head.shapes[i]; let a = end + at; const take = (T, k) => { const x = new T(u.buffer, a, k); a += pad(x.byteLength); return x; };
    const P = take(Uint16Array, n * 3), U = take(Uint16Array, n * 2), N = take(Int8Array, n * 3), C = take(Uint8Array, n * 3), idx = take(n > 65535 ? Uint32Array : Uint16Array, t * 3), o = { positions: new Float32Array(n * 3), normals: new Float32Array(n * 3), uvs: new Float32Array(n * 2), colors: new Uint8Array(n * 4), indices: idx };
    for (let v = 0; v < n; v++) { for (let k = 0; k < 3; k++) { o.positions[v * 3 + k] = lo[k] + P[v * 3 + k] / 65535 * size[k]; o.normals[v * 3 + k] = N[v * 3 + k] / 127; o.colors[v * 4 + k] = C[v * 3 + k]; } o.colors[v * 4 + 3] = 255; for (let k = 0; k < 2; k++) o.uvs[v * 2 + k] = from[k] + U[v * 2 + k] / 65535 * span[k]; }
    return o;
  }
  // where each copy of a small thing goes: a turned and scaled square of sixteen numbers, as the engine's instancing wants them
  function spots([at, n]) {
    const L = new Int16Array(u.buffer, end + at, n * 8), out = new Float32Array(n * 16);
    for (let i = 0; i < n; i++) { const o = i * 8, [x, y, z, w] = [3, 4, 5, 6].map(k => L[o + k] / 32767), s = L[o + 7] / 32000; out.set([(1 - 2 * (y * y + z * z)) * s, 2 * (x * y + z * w) * s, 2 * (x * z - y * w) * s, 0, 2 * (x * y - z * w) * s, (1 - 2 * (x * x + z * z)) * s, 2 * (y * z + x * w) * s, 0, 2 * (x * z + y * w) * s, 2 * (y * z - x * w) * s, (1 - 2 * (x * x + y * y)) * s, 0, L[o] / 5000, L[o + 1] / 5000, L[o + 2] / 5000, 1], i * 16); }
    return out;
  }
  // many copies as one piece
  function join(list, settle) {
    let n = 0, t = 0; const all = list.map(([s, l]) => { const o = shape(s); let m = spots(l); if (settle) { const keep = []; for (let c = 0; c < m.length; c += 16) { const up = settle(m[c + 12], m[c + 13], m[c + 14]); if (up !== null) { const q = m.slice(c, c + 16); q[13] += up; keep.push(...q); } } m = Float32Array.from(keep); } n += o.positions.length / 3 * m.length / 16; t += o.indices.length * m.length / 16; return [o, m]; }), out = { positions: new Float32Array(n * 3), normals: new Float32Array(n * 3), uvs: new Float32Array(n * 2), colors: new Uint8Array(n * 4), indices: new Uint32Array(t) }; let v = 0, i = 0;
    for (const [o, M] of all) for (let c = 0; c < M.length; c += 16) {
      const s = Math.hypot(M[c], M[c + 1], M[c + 2]), many = o.positions.length / 3;
      for (let p = 0; p < many; p++) for (let k = 0; k < 3; k++) { out.positions[(v + p) * 3 + k] = M[c + k] * o.positions[p * 3] + M[c + 4 + k] * o.positions[p * 3 + 1] + M[c + 8 + k] * o.positions[p * 3 + 2] + M[c + 12 + k]; out.normals[(v + p) * 3 + k] = (M[c + k] * o.normals[p * 3] + M[c + 4 + k] * o.normals[p * 3 + 1] + M[c + 8 + k] * o.normals[p * 3 + 2]) / s; }
      out.uvs.set(o.uvs, v * 2); out.colors.set(o.colors, v * 4); for (const x of o.indices) out.indices[i++] = x + v; v += many;
    }
    return out;
  }
  return {
    from: head.from, parts: Object.keys(head.parts), seasons: Object.keys(head.seasons),
    /** One joined piece, already standing where it goes. Undefined if it's left out at that weight. */
    part: (name, far = 0) => { const s = head.parts[name][far]; return s === null || s === undefined ? undefined : shape(s); },
    /** A season's ivy, flowers and fallen leaves, all in one piece. Winter has none. settle(x, y, z) says how far to raise the one standing
     *  there, for ground that isn't the room's, or null to leave it out. */
    dressing: (season, far = 0, only = '', settle = null) => { const l = head.seasons[season].filter(([, , k]) => k.startsWith(only)); return l.length ? join(l.map(([shapes, where]) => [shapes[far], where]), settle) : undefined; },
    /** The moss along the doorstep's edge, all in one piece. */
    edge: (far = 0) => join([[head.edge[far], head.edgeAt]]),
    /** The strands friends have given, in order, as one piece, and where each one ends in it: draw up to ends[n - 1] for n. */
    strands: (far = 0) => ({ ...shape(head.strands[far].shape), ends: head.strands[far].ends }),
    /** Loose fibres on the roof: one fibre, and where they stand. The first `under` stay when there's snow on top. */
    fibres: (far = 0) => { const f = head.fibres[far]; return f && { shape: shape(f.shape), spots: spots(f.spots), under: f.under }; },
  };
}
