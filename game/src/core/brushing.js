// Brushing (build plan 2.15): what the little one makes of it. You have the brush, it has opinions. Each family leans into the bristles its own way,
// the grown ones less wildly, and its habits (quirks.js, from the charts) decide the rest: whether it melts, shows off, finds it ticklish or would rather play.
// Nothing here is a task. There's no finishing it, nothing is counted or kept, and stopping is as good as carrying on. Engine-free.
import { clamp, smooth } from './math.js';
import { euler } from './carry-clips.js';

/** What its first habit says about how it takes being brushed */
const TAKES = { stillness: 'melts', staring: 'melts', preen: 'proud', showoff: 'proud', circles: 'ticklish', chatter: 'ticklish', tiptoe: 'ticklish', zoomies: 'plays', pounce: 'plays', digging: 'plays' };
export const MANNERS = ['melts', 'proud', 'ticklish', 'plays'];
export const mannerOf = quirks => TAKES[quirks?.[0]?.kind] || 'melts';
/** Where each of them likes it best */
export const FAVOURITE = { bear: 'tummy', fox: 'cheek', bunny: 'crown', axolotl: 'ear' };

/** Which part of it the bristles are on. bone: the one that carries that bit of coat. up, ahead: how far its coat there looks up, and toward you */
export function partOf(bone, up, ahead) {
  if (/^(ear|frill)/.test(bone)) return 'ear';
  if (bone === 'nose') return 'cheek';
  if (bone === 'head') return up > 0.5 ? 'crown' : 'cheek';
  if (/^tail/.test(bone)) return 'tail';
  if (/^(front|hind)/.test(bone)) return 'paw';
  return ahead > 0.35 ? 'tummy' : 'side';
}

// How far each one goes, in degrees: over toward the brush, its head round to it, up into it, and how loose its ears or frills and its tail are
const WAYS = {
  bear: { roll: 11, tip: 13, rise: 7, ears: 8, tail: 6, slow: 3.2 },
  fox: { roll: 7, tip: 11, rise: 13, ears: 11, tail: 13, slow: 5 },
  bunny: { roll: 6, tip: 9, rise: -7, ears: 24, tail: 7, slow: 4.2 },
  axolotl: { roll: 9, tip: 10, rise: 6, ears: 13, tail: 11, slow: 2.8 },
};
const PARTS = ['crown', 'cheek', 'ear', 'tummy', 'side', 'tail', 'paw'], LAPS = { stroke: 2.2, first: 5, every: 15, flight: 5.5, sits: 4, off: 2 };
const bump = (x, a, b) => (x <= a || x >= b ? 0 : Math.sin((x - a) / (b - a) * Math.PI));

