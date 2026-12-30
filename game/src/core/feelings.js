// Which of its fourteen faces a little one makes, and why (game-design.md, "Reasons to show off", part one). A face
// always answers something in the garden, lasts a few seconds, and then it's calm again. The bear was the first to have
// them (D-095), then the fox (D-096); then the bunny and axolotl (04B).
// No engine and no game rules: the garden says what's going on, and this says how it feels about it.
export const FEELS = ['bear', 'fox', 'bunny', 'axolotl'];
export const admiration = before => before < 2 ? 'bashful' : 'proud';
const between = (x, a, b) => x != null && x >= a && x < b;

// its own face for each habit, at t seconds in; done: you've answered it
export function habitFace(kind, t, done) {
  switch (kind) {
    case 'showoff': return done && t > 0.75 ? 'delighted' : 'proud';
    case 'circles': return done ? (t > 2.4 ? 'content' : 'determined') : t % 9 < 7.2 ? 'determined' : 'confused';   // round and round, and it still isn't right
    case 'chatter': return t % (done ? 1.5 : 3.2) > 0.65 ? 'happy' : 'curious';
    case 'preen': return done ? 'proud' : 'content';
    case 'pounce': return done ? (t > 0.5 ? 'delighted' : 'mischievous') : t % 2.6 < 1.6 ? 'mischievous' : 'confused';   // after its tail, then dizzy
    case 'tiptoe': return done && t > 1.2 ? 'content' : 'curious';
    case 'stillness': return done && t > 2.2 ? 'surprised' : 'determined';
    case 'zoomies': return done && t > 2 ? 'affectionate' : 'delighted';
    case 'staring': return !done || t < 0.8 ? 'curious' : t < 2 ? 'surprised' : 'happy';
    case 'digging': return done && t > 2.3 ? 'proud' : 'determined';
    default: return null;
  }
}

// s: mode, t (now), habit { kind, t, done }, admired { t, before }, and how long ago things happened, in seconds, or null:
// woke, croak (the frog, close by), ate (its last bite), snag (the Angler's line came up empty), beside (you sat down
// by it), spot (settled at its favourite place). eating and sniffing are true while it does them.
export function feeling(s) {
  if (s.mode === 'quirk') return s.habit ? habitFace(s.habit.kind, s.habit.t, s.habit.done) : null;
  if (s.mode === 'admire') return admiration(s.admired.before);   // shy of being looked at, until it's used to you
  if (s.mode === 'waking' || !['follow', 'bench', 'garden', 'favourite', 'apple', 'lead', 'fetch', 'knitting', 'hollow'].includes(s.mode)) return null;
  if (between(s.croak, 0, 1.3)) return 'surprised';
  if (between(s.croak, 1.3, 3.8)) return 'confused';   // where did that come from?
  if (between(s.snag, 0, 4.5)) return 'upset';   // a small pout, on the Angler's behalf
  if (s.eating) return 'happy';
  if (between(s.ate, 0, 6)) return 'content';
  if (s.sniffing || s.mode === 'knitting' || (s.mode === 'lead' && s.lead < 5)) return 'curious';
  if (between(s.woke, 0, 3)) return 'happy';
  if (s.beside != null) return s.beside < 6 ? 'content' : between(s.beside % 26, 6, 12) ? 'affectionate' : null;
  if (s.mode === 'hollow') return between(s.spot, 0.5, 6) ? 'content' : null;
  if (s.mode === 'favourite') return between(s.spot, 5, 9) ? 'content' : null;
  return null;
}
