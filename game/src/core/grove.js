// The trees and bushes from Serena's approved sheets (D-114, D-115), as tools/bake-trees.mjs packed them: a few small shapes, and
// where each one goes. This opens the file and puts a plant together, for standing beside (0), a few steps off (1), across the garden (2) or from up above (3). Engine-free.
// What a surface is made of travels in the fourth number of its colour, so a whole tree is one drawing.
export const KIND = { wood: 0, felt: 1, snow: 2, stone: 3, brass: 4, glass: 5, ice: 6 };

// Beside a tree one unit tall: how high its crown's middle is and how far it spreads, for stepping aside (foliage.js). Then the
// shortest and tallest it grows here, in metres. The sheets' own heights are a little more, for a world less small than this one
export const SIZES = {
  cloudblossom: { crown: 0.70, reach: 0.55, least: 2.4, tall: 3.2 }, willow: { crown: 0.62, reach: 0.56, least: 3.0, tall: 3.6 }, apple: { crown: 0.70, reach: 0.57, least: 2.3, tall: 3.0 },
  woodland: { crown: 0.68, reach: 0.44, least: 2.9, tall: 4.4 }, whispering: { crown: 0.74, reach: 0.50, least: 2.7, tall: 3.7 }, moonleaf: { crown: 0.70, reach: 0.47, least: 2.5, tall: 3.4 },
  mitten: { crown: 0.55, reach: 0.55, least: 2.4, tall: 3.2 }, nightcap: { crown: 0.60, reach: 0.55, least: 4.3, tall: 4.3 },      // the Mitten Spruce, young and old (D-121)
  moonshrub: { least: 0.62, tall: 0.82 }, berry: { least: 0.55, tall: 0.74 }, garden: { least: 0.60, tall: 0.85 },
};

export function openGrove(bytes) {
  const u = new Uint8Array(bytes.buffer ? bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) : bytes), end = u.indexOf(10) + 1, head = JSON.parse(new TextDecoder().decode(u.subarray(0, end))), pad = n => n + (4 - n % 4) % 4;
  const shapes = head.shapes.map(([n, t, at, kind]) => { const a = end + at, b = a + pad(n * 6), c = b + pad(n * 3), d = c + pad(n * 3); return { n, t, kind, pos: new Int16Array(u.buffer, a, n * 3), nor: new Int8Array(u.buffer, b, n * 3), col: new Uint8Array(u.buffer, c, n * 3), idx: new Uint16Array(u.buffer, d, t * 3) }; });
  const spots = (at, n) => new Int16Array(u.buffer, end + at, n * 8);
  // parts: [shape, where each copy goes]. Without a list it stands where it was made
  function join(parts) {
    let n = 0, t = 0; for (const [s, l] of parts) { const m = l ? l.length / 8 : 1; n += shapes[s].n * m; t += shapes[s].t * m; }
    const positions = new Float32Array(n * 3), normals = new Float32Array(n * 3), colors = new Uint8Array(n * 4), indices = new Uint32Array(t * 3); let v = 0, i = 0;
    for (const [s, l] of parts) {
      const S = shapes[s], K = S.kind * 32 + 16;
      for (let c = 0, m = l ? l.length / 8 : 1; c < m; c++) {
        let r = [1, 0, 0, 0, 1, 0, 0, 0, 1], k = 1 / 16000, px = 0, py = 0, pz = 0;
        if (l) { const o = c * 8, x = l[o + 3] / 32767, y = l[o + 4] / 32767, z = l[o + 5] / 32767, w = l[o + 6] / 32767; px = l[o] / 16000; py = l[o + 1] / 16000; pz = l[o + 2] / 16000; k *= l[o + 7] / 32000;
          r = [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w), 2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w), 2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]; }
        const [a, b, d, e, f, g, h, q, j] = r, P = S.pos, N = S.nor, C = S.col;
        for (let p = 0; p < S.n; p++) { const o = p * 3, x = P[o] * k, y = P[o + 1] * k, z = P[o + 2] * k, nx = N[o] / 127, ny = N[o + 1] / 127, nz = N[o + 2] / 127, at = (v + p) * 3, ct = (v + p) * 4;
          positions[at] = a * x + b * y + d * z + px; positions[at + 1] = e * x + f * y + g * z + py; positions[at + 2] = h * x + q * y + j * z + pz; normals[at] = a * nx + b * ny + d * nz; normals[at + 1] = e * nx + f * ny + g * nz; normals[at + 2] = h * nx + q * ny + j * nz; colors[ct] = C[o]; colors[ct + 1] = C[o + 1]; colors[ct + 2] = C[o + 2]; colors[ct + 3] = K; }
        for (let p = 0; p < S.t * 3; p++) indices[i++] = S.idx[p] + v; v += S.n;
      }
    }
    return { positions, normals, colors, indices };
  }
  const lot = far => l => [l[far], spots(...l.slice(-2))];     // lanterns come in one weight only
  return {
    season: head.season, kinds: Object.keys(head.plants), high: id => head.plants[id].high, lamps: id => head.plants[id].lamps,
    grow: (id, far = 0) => join([...head.plants[id].still.map(s => [s[far]]), ...head.plants[id].lots.map(lot(far))]),
    lights: id => head.plants[id].lights.length ? join(head.plants[id].lights.map(lot(0))) : null,
  };
}
