// How hanging hair moves (locs, box braids: build plan 2.18). Each style that hangs has a ring of small bones round the head, two to a
// place and a mark at the tip (experiments/player-yarn/hair.py). Here each pair is a short weighted string: it wants the shape it was
// made in, gives way to the ground's pull when the head tips, lags when you set off, and is kept out of the collar, the shoulders and
// the arms. Lengths are the model's own. Quaternions are [x, y, z, w]. No drawing in here.
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => add(a, b, -1), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(a[0], a[1], a[2]);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const spin = (q, v) => { const u = [q[0], q[1], q[2]], t = cross(u, v).map(x => 2 * x); return add(add(v, t, q[3]), cross(u, t)); };
const back = q => [-q[0], -q[1], -q[2], q[3]];
/** The shortest turn from one direction to another. */
export const between = (a, b) => { const c = cross(a, b), w = 1 + dot(a, b), l = Math.hypot(...c, w); return l < 1e-6 ? [1, 0, 0, 0] : [c[0] / l, c[1] / l, c[2] / l, w / l]; };

// pull: how far the ground's pull wins over the shape. spring and drag: about one and a half swings a second, and heavy enough to settle in one or two.
export const SWAY = Object.freeze({ spring: 85, drag: 11, air: 1.1, pull: 24, most: 0.95, step: 1 / 90, thick: 0.045, tries: 6, jump: 0.6 });
// what the hair can lie against: [bone, from, to, how round], each in that bone's own space. An arm lifted into it moves it all one way,
// so it never parts round the hand and closes again: ASIDE, as the head faces, for the left. The right is its mirror
export const SOLID = Object.freeze([
  ['Head', [0, 0.33, -0.035], [0, 0.33, -0.035], 0.40],
  ['Spine', [0, 0.17, 0], [0, 0.23, 0], 0.235],
  ['UpperArm.L', [-0.02, 0, 0], null, 0.12], ['UpperArm.R', [0.02, 0, 0], null, 0.12],
  ['Forearm.L', [0, 0, 0], null, 0.13], ['Forearm.R', [0, 0, 0], null, 0.13],
  ['Hand.L', [0, 0, 0], null, 0.12], ['Hand.R', [0, 0, 0], null, 0.12],
]);
// Hair that comes down past the shoulder blades (LONG: a tip lower than this from the head bone) meets the rest of the back too, and what hangs
// behind lifts straight off it, all one way, so it never parts round the spine. Shorter hair never reaches it
export const LONG = -0.28, WAIST = Object.freeze(['Spine', [0, -0.18, 0], [0, 0.28, 0], 0.34]);
export const ASIDE = [0.4, 0, -0.917];
// the next bone along, where a stretch of arm ends
export const NEXT = { 'UpperArm.L': 'Forearm.L', 'UpperArm.R': 'Forearm.R', 'Forearm.L': 'Hand.L', 'Forearm.R': 'Hand.R', 'Hand.L': 'Fingers.L', 'Hand.R': 'Fingers.R' };

/** What the hair can lie against now. bone(name, point): where a point of that bone's own space is. turn: the head's. long: createSway's. */
export const solidsFrom = (bone, turn, long = false) => [...SOLID.map(([n, a, b, r]) => [bone(n, a), b ? bone(n, b) : bone(NEXT[n], [0, 0, 0]), r, b ? null : spin(turn, n.endsWith('.L') ? ASIDE : [-ASIDE[0], ASIDE[1], ASIDE[2]])]),
  ...(long ? [[bone('Spine', WAIST[1]), bone('Spine', WAIST[2]), WAIST[3], unit(sub(bone('Spine', [0, 0, -1]), bone('Spine', [0, 0, 0]))), true]] : [])];

/** The way out of one rounded stretch, or nothing if the point is clear of it: the nearest, or along `to` if that's given. */
export function wayOut(p, [a, b, r, to], thick) {
  const ab = sub(b, a), k = Math.min(1, Math.max(0, dot(sub(p, a), ab) / (dot(ab, ab) || 1))), d = sub(p, add(a, ab, k)), l = len(d), gap = r + thick - l;
  if (gap > 0 && to) { const c = dot(d, to), g = Math.sqrt(Math.max(0, c * c - l * l + (r + thick) ** 2)) - c; return to.map(x => x * Math.min(g, 0.2)); }
  return gap > 0 && l > 1e-6 ? d.map(x => x / l * gap) : null;
}

