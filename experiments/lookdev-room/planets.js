// The planets, made in code to match concept-art/environment/SKY-003-overview-r01.png. Shapes only: no PlayCanvas in here, so
// check.mjs can grow them too. planets-in-room.js puts the cloths on.
// Each is 1 across the radius with its face toward +z. Faces are placed by where the painting has them: x and y from the middle,
// with 1 at the edge, so a number here can be read straight off the sheet.
const TAU = 2 * Math.PI, RAD = Math.PI / 180;
const mix = (a, b, t) => a + (b - a) * t, clamp = x => Math.min(1, Math.max(0, x)), ease = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const add = (a, b, k = 1) => a.map((x, i) => x + b[i] * k), sub = (a, b) => a.map((x, i) => x - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], size = a => Math.hypot(...a), norm = a => { const l = size(a) || 1; return a.map(x => x / l); };
const lin = h => [1, 3, 5].map(i => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2), blend = (a, b, t) => a.map((x, i) => mix(x, b[i], t));
const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const hash = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
const noise = ([x, y, z]) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), u = ease(0, 1, x - i), v = ease(0, 1, y - j), w = ease(0, 1, z - k), at = (a, b, c) => hash(i + a, j + b, k + c); return mix(mix(mix(at(0, 0, 0), at(1, 0, 0), u), mix(at(0, 1, 0), at(1, 1, 0), u), v), mix(mix(at(0, 0, 1), at(1, 0, 1), u), mix(at(0, 1, 1), at(1, 1, 1), u), v), w); };
const lumps = (d, k) => noise(d.map(x => x * k + 9)) - 0.5;
const turnX = (p, a) => [p[0], p[1] * Math.cos(a) - p[2] * Math.sin(a), p[1] * Math.sin(a) + p[2] * Math.cos(a)], turnY = (p, a) => [p[0] * Math.cos(a) + p[2] * Math.sin(a), p[1], -p[0] * Math.sin(a) + p[2] * Math.cos(a)], turnZ = (p, a) => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a), p[2]];
const curve = (P, n) => Array.from({ length: n + 1 }, (_, k) => { const f = k / n * (P.length - 1), i = Math.min(P.length - 2, Math.floor(f)), u = f - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; return b.map((_, m) => 0.5 * (2 * b[m] + (c[m] - a[m]) * u + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * u * u + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * u ** 3)); });

// ---------- drawing ----------
export const fresh = () => ({ pos: [], nor: [], uv: [], col: [], idx: [] });
export const triangles = o => o.idx.length / 3;
// smooth normals, with points in the same place treated as one, so nothing has a seam where it closes
export function smooth(o) {
  const sum = new Map(), n = o.pos.length / 3, at = i => [o.pos[i * 3], o.pos[i * 3 + 1], o.pos[i * 3 + 2]], keys = Array.from({ length: n }, (_, i) => at(i).map(x => Math.round(x * 20000)).join());
  for (let t = 0; t < o.idx.length; t += 3) { const [a, b, c] = [o.idx[t], o.idx[t + 1], o.idx[t + 2]], p = at(a), f = cross(sub(at(b), p), sub(at(c), p)); for (const i of [a, b, c]) { const s = sum.get(keys[i]); if (s) { s[0] += f[0]; s[1] += f[1]; s[2] += f[2]; } else sum.set(keys[i], [...f]); } }
  o.nor = []; for (let i = 0; i < n; i++) o.nor.push(...norm(sum.get(keys[i]) || [0, 1, 0])); return o;
}
// a sheet of points, rows by columns, turned to face `out`
function sheet(o, rows, cols, at, out) {
  const first = o.pos.length / 3, W = cols + 1; for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) { const q = at(j, i); o.pos.push(...q.p); o.uv.push(...q.uv); o.col.push(...q.c, 1); }
  const P = i => o.pos.slice((first + i) * 3, (first + i) * 3 + 3); let sign = 0; for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i += 3) { const k = j * W + i, m = P(k); sign += dot(cross(sub(P(k + 1), m), sub(P(k + W), m)), out(m, j, i)); }
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const a = first + j * W + i, b = a + W; o.idx.push(...(sign > 0 ? [a, a + 1, b, a + 1, b + 1, b] : [a, b, a + 1, a + 1, b, b + 1])); }
}
// a ball with no poles, so a cloth never pinches: six sides of a box, blown round
function ball(o, n, point, colour) {
  const F = [[[1, 0, 0], [0, 1, 0]], [[0, 0, -1], [0, 1, 0]], [[-1, 0, 0], [0, 1, 0]], [[0, 0, 1], [0, 1, 0]], [[1, 0, 0], [0, 0, -1]], [[1, 0, 0], [0, 0, 1]]];
  F.forEach(([s, t], f) => sheet(o, n, n, (j, i) => { const u = (i / n - 0.5) * Math.PI / 2, v = (j / n - 0.5) * Math.PI / 2, d = norm(add(add(cross(s, t), s, Math.tan(u)), t, Math.tan(v))); return { p: point(d), uv: [u + f * 0.37, v + f * 0.61], c: colour(d) }; }, m => m)); return o;
}
// the same ball in rings, for a cloth with ribs or gathers that run round it. up: which way its pole points
function ringed(o, rows, cols, point, colour) { sheet(o, rows, cols, (j, i) => { const f = (j / rows - 0.5) * Math.PI, a = i / cols * TAU, d = [Math.cos(f) * Math.sin(a % TAU), Math.sin(f), Math.cos(f) * Math.cos(a % TAU)]; return { p: point(d, f, a), uv: [a, f], c: colour(d, f, a) }; }, m => m); return o; }
// A strand of yarn along a line of points. Its twist is in the picture on it (planets-in-room.js), so uv is laid out as one
// whole turn of the twist to a tile. closed: a loop, and its twist is stretched a little to meet itself
function cord(o, P, wide, colour, { around = 7, twist = 0.30, closed = false, flat = 1, up = null, taper = 0 } = {}) {
  const n = P.length - 1, L = [0]; for (let i = 1; i <= n; i++) L.push(L[i - 1] + size(sub(P[i], P[i - 1]))); const T = closed ? L[n] / Math.max(1, Math.round(L[n] / twist)) : twist; let s = null;
  const S = P.map((p, i) => { const t = norm(sub(P[closed && i === n ? 1 : Math.min(n, i + 1)], P[closed && i === 0 ? n - 1 : Math.max(0, i - 1)])), u0 = up ? norm(up(p)) : null; s = u0 ? norm(cross(t, u0)) : s ? norm(sub(s, t.map(x => x * dot(s, t)))) : norm(cross(t, Math.abs(t[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])); const k = taper ? Math.min(1, Math.min(L[i], L[n] - L[i]) / taper) ** 0.5 : 1; return { p, s, u: cross(s, t), w: (typeof wide === 'function' ? wide(L[i] / L[n]) : wide) * Math.max(0.05, k) }; });
  const first = o.pos.length; sheet(o, n, around, (j, i) => { const q = S[j], a = (i % around) / around * TAU; return { p: add(add(q.p, q.s, q.w * Math.cos(a)), q.u, q.w * flat * Math.sin(a)), uv: [L[j] / T, i / around], c: typeof colour === 'function' ? colour(L[j] / L[n], a) : colour }; }, (m, j) => sub(m, S[j].p)); return first;
}
const bead = (o, at, r, c, n = 8) => sheet(o, n, n * 2, (j, i) => { const v = j / n * Math.PI, a = (i % (n * 2)) / (n * 2) * TAU, d = [Math.sin(v) * Math.cos(a), Math.cos(v), Math.sin(v) * Math.sin(a)]; return { p: d.map((x, k) => at[k] + x * (Array.isArray(r) ? r[k] : r)), uv: [i * 0.05, j * 0.05], c }; }, m => sub(m, at));
// one of many: where it stands, which way it points, how far it's turned and how big
function stand(list, p, up, turn, k) { const y = norm(up), x0 = norm(cross(Math.abs(y[1]) > 0.98 ? [0, 0, 1] : [0, 1, 0], y)), z0 = cross(x0, y), c = Math.cos(turn), s = Math.sin(turn), x = add(x0.map(v => v * c), z0, s), z = cross(x, y); k = Array.isArray(k) ? k : [k, k, k]; list.push(...x.map(v => v * k[0]), 0, ...y.map(v => v * k[1]), 0, ...z.map(v => v * k[2]), 0, ...p, 1); }

// ---------- the small things drawn many times ----------
// a loose fibre: a hair-thin strip, 1 long, lying along +z in a low arc. It takes its light from the surface under it, so it never
// shows up black against the felt
export function fibre(wide = 0.016, high = 0.16) { const o = fresh(); for (let j = 0; j <= 4; j++) for (const e of [-1, 1]) { const t = j / 4; o.pos.push(e * wide * (1 - 0.6 * t) + 0.10 * Math.sin(t * 2.6), high * Math.sin(t * 2.5), t - 0.3); o.uv.push(e * 0.004, t * 0.1); o.col.push(1, 1, 1, 1); o.nor.push(0, 1, 0); if (j && e === 1) { const k = o.pos.length / 3; o.idx.push(k - 4, k - 3, k - 2, k - 3, k - 1, k - 2); } } return o; }
// the cut end of a strand in a pom-pom: a soft club, dark where it goes in
export function clump() { const o = fresh(), A = 6, R = [[0, 0.45], [0.40, 0.80], [0.72, 1], [0.90, 0.66], [1, 0.05]]; for (const [h, w] of R) for (let i = 0; i <= A; i++) { const a = i / A * TAU; o.pos.push(Math.cos(a) * w, h, Math.sin(a) * w); o.uv.push(i / A * 0.25, h * 0.25); const k = mix(0.42, 1, ease(0.45, 1, h)); o.col.push(k, mix(k, 1, 0.06), k, 1); } for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < A; i++) { const a = j * (A + 1) + i, b = a + A + 1; o.idx.push(a, b, a + 1, a + 1, b, b + 1); } smooth(o); for (let i = 0; i < o.nor.length; i += 3) { const n = norm([o.nor[i] * 0.45, 1 + 0.3 * o.nor[i + 1], o.nor[i + 2] * 0.45]); o.nor[i] = n[0]; o.nor[i + 1] = n[1]; o.nor[i + 2] = n[2]; } return o; }
// one stitch: a grain of rice lying along +z, 1 long
export function stitch() { const o = fresh(); sheet(o, 6, 6, (j, i) => { const t = j / 6, a = (i % 6) / 6 * TAU, w = 0.20 * Math.sin(Math.PI * mix(0.06, 0.94, t)) ** 0.6; return { p: [Math.cos(a) * w, Math.sin(a) * w + 0.10 * Math.sin(Math.PI * t), t - 0.5], uv: [t, i / 6], c: [1, 1, 1] }; }, m => [m[0], m[1] - 0.05, 0]); return smooth(o); }

