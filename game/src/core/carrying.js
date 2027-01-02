// Carrying them (build plan 2.16, D-122): what's in your arms, from bending down to letting go. The garden (game.js) and the cottage (rooms.js) both
// step the same one, so you can carry it in through the door. It only knows about the two of you: where you can stand is theirs to say.
// Nothing here is saved, and nothing here touches growing up (D-203): a little one tucked in from your arms has a nap, whatever its Bond Book says.
// Engine-free.
import { play, blend, slerp, euler } from './carry-clips.js';
import { v, quatMul, smooth } from './math.js';
import { WALK_SPEED, WALK_RATE } from './world.js';
import { SIZE } from './you.js';

// you walk gently with your arms full, in step with the ground the same as ever. It nods off after a while on the move: a stretch of quiet walking, or
// several short ones
export const GENTLE = 0.72, LULL = { from: 11, asleep: 21 };
const MIXED = 0.28, PACED = 0.8;      // how long one movement takes to become the next, and how fast your walk was playing when the walk was posed
const AIR = 4;      // how far off the ground its felt thinks it is, in your arms. On the ground it flattens where it sits

/** clips: one little one's movements (carry-clips.js). still: reduced motion, with its own quiet versions. big: it's a Budling, and too heavy */
export function createCarry({ hold, clips }, { still = false, big = false } = {}) {
  const named = n => clips[still && clips[n + '.calm'] ? n + '.calm' : n];
  let phase = big ? 'try' : 'pickup', t = 0, was = null, mix = 1, f = play(named(phase), 0), weight = 0, until = Infinity, moving = false, gone = 0, air = 0, slow = false;
  const to = (next, name = next) => { was = f; mix = 0; phase = next; t = 0; now = named(name); };
  let now = named(phase);
  const C = {
    hold, big, get phase() { return phase; }, get f() { return f; }, get t() { return t; }, get weight() { return smooth(weight); }, get walking() { return moving; },
    /** 0 awake, 1 fast asleep */ get drowse() { return smooth((gone - LULL.from) / (LULL.asleep - LULL.from)); }, get asleep() { return gone >= LULL.asleep; }, get lulled() { return gone > LULL.from; },
    lull(seconds) { gone += seconds; }, get air() { return air; }, calm(on) { still = on; },
    /** Back down onto the ground. */
    down() { if (phase !== 'held') return false; to('putdown'); until = Infinity; moving = false; return true; },
    /** Down onto something: let go as it reaches that height (metres). */
    lower(height) { if (!C.down()) return false; const c = now, i = c.at.findIndex((p, k) => c.at.slice(k).every(q => q[1] * SIZE <= height + 1e-3)); until = Math.max(0, i) / (c.at.length - 1) * c.long; return true; },
    step(dt, speed = 0) {
      if (phase === 'gone') return f;
      const walks = phase === 'held' && speed > 0.05; if (phase === 'held' && walks !== moving) { moving = walks; to('held', walks ? 'walk' : 'hold'); }
      t += walks ? dt * WALK_RATE * Math.max(0.5, speed / WALK_SPEED) / PACED : dt; if (walks) gone += dt;
      const end = Math.min(until, now.long), over = !now.loop && t >= end;
      let next = play(now, now.loop ? t : Math.min(t, end)); if (was && mix < 1) { mix = Math.min(1, mix + dt / MIXED); next = blend(was, next, smooth(mix)); } f = next;
      // your own clip gives way to it at the start and comes back at the end, from wherever your hands are. Letting go of a bed takes a little longer
      weight = phase === 'letgo' ? Math.max(0, weight - dt / (slow ? 0.75 : MIXED)) : Math.min(1, weight + dt / MIXED); air = AIR * Math.min(1, Math.max(f.k, f.at[1] * 6));
      if (phase === 'pickup' && over) { moving = false; to('held', 'hold'); } else if (phase === 'letgo') { if (weight <= 0) phase = 'gone'; } else if (over && phase !== 'held') { slow = until < now.long; phase = 'letgo'; }
      return f;
    },
  };
  return C;
}

