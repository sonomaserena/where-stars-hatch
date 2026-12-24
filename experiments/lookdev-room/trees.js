// Trees and bushes, grown in code from Serena's approved sheets in concept-art/environment/:
//   T01 cloudblossom, T02 lantern willow, T03 orchard apple, T04 woodland, T05 whispering, T06 moonleaf
//   BOT-029 moonleaf shrub, BOT-030 berry bush, COL-002 garden shrub
// Each one is a trunk, a list of cushions where the sheet has them, and boughs that find their own way from one to the
// other, so the bare winter tree is the same tree. Leaves and petals are a few small felt shapes drawn many times.
// The six trunks are sculpted (assets/trees/, fitted by experiments/tree-sculpts/trunks.py) and the boughs grow out of them.
// In winter the boughs carry snow like carded wool, with icicles under it (CF-06B, COL-026 and T01's detachable snow).
// No engine in here: it gives back plain lists of points, and trees-in-room.js draws them.
const TAU = 2 * Math.PI, mix = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => add(a, b, -1), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(...a), norm = a => { const l = len(a) || 1; return a.map(x => x / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], lerp = (a, b, t) => a.map((x, i) => mix(x, b[i], t));
const lin = h => [1, 3, 5].map(i => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2);
const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = ease(0, 1, x - i), v = ease(0, 1, y - j); return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v); };
const fresh = () => ({ pos: [], nor: [], uv: [], col: [], idx: [] });
// a smooth line through points that carry a thickness as their fourth number
const spline = (P, t) => { const n = P.length - 1, f = clamp(t) * n, i = Math.min(n - 1, Math.floor(f)), u = f - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n, i + 2)]; return b.map((_, k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u ** 3)); };

// ---------- the small shapes. A leaf lies along +z with its face up, and everything is measured in its own length ----------
const SHAPES = {      // where along the leaf, and how wide it is there
  oval: [[0, 0.02], [0.10, 0.13], [0.26, 0.25], [0.46, 0.305], [0.68, 0.25], [0.87, 0.12], [1, 0.01]],         // apple, cloudblossom
  broad: [[0, 0.02], [0.08, 0.17], [0.22, 0.31], [0.42, 0.36], [0.64, 0.28], [0.85, 0.12], [1, 0.005]],        // moonleaf, berry
  tongue: [[0, 0.03], [0.08, 0.07], [0.20, 0.13], [0.38, 0.205], [0.58, 0.245], [0.76, 0.225], [0.90, 0.14], [1, 0.02]],   // the moonleaf shrub's long soft ears
  lobed: [[0, 0.02], [0.15, 0.09], [0.29, 0.27], [0.41, 0.17], [0.58, 0.40], [0.72, 0.25], [0.88, 0.25], [1, 0.05]],       // woodland and whispering: round lobes, widest past the middle
  willow: [[0, 0.02], [0.30, 0.17], [0.65, 0.15], [1, 0.01]],
};
// one leaf: a strip with a sunk vein, cupped, bending down toward its tip. at: where its stem is; turn: which way it points
function leaf(o, shape, { at = [0, 0, 0], turn = 0, rise = 0, long = 1, wide = 1, droop = 0.25, cup = 0.10, base, tip, vein, puff = 0.55, roll = 0, rib = false }) {
  const W = SHAPES[shape], steps = W.length - 1, s = Math.sin(turn), c = Math.cos(turn), first = o.pos.length / 3, cr = Math.cos(roll), sr = Math.sin(roll), across = rib ? [-1, -0.13, 0, 0.13, 1] : [-1, 0, 1], C = across.length;      // rib: a thin pale vein and a lighter edge, for leaves big enough to show them
  for (let i = 0; i <= steps; i++) {
    const t = W[i][0], half = W[i][1] * wide * long, z = t * long * Math.cos(rise), y = t * long * Math.sin(rise) - droop * long * t * t;
    for (const e of across) {
      const x = e * half, lift = Math.abs(e) * cup * long * Math.sin(Math.PI * t), px = x * cr - lift * sr, py = y + x * sr + lift * cr;
      const p = [at[0] + c * px + s * z, at[1] + py, at[2] - s * px + c * z]; o.pos.push(...p);
      const own = norm([-e * cup * 2.6 * cr - sr, 1, 2 * droop * t - Math.sin(rise)]), n = [c * own[0] + s * own[2], own[1], -s * own[0] + c * own[2]];
      o.nor.push(...norm(lerp(n, norm([p[0] * 1.1, 0.75, p[2] * 1.1]), puff))); o.uv.push(x * 0.2, t * long * 0.2);
      const k = lerp(base, tip, ease(0.12, 0.85, t)); o.col.push(...(!e ? lerp(k, vein, (rib ? 0.95 : 0.5) * ease(0, 0.2, t) * (1 - t * (rib ? 0.4 : 0.7))) : rib ? k.map(x => x * (Math.abs(e) === 1 ? 1.35 : 0.72)) : k), 1);
    }
    if (i) { const a = first + (i - 1) * C; for (let j = 0; j < C - 1; j++) o.idx.push(a + j, a + j + C, a + j + 1, a + j + 1, a + j + C, a + j + C + 1); }
  }
}
// a spray: leaves in a ring, a few above, all lying outward like shingles
function spray(shape, tones, { ring = 5, top = 2, long = 0.62, droop = 0.34, seed = 3, wide = 1, tilt = 0.16, spread = 0.10 }) {
  const o = fresh(), r = seeded(seed), [dark, main, light, vein] = tones;
  for (let i = 0; i < ring; i++) { const a = (i + 0.35 * r()) / ring * TAU, k = r(); leaf(o, shape, { at: [Math.sin(a) * spread, -0.03, Math.cos(a) * spread], turn: a, rise: tilt * (0.4 + r()), long: long * (0.85 + 0.3 * r()), droop: droop * (0.7 + 0.6 * r()), wide, roll: (r() - 0.5) * 0.5, base: dark.map(x => x * 0.62), tip: lerp(main, light, k * 0.7), vein }); }
  for (let i = 0; i < top; i++) { const a = (i + 0.2 + 0.5 * r()) / top * TAU + 0.5; leaf(o, shape, { at: [Math.sin(a) * 0.02, 0.05 + 0.02 * i, Math.cos(a) * 0.02], turn: a, rise: tilt * 2.4 + 0.2 * r(), long: long * (0.66 + 0.2 * r()), droop: droop * 0.7, wide, roll: (r() - 0.5) * 0.4, base: lerp(dark, main, 0.6), tip: light, vein }); }
  return o;
}
// a felt flower: rounded petals, a little cupped, and a stuffed gold middle
function flower(petal, deep, gold, { petals = 5, point = 0, cup = 0.16, seed = 1 } = {}) {
  const o = fresh(), r = seeded(seed);
  for (let i = 0; i < petals; i++) {
    const a = i / petals * TAU + 0.12 * (r() - 0.5), s = Math.sin(a), c = Math.cos(a), first = o.pos.length / 3, up = i % 2 * 0.012 + 0.01, shade = 0.92 + 0.12 * r(), put = (x, z, y, k) => { const p = [c * x + s * z, y + up, -s * x + c * z]; o.pos.push(...p); o.nor.push(...norm([p[0] * 0.9 + s * -0.1, 0.9, p[2] * 0.9 + c * -0.1])); o.uv.push(x * 0.2, z * 0.2); o.col.push(...lerp(deep, petal, k).map(v => v * shade), 1); };
    put(0, 0.27, cup * 0.35, 0.8); const rim = [[0, 0.04, 0, 0], [-0.13, 0.16, 0.04, 0.35], [-0.235, 0.33, cup * 0.75, 0.9], [-0.15, 0.47, cup, 1], [0, 0.50 + point, cup * (point ? 0.6 : 0.95), 1], [0.15, 0.47, cup, 1], [0.235, 0.33, cup * 0.75, 0.9], [0.13, 0.16, 0.04, 0.35]];
    for (const q of rim) put(q[0] * (point ? 0.86 : 1), q[1], q[2], q[3]); for (let k = 0; k < 8; k++) o.idx.push(first, first + 1 + (k + 1) % 8, first + 1 + k);
  }
  const f = o.pos.length / 3; o.pos.push(0, 0.13, 0); o.nor.push(0, 1, 0); o.uv.push(0, 0); o.col.push(...gold.map(v => v * 1.15), 1);
  for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, x = Math.sin(a), z = Math.cos(a); o.pos.push(x * 0.11, 0.05, z * 0.11); o.nor.push(...norm([x, 0.7, z])); o.uv.push(x * 0.02, z * 0.02); o.col.push(...gold.map(v => v * 0.8), 1); o.idx.push(f, f + 1 + i, f + 1 + (i + 1) % 7); }
  return o;
}
// a stuffed felt ball, dimpled at the top: apples and berries
function fruit(low, high, { dimple = 0.18, stalk = null, around = 12, rows = 8 } = {}) {
  const o = fresh(); for (let j = 0; j <= rows; j++) for (let i = 0; i <= around; i++) { const v = j / rows * Math.PI, a = i / around * TAU, s = Math.sin(v), n = [Math.sin(a) * s, Math.cos(v), Math.cos(a) * s], k = n[1] - dimple * 2 * Math.exp(-((s / 0.35) ** 2)) * (n[1] > 0 ? 1 : 0.4); o.pos.push(n[0] * 0.5, k * 0.46, n[2] * 0.5); o.nor.push(...n); o.uv.push(a * 0.02, v * 0.02); o.col.push(...lerp(low, high, ease(-0.4, 0.9, n[1] * 0.6 + n[0] * 0.6)), 1); if (j < rows && i < around) { const q = j * (around + 1) + i, w = q + around + 1; o.idx.push(q, w, q + 1, q + 1, w, w + 1); } }
  if (stalk) { const f = o.pos.length / 3; for (const [y, w] of [[0.30, 0.035], [0.52, 0.03]]) for (let i = 0; i < 4; i++) { const a = i / 4 * TAU; o.pos.push(Math.sin(a) * w, y, Math.cos(a) * w); o.nor.push(Math.sin(a), 0, Math.cos(a)); o.uv.push(0, 0); o.col.push(...stalk, 1); } for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; o.idx.push(f + i, f + j, f + i + 4, f + j, f + j + 4, f + i + 4); } }
  return o;
}

