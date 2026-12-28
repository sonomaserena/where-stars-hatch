// The planet's grass, moss and daisies (D-112): what each looks like, and where it grows. The look is the one Serena approved
// in the look-dev room (D-111, experiments/lookdev-room/nature.js), which follows G01-patch-study-r01.png and
// COL-006-overview-r01.png in concept-art/environment.
// Everything is one small shape drawn many times. The planet is split into patches, so the drawing layer can leave out
// whatever is over the horizon or behind you (render/meadow.js). Engine-free.
import { v, rng, tangent, rotate } from './math.js';
import { onStep } from './nest.js';
import { onSteps } from './cottageLot.js';
import { RADIUS, PLACES, DOCK, HILL, OBSTACLES, TREES, SPRUCE, NEST, COTTAGE, MOON_GARDEN, rise, pathDistance, nearPathDistance, dist, frameAt } from './world.js';

const TAU = 2 * Math.PI, clamp = x => Math.min(1, Math.max(0, x)), lerp = (a, b, t) => a + (b - a) * t, blend = (a, b, t) => a.map((x, i) => lerp(x, b[i], t));
const ease = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const hash = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
function noise(p, k) {
  const [x, y, z] = p.map(c => c * k + 40), i = Math.floor(x), j = Math.floor(y), l = Math.floor(z), u = ease(0, 1, x - i), w = ease(0, 1, y - j), t = ease(0, 1, z - l);
  const row = (b, c) => lerp(hash(i, b, c), hash(i + 1, b, c), u); return lerp(lerp(row(j, l), row(j + 1, l), w), lerp(row(j, l + 1), row(j + 1, l + 1), w), t);
}

