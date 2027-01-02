// Walking on a sphere, the follow camera and tap picking. Engine-independent.
import { v, rotate, tangent, signedAngle } from './math.js';
import { RADIUS, OBSTACLES, TREES, onWalkway, ontoDeck, dist, groundRise, upright, inCottage } from './world.js';

// a walker is a unit surface point n and a facing tangent f
export const walker = (n, f) => ({ n: v.norm(n), f: tangent(f, v.norm(n)) });

// move along the surface by a tangent direction d (unit) for a distance in metres
export function walk(w, d, metres) {
  const axis = v.norm(v.cross(w.n, d)), ang = metres / RADIUS;
  let n = v.norm(rotate(w.n, axis, ang));
  const wasOnWalkway = onWalkway(w.n), nowOnWalkway = onWalkway(n);
  for (const [q, r, , water, passable] of OBSTACLES) {
    if (passable) continue; // trees: you walk through, and they fade (foliage.js)
    const sep = dist(n, q), min = r + 0.3;
    if (sep >= min) continue;
    if (water) {
      if (nowOnWalkway) continue;
      if (wasOnWalkway) { n = w.n; continue; } // stepping off the side of the jetty: stay put
    }
    const away = tangent(v.sub(n, q), q);
    n = v.norm(rotate(q, v.norm(v.cross(q, away)), min / RADIUS));
  }
  w.f = tangent(rotate(w.f, axis, ang), n);
  w.n = n;
}
export function turnToward(w, d, maxAngle) {
  const target = tangent(d, w.n), ang = signedAngle(w.f, target, w.n);
  w.f = tangent(rotate(w.f, w.n, Math.max(-maxAngle, Math.min(maxAngle, ang))), w.n);
  return Math.abs(ang);
}
// heading from a walker toward a surface point
export const toward = (w, p) => tangent(v.sub(p, w.n), w.n);

// The camera keeps its own heading on the tangent plane, carried along as the player walks.
// It never enters the cottage: it swings round it, nearest side first.
/** Is there something where the camera would stand? */
export const inTheWay = p => { const n = v.norm(p), ht = v.len(p) - RADIUS; return inCottage(p, 0.35) || OBSTACLES.some(([q, r, top]) => top && ht < top && dist(n, q) < r + 0.4); };
export function cameraPose(w, cam) {
  const u = upright(w.n), h = tangent(cam.heading, u);
  const tgt = v.add(v.add(v.mul(w.n, RADIUS + groundRise(w.n)), v.mul(u, cam.lift)), cam.shift || [0, 0, 0]);
  const back = v.mul(h, -Math.cos(cam.pitch)), up = v.mul(u, Math.sin(cam.pitch));
  let pos = v.add(tgt, v.mul(v.add(back, up), cam.distance));
  for (let i = 1; i <= 12 && inTheWay(pos); i++) {
    const a = Math.ceil(i / 2) * 0.26 * (i % 2 ? 1 : -1);
    const hb = v.mul(rotate(h, u, a), -Math.cos(cam.pitch));
    pos = v.add(tgt, v.mul(v.add(hb, up), cam.distance));
  }
  return { pos, target: tgt, up: u };
}

// A ray from the camera through a screen point (x, y in 0..1 from the top left), for picking.
export function screenRay(pose, fovDeg, aspect, x, y) {
  const f = v.norm(v.sub(pose.target, pose.pos)), r = v.norm(v.cross(f, pose.up)), u = v.cross(r, f);
  const t = Math.tan(fovDeg * Math.PI / 360);
  const d = v.norm(v.add(f, v.add(v.mul(r, (x * 2 - 1) * t * aspect), v.mul(u, (1 - y * 2) * t))));
  return { o: pose.pos, d };
}
/** Where on the ground a finger is pointing (D-197): somewhere you can see and can stand, as a unit point. null for the sky, the water, and anything
 *  with something in front of it. lift: how high the jetty's planks are. trees: how solid each crown is now, since one that has melted away hides nothing. */
export function groundUnder(ray, lift, trees = []) {
  const TOP = RADIUS + 4.5, b = v.dot(ray.o, ray.d), gap = b * b - v.dot(ray.o, ray.o) + TOP * TOP; if (gap <= 0) return null;      // the sky
  const solid = OBSTACLES.filter(([, , , water, passable]) => !water && !passable), water = OBSTACLES.filter(o => o[3]);
  const at = t => v.add(ray.o, v.mul(ray.d, t)), above = t => { const p = at(t), n = v.norm(p); return v.len(p) - RADIUS - (ontoDeck(n) ? lift : groundRise(n)); };
  const crowns = TREES.filter((_, i) => (trees[i] ?? 1) > 0.5).map(t => { const c = v.sub(v.mul(t.n, RADIUS + t.crown), ray.o), along = v.dot(c, ray.d); return along > 0 && v.dot(c, c) - along * along < (t.reach * 0.85) ** 2 ? along : Infinity; });
  let t = Math.max(0, -b - Math.sqrt(gap)); const end = -b + Math.sqrt(gap);
  for (; t < end; t += 0.08) {
    const high = above(t); if (high > 4) { t += Math.min(1, (high - 4) * 0.5); continue; }
    if (high <= 0) break;
    const p = at(t), n = v.norm(p); if (inCottage(p) || solid.some(([q, r, top]) => high < (top || 0.9) && dist(n, q) < r)) return null;      // a wall, a post or a boulder is in the way
  }
  if (t >= end) return null;
  let near = Math.max(0, t - 0.08), far = t; for (let i = 0; i < 12; i++) { const m = (near + far) / 2; if (above(m) > 0) near = m; else far = m; }
  if (crowns.some(along => along < far)) return null;
  const seen = v.norm(at(far)), deck = ontoDeck(seen); if (deck) return deck;
  if ([...water, ...solid].some(([q, r]) => dist(seen, q) < r)) return null;
  const w = walker(seen, [0.3, 0.5, 0.8]); walk(w, w.f, 0);      // right up against something: the nearest place there's room for you
  return dist(w.n, seen) < 0.4 && !solid.some(([q, r]) => dist(w.n, q) < r + 0.28) ? w.n : null;
}
// and the other way about: where a point falls on the screen (0..1 from the top left), or null behind the camera
export function project(pose, fovDeg, aspect, p) {
  const f = v.norm(v.sub(pose.target, pose.pos)), r = v.norm(v.cross(f, pose.up)), u = v.cross(r, f), d = v.sub(p, pose.pos);
  const z = v.dot(d, f); if (z < 0.1) return null;
  const t = Math.tan(fovDeg * Math.PI / 360);
  return [(v.dot(d, r) / (z * t * aspect) + 1) / 2, (1 - v.dot(d, u) / (z * t)) / 2];
}
// nearest target sphere hit by the ray, with a little forgiveness for fingers
export function pick(ray, targets, slack = 0.12) {
  let best = null, bt = Infinity, gives = false;
  for (const t of targets) {
    const oc = v.sub(t.centre, ray.o), along = v.dot(oc, ray.d);
    if (along <= 0) continue;
    const miss = Math.sqrt(Math.max(0, v.dot(oc, oc) - along * along));
    const r = t.radius + (t.last ? 0 : slack * along / 4), edge = !!t.last && miss > r * 0.7, sooner = best && gives !== edge ? !edge : along < bt;      // last: no slack, and its edges give way to anything else under the finger
    if (miss <= r && sooner) { bt = along; best = t; gives = edge; }
  }
  return best;
}
