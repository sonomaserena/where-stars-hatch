// Ordinary outdoor travel only. All points are unit normals, lengths are metres.
import { v, tangent } from './math.js';
import { walk, toward, turnToward } from './movement.js';
import { RADIUS, OBSTACLES, DOCK, COTTAGE, dist, onWalkway, groundRise, inCottage } from './world.js';

// Back, lateral, minimum centre gap. Leave the broad ears and frills room at rest.
const space = { bunny: [.65, 1.12, .72], fox: [.72, 1.20, .80], bear: [.75, 1.26, .86], axolotl: [.68, 1.18, .80] };
const offset = (n, d) => v.norm(v.add(n, v.mul(d, 1 / RADIUS)));
const approach = (a, b, step) => a + Math.sign(b - a) * Math.min(step, Math.abs(b - a));

function clear(n, pad, destination) {
  if (destination && inCottage(v.mul(n, RADIUS), pad)) return false;
  for (const [q, r, , water, soft] of OBSTACLES) {
    if (soft && !destination) continue;
    if (dist(n, q) >= r + Math.max(.30, pad) - 1e-6) continue;
    if (!water || !onWalkway(n)) return false;
    const x = v.dot(n, DOCK.frame.r) * RADIUS;
    if (Math.abs(x - DOCK.jetty.x) > DOCK.jetty.halfWidth - pad) return false;
  }
  return true;
}

export function together(family, stage, p, h) {
  const scale = stage === 'budling' ? 1.2 : 1;
  const [back, width, min] = space[family].map(x => x * scale);
  const gap = dist(p.n, h.n);
  return { family, stage, back, width, min, pad: .24 * scale, lateral: width, wanted: width,
    heading: { n: p.n, f: p.f }, anchor: p.n, travel: null, crumbs: [p.n], probe: {}, refresh: 0,
    settled: Math.abs(gap - Math.hypot(width, back)) <= .32 && clear(h.n, .24 * scale, true),
    speed: 0, clearTime: 0, stuck: 0, progress: h.n, rejoin: false };
}

function slot(s, lateral) {
  const { n, f } = s.heading;
  const back = lateral < s.width ? Math.max(s.back, s.min + .12) : s.back;
  return offset(n, v.add(v.mul(f, -back), v.mul(v.cross(n, f), -lateral)));
}

// A probe is disposable. In particular, walk's collision push must never move the real feet.
function safeStep(s, w, d, metres) {
  const q = s.probe, p = s.heading.n;
  q.n = w.n; q.f = d;
  const count = Math.ceil(metres / .1);
  for (let i = 0; i < count; i++) {
    const from = q.n, step = metres / count, expected = offset(from, v.mul(q.f, step));
    walk(q, q.f, step);
    if (dist(q.n, expected) > .00001) {
      s.normal = tangent(v.sub(q.n, expected), w.n);
      return false;
    }
    if (inCottage(v.mul(q.n, RADIUS), s.pad)) {
      s.normal = v.mul(toward(w, COTTAGE.n), -1);
      return false;
    }
    if (!clear(q.n, s.pad, false) ||
        dist(q.n, p) < Math.min(s.min, dist(from, p)) - 1e-6 ||
        Math.abs(groundRise(q.n) - groundRise(from)) > .12) return false;
  }
  return true;
}

function trailing(s, w) {
  const points = s.crumbs, p = s.heading.n;
  let nearest = 0;
  for (let i = 1; i < points.length; i++) if (dist(w.n, points[i]) < dist(w.n, points[nearest])) nearest = i;
  for (let i = nearest; i < Math.min(nearest + 4, points.length); i++) {
    const q = points[i];
    if (dist(w.n, q) > .12 && dist(p, q) > s.min && clear(q, s.pad, true) &&
        safeStep(s, w, toward(w, q), .08)) return q;
  }
  return null;
}