// ---------- the shapes ----------
const fresh = () => ({ pos: [], nor: [], col: [], idx: [] });
const done = o => ({ positions: new Float32Array(o.pos), normals: new Float32Array(o.nor), colors: new Float32Array(o.col), indices: new Uint32Array(o.idx) });
// A rounded strip that leans out and droops, dark at the root and bright at the tip. Its edges face a little apart, so it catches
// light like a rolled strip of felt, and all of it faces mostly up, so a tuft shades as one soft thing
function blade(o, [x, y0, z], turn, tall, reach, wide, steps, root, tip) {
  const s = Math.sin(turn), c = Math.cos(turn), first = o.pos.length / 3;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps, out = reach * t * t, y = tall * (t - 0.28 * (reach / tall) * t ** 3), w = wide * (i === steps ? 0.28 : 0.72 + 0.6 * t - 0.75 * t * t), k = blend(root, tip, t ** 0.8);
    for (const e of [-1, 1]) { o.pos.push(x + s * out + c * e * w, y0 + y, z + c * out - s * e * w); o.nor.push(...v.norm([c * e * 0.55 + s * 0.25, 0.8, -s * e * 0.55 + c * 0.25])); o.col.push(...k, 1); }
    if (i) { const a = first + i * 2; o.idx.push(a - 2, a - 1, a, a - 1, a + 1, a); }
  }
}
// every: 1 for the whole tuft, 2 for every other blade, a little wider, for one further off
function tuft(seed, n, tall, steps, every = 1) {
  const r = rng(seed), o = fresh();
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU + r() * 0.9, d = 0.035 * r(), h = tall * (0.55 + 0.45 * r()) * (i % 3 ? 1 : 0.7), reach = h * (0.25 + 0.75 * r()), wide = 0.0105 + 0.004 * r(), tip = blend([0.72, 0.88, 0.55], [1, 1, 0.80], r());
    if (i % every === 0) blade(o, [Math.sin(a) * d, 0, Math.cos(a) * d], a, h, reach, wide * (every > 1 ? 1.5 : 1), steps, [0.36, 0.42, 0.26], tip);
  }
  return done(o);
}
function daisy() {
  const o = fresh(), top = 0.13, stem = [0.16, 0.27, 0.07], white = [0.93, 0.90, 0.82], gold = [0.85, 0.42, 0.04];
  for (const a of [0, TAU / 3, 2 * TAU / 3]) blade(o, [Math.sin(a) * 0.002, 0, Math.cos(a) * 0.002], a, top, 0.0005, 0.0038, 2, stem, stem);
  for (const a of [0.6, 3.6]) blade(o, [0, 0, 0], a, 0.04, 0.05, 0.012, 3, stem, [0.24, 0.38, 0.11]);
  const pad = (cx, cz, dir, long, wide, high, y, c) => {
    const f = o.pos.length / 3, R = 8; o.pos.push(cx, y + high, cz); o.nor.push(0, 1, 0); o.col.push(...c, 1);
    for (let i = 0; i < R; i++) { const a = i / R * TAU, u = Math.cos(a) * long, w = Math.sin(a) * wide, px = Math.sin(dir) * u + Math.cos(dir) * w, pz = Math.cos(dir) * u - Math.sin(dir) * w, l = Math.hypot(px, 0.02, pz); o.pos.push(cx + px, y, cz + pz); o.nor.push(...v.norm([px / l * 0.6, 0.8, pz / l * 0.6])); o.col.push(...c.map(x => x * 0.86), 1); o.idx.push(f, f + 1 + i, f + 1 + (i + 1) % R); }
  };
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; pad(Math.sin(a) * 0.026, Math.cos(a) * 0.026, a, 0.019, 0.0135, 0.006, top + (i % 2) * 0.0015, white); }
  pad(0, 0, 0, 0.0125, 0.0125, 0.009, top + 0.005, gold); return done(o);
}
// a cushion of moss one unit across the middle: a heap of soft knobs with short sprigs standing all over it
function cushion(seed, sprigs, N = 22) {
  const r = rng(seed), knobs = [...Array(9)].map((_, i) => { const a = i * 2.4 + r(), d = i ? Math.sqrt(i / 9) * 0.72 : 0; return [Math.cos(a) * d, Math.sin(a) * d, 0.30 + 0.16 * r(), 0.65 + 0.35 * r()]; }), o = fresh(), deep = [0.36, 0.40, 0.25], bright = [0.86, 0.87, 0.68], HIGH = 0.44;
  const rise = (x, z) => { let h = 0; for (const [kx, kz, w, t] of knobs) h = Math.max(h, t * Math.sqrt(Math.max(0, 1 - ((x - kx) ** 2 + (z - kz) ** 2) / (w * w * 1.5)))); return h * (1 - 0.35 * Math.hypot(x, z)); };
  const top = (x, z) => { const h = rise(x, z); return h > 0 ? h * HIGH : -0.12; };
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
    const x = (i / N * 2 - 1) * 1.15, z = (j / N * 2 - 1) * 1.15, e = 0.03;
    o.pos.push(x, top(x, z), z); o.nor.push(...v.norm([top(x - e, z) - top(x + e, z), 2.4 * e, top(x, z - e) - top(x, z + e)])); o.col.push(...blend(deep, bright, ease(0.1, 0.9, rise(x, z))), 1);
    if (j < N && i < N) { const a = j * (N + 1) + i, b = a + N + 1; if ([[0, 0], [1, 0], [0, 1], [1, 1]].some(([p, q]) => rise(((i + p) / N * 2 - 1) * 1.15, ((j + q) / N * 2 - 1) * 1.15) > 0)) o.idx.push(a, b, a + 1, a + 1, b, b + 1); }
  }
  for (let n = 0, guard = 0; n < sprigs && guard < sprigs * 9; guard++) { const x = r() * 2 - 1, z = r() * 2 - 1, y = top(x, z); if (y < 0.05) continue; n++; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + r(); blade(o, [x, y - 0.02, z], a, 0.09 + 0.05 * r(), 0.07 + 0.05 * r(), 0.032, 2, [0.46, 0.50, 0.32], [1, 1, 0.8]); } }
  return done(o);
}

// ---------- where things grow ----------
export const PATCHES = Math.round(220 * (RADIUS / 7) ** 2);      // each one about as big as a rug
// Patch centres descend in equal steps of 2R / PATCHES along the y axis.
// Every near centre lies in a band of height 2 * (NEAR + patch radius), in any camera pose.
// Bound the busiest such band using the existing prefix sums.
export const NEAR = 3.6;
export function nearCapacity(from) {
  const span = Math.ceil((NEAR + SPREAD * RADIUS) * PATCHES / RADIUS) + 1;
  let most = 0;
  for (let i = 0; i < PATCHES; i++) most = Math.max(most, from[Math.min(i + span, PATCHES)] - from[i]);
  return most;
}
const patchOf = (() => { const g = Math.PI * (3 - Math.sqrt(5)), at = Array.from({ length: PATCHES }, (_, i) => { const y = 1 - (i + 0.5) / PATCHES * 2, r = Math.sqrt(1 - y * y); return [Math.cos(i * g) * r, y, Math.sin(i * g) * r]; });
  return { at, near(p) { let best = 0, d = -2; const mid = (1 - p[1]) / 2 * PATCHES, reach = 2 * Math.sqrt(PATCHES) + 2; for (let i = Math.max(0, Math.floor(mid - reach)); i < Math.min(PATCHES, mid + reach); i++) { const k = v.dot(p, at[i]); if (k > d) { d = k; best = i; } } return best; } }; })();
