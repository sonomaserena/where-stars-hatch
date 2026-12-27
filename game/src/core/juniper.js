// What Juniper does in the orchard, and when (CH-20). Plain numbers: render/playcanvas.js plays the clips, src/app/main.js puts the twig in their hand.
// Places are the orchard's own metres (ORCHARD in world.js): +x to the right and +z toward the cottage. They come from design/lot-resident-placement.md.
// Engine-independent.
import { v, clamp, basisQuat } from './math.js';
import { RADIUS, ORCHARD as O, groundRise } from './world.js';

const RAD = Math.PI / 180, TAU = Math.PI * 2, wrap = a => a - TAU * Math.round(a / TAU);
export const SECONDS = Object.freeze({ Idle: 4, Open: 3, Walk: 1.375, Wave: 3, Count: 3, Basket: 3, Pockets: 3, Branches: 4, Apple: 2, Pencil: 3 });
// Where they stand. `work` is on the path beside the basket, exactly as far from it as the Basket clip was made for (`basket` in
// experiments/resident-rigs/juniper_moves.py), so move either and the hand misses the little roof
export const REACH = 0.83, HOME = Object.freeze([-1, -0.6]), WORK = Object.freeze([O.basket[0] + REACH, O.basket[1]]);
const WAY = [-0.12, 0.45];      // round the front of the first tree, on the way between the two
export const PACE = 1.35, STRIDE = 0.329 / SECONDS.Walk, DARK = 20, DUSK = 18.9;      // DARK: the hour they go home
const TURN = 2.4, BUSY = ['Apple'];
const toward = (from, to) => Math.atan2(to[0] - from[0], to[1] - from[1]);
const LOOK = { lane: toward(HOME, [0.4, -2.2]), tree: toward(HOME, O.trees[0]), basket: toward(WORK, O.basket) };

// The round. work: only on a dry afternoon. loose: an apple gets away, which needs ripe ones. drop: it comes off the tree as this begins
const ROUND = [
  { to: 'home' }, { clip: 'Idle', look: 'lane' }, { clip: 'Pockets', times: 2, look: 'lane', face: 'jPockets' }, { clip: 'Pencil', times: 2, look: 'lane', face: 'jPencil' }, { clip: 'Idle', look: 'lane', face: 'jDelight' },
  { to: 'work', work: true }, { clip: 'Basket', times: 6, look: 'basket', face: 'jSilently', then: 'jCount', work: true }, { to: 'home', work: true },
  { clip: 'Pockets', look: 'tree', face: 'jPockets' }, { clip: 'Branches', times: 3, look: 'tree', face: 'jBranches', twig: true }, { clip: 'Idle', look: 'tree', face: 'jListening' },
  { clip: 'Idle', look: 'tree', face: 'jWhere', loose: true, drop: true, seconds: 0.75 }, { clip: 'Apple', times: 2, look: 'tree', face: 'jApple', loose: true }, { clip: 'Idle', look: 'tree', face: 'jUnsure', loose: true },
];
// the test room's: one thing over and over
export const HELD = Object.freeze({
  stand: ['home', [{ clip: 'Idle', look: 'lane' }]], open: ['home', [{ clip: 'Open', look: 'lane' }]], wave: ['home', [{ clip: 'Wave', look: 'lane', face: 'jWave' }, { clip: 'Idle', look: 'lane', face: 'jSmall' }]],
  count: ['work', [{ clip: 'Basket', times: 4, look: 'basket', face: 'jSilently', then: 'jCount' }]], pockets: ['home', [{ clip: 'Pockets', look: 'lane', face: 'jPockets' }]], pencil: ['home', [{ clip: 'Pencil', look: 'lane', face: 'jPencil' }]],
  branches: ['home', [{ clip: 'Branches', look: 'tree', face: 'jBranches', twig: true }]], apple: ['home', [{ clip: 'Idle', look: 'tree', face: 'jWhere', drop: true, seconds: 0.75 }, { clip: 'Apple', times: 2, look: 'tree', face: 'jApple' }, { clip: 'Idle', look: 'tree', face: 'jUnsure' }]],
  walk: ['home', [{ to: 'work' }, { to: 'home' }]],
});
// what's fixed to them: two brass buttons on the straps, over the sculpt's own, and the twig in their left hand (experiments/felt-juniper/holds.json)
export const HOLDS = Object.freeze({ buttons: [{ at: [0.1358, 0.1552, 0.1857], turn: [-0.1743, 0.1072, 0.0, 0.9788] }, { at: [-0.1381, 0.1561, 0.1854], turn: [-0.1607, -0.1196, 0.0, 0.9797] }], twig: [0.6923, 0.2983, 0.1606, -0.6372] });
const SPOTS = { home: HOME, work: WORK };
// a movement that goes with what they're saying
const replies = { jWhere: 'Pockets', jPockets: 'Pockets', jPencil: 'Pencil' };

