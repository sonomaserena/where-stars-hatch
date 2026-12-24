// The stump, moss, grass and daisies, made in code to match Serena's approved sheets:
//   stump   concept-art/environment/COL-006-overview-r01.png (NAT-005), bark also from T04 and T05
//   moss    COL-006 and the moss edge on G01-patch-study-r01.png
//   grass   G01-patch-study-r01.png: short, rounded, arching blades in tufts with bare ground between, and a few daisies
// Everything small is one little mesh drawn many times over (instancing), so a phone holds one tuft and not a thousand.
const TAU = 2 * Math.PI, mix = (a, b, t) => a + (b - a) * t, clamp = x => Math.min(1, Math.max(0, x)), ease = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const lin = h => [1, 3, 5].map(i => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2), blend = (a, b, t) => a.map((x, i) => mix(x, b[i], t));
const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = ease(0, 1, x - i), v = ease(0, 1, y - j); return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v); };
// how far a point is from the nearest crack between plates of bark: 0 in the crack. wrap closes the pattern round the trunk
function plates(x, y, wrap) {
  const i = Math.floor(x), j = Math.floor(y); let a = 9, b = 9, id = 0;
  for (let m = -1; m <= 1; m++) for (let n = -1; n <= 1; n++) { const c = ((i + m) % wrap + wrap) % wrap, d = Math.hypot(i + m + 0.15 + 0.7 * hash(c, j + n) - x, j + n + 0.1 + 0.8 * hash(c + 40, j + n) - y); if (d < a) { b = a; a = d; id = hash(c + 9, j + n + 3); } else if (d < b) b = d; }
  return [b - a, id];
}