// ---------- faces ----------
const BROWN = lin('#6d4030'), DUSK = lin('#5b3a4e');
// where the painting's (x, y) lands on a planet. R: how far out its surface is in that direction
const onto = (R = () => 1) => (x, y, h = 0) => { const k = Math.min(0.999, Math.hypot(x, y)) / (Math.hypot(x, y) || 1), d = [x * k, y * k, Math.sqrt(Math.max(0, 1 - (x * k) ** 2 - (y * k) ** 2))]; return d.map(v => v * (R(d) + h)); };
// Asleep: two curves of thread, a small mouth, pink cheeks. at: the middle of the face. Everything else is how far from it
function face(parts, at, { eyes = 0.34, eyeY = 0, lid = 0.13, dip = 0.055, mouth = [0, -0.17], smile = 0.065, curl = 0.035, cheeks = 0.47, cheekY = -0.13, cheek = 0.12, pink = '#e8807f', roll = 0, middle = [0, 0], thread = 0.0145, ink = BROWN, lashes = 0, brows = false, soft = false, sly = false } = {}) {
  const put = (x, y, h) => { const c = Math.cos(roll), s = Math.sin(roll); return at(middle[0] + x * c - y * s, middle[1] + x * s + y * c, h); }, up = p => p, line = (P, w = thread, to = parts.thread) => cord(to, curve(P.map(([x, y]) => put(x, y, w * 0.55)), 16), w, ink, { around: 7, twist: w * 7, up, taper: w * 1.6 });
  const bow = (x, y, w, d) => [-1, -0.62, 0, 0.62, 1].map(t => [x + t * w, y - d * (1 - t * t) + d * 0.35]);
  for (const s of [-1, 1]) { const to = s > 0 && parts.lid || parts.thread; line(bow(s * eyes, eyeY, lid, dip), thread, to); for (let i = 0; i < lashes; i++) { const t = mix(-0.75, 0.75, i / (lashes - 1)), x = s * eyes + t * lid, y = eyeY - dip * (1 - t * t) + dip * 0.35; line([[x, y], [x + t * 0.022 + s * 0.004, y - 0.022], [x + t * 0.040 + s * 0.008, y - 0.045]], thread * 0.72, to); } if (brows) line([[s * 0.29, eyeY + 0.215], [s * 0.22, eyeY + 0.18], [s * 0.155, eyeY + 0.135]]); }
  if (smile) line(bow(mouth[0], mouth[1], smile, curl), thread, sly && parts.lid || parts.thread);
  if (parts.lid) { const [x, y] = [eyes, eyeY + 0.01], C = Math.cos(-roll), S = Math.sin(-roll), disc = (o, f, h, c, c2, N = 8) => sheet(o, N, 26, (j, i) => { const q = j / N, a = i / 26 * TAU, [u, v] = f(Math.cos(a) * q, Math.sin(a) * q); return { p: put(u, v, h * Math.sqrt(Math.max(0, 1 - q ** 4)) + 0.003), uv: [u, v], c: blend(c, c2, q ** 3) }; }, m => m), glint = (u, v, w) => bead(parts.shine, put(x + u * C - v * S, y + u * S + v * C, 0.046), [w, w, w * 0.5], [1, 1, 1], 7);
    parts.eyeAt = put(x, y, 0);
    if (sly) { const top = t => 0.088 * Math.sqrt(1 - t * t) * (1 - 0.25 * t), low = t => -0.030 * Math.sqrt(1 - t * t);      // Venus: one long lid lifted, looking down her nose at whoever it is
      disc(parts.eye, (a, b) => { const l = Math.min(0.999, Math.hypot(a, b)), t = a; return [x + lid * t, y - 0.02 + (b > 0 ? top(t) : -low(t)) * b / Math.max(0.05, Math.sqrt(1 - t * t))]; }, 0.018, lin('#fdeedd'), lin('#efd6bb')); disc(parts.eye, (a, b) => [x - 0.092 + 0.060 * a, y + 0.012 + 0.060 * b], 0.030, lin('#33202c'), lin('#4a2c30')); glint(-0.110, 0.032, 0.015);
      line([-1.04, -0.7, -0.3, 0.1, 0.5, 0.85, 1.12].map(t => [x + lid * t, y - 0.02 + (Math.abs(t) < 1 ? top(t) : t < 0 ? 0 : -0.012)]), thread * 0.95, parts.lash); line([[mouth[0] - 0.055, mouth[1] + 0.02], [mouth[0], mouth[1] + 0.022], [mouth[0] + 0.055, mouth[1] + 0.02]], thread, parts.lash);
    } else { disc(parts.eye, (a, b) => [x + 0.092 * a, y + 0.095 * b], 0.034, lin('#4a2c22'), lin('#6e4430')); glint(0.032, 0.036, 0.020); if (!brows) line([[x - 0.045, y + 0.165], [x + 0.01, y + 0.180], [x + 0.06, y + 0.165], [x + 0.10, y + 0.120]], thread * 0.85, parts.lash); } }
  // a cheek is a pat of pink felt, thin at its edge. soft: it's rubbed into the cloth instead, by whoever colours the planet
  if (!soft) for (const s of [-1, 1]) { const N = 10, c = lin(pink); sheet(parts.cheeks, N, 26, (j, i) => { const r = j / N, a = i / 26 * TAU, q = [s * cheeks + Math.cos(a) * cheek * r, cheekY + Math.sin(a) * cheek * r]; return { p: put(...q, 0.022 * Math.sqrt(Math.max(0, 1 - r ** 3)) - 0.004), uv: q, c: blend(c, c.map(x => x * 1.25), 0.4 * (1 - r)) }; }, m => m); }
  return [-1, 1].map(s => { const q = put(s * cheeks, cheekY); return [q[0], q[1], cheek]; });
}
// fibres over a surface. rise: how far they stand off it, 1 as made
function coat(many, n, r, surface, long, rise = 1, keep = () => true) { for (let i = 0; i < n; i++) { const y = r() * 2 - 1, a = r() * TAU, w = Math.sqrt(1 - y * y), d = [Math.cos(a) * w, y, Math.sin(a) * w]; if (!keep(d)) continue; const k = long * (0.5 + 0.9 * r()); stand(many, d.map(v => v * (surface(d) - 0.002)), norm(add(d, [r() - 0.5, r() - 0.5, r() - 0.5], 0.35 * rise)), r() * TAU, [long, k * rise, k]); } return many; }
// a cheek rubbed into felt: a pat of pink wool, thinning out toward its edge, over a blush on the felt itself
const blush = spots => d => d[2] < 0 ? 0 : Math.max(...spots.map(([x, y, w]) => Math.exp(-((Math.hypot(d[0] - x, d[1] - y) / w) ** 3))));
function rouge(r, at, spots, n = 420) { const many = []; for (const [x, y, w] of spots) for (let i = 0; i < n; i++) { const q = w * 1.18 * r() ** 0.62, a = r() * TAU, k = 0.045 + 0.05 * r(), p = at(x + Math.cos(a) * q, y + Math.sin(a) * q, 0.001); stand(many, p, norm(add(norm(p), [r() - 0.5, r() - 0.5, r() - 0.5], 0.3)), r() * TAU, [0.085, k, k]); } return many; }
const bare = (cheeks, keep = () => true) => d => keep(d) && !(d[2] > 0 && cheeks.some(([x, y, w]) => Math.hypot(d[0] - x, d[1] - y) < w * 1.05));
// awake: the same sleeper with one eye that can open. Its shut lid is kept apart from the rest of the thread, and the open eye is
// made as well, so whoever shows them can swap the two. Left out, the planet is exactly the one Serena approved
const start = awake => ({ thread: fresh(), cheeks: fresh(), ...(awake ? { lid: fresh(), eye: fresh(), shine: fresh(), lash: fresh() } : {}) });
const stitches = (many, P, long, up = p => p, thin = 0.62) => { for (let i = 0; i < P.length - 1; i++) { const m = add(P[i], P[i + 1]).map(x => x / 2), y = norm(up(m)), z = norm(sub(P[i + 1], P[i])), x = cross(y, z), y2 = cross(z, x); many.push(...x.map(v => v * long * thin), 0, ...y2.map(v => v * long * thin), 0, ...z.map(v => v * long), 0, ...m, 1); } };
const evenly = (P, step) => { const out = [P[0]]; let need = step; for (let i = 1; i < P.length; i++) { let a = P[i - 1], l = size(sub(P[i], a)); while (l >= need) { a = add(a, norm(sub(P[i], a)), need); out.push(a); l = size(sub(P[i], a)); need = step; } need -= l; } return out; };
const loop = (n, f) => Array.from({ length: n + 1 }, (_, i) => f((i % n) / n * TAU));