// a small turned shape from [radius, height, colour] rows: the caps, bulbs and globes the sheets hang in the trees
function lathe(rows, around = 14) { const o = fresh(); o.seams = []; rows.forEach(([w, y, c], j) => { for (let i = 0; i <= around; i++) { const a = i / around * TAU; o.pos.push(Math.cos(a) * w, y, Math.sin(a) * w); o.nor.push(0, 0, 0); o.uv.push(i / around * 0.1, y * 0.1); o.col.push(...c, 1); if (j < rows.length - 1 && i < around) { const q = j * (around + 1) + i, k = q + around + 1; o.idx.push(q, q + 1, k, q + 1, k + 1, k); } } o.seams.push([j * (around + 1), j * (around + 1) + around]); }); return smooth(o); }
// where one shape goes: its own up along n, its forward as near as it can get to f
function stand(list, p, n, f, size) { const y = norm(n); let x = cross(y, f); if (len(x) < 1e-3) x = cross(y, [1, 0, 0.01]); x = norm(x); const z = cross(x, y); list.push(...x.map(v => v * size), 0, ...y.map(v => v * size), 0, ...z.map(v => v * size), 0, ...p, 1); }

// ---------- a sculpted trunk, as trunks.py packed it ----------
export function readTrunk(buffer) {
  const b = new Uint8Array(buffer), k = b.indexOf(10) + 1, h = JSON.parse(new TextDecoder().decode(b.subarray(0, k))), n = h.points; let at = k; const take = (T, m) => { const a = new T(buffer, at, m); at += a.byteLength; return a; };
  const pos = Array.from(take(Int16Array, n * 3), x => x / 16000), uv = Array.from(take(Int16Array, n * 2), x => x / 16000), nor = Array.from(take(Int8Array, n * 3), x => x / 127), c = take(Uint8Array, n * 3), col = []; for (let i = 0; i < n; i++) col.push((c[i * 3] / 255) ** 2.2, (c[i * 3 + 1] / 255) ** 2.2, (c[i * 3 + 2] / 255) ** 2.2, 1);
  if (at % 2) at++; const wide = n >= 65536, idx = Array.from(wide ? new Uint32Array(buffer.slice(at)) : new Uint16Array(buffer.slice(at))); return { line: h.line, mesh: { pos, nor, uv, col, idx } };
}
// the sculpt's own middle line, carried on up along the tree's old one
function joined(T, line) {
  const cut = line[line.length - 1], at = y => { let q = T[0]; for (let i = 0; i <= 200; i++) { q = spline(T, i / 200); if (q[1] >= y) break; } return q; }, old = at(cut[1]), top = T[T.length - 1][1], off = sub(cut.slice(0, 3), old.slice(0, 3)), rest = T.filter(q => q[1] > cut[1] + 0.06).map(q => { const u = (q[1] - cut[1]) / (top - cut[1]), k = (1 - u) ** 1.5; return [q[0] + off[0] * k, q[1], q[2] + off[2] * k, q[3] * mix(Math.max(1, cut[3] / old[3]), 1, ease(0, 0.8, u))]; });
  return { all: [...line.filter((_, i) => i % 2 === 0 && i < line.length - 1), cut, ...rest], tube: [...line.slice(-4, -1).map((q, i) => [...q.slice(0, 3), q[3] * [0.74, 0.92, 0.99][i]]), cut, ...rest], fork: y => y };
}

// ---------- snow, icicles ----------
const SNOW = ['#b9b3d2', '#e6e3ee', '#fdfbf6'].map(lin);
// snow lying along a bough: thick where the bough is level, gone where it climbs, heaped and sagging like wool
function blanket(o, P, deep, seed, { twig = false } = {}) {
  let long = 0; for (let i = 1; i < P.length; i++) long += len(sub(P[i].slice(0, 3), P[i - 1].slice(0, 3))); const rows = twig ? 5 : Math.max(8, Math.round(long / 0.011)), S = twig ? 4 : 9, end = twig ? 0.25 : Math.min(0.3, 0.045 / long), first = o.pos.length / 3; let along = seed * 7.3;
  for (let j = 0; j <= rows; j++) {
    const t = j / rows, q = spline(P, t), p = q.slice(0, 3), w = Math.max(0.001, q[3]), d = norm(sub(spline(P, Math.min(1, t + 0.02)).slice(0, 3), spline(P, Math.max(0, t - 0.02)).slice(0, 3))), side = norm(cross(d, [0, 1, 0.001])), up = cross(side, d), level = Math.sqrt(Math.max(0, 1 - d[1] * d[1])); along += long / rows;
    const heapy = 0.55 + 0.75 * noise(along * 13, seed) + 0.30 * noise(along * 27, seed + 4), round = Math.sqrt(clamp(Math.min(t, 1 - t) / end)), thick = twig ? deep * heapy * ease(0.10, 0.65, level) * (0.45 + 0.55 * round) : deep * (0.60 + 0.88 * Math.min(w, 0.05) / 0.05) * heapy * ease(0.42, 0.80, level) * round - (level < 0.5 ? 0.004 : 0);
    for (let i = 0; i <= S; i++) { const e = i / S * 2 - 1, sag = (1.15 + 0.75 * noise(along * 15 + (e > 0 ? 9 : 0), seed + 2) ** 1.5) * (twig ? 1 : 0.55 + 0.45 * round), a = e * sag, h = Math.max(0, Math.cos(e * Math.PI / 2)) ** 0.55, rr = Math.abs(e) === 1 ? w * 0.86 : w * 0.98 + thick * h, lift = add(p, add(side.map(x => x * Math.sin(a) * rr), up, Math.cos(a) * rr)); o.pos.push(...lift); o.nor.push(0, 0, 0); o.uv.push(along * 0.6, e * 0.02); o.col.push(...(h < 0.6 ? lerp(SNOW[0], SNOW[1], h / 0.6) : lerp(SNOW[1], SNOW[2], (h - 0.6) / 0.4)), 1); if (j < rows && i < S) { const k = first + j * (S + 1) + i, n = k + S + 1; o.idx.push(k, k + 1, n, k + 1, n + 1, n); } }
  }
}
// a pat of snow, flat underneath, and an icicle hanging down one unit
function pat(seed) { const o = fresh(), r = seeded(seed), R = 9, H = 4, wob = [...Array(R)].map(() => 0.85 + 0.3 * r()); for (let j = 0; j <= H; j++) for (let i = 0; i <= R; i++) { const v = j / H * 2.35, a = i / R * TAU, k = wob[i % R], s = Math.sin(v) * k, n = [Math.cos(a) * s, Math.cos(v) * 0.9, Math.sin(a) * s]; o.pos.push(n[0], Math.cos(v) * (v < 1.57 ? 0.74 : 0.5), n[2]); o.nor.push(...norm(n)); o.uv.push(n[0] * 0.02, n[2] * 0.02); o.col.push(...lerp(SNOW[2], SNOW[0], ease(0.9, 2.2, v) * 0.85), 1); if (j < H && i < R) { const q = j * (R + 1) + i, w = q + R + 1; o.idx.push(q, q + 1, w, q + 1, w + 1, w); } } return o; }
function icicle() { const o = fresh(), R = 6, W = [[0.03, 0.10], [-0.18, 0.105], [-0.45, 0.066], [-0.75, 0.034], [-1, 0.004]], c = [lin('#eef3fb'), lin('#c5d6ee')]; W.forEach(([y, w], j) => { for (let i = 0; i <= R; i++) { const a = i / R * TAU; o.pos.push(Math.cos(a) * w, y, Math.sin(a) * w); o.nor.push(...norm([Math.cos(a), 0.12, Math.sin(a)])); o.uv.push(0, y * 0.02); o.col.push(...lerp(c[0], c[1], j / 4), 1); if (j < W.length - 1 && i < R) { const q = j * (R + 1) + i, k = q + R + 1; o.idx.push(q, q + 1, k, q + 1, k + 1, k); } } }); return o; }
function snowfall(S, boughs, twigs) {
  const o = fresh(), lots = { pat: [], drop: [] }, r = seeded(S.dice % 9973 + 5), spin = () => [r() - 0.5, 0, r() - 0.5], deep = 0.024 * (S.snowy ?? 1); o.seams = [];
  boughs.forEach((P, i) => { blanket(o, P, deep, i + 1);
    for (let t = 0.10; t < 0.95; t += 0.035 + 0.05 * r()) { const q = spline(P, t), d = norm(sub(spline(P, t + 0.02).slice(0, 3), spline(P, t - 0.02).slice(0, 3))); if (Math.abs(d[1]) > 0.62) continue; if (r() < 0.5) stand(lots.pat, add(q.slice(0, 3), [(r() - 0.5) * q[3], q[3] * 0.9 + deep * 0.35, (r() - 0.5) * q[3]]), [d[0] * -0.2, 1, d[2] * -0.2], spin(), (q[3] * 0.9 + 0.010) * (0.75 + 0.5 * r()));
      if (r() < 0.36) stand(lots.drop, add(q.slice(0, 3), [0, -q[3] * 0.8, 0]), [0, 1, 0], [1, 0, 0.2], 0.022 + 0.044 * r() ** 2); } });
  // the fine twigs carry a thin line of it, and a bud of snow here and there, as T06 draws them
  twigs.forEach(([a, b, c, w], i) => { blanket(o, [[...a, w], [...b, w * 0.72], [...c, w * 0.4]], 0.0085 * (S.snowy ?? 1), i % 37 + 3, { twig: true }); for (const [u, k] of [[0.55, 1], [0.98, 0.9]]) if (r() < 0.55) stand(lots.pat, add(lerp(lerp(a, b, u), lerp(b, c, u), u), [0, w * 0.5, 0]), [(r() - 0.5) * 0.5, 1, (r() - 0.5) * 0.5], spin(), k * (0.0065 + 0.0075 * r())); });
  return { snow: smooth(o), lots, shapes: { pat: pat(4), drop: icicle() } };
}

