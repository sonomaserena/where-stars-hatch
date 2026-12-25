// Growing up (design 5, "Budling"): once every Bond Book page is found the hatchling grows sleepy, leads
// the player home to its cushion by the cottage door and is tucked in, and it wakes a budling, the next
// morning or on the next visit. Its stage, the dates and the doorframe's pencil marks are kept with the
// garden. Growth is never lost and never goes back. Engine-free.
import { v, tangent, rotate, hex } from './math.js';
import { RADIUS, DOCK, COTTAGE, COTTAGE_FRAME, dist, groundRise, NEST, OBSTACLES } from './world.js';
import { FLOOR } from './cottageLot.js';
import { place, MeshBuilder, box } from './mesh.js';

export const STAGES = ['hatchling', 'budling', 'bloom'];
// height relative to the hatchling (design 5, initial modelling targets: 100%, 125%, 150%)
export const STAGE_SCALE = { hatchling: 1, budling: 1.25, bloom: 1.5 };
export const stageOf = H => (H && STAGES.includes(H.stage) ? H.stage : 'hatchling');
export const allPagesFound = g => !!g.hatched?.quirks?.length && g.hatched.quirks.every(q => g.bond?.pages?.[q.kind]);

// ---------- the doorstep ----------
// a point standing on the ground at x, z in the cottage's frame (x right, z out from the door, metres)
const ground = COTTAGE.at;
const fr = COTTAGE_FRAME;
// its cushion: on the grass beside the cottage steps, left of the door as you face it, under the little round window
export const CUSHION = { n: ground(-2.42, 4.38), out: null, rise: 0, top: 0, radius: 0.3 };
CUSHION.rise = groundRise(CUSHION.n); CUSHION.top = CUSHION.rise + 0.1;
CUSHION.out = tangent(v.sub(CUSHION.n, ground(-2.42 * 0.8, 4.38 * 0.8)), CUSHION.n);   // facing out, away from the wall
export const APPROACH = ground(-2.5, 5.25);    // where it steps up onto the cushion from
export const TUCK_SPOT = ground(-1.95, 5.55);  // where you stand to tuck it in
// the doorframe: the left jamb, as you face the door, and the top step it stands on to be measured
export const JAMB = { x: -0.775, z: 3.90, step: FLOOR, stand: [-0.47, 4.12] };   // it stands just inside the jamb, so the marks show beside its ears
export const HATCHLING_HEIGHT = 0.62;          // metres (creatures.js FAMILIES[*].height)
export function markHeight(stage) { return JAMB.step + HATCHLING_HEIGHT * STAGE_SCALE[stage]; }
// where it stands on the step, and its world position and up there (the cottage is built in its own frame)
export function measureSpot() {
  const [x, z] = JAMB.stand, p = place(fr, x, JAMB.step, z);
  return { n: v.norm(p), lift: v.len(p) - RADIUS, pos: p, up: fr.u, face: fr.f };
}

// The pencil marks, for drawing: one dated line per stage reached, and faint dotted lines above for the
// stages still to come. A date that isn't known is left off rather than guessed (design 5, "The doorframe").
export function doorMarks(H) {
  if (!H) return [];
  const reached = STAGES.indexOf(stageOf(H));
  return STAGES.map((stage, i) => ({ stage, y: markHeight(stage), reached: i <= reached,
    date: i > reached ? null : H.marks?.[stage] ?? (stage === 'hatchling' ? H.at ?? null : null) }));
}
// The marks drawn on the doorframe's left jamb, in the world: a firm pencil line for each height reached,
// and faint dotted lines above for the heights still to come.
export function doorMarksMesh(marks) {
  const mb = new MeshBuilder(), lead = hex('#4b4652'), faint = hex('#9b95a3');
  for (const m of marks) {
    if (m.reached) { box(mb, COTTAGE_FRAME, [JAMB.x, m.y, JAMB.z], [0.042, 0.006, 0.003], lead); continue; }
    for (let k = 0; k < 4; k++) box(mb, COTTAGE_FRAME, [JAMB.x - 0.033 + k * 0.022, m.y, JAMB.z], [0.006, 0.003, 0.002], faint);
  }
  return mb.finish();
}

// It grows: the stage moves on one step and never back. Returns true when it grew.
export function grow(H, iso) {
  const i = STAGES.indexOf(stageOf(H));
  if (i < 0 || i >= STAGES.indexOf('budling')) return false;   // only hatchling to budling here; Bloom Day comes later
  H.stage = 'budling';
  H.marks = { ...(H.marks || {}), hatchling: H.marks?.hatchling ?? H.at ?? null, budling: iso };
  H.growth = { ...(H.growth || {}), grew: iso };
  return true;
}