// ---------- the eight ----------
export function saturn(awake) {
  const p = start(awake), r = seeded(3), R = d => 1 + 0.018 * lumps(d, 2.2) + 0.012 * lumps(d, 6), warm = lin('#f48a2e'), deep = lin('#de6c1e'), pale = lin('#f9a452'), rose = lin('#f2776c');
  const at = onto(R), cheeks = face(p, at, { middle: [0.09, 0.37], eyes: 0.335, cheeks: 0.50, cheekY: -0.11, cheek: 0.115, mouth: [0, -0.15], smile: 0.10, curl: 0.05, lid: 0.145, dip: 0.07, soft: true }), rub = blush(cheeks); p.rouge = rouge(r, at, cheeks);
  p.felt = ball(fresh(), 56, d => d.map(v => v * R(d)), d => blend(blend(blend(warm, deep, clamp(0.5 - 0.7 * d[1]) * 0.5), pale, clamp(lumps(d, 5) * 1.6 + 0.12)), rose, 0.75 * rub(d)));
  p.bands = fresh(); for (const [f, c, w] of [[47, '#fbdcc0', 0.029], [38, '#f08a5e', 0.029], [-37, '#f6cfa8', 0.026], [-52, '#f3b98a', 0.023]]) cord(p.bands, loop(150, a => { const y = Math.sin(f * RAD + 0.012 * Math.sin(a * 3 + f)), w = Math.sqrt(1 - y * y), d = [Math.sin(a) * w, y, Math.cos(a) * w]; return d.map(v => v * (R(d) + 0.008)); }), w, lin(c), { around: 7, twist: 0.13, closed: true });
  // The lace: rounds of chain, a row of tall stitches with daylight between them, and two rows of scallops with a picot on each
  p.lace = fresh(); const cream = lin('#fdf0dc'), shade = lin('#f0d9b8'), flat = (q, a, h = 0) => [Math.sin(a) * q, h + 0.012 * Math.sin(a * 9), Math.cos(a) * q], ply = (P, w0, o = {}, w = w0 * 1.22) => cord(p.lace, P, w, (t, a) => blend(shade, cream, 0.5 + 0.5 * Math.sin(a)), { around: 5, twist: w * 6, ...o });
  for (const [q, w] of [[1.26, 0.017], [1.295, 0.019], [1.33, 0.017], [1.50, 0.017], [1.535, 0.018]]) ply(loop(170, a => flat(q, a)), w, { closed: true });
  const posts = 116; for (let i = 0; i < posts; i++) { const a = i / posts * TAU, lean = 0.010 * Math.sin(i * 2.4); ply([flat(1.335, a), flat(1.42, a + lean, 0.010), flat(1.50, a)], 0.0125); }
  const shells = 46; for (let i = 0; i < shells; i++) { const a = i / shells * TAU, h = TAU / shells / 2, arch = (from, high, spread, n = 9) => Array.from({ length: n + 1 }, (_, k) => { const t = k / n * Math.PI; return flat(from + high * Math.sin(t), a - Math.cos(t) * h * spread, 0.010 * Math.sin(t)); }); ply(arch(1.545, 0.095, 0.98), 0.0145); ply(arch(1.60, 0.115, 0.90), 0.0155); for (const s of [-0.55, 0, 0.55]) ply([flat(1.545, a + s * h * 0.8), flat(1.545 + 0.085 * Math.cos(s * 1.1), a + s * h * 0.75, 0.008)], 0.0105); bead(p.lace, flat(1.735, a, 0.004), [0.018, 0.014, 0.018], cream, 4); }
  p.fuzz = coat([], 11000, r, R, 0.085, 1, bare(cheeks)); p.halo = coat([], 5000, r, R, 0.075, 1.5, bare(cheeks)); smooth(p.felt); return p;
}
export function jupiter(awake) {
  const p = start(awake), r = seeded(17), plum = '#96566e', wine = '#824859', tan = '#c1937a', lav = '#a48dcb', pale = '#bda9d8', W = 0.0365;
  p.under = ball(fresh(), 16, d => d.map(v => v * 0.975), () => lin('#6e4a60'));
  p.yarn = fresh(); const order = [plum, pale, lav, plum, wine, tan, tan, tan, plum, wine, plum, wine, lav, pale, lav, pale, tan, tan, tan, plum, wine, plum, lav, pale, lav, tan, plum, lav, pale, wine, plum];     // from the top, as painted
  let tilt = [0, 0], left = 0, lift = 0; const ROWS = 38; Array.from({ length: ROWS }, (_, i) => order[Math.floor(i / ROWS * order.length)]).forEach((c, i) => { if (left-- <= 0) { left = 2 + Math.floor(r() * 3); tilt = [(r() - 0.5) * 0.050, (r() - 0.5) * 0.075]; lift = 0.012 * r(); } const f = 1.50 - i / (ROWS - 1) * 3.0, y = Math.sin(f), w = Math.cos(f), n = Math.max(24, Math.round(170 * Math.sqrt(w))), low = lin(c), wob = r() * TAU, own = [tilt[0] + (r() - 0.5) * 0.02, tilt[1] + (r() - 0.5) * 0.02];
    cord(p.yarn, loop(n, a => turnZ(turnX([Math.sin(a) * w, y + 0.006 * Math.sin(a * 2 + wob), Math.cos(a) * w].map(v => v * (0.995 + lift)), own[0]), own[1])), W, (t, a) => low.map(x => x * (0.92 + 0.16 * noise([t * 9, i, 2]))), { around: 9, twist: 0.21, closed: true }); });
  // the short lengths that cross the rest, where the winder changed their mind
  for (const [f, c, lean, from, to] of [[0.60, plum, 0.17, -1.7, 1.5], [0.30, tan, -0.12, -0.4, 1.9], [-0.42, wine, 0.13, -1.6, 0.9], [-0.68, lav, -0.10, -0.8, 1.6]]) cord(p.yarn, Array.from({ length: 61 }, (_, i) => { const a = mix(from, to, i / 60), sink = -0.07 * (1 - Math.sin(i / 60 * Math.PI) ** 0.4); return turnZ([Math.sin(a) * Math.cos(f), Math.sin(f), Math.cos(a) * Math.cos(f)].map(v => v * (1.020 + sink)), lean); }), W, lin(c), { around: 9, twist: 0.30 });
  for (const s of [-1, 1]) cord(p.yarn, Array.from({ length: 70 }, (_, i) => { const t = i / 69, a = t * TAU * 2.4, q = 0.025 + 0.15 * t; return [Math.sin(a) * q, s * (1.0 - q * q * 0.5), Math.cos(a) * q]; }), W, lin(s > 0 ? plum : wine), { around: 9, twist: 0.30 });
  const at = onto(() => 1.046), pats = face(p, at, { middle: [-0.11, -0.075], eyes: 0.325, lid: 0.14, dip: 0.075, mouth: [-0.02, -0.21], smile: 0.065, curl: 0.045, cheeks: 0.47, cheekY: -0.16, cheek: 0.118, pink: '#cf6286', ink: DUSK, thread: 0.0165 });
  // the spot: a rose spiral lying on top
  const n0 = norm([-0.55, -0.60, 0.58]), face0 = norm(add(n0, [0, 0, 1], 0.8)), sx = norm(cross([0, 1, 0], face0)), sy = cross(face0, sx), mid0 = n0.map(v => v * 1.055);
  cord(p.yarn, Array.from({ length: 100 }, (_, i) => { const t = i / 99, a = t * TAU * 3.4, q = 0.004 + 0.145 * t; return add(add(add(mid0, sx, Math.cos(a) * q), sy, Math.sin(a) * q), face0, 0.030 * (1 - t * t)); }), 0.0255, lin('#a04a62'), { around: 8, twist: 0.12, up: () => face0, taper: 0.03 });
  // and the end that got away
  cord(p.yarn, curve([[0.66, -0.66, 0.42], [0.73, -0.80, 0.40], [0.86, -0.98, 0.36], [1.05, -1.06, 0.34], [1.20, -0.94, 0.36], [1.14, -0.80, 0.42], [0.98, -0.84, 0.44], [0.94, -1.02, 0.42], [1.06, -1.18, 0.38], [1.24, -1.23, 0.36], [1.40, -1.17, 0.36]], 90), 0.034, lin(tan), { around: 9, twist: 0.27, taper: 0.02 });
  p.rouge = rouge(r, onto(() => 1.066), pats.map(([x, y, w]) => [x, y, w * 0.72]), 420); p.fuzz = coat([], 5000, r, () => 1.030, 0.055, 1.6); return p;
}
const FACE_U = { middle: [0.0, 0.02], roll: Math.PI / 2, eyes: 0.325, eyeY: -0.13, lid: 0.155, dip: 0.095, mouth: [0, -0.31], smile: 0.085, curl: 0.06, cheeks: 0.46, cheekY: -0.36, cheek: 0.125, soft: true, thread: 0.0175 };
export function uranus(awake) {
  const p = start(awake), r = seeded(29), n = 11000, GOLD = Math.PI * (3 - Math.sqrt(5)), R = d => 1 + 0.030 * lumps(d, 3) + 0.02 * lumps(d, 8);
  p.under = ball(fresh(), 14, d => d.map(v => v * 0.90), () => lin('#8cc4ae'));
  p.tufts = []; p.pinks = []; p.rosy = []; const cheeks = face(p, onto(d => R(d) + 0.006), FACE_U); for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + 0.5) / n, a = i * GOLD + 0.25 * r(), w = Math.sqrt(1 - y * y), d = [Math.cos(a) * w, y, Math.sin(a) * w], h = d[2] > 0 ? Math.min(...cheeks.map(([x, y, w]) => Math.hypot(d[0] - x, d[1] - y) / w)) : 9, lean = norm(add(d, [r() - 0.5, r() - 0.5, r() - 0.5], h < 1.6 ? 0.22 : 0.55)), k = 0.0175 + 0.007 * r(); stand(h < 0.95 ? p.pinks : h < 1.14 ? p.rosy : p.tufts, d.map(v => v * 0.85 * R(d)), lean, r() * TAU, [k, 0.140 + 0.050 * r(), k]); }
  p.rouge = rouge(r, onto(d => R(d) + 0.002), cheeks, 500);
  p.ring = fresh(); cord(p.ring, loop(150, a => turnZ(turnY([0, Math.cos(a) * 1.34, Math.sin(a) * 1.34], -13 * RAD), 2 * RAD)), 0.0205, lin('#f3efe9'), { around: 7, twist: 0.13, closed: true });
  p.fuzz = coat([], 7000, r, d => R(d) - 0.01, 0.060, 2.0, bare(cheeks)); return p;
}
export function neptune(awake) {
  const p = start(awake), r = seeded(41), R = d => 1 + 0.018 * lumps(d, 2.4) + 0.010 * lumps(d, 7), deep = lin('#1c62aa'), dark = lin('#154c8a'), up = lin('#2a74bc'), rose = lin('#e57a83');
  const at = onto(R), cheeks = face(p, at, { middle: [0.0, 0.115], roll: -0.05, eyes: 0.365, lid: 0.165, dip: 0.075, cheeks: 0.565, cheekY: -0.185, cheek: 0.125, smile: 0, soft: true, thread: 0.0165, ink: lin('#4c3038') }), rub = blush(cheeks); p.rouge = rouge(r, at, cheeks, 900);
  p.felt = ball(fresh(), 56, d => d.map(v => v * R(d)), d => blend(blend(blend(deep, dark, clamp(0.35 - 0.6 * d[1])), up, clamp(lumps(d, 5) * 1.5)), rose, 0.85 * rub(d)));
  const sky = lin('#6caae0'), mid = lin('#4a8fd2'), foam = lin('#b3d6ea'), lots = { sky: [], mid: [] };
  // Each wave is a flat roll of lighter wool, needled down at its edges. It thins to a tip, and the good ones curl over
  p.waves = fresh(); const wave = (P, w0, a, b, lot, curl = false) => { const w = w0 * 1.32, slim = t => (curl ? mix(1, 0.42, ease(0.52, 0.88, t)) : 1) * (0.86 + 0.14 * Math.sin(t * 9 + w0 * 200)); const Q = P[0].length === 3 ? curve(P, 64) : curve(P.map(([x, y]) => at(x, y, 0.004)), 64); cord(p.waves, Q.map(q => { const d = norm(q); return d.map(v => v * (R(d) + 0.004)); }), t => w * slim(t), t => blend(a, b, clamp(ease(0.0, 0.5, t) + 0.35 * (noise([t * 7, w * 90, 1]) - 0.5))), { around: 10, flat: 0.42, up: q => q, taper: w * 2.4, twist: 0.5 }); for (let i = 0; i < 900; i++) { const k = Math.floor(r() * 63), d = norm(Q[k]), t = norm(sub(Q[k + 1], Q[k])), s = cross(d, t), off = (r() - 0.5) * 2.3, z = 0.06 + 0.06 * r(); stand(lots[lot], add(d.map(v => v * (R(d) + 0.005 + 0.42 * w * slim(k / 63) * Math.sqrt(Math.max(0, 1 - off * off)))), s, off * w * slim(k / 63) * Math.min(1, (Math.min(k, 63 - k) + 2) / 9)), norm(add(d, s, off * 0.35)), r() * TAU, [0.10, z, z]); } };
  wave([[-0.985, 0.42], [-0.86, 0.51], [-0.58, 0.50], [-0.17, 0.70], [0.20, 0.82], [0.47, 0.79], [0.60, 0.68], [0.585, 0.545], [0.475, 0.525], [0.425, 0.60], [0.48, 0.655]], 0.078, foam, sky, 'sky', true);
  wave([[0.10, 0.45], [0.38, 0.44], [0.64, 0.29], [0.86, 0.32], [0.985, 0.42]], 0.066, mid, sky, 'mid');
  wave([[-0.985, -0.40], [-0.86, -0.41], [-0.62, -0.33], [-0.36, -0.245], [-0.12, -0.29], [0.015, -0.39], [0.01, -0.525], [-0.10, -0.565], [-0.165, -0.49], [-0.11, -0.43]], 0.080, foam, sky, 'sky', true);
  wave([[-0.04, -0.60], [0.18, -0.57], [0.40, -0.56], [0.65, -0.42], [0.86, -0.32], [0.975, -0.31]], 0.076, mid, sky, 'mid');
  wave([[-0.66, -0.70], [-0.42, -0.70], [-0.15, -0.80], [0.12, -0.83], [0.42, -0.77], [0.62, -0.70]], 0.066, mid, sky, 'mid');
  for (const [f, a, len, s] of [[0.42, 1.9, 1.7, 1], [0.05, 2.6, 1.6, -1], [-0.34, 1.8, 1.5, 1], [0.62, 3.9, 1.2, -1], [-0.55, 3.5, 1.5, 1], [0.15, 4.1, 0.9, 1]]) wave(Array.from({ length: 7 }, (_, i) => { const t = i / 6, b = a + len * t, g = f + 0.13 * s * Math.sin(t * 5.2); return [Math.sin(b) * Math.cos(g), Math.sin(g), Math.cos(b) * Math.cos(g)]; }), 0.072, mid, sky, s > 0 ? 'sky' : 'mid');      // round the back, where nobody painted any
  // a small round snore, with a tongue in it
  p.mouth = fresh(); const oval = (cx, cy, a, b, h, c) => sheet(p.mouth, 6, 28, (j, i) => { const q = j / 6, t = i / 28 * TAU, x = cx + Math.cos(t) * a * q, y = cy + Math.sin(t) * b * q; return { p: at(x, y, h * (1 - 0.6 * q * q)), uv: [x, y], c }; }, m => m); oval(-0.03, -0.085, 0.092, 0.105, 0.012, lin('#4a1f2c')); oval(-0.03, -0.128, 0.066, 0.052, 0.020, lin('#d9707a')); cord(p.mouth, loop(34, t => at(-0.03 + Math.cos(t) * 0.094, -0.085 + Math.sin(t) * 0.107, 0.006)), 0.013, lin('#3f2029'), { around: 6, twist: 0.1, closed: true });
  // the curl of foam on top
  p.foam = fresh(); const C = curve([[0.00, 0.90, 0.02], [0.03, 1.06, 0.03], [0.12, 1.19, 0.04], [0.25, 1.23, 0.05], [0.325, 1.14, 0.05], [0.27, 1.065, 0.05], [0.20, 1.10, 0.05]], 60), white = lin('#f4ece2'), wide = t => mix(0.34, 0.062, ease(0, 0.42, t)) * mix(1, 0.62, ease(0.5, 1, t)); { let s = null; const S = C.map((q, i) => { const t = norm(sub(C[Math.min(60, i + 1)], C[Math.max(0, i - 1)])); s = s ? norm(sub(s, t.map(x => x * dot(s, t)))) : [0, 0, 1]; return { q, s, u: cross(s, t), w: wide(i / 60) }; }); sheet(p.foam, 60, 18, (j, i) => { const { q, s, u, w } = S[j], a = (i % 18) / 18 * TAU, k = w * (1 + 0.10 * Math.sin(a * 5 + j * 0.10)); return { p: add(add(q, s, Math.cos(a) * k), u, Math.sin(a) * k), uv: [j * 0.02, a * 0.05], c: white }; }, (m, j) => sub(m, S[j].q));
    p.froth = []; for (let i = 0; i < 3200; i++) { const j = Math.floor(60 * r() ** 1.5), { q, s, u, w } = S[j], a = r() * TAU, d = add(s.map(x => x * Math.cos(a)), u, Math.sin(a)), t = norm(sub(C[Math.min(60, j + 1)], C[Math.max(0, j - 1)])); stand(p.froth, add(q, d, w * 0.96), norm(add(d, t, 0.3)), r() * TAU, [0.10, 0.055, 0.06 + 0.06 * r()]); } }
  p.wool = lots; p.fuzz = coat([], 11000, r, R, 0.085, 1, bare(cheeks)); p.halo = coat([], 4000, r, R, 0.070, 1.5, bare(cheeks)); smooth(p.felt); return p;
}
export function mars(awake) {
  const p = start(awake), r = seeded(53), RIBS = 41, tip = p => turnZ(turnX(p, 0.16), -0.10), back = p => turnX(turnZ(p, 0.10), -0.16), rust = lin('#bd4324'), dark = lin('#782612'), hot = lin('#cd562c');
  // corduroy: the ribs are really there, and they waver the way a sewn cloth does
  const rib = (f, a) => { const t = (f / Math.PI + 0.5) * RIBS + 0.45 * Math.sin(a * 2 + 1) * Math.cos(f) + 0.2 * Math.sin(a * 5 + f * 3); return Math.abs(Math.sin(t * Math.PI)) ** 0.7; }, base = d => 1 + 0.02 * lumps(d, 2), R = (d, f, a) => base(d) - 0.024 * (1 - rib(f, a));
  p.cord = ringed(fresh(), RIBS * 6, 110, (d, f, a) => tip(d.map(v => v * R(d, f, a))), (d, f, a) => { const h = rib(f, a), k = 0.86 + 0.28 * noise([a * 26, f * 34, 3]); return blend(dark, blend(rust, hot, 0.5 * h * h), ease(0.05, 0.75, h)).map(x => x * k); });
  const at = onto(() => 1.004), pats = face(p, at, { middle: [0.035, 0.12], eyes: 0.355, lid: 0.165, dip: 0.080, mouth: [0.0, -0.18], smile: 0.078, curl: -0.012, cheeks: 0.55, cheekY: -0.215, cheek: 0.138, pink: '#e0625c', brows: true, thread: 0.0185, ink: lin('#5c3022') });
  p.seams = []; for (const [f, w] of [[0.62, -0.09], [-0.58, -0.05]]) stitches(p.seams, loop(44, a => { const g = f + w * Math.sin(a); return tip([Math.sin(a) * Math.cos(g), Math.sin(g), Math.cos(a) * Math.cos(g)].map(v => v * 1.012)); }), 0.112);
  p.rouge = rouge(r, onto(() => 1.022), pats.map(([x, y, w]) => [x, y, w * 0.78]), 420); p.pats = []; for (const m of pats) { stitches(p.pats, loop(17, a => at(m[0] + Math.cos(a) * 0.124, m[1] + Math.sin(a) * 0.124, 0.016)), 0.044); }
  p.pins = fresh(); p.pearls = fresh(); for (const [a, b] of [[[0.17, 0.90, 0.30], [0.225, 1.33, 0.34]], [[0.32, 0.83, 0.38], [0.52, 1.17, 0.46]]]) { cord(p.pins, [a, add(a, sub(b, a), 0.5), b], 0.0125, lin('#c99a4e'), { around: 8, twist: 1 }); bead(p.pearls, b, 0.066, lin('#f8ebdf'), 14); }
  p.fuzz = []; for (let i = 0; i < 11000; i++) { const f = Math.asin(r() * 2 - 1), a = r() * TAU; if (rib(f, a) < 0.55) continue; const d = [Math.cos(f) * Math.sin(a), Math.sin(f), Math.cos(f) * Math.cos(a)]; stand(p.fuzz, tip(d.map(v => v * (R(d, f, a) - 0.004))), tip(norm(add(d, [r() - 0.5, r() - 0.5, r() - 0.5], 0.8))), r() * TAU, [0.06, 0.09, 0.03 + 0.025 * r()]); } return p;
}
export function venus(awake) {
  const p = start(awake), N = 11, HIGH = 62 * RAD, cream = lin('#fdd388'), glow = lin('#ffe7b2'), seam = lin('#c99248');
  // Diamonds on a ball: two families of lines, spaced so they stay square, until the cloth is gathered up under its button
  const tall = f => Math.log(Math.tan(Math.PI / 4 + Math.max(-1.45, Math.min(f, 1.45)) / 2)), lines = (f, a) => [a * N / TAU + 0.5 + tall(f) * N / TAU, a * N / TAU + 0.5 - tall(f) * N / TAU], near = x => Math.abs(x - Math.round(x)) * 2;
  const puff = x => 1 - (1 - x) ** 3.2, quilt = (f, a) => { const [u, v] = lines(f, a); return puff(near(u)) * puff(near(v)); }, gather = (f, a) => 0.5 + 0.5 * Math.sin(a * 21 + 1.7 * Math.sin(a * 3) + 0.9 * Math.sin(a * 7 + 1));
  const wrinkle = (f, a, k) => noise([Math.cos(f) * Math.sin(a) * k + 40, Math.sin(f) * k * 0.6 + 40, Math.cos(f) * Math.cos(a) * k + 40]);
  const up = f => ease(40 * RAD, 60 * RAD, f), R = (f, a) => { const g = up(f), crease = 0.016 * (wrinkle(f, a, 8) - 0.5) + 0.010 * (wrinkle(f, a, 21) - 0.5); return 0.955 + mix(0.042 * quilt(f, a), 0.058 * gather(f, a) * (1 - 0.35 * ease(75 * RAD, 90 * RAD, f)), g) + crease * (0.3 + quilt(f, a)) + 0.045 * ease(66 * RAD, 88 * RAD, f); };
  const pink = lin('#ee7c60'), rub = d => Math.max(...[-1, 1].map(s => { const c = [s * 0.48 + 0.005, -0.085]; return d[2] > 0 ? Math.exp(-((((d[0] - c[0]) ** 2 + (d[1] - c[1]) ** 2) / 0.0190) ** 1.6)) : 0; }));
  p.satin = ringed(fresh(), 210, 300, (d, f, a) => d.map(v => v * R(f, a)), (d, f, a) => { const g = up(f), h = mix(quilt(f, a), gather(f, a), g); return blend(blend(seam, blend(cream, glow, 0.5 * h), ease(0.0, 0.30, h)), pink, 0.95 * rub(d)); });
  const at = onto(d => R(Math.asin(clamp(d[1] * 0.5 + 0.5) * 2 - 1), Math.atan2(d[0], d[2])) * 0.15 + 1.012 * 0.85); face(p, at, { middle: [0, 0.195], eyes: 0.38, lid: 0.185, dip: 0.085, lashes: 6, sly: true, mouth: [0.01, -0.215], smile: 0.115, curl: 0.075, soft: true, thread: 0.0150, ink: lin('#5a3417') });
  // small stitches down in every seam
  p.seams = []; for (const s of [1, -1]) for (let n = 0; n < N; n++) { const P = []; for (let i = 0; i <= 220; i++) { const f = mix(-66 * RAD, 49 * RAD, i / 220), a = ((n + 0.5) / N) * TAU - s * tall(f), d = [Math.cos(f) * Math.sin(a), Math.sin(f), Math.cos(f) * Math.cos(a)]; P.push(d.map(v => v * (0.955 + 0.006))); } stitches(p.seams, evenly(P, 0.040), 0.026); }
  p.button = fresh(); bead(p.button, [0, 1.075, 0], [0.190, 0.135, 0.190], cream, 18); return p;
}
export function mercury(awake) {
  const p = start(awake), r = seeded(67), grey = lin('#a59992'), dark = lin('#6f645f'), pale = lin('#b9ada5'), rose = lin('#e58f90'), pits = [[-0.39, 0.56, 0.135], [0.50, 0.43, 0.068], [-0.69, -0.10, 0.066], [-0.17, -0.54, 0.060], [0.40, -0.42, 0.125]], nick = [0.60, 0.80];
  // a coat button rather than a ball: a cushion with a rolled rim, one dent in its edge
  const edge = a => { const d = Math.hypot(Math.cos(a) - nick[0], Math.sin(a) - nick[1]); return 1 - 0.15 * Math.exp(-((d / 0.13) ** 2)) + 0.012 * (noise([Math.cos(a) * 3 + 5, Math.sin(a) * 3 + 5, 1]) - 0.5); };
  const high = (x, y, q) => { let h = 0.26 * Math.sqrt(Math.max(0, 1 - q ** 2.6)) + 0.075 * Math.exp(-(((q - 0.90) / 0.055) ** 2)) - 0.030 * Math.exp(-(((q - 0.80) / 0.035) ** 2)); for (const [a, b, w] of pits) { const d = Math.hypot(x - a, y - b) / w; h += 0.036 * Math.exp(-(((d - 1) / 0.28) ** 2)) - 0.050 * (1 - ease(0.45, 0.95, d)); } return h + 0.012 * (noise([x * 4 + 9, y * 4 + 9, 3]) - 0.5); };
  const at = (x, y, h = 0) => [x, y, high(x, y, Math.hypot(x, y)) + h], cheeks = face(p, at, { middle: [0.03, 0.125], eyes: 0.315, lid: 0.135, dip: 0.060, mouth: [0, -0.15], smile: 0.100, curl: 0.050, cheeks: 0.47, cheekY: -0.15, cheek: 0.13, soft: true, thread: 0.0165 }), rub = blush(cheeks); p.rouge = rouge(r, at, cheeks);
  p.felt = fresh(); for (const s of [1, -1]) sheet(p.felt, 74, 150, (j, i) => { const q = Math.sin(j / 74 * Math.PI / 2), a = (i % 150) / 150 * TAU, e = edge(a), x = Math.cos(a) * q, y = Math.sin(a) * q, h = s > 0 ? high(x, y, q) : -0.24 * Math.sqrt(Math.max(0, 1 - q ** 2.6)); let c = blend(grey, pale, clamp(noise([x * 6 + 4, y * 6 + 4, 8]) * 1.1 - 0.3)); c = blend(c, dark, s > 0 ? 0.75 * Math.exp(-(((q - 0.80) / 0.035) ** 2)) : 0.4); for (const [m, n, w] of pits) if (s > 0) { const d = Math.hypot(x - m, y - n) / w; c = blend(blend(c, dark, 0.55 * (1 - ease(0.4, 0.9, d))), lin('#dccdbd'), 0.75 * Math.exp(-(((d - 1) / 0.2) ** 2))); } if (s > 0) c = blend(c, rose, 0.9 * rub([x, y, 1])); return { p: [x * e, y * e, h], uv: [x, y], c }; }, () => [0, 0, s]);
  p.seams = []; for (const [x, y, w] of pits) { const n = Math.round(w * 52) + 3; for (let i = 0; i < n; i++) { const a = i / n * TAU, c = Math.cos(a), s = Math.sin(a), k = 0.062 * Math.min(1, w / 0.10 * 0.5 + 0.5); stitches(p.seams, [at(x + c * (w - k / 2), y + s * (w - k / 2), 0.024), at(x + c * (w + k / 2), y + s * (w + k / 2), 0.020)], k * 1.15, () => [0, 0, 1], 1.0); } }
  p.fuzz = []; for (let i = 0; i < 6500; i++) { const q = Math.sqrt(r()), a = r() * TAU, x = Math.cos(a) * q, y = Math.sin(a) * q; if ([...cheeks, ...pits].some(([m, n, w]) => Math.hypot(x - m, y - n) < w * 1.12)) continue; const e = edge(a), rim = ease(0.86, 1, q); stand(p.fuzz, [x * e, y * e, high(x, y, q) - 0.004], norm([(r() - 0.5) * 0.35 + Math.cos(a) * rim * 1.2, (r() - 0.5) * 0.35 + Math.sin(a) * rim * 1.2, 1]), r() * TAU, [0.11, 0.09, 0.08 + 0.07 * r()]); } return p;
}
export function pluto(awake) {
  const p = start(awake), r = seeded(71), R = d => 1 + 0.04 * lumps(d, 2) + 0.016 * lumps(d, 6), tan = lin('#c58d61'), deep = lin('#a26a42'), pale = lin('#d8a87e'), rose = lin('#eb9184'), at = onto(R);
  const cheeks = face(p, at, { middle: [-0.13, 0.40], roll: 0.29, eyes: 0.34, lid: 0.135, dip: 0.062, mouth: [0.02, -0.14], smile: 0.10, curl: 0.05, cheeks: 0.50, cheekY: -0.155, cheek: 0.13, soft: true, thread: 0.0180 }), rub = blush(cheeks); p.rouge = rouge(r, at, cheeks);
  p.felt = ball(fresh(), 44, d => d.map(v => v * R(d)), d => blend(blend(blend(tan, deep, clamp(0.4 - 0.7 * d[1]) * 0.7), pale, clamp(lumps(d, 5) * 1.5)), rose, 0.8 * rub(d)));
  const heart = (t, k) => { const x = 16 * Math.sin(t) ** 3, y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t), c = Math.cos(0.38), s = Math.sin(0.38), X = x / 16 * 0.57 * k, Y = Math.max(-0.40, (y + 2.5) / 16 * 0.52) * k; return [0.28 + X * c - Y * s, -0.36 + X * s + Y * c]; };
  p.heart = fresh(); sheet(p.heart, 12, 72, (j, i) => { const q = j / 12, t = (i % 72) / 72 * TAU, m = heart(t, q); return { p: at(...m, 0.075 * (1 - q ** 4) ** 0.5 - 0.006), uv: m, c: blend(lin('#efd3a8'), lin('#dcb888'), q ** 4) }; }, m => m);
  p.seams = []; const L = evenly(Array.from({ length: 241 }, (_, i) => at(...heart(i / 240 * TAU, 0.86), 0.074)), 0.115); stitches(p.seams, L, 0.085, q => q, 1);
  p.fuzz = coat([], 10000, r, R, 0.13, 1, bare(cheeks, d => !(d[2] > 0 && Math.hypot(d[0] - 0.27, d[1] + 0.36) < 0.42))); p.down = []; for (let i = 0; i < 1600; i++) { const m = heart(r() * TAU, 0.93 * Math.sqrt(r())), q = at(...m, 0.066), k = 0.08 + 0.07 * r(); stand(p.down, q, norm(add(norm(q), [r() - 0.5, r() - 0.5, r() - 0.5], 0.2)), r() * TAU, [0.11, k * 0.7, k]); } smooth(p.felt); return p;
}
// name, how big beside the others (as the sheet has them), and which way it hangs
export const PLANETS = {
  saturn: { name: 'Saturn', size: 0.66, grow: saturn, hang: [19, 0, -15] }, jupiter: { name: 'Jupiter', size: 0.98, grow: jupiter, hang: [3, 0, -2] },
  uranus: { name: 'Uranus', size: 0.74, grow: uranus, hang: [0, 0, 0] }, neptune: { name: 'Neptune', size: 0.76, grow: neptune, hang: [0, 0, 0] },
  mars: { name: 'Mars', size: 0.70, grow: mars, hang: [0, 0, 0] }, venus: { name: 'Venus', size: 0.86, grow: venus, hang: [4, 0, 0] },
  mercury: { name: 'Mercury', size: 0.60, grow: mercury, hang: [0, 8, 0] }, pluto: { name: 'Pluto', size: 0.45, grow: pluto, hang: [0, 0, 0] },
};
// for company.js, which makes the Moon, the astronaut and the two stars with the same hands
export const HANDS = { TAU, RAD, mix, clamp, ease, add, sub, dot, cross, size, norm, lin, blend, seeded, noise, lumps, curve, sheet, ball, cord, bead, stand, onto, face, coat, blush, rouge, bare, start, stitches, evenly, loop, turnX, turnY, turnZ };