// ---------- the wood ----------
const DARK = '#543825', MID = '#8f6442', WARM = '#c4925f';
// a bough or a root. ridge: how deep its folds are; twist: how far they turn on the way up
function limb(o, P, { sides, rows, ridge = 0, twist = 0, folds = 5, tones, moss = 0, phase = 0, cap = true, wide = 1, flare = null }) {
  const first = o.pos.length / 3, at = [...Array(rows + 1)].map((_, i) => spline(P, i / rows)); let n = null, along = 0;
  for (let j = 0; j <= rows; j++) {
    const p = at[j].slice(0, 3), r = Math.max(0.0004, at[j][3]), dir = norm(sub(at[Math.min(rows, j + 1)].slice(0, 3), at[Math.max(0, j - 1)].slice(0, 3))), t = j / rows; if (j) along += len(sub(p, at[j - 1].slice(0, 3)));
    n = norm(n ? sub(n, dir.map(x => x * dot(n, dir))) : cross(dir, Math.abs(dir[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])); const b = cross(dir, n);
    for (let i = 0; i <= sides; i++) {
      const a = i / sides * TAU, turn = a + twist * t + phase, wob = 0.5 * Math.sin(turn * folds) + 0.28 * Math.sin(turn * (folds + 2) + 1.3) + 0.22 * Math.sin(turn * (2 * folds + 3) + 0.4), wrap = i === sides ? 0 : a, fine = noise(Math.cos(wrap) * 3.2 + twist * t * 2 + 9, along / r * 0.10 + phase) * 0.55 + noise(Math.sin(wrap) * 7 + 3 + twist * t * 3, along / r * 0.24 + 7) * 0.45;
      const lines = Math.abs(((turn * (sides > 40 ? 15 : sides > 11 ? 5 : 3) / TAU + 1.1 * noise(along / r * 0.22 + 3, Math.sin(wrap) * 1.2 + 5)) % 1 + 1) % 1 - 0.5) * 2, cut = ridge ? ease(0.55, 1, lines) * ease(0.15, 0.55, noise(along / r * 0.30 + 11, Math.cos(wrap) * 2 + 4)) : 0, push = flare ? flare(a, p[1]) : 0;
      const w = r * (1 + ridge * wob - ridge * 0.30 * cut + push) * wide, q = [0, 1, 2].map(k => p[k] + (n[k] * Math.cos(a) + b[k] * Math.sin(a)) * w); o.pos.push(...q); o.nor.push(0, 0, 0); o.uv.push(along, -a * Math.max(r, 0.02));
      const h = clamp(0.52 + 0.36 * wob + 0.35 * (fine - 0.5) - 0.50 * cut); let c = h < 0.5 ? lerp(tones[0], tones[1], h * 2) : lerp(tones[1], tones[2], h * 2 - 1);
      if (moss) { const up = n[1] * Math.cos(a) + b[1] * Math.sin(a), m = ease(0.56, 0.70, 0.62 * noise(q[0] * 13 + 5, q[2] * 13 + q[1] * 9 + 2) + 0.34 * noise(q[0] * 60, q[1] * 60 + q[2] * 47) + 0.10 * up + moss * 0.7 * (1 - ease(0.0, 0.40, q[1])) - 0.10) * (1 - ease(0.26, 0.42, q[1])); c = lerp(c, lin('#747c34').map(x => x * (0.45 + 0.75 * fine)), 0.85 * m); }
      o.col.push(...c, 1); if (j < rows && i < sides) { const k = first + j * (sides + 1) + i, q2 = k + sides + 1; o.idx.push(k, k + 1, q2, k + 1, q2 + 1, q2); }
    }
  }
}
function smooth(o) {      // soft shading, and no seam where a limb closes on itself
  const N = new Float64Array(o.pos.length), P = o.pos; for (let i = 0; i < o.idx.length; i += 3) { const [a, b, c] = [o.idx[i] * 3, o.idx[i + 1] * 3, o.idx[i + 2] * 3], u = [P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]], v = [P[c] - P[a], P[c + 1] - P[a + 1], P[c + 2] - P[a + 2]], n = cross(u, v); for (const k of [a, b, c]) for (let j = 0; j < 3; j++) N[k + j] += n[j]; }
  for (const [a, b] of o.seams) for (let j = 0; j < 3; j++) N[a * 3 + j] = N[b * 3 + j] = N[a * 3 + j] + N[b * 3 + j]; for (let i = 0; i < N.length; i += 3) { const n = norm([N[i], N[i + 1], N[i + 2]]); o.nor[i] = n[0]; o.nor[i + 1] = n[1]; o.nor[i + 2] = n[2]; } delete o.seams; return o;
}
function skeleton(S, r, sculpt) {
  const o = fresh(); o.seams = []; const tones = (S.bark || [DARK, MID, WARM]).map(lin), draw = (P, q) => { const first = o.pos.length / 3; limb(o, P, { tones, ...q }); for (let j = 0; j <= q.rows; j++) o.seams.push([first + j * (q.sides + 1), first + j * (q.sides + 1) + q.sides]); };
  const nodes = [], ends = [], boughs = [], sprigs = [];
  { let T = S.trunk, from = S.fork ?? 0.45; if (sculpt) { const y = spline(T, from)[1], J = joined(T, sculpt.line); T = J.all; from = 0; while (from < 0.8 && spline(T, from)[1] < y) from += 0.005; draw(J.tube, { sides: 40, rows: 36, ridge: 0.10, twist: 0.7, folds: 5 }); boughs.push(J.tube.slice(3)); }
    const low = T[0], girth = low[3]; if (!sculpt) draw(T, { sides: 96, rows: 64, ridge: S.ridge ?? 0.13, twist: S.twist ?? 1.6, folds: S.folds || 5, moss: S.moss || 0, phase: S.phase || 0 });
    // roots: each leaves the trunk as one of its folds and snakes out over the ground
    const R = sculpt ? 0 : S.roots || 0, turn = S.rootTurn || 0; for (let i = 0; i < R; i++) { const a = (i + 0.55 * (r() - 0.5)) / R * TAU + turn, L = (S.rootLong || 0.2) * (0.7 + 0.6 * r()), bend = (r() - 0.5) * 0.7, sway = (r() - 0.5) * 0.5, th = girth * (0.27 + 0.10 * r()), at = (d, y, w, t) => { const b = a + bend * t + sway * Math.sin(t * 5); return [low[0] + Math.cos(b) * d, y, low[2] + Math.sin(b) * d, w]; };
      const hip = spline(T, 0.27), knee = spline(T, 0.17), on = (q, k, w) => [q[0] + Math.cos(a) * q[3] * k, q[1], q[2] + Math.sin(a) * q[3] * k, w], P = [on(hip, 0.62, th * 0.45), on(knee, 0.80, th * 0.85), at(girth * 0.98, 0.040, th * 1.0, 0.05), at(girth * 1.05 + L * 0.28, 0.014, th * 0.86, 0.3), at(girth * 1.05 + L * 0.62, 0.006, th * 0.62, 0.7), at(girth * 1.05 + L * 0.86, 0.000, th * 0.38, 0.95), at(girth * 1.05 + L, -0.012, th * 0.12, 1.1)];
      draw(P, { sides: 16, rows: 26, ridge: 0.12, twist: 0.8, folds: 3, moss: S.moss || 0, phase: i });
      if (r() < 0.75) { const q = spline(P, 0.60), b = a + (r() < 0.5 ? -1 : 1) * (0.55 + 0.3 * r()); draw([q.slice(0, 3).concat(q[3] * 0.7), [q[0] + Math.cos(b) * L * 0.25, 0.010, q[2] + Math.sin(b) * L * 0.25, q[3] * 0.5], [q[0] + Math.cos(b) * L * 0.5, -0.010, q[2] + Math.sin(b) * L * 0.5, q[3] * 0.12]], { sides: 10, rows: 10, ridge: 0.08, folds: 3, moss: S.moss || 0 }); } }
    let was = -1; for (let i = 0; i <= 14; i++) { const t = mix(from, 1, i / 14), q = spline(T, t), d = norm(sub(spline(T, Math.min(1, t + 0.02)).slice(0, 3), spline(T, t - 0.02).slice(0, 3))); nodes.push({ p: q.slice(0, 3), d, up: was, r: q[3], trunk: true, load: 0, run: 0 }); was = nodes.length - 1; }
  }
  // boughs, nearest cushion first. Each finds the best place to leave the wood that's already there
  const pads = S.pads.map((P, i) => ({ c: P.slice(0, 3), w: P[3], h: P[4], i })), top = nodes[nodes.length - 1].p; pads.sort((a, b) => len(sub(a.c, top)) - len(sub(b.c, top))); const lines = [];
  for (const pad of pads) {
    const goal = add(pad.c, [0, -pad.h * 0.15, 0]); let best = 0, cost = 1e9; nodes.forEach((n, i) => { const d = sub(goal, n.p), l = len(d), flat = Math.hypot(d[0], d[2]), c = l + (S.steep ?? 3.2) * Math.max(0, n.p[1] + 0.35 * flat - goal[1]) + 0.18 * l * (1 - dot(norm(d), n.d)) + (n.trunk ? 0 : 0.05) + n.run * 0.25; if (c < cost) { cost = c; best = i; } });
    const n = nodes[best], span = len(sub(goal, n.p)), out = norm(sub(goal, n.p)), side = norm(cross(out, [0, 1, 0])), a = n.p, b = add(add(a, norm(lerp(n.d, out, 0.62)), span * 0.36), side, (r() - 0.5) * span * 0.16), c = add(add(goal, [out[0], -0.15 - 0.9 * Math.max(0, out[1]), out[2]], -span * 0.24), side, (r() - 0.5) * span * 0.16), K = Math.max(5, Math.round(span / 0.035)); let was = best; const line = [best];
    for (let k = 1; k <= K; k++) { const t = k / K, u = 1 - t, q = [0, 1, 2].map(j => u ** 3 * a[j] + 3 * u * u * t * b[j] + 3 * u * t * t * c[j] + t ** 3 * goal[j] + (r() - 0.5) * 0.008 * (S.gnarl ?? 1)), d = norm(sub(q, nodes[was].p)); nodes.push({ p: q, d, up: was, load: 0, run: n.run + span * t }); was = nodes.length - 1; line.push(was); }
    lines.push(line); pad.line = line; ends.push(was); for (let k = was; k >= 0; k = nodes[k].up) nodes[k].load += pad.w * pad.w; nodes[best].kids = true;
  }
  const thin = S.twig ?? 0.0042, thick = n => thin + (S.bough ?? 0.105) * Math.sqrt(n.load) * 0.9;
  for (const line of lines) { const last = line.reduce((m, k, i) => i && i < line.length - 2 && nodes[k].kids ? i : m, 0), up = nodes[line[0]], P = line.map((k, i) => { const n = nodes[k]; const far = clamp((i - last) / Math.max(1, line.length - 1 - last)); let w = (i ? thick(n) : thick(nodes[line[1]])) * (1 - 0.80 * far ** 1.3); if (up.r) w = Math.min(w, up.r * 0.78); return [...n.p, w * (i ? 1 : 1.25)]; }); const step = Math.max(1, Math.floor(P.length / 9)), Q = P.filter((_, i) => i % step === 0 || i === P.length - 1); draw(Q, { sides: S.shrub ? 6 : 12, rows: S.shrub ? 8 : Q.length * 2, ridge: 0.09, twist: 1.2, folds: 3 }); boughs.push(Q); }
  // twigs: from the last stretch of each bough up into its cushion, each forking once or twice
  const tips = []; for (const pad of pads) { const L = pad.line, m = Math.round((S.twigs ?? 9) * clamp(pad.w / 0.17, 0.6, 1.5)); for (let i = 0; i < m; i++) {
    const a = i * 2.39996 + r(), d = Math.sqrt((i + 0.6) / m), goal = [pad.c[0] + Math.cos(a) * d * pad.w * 0.95, pad.c[1] + pad.h * (0.90 * Math.sqrt(1 - 0.85 * d * d) - 0.10 + (S.rise ?? 0)), pad.c[2] + Math.sin(a) * d * pad.w * 0.95], n = nodes[L[Math.max(1, Math.floor(L.length * (0.55 + 0.44 * (1 - d) * r() + 0.2 * r())) - 1)] ?? L[L.length - 1]], w = clamp(thick(n) * 0.26, thin * 0.8, 0.0085), v = sub(goal, n.p), bend = add(add(n.p, v, 0.5), [(r() - 0.5) * 0.03, -0.12 * Math.hypot(v[0], v[2]), (r() - 0.5) * 0.03]);
    draw([[...n.p, w], [...bend, w * 0.72], [...goal, thin * 0.42]], { sides: 5, rows: 5 }); tips.push(goal); sprigs.push([n.p, bend, goal, w]); const f = 1 + (r() < 0.6 ? 1 : 0); for (let k = 0; k < f; k++) { const q = add(add(n.p, v, 0.55 + 0.2 * k), [0, -0.05 * Math.hypot(v[0], v[2]), 0]), e = add(q, norm([v[0] + (r() - 0.5) * 0.25, Math.abs(v[1]) * 0.6 + 0.05, v[2] + (r() - 0.5) * 0.25]), pad.w * (0.28 + 0.22 * r())); draw([[...q, w * 0.55], [...add(lerp(q, e, 0.5), [0, 0.006, 0]), w * 0.42], [...e, thin * 0.36]], { sides: 4, rows: 3 }); tips.push(e); sprigs.push([q, add(lerp(q, e, 0.5), [0, 0.006, 0]), e, w * 0.5]); } } }
  return { wood: smooth(o), pads, tips, boughs, sprigs };
}

