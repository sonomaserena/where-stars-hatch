// Being inside the cottage (ARC-001, D-134): where you can walk, up the stairs and along the loft, what you can do there, and the little one
// coming along behind. The rooms themselves are the approved ones (look/cottageHouse.js); this only knows where the furniture stands, which
// cottagePlan.js has from the drawings. x and z are the house's metres, z toward the front door; y counts from the finished floor. Engine-free.
import { PLAN } from './cottagePlan.js';
import { fireside, createStage, NOOKS, BEDTIME, SETTLING } from './stage.js';
import { WALK_SPEED, JOG_SPEED, WALK_RATE, JOG_ON, JOG_OFF, COTTAGE_FRAME } from './world.js';
// a room is small, so everybody's a little brisker in it than out on the grass, and across the floor to something they trot (D-135)
export const PACE_IN = { walk: 1.15, jog: 1.9, trot: 1.75, stairs: 1.15 };
import { v, basisQuat, clamp } from './math.js';
import { place } from './mesh.js';
import { hopArc } from './hops.js';
import { createCarry, inArms, reachOf, GENTLE } from './carrying.js';

const RAD = Math.PI / 180, F = COTTAGE_FRAME, BODY = 0.17, WALL = 3.5, L = PLAN.loft;
export const toWorld = (x, y, z) => place(F, x, PLAN.up + y, z);
const turned = (x, z) => v.add(v.mul(F.r, x), v.mul(F.f, z)), angle = (x, z) => ((Math.atan2(x, z) / RAD) % 360 + 360) % 360;

// ---------- where you can stand ----------
const solid = PLAN.stands.filter(s => s.at[1] < 1.5 && s.foot).map(s => ({ ...s, x: s.at[0], z: s.at[2], f: [s.z[0], s.z[2]] }));
const touches = (s, x, z, pad) => { const dx = x - s.x, dz = z - s.z; if (!Array.isArray(s.foot)) return Math.hypot(dx, dz) < s.foot + pad; const a = dx * s.f[1] - dz * s.f[0], b = dx * s.f[0] + dz * s.f[1], u = Math.abs(a) - s.foot[0], w = Math.abs(b) - s.foot[1]; return Math.hypot(Math.max(0, u), Math.max(0, w)) < pad && u < pad && w < pad; };
// the stairs, as one line from the floor at their foot to the boards of the loft
const FOOT = [2.34, 0, 1.78], up = [FOOT, ...PLAN.walk.slice(0, PLAN.walk.findIndex(w => w.at === 'arriving') + 1).map(w => [w.x, w.y, w.z])], long = [0]; for (let i = 1; i < up.length; i++) long.push(long[i - 1] + Math.hypot(up[i][0] - up[i - 1][0], up[i][2] - up[i - 1][2]));
export const STAIRS = { long: long.at(-1), foot: [FOOT[0], FOOT[2]], top: [up.at(-1)[0], up.at(-1)[2]], at(s) { s = clamp(s, 0, long.at(-1)); let i = 1; while (i < up.length - 1 && s > long[i]) i++; const t = (s - long[i - 1]) / (long[i] - long[i - 1]), a = up[i - 1], b = up[i], l = long[i] - long[i - 1]; return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, z: a[2] + (b[2] - a[2]) * t, dir: [(b[0] - a[0]) / l, (b[2] - a[2]) / l] }; } };
const under = up.filter(p => p[1] > 0.1 && p[1] < 1.75), W = PLAN.wash, inWash = (x, z) => { const a = angle(x, z); return Math.hypot(x, z) > W.r && a > W.from && a < W.to; };
export const WASH_DOOR = [Math.sin(W.door.at * RAD) * W.r, Math.cos(W.door.at * RAD) * W.r];
const LANE = [[1.80, 1.56], [2.34, 1.78]], byStairs = (x, z) => { const [[a, b], [c, d]] = LANE, t = clamp(((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2), 0, 1); return Math.hypot(x - a - (c - a) * t, z - b - (d - b) * t) < 0.25; };
export function groundOK(x, z, pad = BODY) {
  const r = Math.hypot(x, z), a = angle(x, z); if (r > WALL - pad) return false;
  if (byStairs(x, z) && !solid.some(s => touches(s, x, z, 0.02))) return true;      // the way in to the bottom step
  if (under.some(p => Math.hypot(p[0] - x, p[2] - z) < 0.40 + pad)) return false;
  if (z < -PLAN.hearth.r + 0.62 && Math.abs(x) < PLAN.hearth.slab[0] / 2 + pad * 0.5) return false;                  // the hearthstone
  if (Math.abs(r - W.r) < pad + 0.02 && a > W.from - 3 && a < W.to + 3 && Math.hypot(x - WASH_DOOR[0], z - WASH_DOOR[1]) > W.door.w / 2 - 0.08) return false;
  for (const side of [W.from, W.to]) if (r > W.r - pad && Math.abs(a - side) * RAD * r < pad) return false;
  return !solid.some(s => touches(s, x, z, Math.min(pad, 0.13)));
}
export const loftOK = (x, z) => z < -0.90 && z > -1.30 && x > -2.45 && x < 1.12;
const okOn = (floor, x, z) => floor === 'loft' ? loftOK(x, z) : groundOK(x, z);

// ---------- the way to somewhere, by the floorboards ----------
const CELL = 0.13, N = 27, SIDE = N * 2 + 1; let open = null;
const cell = (x, z) => [Math.round(x / CELL) + N, Math.round(z / CELL) + N], spot = i => [(i % SIDE - N) * CELL, (Math.floor(i / SIDE) - N) * CELL];
function boards() { if (open) return open; open = new Uint8Array(SIDE * SIDE); for (let i = 0; i < open.length; i++) open[i] = groundOK(...spot(i)) ? 1 : 0; return open; }
function nearestBoard(x, z, from = null) { const B = boards(); let best = -1, d = Infinity; for (let i = 0; i < B.length; i++) if (B[i] && (!from || from[i] >= 0)) { const [a, b] = spot(i), e = Math.hypot(a - x, b - z); if (e < d) { d = e; best = i; } } return best; }
/** Round the furniture from one spot on the ground floor to another, or as near it as anybody can get. */
export function route(ax, az, bx, bz) {
  const B = boards(), start = nearestBoard(ax, az), from = new Int32Array(B.length).fill(-1), cost = new Float32Array(B.length).fill(Infinity), queue = [start]; from[start] = start; cost[start] = 0;
  for (let q = 0; q < queue.length; q++) { const i = queue[q], cx = i % SIDE, cz = Math.floor(i / SIDE); for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) { const x = cx + dx, z = cz + dz, j = z * SIDE + x; if (!dx && !dz || x < 0 || z < 0 || x >= SIDE || z >= SIDE || !B[j] || dx && dz && (!B[cz * SIDE + x] || !B[z * SIDE + cx])) continue; const c = cost[i] + Math.hypot(dx, dz); if (c < cost[j] - 1e-4) { cost[j] = c; from[j] = i; queue.push(j); } } }
  let i = nearestBoard(bx, bz, from); const way = [okOn('ground', bx, bz) && Math.hypot(bx - spot(i)[0], bz - spot(i)[1]) < CELL ? [bx, bz] : spot(i)]; while (i !== start) { i = from[i]; way.unshift(spot(i)); }
  // straighten it: only the corners matter
  const clear = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.05); for (let k = 0; k <= n; k++) if (!groundOK(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n)) return false; return true; }, out = [way[0]]; for (let k = 0; k < way.length - 1;) { let j = way.length - 1; while (j > k + 1 && !clear(way[k], way[j])) j--; out.push(way[j]); k = j; } return out;
}

