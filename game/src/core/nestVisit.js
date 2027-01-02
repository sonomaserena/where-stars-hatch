// The evening Mrs. Birdsong asks you in (D-101, D-156). She goes in first, then you, then the little one, and the door closes. The camera stays
// outside with the lit window until you come out again. She stays in for the night. No room is ever shown, and there's never a shadow on the glass.
// Engine-free: game.js runs it, and render/nest.js draws the door, the window, the smoke and her boots from `moment`.
import { v, tangent, basisQuat } from './math.js';
import { RADIUS, NEST, dist, groundRise, upright, WALK_SPEED, WALK_RATE } from './world.js';
import { STEP } from './nest.js';
import { place } from './mesh.js';
import { toward, turnToward } from './movement.js';
import { BIRDSONG } from './content.js';

export const GAP = 3;             // evenings from one asking to the next
export const INSIDE = 25;         // seconds you're in there, unless you say goodnight sooner
const TURN = 14 * Math.PI / 180;  // the door is a little to the right of the house's middle (render/nest.js)
const PACE = 0.95;                // how fast you walk in: you're a guest

/** A spot straight out from the door, so many metres from the middle of the house. Under 1.9 is behind the curtain. */
export const fromDoor = m => NEST.at(Math.sin(TURN) * m, Math.cos(TURN) * m);
export const GONE = 1.6;
/** Where her walk stops while the door opens, and where it ends. */
export const HER_WAY = [fromDoor(3.4), fromDoor(GONE)];
/** The floor is as high as the doorstep all the way through the door. The ground under the house isn't. */
export function floorRise(p) { if (!NEST.near(p)) return groundRise(p); const [x, z, , t] = NEST.local(p); return Math.hypot(x, z) < 2.4 ? t - RADIUS + STEP : groundRise(p); }
/** From the window's side, so her chairs and the telescope don't stand in front of the door. */
export const VIEW = { pos: place(NEST.frame, -2.5, 1.55, 8.9), target: place(NEST.frame, 0.35, 1.0, 1.9), up: NEST.n };

/** Whether she might ask tonight: she knows you from another evening, and she hasn't asked in the last few. */
export const asksTonight = garden => { const m = garden.birdsong; return !!m.met && (!m.nestAsked || garden.visits - m.nestAsked >= GAP); };

