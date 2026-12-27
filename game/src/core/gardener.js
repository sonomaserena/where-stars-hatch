// What the Gardener does at the Moon Garden, and when (CH-17, D-146). Plain numbers: render/playcanvas.js plays the clips, and src/app/main.js puts the
// trowel, the can and the seed tray where these say. Everything is in the garden's own metres (core/moonGarden.js), with +x the bench, which is left for
// you. The clips were fitted to these exact places by experiments/resident-rigs/gardener_garden.py, so move a place and the hands miss. Engine-independent.
import { v, clamp, basisQuat, quatMul } from './math.js';
import { RADIUS, MOON_GARDEN as M, groundRise } from './world.js';

const RAD = Math.PI / 180, TAU = Math.PI * 2, wrap = a => a - TAU * Math.round(a / TAU);
export const SECONDS = Object.freeze({ KneelDown: 3.8, Kneel: 3, Dig: 4.8, SitDown: 3, Rest: 4, Water: 8, Tray: 7.6, Greet: 3.6, Idle: 4, Open: 3, Consider: 3, Angle: 3, Cuff: 3, Walk: 1.375 });
// where they stand for each job: degrees round the bed, how far out, and whether they have their back to it
export const STANDS = Object.freeze({ kneel: { angle: 195, out: 2.47 }, rest: { angle: 210, out: 2.32, away: true }, water: { angle: 120, out: 2.47 }, tray: { angle: 150, out: 2.47 } });
export const TOOLS = Object.freeze({ Trowel: ['Dig', 'kneel'], Can: ['Water', 'water'], Tray: ['Tray', 'tray'] });
export const PACE = 1.4, STRIDE = 0.2933 / SECONDS.Walk;      // how fast the walk is played, and the metres a second its feet cover at 1
const PATH = 2.62, TURN = 2.1, turned = ([x, y, z, w], p) => { const t = v.mul(v.cross([x, y, z], p), 2); return v.add(v.add(p, v.mul(t, w)), v.cross([x, y, z], t)); };

// Short gestures for spoken lines. Keep Open for the seed tray.
const replies = { gDoubt: 'Consider', gWrong: 'Consider', gRather: 'Consider', gShy: 'Cuff', gFlustered: 'Cuff' };

// The round. back: the same clip run backwards, which is how they get up again
const ROUND = [
  { to: 'kneel' }, { clip: 'KneelDown', face: 'gKneel' }, { clip: 'Dig', times: 3, face: 'gKneel' }, { clip: 'Kneel', times: 2, face: 'gPleased' }, { clip: 'Dig', times: 2, face: 'gKneel' }, { clip: 'KneelDown', back: true, face: 'gKneel' }, { clip: 'Cuff', face: 'gCuff' },
  { to: 'water' }, { clip: 'Water', face: 'gColour', wet: true }, { clip: 'Consider', times: 2, face: 'gWrong' }, { clip: 'Angle', times: 2, face: 'gDoubt' }, { clip: 'Consider', face: 'gRather' },
  { to: 'tray' }, { clip: 'Tray', face: 'gPleased' }, { clip: 'Open', face: 'gDelight' }, { clip: 'Idle' },
  { to: 'rest' }, { clip: 'SitDown' }, { clip: 'Rest', times: 6, face: 'gRest' }, { clip: 'SitDown', back: true },
];
const LOOPS = ['Kneel', 'Dig', 'Rest', 'Idle', 'Open', 'Consider', 'Angle', 'Cuff', 'Walk'], LOW = ['KneelDown', 'Kneel', 'Dig'], SAT = ['SitDown', 'Rest'], BUSY = ['KneelDown', 'SitDown', 'Water', 'Tray'];
// the test room's: one thing over and over. rest: seconds standing about in between
export const HELD = Object.freeze({
  dig: ['kneel', [{ clip: 'Dig', face: 'gKneel' }]], down: ['kneel', [{ clip: 'KneelDown', face: 'gKneel' }, { clip: 'Kneel', face: 'gPleased' }, { clip: 'KneelDown', back: true }, { clip: 'Idle' }]],
  water: ['water', [{ clip: 'Water', face: 'gColour' }, { clip: 'Idle' }]], tray: ['tray', [{ clip: 'Tray', face: 'gPleased' }, { clip: 'Idle' }]],
  rest: ['rest', [{ clip: 'Rest', face: 'gRest' }]], sit: ['rest', [{ clip: 'SitDown' }, { clip: 'Rest', face: 'gRest' }, { clip: 'SitDown', back: true }, { clip: 'Idle' }]],
  consider: ['water', [{ clip: 'Consider', times: 2, face: 'gWrong' }, { clip: 'Consider', times: 2, face: 'gRather' }, { clip: 'Angle', times: 2, face: 'gDoubt' }, { clip: 'Cuff', times: 2, face: 'gCuff' }]],
  greet: ['kneel', [{ clip: 'Greet', face: 'gWelcome', out: true }, { clip: 'Idle', face: 'gPleased', out: true }]], walk: ['kneel', [{ to: 'water' }, { to: 'rest' }, { to: 'kneel' }]],
});
const facing = (angle, away) => wrap(angle * RAD + (away ? 0 : Math.PI));
/** Where somebody at that place in the garden is, out in the world. */
export function standing(angle, out, heading) {
  const n = M.at(out * Math.cos(angle * RAD), out * Math.sin(angle * RAD)), f = v.norm(v.add(v.mul(M.frame.r, Math.cos(heading)), v.mul(M.frame.f, Math.sin(heading))));
  return { n, pos: v.mul(n, RADIUS + groundRise(n)), quat: basisQuat(M.frame.u, f), f };
}
/** Where a tool is. paths: gardener-props.json. While it's being used it follows the way it was made to go, and their hands go with it. Otherwise it waits where they left it. */
export function toolAt(paths, name, { clip, at } = {}) {
  const [use, place] = TOOLS[name], s = STANDS[place], P = paths[use], stand = standing(s.angle, s.out, facing(s.angle, s.away)), n = P.at.length / 3 - 1, x = clip === use ? clamp(at * P.fps, 0, n) : 0, i = Math.min(n - 1, Math.floor(x)), k = x - i;
  const q = [0, 1, 2, 3].map(j => P.turn[i * 4 + j] * (1 - k) + P.turn[i * 4 + 4 + j] * k), l = Math.hypot(...q), p = [0, 1, 2].map(j => P.at[i * 3 + j] * (1 - k) + P.at[i * 3 + 3 + j] * k);
  return { pos: v.add(stand.pos, turned(stand.quat, p)), quat: quatMul(stand.quat, q.map(c => c / l)) };
}