/** Where somebody at that place in the orchard is, out in the world. */
export function standing([x, z], heading) {
  const n = O.at(x, z), way = v.add(v.mul(O.frame.r, Math.sin(heading)), v.mul(O.frame.f, Math.cos(heading))), f = v.norm(v.sub(way, v.mul(n, v.dot(way, n))));
  return { n, pos: v.mul(n, RADIUS + groundRise(n)), quat: basisQuat(n, f), f };
}
/** A place in the world, in the orchard's metres. */
export const local = n => { const d = v.mul(v.sub(n, O.frame.u), RADIUS); return [v.dot(d, O.frame.r), v.dot(d, O.frame.f)]; };

export function createJuniper({ season = 'summer', held = '', reduced = false, wet = false, late = false, drop = () => {} } = {}) {
  const H = HELD[held], round = H ? H[1] : ROUND, first = H ? H[0] : 'home';
  const S = { i: H ? 0 : 1, t: 0, x: SPOTS[first][0], z: SPOTS[first][1], heading: H ? LOOK[H[1][0].look] ?? LOOK.lane : LOOK.lane, place: first, legs: null, clip: 'Idle', at: 0, step: 0, yaw: 0, face: 'neutral', say: '', talk: 0, bob: 0, seen: 0, greeting: null, greeted: false, stayed: 0, far: 9, twig: false, gone: late && !H, loose: 0 };
  let dusk = false, rain = wet;
  const skips = b => !H && (b.work && (rain || dusk) && !(b.to === 'home' && S.place !== 'home') || b.loose && (season !== 'autumn' || rain || reduced || S.loose > 0 && !S.chase));
  const beat = () => round[S.i % round.length];
  function next() { if (beat().clip === 'Apple') S.chase = false; do S.i = (S.i + 1) % round.length; while (skips(beat())); S.t = 0; S.legs = null; }
  const turnTo = (goal, dt) => { const d = wrap(goal - S.heading), m = TURN * dt; S.heading = wrap(S.heading + clamp(d, -m, m)); return Math.abs(d) <= m + 0.02; };
  const stepping = dt => { S.clip = 'Walk'; S.step = (S.step + dt * PACE) % SECONDS.Walk; S.at = S.step; };
  const resting = () => { S.clip = 'Idle'; S.at = S.bob % SECONDS.Idle; };
  // you: where you are in the orchard's metres, [x, z]. told: whether they're talking to you. hour: the evening's. wet: whether it's falling now.
  // unseen: nobody could see them come or go, which is the only time they do
  function update(dt, { you = null, told = false, hour = 0, wet: falling = false, unseen = false } = {}) {
    S.bob += dt; S.talk = Math.max(0, S.talk - dt); rain = falling; dusk = hour > DUSK;
    if (!H && unseen && !told) { S.gone = hour >= DARK; S.loose = 0; }
    if (S.gone) { S.twig = false; S.seen = 0; S.greeting = null; return { arrived: false }; }
    const dx = you ? you[0] - S.x : 0, dz = you ? you[1] - S.z : 0, far = S.far = you ? Math.hypot(dx, dz) : 9, toYou = Math.atan2(dx, dz);
    const near = far < 2.8, was = S.seen > 0; S.seen = near || told ? S.seen + dt : far > 3.6 ? 0 : S.seen; const arrived = !was && S.seen > 0; if (S.seen === 0) S.stayed = 0;
    let b = beat(); if (skips(b)) { next(); b = beat(); }
    // on the path they say hello and then get out of your way. At home they stay with you a while longer
    const busy = BUSY.includes(S.clip), patience = S.place === 'home' ? 9 : 3.6, company = told || S.seen > 0 && S.stayed < patience;
    if ((H ? told : company) && !busy && !b.drop) {
      S.twig = false; S.stayed += told ? 0 : dt;
      if (!turnTo(toYou, dt) && Math.abs(wrap(toYou - S.heading)) > 0.12) stepping(dt);
      else if (!S.greeted && !told) { S.greeted = true; S.greeting = 0; S.clip = 'Wave'; S.at = 0; }
      else if (S.greeting != null && !told && (S.greeting += dt) < SECONDS.Wave) { S.clip = 'Wave'; S.at = S.greeting; }
      else { S.greeting = null; S.clip = told && !reduced && S.talk > 0 ? replies[S.say] || 'Idle' : 'Idle'; S.at = S.bob % SECONDS[S.clip]; }
      S.face = S.clip === 'Wave' ? 'jWave' : told ? S.say || 'jHello' : 'jSmall';
      S.t = 0; S.legs = null;
      if (!told && S.stayed >= patience && S.place !== 'home') { S.i = round.findIndex(r => r.to === 'home' && r.work); }
    } else if (b.to) {      // turn, walk along the grass, and stop
      S.face = 'jWalk'; S.greeting = null; S.twig = false; S.legs ||= S.place === b.to ? [SPOTS[b.to]] : [WAY, SPOTS[b.to]];
      const goal = S.legs[0], left = Math.hypot(goal[0] - S.x, goal[1] - S.z), along = Math.atan2(goal[0] - S.x, goal[1] - S.z);
      if (left < 0.03) { if (S.legs.length > 1) S.legs.shift(); else { [S.x, S.z] = goal; S.place = b.to; next(); resting(); } }
      else {
        turnTo(along, dt); const off = Math.cos(wrap(along - S.heading));
        if (far < 0.95 && Math.cos(wrap(toYou - along)) > 0.3) resting();      // you're in the way, so they wait
        else { stepping(dt); S.place = 'between'; const m = Math.min(left, STRIDE * PACE * dt * Math.max(0, off)); S.x += Math.sin(along) * m; S.z += Math.cos(along) * m; }
      }
    } else if (S.place === 'between') { S.i = round.findIndex(r => r.to === 'home'); S.t = 0; S.legs = null; }
    else if (S.t === 0 && !turnTo(LOOK[b.look], dt)) stepping(dt);
    else {
      S.heading = LOOK[b.look]; const long = SECONDS[b.clip], all = b.seconds || long * (b.times || 1);
      // in line with the hand that goes after it
      if (b.drop && S.t === 0) { S.chase = true; S.loose++; const c = Math.cos(S.heading), k = Math.sin(S.heading), s = standing([S.x + k * 0.62 - c * 0.18, S.z + c * 0.62 + k * 0.18], S.heading); drop(s.n, s.f); }
      S.t += dt; S.clip = b.clip; S.at = S.t % long; S.face = b.then && S.t > all * 0.55 ? b.then : b.face || 'neutral'; S.twig = !!b.twig && S.t > 0.3;
      if (S.t >= all - 1e-6) next();
    }
    if (!told) S.say = '';
    const look = (told || company) && !['Wave', 'Walk', 'Apple'].includes(S.clip) ? clamp(wrap(toYou - S.heading) / RAD, -40, 40) : 0; S.yaw += (look - S.yaw) * Math.min(1, dt * (reduced ? 9 : 3.2));
    return { arrived };
  }
  return { S, update, at: () => standing([S.x, S.z], S.heading), get gone() { return S.gone; }, get eye() { return S.clip === 'Apple' ? 0.95 : S.clip === 'Basket' ? 1.12 : 1.33; }, say(text, face) { S.talk = Math.min(3.5, text.length * 0.045); S.say = face || 'jHello'; },
    /** Whether they could stop and answer. Halfway after a runaway apple, they finish first. */
    get free() { return !S.gone && !BUSY.includes(S.clip); } };
}