// ---------- the crown ----------
// cover a cushion the way the sheets do: overlapping, lying outward, dark below and bright on top
function dress(pads, r, { gap, size, out = 0.16, skirt = 0.32, pick, keep = 1, rim = 0.9, up = 0.45 }) {
  const lots = {}; for (const pad of pads) { const near = pads.filter(q => q !== pad && Math.hypot(q.c[0] - pad.c[0], q.c[2] - pad.c[2]) < q.w + pad.w); const area = TAU * pad.w * (pad.w + pad.h) * 0.62, n = Math.round(area / (gap * gap)); for (let i = 0; i < n; i++) {
    const y = 1 - (i + 0.5) / n * (1 + skirt), a = i * 2.39996 + pad.i, s = Math.sqrt(Math.max(0, 1 - y * y)); if (r() > keep) continue;
    const bump = 0.86 + 0.24 * noise(Math.cos(a) * s * 2.2 + pad.i * 3, Math.sin(a) * s * 2.2 + y * 2), p = [pad.c[0] + Math.cos(a) * s * pad.w * bump * rim, pad.c[1] + (y > 0 ? y * pad.h : y * pad.h * 0.75) * bump, pad.c[2] + Math.sin(a) * s * pad.w * bump * rim], nor = norm([Math.cos(a) * s / pad.w, y / pad.h, Math.sin(a) * s / pad.w]), n2 = norm(add(nor, [(r() - 0.5) * out * 2, up, (r() - 0.5) * out * 2])), turn = r() * TAU;
    if (near.some(q => ((p[0] - q.c[0]) / q.w) ** 2 + ((p[2] - q.c[2]) / q.w) ** 2 + ((p[1] - q.c[1]) / q.h) ** 2 < 0.62)) continue;      // inside its neighbour, where nobody would see it
    const k = pick({ y: mix(y, pad.y ?? y, 0.45), high: p[1], p, r, pad }); if (!k) continue; (lots[k] ||= []); stand(lots[k], p, n2, [Math.cos(turn), 0, Math.sin(turn)], size * (0.82 + 0.36 * r())); } }
  return lots;
}
// break each cushion into a heap of smaller ones, so its edge is as lumpy as the sheets'
function heap(pads, r, { n = 6, size = 0.56 } = {}) { const out = []; for (const p of pads) { const m = p.w < 0.115 ? 3 : n, turn = r() * TAU; out.push({ c: add(p.c, [0, p.h * 0.36, 0]), w: p.w * size * 1.1, h: p.h * 0.72, i: out.length, y: 0.95 }); for (let i = 0; i < m; i++) { const a = turn + (i + 0.4 * r()) / m * TAU, d = p.w * (0.52 + 0.16 * r()), k = 0.82 + 0.34 * r(); out.push({ c: [p.c[0] + Math.cos(a) * d, p.c[1] + p.h * (-0.12 + 0.32 * r()), p.c[2] + Math.sin(a) * d], w: p.w * size * k, h: p.h * 0.66 * k, i: out.length, y: 0.25 }); } } return out; }
const tones = (...h) => h.map(lin), three = r => (d, m, l) => { const x = r(); return x < d ? 'dark' : x < d + m ? 'main' : 'light'; };
// how much of a cushion is in the light: its top, and the higher cushions more than the lower
const lit = ({ y, high, r }) => clamp(0.62 * y + 0.50 * (high - 0.45) + 0.10 + 0.40 * (r() - 0.5)), shade = o => { const k = lit(o); return k < 0.30 ? 'dark' : k < 0.66 ? 'main' : 'light'; };
const greens = (shape, look, q) => ({ dark: spray(shape, tones(...look.dark), { seed: 3, ...q }), main: spray(shape, tones(...look.main), { seed: 8, ...q }), light: spray(shape, tones(...look.light), { seed: 21, ...q }) });