const turned = ([x, y, z, w], p) => { const u = [x, y, z], c = v.cross(u, p), d = v.cross(u, c); return v.add(p, v.add(v.mul(c, 2 * w), v.mul(d, 2))); };
/** Where the little one is, from where you are: pos and quat are yours */
export const inArms = (f, pos, quat) => ({ pos: v.add(pos, turned(quat, v.mul(f.at, SIZE))), quat: quatMul(quat, f.turn) });
/** How far ahead of you it waits to be picked up, in metres */
export const reachOf = set => (set.clips.pickup || set.clips.try).at[0][2] * SIZE;

const D = Math.PI / 180, part = q => !q ? [0, 0, 0, 1] : q.length === 4 ? q : euler(...q.map(a => a * D));
const FACE = /^(head|nose|ear|frill)/;
/** Whose chin rests in your hand, and how much quieter that keeps their head */
export const CHIN = { fox: 0.9 };
/** The moment the studio fitted your hands to (experiments/carrying/dump.mjs): five seconds into sitting, not turning, with the tail as it was made */
export const AS_FITTED = Object.freeze({ t: 5, eyes: 1, ears: [0, 0], wiggle: 0 });
/** Settles a little one's own pose (creaturePose) into your arms, k of the way. Its head, ears and breath stay its own. plain: its pose AS_FITTED, which the
 *  rest of it comes to (and its head by `chin`, for one whose chin is in your hand), because a tail that sways or a body that leans to look slides out from under your hands */
export function settled(pose, plain, hold, k, chin = 0) {
  const out = { ...pose, turns: { ...pose.turns }, spins: { ...(pose.spins || {}) }, shifts: { ...(pose.shifts || {}) }, sizes: { ...(pose.sizes || {}) } };
  const held = new Set([...Object.keys(hold.turn || {}), ...Object.keys(hold.looks || {})]), toward = (a, b, none) => (a || none).map((x, i) => x + ((b || none)[i] - x) * k);
  if (plain) for (const [part, none] of [['turns', [0, 0, 0]], ['shifts', [0, 0, 0]], ['sizes', [1, 1, 1]]]) for (const b of new Set([...Object.keys(pose[part] || {}), ...Object.keys(plain[part] || {})])) if (!FACE.test(b)) out[part][b] = toward(pose[part]?.[b], plain[part]?.[b], none); else if (b === 'head' && chin) out[part][b] = (pose[part]?.[b] || none).map((x, i) => x + ((plain[part]?.[b] || none)[i] - x) * k * chin);
  if (plain) { const turned = (p, b) => p.spins?.[b] || euler(...(p.turns[b] || [0, 0, 0])); for (const b of new Set([...Object.keys(pose.spins || {}), ...Object.keys(plain.spins || {})])) { const much = !FACE.test(b) ? k : b === 'head' ? k * chin : 0; if (much) out.spins[b] = slerp(turned(pose, b), turned(plain, b), much); } }
  for (const b of held) {
    const [x, y, z] = out.turns[b] || [0, 0, 0]; out.spins[b] = quatMul(out.spins[b] || euler(x, y, z), slerp(part(hold.looks?.[b]), part(hold.turn?.[b]), k));
  }
  for (const b in hold.shift || {}) out.shifts[b] = (out.shifts[b] || [0, 0, 0]).map((a, i) => a + hold.shift[b][i] * k);
  for (const b in hold.size || {}) out.sizes[b] = (out.sizes[b] || [1, 1, 1]).map((a, i) => a * (1 + (hold.size[b][i] - 1) * k));
  return out;
}
/** What your hanging hair can lie against while it's in your arms: stretches between two of its bones, and how thick. */
export const HAIR_MEETS = {
  fox: [['tail6', 'tail4', 0.10], ['tail4', 'tail2', 0.11], ['tail2', 'chest', 0.12], ['chest', 'head', 0.12], ['head', 'nose', 0.20]],
  bunny: [['head', 'nose', 0.21], ['head', 'ear1.L', 0.17], ['head', 'ear1.R', 0.17], ['hips', 'head', 0.15]],
};
/** 0 to 1: how much of its own small shade it still has under it */
export const shadeUnder = f => Math.max(0, 1 - Math.max(0, f.at[1]) * 9) * (1 - f.k);
