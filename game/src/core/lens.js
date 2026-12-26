// Photo mode's lens and film, and Look Closer's portrait studio (D-136, design/camera-interior.md). Everything here is arithmetic: which way
// to point, how far off to stand, what's in focus, what a film does to a colour, how big a picture may be. The drawing is render/lens.js.
import { v } from './math.js';

/** How wide each lens sees, top to bottom, in degrees. A portrait lens is narrow, so a face keeps its own shape close to. */
export const LENS = { wide: 50, everyday: 41, portrait: 32 };
const half = deg => Math.tan(deg * Math.PI / 360), clamp = (x, a, b) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k;

// ---------- film ----------
// Each film is a small push, never a mask: gain on the shadows and on the lights (red, green, blue), how much colour it keeps (keep), how much
// brighter small warm lights get (lamps) and how much of their own colour they're let keep (spare), how far black is lifted (lift), and grain. render/lens.js does the same sum
export const FILMS = {
  storybook: { name: 'Storybook', shade: [1.02, 1.0, 0.985], light: [1.02, 1.003, 0.965], keep: 1.03, lamps: 0, spare: 0, lift: 0, grain: 0 },
  hearthlight: { name: 'Hearthlight', shade: [1.15, 0.985, 0.81], light: [1.08, 1.005, 0.85], keep: 1.045, lamps: 0.05, spare: 0, lift: 0.012, grain: 0 },
  starlight: { name: 'Starlight', shade: [0.96, 0.92, 1.13], light: [0.985, 0.98, 1.05], keep: 0.98, lamps: 0.16, spare: 1, lift: 0.008, grain: 0 },
  stopmotion: { name: 'Stop-Motion Film', shade: [1.035, 1.0, 0.965], light: [1.015, 1.0, 0.95], keep: 0.80, lamps: 0, spare: 0, lift: 0.028, grain: 0.03 },
};
export const STRENGTH = 0.7;      // where the slider starts
const step01 = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/** What a film does to one colour, each part 0 to 1 as it is on the screen. k: how strong */
export function develop(c, film, k = 1) {
  const F = typeof film === 'string' ? FILMS[film] : film, grey = x => x[0] * 0.299 + x[1] * 0.587 + x[2] * 0.114, L = grey(c), t = step01(0.08, 0.85, L);
  const warm = step01(0.12, 0.45, c[0] - c[2]) * step01(0.45, 0.85, L);
  return c.map((x, i) => { let y = mix(L, x, F.keep) * mix(mix(F.shade[i], F.light[i], t), 1, warm * F.spare); y *= 1 + F.lamps * warm; y = F.lift + y * (1 - F.lift); return clamp(mix(x, y, k), 0, 1); });
}

// ---------- the lens ----------
/** The lens the game is played through (D-138). It stands back as it narrows, so what it's pointed at stays the same size. k: 0 wide, 1 everyday */
export function everyday(pose, k = 1) { const t = mix(half(LENS.wide), half(LENS.everyday), k); return { ...pose, pos: v.add(pose.target, v.mul(v.sub(pose.pos, pose.target), half(LENS.wide) / t)), fov: 2 * Math.atan(t) * 180 / Math.PI }; }
/** The same camera with a narrower lens. It stays where it's standing and only turns, never so far that it sees past the edges of the wide
 *  picture, so a wall or a hedge that wasn't in the way can't be. toward: a place to point at, or a held aim [x, y]. k: 0 wide, 1 portrait */
export function throughLens(pose, toward, aspect, k) {
  const now = pose.fov || LENS.wide, fov = 2 * Math.atan(mix(half(now), half(LENS.portrait), k)) * 180 / Math.PI; if (k <= 0) return { ...pose, fov: now, aim: [0, 0] };
  const f = v.norm(v.sub(pose.target, pose.pos)), r = v.norm(v.cross(f, pose.up)), u = v.cross(r, f), t = half(now), room = 1 - half(fov) / t;
  let aim = toward?.length === 2 ? toward : [0, 0];
  if (toward?.length === 3) { const d = v.sub(toward, pose.pos), z = v.dot(d, f); if (z > 0.1) aim = [v.dot(d, r) / (z * t * aspect), v.dot(d, u) / (z * t)]; }
  aim = aim.map(x => clamp(x, -room, room));
  const way = v.norm(v.add(f, v.add(v.mul(r, aim[0] * t * aspect), v.mul(u, aim[1] * t))));
  return { pos: pose.pos, target: v.add(pose.pos, way), up: pose.up, fov, aim };
}

// ---------- what to set out when Photo mode opens (D-137) ----------
/** Chosen once, by who's in the picture. One person with room round them gets the portrait lens and a soft garden. Two of you, or a wide view, stay
 *  whole and sharp, so nobody's cut off or blurred. who: [{ id, at, up, tall, r }], at being their middle. 
 *  ground: how far the ground is from the planet's middle. Gives { portrait, focus, id } */
