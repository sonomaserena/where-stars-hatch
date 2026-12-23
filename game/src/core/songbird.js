// Button's evening on the stargazing hill (Volume I, "Button"; D-088). Engine-independent, driven by game.js.
//
// He belongs to Mrs. Birdsong and to himself. He rides on her hat, or on one of her buns when she's bareheaded, and
// now and then he flies down to a pebble he likes, or to the back of the empty chair, and back again. None of it
// waits for anyone. He never points the way, never carries a clue and never touches anything a player left.
// How he looks and moves is in felt-button.js; this file is where he is and why.
import { v, tangent, basisQuat, quatMul, quatAxis, smooth, clamp, signedAngle } from './math.js';
import { RADIUS, HILL, dist } from './world.js';
import { BUTTON } from './content.js';
import { still, between, idle, nap, hop, perched, pebbling, PEBBLE, HOP, ASKED, SHOWN, edge, found, again, room } from './felt-button.js';

export const SIZE = 0.30 / 3.5;                      // 0.30 m tall with his tuft, a little under half a bunny hatchling (D-086)
// where he stands on her, from her head bone: the same spots as `perch` in her character file and her two hat files (a test compares them)
export const PERCH = { autumn: [-0.090, 0.884, 0.180], winter: [-0.160, 0.809, 0.325], spring: [-0.093, 0.912, 0.254], summer: [-0.100, 0.907, 0.262], bare: [-0.400, 0.730, -0.180] };
export const perchFor = season => PERCH[season] || PERCH.bare;
export const STITCH = season => ({ autumn: 0.016, summer: 0.010 }[season] || 0.004);      // how deep his toes would sink in the knit
const A = -0.62;                                     // how far behind the pebble he stands to look at it, in his own units
const S = Math.sin, TAU = Math.PI * 2, ez = (a, b, x) => smooth((x - a) / (b - a)), bell = (a, b, c, x) => Math.min(ez(a, b, x), 1 - ez(b, c, x));
const AIR = 1.7, LANDED = 0.45;                      // seconds from the crouch until his feet touch, and until his wings are folded

// the two places on the hill that are his: the pebble in front of the table, and the back of the empty chair
const ground = (x, z, f, up = 0, back = 0) => { const n = HILL.at(x, z), t = tangent(HILL.frame.f, n); return { pos: v.add(v.mul(n, RADIUS + up), v.mul(t, back)), quat: basisQuat(n, tangent(f, n)), n, f: tangent(f, n) }; };
const out = v.mul(HILL.frame.f, -1), side = HILL.frame.r;
export const SPOTS = {
  pebble: ground(2.12, 0.16, v.add(v.mul(out, 1), v.mul(side, -0.75))),
  chair: ground(HILL.otherChair[0], HILL.otherChair[1] + 0.22, v.add(out, v.mul(side, -0.25)), HILL.seatHeight + 0.485, 0.2),
};
// between two places: a low arc, facing the way he's going, level with the ground. a and b are { pos, quat }
const slerp = (a, b, t) => { let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]; const s = d < 0 ? -1 : 1, q = a.map((x, i) => x * (1 - t) + b[i] * s * t), l = Math.hypot(...q) || 1; return q.map(x => x / l); };
export function along(a, b, k) {
  const far = v.len(v.sub(b.pos, a.pos)), up = v.norm(v.lerp(a.pos, b.pos, 0.5)), across = tangent(v.sub(b.pos, a.pos), up), q = 1 - k;
  // up and out before he comes down, so he clears her hat and her hair
  const p1 = v.add(a.pos, v.add(v.mul(up, 0.22 + far * 0.22), v.mul(across, 0.34 * far))), p2 = v.add(b.pos, v.add(v.mul(up, 0.16 + far * 0.24), v.mul(across, -0.12 * far)));
  const pos = [0, 1, 2].map(i => q * q * q * a.pos[i] + 3 * q * q * k * p1[i] + 3 * q * k * k * p2[i] + k * k * k * b.pos[i]), n = v.norm(pos), ahead = tangent(v.sub(b.pos, a.pos), n), way = basisQuat(n, ahead);
  return { pos, quat: k < 0.3 ? slerp(a.quat, way, smooth(k / 0.3)) : slerp(way, b.quat, smooth((k - 0.62) / 0.38)) };
}
// how far along he is, and how he holds himself, t seconds after he made up his mind
export const travelled = t => smooth((t - 0.26) / (AIR - 0.30));
export function flightPose(t, z0 = 0, z1 = 0) {
  const open = ez(0.18, 0.42, t) * (1 - ez(AIR - 0.02, AIR + LANDED, t)), w = S(t * TAU * 2.7), k = travelled(t), down = bell(0, 0.17, 0.34, t), land = bell(AIR - 0.08, AIR + 0.08, AIR + LANDED, t);
  return still({ z: z0 + (z1 - z0) * k, open, beat: w * open * (1 - ez(AIR - 0.12, AIR + 0.1, t)) + 0.25 * bell(AIR - 0.4, AIR, AIR + 0.3, t), by: -down * 0.17 - land * 0.10, sq: down * 0.12 + land * 0.08, hx: down * 0.06 - 0.05 * open,
    px: 0.16 * bell(0.3, 0.7, 1.15, t) - 0.24 * bell(1.05, 1.42, AIR + 0.05, t), tuck: ez(0.34, 0.6, t) * (1 - ez(AIR - 0.6, AIR - 0.32, t)), reach: bell(AIR - 0.6, AIR - 0.25, AIR, t), tb: S(t * TAU * 2.7 - 2.2) * 0.14 * open - 0.12 * bell(0.3, 0.6, 1.2, t) + 0.3 * land,
    tl: 0.15 * open, tf: 0.8 * open, air: 1 });
}