// ---------- what there is to do ----------
const chairs = solid.filter(s => s.what === 'armchair').map(s => ({ x: s.x, z: s.z, f: s.f, front: [s.x + s.f[0] * 0.66, s.z + s.f[1] * 0.66] }));
export const DOOR = [0, 3.12], BEDSIDE = [-0.78, -1.14], SEAT = { back: 0.12, high: 0.02 };
// where you stand to use something, and the bookmark that shows it
export const SPOTS = [
  { id: 'nook:kitchen', at: [-1.02, -1.05], near: 0.8, label: 'Look round the kitchen' }, { id: 'nook:desk', at: [-2.30, -0.02], near: 0.75, label: 'Look at the desk' },
  { id: 'nook:companion', at: [0.82, 1.66], near: 0.55, label: 'Look at the nook' }, { id: 'nook:washroom', at: [1.18, -1.28], near: 0.5, label: 'Look in the washroom' },
];
// making tea (3.3): the cup nearest where you stand, the kettle's spout, and how long the whole pour takes when it's done for you. Nothing is saved or counted
const KITCHEN = SPOTS[0].at, BACK = { id: 'nook:', label: 'Step back' };
export const TEA = { cup: [-1.42, 0.80, -1.12], spout: [-0.02, 1.01, -2.90], long: 1.5 };
// what a double tap on something shows: the middle of it and how big it is
const PROPS = [['hearth', [0, 0.9, -2.8], 0.75], ['kitchen', [-1.62, 0.7, -1.18], 0.5], ['kitchen', [-2.2, 0.9, -2.4], 0.7], ['desk', [-3.1, 0.9, 0.3], 0.7], ['companion', [1.39, 0.4, 2.46], 0.65], ['washroom', [2.1, 1.0, -2.2], 0.8], ['loft', [-1.2, 2.75, -1.95], 0.7], ['loft', [1.2, 2.75, -1.95], 0.7]];