const LEAVES = {      // shade, face, tip, vein for each depth of the crown
  woodland: { spring: { dark: ['#3f5a34', '#5f8045', '#7d9a50', '#8fa866'], main: ['#4f7038', '#7c9c4a', '#a3b95c', '#b9c67c'], light: ['#6d8a3f', '#a3b957', '#cdd46c', '#dfe092'] }, summer: { dark: ['#22392b', '#33543c', '#456a48', '#5d8058'], main: ['#335538', '#55804a', '#86a650', '#a3b978'], light: ['#567a3a', '#9ab048', '#d6d04e', '#e0da88'] }, autumn: { dark: ['#4f4a26', '#74682f', '#94803a', '#a8944f'], main: ['#6f5a26', '#a5802f', '#c99a3c', '#d9b566'], light: ['#94702a', '#cf9c3a', '#ebbf55', '#f3d588'] } },
  whispering: { spring: { dark: ['#4a6a30', '#6d8f3f', '#8fab4c', '#a3b866'], main: ['#5f8236', '#8fae48', '#b5c95a', '#c8d580'], light: ['#7f9a3c', '#b8c752', '#dbdf6c', '#e8e894'] }, summer: { dark: ['#33522d', '#4d7239', '#688a42', '#7f9c5a'], main: ['#4c7033', '#7c9f42', '#acba48', '#c0ca74'], light: ['#769038', '#bcc244', '#ecd84c', '#f0e488'] }, autumn: { dark: ['#36481f', '#5c6d2f', '#838039', '#a0985a'], main: ['#6d4a20', '#ae7430', '#d08e38', '#e0b064'], light: ['#a56a2c', '#dba046', '#eec062', '#f4d690'] } },
  cloud: { summer: { dark: ['#3a5230', '#587640', '#728f4c', '#8aa264'], main: ['#4f6e3a', '#779755', '#97ad5c', '#aabd7c'], light: ['#6d8a42', '#a6bd70', '#cad27a', '#dadf9c'] }, autumn: { dark: ['#5f2c1e', '#96492f', '#ad5a36', '#c07a54'], main: ['#7d3a20', '#bd6630', '#d57f38', '#e2a466'], light: ['#9c4a22', '#dc8a38', '#eda548', '#f4c684'] } },
  apple: { spring: { dark: ['#4a6428', '#6c8a36', '#88a240', '#9cb05c'], main: ['#5f7c30', '#8ba53e', '#abba4e', '#c0ca78'], light: ['#7a9034', '#aeba46', '#ced058', '#dedc88'] }, summer: { dark: ['#38502f', '#54733f', '#6d8a4a', '#839c60'], main: ['#4a693a', '#6f8f4c', '#90a658', '#a4b774'], light: ['#66803c', '#98ab54', '#c2c467', '#d3d58c'] }, autumn: { dark: ['#4e4a26', '#6f7034', '#94803a', '#a89858'], main: ['#7a4a22', '#b5702c', '#cf8a34', '#e0ac60'], light: ['#a0521f', '#dc8a30', '#eeb044', '#f5cf80'] } },
  moon: { spring: { dark: ['#5c7466', '#7f9a86', '#a0b59b', '#b6c6ae'], main: ['#738d7c', '#a0b8a2', '#bccbb2', '#cfdac4'], light: ['#8ea690', '#c0d0b8', '#dbe2cc', '#e6ebda'] }, summer: { dark: ['#2f4c50', '#4f737a', '#6b8f92', '#8fb0ae'], main: ['#44666c', '#6f949c', '#8caab6', '#b0c6c8'], light: ['#5f7f94', '#94aec6', '#b4c4dc', '#ccd8e4'] }, autumn: { dark: ['#66705a', '#8a9478', '#a8ac8a', '#b8bb9c'], main: ['#7e8a70', '#a6b094', '#c4c4a0', '#d2d2b4'], light: ['#9ca48a', '#c8ccae', '#e0dcbc', '#eae6d0'] } },
  berry: { spring: { dark: ['#34502a', '#527038', '#6f8a46', '#a3ae78'], main: ['#456230', '#6b883e', '#8ca050', '#b9c08c'], light: ['#5c7834', '#8aa048', '#acb85c', '#cdd09a'] }, summer: { dark: ['#263c24', '#3e5a34', '#587240', '#98a478'], main: ['#36522e', '#54743c', '#758e4c', '#aeb688'], light: ['#4a6834', '#728c44', '#98a656', '#c2c696'] }, autumn: { dark: ['#343f24', '#515a2e', '#6e733a', '#a49e70'], main: ['#454f28', '#6c7236', '#8f8a44', '#b8ae7c'], light: ['#5e5a28', '#8f8638', '#b49c48', '#cfc08a'] } },
  shrub: { spring: { dark: ['#4a5f2c', '#6a8538', '#88a046', '#9cb060'], main: ['#5f7a34', '#8ea844', '#adbf54', '#c0cd78'], light: ['#7f9438', '#b5c04a', '#d5d25c', '#e2e088'] }, summer: { dark: ['#3f5428', '#5c7634', '#7a9040', '#90a25a'], main: ['#566e30', '#83993e', '#a5ad48', '#b8bf6c'], light: ['#7a8834', '#b9b444', '#e0c654', '#ead884'] }, autumn: { dark: ['#54491f', '#7c6a28', '#a07c2e', '#b8984c'], main: ['#804e1c', '#bd7a28', '#dc9a30', '#e8bc64'], light: ['#a8621f', '#e4a232', '#f4c04a', '#f8d684'] } },
};
const PEARL = ['#b9b6b4', '#dcd8d4', '#f0ece6', '#f6f2ec'];
const BLOOM = { deep: ['#dd6f8b', '#a63d5a'], pink: ['#f08fa8', '#c95878'], blush: ['#f7b0c0', '#df7590'], cream: ['#fbdfc0', '#eda58e'] }, GOLD = '#e2a23c';

// where the willow's swags hang from, and how high the crown is there
const SWAGS = [[0.02, 0], [-0.30, 0.06], [0.34, 0.04], [0.06, 0.30], [0.02, -0.30], [-0.27, 0.32], [0.33, 0.30], [-0.27, -0.32], [0.33, -0.30], [-0.47, 0.02], [0.50, 0.0], [-0.15, 0.17], [0.19, 0.17], [-0.15, -0.17], [0.19, -0.17]], swag = (x, z) => 1 - 1.05 * (x * x + z * z) - (hash(x * 9, z * 9) - 0.5) * 0.05;

