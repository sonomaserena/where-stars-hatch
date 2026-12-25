// Mrs. Birdsong's second body (D-103): which of her own movements plays when, and the things she holds. Plain numbers:
// render/playcanvas.js plays the clips and src/app/main.js draws the things. Engine-independent.
// Her hands were animated round these things in experiments/resident-rigs/birdsong_moves.py, so the two files have to agree (a
// test compares them). Everything is measured from where she stands: x to her left, y up, z the way she faces.
import { v, smooth, hex, mix, quatMul, quatAxis, quatFromY } from './math.js';
import { MeshBuilder, LOCAL, tube, ball, box, ellipsoid } from './mesh.js';
import { RADIUS } from './world.js';

const ramp = (t, a, b) => smooth((t - a) / (b - a)), bump = (t, a, b, c, d) => ramp(t, a, b) * (1 - ramp(t, c, d)), TAU = Math.PI * 2, X = [1, 0, 0], Y = [0, 1, 0];
export const turned = (q, p) => { const u = [q[0], q[1], q[2]], c = v.mul(v.cross(u, p), 2); return v.add(p, v.add(v.mul(c, q[3]), v.cross(u, c))); };
const between = (a, b, k) => { const s = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -1 : 1, q = a.map((x, i) => x * (1 - k) + s * b[i] * k), l = Math.hypot(...q); return q.map(x => x / l); };

export const FILE = 'mrs-birdsong-r02';
// where Button stands on each of her hats, from her head bone (a test compares them to the hat files)
export const PERCHES = { autumn: [-0.074, 0.914, 0.265], winter: [-0.13, 0.861, 0.333], spring: [-0.093, 0.959, 0.217], summer: [-0.1, 0.954, 0.225] };
// she takes her time, and her boots cover ground at the speed they were animated to
export const STROLL = { pace: 0.42, rate: 2.35 };
export const SEAT_FRONT = 0.17;                            // her chair's seat starts this far behind her heels, so her calves hang in front of it
// how her arms are held for a gesture (birdsong-poses.json): her left finger up beside her face, and both hands at her turned cuff
export const POSES = {
  point: { 'UpperArm.L': [-0.7697, -0.4815, -0.4167, 0.045], 'Forearm.L': [-0.2493, -0.3525, -0.6084, 0.666], 'Hand.L': [0.1743, 0.4258, 0.313, -0.8309], 'Fingers.L': [-0.4324, 0.0126, 0.5436, 0.7193], 'Thumb.L': [0.1237, 0.2868, 0.0918, 0.9455] },
  mend: { 'UpperArm.L': [-0.5284, -0.4503, -0.6502, -0.3088], 'Forearm.L': [-0.2886, -0.122, -0.1513, 0.9375], 'Hand.L': [0.2796, 0.0699, -0.3462, -0.8928], 'Fingers.L': [-0.0573, 0.0017, 0.072, 0.9958], 'Thumb.L': [0.0151, 0.035, 0.0112, 0.9992], 'UpperArm.R': [-0.6622, 0.2612, 0.6299, -0.3105], 'Forearm.R': [-0.5265, 0.245, 0.0122, 0.814], 'Hand.R': [0.0396, 0.2322, 0.0214, 0.9716], 'Fingers.R': [-0.1421, -0.0041, -0.1787, 0.9736], 'Thumb.R': [0.0377, -0.0875, -0.028, 0.9951] },
};

// ---------- what she's doing ----------
const HAT = { every: 17, first: 6 };                       // standing with nothing to do, she straightens her hat now and then
export function createMoves(durations) {
  let clip = '', at = 0, idle = 0, seated = false;
  // B: hill.js's frame. busy: her hands are wanted for a gesture. choice: a movement picked in the test room
  return function step(B, dt, { fresh = false, lively = true, busy = false, choice = '' } = {}) {
    const lap = B.held === 'book' ? 'Read' : 'Knit', want = B.clip === 'Walk' ? 'Walk' : B.clip === 'Sit' ? lap : B.atScope ? 'Scope' : 'Idle', was = clip;
    if (!lively) { clip = want; if (clip !== was) at = 0; at = clip === 'Walk' ? (at + dt * STROLL.rate) % durations.Walk : 0; seated = want === lap; return { clip, at, fade: fresh ? 0 : 0.25, held: want === lap ? B.held : null }; }
    if (choice && B.clip !== 'Walk') { if (clip !== choice) { clip = choice; at = 0; } else at += dt; const rest = 2.2; if (at > durations[choice] + rest) at = 0; const over = at >= durations[choice]; return { clip: over ? 'Idle' : choice, at: over ? at - durations[choice] : at, fade: fresh ? 0 : 0.3, held: null }; }
    if (want === lap) {
      if (clip === 'Sit' && at + dt < durations.Sit) at += dt;
      else if (clip === lap) { const turning = lap === 'Read' && at > 4.4; at = (at + (busy && !turning ? 0 : dt)) % durations[lap]; }
      else if (fresh || seated || clip === 'Sit') { clip = lap; at = 0; }
      else { clip = 'Sit'; at = 0; }
      seated = clip === lap;
    } else {
      seated = false;
      if (want === 'Idle') { idle += dt; if (busy) idle = Math.min(idle, HAT.every - HAT.first); if (idle > HAT.every) idle = -durations.Hat; } else idle = HAT.every - HAT.first;
      const now = want === 'Idle' && idle < 0 ? 'Hat' : want; if (now !== clip) { clip = now; at = 0; } else at = now === 'Hat' ? Math.min(at + dt, durations.Hat) : (at + dt * (now === 'Walk' ? STROLL.rate : 1)) % durations[now];
    }
    return { clip, at, fade: fresh ? 0 : clip === 'Knit' || clip === 'Read' ? 0.35 : 0.25, held: clip === lap ? B.held : null };
  };
}