/** chains: [{ a, b, c }], the two bones and the tip, from the head bone, as made. */
export function createSway(chains) {
  const rest = chains.map(({ a, b, c }) => ({ a, b, c, behind: c[2] < -0.1, one: len(sub(b, a)), two: len(sub(c, b)), ab: unit(sub(b, a)), bc: unit(sub(c, b)) }));
  let now = null, last = null;
  const place = (h, v) => add(h.pos, spin(h.quat, v));
  function settle(h) { now = rest.map(r => ({ p: place(h, r.b), q: place(h, r.c), v: [0, 0, 0], w: [0, 0, 0] })); last = h; }
  function keep(s, r, A, h, solid) {
    // never further from its shape than wool would go, never longer or shorter, and never inside you
    const hold = (from, to, want, long) => { let d = unit(sub(to, from)); const c = dot(d, want), m = Math.cos(SWAY.most); if (c < m) { const side = unit(sub(d, want.map(x => x * c))); d = add(want.map(x => x * m), side, Math.sin(SWAY.most)); } return add(from, d, long); };
    for (let k = 0; k < (solid.length ? SWAY.tries : 1); k++) {
      let met = false;
      for (const z of solid) {
        if (z[4] && !r.behind) continue;
        const m = wayOut(s.p, z, SWAY.thick); if (m) { s.p = add(s.p, m); met = true; }
        for (const t of [0.5, 1]) { const n = wayOut(add(s.p, sub(s.q, s.p), t), z, SWAY.thick); if (n) { met = true; s.q = add(s.q, n, t === 1 ? 1 : 1.2); if (t < 1) s.p = add(s.p, n, 0.5); } }
      }
      s.p = hold(A, s.p, spin(h.quat, r.ab), r.one); s.q = hold(s.p, s.q, spin(h.quat, r.bc), r.two); if (!met) break;
    }
  }
  /** One frame. head: { pos, quat }. solid: [[from, to, how round]], all in the same space. up: away from the ground, which on this planet
   *  depends where you are. still: no swinging, only hanging
   *  (reduced motion). Returns how to turn each pair of bones: [[first, second]]. */
  function step(dt, head, solid = [], { still = false, up: sky = [0, 1, 0] } = {}) {
    const h = head; if (!now || len(sub(h.pos, last.pos)) > SWAY.jump) settle(h);
    const was = last, up = spin(h.quat, [0, 1, 0]), pull = sub(up, sky).map(x => x * SWAY.pull);
    // a frame is cut into short steps that fill it exactly. What a very long one leaves over just carries the hair along with you
    const span = Math.min(Math.max(0, dt), 0.1), n = Math.ceil(span / SWAY.step - 1e-6), t = span / (n || 1), spare = dt > 0 ? 1 - span / dt : 1, gone = sub(h.pos, was.pos).map(x => x * spare), pace = dt > 0 ? 1 / dt : 0;
    rest.forEach((r, i) => {
      const s = now[i], A = place(h, r.a), B = place(h, r.b), C = place(h, r.c);
      if (still) { s.p = add(B, pull, 0.5 / SWAY.spring); s.q = add(C, pull, 1 / SWAY.spring); s.v = [0, 0, 0]; s.w = [0, 0, 0]; keep(s, r, A, h, solid); return; }
      s.p = add(s.p, gone); s.q = add(s.q, gone);
      if (!n) { keep(s, r, A, h, solid); return; }
      const va = sub(A, place(was, r.a)).map(x => x * pace), vb = sub(B, place(was, r.b)).map(x => x * pace), vc = sub(C, place(was, r.c)).map(x => x * pace);
      for (let k = 0; k < n; k++) {
        const old = [s.p, s.q], ahead = (n - 1 - k) * t, b = add(B, vb, -ahead - t), c = add(C, vc, -ahead - t);
        const f = (p, v, to, vto, g) => add(v, add(add(add(sub(to, p).map(x => x * SWAY.spring), sub(vto, v), SWAY.drag), v, -SWAY.air), pull, g), t);
        s.v = f(s.p, s.v, b, vb, 0.5); s.w = f(s.q, s.w, c, vc, 1); s.p = add(s.p, s.v, t); s.q = add(s.q, s.w, t);
        keep(s, r, add(A, va, -ahead), h, k === n - 1 ? solid : []);
        // what it was stopped by takes its speed, but a knock never becomes a kick
        s.v = sub(s.p, old[0]).map(x => x / t); s.w = sub(s.q, old[1]).map(x => x / t); for (const q of ['v', 'w']) { const l = len(s[q]); if (l > 6) s[q] = s[q].map(x => x * 6 / l); }
      }
    });
    last = { pos: [...h.pos], quat: [...h.quat] }; const un = back(h.quat);
    return rest.map((r, i) => { const s = now[i], d1 = unit(spin(un, sub(s.p, place(h, r.a)))), d2 = unit(spin(un, sub(s.q, s.p))), one = between(r.ab, d1); return [one, between(r.bc, spin(back(one), d2))]; });
  }
  return { step, reset: () => { now = null; }, long: chains.some(c => c.c[1] < LONG) };
}