// ---------- each one, drawn as if it were one unit tall. Cushions are [x, y, z, how wide, how high] ----------
export const PLANTS = {
  cloudblossom: { name: 'Cloudblossom', sheet: 'T01-species-turnaround-r01.png', high: 3.2, dice: 409254997, ridge: 0.15, twist: 1.9, roots: 8, rootLong: 0.24, moss: 0.10, fork: 0.42, bough: 0.115,
    trunk: [[0.02, -0.03, 0, 0.125], [0.03, 0.08, 0, 0.092], [-0.015, 0.20, 0.01, 0.072], [-0.03, 0.32, 0.015, 0.066], [0.03, 0.43, 0, 0.056], [0.07, 0.55, -0.02, 0.040], [0.06, 0.66, -0.02, 0.024]],
    pads: [[0.05, 0.80, 0, 0.23, 0.18], [-0.19, 0.71, 0.05, 0.19, 0.14], [0.28, 0.72, -0.02, 0.19, 0.14], [-0.40, 0.52, 0.03, 0.18, 0.13], [-0.27, 0.56, 0.20, 0.17, 0.12], [0.46, 0.53, 0.04, 0.17, 0.12], [0.31, 0.55, 0.20, 0.16, 0.12], [0.05, 0.68, 0.24, 0.19, 0.13], [0.03, 0.66, -0.27, 0.21, 0.14], [-0.28, 0.58, -0.20, 0.18, 0.13], [0.33, 0.56, -0.22, 0.18, 0.13], [-0.52, 0.43, -0.05, 0.11, 0.08], [0.57, 0.43, -0.08, 0.10, 0.08]],
    crown(season, { pads: whole, r }) { const pads = heap(whole, r);
      if (season === 'spring') { const lots = dress(pads, r, { gap: 0.047, size: 0.072, up: 0.15, skirt: 0.5, pick: o => { const k = lit(o); return o.r() < 0.03 ? 'leaf' : k < 0.34 ? 'deep' : k < 0.78 ? 'pink' : 'blush'; } }), big = dress(pads, r, { gap: 0.120, size: 0.098, rim: 1.0, up: 0.05, skirt: 0.3, pick: o => o.r() < 0.62 && 'cream' }); lots.cream = big.cream; return { lots, shapes: { ...Object.fromEntries(Object.entries(BLOOM).map(([k, [p, d]], i) => [k, flower(lin(p), lin(d), lin(GOLD), { seed: i + 2 })])), leaf: spray('oval', tones('#5f7c3c', '#a6bd90', '#c2d09c', '#d0dcb4'), { ring: 3, top: 0, long: 0.7 }) } }; }
      return { lots: dress(pads, r, { gap: 0.070, size: 0.140, pick: shade, keep: season === 'autumn' ? 0.80 : 1 }), shapes: greens('oval', LEAVES.cloud[season], { ring: 5, top: 2, wide: 1.1 }) };
    } },
  willow: { name: 'Lantern Willow', sheet: 'T02-species-turnaround-r01-corrected.png', high: 3.6, dice: 108942215, ridge: 0.13, twist: 1.7, roots: 7, rootLong: 0.20, moss: 0.24, fork: 0.40, bough: 0.10, twigs: 4,
    trunk: [[-0.12, -0.03, 0, 0.150], [-0.13, 0.08, 0, 0.112], [-0.09, 0.22, 0, 0.088], [0.02, 0.36, 0, 0.070], [0.12, 0.50, 0.01, 0.052], [0.16, 0.66, 0, 0.034], [0.10, 0.82, 0, 0.018]],
    pads: SWAGS.map(([x, z], i) => [x, swag(x, z) - 0.02, z, i < 11 ? 0.10 : 0.07, 0.04]),
    crown(season, { r, extra }) {
      // each strand runs out over the dome of the crown and then lets go. The bare whips of winter are the same strands
      const lots = {}, bare = season === 'winter', heads = SWAGS, N = 195; for (let i = 0; i < N; i++) {
        const h = heads[i % heads.length], far = Math.hypot(h[0], h[1]), top = swag(h[0], h[1]), a = far < 0.1 ? i * 2.39996 : Math.atan2(h[1], h[0]) + (r() - 0.5) * 3.0, out = (far < 0.1 ? 0.10 + 0.22 * r() : 0.05 + 0.17 * r()), P = [], c = Math.cos(a), z = Math.sin(a) * 0.9;
        const front = Math.max(0, z * out + h[1]) * Math.max(0, 1 - Math.abs(h[0] + c * out) / 0.32), low = 0.20 + 0.26 * r() + 0.30 * front + (far < 0.3 ? 0.22 : 0), arc = 0.10 + 0.05 * r(); for (let s = 0; s <= 1.0001; s += 0.15) P.push([h[0] + c * out * Math.sin(s * 1.57), top - arc * (1 - Math.cos(s * 1.57)) + 0.02 * Math.sin(s * 3.1), h[1] + z * out * Math.sin(s * 1.57)]);
        const last = P[P.length - 1], sway = r() * TAU; for (let y = last[1] - 0.025, k = 0; y > low; y -= 0.0255, k++) P.push([last[0] + c * 0.012 * Math.min(1, k / 6) + 0.006 * Math.sin(k * 0.35 + sway), y, last[2] + z * 0.012 * Math.min(1, k / 6) + 0.006 * Math.cos(k * 0.3 + sway)]);
        if (season !== 'summer' && i % 2 === 0) extra.whip(P.filter((_, k) => k < 9 || k % 3 === 0 || k === P.length - 1)); if (bare) continue; const sparse = season === 'spring' ? 0.62 : season === 'autumn' ? 0.84 : 1, inner = Math.hypot(last[0], last[2]) < 0.30 + 0.10 * r() || r() < 0.16, tone = r();
        P.forEach((p, k) => { if (k === 0 || r() > sparse) return; const d = norm(sub(p, P[k - 1])), t = k / P.length, outward = norm([p[0], 0.15, p[2]]), up = p[1] > 0.80 && r() < 0.6, name = inner && !up ? (tone < 0.6 ? 'plum' : 'lilac') : t > 0.86 ? 'blush' : tone < 0.30 ? (up ? 'orchid' : 'lilac') : tone < 0.70 ? 'orchid' : 'pale'; (lots[name] ||= []); stand(lots[name], p, Math.abs(d[1]) > 0.9 ? outward : norm(add(outward, [0, 1.2, 0])), d, 0.066 * (0.85 + 0.3 * r()) * (t > 0.86 ? 1.15 - (t - 0.86) * 4 : 1)); });
      }
      const C = { spring: { plum: ['#7a6a7e', '#a58fa8', '#b9a4b4'], lilac: ['#8fa06a', '#b7a6b8', '#cdb6c8'], orchid: ['#9fb06e', '#c9b0bc', '#dcc2c8'], pale: ['#a9b878', '#c5cf92', '#dbdcae'], blush: ['#c9a0b0', '#eac4cc', '#f4d8da'] }, summer: { plum: ['#3f2366', '#6a3a92', '#8450aa'], lilac: ['#653a92', '#9654b8', '#b472cc'], orchid: ['#983f9c', '#cc62bc', '#e588cc'], pale: ['#b254ae', '#e384c8', '#f2a8d8'], blush: ['#d56aa2', '#f49cc0', '#fcc4d2'] }, autumn: { plum: ['#7c5266', '#a07284', '#b48a92'], lilac: ['#9c5f6c', '#c2808a', '#d49a98'], orchid: ['#a85238', '#d27a48', '#e69a62'], pale: ['#b86c2a', '#e0943c', '#f0b45c'], blush: ['#c46c60', '#e69478', '#f2b494'] } }[season];
      return { lots, shapes: C ? Object.fromEntries(Object.entries(C).map(([k, [d, m, l]], j) => { const o = fresh(), D2 = lin(d), M = lin(m), L = lin(l); for (const s of [-1, 1]) leaf(o, 'willow', { at: [0.01 * s, 0.02, s * 0.05], turn: s * 0.50, long: 0.95, wide: 1.2, droop: 0.05, cup: 0.12, base: D2, tip: s > 0 ? L : M, vein: lin('#f6dcea'), puff: 0.2, roll: s * -0.25 }); return [k, o]; })) : {} };
    } },
  apple: { name: 'Orchard Apple', steep: 7, sheet: 'T03-species-turnaround-r01.png', high: 3.3, dice: 1221599663, ridge: 0.15, twist: 2.1, roots: 7, rootLong: 0.20, moss: 0.05, fork: 0.42, bough: 0.115,
    trunk: [[-0.03, -0.03, 0, 0.150], [-0.02, 0.08, 0, 0.112], [0.02, 0.20, 0, 0.088], [0.04, 0.32, 0, 0.076], [0.00, 0.44, 0, 0.056], [-0.02, 0.58, 0, 0.034]],
    pads: [[0, 0.80, 0, 0.26, 0.18], [-0.27, 0.70, 0.05, 0.21, 0.15], [0.28, 0.70, 0.04, 0.21, 0.15], [-0.47, 0.53, 0.02, 0.18, 0.13], [0.49, 0.53, 0.02, 0.18, 0.13], [0.0, 0.66, 0.28, 0.23, 0.15], [0, 0.66, -0.28, 0.23, 0.15], [-0.30, 0.54, 0.26, 0.18, 0.13], [0.31, 0.54, 0.26, 0.18, 0.13], [-0.30, 0.54, -0.26, 0.18, 0.13], [0.31, 0.54, -0.26, 0.18, 0.13], [-0.56, 0.42, 0.0, 0.10, 0.08], [0.58, 0.42, 0.0, 0.10, 0.08]],
    crown(season, { pads: whole, r }) { const pads = heap(whole, r);
      const lots = dress(pads, r, { gap: 0.080, size: 0.168, pick: shade, up: 0.35, keep: season === 'autumn' ? 0.9 : 1 }), shapes = greens('oval', LEAVES.apple[season], { ring: 5, top: 2, wide: 1.25 }), low = whole.filter(p => p.i);
      if (season === 'spring') { Object.assign(lots, dress(pads, r, { gap: 0.15, size: 0.125, rim: 1.03, up: 0.1, skirt: 0.2, pick: o => o.r() < 0.8 && 'bloom' })); shapes.bloom = flower(lin('#f8bdbd'), lin('#e27e90'), lin(GOLD), { seed: 4 }); }
      else { const ripe = season === 'autumn', a = dress(low, r, { gap: 0.20, size: ripe ? 0.098 : 0.080, rim: 1.04, up: 0, skirt: 0.5, pick: o => o.y < 0.5 && 'apple' }); lots.apple = (a.apple || []).slice(); for (let i = 0; i < lots.apple.length; i += 16) { const s = len(lots.apple.slice(i, i + 3)), p = lots.apple.slice(i + 12, i + 15), t = []; stand(t, add(p, [0, -0.02, 0]), [0.12 * (r() - 0.5), 1, 0.12 * (r() - 0.5)], [Math.cos(i), 0, Math.sin(i)], s); lots.apple.splice(i, 16, ...t); } shapes.apple = fruit(lin(ripe ? '#a82f30' : '#9a9a3c'), lin(ripe ? '#e0705a' : '#d9b85c'), { stalk: lin('#5a3c26') }); }
      return { lots, shapes };
    } },
  woodland: { name: 'Woodland Tree', sheet: 'T04-species-turnaround-r01.png', high: 5.0, dice: 764953441, ridge: 0.11, twist: 0.5, folds: 6, roots: 9, rootLong: 0.10, fork: 0.34, bough: 0.085, gnarl: 0.8,
    trunk: [[0, -0.03, 0, 0.135], [0, 0.06, 0, 0.100], [0.0, 0.20, 0, 0.078], [-0.005, 0.36, 0, 0.068], [0.01, 0.52, 0, 0.052], [0.0, 0.68, 0, 0.034], [0.005, 0.82, 0, 0.016]],
    pads: [[0.0, 0.905, 0, 0.17, 0.085], [-0.13, 0.80, 0.09, 0.15, 0.085], [0.16, 0.80, 0.02, 0.15, 0.085], [0.0, 0.79, -0.15, 0.16, 0.085], [-0.29, 0.625, 0.03, 0.18, 0.10], [0.25, 0.66, 0.06, 0.17, 0.10], [0.05, 0.66, 0.22, 0.17, 0.10], [-0.02, 0.63, -0.25, 0.19, 0.10], [0.34, 0.60, -0.08, 0.12, 0.08], [-0.17, 0.44, 0.20, 0.17, 0.095], [0.27, 0.43, 0.13, 0.17, 0.095], [-0.31, 0.415, -0.05, 0.13, 0.08], [0.18, 0.44, -0.22, 0.16, 0.09], [-0.17, 0.45, -0.22, 0.15, 0.09], [0.36, 0.39, -0.02, 0.10, 0.07]],
    crown(season, { pads: whole, r }) { const pads = heap(whole, r); return { lots: dress(pads, r, { gap: 0.062, size: 0.128, pick: shade, up: 0.42, keep: season === 'autumn' ? 0.92 : 1 }), shapes: greens('lobed', LEAVES.woodland[season], { ring: 5, top: 1, long: 0.70, droop: 0.34 }) }; } },
  whispering: { name: 'Whispering Tree', sheet: 'T05-species-turnaround-r01.png', high: 3.9, dice: 1213987566, ridge: 0.16, twist: 1.5, roots: 11, rootLong: 0.34, moss: 0.34, fork: 0.34, bough: 0.115, gnarl: 1.5,
    trunk: [[-0.16, -0.03, 0, 0.170], [-0.15, 0.08, 0, 0.128], [-0.08, 0.20, 0, 0.100], [0.04, 0.32, 0.01, 0.084], [0.18, 0.42, 0.01, 0.068], [0.27, 0.53, 0, 0.052], [0.24, 0.66, 0, 0.038], [0.20, 0.78, 0, 0.022]],
    pads: [[0.22, 0.90, 0.02, 0.20, 0.085], [0.06, 0.82, -0.12, 0.13, 0.07], [0.42, 0.82, -0.05, 0.16, 0.08], [0.50, 0.66, 0.06, 0.15, 0.08], [0.36, 0.72, 0.18, 0.14, 0.08], [0.52, 0.52, -0.06, 0.12, 0.07], [0.30, 0.72, -0.22, 0.16, 0.08], [-0.27, 0.79, 0.0, 0.17, 0.085], [-0.42, 0.67, 0.05, 0.16, 0.08], [-0.20, 0.64, 0.17, 0.16, 0.08], [-0.30, 0.66, -0.18, 0.15, 0.08], [-0.46, 0.50, 0.02, 0.10, 0.06], [-0.10, 0.74, -0.05, 0.12, 0.07]],
    crown(season, { pads: whole, r }) { const pads = heap(whole, r); return { lots: dress(pads, r, { gap: 0.064, size: 0.134, pick: shade, up: 0.42, keep: season === 'autumn' ? 0.92 : 1 }), shapes: greens('lobed', LEAVES.whispering[season], { ring: 5, top: 1, long: 0.70, droop: 0.34, wide: 1.05 }) }; } },
  moonleaf: { name: 'Moonleaf Tree', sheet: 'T06-species-turnaround-r01.png', high: 3.5, dice: 1213987566, ridge: 0.11, twist: 1.6, roots: 7, rootLong: 0.13, moss: 0.05, fork: 0.42, bough: 0.115, bark: ['#5a4536', '#97795c', '#c7a684'],
    trunk: [[0.0, -0.03, 0, 0.105], [0.0, 0.07, 0, 0.076], [-0.035, 0.18, 0, 0.060], [-0.01, 0.30, 0, 0.056], [0.04, 0.41, 0, 0.044], [0.05, 0.54, 0, 0.028], [0.02, 0.68, 0, 0.016]],
    pads: [[0.02, 0.84, 0, 0.20, 0.13], [-0.19, 0.76, 0.06, 0.16, 0.12], [0.23, 0.75, 0.04, 0.16, 0.12], [-0.34, 0.60, 0.0, 0.15, 0.11], [0.37, 0.58, 0.0, 0.14, 0.11], [0.02, 0.69, 0.24, 0.17, 0.12], [0, 0.69, -0.24, 0.18, 0.12], [-0.22, 0.60, 0.22, 0.14, 0.10], [0.24, 0.58, 0.22, 0.14, 0.10], [-0.23, 0.60, -0.22, 0.14, 0.10], [0.25, 0.59, -0.22, 0.14, 0.10], [-0.40, 0.46, 0.05, 0.08, 0.06], [0.30, 0.43, 0.08, 0.07, 0.05]],
    crown(season, { pads: whole, r }) { const pads = heap(whole, r); const L = LEAVES.moon[season], q = { ring: 4, top: 2, long: 0.66, wide: 1.05, droop: 0.38 }; return { lots: dress(pads, r, { gap: season === 'spring' ? 0.092 : 0.082, size: season === 'spring' ? 0.135 : 0.172, up: 0.3, out: 0.3, keep: season === 'spring' ? 0.8 : 1, pick: o => o.y > -0.1 && o.r() < 0.10 ? 'pearl' : shade(o) }), shapes: { ...greens('broad', L, q), pearl: spray('broad', tones(...PEARL), { ...q, seed: 40, tilt: 0.35 }) } }; } },
  moonshrub: { name: 'Moonleaf Shrub', sheet: 'BOT-029-species-study-r01.png', high: 0.85, shrub: true, bush: 'ears' },
  berry: { name: 'Berry Bush', sheet: 'BOT-030-species-study-r01.png', high: 0.80, shrub: true, bush: 'berries' },
  garden: { name: 'Garden Shrub', sheet: 'COL-002-overview-r01.png', high: 0.95, shrub: true, bush: 'mound' },
};
export const TREES = Object.keys(PLANTS).filter(k => !PLANTS[k].shrub), BUSHES = Object.keys(PLANTS).filter(k => PLANTS[k].shrub);