// ---------- her two needles, the piece between them, and her book ----------
export const KNIT = [0, 0.655, 0.235], NEEDLE = { L: [[0.205, -0.135, 0.030], [-0.055, 0.125, 0.024]], R: [[-0.205, -0.135, 0.030], [0.055, 0.125, 0]] };
export const BOOK = [0, 0.735, 0.290], LEAN = -24, OPEN = 20, WIDE = 0.165, TALL = 0.19, BEAT = 0.75;
const deg = Math.PI / 180, LEANS = quatAxis(X, LEAN * deg), FLAT = [0, 0, 0, 1], LAID = { knit: { p: [0, 0.695, 0.245], q: quatAxis(X, -42 * deg) }, book: { p: [0, 0.650, 0.13], q: quatAxis(X, -78 * deg) } };
export const leafAt = t => ramp(t, 4.95, 5.85);            // 0 on her right, 1 over on her left: the way an English page turns
export const leafTurn = over => (-OPEN - (180 - 2 * OPEN) * over) * deg;
// one needle, knob and tip from the middle of the work. The right one dips in and out and tips a little
export function needle(k, t) {
  const [a, b] = NEEDLE[k], s = k === 'L' ? 1 : -1, beat = TAU * t / BEAT, awake = 1 - bump(t, 4.5, 4.9, 5.4, 5.8), sway = Math.sin(beat) * awake * (k === 'L' ? 0.35 : 0), dip = k === 'R' ? (0.5 - 0.5 * Math.cos(beat)) * awake : 0;
  const d = v.norm(v.sub(b, a)), off = v.sub([s * 0.004 * sway, 0.003 * sway, 0], v.mul(d, 0.034 * dip)), q = quatAxis([0, 0, 1], s * 7 * dip * deg), mid = v.mul(v.add(a, b), 0.5);
  return [a, b].map(p => v.add(v.add(off, mid), turned(q, v.sub(p, mid))));
}
// where each thing is, from where she stands. down: 0 in her hands, 1 set down on her knees while both hands are busy
export function inHerLap(held, t, down = 0) {
  const knits = held === 'knit', home = knits ? { p: KNIT, q: FLAT } : { p: BOOK, q: LEANS }, laid = LAID[knits ? 'knit' : 'book'], k = smooth(down), p = v.add(v.lerp(home.p, laid.p, k), [0, 0.05 * Math.sin(Math.PI * k), 0]), q = between(home.q, laid.q, k), put = (at, turn = FLAT) => ({ pos: v.add(p, turned(q, at)), quat: quatMul(q, turn) });
  if (!knits) return { book: put([0, 0, 0]), leaf: put([0, 0, -0.0165], quatAxis(Y, leafTurn(leafAt(t)))) };
  const stick = K => { const [a, b] = needle(K, t); return put(a, quatFromY(v.norm(v.sub(b, a)))); };
  return { piece: put([0, 0, 0]), L: stick('L'), R: stick('R') };
}

