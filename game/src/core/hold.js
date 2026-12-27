// The camera keeps hold of someone, and looks round from a bench (build plan 2.4; D-089, D-106). Sums only: where to stand so whoever you tapped stays in the
// picture, which side is clear, and how the view goes round a seat. core/game.js says who's held and when it lets go.
import { v, rotate, tangent, clamp, smooth } from './math.js';
import { inTheWay } from './movement.js';

export const HOLD = {
  near: 5.6,        // it takes hold once you're this close. Until then the view only turns their way
  far: 7.2,         // and lets go when you've walked this far off
  most: 9,          // the furthest it stands back to keep you both in
  wide: 0.2,        // half of what an upright phone sees across, for each metre back (core/lens.js, wide)
};
export const STEADY = { low: 0.12, high: 0.85, rest: 0.8, drift: 0.7 };      // how far down and up it tilts; seconds of walking before it comes round behind you, and how fast

// Things that could hide a face: posts with round ends, { a, b, r }, a and b being the two ends
const between = (p, q, a, b) => {      // how close two straight lines come, both only as long as they are
  const d1 = v.sub(q, p), d2 = v.sub(b, a), r = v.sub(p, a), A = v.dot(d1, d1) || 1e-9, E = v.dot(d2, d2), f = v.dot(d2, r), c = v.dot(d1, r);
  let s, t; if (E < 1e-9) { t = 0; s = clamp(-c / A, 0, 1); } else {
    const B = v.dot(d1, d2), D = A * E - B * B; s = D > 1e-9 ? clamp((B * f - c * E) / D, 0, 1) : 0; t = (B * s + f) / E;
    if (t < 0) { t = 0; s = clamp(-c / A, 0, 1); } else if (t > 1) { t = 1; s = clamp((B - c) / A, 0, 1); }
  }
  return v.len(v.sub(v.add(p, v.mul(d1, s)), v.add(a, v.mul(d2, t))));
};
/** Is any of these between the eye and a face? spare: room to leave as well */
export const hidden = (eye, faces, things, spare = 0) => faces.some(f => things.some(t => between(eye, f, t.a, t.b) < t.r + spare));

/** How far round to go, the shorter way, for a clear look. at(turn) gives the eye. 0: it's clear already, or nowhere is */
export function clearTurn(at, faces, things, { most = 2.4, spare = 0.07 } = {}) {
  for (let i = 0; i * 0.08 <= most; i++) for (const s of i ? [1, -1] : [1]) { const eye = at(s * i * 0.08); if (!inTheWay(eye) && !hidden(eye, faces, things, spare)) return s * i * 0.08; }
  return 0;
}

/** The view on whoever's held. who: { aim, base }: the middle of them and how far off suits them. you: your middle. cam: { heading, pitch, zoom, wide }, zoom 1 being as it comes and
 *  wide half of what the picture takes in across, for each metre back. It stands back, and looks a little your way, so you're both in it. */
export function holdPose(who, you, cam) {
  const wide = cam.wide || HOLD.wide, u = v.norm(who.aim), flat = v.sub(you, v.mul(u, v.dot(you, u))), h0 = tangent(cam.heading, u);
  const look = turn => {
    const h = rotate(h0, u, turn), right = v.cross(h, u), across = v.dot(flat, right), toward = -v.dot(flat, h);
    const d = Math.max(1.3, Math.min(HOLD.most, Math.max(who.base, (Math.abs(across) * 0.58 + 0.4) / wide, toward + 2.8)) * cam.zoom);
    const over = Math.sign(across) * Math.min(Math.abs(across) * 0.42, Math.max(0, d * wide - 0.45));      // never so far your way that they'd be out of it
    const target = v.add(who.aim, v.mul(right, over));
    return { pos: v.add(target, v.add(v.mul(h, -Math.cos(cam.pitch) * d), v.mul(u, Math.sin(cam.pitch) * d))), target, up: u };
  };
  let pose = look(0); for (let i = 1; i <= 12 && inTheWay(pose.pos); i++) pose = look(Math.ceil(i / 2) * 0.26 * (i % 2 ? 1 : -1));
  return { ...pose, look };
}

// ---------- round a seat ----------
export const SEAT = { low: 0.17, high: 0.95, front: 0.27, wider: 1.22, near: 0.5, back: 1.3, stick: [1.5, 0.6] };      // low keeps it over the reeds and well clear of the water. wider: how much further back it goes to fit you all in from the water. stick: how fast the stick turns it
export const seated = () => ({ turn: 0, tilt: 0, zoom: 1 });
/** open: the view a seat opens with, { pos, target, up }. middle: between the faces of whoever's on it. view: seated(). Untouched, it's the opening view exactly.
 *  Turned, it goes round the two of you, and looks at your faces instead of past them. */
export function seatPose(open, middle, view) {
  const u = v.norm(open.up), off = v.sub(open.pos, middle), y = v.dot(off, u), flat = v.sub(off, v.mul(u, y)), far = v.len(off), high = Math.asin(y / far);
  const round = smooth(Math.min(1, Math.abs(Math.atan2(Math.sin(view.turn), Math.cos(view.turn))) / 1.3)), k = Math.max(round, smooth(clamp((1 - view.zoom) / 0.35, 0, 1)));
  const pitch = clamp(high + (SEAT.front - high) * round + view.tilt, SEAT.low, Math.max(SEAT.high, high)), d = far * view.zoom * (1 + (SEAT.wider - 1) * round), out = rotate(v.norm(flat), u, view.turn);
  return { pos: v.add(middle, v.add(v.mul(out, Math.cos(pitch) * d), v.mul(u, Math.sin(pitch) * d))), target: v.lerp(open.target, v.sub(middle, v.mul(u, 0.12)), k), up: u, pitch, high: high + (SEAT.front - high) * round };
}
