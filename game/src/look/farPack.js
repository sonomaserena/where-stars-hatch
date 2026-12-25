// The planet from far away and everybody round it (D-122), as tools/bake-faraway.mjs packed them from the shapes Serena approved in the
// look-dev room. Engine-free: this hands back plain lists of points. The room shades its Moon with the same few lines.
const mix = (a, b, t) => a + (b - a) * t, ease = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const NIGHT = [0.150, 0.150, 0.270];
/** How the Moon is dyed tonight: night-blue on the side the sun isn't, light on the other, soft where they meet.
 *  lit: how much of her is lit, 0 to 1. waxing: growing. shade(point) is 1 in the light and 0 in the dark. */
export function moonlight(lit, waxing = true) { const f = Math.acos(Math.min(1, Math.max(0, 1 - lit)) * 2 - 1), a = waxing ? f : -f, sun = [Math.sin(a), 0, -Math.cos(a)]; return { night: NIGHT, shade: p => { const l = Math.hypot(...p) || 1; return ease(-0.17, 0.21, (p[0] * sun[0] + p[1] * sun[1] + p[2] * sun[2]) / l); } }; }
/** The same for a dye. k is 1 in the light. */
export const nightDye = (hex, k) => '#' + [1, 3, 5].map((i, j) => { const c = parseInt(hex.slice(i, i + 2), 16) / 255, l = c ** 2.2; return Math.round(255 * (l * mix(NIGHT[j], 1, k)) ** (1 / 2.2)).toString(16).padStart(2, '0'); }).join('');
/** The blue of snow by moonlight, for a night when everyone's asleep: what each colour is turned down to. A lit window keeps its own light. */
export const MOONLIT = [0.24, 0.25, 0.62];
const dim = (hex, k) => '#' + [1, 3, 5].map((i, j) => Math.round(255 * Math.min(1, (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2 * k[j]) ** (1 / 2.2)).toString(16).padStart(2, '0')).join('');

/** One packed file. groups: what moves together. pieces: joined shapes, one to a cloth. lots: one small shape many times over. */
export function openFar(bytes) {
  const u = new Uint8Array(bytes.buffer ? bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) : bytes), end = u.indexOf(10) + 1, head = JSON.parse(new TextDecoder().decode(u.subarray(0, end))), pad = n => n + (4 - n % 4) % 4;
  // light(point): how much of each colour is left there, for the Moon's dark side or a moonlit night. Colours stay as they're seen on a screen, so eight bits are enough in the dark
  function shape(i, light = null) {
    const { n, t, at, box: [lo, size], cut: [from, span] } = head.shapes[i]; let a = end + at; const take = (T, k) => { const x = new T(u.buffer, a, k); a += pad(x.byteLength); return x; };
    const P = take(Uint16Array, n * 3), U = take(Uint16Array, n * 2), N = take(Int8Array, n * 3), C = take(Uint8Array, n * 3), idx = take(n > 65535 ? Uint32Array : Uint16Array, t * 3), o = { positions: new Float32Array(n * 3), normals: new Float32Array(n * 3), uvs: new Float32Array(n * 2), colors: new Uint8Array(n * 4), indices: idx }, p = [0, 0, 0];
    for (let v = 0; v < n; v++) { for (let k = 0; k < 3; k++) { p[k] = o.positions[v * 3 + k] = lo[k] + P[v * 3 + k] / 65535 * size[k]; o.normals[v * 3 + k] = N[v * 3 + k] / 127; } const l = light && light(p); for (let k = 0; k < 3; k++) o.colors[v * 4 + k] = l ? C[v * 3 + k] * l[k] ** (1 / 2.2) : C[v * 3 + k]; o.colors[v * 4 + 3] = 255; for (let k = 0; k < 2; k++) o.uvs[v * 2 + k] = from[k] + U[v * 2 + k] / 65535 * span[k]; }
    return o;
  }
  // where each copy goes, as sixteen numbers the way the engine wants them. every: one in how many, each that much wider
  function spots({ at, n, far, big }, every = 1) {
    const L = new Int16Array(u.buffer, end + at, n * 10), many = Math.ceil(n / every), out = new Float32Array(many * 16), K = big / 32767, F = far / 32767, wide = Math.sqrt(every);
    for (let i = 0; i < many; i++) { const o = i * every * 10, x = L[o + 3] / 32767, y = L[o + 4] / 32767, z = L[o + 5] / 32767, w = L[o + 6] / 32767, a = L[o + 7] * K * wide, b = L[o + 8] * K, c = L[o + 9] * K, m = i * 16;
      out[m] = (1 - 2 * (y * y + z * z)) * a; out[m + 1] = 2 * (x * y + z * w) * a; out[m + 2] = 2 * (x * z - y * w) * a; out[m + 4] = 2 * (x * y - z * w) * b; out[m + 5] = (1 - 2 * (x * x + z * z)) * b; out[m + 6] = 2 * (y * z + x * w) * b; out[m + 8] = 2 * (x * z + y * w) * c; out[m + 9] = 2 * (y * z - x * w) * c; out[m + 10] = (1 - 2 * (x * x + y * y)) * c; out[m + 12] = L[o] * F; out[m + 13] = L[o + 1] * F; out[m + 14] = L[o + 2] * F; out[m + 15] = 1; }
    return out;
  }
  return {
    small: kind => shape(head.small[kind]), triangles: kind => head.shapes[head.small[kind]].t,
    /** The groups, ready to hang. phase: [how much of the Moon is lit, waxing], for the Moon's own file. night: by moonlight. every: one loose fibre in how many. */
    groups({ phase = null, night = false, every = 1 } = {}) {
      return head.groups.map((g, i) => {
        const moon = phase && i === 0 && moonlight(...phase), dark = moon && moon.night, face = moon && (p => { if (Math.hypot(...p) > 1.13) return [1, 1, 1]; const t = moon.shade(p); return dark.map(n => mix(n, 1, t)); });
        const lots = []; for (const l of g.lots) {
          const dye = night && l.dye ? dim(l.dye, MOONLIT) : l.dye, all = spots(l, l.kind === 'fibre' ? every : 1); if (!moon || !l.dye) { lots.push({ ...l, dye, spots: all }); continue; }
          // the wool on her face in four shades, from the dark side to the light one. What stands on her keeps its own colour
          const bins = [[], [], [], []]; for (let m = 0; m < all.length; m += 16) { const p = [all[m + 12], all[m + 13], all[m + 14]]; bins[Math.hypot(...p) > 1.13 ? 3 : Math.min(3, Math.floor(moon.shade(p) * 3.999))].push(m); }
          bins.forEach((b, k) => { if (!b.length) return; const some = new Float32Array(b.length * 16); b.forEach((m, j) => some.set(all.subarray(m, m + 16), j * 16)); lots.push({ ...l, dye: nightDye(dye, [0, 0.33, 0.67, 1][k]), spots: some }); });
        }
        return { ...g.move, on: g.on, lots, pieces: g.pieces.map(p => ({ ...p, mesh: () => shape(p.shape, face || (night && p.wears !== 'glow' && p.wears !== 'halo' ? () => MOONLIT : null)) })) };
      });
    },
  };
}