const C = { coral: hex('#d9727a'), coral2: hex('#e58a8b'), wood: hex('#d9a251'), olive: hex('#6d7335'), olive2: hex('#59602b'), page: hex('#f3e6c8'), page2: hex('#e4d3ae'), print: hex('#b39f7c'), band: hex('#c99a4a'), brass: hex('#d9b25a'), brass2: hex('#b98d3c') };
export function needleMesh() {
  const mb = new MeshBuilder(), long = v.len(v.sub(NEEDLE.L[1], NEEDLE.L[0]));
  tube(mb, LOCAL, [[0, 0, 0], [0, long * 0.9, 0], [0, long * 0.97, 0], [0, long, 0]], t => (t < 0.5 ? 0.0095 : t < 0.9 ? 0.006 : 0.0012), C.wood, 8); ball(mb, LOCAL, 0, 0, 0, 0.021, C.wood, 12); return mb.finish();
}
export function pieceMesh() {
  const mb = new MeshBuilder(), cross = 0.788;
  // loops over both needles, on either side of where they cross
  for (const k of ['L', 'R']) for (let i = 0; i < 4; i++) {
    const t = cross - 0.035 - i * 0.048, [a, b] = NEEDLE[k], c = v.lerp(a, b, t), d = v.norm(v.sub(b, a)), n = v.norm(v.cross(d, [0, 0, 1])), pts = Array.from({ length: 9 }, (_, j) => { const w = j / 8 * TAU; return v.add(c, v.add(v.mul(n, Math.cos(w) * 0.0145), [0, 0, Math.sin(w) * 0.0145])); });
    tube(mb, LOCAL, pts, 0.0062, i % 2 ? C.coral : C.coral2, 6);
  }
  // seven columns of stitches hanging from them, each a pair of leaning strands, falling forward over her knees
  for (let c = 0; c < 7; c++) for (let r = 0; r < 8; r++) for (const s of [-1, 1]) {
    const x = (c - 3) * 0.0265, y = 0.052 - Math.abs(c - 3) * 0.013 * (1 - r / 7) - r * 0.0255, z = 0.026 + 0.0011 * r * r - Math.abs(c - 3) * 0.002;
    tube(mb, LOCAL, [[x + s * 0.0115, y + 0.0135, z], [x + s * 0.0080, y, z + 0.006], [x + s * 0.0018, y - 0.015, z + 0.002]], t => 0.0084 - 0.004 * Math.abs(t - 0.4), s > 0 ? C.coral : C.coral2, 6);
  }
  tube(mb, LOCAL, [[0.075, 0.0, 0.028], [0.092, -0.035, 0.030], [0.115, -0.058, 0.005], [0.150, -0.048, -0.045], [0.195, -0.050, -0.095], [0.245, -0.090, -0.130]], 0.0062, C.coral, 6);
  return mb.finish();
}
// one side of the open book, from the spine out: s 1 is her left. The pages face her, the covers face whoever is looking
const side = s => { const q = quatAxis(Y, s * OPEN * deg); return { o: [0, 0, 0], r: turned(q, X), u: Y, f: turned(q, [0, 0, 1]) }; };
const lines = (mb, fr, x, z) => { for (let i = 0; i < 9; i++) box(mb, fr, [x, 0.062 - i * 0.0155, z], [i === 8 ? 0.030 : 0.056, 0.0016, 0.0004], C.print); };
export function openBookMesh() {
  const mb = new MeshBuilder();
  for (const s of [-1, 1]) { const fr = side(s); box(mb, fr, [s * 0.0865, 0, 0.0075], [0.0855, 0.1, 0.0045], s > 0 ? C.olive : mix(C.olive, C.olive2, 0.4)); box(mb, fr, [s * 0.081, 0, -0.004], [0.081, 0.092, 0.0075], C.page2); box(mb, fr, [s * 0.0805, 0, -0.0128], [0.0795, 0.0905, 0.0014], C.page); lines(mb, fr, s * 0.083, -0.0144); }
  tube(mb, LOCAL, [[0, -0.1, 0.008], [0, 0.1, 0.008]], 0.0135, C.olive2, 10);
  for (const y of [-0.066, -0.03, 0.03, 0.066]) tube(mb, LOCAL, [[0, y - 0.004, 0.0085], [0, y + 0.004, 0.0085]], 0.0158, C.band, 10);
  return mb.finish();
}
export function leafMesh() { const mb = new MeshBuilder(); box(mb, LOCAL, [-0.079, 0, 0], [0.079, 0.0895, 0.0009], C.page); lines(mb, LOCAL, -0.082, 0.0012); lines(mb, LOCAL, -0.082, -0.0012); return mb.finish(); }

// ---------- the knob she turns ----------
// a brass knob on a soft cable from the telescope's mount to where a hand can reach it, from where she stands to look
export const KNOB = [0.20, 1.06, 0.335];
export function knobMesh() {
  // the mount end, in her own metres (the telescope leans away from her a little, as the ground curves), and the rest hanging from it to her hand
  const lean = Math.atan(1.08 / RADIUS), high = (RADIUS + 1.365) * Math.cos(lean) + 0.31 * Math.sin(lean) - RADIUS, far = (RADIUS + 1.365) * Math.sin(lean) - 0.31 * Math.cos(lean);
  const mb = new MeshBuilder(), way = [[0.03, 0, 0, 1], [0.11, -0.014, -0.013, 1], [0.20, -0.124, -0.093, 0.8], [0.25, -0.244, -0.228, 0.5], [0.262, -0.304, -0.388, 0.25], [0.235, -0.314, -0.538, 0.05], [0.20, -0.269, -0.623, 0]].map(([x, y, z, k]) => [x, 1.314 + y + (high - 1.314) * k, 0.968 + z + (far - 0.968) * k]), at = i => way[Math.max(0, Math.min(way.length - 1, i))], pts = [];
  for (let i = 0; i < way.length - 1; i++) for (let j = 0; j < 5; j++) { const t = j / 5, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; pts.push([0, 1, 2].map(n => 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t ** 3))); }
  pts.push(way[way.length - 1]); tube(mb, LOCAL, pts, 0.0085, C.brass2, 7); ball(mb, LOCAL, ...way[0], 0.022, C.brass, 10); ball(mb, LOCAL, ...KNOB, 0.030, C.brass, 14);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; ellipsoid(mb, LOCAL, v.add(KNOB, [Math.cos(a) * 0.029, 0, Math.sin(a) * 0.029]), [0.0055, 0.017, 0.0055], C.brass2, 6); }
  return mb.finish();
}