export function nature({ pc, app, make, hill }) {
  const device = app.graphicsDevice;
  function mesh({ pos, uv, col, idx, nor }) { const m = new pc.Mesh(device); m.setPositions(pos); m.setNormals(nor || pc.calculateNormals(pos, idx)); m.setUvs(0, uv); m.setUvs(1, uv); m.setColors32(col.map((x, i) => i % 4 === 3 ? 255 : Math.round(255 * clamp(x)))); m.setIndices(idx); m.update(); return m; }
  function put(name, m, material, parent, { at = [0, 0, 0], many = null, shade = true } = {}) {
    const e = new pc.Entity(name), mi = new pc.MeshInstance(m, material); e.addComponent('render', { meshInstances: [mi], castShadows: shade, receiveShadows: true }); e.setLocalPosition(...at); parent.addChild(e);
    if (many) { const n = many.length / 16; mi.setInstancing(new pc.VertexBuffer(device, pc.VertexFormat.getDefaultInstancingFormat(device), n, { data: new Float32Array(many).buffer })); mi.cull = false; }
    return e;
  }
  const M = new pc.Mat4(), Q = new pc.Quat(), T = new pc.Quat(), UP = pc.Vec3.UP;
  const place = (list, p, normal, turn, size) => { Q.setFromDirections(UP, normal); T.setFromAxisAngle(UP, turn); Q.mul(T); M.setTRS(new pc.Vec3(...p), Q, new pc.Vec3(size, size, size)); list.push(...M.data); };

  // One blade: a rounded strip that leans out and droops, dark at the root and bright at the tip. Its two edges face a little
  // apart so it catches light like a rolled strip of felt, and all of it faces mostly up so a tuft shades as one soft thing
  function blade(o, [x, z], turn, tall, reach, wide, steps, root, tip, point = false) {      // point: ends in one point instead of a small blunt edge
    const s = Math.sin(turn), c = Math.cos(turn), first = o.pos.length / 3;
    for (let i = 0; i <= steps; i++) { const t = i / steps, out = reach * t * t, y = tall * (t - 0.28 * (reach / tall) * t ** 3), w = wide * (i === steps ? 0.28 : 0.72 + 0.6 * t - 0.75 * t * t), k = blend(root, tip, t ** 0.8);
      for (const e of point && i === steps ? [0] : [-1, 1]) { o.pos.push(x + s * out + c * e * w, y, z + c * out - s * e * w); const n = [c * e * 0.55 + s * 0.25, 0.8, -s * e * 0.55 + c * 0.25], l = Math.hypot(...n); o.nor.push(...n.map(v => v / l)); o.uv.push(e * w, t * tall); o.col.push(...k, 1); }
      if (i) { const a = first + i * 2; o.idx.push(a - 2, a - 1, a); if (!point || i < steps) o.idx.push(a - 1, a + 1, a); } }
  }
  const fresh = () => ({ pos: [], nor: [], uv: [], col: [], idx: [] });
  function tuft(seed, n, tall, steps = 3, wide = 1, point = false) { const r = seeded(seed), o = fresh(); for (let i = 0; i < n; i++) { const a = i / n * TAU + r() * 0.9, d = 0.035 * r(), h = tall * (0.55 + 0.45 * r()) * (i % 3 ? 1 : 0.7); blade(o, [Math.sin(a) * d, Math.cos(a) * d], a, h, h * (0.25 + 0.75 * r()), (0.0105 + 0.004 * r()) * wide, steps, [0.36, 0.42, 0.26], blend([0.72, 0.88, 0.55], [1, 1, 0.80], r()), point); } return mesh(o); }
  function sprig(n = 8, steps = 2) { const r = seeded(77), o = fresh(); for (let i = 0; i < n; i++) { const a = i / n * TAU + r(); blade(o, [Math.sin(a) * 0.003, Math.cos(a) * 0.003], a, 0.010 + 0.006 * r(), 0.007 + 0.005 * r(), 0.0040 * 8 / n, steps, [0.50, 0.54, 0.36], [1, 1, 0.8]); } return mesh(o); }
  function daisy() {
    const o = fresh(), top = 0.13, stem = [0.16, 0.27, 0.07], white = [0.93, 0.90, 0.82], gold = [0.85, 0.42, 0.04];
    for (const a of [0, TAU / 3, 2 * TAU / 3]) blade(o, [Math.sin(a) * 0.002, Math.cos(a) * 0.002], a, top, 0.0005, 0.0038, 2, stem, stem); for (const a of [0.6, 3.6]) blade(o, [0, 0], a, 0.04, 0.05, 0.012, 4, stem, [0.24, 0.38, 0.11]);
    const pad = (cx, cz, dir, long, wide, high, y, c) => { const f = o.pos.length / 3, R = 10; o.pos.push(cx, y + high, cz); o.nor.push(0, 1, 0); o.uv.push(cx, cz); o.col.push(...c, 1); for (let i = 0; i < R; i++) { const a = i / R * TAU, u = Math.cos(a) * long, v = Math.sin(a) * wide, px = Math.sin(dir) * u + Math.cos(dir) * v, pz = Math.cos(dir) * u - Math.sin(dir) * v, l = Math.hypot(px, 0.02, pz); o.pos.push(cx + px, y, cz + pz); o.nor.push(px / l * 0.6, 0.8, pz / l * 0.6); o.uv.push(cx + px, cz + pz); o.col.push(...c.map(x => x * 0.86), 1); o.idx.push(f, f + 1 + i, f + 1 + (i + 1) % R); } };
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; pad(Math.sin(a) * 0.026, Math.cos(a) * 0.026, a, 0.019, 0.0135, 0.006, top + (i % 2) * 0.0015, white); } pad(0, 0, 0, 0.0125, 0.0125, 0.009, top + 0.005, gold); return mesh(o);
  }
  const near = [], field = [], leaves = [], leafy = (color, o = {}) => { const m = make('MAT_MOSS_TERRAIN', { color, tile: 6, vertexColor: true, fuzz: 0.35, snow: 0.55, ...o }); m.cull = pc.CULLFACE_NONE; m.update(); leaves.push(m); return m; };      // both faces keep the blade's own upward light. Turning it over for the back made half the grass black

  // ---------- the stump ----------
  const mossy = (a, y) => { const x = Math.cos(a), z = Math.sin(a), low = 1 - y / 0.30; return ease(0.52, 0.64, 0.55 * noise(x * 1.7 + 5, z * 1.7 + 9) + 0.30 * noise(x * 6 + y * 9, z * 6 + 3 - y * 7) + 0.15 * noise(x * 17 + y * 26, z * 17 - y * 19) + 0.30 * low - 0.16); };
  function stump(parent, at) {
    const HIGH = 0.46, N = 380, ROWS = 72, r = seeded(11), toes = [...Array(8)].map((_, i) => ({ a: (i + 0.5 * r()) / 8 * TAU, w: 0.17 + 0.09 * r(), out: 0.15 + 0.17 * r() }));
    const apart = (a, b) => { const d = Math.abs(a - b) % TAU; return Math.min(d, TAU - d); };
    const body = (a, y) => { const t = clamp(1 - y / HIGH); let toe = 0; for (const k of toes) toe = Math.max(toe, k.out * Math.exp(-((apart(a, k.a) / k.w) ** 2))); return 0.375 + 0.012 * Math.sin(a * 3 + 1) + 0.010 * Math.sin(a * 5) + 0.075 * t ** 2 + toe * (0.16 * t + 0.84 * t ** 3.2); };
    const bark = (a, y) => { const s = Math.sin(a), c = Math.cos(a), lean = a + 0.09 * Math.sin(y * 8 + s * 2) + 0.035 * (noise(c * 5 + 9, s * 5 + y * 16) - 0.5), [edge, id] = plates(lean / TAU * 38, y / 0.21 + 1.3 * noise(c * 3 + 4, s * 3 + 4), 38), fine = noise(lean * 60, y * 11) * 0.6 + noise(lean * 110 + 5, y * 30) * 0.4, h = ease(0.0, 0.20, edge + 0.16 * (fine - 0.5)); return { h, id, fine, up: 0.017 * h + 0.010 * (id - 0.5) + 0.010 * (fine - 0.5) }; };
    const dark = lin('#3b271c'), brown = lin('#74503a'), warm = lin('#9a704c'), green = lin('#6f7a2a'), o = { pos: [], uv: [], col: [], idx: [] }, spots = [];
    for (let j = 0; j <= ROWS; j++) for (let i = 0; i <= N; i++) { const a = i / N * TAU, v = j / ROWS, y = Math.min(v * HIGH - 0.03, HIGH - 0.0365), yy = Math.max(0, y), b = bark(a % TAU, yy), m = mossy(a, yy) * (1 - ease(0.24, 0.36, yy)), lip = ease(0.93, 1, v), w = body(a, yy) + mix(b.up, 0.012, Math.max(m * 0.7, lip * 0.8)) + 0.014 * m;
      o.pos.push(Math.cos(a) * w, y, Math.sin(a) * w); o.uv.push(y, -a * 0.42); let c = blend(dark, blend(brown, warm, 0.6 * b.id + 0.5 * (b.fine - 0.3)), 0.12 + 0.88 * b.h); c = blend(c, dark, 0.30 * (1 - ease(0, 0.10, yy))); o.col.push(...blend(c, green.map(x => x * (0.55 + 0.45 * b.fine)), 0.9 * m), 1);
      if (j < ROWS && i < N) { const k = j * (N + 1) + i, q = k + N + 1; o.idx.push(k, q, k + 1, k + 1, q, q + 1); } if (m > 0.35 && y > 0 && r() < 0.50 * m) spots.push([Math.cos(a) * w, y, Math.sin(a) * w, a]); }
    o.nor = pc.calculateNormals(o.pos, o.idx); for (let j = 0; j <= ROWS; j++) { const a = j * (N + 1) * 3, b = a + N * 3; for (let k = 0; k < 3; k++) o.nor[a + k] = o.nor[b + k] = (o.nor[a + k] + o.nor[b + k]) / 2; }
    put('stump', mesh(o), make('MAT_WOOD_PAINTED', { color: '#fdfdfd', vertexColor: true, tile: 3, capped: true, snow: 0.8 }), parent, { at });
    // the cut top: honey wood, rings that follow the trunk's own outline, and three dry cracks
    const RINGS = 84, A = 160, pale = lin('#eab876'), ring = lin('#a8703c'), top = { pos: [], uv: [], col: [], idx: [] }, cracks = [0.7, 2.9, 4.6];
    for (let j = 0; j <= RINGS; j++) for (let i = 0; i <= A; i++) { const a = i / A * TAU, t = j / RINGS, w = t * (body(a, HIGH) + 0.002), wob = t + 0.018 * Math.sin(a * 2 + t * 5) + 0.012 * Math.sin(a * 5 + 2), line = Math.abs(((wob * 12.5 + 0.5 * noise(t * 9, 2)) % 1 + 1) % 1 - 0.5) * 2, groove = ease(0.62, 0.98, line) * ease(0.02, 0.08, t), split = Math.max(...cracks.map((c, n) => (1 - ease(0.004, 0.014, apart(a, c + 0.05 * Math.sin(t * 9)) * w)) * ease(0.3 + n * 0.12, 0.5 + n * 0.12, t)));
      top.pos.push(Math.cos(a) * w, HIGH - 0.034 + 0.004 * (1 - t) - 0.0016 * groove - 0.006 * split - 0.004 * ease(0.95, 1, t), Math.sin(a) * w); top.uv.push(Math.cos(a) * w, Math.sin(a) * w); let c = blend(pale, ring, 0.55 * groove * (0.5 + 0.8 * noise(t * 12.5, 7)) + 0.22 * noise(Math.cos(a) * w * 20, Math.sin(a) * w * 20)); c = blend(c, dark, 0.7 * split + 0.55 * ease(0.94, 1, t)); top.col.push(...c, 1);
      if (j < RINGS && i < A) { const k = j * (A + 1) + i, q = k + A + 1; top.idx.push(k, k + 1, q, k + 1, q + 1, q); } }
    put('stump top', mesh(top), make('MAT_WOOD_PAINTED', { color: '#fdfdfd', vertexColor: true, tile: 1.6, capped: true }), parent, { at });
    const many = []; for (const [x, y, z, a] of spots) place(many, [x, y, z], new pc.Vec3(Math.cos(a) * 0.8, 0.75, Math.sin(a) * 0.8).normalize(), r() * 360, 0.8 + 0.9 * r());
    put('moss on the stump', sprig(), leafy('#858b3c'), parent, { at, many, shade: false }); return HIGH - 0.03;
  }

  // ---------- cushions of moss: a heap of soft knobs with short sprigs standing all over it ----------
  // light: the same cushion and the same lawn with fewer points in each blade, for the Nest, which has plenty else to draw
  function moss(parent, [cx, cz], wide, high, seed, light = false) {
    const r = seeded(seed), knobs = [...Array(9)].map((_, i) => { const a = i * 2.4 + r(), d = i ? Math.sqrt(i / 9) * 0.72 : 0; return [Math.cos(a) * d, Math.sin(a) * d, 0.30 + 0.16 * r(), 0.65 + 0.35 * r()]; }), N = light ? 26 : 44, o = { pos: [], uv: [], col: [], idx: [] }, many = [], deep = [0.42, 0.46, 0.30], bright = [1, 1, 0.82];
    const rise = (x, z) => { let h = 0; for (const [kx, kz, w, t] of knobs) h = Math.max(h, t * Math.sqrt(Math.max(0, 1 - ((x - kx) ** 2 + (z - kz) ** 2) / (w * w * 1.5)))); return h * (1 - 0.35 * Math.hypot(x, z)); };
    for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const x = (i / N * 2 - 1) * 1.15, z = (j / N * 2 - 1) * 1.15, h = rise(x, z), wx = cx + x * wide, wz = cz + z * wide, y = hill(wx, wz) + (h > 0 ? h * high : -0.02); o.pos.push(wx, y, wz); o.uv.push(wx, -wz); o.col.push(...blend(deep, bright, ease(0.1, 0.9, h)), 1); if (j < N && i < N) { const a = j * (N + 1) + i, b = a + N + 1; o.idx.push(a, b, a + 1, a + 1, b, b + 1); } }
    o.nor = pc.calculateNormals(o.pos, o.idx); const n = Math.round(wide * wide * (light ? 9000 : 15000)); for (let i = 0; i < n; i++) { const k = Math.floor(r() * (N + 1) ** 2) * 3; if (o.pos[k + 1] < hill(o.pos[k], o.pos[k + 2]) + 0.004) continue; place(many, [o.pos[k] + (r() - 0.5) * 0.012, o.pos[k + 1] - 0.003, o.pos[k + 2] + (r() - 0.5) * 0.012], new pc.Vec3(o.nor[k], o.nor[k + 1], o.nor[k + 2]), r() * 360, 0.7 + 0.8 * r()); }
    put('moss', mesh(o), leafy('#787f35', { tile: 5 }), parent, { shade: !light }); { const e = put('moss sprigs', light ? sprig(5) : sprig(), leafy('#8b9140'), parent, { many, shade: false }); if (light) near.push(far => { e.enabled = far < 2; }); }
  }

  // ---------- the meadow: clumps with bare ground between. keep: circles of [x, z, radius] where nothing grows; lush: thicker here ----------
  function meadow(parent, keep, { wide = 6.8, most = 1500, lush = () => 0, light = false } = {}) {
    const r = seeded(5), kinds = light ? [tuft(3, 15, 0.165, 2), tuft(8, 13, 0.13, 2), tuft(21, 10, 0.09, 1)] : [tuft(3, 15, 0.165), tuft(8, 13, 0.13), tuft(21, 10, 0.09, 2)], lots = [[], [], []], flowers = []; let made = 0;
    for (let i = 0; i < most * 8 && made < most; i++) {
      const d = wide * r() ** 0.85, a = r() * TAU, x = Math.cos(a) * d, z = Math.sin(a) * d - 0.4, here = noise(x * 0.95 + 20, z * 0.95 + 4) * 0.65 + noise(x * 2.6 + 3, z * 2.6) * 0.35 + lush(x, z); if (keep.some(([kx, kz, kr]) => Math.hypot(x - kx, z - kz) < kr) || here < 0.44 + 0.08 * r()) continue;
      const lean = new pc.Vec3((r() - 0.5) * 0.2, 1, (r() - 0.5) * 0.2).normalize(), kind = here > 0.57 ? 0 : here > 0.51 ? 1 : 2; place(lots[kind], [x, hill(x, z) - 0.006, z], lean, r() * 360, 0.8 + 0.5 * r()); made++;
      if (here > 0.5 && r() < 0.028 && !keep.some(([kx, kz, kr]) => Math.hypot(x + 0.05 - kx, z + 0.06 - kz) < kr + 0.12)) place(flowers, [x + 0.05, hill(x, z) - 0.005, z + 0.06], new pc.Vec3((r() - 0.5) * 0.4, 1, 0.25).normalize(), r() * 360, 0.85 + 0.4 * r());
    }
    const green = leafy('#92a24a'), thin = light && [[tuft(3, 15, 0.165, 2, 1, true), tuft(8, 13, 0.13, 2, 1, true), tuft(21, 10, 0.09, 1, 1, true)], [tuft(3, 11, 0.165, 1, 1.35), tuft(8, 9, 0.13, 1, 1.4), tuft(21, 7, 0.09, 1, 1.4)]]; const keepIt = e => { const mi = e.render.meshInstances[0]; field.push({ e, mi, n: mi.instancingCount }); }; lots.forEach((many, i) => { if (!many.length) return; const e = put('grass', kinds[i], green, parent, { many, shade: false }); keepIt(e); if (thin) near.push(far => { e.render.meshInstances[0].mesh = far ? thin[far > 1 ? 1 : 0][i] : kinds[i]; }); }); keepIt(put('daisies', daisy(), leafy('#fdfdfd', { snow: 0.3 }), parent, { many: flowers, shade: false })); return { tufts: made, daisies: flowers.length / 16, grassTriangles:
      lots.reduce((n, l, i) => n + l.length / 16 * kinds[i].primitive[0].count / 3, 0) };
  }
  // G01's winter grass has dried to straw, where the ground's own tint only cools it. Most of it is under the snow, and so are the daisies
  return { mesh, put, stump, moss, meadow, weigh(far) { for (const f of near) f(far); }, season(name, tint) { const cold = name === 'winter'; for (const m of leaves) { m.setParameter('uSeasonTint', cold ? [2.05, 1.10, 1.45] : tint); m.setParameter('uSnowTake', cold ? 0.95 : 0.55); } for (const { e, mi, n } of field) { if (e.name === 'daisies') e.enabled = !cold; else mi.instancingCount = cold ? Math.round(n * 0.38) : n; } } };
}