// ---------- bushes: stems fanning up from one root, and leaves along them ----------
function bush(S, season, r) {
  const o = fresh(); o.seams = []; const wood = tones(DARK, '#855638', '#b07a50'), lots = {}, put = (k, ...a) => stand(lots[k] ||= [], ...a), shapes = {}, kind = S.bush, N = kind === 'ears' ? 19 : 17, wide = kind === 'mound' ? 0.95 : 0.80;
  const draw = (P, sides, rows) => { const first = o.pos.length / 3; limb(o, P, { sides, rows, ridge: 0.08, twist: 1, folds: 3, tones: wood }); for (let j = 0; j <= rows; j++) o.seams.push([first + j * (sides + 1), first + j * (sides + 1) + sides]); }, stems = [];
  for (let i = 0; i < N; i++) { const a = i * 2.39996, d = Math.sqrt((i + 0.4) / N), tall = (kind === 'ears' ? 0.42 : 0.76) * Math.sqrt(1 - 0.72 * d * d) * (0.88 + 0.2 * r()), reach = d * wide * (kind === 'ears' ? 0.42 : 0.82) * (0.9 + 0.2 * r()), c = Math.cos(a), s = Math.sin(a), w = 0.032 * (1.1 - 0.4 * d); const P = [[c * 0.05, -0.03, s * 0.05, w], [c * reach * 0.42, tall * 0.40, s * reach * 0.42, w * 0.8], [c * reach * 0.80, tall * 0.78, s * reach * 0.80, w * 0.55], [c * reach, tall, s * reach, w * 0.30]]; draw(P, 8, 9); stems.push({ P, a, d }); }
  const ends = []; if (kind !== 'ears') for (const { P, a } of stems) for (let k = 0; k < 3; k++) { const q = spline(P, 0.42 + 0.17 * k), b = a + (k % 2 ? 1 : -1) * (0.6 + 0.5 * r()), l = 0.20 + 0.10 * r(); ends.push([q[0] + Math.cos(b) * l * 0.8, q[1] + l, q[2] + Math.sin(b) * l * 0.8]); draw([[...q.slice(0, 3), 0.013], [q[0] + Math.cos(b) * l * 0.5, q[1] + l * 0.42, q[2] + Math.sin(b) * l * 0.5, 0.008], [q[0] + Math.cos(b) * l * 0.8, q[1] + l, q[2] + Math.sin(b) * l * 0.8, 0.003]], 5, 4); }
  if (kind === 'ears') {      // long soft leaves standing up and out, some turned to show their silver backs. They stay all winter
    const C = { spring: ['#46602c', '#7a9444', '#a0b25e'], summer: ['#374e2a', '#5f7a3e', '#869a56'], autumn: ['#4c5230', '#7a7d4a', '#a09a62'], winter: ['#445442', '#74836a', '#9caa8e'] }[season].map(lin), vein = lin('#b9bd7c'), one = (tone, v, up) => { const f = fresh(); leaf(f, 'tongue', { long: 1, wide: 1.15, droop: 0.34, cup: 0.16, rise: 0.14, base: tone[0], tip: tone[2] || tone[1], vein: v, puff: up, rib: true }); return f; };
    shapes.deep = one([C[0].map(x => x * 0.5), C[0], C[1]], vein, 0.1); shapes.ear = one([C[0].map(x => x * 0.75), C[1], C[2]], vein, 0.1); shapes.silver = one(tones('#8f8676', '#bfb6a4', '#d9d1c0'), lin('#efe8d6'), 0.1);
    for (const { P, a, d } of stems) for (let k = 0; k < 5; k++) { const p = spline(P, 0.50 + 0.125 * k).slice(0, 3), b = a + (k === 4 ? (r() - 0.5) * 0.3 : (k % 2 ? 1 : -1) * (0.55 + 0.6 * r())), up = mix(2.4, 0.62, d) * (0.75 + 0.4 * r()) * (k < 2 ? 0.55 : 1), f = norm([Math.cos(b), up, Math.sin(b)]), n = norm([-Math.cos(b) * up + (r() - 0.5) * 0.7, 1 + 0.2 * r(), -Math.sin(b) * up + (r() - 0.5) * 0.7]), back = r() < 0.13 && k > 1; put(back ? 'silver' : k < 2 ? 'deep' : 'ear', p, n, f, (0.40 + 0.12 * r()) * (k < 2 ? 0.85 : 1)); }
  } else {
    // a spray on the end of every stem and twig, and a few lower down, so the stems still show underneath
    const mound = kind === 'mound', cold = season === 'winter', look = cold ? (mound ? { dark: ['#39452f', '#53623e', '#6a7850', '#8d9670'], main: ['#4a5638', '#6b7a4a', '#8b965f', '#a5ab80'], light: ['#66704a', '#8b9562', '#b0b683', '#c3c79c'] } : { dark: ['#2c3b28', '#455537', '#5c6c45', '#97a080'], main: ['#3b4a30', '#5a6a42', '#788552', '#a9b08c'], light: ['#525f3c', '#737f4e', '#98a066', '#bcc09a'] }) : mound ? LEAVES.shrub[season] : LEAVES.berry[season]; Object.assign(shapes, greens(mound ? 'oval' : 'broad', look, { ring: 5, top: 1, long: 0.64, wide: mound ? 1.3 : 1.0, droop: 0.30, tilt: 0.25 }));
    const spots = [...ends.map(e => [e, 1]), ...stems.flatMap(({ P }) => [[spline(P, 0.74).slice(0, 3), 0.8], [P[3].slice(0, 3), 1]])], fruits = []; for (const [p, k] of spots) { if (p[1] < 0.24) continue; const leafless = cold && r() < (mound ? 0.25 : 0.62), out = norm([p[0], 0.40 + 0.5 * p[1], p[2]]), h = clamp(p[1] * 0.75 + 0.5 * (r() - 0.5)); if (!leafless) put(h < 0.30 ? 'dark' : h < 0.62 ? 'main' : 'light', p, norm(add(out, [(r() - 0.5) * 0.6, 0.25, (r() - 0.5) * 0.6])), [r() - 0.5, 0, r() - 0.5], (mound ? 0.40 : 0.36) * k * (0.85 + 0.3 * r())); if (p[1] > 0.32) fruits.push([p, out]); }
    if (mound && !cold) { shapes.star = flower(lin(season === 'autumn' ? '#f0b866' : '#f7cd94'), lin('#e39a50'), lin(GOLD), { point: 0.12, cup: 0.10, seed: 6 }); fruits.forEach(([p, out], i) => { if (i % 7 === 2) put('star', add(p, out, 0.09), norm(add(out, [0, 0.3, 0])), [0, 1, 0.3], 0.34 + 0.08 * r()); }); }
    else if (!mound) { shapes.green = fruit(lin('#6f8034'), lin('#a3ae52')); shapes.red = fruit(lin('#841f34'), lin('#cb5464'), { dimple: 0.12 }); shapes.white = fruit(lin('#cdbb9a'), lin('#f3e8d0'), { dimple: 0.12 }); fruits.forEach(([p, out], i) => { if (i % 2) return; for (let k = 0; k < 1 + i % 3; k++) { const name = season === 'spring' ? 'green' : r() < (cold ? 1 : season === 'autumn' ? 0.75 : 0.3) ? 'red' : 'white'; put(name, add(add(p, out, 0.10), [(r() - 0.5) * 0.13, -0.05 * k, (r() - 0.5) * 0.13]), [0, 1, 0], [1, 0, 0.1], season === 'spring' ? 0.062 : 0.105 * (0.9 + 0.2 * r())); } }); }
  }
  if (season === 'winter') {      // snow in soft heaps on whatever faces the sky
    const tops = kind === 'ears' ? stems.map(({ P, d }) => add(P[3].slice(0, 3), [P[3][0] * 0.25, 0.27 - 0.12 * d + 0.05 * r(), P[3][2] * 0.25])) : ends.concat(stems.map(({ P }) => P[3].slice(0, 3))); shapes.pat = pat(4); for (const p of tops) { if (r() < 0.12) continue; const out = norm([p[0] * 0.7, 1.1, p[2] * 0.7]), k = kind === 'ears' ? 0.085 : 0.095; for (let i = 0; i < 3; i++) put('pat', add(p, [(r() - 0.5) * 0.15, 0.035 + 0.02 * r() + (kind === 'mound' ? 0.045 : 0), (r() - 0.5) * 0.15]), out, [r() - 0.5, 0, r() - 0.5], k * (0.55 + 0.6 * r())); }
  }
  return { wood: smooth(o), lots, shapes };
}