// ---------- going to bed (D-135) ----------
// You sit down on the edge, swing round and lie back, the quilt comes up, and your eyes close. The little one curls up on the knit between the two
// beds. Seconds from sitting down; up again it's quicker
const B = PLAN.spec.bed, ALONG = [B.z[0], B.z[2]], ACROSS = [-ALONG[1], ALONG[0]], bedAt = (across, along) => [B.at[0] + ACROSS[0] * across + ALONG[0] * along, B.at[2] + ACROSS[1] * across + ALONG[1] * along];
export const BED = { sat: 1.15, lain: 3.0, quilt: [2.1, 2.95], lids: [3.5, 4.7], asleep: 5.2, up: 1.9, tilt: 9 };
const part = (t, a, b) => { const x = clamp((t - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, OUT = B.at[2] < BEDSIDE[1] ? 1 : -1, EDGE = [BEDSIDE[0], B.at[2] + OUT * 0.42], KNIT = [-0.02, 0.43, B.at[2] + 0.02], HOP = [-0.05, -1.16];
const qmix = (a, b, t) => { const s = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -1 : 1, q = a.map((x, i) => x + (s * b[i] - x) * t), l = Math.hypot(...q); return q.map(x => x / l); };

// ---------- its own bed (2.16) ----------
// The little round one by the stairs. You lay it down from beside it, it wriggles into the middle, and it naps. A nap is all it is: growing up happens on
// the cushion outside, when you choose it (D-203)
const NEST_ = solid.find(s => s.what === 'growthBed'); export const COT = { at: [NEST_.x, NEST_.z], f: NEST_.f, high: 0.21, near: 1.15 };
const beside = (() => { let best = null, d = Infinity; for (let a = -70; a <= 70; a += 5) for (let r = 0.70; r < 1; r += 0.02) { const c = Math.cos(a * RAD), s = Math.sin(a * RAD), f = [COT.f[0] * c + COT.f[1] * s, COT.f[1] * c - COT.f[0] * s], p = [COT.at[0] + f[0] * r, COT.at[1] + f[1] * r], e = r + Math.abs(a) * 0.002; if (e < d && groundOK(...p)) { d = e; best = p; } } return best; })();
export const COTSIDE = beside;

export function createRooms({ fov = 50 } = {}) {
  const w = { x: 0, z: 0, y: 0, floor: 'ground', s: 0, face: [0, -1], speed: 0, gait: 'Walk', clip: 'Idle', rate: 1, loop: true, seat: null, seatT: 0, bed: null, off: [0, 0] }, cam = createStage(fov);
  const pet = { on: false, x: 0, z: 0, y: 0, face: [0, -1], speed: 0, hopT: 0, bounce: 0, knit: 0, nap: 0 }; let crumbs = [], auto = null, shape = 1, quiet = false, view = null, arms = null, tea = null; const news = [];      // arms: { c, meet, turn, cot }, what you're carrying (carrying.js). news: what there is to say about it
  const put = (x, z) => { w.x = x; w.z = z; }, foot = () => (w.y = 0, w.floor = 'ground', put(STAIRS.foot[0] + w.off[0], STAIRS.foot[1] + w.off[1])), top = () => (w.floor = 'loft', put(STAIRS.top[0] + w.off[0], STAIRS.top[1] + w.off[1]));
  const near = (p, d) => Math.hypot(w.x - p[0], w.z - p[1]) < d;
  function face(dir, dt, quick = 8) { const a = Math.atan2(w.face[0], w.face[1]); let d = Math.atan2(dir[0], dir[1]) - a; d = Math.atan2(Math.sin(d), Math.cos(d)); const n = a + clamp(d, -dt * quick, dt * quick); w.face = [Math.sin(n), Math.cos(n)]; return Math.abs(d); }
  function step(dir, far) {
    if (w.floor === 'stair') {
      const p = STAIRS.at(w.s), along = dir[0] * p.dir[0] + dir[1] * p.dir[1]; if (Math.abs(along) < 0.12) return null; const way = Math.sign(along); w.s += way * Math.max(0.65, Math.abs(along)) * far; const k = Math.max(0, 1 - far * 0.7 / (Math.hypot(...w.off) || 1)); w.off = [w.off[0] * k, w.off[1] * k];      // stepping on from a little to one side, you drift into the middle
      if (w.s <= 0) { foot(); return [-p.dir[0], -p.dir[1]]; } if (w.s >= STAIRS.long) { top(); return p.dir; } const q = STAIRS.at(w.s); put(q.x + w.off[0], q.z + w.off[1]); return [q.dir[0] * way, q.dir[1] * way];
    }
    const [end, s0, sign] = w.floor === 'ground' ? [STAIRS.foot, 0.02, 1] : [STAIRS.top, STAIRS.long - 0.02, -1], d = STAIRS.at(s0).dir;
    if (!arms && near(end, 0.46) && (dir[0] * d[0] + dir[1] * d[1]) * sign > 0.3) { w.floor = 'stair'; w.s = s0; const q = STAIRS.at(s0); w.off = [w.x - q.x, w.z - q.z]; return [d[0] * sign, d[1] * sign]; }
    const nx = w.x + dir[0] * far, nz = w.z + dir[1] * far; if (okOn(w.floor, nx, nz)) { put(nx, nz); return dir; }
    // slide along whatever it is: the nearest way round that's clear
    for (const a of [0.35, -0.35, 0.7, -0.7, 1.05, -1.05, 1.4, -1.4]) { const c = Math.cos(a), s = Math.sin(a), e = [dir[0] * c + dir[1] * s, dir[1] * c - dir[0] * s], x = w.x + e[0] * far * c, z = w.z + e[1] * far * c; if (okOn(w.floor, x, z)) { put(x, z); return dir; } } return null;
  }
  function go(x, z, floor, then = null) {
    if (w.bed) up(true); if (w.seat) stand(); const S = [STAIRS.foot, STAIRS.top], way = [], here = w.floor, from = here === 'ground' ? [w.x, w.z] : STAIRS.foot;
    if (floor === 'ground') { if (here !== 'ground') way.push({ climb: -1 }); way.push(...route(...from, x, z).map(p => ({ p }))); } else { if (here === 'ground') way.push(...route(w.x, w.z, ...S[0]).map(p => ({ p }))); if (here !== 'loft') way.push({ climb: 1 }); way.push({ p: [clamp(x, -2.4, 1.05), clamp(z, -1.25, -0.95)] }); }
    auto = { way, then, stall: 0 };
  }
  // ---- a cup of tea ---- tea: { step: 'walk' | 'pour' | 'ready', poured: 0 to 1, by: pouring by itself }. It only lasts while you're looking at the kitchen
  const canBrew = () => cam.nook === 'kitchen' && !arms && !w.seat && !w.bed && w.floor !== 'stair';
  function brew() { if (!canBrew() || tea && tea.step !== 'ready') return; const t = tea = { step: 'walk', poured: 0, by: false }, there = () => { if (tea === t) { t.step = 'pour'; w.speed = 0; } }; if (w.floor === 'ground' && near(KITCHEN, 0.2)) there(); else go(...KITCHEN, 'ground', there); }
  function noTea() { if (!tea) return; if (tea.step === 'walk') auto = null; tea = null; }
  function steep(dt) {
    if (!tea) return; if (cam.nook !== 'kitchen' || arms || w.seat || w.bed || tea.step === 'walk' && !auto) return noTea(); if (tea.step === 'walk') return;
    const d = [TEA.cup[0] - w.x, TEA.cup[2] - w.z], l = Math.hypot(...d); face([d[0] / l, d[1] / l], dt, 5);
    if (tea.step === 'pour' && tea.by) tea.poured = Math.min(1, tea.poured + dt / (quiet ? 0.05 : TEA.long)); if (tea.step === 'pour' && tea.poured >= 1) { tea.step = 'ready'; tea.by = false; }
  }
  const sit = i => { const c = chairs[i]; w.seat = { i, from: [w.x, w.z], to: [c.x + c.f[0] * SEAT.back, c.z + c.f[1] * SEAT.back], f: c.f }; w.seatT = 0; w.clip = 'Sit'; w.rate = 1; w.loop = false; cam.look('hearth', fireside(Math.sign(c.x) || 1)); };
  function stand() { if (!w.seat) return; const c = chairs[w.seat.i]; put(...c.front); w.y = 0; w.seat = null; w.clip = 'Idle'; w.loop = true; cam.leave(); }
  // ---- into bed and out again ----
  const lieDown = () => { w.bed = { t: quiet ? BED.asleep : 0, out: false, from: [w.x, w.z], told: false }; auto = null; w.speed = 0; cam.look('bed', quiet ? BEDTIME : SETTLING); };
  /** now: straight onto your feet, as when you walk off */
  function up(now = false) { if (!w.bed) return; if (now || quiet) { w.bed = null; put(...BEDSIDE); w.y = L.deck; w.face = [0, 1]; w.clip = 'Idle'; w.loop = true; if (pet.knit) { pet.knit = pet.nap = 0; pet.x = HOP[0]; pet.z = HOP[1]; pet.y = L.deck; crumbs = []; } cam.leave(); } else if (!w.bed.out) w.bed = { ...w.bed, out: true, t: 0, wasT: w.bed.t, was: clamp((w.bed.t - BED.sat) / (BED.lain - BED.sat), 0, 1) }, cam.look('bed', SETTLING); }
  // where the doll is on the way: stood by the bed, sat on its edge, turned round with their legs under the covers, then leaning back from the hips
  // onto the pillow. Getting up is the same backwards
  function bedPose() {
    const b = w.bed, far = b.out ? b.was * (1 - clamp(b.t / (BED.up * 0.62), 0, 1)) : clamp((b.t - BED.sat) / (BED.lain - BED.sat), 0, 1), turn = part(far, 0, 0.42), back = part(far, 0.38, 1), off = b.out ? part(b.t, BED.up * 0.62, BED.up) : 0, sat = b.out ? 1 - off : part(b.t, 0.05, 0.7);
    const from = b.out ? BEDSIDE : b.from, x = from[0] + (EDGE[0] - from[0]) * sat, z = from[1] + (EDGE[1] - from[1]) * sat, foot = turned(...ALONG), a = (90 - (90 - BED.tilt) * back) * RAD;
    const head = v.add(v.mul(foot, -Math.cos(a)), v.mul(F.u, Math.sin(a))), ahead = v.add(v.mul(foot, Math.sin(a)), v.mul(F.u, Math.cos(a))), hip = 0.545, quat = turn < 1 ? qmix(basisQuat(F.u, turned(...w.face)), basisQuat(F.u, foot), turn) : basisQuat(head, ahead);
    const [hx, hz] = bedAt(0.1 * (1 - back), 0.5 - 0.338 * back + hip * Math.cos(a)), y = 0.05 * sat + 0.03 * Math.sin(Math.PI * turn) * (1 - back) + (0.53 + (0.485 - 0.53) * back - hip * Math.sin(a) - 0.05) * turn;
    return { lie: back, pos: toWorld(x + (hx - x) * turn, L.deck + y, z + (hz - z) * turn), quat, clip: back > 0.12 || off > 0.35 || !b.out && b.t < 0.1 ? 'Idle' : 'Sit' };
  }
  function abed(dt) {
    const b = w.bed; b.t += dt; w.speed = 0; w.y = L.deck; face([0, 1], dt, 9); if (b.out) { if (b.t >= BED.up) { b.out = false; up(true); } return; }
    if (b.t > 0.7) put(...EDGE); if (b.t > 2.3 && !b.told) { b.told = true; cam.look('bed', BEDTIME); }
  }
  // ---- picking it up, putting it down, and its bed ----
  const clearAhead = (reach, first) => { for (const a of [0, 0.45, -0.45, 0.9, -0.9, 1.4, -1.4, 1.9, -1.9, 2.5, -2.5, Math.PI]) { const c = Math.cos(a), s = Math.sin(a), f = [first[0] * c + first[1] * s, first[1] * c - first[0] * s]; if (w.floor === 'loft' ? loftOK(w.x + f[0] * reach, w.z + f[1] * reach) : groundOK(w.x + f[0] * reach, w.z + f[1] * reach, 0.1)) return f; } return null; };
  const busy = () => !!arms && (arms.meet || arms.turn || arms.c.phase !== 'held');
  function lift(set, big = false) {
    noTea();
    if (arms || !pet.on || pet.bed || pet.nap || w.seat || w.bed || w.floor === 'stair') return false; const d = [pet.x - w.x, pet.z - w.z], l = Math.hypot(...d) || 1, f = clearAhead(reachOf(set), l > 0.05 ? [d[0] / l, d[1] / l] : w.face); if (!f) { news.push('noRoom'); return false; }
    auto = null; cam.leave(); arms = { c: createCarry(set, { still: quiet, big }), meet: f, reach: reachOf(set), set }; return true;
  }
  const down = () => { const f = clearAhead(0.49, w.face); if (!f) { news.push('noRoom'); return; } arms.turn = f; };
  const tuck = () => { const lay = () => { const d = [COT.at[0] - w.x, COT.at[1] - w.z], l = Math.hypot(...d); arms.turn = [d[0] / l, d[1] / l]; arms.cot = true; }; cam.leave(); if (near(COTSIDE, 0.08)) lay(); else go(...COTSIDE, 'ground', lay); };
  function wake(on = true) { if (!pet.bed) return; const b = pet.bed; if (b.out != null) return; const c = [0, 0.6, -0.6, 1, -1].map(a => [COT.f[0] * Math.cos(a) + COT.f[1] * Math.sin(a), COT.f[1] * Math.cos(a) - COT.f[0] * Math.sin(a)]).map(f => [COT.at[0] + f[0] * 0.74, COT.at[1] + f[1] * 0.74]).filter(p => groundOK(...p, 0.1)).sort((p, q) => Math.hypot(q[0] - w.x, q[1] - w.z) - Math.hypot(p[0] - w.x, p[1] - w.z))[0] || COTSIDE; b.out = 0; b.to = c; if (on) news.push('woken'); }
  function carried(dt) {
    const a = arms, c = a.c, P = { pos: toWorld(w.x, w.y, w.z), quat: basisQuat(F.u, turned(...w.face)) }; w.speed = busy() ? 0 : w.speed;
    if (a.meet) {
      const x = w.x + a.meet[0] * a.reach, z = w.z + a.meet[1] * a.reach, dx = x - pet.x, dz = z - pet.z, d = Math.hypot(dx, dz), off = face(a.meet, dt, 5); pet.y += (w.y - pet.y) * Math.min(1, dt * 12);
      if (d > 0.015) { const m = Math.min(d, Math.min(1.3, 0.35 + d * 2.4) * dt); pet.x += dx / d * m; pet.z += dz / d * m; pet.speed = m / dt; pet.hopT += dt * 5; pet.bounce = Math.abs(Math.sin(pet.hopT)) * 0.07 * (quiet ? 0.3 : 1) * Math.min(1, d * 4); if (d > 0.12) turnPet(dx, dz, dt * 9); else turnPet(w.x - pet.x, w.z - pet.z, dt * 9); return; }
      pet.x = x; pet.z = z; pet.speed = pet.bounce = 0; const was = pet.face; turnPet(w.x - pet.x, w.z - pet.z, dt * 7); if (off < 0.01 && Math.hypot(was[0] - pet.face[0], was[1] - pet.face[1]) < 0.01) { w.face = a.meet; a.meet = null; } return;
    }
    if (a.turn && face(a.turn, dt, 4) < 0.01) { w.face = a.turn; a.turn = null; if (a.cot) c.lower(COT.high); else c.down(); }
    const before = c.phase, drowsy = c.drowse, slept = c.asleep; c.step(dt, w.speed); if (before === 'pickup' && c.phase === 'held') news.push('up'); if (c.big && !a.said && c.t > 2.2) { a.said = true; news.push('tooBig'); } if (drowsy < 0.15 && c.drowse >= 0.15) news.push('drowsy'); if (!slept && c.asleep) news.push('asleep');
    const at = inArms(c.f, P.pos, P.quat), o = v.sub(at.pos, F.o), flat = [v.dot(o, F.r), v.dot(o, F.f)], q = at.quat, nose = [2 * (q[0] * q[2] + q[3] * q[1]), 2 * (q[1] * q[2] - q[3] * q[0]), 1 - 2 * (q[0] * q[0] + q[1] * q[1])];
    Object.assign(pet, { x: flat[0], z: flat[1], y: v.dot(o, F.u) - PLAN.up, speed: 0, bounce: 0, arms: at }); const f = [v.dot(nose, F.r), v.dot(nose, F.f)], l = Math.hypot(...f); if (l > 0.2) pet.face = [f[0] / l, f[1] / l]; crumbs = [];
    if (c.phase === 'letgo' && a.cot && !pet.bed) { pet.bed = { t: 0, from: [pet.x, pet.y, pet.z], out: null }; news.push(c.lulled ? 'tucked' : 'tuckedAwake'); pet.nap = 0; }
    if (pet.bed) { pet.arms = null; inBed(dt); } if (c.phase === 'gone') { if (!pet.bed) { pet.y = w.y; if (c.lulled) news.push('woken'); } pet.arms = null; arms = null; }
  }
  function inBed(dt) {
    const b = pet.bed; pet.speed = 0;
    if (b.out != null) { pet.nap = Math.max(0, pet.nap - dt * 2.5); if (pet.nap > 0) return; b.out = Math.min(1, b.out + dt / (quiet ? 0.05 : 0.6)); const k = part(b.out, 0, 1); pet.x = COT.at[0] + (b.to[0] - COT.at[0]) * k; pet.z = COT.at[1] + (b.to[1] - COT.at[1]) * k; pet.y = COT.high * (1 - k); pet.bounce = 0.24 * Math.sin(Math.PI * k); turnPet(b.to[0] - COT.at[0], b.to[1] - COT.at[1], dt * 10); if (b.out >= 1) { pet.bed = null; pet.bounce = 0; pet.y = 0; crumbs = []; } return; }
    b.t += dt; const k = part(b.t, 0.35, 1.25); pet.x = b.from[0] + (COT.at[0] - b.from[0]) * k; pet.z = b.from[2] + (COT.at[1] - b.from[2]) * k; pet.y = b.from[1] + (COT.high - b.from[1]) * part(b.t, 0, 0.35); pet.bounce = quiet ? 0 : 0.022 * Math.abs(Math.sin(k * Math.PI * 3)); turnPet(...COT.f, dt * 2.6); pet.nap = part(b.t, 1.1, 2.6);
  }
  function follow(dt) {
    if (!pet.on) return; if (arms) return carried(dt); if (pet.bed) return inBed(dt);
    if (w.bed && !crumbs.length || pet.knit) {      // onto the knit, once it's caught you up, and curled up there
      const want = w.bed && !w.bed.out ? 1 : 0; if (!pet.knit && Math.hypot(pet.x - HOP[0], pet.z - HOP[1]) > 0.06) { const dx = HOP[0] - pet.x, dz = HOP[1] - pet.z, d = Math.hypot(dx, dz), m = Math.min(d, 1.3 * dt); pet.x += dx / d * m; pet.z += dz / d * m; turnPet(dx, dz, dt * 10); pet.speed = 1.3; pet.hopT += dt * 5; pet.bounce = Math.abs(Math.sin(pet.hopT)) * 0.07 * (quiet ? 0.3 : 1); return; }
      const arc = pet.grown ? hopArc(0, KNIT[1]) : null; pet.knit = clamp(pet.knit + (want ? dt : -dt) / (quiet ? 0.05 : arc ? arc.long : 0.6), 0, 1); const k = arc ? pet.knit : part(pet.knit, 0, 1); pet.x = HOP[0] + (KNIT[0] - HOP[0]) * k; pet.z = HOP[1] + (KNIT[2] - HOP[1]) * k; pet.y = L.deck + KNIT[1] * k; pet.bounce = arc ? arc.at(pet.knit) - KNIT[1] * k : 0.22 * Math.sin(Math.PI * k); pet.speed = 0; turnPet(pet.knit === 1 ? -0.8 : 0, pet.knit === 1 ? 0.6 : want ? -1 : 1, dt * 5);
      pet.nap = clamp(pet.nap + (want && pet.knit === 1 ? dt : -dt * 3) / 1.4, 0, 1); return;
    }
    if (w.bed) { const t = crumbs[0], d = Math.hypot(t.x - pet.x, t.z - pet.z), m = Math.min(d, 1.8 * dt); if (d < 0.07) crumbs.shift(); else { pet.x += (t.x - pet.x) / d * m; pet.z += (t.z - pet.z) / d * m; pet.y += (t.y - pet.y) * Math.min(1, dt * 12); turnPet(t.x - pet.x, t.z - pet.z, dt * 10); } pet.speed = 1.8; pet.hopT += dt * 5.5; pet.bounce = Math.abs(Math.sin(pet.hopT)) * 0.07 * (quiet ? 0.3 : 1); return; }
    const last = crumbs.at(-1); if (!w.seat && (!last || Math.hypot(last.x - w.x, last.z - w.z) > 0.1 || Math.abs(last.y - w.y) > 0.1)) crumbs.push({ x: w.x, z: w.z, y: w.y });
    const behind = 7; let speed = 0;
    if (crumbs.length > behind) { const t = crumbs[0], d = Math.hypot(t.x - pet.x, t.z - pet.z), far = (crumbs.length - behind) * 0.1; speed = clamp(0.9 + far * 2, 0.9, 4); if (d < 0.07) { crumbs.shift(); } else { const m = Math.min(d, speed * dt); pet.x += (t.x - pet.x) / d * m; pet.z += (t.z - pet.z) / d * m; pet.y += (t.y - pet.y) * Math.min(1, dt * 12); turnPet((t.x - pet.x), (t.z - pet.z), dt * 8); } }
    else turnPet(w.x - pet.x, w.z - pet.z, dt * 2.5);
    pet.speed = speed; if (speed) pet.hopT += dt * (3.2 + speed * 1.3); pet.bounce = speed ? Math.abs(Math.sin(pet.hopT)) * 0.07 * (quiet ? 0.3 : 1) : pet.bounce * Math.max(0, 1 - dt * 10);
  }
  function turnPet(x, z, most) { if (Math.hypot(x, z) < 0.02) return; const a = Math.atan2(pet.face[0], pet.face[1]); let d = Math.atan2(x, z) - a; d = Math.atan2(Math.sin(d), Math.cos(d)); const n = a + clamp(d, -most, most); pet.face = [Math.sin(n), Math.cos(n)]; }
  let gazed = null;
  const R = {
    walker: w, pet, cam, get auto() { return auto; },
    /** In through the front door. with_: whether the little one comes too */
    enter({ with_ = false, still = false, grown = false, carried: c = null, home = false } = {}) { arms = c ? { c } : null; news.length = 0; pet.arms = pet.bed = null; c?.calm(still); Object.assign(w, { x: 0, z: 2.75, y: 0, floor: 'ground', s: 0, face: [0, -1], speed: 0, gait: 'Walk', clip: 'Idle', rate: 1, loop: true, seat: null, bed: null, off: [0, 0] }); Object.assign(pet, { grown, on: with_, x: 0.35, z: 3.1, y: 0, face: [0, -1], speed: 0, bounce: 0, knit: 0, nap: 0 }); crumbs = []; auto = tea = null; quiet = still; if (c && home) tuck(); cam.enter(w.x, w.y, w.z); },
    /** The tea you're making, or null. */ get tea() { return tea; }, /** Puts it out of mind, wherever it had got to */ noTea,
    /** A little more in the cup, from a finger on it. amount: 1 is the whole of it */
    pour(amount) { if (tea?.step === 'pour' && !tea.by && amount > 0) tea.poured = Math.min(1, tea.poured + amount); },
    calm(on) { quiet = on; arms?.c.calm(on); },
    /** What's in your arms (carrying.js), once it's settled there. Null for empty hands */ get carrying() { return busy() ? null : arms?.c || null; }, get arms() { return arms; },
    /** set: how this one's carried. It comes over, and up it goes */ lift, get canLift() { return !arms && pet.on && !pet.bed && !pet.nap && !w.seat && !w.bed && w.floor !== 'stair'; },
    /** What's happened with it since you last asked */ told: () => news.splice(0),
    /** As game.gaze: standing still, you turn to look at the camera (on), or back the way you were facing */
    gaze(on, dt) {
      if (w.seat || w.bed || w.floor === 'stair' || busy()) { gazed = null; return false; } if (auto || w.speed > 0.01) { gazed = null; return true; }
      if (on && view) { gazed ||= w.face; const d = [view.pos[0] - w.x, view.pos[2] - w.z], l = Math.hypot(...d); if (l > 0.05) face([d[0] / l, d[1] / l], dt, 5); }
      else if (gazed) { face(gazed, dt, 5); if (gazed[0] * w.face[0] + gazed[1] * w.face[1] > 0.9999) gazed = null; } return true;
    },
    update(dt, input, aspect = shape) {
      // a slow frame is still the time it took: taken in small steps, so you cover the same ground however the picture's keeping up
      for (dt = Math.min(dt, 0.25); dt > 0.05; dt -= 0.04) R.moment(0.04, input, aspect); return R.moment(dt, input, aspect);
    },
    moment(dt, input, aspect) {
      shape = aspect; const ix = input.x || 0, iy = input.y || 0; let mag = Math.min(1, Math.hypot(ix, iy)), dir = null, most = Infinity;
      if (arms && mag > 0.15 && (arms.meet || arms.turn)) { if (arms.meet) { arms = null; crumbs = []; } else { arms.turn = null; arms.cot = false; } }      // you've walked off instead
      if (busy()) { auto = null; mag = 0; w.speed = 0; w.clip = 'Idle'; w.rate = 1; }
      else if (w.bed) { if (mag > 0.6 && !w.bed.out) up(); }
      else if (mag > 0.15 && w.seat) cam.turn(ix * 1.2 * dt, -iy * 0.5 * dt);      // sat by the fire the stick turns the view, as on every seat (D-106)
      else if (mag > 0.15) { auto = null; cam.leave(); const h = cam.yaw, x = Math.cos(h) * ix - Math.sin(h) * iy, z = -Math.sin(h) * ix - Math.cos(h) * iy, l = Math.hypot(x, z); dir = [x / l, z / l]; }
      else if (auto && !w.seat) {
        if (w.floor === 'stair' && auto.way[0]?.p && auto.way[1]?.climb) auto.way.shift(); const n = auto.way[0]; mag = 1;
        if (!n) { const t = auto.then; auto = null; t?.(); }
        else if (n.climb) { if (n.climb > 0 ? w.floor === 'loft' : w.floor === 'ground') auto.way.shift(); else { if (w.floor !== 'stair') { w.s = n.climb > 0 ? 0.02 : STAIRS.long - 0.02; w.floor = 'stair'; } const d = STAIRS.at(w.s).dir; dir = [d[0] * n.climb, d[1] * n.climb]; } }
        else { const dx = n.p[0] - w.x, dz = n.p[1] - w.z, d = Math.hypot(dx, dz); if (d < 0.05) auto.way.shift(); else { dir = [dx / d, dz / d]; most = d; } if ((auto.stall += dt) > (arms ? 40 : 25)) auto = null; }
      }
      if (w.bed) abed(dt);
      else if (w.seat) { w.seatT = Math.min(1, w.seatT + dt / 0.5); const t = w.seatT * w.seatT * (3 - 2 * w.seatT), { from, to, f } = w.seat; put(from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t); w.y = SEAT.high * t; face(f, dt, 9); w.speed = 0; }
      else if (dir) {
        const flat = w.floor === 'ground', trot = !arms && auto && flat && auto.way.length && (auto.way.length > 1 || most > 0.45); if (auto || arms) w.gait = trot ? 'Jog' : 'Walk'; else if (w.gait === 'Walk' && mag >= JOG_ON && flat && !arms) w.gait = 'Jog'; else if (mag < JOG_OFF || !flat) w.gait = 'Walk';
        w.speed += ((arms ? GENTLE : w.gait === 'Jog' ? (auto ? PACE_IN.trot : PACE_IN.jog) : w.floor === 'stair' ? PACE_IN.stairs : PACE_IN.walk) * mag - w.speed) * Math.min(1, dt * 14); const went = step(dir, Math.min(most, w.speed * dt)); face(went || dir, dt, arms ? 4.5 : 11); w.clip = w.gait; w.rate = w.gait === 'Jog' ? Math.max(0.5, w.speed / JOG_SPEED) : WALK_RATE * Math.max(0.5, w.speed / WALK_SPEED);
      } else { w.speed = 0; w.gait = 'Walk'; w.clip = 'Idle'; w.rate = 1; }
      if (!w.seat && !w.bed) { const y = w.floor === 'loft' ? L.deck : w.floor === 'stair' ? STAIRS.at(w.s).y : 0; w.y += (y - w.y) * Math.min(1, dt * 14); }
      if (inWash(w.x, w.z) && w.floor === 'ground') cam.look('washroom'); else if (cam.nook === 'washroom' && dir) cam.leave();
      steep(dt); follow(dt); view = cam.step(dt, w, shape, quiet); return R.frame();
    },
    reframe(dt, aspect) {
      view = cam.step(dt, w, aspect, quiet);
      return { pos: toWorld(...view.pos), target: toWorld(...view.target), up: F.u, fov: view.fov };
    },
    frame() {
      view ||= cam.step(1 / 60, w, shape, quiet); const F_ = w.face, G = pet.face;
      const b = w.bed, P = b && bedPose(), t = b?.t || 0, ended = b?.out ? 1 - part(t, 0, 0.5) : 1;
      return { player: { pos: P ? P.pos : toWorld(w.x, w.y, w.z), quat: P ? P.quat : basisQuat(F.u, turned(...F_)), clip: P ? P.clip : w.clip, rate: P ? 1.25 : w.rate, loop: P ? P.clip !== 'Sit' : w.loop, floor: w.floor, lying: P ? P.lie : 0, carry: arms && !arms.meet ? arms.c : null, lids: b ? ended * (b.out ? (b.shut ??= part(b.wasT ?? BED.asleep, ...BED.lids)) : part(t, ...BED.lids)) : 0 },
        bed: b ? { quilt: b.out ? ended * b.was : part(t, ...BED.quilt), settled: !b.out && t >= BED.asleep, breath: quiet ? 0 : Math.sin(t * 1.5) } : null,
        pet: pet.on ? { pos: pet.arms ? pet.arms.pos : toWorld(pet.x, pet.y + pet.bounce, pet.z), quat: pet.arms ? pet.arms.quat : basisQuat(F.u, turned(...G)), carried: pet.arms ? arms.c : null, bed: !!pet.bed, moving: pet.speed > 0.05, speed: pet.speed, bounce: pet.bounce, nap: pet.nap } : null,
        camera: { pos: toWorld(...view.pos), target: toWorld(...view.target), up: F.u, fov: view.fov }, roof: view.roof, washroom: cam.nook === 'washroom' || Math.hypot(w.x - WASH_DOOR[0], w.z - WASH_DOOR[1]) < 0.95 && w.floor === 'ground', ajar: w.floor === 'ground' && near(DOOR, 0.9), action: R.action(), also: R.also(), tea: tea && { step: tea.step, poured: tea.poured, by: tea.by, cup: toWorld(...TEA.cup) } };
    },
    action() {
      if (arms) { if (busy() || auto) return null; if (near(DOOR, 0.75)) return { id: 'room:out', label: 'Go outside' }; return arms.c.asleep || Math.hypot(w.x - COT.at[0], w.z - COT.at[1]) < COT.near ? { id: 'room:tuck', label: 'Tuck it in' } : { id: 'room:down', label: 'Put down' }; }
      if (pet.bed && pet.bed.out == null && pet.nap === 1 && !w.seat && !w.bed && !auto && !cam.nook && w.floor === 'ground' && Math.hypot(w.x - COT.at[0], w.z - COT.at[1]) < COT.near) return { id: 'room:wake', label: 'Wake it gently' };
      if (w.bed) return w.bed.out || w.bed.t < BED.asleep ? null : { id: 'room:up', label: 'Get up' }; if (w.seat) return { id: 'room:stand', label: 'Stand up' }; if (tea?.step === 'walk') return BACK; if (auto) return null; if (tea?.step === 'pour') return tea.by ? BACK : { id: 'room:pour', label: 'Pour it for me' }; if (canBrew()) return { id: 'room:tea', label: tea ? 'Make tea again' : 'Make tea' }; if (cam.nook && cam.nook !== 'washroom') return BACK;
      if (w.floor === 'loft') return near(STAIRS.top, 0.5) ? { id: 'room:stairs', label: 'Go downstairs' } : { id: 'room:bed', label: 'Go to bed' }; if (w.floor === 'stair') return null;
      if (near(DOOR, 0.75)) return { id: 'room:out', label: 'Go outside' }; if (near(STAIRS.foot, 0.8)) return { id: 'room:stairs', label: 'Go up to the loft' };
      const c = chairs.findIndex(c => near(c.front, 0.55)); if (c >= 0) return { id: 'room:sit' + c, label: 'Sit by the fire' };
      const s = SPOTS.filter(s => near(s.at, s.near)).sort((a, b) => Math.hypot(w.x - a.at[0], w.z - a.at[1]) - Math.hypot(w.x - b.at[0], w.z - b.at[1]))[0]; return s ? { id: s.id, label: s.label } : null;
    },
    /** The way back, whenever the first button is taken up by the tea */
    also() { const a = R.action(); return a && ['room:tea', 'room:pour'].includes(a.id) ? BACK : null; },
    /** Does it. 'out' comes back for the page to see to */
    act(id) {
      if (id === 'room:tea') { brew(); return null; } if (id === 'room:pour') { if (tea?.step === 'pour') tea.by = true; return null; } noTea();
      if (id === 'room:tuck') { if (arms && !busy()) tuck(); return null; } if (id === 'room:down') { if (arms && !busy()) down(); return null; } if (id === 'room:wake') { wake(); return null; } if (id === 'room:pet') return 'pet';
      if (arms && id !== 'room:out' && !id.startsWith('nook:')) { if (!busy()) news.push('full'); return null; }
      if (w.seat && id !== 'room:stand' && !id.startsWith('nook:')) return null;      // only "Stand up" gets you up
      if (id === 'room:out') { if (near(DOOR, 0.8)) return 'out'; go(...DOOR, 'ground', () => { R.leaving = true; }); } else if (id === 'room:bed') { if (w.floor === 'loft' && near(BEDSIDE, 0.12)) lieDown(); else go(...BEDSIDE, 'loft', lieDown); } else if (id === 'room:up') up(); else if (id === 'room:stand') stand(); else if (id === 'room:stairs') w.floor === 'loft' ? go(1.55, 1.15, 'ground') : go(-0.2, -1.12, 'loft');
      else if (id.startsWith('room:sit')) { const i = +id.slice(8); if (near(chairs[i].front, 0.35)) sit(i); else go(...chairs[i].front, 'ground', () => sit(i)); } else if (id === 'nook:') cam.leave(); else if (id.startsWith('nook:')) cam.look(id.slice(5)); return null;
    },
    /** What a tap can land on, nearest first. A tap on the floor is a walk there */
    targets: () => w.bed ? [] : [...(pet.on && !arms && !pet.nap && !pet.bed ? [{ id: 'room:pet', centre: toWorld(pet.x, pet.y + 0.2, pet.z), radius: 0.26 }] : []), ...(w.floor === 'loft' ? [{ id: 'room:bed', centre: toWorld(B.at[0], L.deck + 0.45, B.at[2]), radius: 0.6 }] : []), { id: 'room:out', centre: toWorld(0, 1.0, 3.6), radius: 0.35 }, ...chairs.map((c, i) => ({ id: 'room:sit' + i, centre: toWorld(c.x, 0.5, c.z), radius: 0.36 })), { id: 'room:stairs', centre: toWorld(2.95, 1.0, 0.35), radius: 0.55 }],
    /** ray: { o, d } in the world. Walks to the board under a tap, on whichever floor it lands on */
    tapFloor(ray) {
      if (w.bed || w.seat || busy()) return false; noTea();
      const o = v.sub(ray.o, F.o), h = v.dot(o, F.u) - PLAN.up, dn = v.dot(ray.d, F.u); if (dn > -1e-3) return false; const hit = y => { const t = (y - h) / dn, p = v.add(o, v.mul(ray.d, t)); return [v.dot(p, F.r), v.dot(p, F.f)]; };
      const a = hit(L.deck); if (h > L.deck && !arms && a[1] < L.edge && Math.hypot(...a) < 3.3) { go(...a, 'loft'); cam.leave(); return true; } const b = hit(0); if (Math.hypot(...b) > 3.7) return false; go(...b, 'ground'); cam.leave(); return true;
    },
    /** ray: the double tap's. Glides to the bookmark of what's under it, or back out */
    tapTwice(ray) { if (w.bed) return; noTea(); if (cam.nook) { cam.leave(); return; } let best = null, bt = Infinity; for (const [id, p, r] of PROPS) { const oc = v.sub(toWorld(...p), ray.o), t = v.dot(oc, ray.d); if (t > 0 && t < bt && Math.sqrt(Math.max(0, v.dot(oc, oc) - t * t)) < r) { bt = t; best = id; } } if (best) { auto = null; cam.look(best); } },
    stop() { noTea(); auto = null; }, leaving: false, NOOKS,
  };
  return R;
}