/** still: reduced motion */
export function createBrushing({ stage = 'hatchling', family = 'bear', manner = 'melts' } = {}, { still = false } = {}) {
  const W = WAYS[family], young = stage === 'hatchling', big = (young ? 1 : 0.74) * (still ? 0.35 : 1), k = Object.fromEntries(PARTS.map(p => [p, 0]));
  let t = 0, on = null, side = 0, high = 0, pace = 0, warm = 0, left = 9, self = 0, strokes = 0, giggle = 0, shake = 0, face = 0, turned = 0, held = 0, last = null, hop = 0, bat = 0, reach = [0, 0], told = '', loved = 0, heed = 0, paw = 'L';
  const ease = (a, b, dt, r) => a + (b - a) * (1 - Math.exp(-dt * r));
  /** The butterfly, for one who'd sooner be off after it: where it is, in its own heights from its feet, and how settled it is on top of its head */
  function moth() {
    if (manner !== 'plays') return null; const u = (t - LAPS.first) % LAPS.every; if (t < LAPS.first) return null; const sits = LAPS.flight + LAPS.sits; if (u > sits + LAPS.off) return null;
    if (still) return u < LAPS.flight - 1 || u > sits ? null : { at: [0, 1.1, 0.2], land: 1, flap: 0.15, u };
    const go = u / LAPS.flight, away = clamp((u - sits) / LAPS.off, 0, 1), wide = u < LAPS.flight ? 1 - smooth(clamp((go - 0.62) / 0.38, 0, 1)) * 0.9 : 0.1;
    const at = u < LAPS.flight ? [Math.sin(go * 9.5) * 0.62 * wide + (1 - smooth(Math.min(1, go * 4))) * 1.1, 0.92 + Math.sin(go * 15) * 0.13 * wide + 0.16 * wide, 0.5 * wide + 0.1] : [-away * away * 1.3, 1.1 + away * 0.9, 0.1 + away * 0.3];
    return { at, land: u < LAPS.flight ? smooth(clamp((go - 0.9) / 0.1, 0, 1)) : 1 - smooth(clamp(away * 6, 0, 1)), flap: u < LAPS.flight || away > 0 ? 1 : 0.12, u };
  }
  return {
    stage, family, manner, get t() { return t; }, get warm() { return warm; }, get strokes() { return strokes; }, get self() { return self; }, get on() { return on; },
    /** Every frame. touch: { part, side, high, speed } while the bristles are on it (side -1 to 1, its own left; high 0 to 1; speed in its own heights a second), or null.
     *  near: where the brush is when it isn't, [to its left, up], so that it can watch it */
    step(dt, touch = null, near = null) {
      t += dt; if (self > 0) self = Math.max(0, self - dt / LAPS.stroke);
      const was = on; on = touch?.part || null; if (on && !was) strokes++; left = on ? 0 : left + dt;
      const m = moth(), busy = m && (m.land < 0.5 || m.u < LAPS.flight);      // no good brushing somebody who's watching a butterfly. You can, though, and it doesn't mind
      pace = ease(pace, on ? clamp(0.45 + touch.speed * 0.6, 0, 1) : 0, dt, on ? 9 : 3.5);
      for (const p of PARTS) k[p] = ease(k[p], p === on ? 1 : 0, dt, W.slow * (p === on ? 1.5 : 0.8) * (young ? 1.15 : 0.85));
      if (touch) { side = ease(side, clamp(touch.side, -1, 1), dt, W.slow * 1.3); high = ease(high, touch.high, dt, 5); }
      const liked = on === FAVOURITE[family]; if (on) warm = clamp(warm + dt * (liked ? 0.16 : 0.09) * (busy ? 0.3 : 1), 0, 1); else if (left > 4) warm = Math.max(0, warm - dt * 0.03); loved = ease(loved, liked ? 1 : 0, dt, 2);
      // ticklish on its tummy and its sides: it holds out for a second, and then it can't
      const tickles = manner === 'ticklish' && ['tummy', 'side', 'paw'].includes(on); giggle = ease(giggle, tickles ? 1 : 0, dt, tickles ? 1.6 : 2.4);
      if (manner === 'ticklish' && was && !on && giggle > 0.5) shake = 0.001; if (shake > 0) { shake += dt; if (shake > 1.1) shake = 0; }
      // proud: every so often it turns, so you can do the other side
      if (manner === 'proud') { held += on ? dt : 0; if (held > 4.5) { held = 0; turned = turned > 0 ? -1 : 1; } } face = ease(face, turned * (young ? 26 : 20), dt, still ? 30 : 2.4);
      // playing: its eye is on the brush, and it's only a matter of time
      const want = m ? [m.at[0], m.at[1] - 0.75] : !on && near ? [near[0], near[1] - 0.7] : on ? [side * 0.5, high - 0.6] : [0, 0]; reach = reach.map((x, i) => ease(x, clamp(want[i], -1, 1), dt, 7));
      const due = manner === 'plays' && (m ? m.land < 0.3 && m.u < LAPS.flight : near && !on && left < 9); bat = ease(bat, due ? 1 : 0, dt, 6); hop = still || !due && bat < 0.02 ? 0 : hop + dt; if (hop % 1.5 < 0.4) paw = reach[0] > 0 ? 'L' : 'R'; last = m;
      heed = ease(heed, last ? (1 - last.land * 0.5) * (last.land > 0.5 ? 0.6 : 1) : on ? 0.35 : 0.9, dt, 6);
    },
    /** One whole stroke by itself, for anybody using a keyboard */
    stroke() { if (self > 0) return false; self = 1; return true; },
    get ready() { return self <= 0; }, get moth() { return last; },
    get feeling() {
      if (last) return last.land > 0.5 ? 'surprised' : last.u < LAPS.flight ? 'mischievous' : 'delighted'; if (giggle > 0.3 || shake) return 'delighted'; if (manner === 'proud' && (on || left < 3)) return 'proud'; if (manner === 'plays') return on ? (warm > 0.5 ? 'happy' : 'mischievous') : left < 9 ? 'mischievous' : 'curious';
      if (on) return warm > 0.45 || loved > 0.4 ? 'affectionate' : 'content'; return left < 3.5 ? 'happy' : 'curious';
    },
    /** 1 open, 0 shut */ get eyes() { return last || manner === 'plays' && warm < 0.6 ? 1 : on ? 1 - 0.9 * smooth(clamp(warm * 1.5 + loved * 0.5, 0, 1)) : 1; },
    get wiggle() { return still ? 0 : giggle * 0.8 * pace; },
    /** how far round it has turned, in degrees, and how far off the ground it is, in its own heights */
    get round() { return face + (shake ? Math.sin(shake * 26) * 12 * Math.sin(shake / 1.1 * Math.PI) * big : 0); },
    get up() { if (!hop) return 0; const u = hop % 1.5; return bump(u, 0.55, 0.95) * smooth(bat) * (young ? 0.13 : 0.09); },
    get speaks() { const key = last ? (last.land > 0.5 ? 'landed' : 'moth') : on ? (giggle > 0.4 ? 'giggle' : on) : ''; if (key) told = key; return told; },
    /** What it does over its usual pose, for carrying.js's `settled`: bone -> a turn */
    hold() {
      const turn = {}, add = (b, x, y = 0, z = 0) => { const q = turn[b] ||= [0, 0, 0]; q[0] += x; q[1] += y; q[2] += z; }, s = Math.sin, both = (b, x, y, z) => { add(b + '.L', x, y, z); add(b + '.R', x, -y, -z); };
      const body = Math.max(k.side, k.tummy * 0.5, k.tail * 0.6), into = side * (giggle > 0.3 ? -0.8 : 1), breath = s(t * 2.1), rub = s(t * 5.2) * pace, calm = manner === 'plays' ? 0.55 : 1, much = big * calm;
      // over toward the bristles, and pressing back against them
      add('hips', 0, 0, -into * W.roll * (body * 0.75 + k.ear * 0.25) * much); add('chest', -k.tummy * 5 * much, 0, -into * W.roll * (body * 0.4 + k.cheek * 0.35) * much);
      add('head', -W.rise * (k.crown * 0.8 + k.cheek * 0.45) * much + rub * 1.6 * (k.crown + k.cheek) * much, into * (k.cheek * 9 - k.side * 5) * much, -into * W.tip * (k.cheek + k.ear * 0.9 + k.crown * 0.35) * much + rub * 1.4 * k.ear);
      // its chin comes up off its chest for the brush, if it's a fox, and its back feet go, if it's a bear
      if (family === 'fox') add('head', -k.tummy * 15 * much); if (family === 'bear') { const go = (k.tummy + k.side * 0.6) * pace * (still ? 0 : 1); add(into > 0 ? 'hindUpr.L' : 'hindUpr.R', s(t * 19) * 9 * go * smooth(warm * 3)); both('frontUpr', -14 * k.tummy * much, 0, 12 * k.tummy * much); }
      if (family === 'bunny') { add('chest', warm * 7 * much); add('head', warm * 4 * much + (still ? 0 : s(t * 31) * 0.7 * smooth(warm * 1.6) * (on ? 1 : 0))); }
      if (family === 'axolotl') both('frontUpr', -8 * k.tummy * much, 0, (16 * k.tummy + 9 * k.side) * much);
      // ears lie back under it, one at a time, and go loose altogether as it settles. Frills open
      const melt = warm * (manner === 'melts' ? 1 : 0.5); for (const [side_, m] of [['L', 1], ['R', -1]]) {
        const mine = k.ear * clamp(0.5 + side * m, 0, 1) + k.crown * 0.55, flat = (mine + melt * 0.5) * W.ears * big;
        if (family === 'axolotl') for (const i of [1, 2, 3]) add(`frill${i}.${side_}`, 0, 0, -m * (s(t * 3.1 + i * 0.9) * 5 * (mine + 0.25) * big + flat * (i - 2) * 0.5)); else { add('ear1.' + side_, -flat * 0.8 + rub * 2 * mine, 0, -m * flat * 0.6); if (family === 'bunny' && young) add('ear2.' + side_, -flat * 0.4); }
      }
      const waves = family === 'fox' ? 6 : 2; for (let i = 1; i <= waves; i++) add('tail' + i, 0, s(t * (family === 'fox' ? 3.4 : 5) - i * 0.6) * W.tail * (0.15 + pace * 0.4 + k.tail * 0.5) * (i === 1 ? 0.8 : 0.5) * big);
      // how it takes it
      if (manner === 'melts') { add('head', melt * 5 * big, 0, s(t * 0.9) * 2 * melt); add('chest', melt * 4 * big); }
      if (manner === 'proud') { const p = on || left < 3 ? 1 : 0.3; add('chest', -5 * p * big); add('head', -6 * p * big, 0, breath); }
      if (giggle > 0.02) { const g = giggle * big; add('hips', 0, s(t * 21) * 3 * g, s(t * 17) * 3 * g); add('head', 5 * g, 0, s(t * 15) * 5 * g); both('frontUpr', -10 * g, 0, -10 * g); }
      if (manner === 'plays') {
        add('head', -reach[1] * 26 * heed * (still ? 0.6 : 1), reach[0] * 34 * heed * (still ? 0.6 : 1));
        if (bat > 0.02 && !still) { const u = hop % 1.5, up = bump(u, 0.45, 1.05) * bat, crouch = bump(u, 0.1, 0.6) * bat; add('frontUpr.' + paw, -78 * up, 0, reach[0] * 14 * up); add('chest', crouch * 8 - up * 8); add('hips', -crouch * 3); add('tail1', 0, s(t * 12) * 9 * crouch); }
      }
      return { turn: Object.fromEntries(Object.entries(turn).map(([b, q]) => [b, euler(...q.map(x => x * Math.PI / 180))])) };
    },
  };
}