export function follow(s, w, n, dt, framed) {
  const moved = dist(n, s.heading.n), moving = moved > 1e-5, gap = dist(w.n, n);
  if (!moving && (framed || (s.settled && gap >= s.min))) return s.speed = 0;
  if (moving) {
    s.heading.n = n;
    s.heading.f = tangent(s.heading.f, n);
    if (dist(n, s.anchor) >= .08) {
      s.travel = tangent(v.sub(n, s.anchor), n);
      s.anchor = n;
    }
    if (s.travel) turnToward(s.heading, s.travel, dt * 5);
    if (dist(n, s.crumbs.at(-1)) >= .30) {
      if (s.crumbs.length === 32) s.crumbs.shift();
      s.crumbs.push(n);
    }
  }
  if (gap > 2.4) s.rejoin = true;
  s.refresh -= dt;
  if (s.refresh <= 0) {
    s.refresh = .2;
    let found = null;
    for (const width of onWalkway(n) ? [0] : [s.width, s.width / 2, 0]) {
      const point = slot(s, width);
      if (clear(point, s.pad, true)) { found = width; break; }
    }
    if (found !== s.wanted) s.clearTime = 0;
    s.wanted = found;
    if (found != null && found < s.lateral) s.lateral = found;
  }
  s.clearTime += dt;
  if (s.wanted != null && s.clearTime >= .5) s.lateral = approach(s.lateral, s.wanted, 1.4 * dt);
  const goal = slot(s, s.lateral), error = dist(w.n, goal);
  if (s.rejoin && error <= .32) { s.rejoin = false; s.via = null; s.around = null; }
  if (gap >= s.min && (error <= .18 || (s.settled && error <= .32))) {
    s.settled = true;
    return s.speed = 0;
  }
  s.settled = false;
  if (dist(w.n, s.progress) >= .05) { s.stuck = 0; s.progress = w.n; }
  if (s.stuck >= .6 || (s.wanted == null && !s.via && s.refresh === .2)) { s.via = trailing(s, w); s.stuck = 0; }
  if (s.via && (dist(w.n, s.via) < .12 || dist(n, s.via) < s.min)) s.via = null;
  // After a long authored interruption the entire trailing slot can be
  // inside the house. Rejoin at the outer edge on the doll's side of it.
  if (s.wanted == null && !s.via && !s.around && gap >= s.min) {
    if (!s.rejoin || !inCottage(v.mul(goal, RADIUS), s.pad)) return s.speed = 0;
    const outside = offset(n, v.mul(tangent(v.sub(n, COTTAGE.n), n), s.min + .12));
    if (!clear(outside, s.pad, true)) return s.speed = 0;
    s.via = outside;
  }

  if (s.around && dist(w.n, s.around) < .08) s.around = null;
  const target = s.around || s.via || goal, d = dist(w.n, target);
  let dir = toward(w, target);
  if (gap < s.min + .25) {
    const side = tangent(v.cross(s.heading.f, n), w.n);
    const out = gap < .001 ? side : v.mul(toward(w, n), -1);
    const inward = v.dot(dir, out);
    if (inward < -.85) dir = v.mul(v.cross(w.n, out), v.dot(v.cross(w.n, out), side) < 0 ? -1 : 1);
    else if (inward < 0) dir = v.sub(dir, v.mul(out, inward));
    dir = v.norm(v.add(dir, v.mul(out, (s.min + .25 - gap) * 4)));
  }
  turnToward(w, dir, dt * 8);
  if (v.dot(w.f, dir) < .259) return s.speed = 0;
  const request = Math.min(2.6, moving ? moved / dt + 2 * Math.max(0, d - .18) : 2.8 * d);
  const step = Math.min(d, dt * approach(s.speed, request, dt * (request > s.speed ? 6 : 8)));
  s.stuck += dt;
  s.normal = null;
  if (!safeStep(s, w, w.f, step)) {
    // A post can hide even the nearest breadcrumb. Round its edge on the
    // side leading back to the walked path, then retry the ordinary slot.
    const normal = s.normal;
    s.around = null;
    s.refresh = 0;
    s.via = trailing(s, w);
    if (!s.via && normal) {
      const along = v.cross(w.n, normal);
      const sign = v.dot(along, toward(w, n)) < 0 ? -1 : 1;
      const bend = v.norm(v.add(v.mul(along, sign), v.mul(normal, .35)));
      if (safeStep(s, w, bend, .08)) s.around = offset(w.n, v.mul(bend, .42));
    }
    return s.speed = 0;
  }
  const actual = dist(w.n, s.probe.n);
  w.n = s.probe.n; w.f = s.probe.f;
  return s.speed = actual / dt;
}