// ---------- the way home ----------
// Round the pond: its cottage side first (W), the gap between the water and the bench, the jetty's land
// end, the east shore, then round the far side at a little distance, clear of the reeds and the rock.
const POND = DOCK.pond.centre;
const far = (deg, m) => {
  const a = deg * Math.PI / 180, d = v.norm(v.add(v.mul(tangent(DOCK.frame.r, POND), Math.cos(a)), v.mul(tangent(DOCK.frame.f, POND), Math.sin(a))));
  return v.norm(rotate(POND, v.norm(v.cross(POND, d)), m / RADIUS));
};
const RING = [DOCK.at(-2.9, 0.3), DOCK.at(-0.7, 0.7), DOCK.at(0.95, 0.78), DOCK.at(2.6, 0.5), far(-20, 3.3), far(-60, 3.5), far(-100, 3.5), far(-140, 3.7), far(-180, 3.3)];
const NEAR_POND = 5.6, CLEAR = 2.6;
// how close the short way from p to q comes to c, in metres
export function passes(p, q, c) {
  const n = v.cross(p, q), s = v.len(n);
  if (s < 1e-9) return Math.min(dist(p, c), dist(q, c));
  const nn = v.mul(n, 1 / s), foot = v.norm(v.sub(c, v.mul(nn, v.dot(c, nn))));
  const ang = (a, b) => Math.acos(Math.max(-1, Math.min(1, v.dot(a, b))));
  if (Math.abs(ang(p, foot) + ang(foot, q) - ang(p, q)) < 1e-4) return Math.asin(Math.min(1, Math.abs(v.dot(c, nn)))) * RADIUS;
  return Math.min(dist(p, c), dist(q, c));
}
// the cottage: round it at a little distance, never through the walls
const angleAt = n => { const d = v.sub(v.mul(n, RADIUS), fr.o); return Math.atan2(v.dot(d, fr.r), v.dot(d, fr.f)); };
const ringPoint = (a, r) => ground(Math.sin(a) * r, Math.cos(a) * r);
const COTTAGE_RING = 5.7, STEP = 0.4;

// Mrs. Birdsong's house: any part of the way that would go through it goes round it instead, the shorter way, and wide of its stones
const NEST_CLEAR = 3.5, NEST_RING = 3.9;
function roundTheNest(from, route) {
  const out = [], angle = p => Math.atan2(v.dot(p, NEST.frame.r), v.dot(p, NEST.frame.f));     // it works from the far side of the planet too
  let p = from;
  for (const q of route) {
    if (passes(p, q, NEST.n) < Math.min(NEST_CLEAR, dist(p, NEST.n) - 0.05, dist(q, NEST.n) - 0.05)) {
      const a = angle(p), d = angle(q) - a, turn = Math.atan2(Math.sin(d), Math.cos(d)), steps = Math.ceil(Math.abs(turn) / 0.5);
      for (let k = 0; k <= steps; k++) for (let r = NEST_RING; r < 5.5; r += 0.15) {
        const b = a + turn * k / steps, n = NEST.at(Math.sin(b) * r, Math.cos(b) * r);
        if (OBSTACLES.every(([o, w, , , soft]) => soft || dist(o, n) > w + 0.4)) { out.push(n); break; }
      }
    }
    out.push(q); p = q;
  }
  return out;
}

// The waypoints from a point anywhere on the planet to the foot of the cushion: round the pond if it is
// in the way, onto the ring round the cottage on that side, round to the front, and to the cushion.
export function homeRoute(from, { onJetty = false } = {}) {
  const route = [];
  let at = from;
  const home = fr.u;
  const entry = ringPoint(angleAt(from), COTTAGE_RING);   // where the straight way meets the ring round the cottage
  if (dist(from, POND) < NEAR_POND || onJetty || (dist(from, home) > COTTAGE_RING + 1 && passes(from, entry, POND) < CLEAR + 1)) {
    // join the ring round the pond at the nearest point that can be reached without crossing the water
    let i = onJetty ? 2 : -1, best = Infinity;   // (2: the jetty's land end)
    if (i < 0) RING.forEach((p, k) => { const d = dist(from, p); if (d < best && passes(from, p, POND) >= CLEAR - 0.35) { best = d; i = k; } });
    if (i < 0) i = RING.reduce((m, p, k) => (dist(from, p) < dist(from, RING[m]) ? k : m), 0);
    // and go round it the shorter way to its cottage side
    const len = dir => { let d = 0, k = i; while (k !== 0) { const j = (k + dir + RING.length) % RING.length; d += dist(RING[k], RING[j]); k = j; } return d; };
    const dir = len(-1) <= len(1) ? -1 : 1;
    for (let k = i; ; k = (k + dir + RING.length) % RING.length) { route.push(RING[k]); if (k === 0) break; }
    at = RING[0];
  }
  // onto the ring round the cottage, on whichever side we're coming from, then round to the front
  const goal = angleAt(APPROACH);
  let a = angleAt(at);
  route.push(ringPoint(a, COTTAGE_RING));
  let turn = goal - a;
  turn = Math.atan2(Math.sin(turn), Math.cos(turn));
  const steps = Math.floor(Math.abs(turn) / STEP);
  for (let k = 1; k <= steps; k++) route.push(ringPoint(a + Math.sign(turn) * STEP * k, COTTAGE_RING));
  route.push(APPROACH);
  // drop any waypoint already behind us (the first one, if we're past it; off the jetty only by its land end)
  while (!onJetty && route.length > 1 && dist(from, route[1]) < dist(route[0], route[1]) && dist(from, route[0]) < 1.2) route.shift();
  return roundTheNest(from, route);
}

// a point on the ring round the cottage, for tests and the founder's checks
export const cottageRing = (a, r = COTTAGE_RING) => ringPoint(a, r);
export const pondRing = RING;