// ---------- lights to hang: brass star lanterns (PRP-008, on T01 and T04), teardrops (T02), one globe (T05), tip lights (T06) ----------
// each spot is [x, height of the light's own top, z]; its cord goes straight up to the lowest bough there
const LAMPS = { cloudblossom: ['star', 0.085, [[-0.40, 0.41, 0.10], [-0.20, 0.36, 0.20], [0.27, 0.37, 0.18], [0.46, 0.42, 0.06]]], willow: ['drop', 0.075, [[-0.36, 0.47, 0.12], [-0.20, 0.36, 0.26], [0.14, 0.34, 0.30], [0.33, 0.42, 0.18], [0.44, 0.52, 0.02]]], woodland: ['star', 0.125, [[0.30, 0.315, 0.13]]], whispering: ['globe', 0.10, [[0.34, 0.45, 0.12]]], moonleaf: ['tip', 0.050, [[-0.27, 0.45, 0.14], [0.19, 0.43, 0.16], [0.28, 0.40, 0.08], [0.38, 0.44, 0.02]]] };
const lampShapes = kind => { const G = [lin('#f6bf62'), lin('#ffe2a0'), lin('#fff0c4')], B = ['#6d4526', '#a9773a', '#caa05a'].map(lin); return kind === 'globe' ? { glass: lathe([[0.10, -0.20, G[1]], [0.30, -0.27, G[1]], [0.43, -0.42, G[1]], [0.47, -0.60, G[0]], [0.42, -0.79, G[0]], [0.28, -0.94, G[0]], [0.10, -1.00, G[0]], [0, -1.01, G[0]]], 28), cap: lathe([[0, 0, B[1]], [0.05, -0.01, B[1]], [0.06, -0.08, B[0]], [0.15, -0.11, B[2]], [0.17, -0.20, B[1]], [0.13, -0.24, B[0]]]) }
  : { glass: lathe(kind === 'drop' ? [[0.08, -0.26, G[1]], [0.13, -0.38, G[1]], [0.22, -0.56, G[1]], [0.29, -0.74, G[2]], [0.27, -0.89, G[1]], [0.16, -0.99, G[0]], [0, -1.02, G[0]]] : [[0.16, -0.30, G[1]], [0.27, -0.44, G[1]], [0.33, -0.62, G[2]], [0.29, -0.80, G[1]], [0.16, -0.93, G[0]], [0, -0.97, G[0]]]), cap: lathe([[0, 0, B[1]], [0.035, -0.01, B[1]], [0.04, -0.13, B[0]], [0.13, -0.16, B[2]], [kind === 'drop' ? 0.12 : 0.21, -0.28, B[1]], [0.10, -0.32, B[0]]]) }; };
function hang(id, boughs) {
  if (!LAMPS[id]) return null; const [kind, size, spots] = LAMPS[id], cords = fresh(), lots = { glass: [], cap: [] }, dark = tones('#4a3020', '#7a5636', '#9c764c'), lamps = []; cords.seams = [];
  for (const [x, y, z] of spots) { let best = null, cost = 1e9; for (const P of boughs) for (let t = 0.15; t <= 0.96; t += 0.02) { const q = spline(P, t); if (q[1] < y + 0.02) continue; const c = Math.hypot(q[0] - x, q[2] - z) * 1.6 + (q[1] - y) * 0.45; if (c < cost) { cost = c; best = q; } } if (!best) continue; const p = [best[0], Math.min(y, best[1] - best[3] - 0.02), best[2]], first = cords.pos.length / 3; limb(cords, [[p[0], p[1] - size * 0.02, p[2], 0.0022], [p[0] + 0.002, (p[1] + best[1]) / 2, p[2], 0.0020], [p[0], best[1] + best[3] * 0.5, p[2], 0.0022]], { sides: 4, rows: 4, tones: dark }); for (let j = 0; j <= 4; j++) cords.seams.push([first + j * 5, first + j * 5 + 4]);
    // a loop of the same cord round the bough, so it's tied on and not stuck on
    const ring = [], f = cords.pos.length / 3, w = best[3] * 1.12 + 0.002; for (let i = 0; i <= 10; i++) { const a = i / 10 * TAU; ring.push([p[0] + Math.cos(a) * w * 0.35, best[1] + Math.sin(a) * w, p[2] + Math.cos(a) * w, 0.0026]); } limb(cords, ring, { sides: 4, rows: 14, tones: dark }); for (let j = 0; j <= 14; j++) cords.seams.push([f + j * 5, f + j * 5 + 4]);
    lamps.push({ p, turn: (x * 97 + z * 31) * 57 % 50 - 25 }); if (kind !== 'star') for (const k in lots) stand(lots[k], p, [0, 1, 0], [0, 0, 1], size); }
  return { kind, size, lamps, cords: smooth(cords), lots, shapes: kind === 'star' ? {} : lampShapes(kind) };
}

// grow one: its wood, the small shapes it wears this season, and where each of them goes. Everything is one unit tall
// sculpt: the trunk readTrunk gave back. Without one the trunk is drawn in code, as it was before
export function growPlant(id, season = 'summer', sculpt = null) {
  const S = PLANTS[id], r = seeded(720); if (S.shrub) return { ...bush(S, season, r), high: S.high };
  const { wood, pads, tips, boughs, sprigs } = skeleton(S, r, sculpt), whips = fresh(); whips.seams = []; const dry = tones('#8a6238', '#c1935a', '#dcb27a'), whip = P => { const first = whips.pos.length / 3, rows = P.length * 2; limb(whips, P.map((p, i) => [...p, mix(0.0040, 0.0016, i / P.length)]), { sides: 4, rows, tones: dry }); for (let j = 0; j <= rows; j++) whips.seams.push([first + j * 5, first + j * 5 + 4]); };
  const bare = season === 'winter' && id !== 'willow', c = bare ? { lots: {}, shapes: {} } : S.crown(season, { pads, r: seeded(S.dice), tips, extra: { wood, whip } });
  const cold = season === 'winter' ? snowfall(S, boughs, id === 'willow' ? sprigs.filter((_, i) => i % 2) : sprigs) : null; if (cold) { Object.assign(c.lots, cold.lots); Object.assign(c.shapes, cold.shapes); }
  return { wood, trunk: sculpt?.mesh || null, whips: whips.pos.length ? smooth(whips) : null, snow: cold?.snow || null, hung: hang(id, boughs), ...c, high: S.high };
}
export const triangles = g => [g.wood, g.trunk, g.whips, g.snow].reduce((n, m) => n + (m ? m.idx.length / 3 : 0), 0) + Object.entries(g.lots).reduce((n, [k, l]) => n + l.length / 16 * (g.shapes[k]?.idx.length / 3 || 0), 0);
