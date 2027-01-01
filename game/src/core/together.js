// Ordinary outdoor travel only. All points are unit normals, lengths are metres.
import { v, tangent, rotate } from './math.js';
import { walk, toward, turnToward } from './movement.js';
import { RADIUS, OBSTACLES, DOCK, NEST, COTTAGE, COTTAGE_DOOR, DOORWAY, dist, onWalkway, groundRise, inCottage } from './world.js';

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
function safeStep(s, w, d, metres, excursion = false) {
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
    if (!(excursion ? nearby(s, q.n) : clear(q.n, s.pad, false)) ||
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
  return commitStep(s, w, dt);
}

function commitStep(s, w, dt) {
  const actual = dist(w.n, s.probe.n);
  w.n = s.probe.n; w.f = s.probe.f;
  return s.speed = actual / dt;
}

// One private stream per companion and age. Only drawing a new cycle advances it.
export function moments(H, stage) {
  const kinds = (H.quirks || []).map(q => q.kind);
  let seed = 17;
  for (const c of [H.family, stage, H.profile?.spot, ...kinds].join(''))
    seed = (seed * 31 + c.charCodeAt(0)) % 65521;
  const draw = () => (seed = (75 * seed + 1) % 65521) / 65521;
  const curious = .65 + (kinds.some(k => ['zoomies','pounce','digging'].includes(k)) ? .15 : 0)
    - (kinds.some(k => ['stillness','staring'].includes(k)) ? .15 : 0);
  return () => {
    const wait = 5 + 4 * draw(), roll = draw();
    return { wait, choice: roll < .30 ? 'quiet' : roll < curious ? 'investigate' : 'rest',
      angle: (draw() - .5) * Math.PI / 3, dwell: 2 + 2 * draw(), cooldown: 18 + 14 * draw() };
  };
}

const nestStep = NEST.at(0, 3.25);
function nearby(s, n) {
  const gap = dist(n, s.heading.n);
  return gap >= s.min && gap <= s.radius && !onWalkway(n) &&
    dist(n, nestStep) > 1.45 && dist(n, COTTAGE_DOOR) > 1.35 && dist(n, DOORWAY) > 1.35 && clear(n, s.pad, true);
}

// Rehearse one bearing per probe, as far along it as is clear. The reverse walk starts at the actual endpoint.
function bearing(s, b) {
  const q = s.probe, limit = b.choice === 'rest' ? 10 : 14;
  q.n = b.home;
  q.f = rotate(b.heading, q.n, b.angle + [0, 1, -1, 3][b.index++] * Math.PI / 3);
  let target = null, back, steps = 0;
  while (steps < limit && safeStep(s, q, q.f, .1, true)) { steps++; target = q.n; back = v.mul(q.f, -1); }
  if (steps < 8) return null;
  q.n = target; q.f = back;
  for (let i = 0; i < steps; i++) if (!safeStep(s, q, q.f, .1, true)) return null;
  if (dist(q.n, b.home) > .001) return null;
  // Avoid stopping with a trunk between the two faces.
  for (const [n,r,,,tree] of OBSTACLES) if (tree && dist(n,target) < r + 2) {
    const chord = v.sub(s.heading.n, target);
    const t = v.dot(v.sub(n,target), chord) / v.dot(chord,chord);
    if (t > 0 && t < 1 && dist(n, v.norm(v.lerp(target,s.heading.n,t))) < r) return null;
  }
  return target;
}

function finish(s) {
  s.cooldown = s.moment.cooldown;
  s.moment = null;
  s.speed = 0;
}

// Lying down takes about two seconds, getting up in your own time a little over one. When you leave, or something
// else calls, it's up in under half a second and its paws wait for that, so it never slides along on its side.
const HURRY = .38;
function getUp(s) {
  if (s.down) s.up = HURRY;
  else if (s.rest > 0 && !(s.up > 0)) s.up = s.rest * HURRY;   // halfway up already
  s.down = s.sit = s.sniff = s.keen = false;
  s.gesture = null;
}
function ease(s, dt) {
  s.rest = approach(s.rest || 0, s.down ? 1 : 0, dt * (s.down ? .6 : s.up > 0 ? 2.6 : .9));
  s.interest = approach(s.interest || 0, s.sniff ? 1 : 0, dt * (s.sniff ? 3.5 : 5));
}
const leaving = (s, p) => dist(p.w.n, s.heading.n) > 1e-5 || p.speed >= .1;

// Something else has the floor. A picture (hold) keeps the pose it found, until you walk. Gives a zero while it gets up, or null.
export function pauseHeld(s, p, dt, hold) {
  s.moment = null;
  if (hold && !leaving(s, p)) {
    if (s.gesture != null && (s.gesture += dt) > GESTURE[s.family]) s.gesture = null;   // a pounce comes down again first
    ease(s, dt);
    return null;
  }
  getUp(s);
  ease(s, dt);
  if (!(s.up > 0)) return null;
  s.up -= dt;
  return s.speed = 0;
}

// How long each lasts, from the moment's own draw (2 to 4): a look of two sniffs, a proper lie-down, or a while beside you
export const LASTS = { investigate: d => 3.2 + d * .8, rest: d => 3 + d * 3, quiet: d => d * 2 };
const BEAT = 2.3, SAT = 1.6;
// Grown, its head bows only a little, so it also does what its kind does already: pats the ground, pounces, spreads its frills or flicks its ears. How long each takes
export const GESTURE = { bear: 2.6, fox: 4.6, axolotl: 4.6, bunny: 6.4 };

// null hands this very tick to A. A zero is a planted foot owned by B. ahead is the way the camera looks,
// so that with nothing particular to see it wanders where you can see it. trial: the Test room's comparison
// (see makeTrial), which waits three seconds, never changes its mind and says where it has got to.
export function pauseNearby(s, w, p, dt, cycle, fav, idle, trial, ahead) {
  const departing = leaving(s, p);
  let b = s.moment;
  if (departing || !s.settled) {
    getUp(s);
    ease(s, dt);
    if (b?.phase) {
      if (trial) trial.state = 'left';
      finish(s);
      s.rejoin = true;
      s.settled = false;
    } else if (b && (!s.settled || p.speed >= .1 || dist(p.w.n, b.anchor) >= .08)) {
      b.elapsed = 0;
      b.anchor = p.w.n;
    }
    if (trial && departing) { trial.stall = 0; if (trial.state === 'blocked') trial.state = 'waiting'; }
    else if (trial && (trial.stall = (trial.stall || 0) + dt) > 8) trial.state = 'blocked';      // penned in, and it can't get beside you
    if (s.up > 0) { s.up -= dt; return s.speed = 0; }
    return null;
  }
  ease(s, dt);
  if (s.up > 0) s.up -= dt;
  if (trial) {
    if (trial.state === 'done' || trial.state === 'blocked') return 0;
    s.cooldown = trial.stall = 0;
  }
  if (s.cooldown > 0) { s.cooldown -= dt; return null; }
  if (!b) {
    b = s.moment = cycle();
    b.anchor = p.w.n;
    b.elapsed = 0;
    if (trial) { b.choice = trial.choice; b.wait = TRIAL_WAIT; }
  }
  b.elapsed += dt;
  if (!b.phase) {
    if (trial) { trial.state = 'ready'; trial.left = Math.max(0, b.wait - b.elapsed); }
    if (b.elapsed < b.wait) return null;
    // Leave the idle clock alone. Let the pat, pounce, ear flick, flare,
    // tail sweep and the beginning of a long lounge finish first.
    const grown = s.stage === 'budling', f = s.family;
    if (!trial && ((f === 'bear' && (idle < 8.6 || (idle > 11 && idle < 13))) ||
        (f === 'fox' && (idle < 10.6 || (idle > 14 && (idle - 14) % 22 < 5.6))) ||
        (grown && ((f === 'bunny' && (idle < 12.4 || (idle > 14 && idle < 16))) ||
          (f === 'axolotl' && idle < 10.6) || (idle > 24 && (idle - 24) % 40 < 7))))) return null;
    b.home = w.n;
    b.long = LASTS[b.choice](b.dwell);
    s.radius = f === 'bunny' || f === 'axolotl' ? 1.95 : 2;
    b.heading = fav && dist(fav.n,p.w.n) < 5 ? toward(w,fav.view) : v.mul(toward(w,p.w.n), -1);
    if (ahead && !(fav && dist(fav.n,p.w.n) < 5)) {   // to just ahead of you, on the side it's on (the grown bunny's ears want more room)
      const a = tangent(ahead,p.w.n), r = v.cross(a,p.w.n), right = v.dot(v.sub(w.n,p.w.n),r) > 0;
      const spot = offset(p.w.n, v.add(v.mul(a, 1.1 * s.min / .8), v.mul(r, right ? grown && f === 'bunny' ? 1.15 : .9 : -.65)));
      if (dist(spot,w.n) > .5) { b.heading = toward(w,spot); b.angle *= .4; }
      b.across = v.add(v.mul(r, right ? -1 : 1), v.mul(a, -.3));   // side-on to the camera, a little toward it
    }
    b.index = b.elapsed = 0;
    b.phase = b.choice === 'quiet' ? 'quiet' : 'search';
    if (b.phase === 'search' && (!nearby(s,w.n) || onWalkway(p.w.n))) return noRoom(s, b, trial);   // no lying down on the planks either
  }
  if (trial) trial.state = b.phase;
  if (b.phase === 'quiet') {
    if (b.elapsed >= b.long) over(s, trial);
    return s.speed = 0;
  }
  if (b.phase === 'search') {
    if (b.elapsed >= .1) {
      b.elapsed = 0;
      b.target = bearing(s,b);
      if (b.target) b.phase = 'approach';
      else if (b.index === 4) {
        if (b.choice === 'rest') b.phase = 'settle';   // where it is will do
        else return noRoom(s, b, trial);
      }
    }
    return 0;
  }
  if (b.phase === 'settle') {   // round to face you, and only then down
    const to = toward(w,p.w.n);
    turnToward(w, to, dt * 3);
    // a bear sits back first, as it always has beside you, and lies down from there
    if (v.dot(w.f,to) > .99 || b.elapsed > 1.5) s.sit ||= s.family === 'bear';
    if (s.sit ? (b.sat = (b.sat || 0) + dt) > SAT : v.dot(w.f,to) > .99 || b.elapsed > 1.5) { b.phase = 'rest'; b.elapsed = 0; s.down = true; s.sit = false; }
    return s.speed = 0;
  }
  if (b.phase === 'rest') {
    if (b.elapsed >= b.long) { b.phase = 'rise'; b.elapsed = 0; s.down = false; }
    return s.speed = 0;
  }
  if (b.phase === 'rise') {
    if (b.elapsed >= 1.5) {
      b.elapsed = 0;
      if (b.target) b.phase = 'return'; else over(s, trial);
    }
    return s.speed = 0;
  }
  if (b.phase === 'dwell') {   // side-on to you: nose down, up for a look at you, nose down again, and a look about
    const k = Math.floor(b.elapsed / BEAT), t = b.elapsed % BEAT, you = toward(w,p.w.n);
    b.faced ||= b.across ? tangent(b.across,w.n) : rotate(you, w.n, 1.2);
    if (s.stage === 'budling') {
      const g = b.elapsed - 1.5, end = GESTURE[s.family];
      b.long = end + 3;
      s.sniff = b.elapsed > .3 && g < 0;
      s.gesture = g >= 0 && g < end ? g : null;
      s.keen = g >= end;
    } else {
      s.sniff = t > .3 && t < 1.5;
      s.keen = t >= 1.5;
    }
    turnToward(w, s.keen ? k % 2 && s.stage !== 'budling' ? rotate(you, w.n, v.dot(v.cross(w.n, b.faced), you) > 0 ? .8 : -.8) : you : b.faced, dt * 3.5);
    if (b.elapsed >= b.long) { b.phase = 'return'; b.elapsed = 0; s.sniff = s.keen = false; s.gesture = null; }
    return s.speed = 0;
  }
  const back = b.phase === 'return', goal = back ? b.home : b.target;
  const d = dist(w.n,goal);
  if (d < .001 || b.elapsed >= 3.5) {
    if (back) { over(s, trial); if (d >= .001) s.settled = false; }
    else { b.phase = d >= .001 ? 'return' : b.choice === 'rest' ? 'settle' : 'dwell'; b.elapsed = 0; }
    return s.speed = 0;
  }
  // Align before walking so the feet retrace the tested arc. Same braking
  // and actual-distance drive as A, with a lower speed limit.
  const dir = toward(w,goal);
  turnToward(w,dir,dt * 6);
  if (v.dot(w.f,dir) < .99999) return s.speed = 0;
  const request = Math.min(1.1, Math.max(.22, 2.8 * d));
  const step = Math.min(d, dt * approach(s.speed, request, dt * (request > s.speed ? 6 : 8)));
  if (!safeStep(s, w, w.f, step, true)) {
    if (back) { over(s, trial); s.settled = false; }
    else { b.phase = 'return'; b.elapsed = 0; }
    return s.speed = 0;
  }
  return commitStep(s, w, dt);
}

const TRIAL_WAIT = 3;
/** The Test room's comparison of one choice. state: waiting, ready (left: seconds to go), a phase of the moment, done, left (you walked off), framed, busy or blocked */
export const makeTrial = choice => choice ? { choice, state: 'waiting', left: TRIAL_WAIT } : null;
function over(s, trial) {
  finish(s);
  if (trial) trial.state = 'done';
}
// Nowhere clear to go: an ordinary garden just stays quietly beside you. The comparison says so.
function noRoom(s, b, trial) {
  if (trial) { finish(s); trial.state = 'blocked'; }
  else { b.choice = b.phase = 'quiet'; b.long = LASTS.quiet(b.dwell); }
  return s.speed = 0;
}