const SAY = { hat: 'hello', chair: 'hello', tucked: 'tucked', asleep: 'asleep', pebble: 'pebble', beside: 'beside' };
// hold: the Test room keeps him at one thing
export function createButton({ garden, visit, emit, rand, season, birdsong, reducedMotion = false, hold = '' }) {
  const mem = garden.birdsong, her = birdsong.bird;
  // at: where he is. doing: what he's up to there. t: for how long. until: when he thinks again
  const st = { at: 'hat', doing: 'idle', t: 0, until: 9 + rand() * 9, trip: null, seenAt: null, answer: null, last: '', ride: 0, copy: 0, copied: '', ask: null, stay: 0, turn: 0, slide: 0 };
  const said = {}, asked = {}; let clock = rand() * 40, pose = still();
  const late = () => visit.hour >= 20.2, chirp = (delay = 0) => emit('sound', { name: 'button', delay });
  function start(doing, until) { st.doing = doing; st.t = 0; st.until = until; }
  function go(to) { if (st.trip || to === st.at) return; st.trip = { from: st.at, to, t: 0 }; st.answer = null; st.stay = 0; }
  function arrive(at) {
    st.at = at; st.trip = null; st.last = at; st.slide = 0; if (at !== 'pebble') st.turn = 0;
    if (at === 'pebble') start('pebble', 14); else if (at === 'chair') start(hold === 'chair' || !late() ? 'perch' : 'asleep', hold === 'chair' ? Infinity : late() ? 40 : 11 + rand() * 11); else start('idle', hold === 'flying' ? 1 : 14 + rand() * 14);
  }
  // held to one thing in the Test room, he starts there
  if (hold === 'pebble' || hold === 'chair') arrive(hold); else if (ASKED[hold]) { arrive(hold === 'room' ? 'chair' : 'pebble'); st.until = 0.8; } else if (hold === 'tucked' || hold === 'asleep') start(hold, Infinity); else if (hold === 'flying') st.until = 1.5; else if (hold === 'hat') st.until = Infinity;
  if (!hold && late()) start('asleep', 60);

  function decide() {
    if (hold === 'pebble') { start('pebble', 14); return; }
    if (ASKED[hold]) { ask(hold); return; }
    if (hold === 'flying') { go(st.at === 'hat' ? 'chair' : st.at === 'chair' ? 'pebble' : 'hat'); return; }
    if (hold) return;
    if (st.at === 'pebble') { if (st.doing === 'pebble') start('beside', 6 + rand() * 5); else go(rand() < 0.35 ? 'chair' : 'hat'); return; }
    if (st.at === 'chair') { if (her.state === 'quiet') go('hat'); else start(late() ? 'asleep' : 'perch', 22); return; }
    // on her hat: mostly he stays. Nobody flies off in the middle of her sentence, or while she's getting up
    if (reducedMotion || late()) { start(st.doing === 'asleep' ? 'tucked' : 'asleep', 30 + rand() * 20); return; }
    if (birdsong.talking() || her.move || her.state !== 'quiet') { start('idle', 5); return; }
    const r = rand(); if (r < 0.40) go('pebble'); else if (r < 0.55) go('chair'); else if (r < 0.75) start('asleep', 16 + rand() * 12); else start('tucked', 10 + rand() * 8);
  }

  const spotN = () => (st.at === 'hat' ? her.n : SPOTS[st.at].n), facing = () => (st.at === 'hat' ? her.f : SPOTS[st.at].f);
  // the player says hello. He finishes what he's doing: a second tap keeps the first answer
  function hello(playerN) {
    if (st.trip || st.answer || st.ask) return;
    st.yaw = lookAt(playerN);
    const n = spotN(), yaw = clamp(signedAngle(facing(), tangent(v.sub(playerN, n), n), n), -1.35, 1.35), doing = st.at === 'pebble' ? st.doing : st.doing === 'asleep' ? 'asleep' : st.doing === 'tucked' ? 'tucked' : st.at;
    const q = question(); emit('ask', { who: 'button', kind: q }); st.stay = q ? 9 : 0;   // a question for him, if there's one that fits, and Look closer
    st.answer = { kind: doing === 'asleep' ? 'wink' : doing === 'beside' ? 'settle' : 'glance', t: 0, yaw };
    if (doing !== 'asleep' && doing !== 'beside') chirp(0.15);
    const first = !mem.button; if (first) { mem.button = true; emit('save'); }
    const u = st.t % 14, line = first && doing !== 'asleep' ? 'first' : doing === 'pebble' && !((u > 2.3 && u < 6.6) || (u > 10.6 && u < 12.6)) ? 'busy' : SAY[doing], text = line === 'asleep' && visit.hour >= 18 ? BUTTON.asleepLate : BUTTON[line];
    if (!said[line]) { said[line] = true; if (text) emit('caption', { text }); }
  }
  const lookAt = playerN => { const n = spotN(); return clamp(signedAngle(facing(), tangent(v.sub(playerN, n), n), n), -1.35, 1.35); };
  // The question that fits what he's doing, if any. Each comes up once an evening. Asleep, or on her hat, he has none
  function question() {
    if (st.trip || st.ask) return null;
    const q = st.at === 'pebble' ? (mem.fleck ? 'again' : 'found') : st.at === 'chair' && st.doing === 'perch' ? 'room' : null;
    return q && (hold || !asked[q]) ? q : null;
  }
  // He's asked, and answers with his whole body. In mid-hop he lands first. Gives back how long it takes
  function ask(kind, playerN = null) {
    if (st.trip || st.ask || !ASKED[kind] || (kind === 'room') !== (st.at === 'chair')) return 0;
    if (playerN) st.yaw = lookAt(playerN);
    const u = st.t % 14, wait = st.doing !== 'pebble' ? 0 : u > 1 && u < 2.25 ? 2.25 - u : u > 6.7 && u < 7.95 ? 7.95 - u : u > 9.3 && u < 10.55 ? 10.55 - u : u > 12.7 ? 14 - u : 0;
    const later = u + wait, on = st.doing === 'pebble' && ((later >= 2.25 && later < 6.7) || (later >= 10.55 && later < 12.7));
    st.ask = { kind, t: -wait, on, yaw: st.yaw || 0, from: st.turn, side: (st.yaw || 0) > 0 ? -1 : 1, was: null }; st.answer = null; st.stay = 0; asked[kind] = true;
    chirp(wait + 0.1); if (kind !== 'room') chirp(wait + SHOWN[kind](on) + 0.3);
    if (!ASKED[hold]) { const line = BUTTON.asked[kind]; emit('caption', { from: 'button', text: line[0], delay: wait + (kind === 'found' ? SHOWN.found(on) : 0.5) }); if (line[1]) emit('caption', { from: 'button', text: line[1], delay: wait + SHOWN[kind](on) }); }
    return wait + ASKED[kind](on);
  }
  function answering() {
    const a = st.ask, r = a.kind === 'found' ? found(a.t, a.on, a.yaw, a.from) : a.kind === 'again' ? again(a.t, a.on, a.yaw, a.from) : room(a.t, a.yaw);
    st.turn = r.turn; st.roll = r.roll; if (a.kind === 'room') st.slide = r.slide * a.side;
    return a.was ? between(a.was, r.p, smooth(a.t / 0.3)) : r.p;    // from however he was standing
  }

  function update(dt, { act = null } = {}) {
    clock += dt; st.stay = Math.max(0, st.stay - dt); if (!st.ask || st.ask.t < 0) st.t += dt;
    if (st.ask) {
      const a = st.ask, was = a.t; a.t += dt; if (was < 0 && a.t >= 0 || !a.was) a.was = { ...pose };
      if (a.kind !== 'room' && !mem.fleck && a.t >= SHOWN[a.kind](a.on)) { mem.fleck = true; emit('save'); }   // you've seen it
      if (a.t >= ASKED[a.kind](a.on)) { st.ask = null; st.turn = a.kind === 'room' ? 0 : Math.PI; st.roll = 0; if (a.kind === 'room') start('perch', hold ? 1.5 : 12 + rand() * 8); else if (a.kind === 'again') start('beside', hold ? 1.5 : 9 + rand() * 6); else { start('pebble', 14); st.t = 10.55; } }
    }
    if (st.trip) { st.trip.t += dt; if (st.trip.t >= AIR + LANDED) arrive(st.trip.to); }
    else {
      if (st.answer) { st.answer.t += dt; if (st.answer.t > 2.4) st.answer = null; }
      // she gets up to set the telescope: he goes to the empty chair and leaves her the hat
      if (!hold && !reducedMotion && st.at === 'hat' && her.state === 'rising' && her.move && her.move.t < 0.3) go('chair');
      else if (st.t >= st.until && !st.answer && !st.ask && !st.stay) decide();
    }
    const riding = st.at === 'hat' && !!her.move; st.ride += ((riding ? 1 : 0) - st.ride) * Math.min(1, dt * 5);
    // her finger goes up and he puffs, with one small chirp in the gap; she turns her cuff over and he tips his head with her, a beat late
    const g = st.at === 'hat' && !st.trip ? act?.gesture || '' : ''; if (g !== st.copied) { st.copied = g; st.copy = 0; } else if (g) { const was = st.copy; st.copy += dt; if (g === 'interrupt' && was < 1.3 && st.copy >= 1.3 && st.doing !== 'asleep') chirp(); }
    pose = posture();
  }

  const ending = s => (Number.isFinite(st.until) ? 1 - ez(st.until - s, st.until, st.t) : 1);   // waking, or putting the foot down, before he does the next thing
  function posture() {
    if (st.ask && st.ask.t >= 0) return answering();
    if (st.trip) return flightPose(st.trip.t, st.trip.from === 'pebble' ? A : 0, st.trip.to === 'pebble' ? A : 0);
    const t = reducedMotion ? 0 : st.t, lively = reducedMotion ? 0 : 1, cold = season === 'winter' ? 0.45 : 0;
    let p;
    if (st.doing === 'pebble') p = pebbling(st.t);
    else if (st.doing === 'beside') p = { ...idle(clock, still({ hx: 0.10, by: -0.03, flop: 0.12 }), 0.6 * lively), z: A };
    else if (st.doing === 'perch') p = reducedMotion ? still({ grip: 1 }) : perched(st.t);
    else if (st.doing === 'asleep') { const k = ez(0, 1.3, st.t + (reducedMotion ? 9 : 0)) * ending(0.9); p = between(idle(clock, still(), lively), { ...nap(lively * clock), grip: st.at === 'chair' ? 1 : 0 }, k); }
    else if (st.doing === 'tucked') { const k = ez(0, 0.7, st.t) * ending(0.7); p = idle(clock, still({ tucked: k, br: -0.055 * k, by: -0.05 * k, sq: 0.03 * k, puff: 0.35 * k }), (1 - 0.5 * k) * lively); }
    else p = idle(clock, still(), lively);
    if (cold) p.puff = Math.max(p.puff, cold);
    if (st.at === 'chair') p.grip = Math.max(p.grip, 1);
    // on her hat as she walks: low, with his wings out a little to keep his balance
    if (st.ride > 0.01) { p.by -= 0.04 * st.ride; p.lift = Math.max(p.lift, (0.45 + 0.2 * S(clock * 5)) * st.ride); p.br += S(clock * 4.8) * 0.05 * st.ride; p.sq += 0.02 * st.ride; }
    if (st.copied && st.doing !== 'asleep') {
      const c = st.copy; if (st.copied === 'interrupt') { const k = bell(0.7, 1.2, 3.4, c); p.puff = Math.max(p.puff, k); p.jaw = Math.max(p.jaw, bell(1.25, 1.36, 1.55, c)); p.lift += k * 0.2; }
      if (st.copied === 'letFinish') { const k = bell(0.5, 1.4, 6, c); p.by -= 0.07 * k; p.sq += 0.05 * k; p.hd += 0.05 * k; }
      if (st.copied === 'mend') p.hz += 0.30 * bell(0.9, 1.4, 5, c);
    }
    const a = st.answer; if (a) {
      const k = Math.min(ez(0, 0.18, a.t), 1 - ez(1.7, 2.3, a.t)) || 0;
      if (a.kind === 'glance') { const eye = a.yaw > 0 ? -0.55 : 0.55; p.hy = p.hy * (1 - k) + (a.yaw + eye) * k; p.hz = p.hz * (1 - k) + 0.16 * Math.sign(eye) * k; p.hx *= 1 - k; p.jaw = Math.max(p.jaw, bell(0.15, 0.26, 0.44, a.t) * 0.7); p.lid = 0; }
      if (a.kind === 'wink') p.wake = Math.min(ez(0.1, 0.4, a.t), 1 - ez(1.6, 2.1, a.t));
      if (a.kind === 'settle') { p.flop = Math.max(p.flop, 0.55 * k); p.by -= 0.06 * k; p.puff = Math.max(p.puff, 0.5 * k); p.hy = p.hy * (1 - k) + a.yaw * 0.7 * k; }
    }
    return p;
  }

  // where to draw him: on her hat, at one of his spots, or on the way. The renderer knows where her hat is
  const anchor = at => (at === 'hat' ? 'hat' : { pos: at === 'chair' ? v.add(SPOTS.chair.pos, v.mul(tangent(side, SPOTS.chair.n), st.slide * 0.14)) : SPOTS[at].pos, quat: SPOTS[at].quat });
  // the pebble, turned over about its own middle and resting on whichever part of it is lowest
  function pebbleAt() {
    const s = SPOTS.pebble, q = quatMul(s.quat, quatAxis([1, 0, 0], st.turn)), up = v.add(v.mul(s.n, Math.cos(st.turn)), v.mul(s.f, Math.sin(st.turn)));
    const mid = v.add(s.pos, v.add(v.mul(s.f, (PEBBLE.z + (st.roll || 0)) * SIZE), v.mul(s.n, (edge(st.turn) - 0.02) * SIZE)));
    return { pos: v.sub(mid, v.mul(up, 0.15 * SIZE)), quat: q };
  }
  function frame() {
    const trip = st.trip;
    return { from: anchor(trip ? trip.from : st.at), to: trip ? anchor(trip.to) : null, k: trip ? travelled(trip.t) : 0, pose, shade: !trip && st.at !== 'chair',
      pebble: pebbleAt() };
  }
  // what he's doing this minute, for his Look Closer page
  const now = () => (st.trip ? 'flying' : st.at === 'pebble' ? (st.ask || st.doing === 'pebble' ? 'pebble' : 'beside') : st.doing === 'asleep' || st.doing === 'tucked' ? st.doing : st.at === 'chair' ? 'chair' : 'hat');
  const middle = () => st.seenAt || (st.at === 'hat' ? v.mul(her.n, RADIUS + 1.35) : v.add(SPOTS[st.at].pos, v.mul(SPOTS[st.at].n, 0.13)));
  return { st, update, frame, hello, ask, question, now, go,
    seen(pos) { st.seenAt = pos; },                  // the renderer says where he really is, so a tap finds him
    get n() { return v.norm(middle()); }, get flying() { return !!st.trip; },
    target: () => ({ id: 'button', centre: middle(), radius: 0.17 }) };
}