export const ALONE = { seen: 0.09, big: 0.2, air: 0.96 };
export function setting(pose, aspect, who, ground = 0) {
  // somebody round the far side of the little planet isn't in the picture, however near they'd be in a straight line
  const over = w => { const head = v.add(w.at, v.mul(w.up, w.tall * 0.4)), d = v.sub(head, pose.pos), k = Math.min(1, Math.max(0, -v.dot(pose.pos, d) / v.dot(d, d))); return v.len(v.add(pose.pos, v.mul(d, k))) > ground; };
  const look = (p, fov) => { const f = v.norm(v.sub(pose.target, pose.pos)), way = v.norm(v.sub(p.target || pose.target, pose.pos)), r = v.norm(v.cross(way, pose.up)), u = v.cross(r, way), t = half(fov); return q => { const d = v.sub(q, pose.pos), z = v.dot(d, way); return [v.dot(d, r) / (z * t * aspect), v.dot(d, u) / (z * t), z, v.dot(f, way)]; }; };
  const wide = look(pose, pose.fov || LENS.wide), t = half(pose.fov || LENS.wide), seen = who.filter(over).map(w => { const [x, y, z] = wide(w.at); return { w, z, x, y, size: w.tall / (2 * z * t), rx: w.r / (z * t * aspect), ry: w.tall / 2 / (z * t) }; }).filter(s => s.z > 0.3 && Math.abs(s.x) - s.rx < 1 && Math.abs(s.y) - s.ry < 1 && s.size > ALONE.seen);
  if (seen.length !== 1 || seen[0].size < ALONE.big) return { portrait: false, focus: false, id: null };
  const { w } = seen[0], near = throughLens(pose, w.at, aspect, 1), see = look(near, near.fov), whole = [1, -1].every(k => Math.abs(see(v.add(w.at, v.mul(w.up, k * w.tall / 2)))[1]) < ALONE.air) && [1, -1].every(k => Math.abs(see(v.add(w.at, v.mul(v.norm(v.cross(v.sub(w.at, pose.pos), w.up)), k * w.r)))[0]) < ALONE.air);
  return { portrait: whole, focus: true, id: w.id };
}

// ---------- focus ----------
/** Miniature Focus: what's sharp, and how quickly it goes soft either side. open: the blur's width, as a share of the picture's height, for
 *  something very far behind a subject a metre away. most: it never gets wider than this. Quiet on purpose: the stitches are the picture.
 *  past far metres a real lens would have everything sharp, and the open cottage would lose its look of a dollhouse, so there it softens over the
 *  same few steps of floor however far back you stand */
export const FOCUS = { open: 0.034, most: 0.0095, crisp: 0.30, far: 4.3 };
export function focusOn(metres, fov, crisp = FOCUS.crisp) {
  const f = Math.max(0.25, metres), zoomed = half(LENS.wide) / half(fov);
  return { at: f, crisp: Math.min(crisp, f * 0.3) + Math.max(0, f - FOCUS.far) * 0.06, open: FOCUS.open * zoomed / FOCUS.most * Math.max(1 / f, f / FOCUS.far ** 2), most: FOCUS.most };
}
/** How soft something that far off is: 0 sharp, 1 as soft as it goes; less than 0 is in front of the subject */
export function softness(metres, F) { const x = metres - F.at; return clamp(Math.sign(x) * Math.max(0, Math.abs(x) - F.crisp) / metres * F.open, -1, 1); }

// ---------- the tripod's light ----------
/** On the tripod the evening's light stays as it was, so a recording doesn't darken as the hour goes by. Off it, the light catches up gently. */
export function createExposure() {
  let held = null, back = 0;
  const hex = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(mix(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), k)).toString(16).padStart(2, '0')).join('');
  const blend = (a, b, k) => (typeof b === 'number' ? mix(a, b, k) : Array.isArray(b) ? b.map((x, i) => blend(a[i], x, k)) : typeof b === 'string' && b[0] === '#' ? hex(a, b, k) : b);
  return {
    /** sky, dir: what the evening says now. Gives what to draw with */
    step(sky, dir, on, dt) {
      if (on) { held ||= { sky, dir }; back = 1; return held; }
      if (!held) return { sky, dir }; back -= dt / 1.6; if (back <= 0) { held = null; return { sky, dir }; }
      const k = step01(0, 1, 1 - back), S = {}; for (const n in sky) S[n] = n === 'hour' ? sky[n] : blend(held.sky[n], sky[n], k);
      return { sky: S, dir: v.norm(blend(held.dir, dir, k)) };
    },
    drop() { held = null; back = 0; },
  };
}