export function createGardener({ season = 'summer', held = '', reduced = false } = {}) {
  const H = HELD[held], round = H ? H[1] : ROUND.filter(b => !(b.wet && season === 'winter')), first = H ? H[0] : 'kneel';
  const S = { i: H ? 0 : 2, t: 0, angle: STANDS[first].angle, out: STANDS[first].out, heading: facing(STANDS[first].angle, STANDS[first].away), place: first, clip: H ? 'Idle' : 'Dig', at: 0, step: 0, yaw: 0, face: 'neutral', talk: 0, bob: 0, seen: 0, greeting: null, greeted: false, stayed: 0, far: 9 };
  const beat = () => round[S.i % round.length], next = () => { S.i = (S.i + 1) % round.length; S.t = 0; };
  const turnTo = (goal, dt) => { const d = wrap(goal - S.heading), m = TURN * dt; S.heading = wrap(S.heading + clamp(d, -m, m)); return Math.abs(d) <= m + 0.02; };
  const stepping = dt => { S.clip = 'Walk'; S.step = (S.step + dt * PACE) % SECONDS.Walk; S.at = S.step; };
  // you: where you are in the garden's metres, [x, z]. told: whether they're talking to you
  function update(dt, { you = null, told = false } = {}) {
    S.bob += dt; S.talk = Math.max(0, S.talk - dt);
    const x = S.out * Math.cos(S.angle * RAD), z = S.out * Math.sin(S.angle * RAD), dx = you ? you[0] - x : 0, dz = you ? you[1] - z : 0, far = S.far = you ? Math.hypot(dx, dz) : 9, toYou = Math.atan2(dz, dx);
    const near = far < 2.8, was = S.seen > 0; S.seen = near || told ? S.seen + dt : far > 3.6 ? 0 : S.seen; const arrived = !was && S.seen > 0; if (S.seen === 0) S.stayed = 0;
    const b = beat(), low = LOW.includes(S.clip), sat = SAT.includes(S.clip), busy = BUSY.includes(S.clip);
    // on their feet with nothing in their hands, they stop and turn to you, wave the once, and get on again after a while
    const free = !H && !low && !sat && !busy, company = told || S.seen > 0 && S.stayed < 9;
    if (free && company) {
      S.stayed += told ? 0 : dt;
      if (!turnTo(toYou, dt) && Math.abs(wrap(toYou - S.heading)) > 0.12) stepping(dt);
      else if (!S.greeted && !told) { S.greeted = true; S.greeting = 0; S.clip = 'Greet'; S.at = 0; }
      else if (S.greeting != null && (S.greeting += dt) < SECONDS.Greet) { S.clip = 'Greet'; S.at = S.greeting; }
      else {
        S.greeting = null;
        S.clip = told && !reduced && S.talk > 0 ? replies[S.say] || 'Idle' : 'Idle';
        S.at = S.bob % SECONDS[S.clip];
      }
      S.face = told ? S.say || 'gWelcome' : 'gWelcome';
      S.t = 0;   // resume the garden task from its start, regardless of time spent talking
    } else if (b.to) {      // round to the next place: turn, walk along the grass, turn to the bed
      const g = STANDS[b.to], left = g.angle - S.angle, way = Math.sign(left), last = Math.abs(left) < 0.05, face = b.face || 'neutral'; S.face = face; S.greeting = null;
      if (last) { S.out += clamp(g.out - S.out, -dt * 0.4, dt * 0.4); S.place = b.to; if (turnTo(facing(g.angle, g.away), dt) && Math.abs(g.out - S.out) < 1e-3) { S.angle = g.angle; S.out = g.out; S.heading = facing(g.angle, g.away); next(); S.clip = 'Idle'; S.at = 0; } else stepping(dt); }
      else {
        const along = wrap(S.angle * RAD + way * Math.PI / 2), ready = turnTo(along, dt), off = Math.cos(wrap(along - S.heading)), ahead = far < 0.95 && Math.cos(wrap(toYou - along)) > 0.3;
        if (ahead) { S.clip = 'Idle'; S.at = S.bob % SECONDS.Idle; }      // you're in the way, so they wait
        else { stepping(dt); S.out += (PATH - S.out) * Math.min(1, dt * 1.5); if (ready || off > 0.5) S.angle += clamp(way * STRIDE * PACE * dt * Math.max(0, off) / S.out / RAD, -Math.abs(left), Math.abs(left)); }
      }
    } else {
      const g = STANDS[S.place], goal = wrap(facing(g.angle, g.away) + (b.out ? Math.PI : 0));
      if (S.t === 0 && !turnTo(goal, dt)) stepping(dt);
      else {
        S.heading = goal; const long = SECONDS[b.clip], loop = LOOPS.includes(b.clip), wait = low && b.clip === 'Dig' && company && S.clip !== 'Dig';
        if (wait) { S.clip = 'Kneel'; S.at = S.bob % SECONDS.Kneel; S.stayed += told ? 0 : dt; S.face = S.seen < 6 || told ? S.say || 'gWelcome' : 'gPleased'; }
        else {
          const was = S.t; S.t += dt; S.clip = b.clip; S.at = loop ? S.t % long : clamp(b.back ? long - S.t : S.t, 0, long); S.face = b.face || 'neutral';
          const rounds = Math.floor(S.t / long + 1e-6), again = rounds > Math.floor(was / long + 1e-6);
          if (b.clip === 'Dig' && again && company && !H) { S.t = rounds * long; S.clip = 'Kneel'; S.at = 0; }      // the trowel's back in the soil: they sit up and look at you
          if (S.t >= long * (b.times || 1) - 1e-6 && !(told && loop)) next();
          if (company && !busy) S.face = told || S.seen < 5 ? S.say || 'gWelcome' : S.face;
        }
      }
    }
    if (!told) S.say = '';
    const want = company && !b.to || told ? clamp(-wrap(toYou - S.heading) / RAD, -42, 42) : 0, reach = Math.abs(wrap(toYou - S.heading)) < 2.75 && S.clip !== 'Water' && S.clip !== 'Tray' ? want : 0; S.yaw += (reach - S.yaw) * Math.min(1, dt * (reduced ? 9 : 3.2));
    return { arrived };
  }
  const at = () => standing(S.angle, S.out, S.heading), low = () => LOW.includes(S.clip), sat = () => SAT.includes(S.clip);
  return { S, update, at, low, sat, get eye() { return low() ? (S.clip === 'KneelDown' ? 1.05 : 0.95) : sat() ? 1.15 : 1.33; }, say(text, face) { S.talk = Math.min(3.5, text.length * 0.045); S.say = face || 'gWelcome'; },
    /** Whether they could look up and answer now. Halfway through getting down, or with the can tipped, they finish first. */
    get free() { return !BUSY.includes(S.clip); } };
}