// somewhere a person, a chair or a thing already is. The ground under it stays bare
const rooms = [[HILL.frame, [...[HILL.eyepiece, HILL.herSpot, HILL.talkSpot, HILL.chair, HILL.otherChair].map(p => [...p, 0.42]), [0.7, 0.95, 0.35]]],
  [DOCK.frame, [[DOCK.bench.x - 0.5, 1.2, 0.8], [DOCK.bench.x + 0.5, 1.2, 0.8], [DOCK.jetty.x, 0.95, 0.75], [DOCK.lantern[0], DOCK.lantern[1], 0.25]]]].flatMap(([fr, list]) => list.map(([x, z, r]) => [v.norm(v.add(fr.o, v.add(v.mul(fr.r, x), v.mul(fr.f, z)))), r])).concat([[1.0, 0.5], [1.6, 0.42], [2.2, 0.36], [2.8, 0.32]].map(([m, r]) => [SPRUCE.out(m), r]));   // and the way little feet have worn to the hollow
const closer = (p, q, m) => { const d = 2 * Math.sin(m / 2 / RADIUS); return (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2 < d * d; };      // nearer than m metres, worked out the quick way
export function bare(p, room = 0) {
  return blocked(p, room, pathDistance(p));
}
function blocked(p, room, distance) {
  if (distance < 0.56 + room) return true;
  if (NEST.near(p)) { const [x, z] = NEST.local(p); if (Math.hypot(x, z) < 2.14 + room || onStep(x, z, 0.06 + room) > 0) return true; }      // up to its walls and its doorstep, and no further
  if (COTTAGE.near(p)) { const [x, z] = COTTAGE.local(p); if (Math.hypot(x, z) < 4.02 + room || onSteps(x, z, 0.28 + room)) return true; }
  return OBSTACLES.some(([q, r, tall, water]) => closer(p, q, (water ? r + 0.42 : r + 0.04) + room) && !(tall && NEST.near(q))) || rooms.some(([q, r]) => closer(p, q, r + room));
}
// call after buildDecor, which says where the trees and the furniture stand. Each kind: its shape close by, its shape further
// off, its colour, and `spots`, 16 numbers for each one (a matrix, column by column), in patch order. `from[i]` is where patch i starts
export function plantMeadow({ tufts = Math.round(15000 * (RADIUS / 7) ** 2) } = {}) {
  const r = rng(505), lists = {}, add = (kind, p, normal, turn, size, sink = 0.006) => {
    const f = tangent(rotate(tangent(Math.abs(p[1]) > 0.95 ? [0, 0, 1] : [0, 1, 0], normal), normal, turn), normal), x = v.cross(normal, f), at = v.mul(p, RADIUS + rise(p) - sink);
    (lists[kind] ??= []).push([patchOf.near(p), [...v.mul(x, size), 0, ...v.mul(normal, size), 0, ...v.mul(f, size), 0, ...at, 1]]);
  };
  const lean = (p, k) => v.norm(v.add(p, v.mul([r() - 0.5, r() - 0.5, r() - 0.5], k))), anywhere = () => { const z = r() * 2 - 1, a = r() * TAU, w = Math.sqrt(1 - z * z); return [w * Math.cos(a), z, w * Math.sin(a)]; };
  for (let made = 0, i = 0; i < tufts * 6 && made < tufts; i++) {
    const p = anywhere(), here = noise(p, 0.943 * RADIUS) * 0.65 + noise(p, 2.571 * RADIUS) * 0.35;                    // clumps a stride or two across, with bare ground between
    if (here < (r() < 0.12 ? 0.28 : 0.39 + 0.07 * r())) continue;
    const distance = nearPathDistance(p);
    if (blocked(p, 0, distance)) continue;
    const edge = distance - 0.56, kind = dist(p, MOON_GARDEN.n) < MOON_GARDEN.room + 0.1 ? 'short' : here > 0.56 && edge > 0.35 ? 'tall' : here > 0.47 && edge > 0.10 ? 'middle' : 'short';   // it gets shorter toward the path, so little ones stay in sight
    add(kind, p, lean(p, 0.2), r() * TAU, 0.8 + 0.5 * r()); made++;
    if (here > 0.5 && r() < 0.017) { const q = v.norm(v.add(p, v.mul(v.sub(anywhere(), p), 0.008))); if (!bare(q, 0.1)) add('daisy', q, lean(q, 0.35), r() * TAU, 0.85 + 0.4 * r()); }
  }
  // moss at the foot of the trees, among the pond's stones and against the cottage wall
  const cushionAt = (p, size) => add(['moss', 'moss2'][r() < 0.5 ? 0 : 1], p, p, r() * TAU, size, 0.004), beside = (n, far, a) => { const f = frameAt(n, a); return v.norm(v.add(f.o, v.mul(f.f, far))); };
  for (const t of TREES) { const a = r() * TAU, base = OBSTACLES.find(o => o[0] === t.n)?.[1] ?? 0.3; for (const [turn, size] of [[0, 0.15 + 0.06 * r()], [0.9 + r(), 0.09 + 0.05 * r()]]) { const p = beside(t.n, Math.max(0.2, base * 0.75) + size * 0.5, a + turn); if (pathDistance(p) > 0.66) cushionAt(p, size); } }
  for (let i = 0; i < 26; i++) { const p = beside(DOCK.pond.centre, 2.5 + r() * 0.12, i / 26 * TAU + r() * 0.15), size = 0.08 + 0.07 * r(); if (pathDistance(p) > 0.6 && !rooms.some(([q, k]) => dist(p, q) < k)) cushionAt(p, size); }
  for (let i = 0; i < 22; i++) { const a = i / 22 * TAU + r() * 0.2, m = 4.12 + r() * 0.10, p = COTTAGE.at(Math.sin(a) * m, Math.cos(a) * m), size = 0.10 + 0.08 * r(); if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) > 0.62) cushionAt(p, size); }
  const shapes = { tall: [tuft(3, 15, 0.175, 3), tuft(3, 15, 0.175, 2, 2)], middle: [tuft(8, 13, 0.13, 3), tuft(8, 13, 0.13, 2, 2)], short: [tuft(21, 10, 0.09, 2), tuft(21, 10, 0.09, 1, 2)], daisy: [daisy()], moss: [cushion(3, 90), cushion(3, 0, 12)], moss2: [cushion(17, 90), cushion(17, 0, 12)] };
  const colour = { daisy: '#fdfdfd', moss: '#949c45', moss2: '#949c45' };
  return Object.entries(shapes).map(([name, [near, far = near]]) => {
    const list = (lists[name] || []).sort((a, b) => a[0] - b[0]), from = new Uint32Array(PATCHES + 1), spots = new Float32Array(list.length * 16);
    list.forEach(([k, m], i) => { spots.set(m, i * 16); from[k + 1]++; }); for (let i = 0; i < PATCHES; i++) from[i + 1] += from[i];
    return { name, near, far, spots, from, color: colour[name] || '#93b152', leafy: name !== 'daisy' };
  });
}
// Which patches can be seen from here: 0 no, 1 far off, 2 close by, 3 so far that half its tufts will do. ahead(point, radius) says whether something is in the picture
const SPREAD = Math.acos(1 - 2 / PATCHES) * 1.45, TALL = Math.acos(RADIUS / (RADIUS + 0.2));
// how many of a patch's tufts to draw. They were scattered in no order, so the first half is spread over all of it
export const share = (k, i, seen) => (seen === 3 && k.leafy ? Math.ceil((k.from[i + 1] - k.from[i]) / 2) : k.from[i + 1] - k.from[i]);
export function inSight(eye, ahead, out = new Uint8Array(PATCHES), close = 4.6) {
  const up = v.norm(eye), rim = Math.acos(Math.min(1, RADIUS / Math.max(RADIUS + 0.01, v.len(eye)))) + TALL + SPREAD, cos = Math.cos(Math.min(Math.PI, rim));
  for (let i = 0; i < PATCHES; i++) { const p = patchOf.at[i], at = v.mul(p, RADIUS); out[i] = v.dot(p, up) < cos || !ahead(at, SPREAD * RADIUS + 0.2) ? 0 : (d => (d < close + SPREAD * RADIUS ? 2 : d > 11 ? 3 : 1))(v.len(v.sub(at, eye))); }
  return out;
}