// ---------- Look Closer's portrait studio ----------
/** Who's on the rug, as rings: how far out they reach at each height. points: [height, distance from their middle]. Turning them can't change it. */
export function rings(points, n = 18) {
  let lo = Infinity, hi = -Infinity; for (const [y] of points) { if (y < lo) lo = y; if (y > hi) hi = y; }
  if (!(hi > lo)) return null; const out = Array(n).fill(0); for (const [y, r] of points) { const i = Math.min(n - 1, Math.floor((y - lo) / (hi - lo) * n)); if (r > out[i]) out[i] = r; }
  return { lo, hi, out };
}
/** The smallest rings that hold both, so somebody who waves is still all in the picture. */
export function around(a, b) {
  if (!a || !b) return a || b; const pts = []; for (const R of [a, b]) R.out.forEach((r, i) => { const s = (R.hi - R.lo) / R.out.length; pts.push([R.lo + i * s, r], [R.lo + (i + 1) * s - 1e-9, r]); });
  return rings(pts, a.out.length);
}
/** What's sharp in a portrait: the whole face, from the nose to the back of the head, however close you've gone. Only the rug's far edge goes soft */
export function studioFocus(away, face, fov = LENS.portrait) { const F = focusOn(away - face.out * 0.5, fov); return { ...F, crisp: Math.max(0.26, face.tall * 0.6) }; }
export const STUDIO = { tilt: 0.155, air: 0.94, detail: 0.5 };      // looking down a little, a little air round them, and how much of a face the closest view takes in
/** Where the camera stands.
 *  who: rings. face: { at, tall, out }: how high the face is, how much height to show, how far forward it comes. part: [left, top, right, bottom]
 *  of the screen that's free for them, 0 to 1. zoom: 0 all of them, 1 the face, 2 a few stitches. lift: metres up or down from there.
 *  Gives { pos, target, up, fov, shift, away } round their feet at [0, 0, 0], facing you along +z */
export function studio({ who, face, part, aspect, zoom = 0, lift = 0 }) {
  const t = half(LENS.portrait), hx = (part[2] - part[0]) * STUDIO.air * t * aspect, hy = (part[3] - part[1]) * STUDIO.air * t, c = Math.cos(STUDIO.tilt), s = Math.sin(STUDIO.tilt), pts = [];
  const n = who.out.length, tall = (who.hi - who.lo) / n;
  who.out.forEach((r, i) => { if (r > 0) for (const y of [who.lo + i * tall, who.lo + (i + 1) * tall]) for (let a = 0; a < 8; a++) pts.push([r * Math.sin(a * Math.PI / 4), y, r * Math.cos(a * Math.PI / 4)]); });
  // how far off all of it fits, looking at height m: each point asks for its own distance, and the furthest wins
  const need = m => { let up = 0, down = 0, side = 0; for (const [x, y, z] of pts) { const h = (y - m) * c - z * s, near = z * c + (y - m) * s; side = Math.max(side, Math.abs(x) / hx + near); if (h > 0) up = Math.max(up, h / hy + near); else down = Math.max(down, -h / hy + near); } return [up, down, side]; };
  let a = who.lo, b = who.hi; for (let i = 0; i < 24; i++) { const m = (a + b) / 2, [up, down] = need(m); if (up > down) a = m; else b = m; }
  const mid = (a + b) / 2, full = Math.max(...need(mid)), close = Math.min(full, face.tall / 2 / hy + face.out), detail = face.tall * STUDIO.detail / 2 / hy + face.out;
  const z = clamp(zoom, 0, 2), one = Math.min(1, z), two = Math.max(0, z - 1), away = z <= 1 ? full * (close / full) ** z : mix(close, Math.min(close, detail), 1 - (1 - two) ** 1.6);
  const span = who.hi - who.lo, at = clamp(mix(mid, face.at, one) + lift * one, who.lo + span * 0.06, who.hi - span * 0.06);
  return { pos: [0, at + away * s, away * c], target: [0, at, 0], up: [0, 1, 0], fov: LENS.portrait, shift: [part[0] + part[2] - 1, 1 - part[1] - part[3]], away };
}

// ---------- how big a picture ----------
/** The long edge of a saved still. Phones and tablets stop at 2048, which is about an iPhone's own screen, so Safari is never asked for more memory
 *  than it has. A computer may go to 3072. Gives the sizes to try, in order. A screen that's bigger than the cap already, like an iPad's, is brought down to it. */
export const STILL = { small: 2048, large: 3072, middle: 0.75 };
export function stillSizes(width, height, { handheld = true, limit = 4096 } = {}) {
  const long = Math.max(width, height), most = Math.min(handheld ? STILL.small : STILL.large, limit), size = l => [Math.round(width * l / long), Math.round(height * l / long)];
  const list = [most, Math.round(most * STILL.middle)].filter(l => long > most || l > long * 1.02).map(size); return long > most ? list : [...list, [width, height]];
}