/** player and hatch: game.js's own, moved from here while it lasts. clip: sets how you move. */
export function createNestVisit({ player, hatch, birdsong, emit, clip, name }) {
  let S = null; const sticky = { you: false, little: false };      // the marmalade (marmalade.js). It lasts the evening: nothing here wipes it off, and the next time the garden opens you're both clean
  const L = BIRDSONG.nest, walker = (w, way, go) => ({ w, way, go });
  // one person along their way, a step at a time. Gives whether they're there
  function step(a, speed, dt) {
    while (a.way.length && dist(a.w.n, a.way[0]) < 0.06) a.way.shift();
    if (!a.way.length) return true;
    turnToward(a.w, toward(a.w, a.way[0]), dt * 8); const f = a.w.f; a.w.n = v.norm(v.lerp(a.w.n, a.way[0], Math.min(1, speed * dt / dist(a.w.n, a.way[0])))); a.w.f = tangent(f, a.w.n); return false;      // not walk(): the house is in the way, and that's where they're going
  }
  function you(dt) { const there = step(S.you, PACE, dt); player.speed = there ? 0 : PACE; if (there) clip('Idle'); else clip('Walk', WALK_RATE * PACE / WALK_SPEED); player.lift += (floorRise(player.w.n) - player.lift) * Math.min(1, dt * 12); return there; }
  function little(dt, still) {
    if (!S.little) return true; const h = hatch, there = step(S.little, PACE * 1.05, dt);
    h.speed = there ? 0 : PACE; h.hop = there ? 0 : 1; if (!there) h.hopT += dt * (3.2 + PACE * 1.3); h.bounce = there ? 0 : Math.abs(Math.sin(h.hopT)) * 0.09 * (still ? 0.35 : 1); h.lift = floorRise(h.w.n) + h.bounce; return there;
  }
  // the kettle and the spoon (platform/audio.js), heard from out here
  const heard = L.outside.filter(o => o.sound).map(o => ({ name: o.sound, at: o.at + (o.after || 0) })), sounds = what => { for (const { name } of heard) emit('sound', { name, ...what }); };
  const face = (w, n, dt) => { if (dist(w.n, n) > 0.1) turnToward(w, toward(w, n), dt * 5); };
  function to(phase) { S.phase = phase; S.t = 0; }
  function comeOut() {
    to('out'); S.moment = 'goodnight'; sounds({ stop: true });
    S.you.way = [fromDoor(3.5), NEST.at(-0.3, 4.15)]; if (S.little) S.little.way = [fromDoor(3.5), NEST.at(-1.05, 4.3)];
  }
  return {
    get on() { return !!S; }, get phase() { return S?.phase || ''; }, get moment() { return S?.moment || ''; },
    get marmalade() { return sticky; },
    get youHidden() { return !!S?.youIn; }, get littleHidden() { return !!S?.littleIn; },
    /** together: the little one comes too */
    start(together) {
      const [x, z] = NEST.local(player.w.n), side = x > 0.87 ? 1 : 0, round = z > 5.6 ? [side ? NEST.at(1.5, 5.5) : NEST.at(0, 5.4)] : [];
      S = { phase: 'walk', t: 0, moment: 'out', youIn: false, littleIn: false, said: 0, rung: 0,
        you: walker(player.w, [...round, side ? NEST.at(1.3, 4.6) : NEST.at(0.1, 4.5)]), little: together ? walker(hatch.w, [side ? NEST.at(1.0, 5.35) : NEST.at(-0.35, 5.2)]) : null };
      sounds({ ready: true }); player.mode = 'nest'; player.auto = null; player.waveUntil = 0; clip('Idle');
      if (together) Object.assign(hatch, { mode: 'nest', asleep: false, still: false, lieTo: 0, lie: 0, jump: null });
      birdsong.goIn(HER_WAY, () => { S.moment = 'open'; }, () => { to('in'); S.you.way = [fromDoor(3.3), fromDoor(GONE)]; });
    },
    /** Say goodnight before the kettle's done */
    leave() { if (S?.phase === 'inside') comeOut(); },
    /** Gives true once, when you're out and it's all yours again */
    update(dt, reduced, moving = false) {
      if (!S) return false; S.t += dt;
      if (S.phase === 'walk') { if (S.t > 1.3) { if (you(dt)) face(player.w, fromDoor(2), dt); } else face(player.w, birdsong.bird.n, dt); if (S.t > 1.8 && little(dt, reduced)) face(hatch.w, fromDoor(2), dt); }
      else if (S.phase === 'in') {
        if (!S.youIn && you(dt)) S.youIn = true;
        if (S.little && !S.littleIn && S.t > 1.1) { if (!S.sent) { S.sent = true; S.little.way = [fromDoor(3.3), fromDoor(GONE)]; } if (little(dt, reduced)) S.littleIn = true; }
        if (S.youIn && (S.littleIn || !S.little)) { S.moment = 'asked'; sticky.you = true; if (S.little) sticky.little = true; to('inside'); }
      } else if (S.phase === 'inside') {
        const next = L.outside[S.said]; if (next && S.t > next.at) { S.said++; emit('caption', { text: next.text }); if (next.voice) emit('sound', { name: BIRDSONG.voice, gain: 0.8, muffled: true }); }
        const sound = heard[S.rung]; if (sound && S.t > sound.at) { S.rung++; emit('sound', { name: sound.name }); }
        if (S.t > INSIDE) comeOut();
      } else if (S.phase === 'out') {
        if (S.t < 1.1) return false;
        S.youIn = false; const there = you(dt); if (S.little && S.t > 2.2) S.littleIn = false; const both = S.t > 2.2 && little(dt, reduced);
        if (S.t > 4.4 || there) S.moment = 'asked';
        if (there && (both || !S.little)) { emit('caption', { text: S.little ? L.marmalade.both.replace('{n}', name()) : L.marmalade.you }); S.moment = 'asked'; to('back'); }
      } else if (S.phase === 'back' && (moving || S.t > 5)) {      // both of you on the grass, marmalade and all, until you move or a few seconds go by
        if (S.little) hatch.mode = 'follow'; player.mode = 'free'; S = null; return true;
      }
      return false;
    },
  };
}
export const herQuat = (n, f) => { const up = upright(n); return basisQuat(up, tangent(f, up)); };
