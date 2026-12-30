// The Diorama Stage: the camera indoors (D-134, design/camera-interior.md). The house is a doll's house with its front away, and you look in
// from the front: round to either side a little, up and down a little, never from behind a wall. The camera doesn't chase. You walk about in a
// comfortable middle, and it glides after you when you leave it. Sizes are in the house's own metres, heights from the finished floor, angles in
// radians: yaw 0 looks straight in through the front, to your right is positive. Engine-free.
const RAD = Math.PI / 180, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, ease = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const LIMIT = { yaw: 50 * RAD, low: 5 * RAD, high: 60 * RAD, open: 56 * RAD, wall: 3.6 };
export const LIFT = { up: 42 * RAD, down: 36 * RAD, out: 1.14, back: 1.08 };        // when the roof goes and when it's back: apart, so it never dithers between
export const STOPS = [0, 0.5, 1, 1.25];                                              // miniature close-up, cozy middle, the whole house, and out past it, where the roof lifts away
const FRAMES = [[1.9, 2.1, 0.5], [3.7, 3.1, 1.2], [8.0, 8.0, 2.6], [9.0, 8.6, 2.8]]; // what each takes in: metres across, metres high, and how far in front of the middle things stand
const HOME = { yaw: 0, pitch: 17 * RAD, zoom: 1 };
// the six bookmarks: what's looked at, from where, and how much of it has to fit
export const NOOKS = {
  hearth: { name: 'Hearth', at: [0, 0.95, -1.5], yaw: 7, pitch: 13, fit: [2.9, 2.3] },
  kitchen: { name: 'Kitchen', at: [-1.80, 0.95, -1.75], yaw: 26, pitch: 15, fit: [2.5, 2.1] },
  desk: { name: 'Reading Desk', at: [-2.85, 0.95, 0.15], yaw: 44, pitch: 13, fit: [2.0, 1.9] },
  companion: { name: 'Companion Nook', at: [1.45, 0.42, 1.92], yaw: -16, pitch: 24, fit: [2.3, 2.0] },
  washroom: { name: 'Washroom', at: [1.95, 0.95, -2.10], yaw: -43, pitch: 7, fit: [1.0, 2.0] },
  loft: { name: 'Loft', at: [0, 2.95, -1.7], yaw: 0, pitch: 15, fit: [4.7, 2.0] },
};
// sat by the fire: from over the far chair, so you and the stove are both in it. side: which chair, -1 left, 1 right
export const fireside = side => ({ name: 'Hearth', at: [0.12 * side, 0.88, -1.05], yaw: -27 * side, pitch: 19, fit: [3.3, 2.5] });
// tucked up in bed: from the foot of it, looking back to the pillow and the moon in the window, with the little one asleep nearest you
export const BEDTIME = { name: 'Bedtime', at: [-0.97, 2.60, -1.85], yaw: 70, pitch: 32, fit: [1.25, 2.0], most: 2.72 };
// and from the same place, looking across at you while you're sitting on the edge of it
export const SETTLING = { ...BEDTIME, at: [-1.05, 3.12, -1.62], pitch: 13 };
// and the four angles Photo mode can go straight to
export const SNAPS = { full: { name: 'Full Cutaway', at: [0, 0.8, 0.3], yaw: 0, pitch: 50, fit: [8.0, 7.4], out: true }, hearth: { ...NOOKS.hearth }, loft: { ...NOOKS.loft }, low: { name: 'Low Miniature', at: [0, 1.75, 0], yaw: 22, pitch: 5, fit: [7.9, 5.4] } };
// Getting dressed (2.17, D-163): on the rug by the round window, seen from inside the house, with your back to the glass. The camera stands in
// one place and only its lens changes, so what's behind you stays where it is on every phone. toward: the way out to the glass. near: anything
// standing less than this far along it is between you and the camera and isn't drawn. Neither is the loft, which the camera is up among.
export const DRESSING = { name: 'Getting dressed', at: [0.82, 0, 1.49], toward: 29, back: 3.9, high: 2.34, near: 1.36, look: 1.09, fit: [1.62, 2.30], face: { look: 1.17, fit: [1.02, 1.06] } };
/** The dressing camera, for what the tray leaves free. screen: [wide, high]. free: { x, y, w, h }, in the same pixels. close: 0 all of you, 1 your face.
 *  { pos, target, fov, shift }: shift is how far off the middle of the screen the picture's middle sits, as setCamera wants it */
export function dressingShot([wide, high], free = { x: 0, y: 0, w: wide, h: high }, close = 0) {
  const { at, toward, back, high: eye, look, fit, face } = DRESSING, a = toward * RAD, k = clamp(close, 0, 1), y = mix(look, face.look, k), frame = [0, 1].map(i => mix(fit[i], face.fit[i], k));
  const pos = [at[0] - Math.sin(a) * back, eye, at[2] - Math.cos(a) * back], target = [at[0], y, at[2]], far = Math.hypot(back, eye - y);
  const metre = Math.min(free.w / frame[0], free.h / frame[1]);      // pixels to a metre, where you stand
  return { pos, target, fov: 2 * Math.atan(high / 2 / metre / far) / RAD, shift: [(2 * free.x + free.w) / wide - 1, 1 - (2 * free.y + free.h) / high] };
}
/** Where a spot falls on the screen in a shot like that one, in its pixels. up: which way is up in the shot's own measure */
export function onScreen({ pos, target, fov, shift }, [wide, high], at, up = [0, 1, 0]) {
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = a => a.map(x => x / Math.hypot(...a)), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const f = unit(target.map((x, i) => x - pos[i])), r = unit(cross(f, up)), d = at.map((x, i) => x - pos[i]), k = dot(d, f) * Math.tan(fov * RAD / 2);
  return { x: (1 + dot(d, r) / k / (wide / high) + shift[0]) / 2 * wide, y: (1 - dot(d, cross(r, f)) / k - shift[1]) / 2 * high };
}
/** A weighted spring: gets there without ever passing it. soft: about how many seconds that takes. */
export function spring(s, want, soft, dt) { const w = 2 / Math.max(0.01, soft), x = w * dt, e = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x), d = s.x - want, t = (s.v + w * d) * dt; s.v = (s.v - w * t) * e; s.x = want + (d + t) * e; return s.x; }
/** How far round the camera may go to look at a spot and still look in through the open front, not through a wall. */
export function reach(x, z) { const ex = LIMIT.wall * Math.sin(LIMIT.open), ez = LIMIT.wall * Math.cos(LIMIT.open), side = d => z > ez - 0.4 ? LIMIT.yaw : Math.atan2(d, ez - z); return [Math.max(-LIMIT.yaw, Math.min(0.12, -side(ex + x))), Math.min(LIMIT.yaw, Math.max(-0.12, side(ex - x)))]; }
/** Following a finger on a short lead: a tremble smaller than the lead moves nothing, and a real drag loses nothing but the lead. */
export function lead(slack = 3) { let ax = 0, ay = 0; return { start(x, y) { ax = x; ay = y; }, pull(x, y) { const dx = x - ax, dy = y - ay, d = Math.hypot(dx, dy); if (d <= slack) return null; const k = 1 - slack / d; ax += dx * k; ay += dy * k; return [dx * k, dy * k]; } }; }

const WIDE = 50;
export function createStage(fov = 50) {
  const want = { ...HOME }, S = Object.fromEntries(['yaw', 'pitch', 'far', 'x', 'y', 'z', 'lens'].map(k => [k, { x: 0, v: 0 }])), mid = [0, 0, 0];
  let nook = null, frame = null, up = false, roof = 1, aspect = 1, pinched = 0, tripod = null, last = null, fresh = true;
  const fit = (w, h, lens = fov) => { const t = Math.tan(lens * RAD / 2); return Math.max(h / 2 / t, w / 2 / (t * aspect)); }, stops = () => FRAMES.map(([w, h, d]) => fit(w, h) + d);
  const far = z => { const L = stops(), i = clamp(STOPS.findIndex((s, i) => i && z <= s), 1, 3); return mix(L[i - 1], L[i], (z - STOPS[i - 1]) / (STOPS[i] - STOPS[i - 1])); };
  const zoomAt = d => { const L = stops(), i = d <= L[1] ? 1 : d <= L[2] ? 2 : 3; return clamp(mix(STOPS[i - 1], STOPS[i], (d - L[i - 1]) / (L[i] - L[i - 1])), 0, STOPS[3]); };
  // from a picture somebody framed back to one you steer, starting from what's on the screen
  function loose() { if (!frame) return; want.yaw = S.yaw.x; want.pitch = clamp(S.pitch.x, LIMIT.low, LIMIT.high); want.zoom = STOPS.slice(0, 3).reduce((a, b) => Math.abs(far(b) - S.far.x) < Math.abs(far(a) - S.far.x) ? b : a); frame = nook = null; }
  return {
    /** Starts looking at somebody here, without a glide. */
    enter(x, y, z) { Object.assign(want, HOME); mid[0] = x; mid[1] = y; mid[2] = z; frame = nook = tripod = null; up = false; roof = 1; fresh = true; },
    turn(dx, dy) { if (tripod) return; loose(); want.yaw = clamp(want.yaw - dx, -LIMIT.yaw, LIMIT.yaw); want.pitch = clamp(want.pitch + dy, LIMIT.low, LIMIT.high); },
    zoom(k) { if (tripod) return; loose(); want.zoom = zoomAt(far(want.zoom) * k); pinched = 0.3; },
    reset() { tripod = null; frame = nook = null; Object.assign(want, HOME); },
    look(id, as = NOOKS[id]) { if (tripod || !as) return false; nook = id; frame = as; return true; },
    snap(id) { if (!SNAPS[id]) return; const held = !!tripod; tripod = null; nook = null; frame = SNAPS[id]; if (held) this.hold(true, true); },
    /** Back out of a close-up, as when you walk off. */
    leave() { if (nook && !tripod) { frame = nook = null; want.yaw = clamp(S.yaw.x, -0.5, 0.5); want.pitch = HOME.pitch; want.zoom = 0.5; } },
    /** The tripod: the camera keeps still whatever you do. settle: let it finish getting to where it was going first */
    hold(on, settle = false) { tripod = on ? { wait: settle ? 1.6 : 0 } : null; },
    get held() { return !!tripod; }, get nook() { return nook; }, /** looking closely at one place, such as the hearth */ get close() { return !!frame && frame.fit[0] < 7; }, get want() { return want; }, get yaw() { return S.yaw.x; }, get roof() { return roof; },
    /** who: { x, y, z, floor: 'ground' | 'stair' | 'loft' }. Gives { pos, target, roof } in the house's metres */
    step(dt, who, shape, quiet = false) {
      aspect = shape; if (tripod && last && !fresh) { if (tripod.wait > 0) tripod.wait -= dt; else return last; }
      const slow = quiet ? 0.12 : 1;
      // the comfortable middle: walk about in it and nothing moves
      const room = clamp(S.far.x * 0.055, 0.22, 0.8), dx = who.x - mid[0], dz = who.z - mid[2], d = Math.hypot(dx, dz); if (d > room) { mid[0] += dx * (1 - room / d); mid[2] += dz * (1 - room / d); } if (Math.abs(who.y - mid[1]) > 0.12) mid[1] += (who.y - mid[1]) - Math.sign(who.y - mid[1]) * 0.12;
      if ((pinched -= dt) <= 0 && !frame) { const s = STOPS.reduce((a, b) => Math.abs(b - want.zoom) < Math.abs(a - want.zoom) ? b : a); want.zoom += (s - want.zoom) * (1 - Math.exp(-dt * 6)); }
      let at, yaw, pitch, away; const lens = frame?.most ? WIDE : fov;      // where it can't stand any further back, it looks wider instead
      if (frame) { at = frame.at; yaw = frame.yaw * RAD; pitch = frame.pitch * RAD; away = Math.min(frame.most || Infinity, fit(...frame.fit, lens) + (frame.fit[0] > 7 ? 2.6 : 0.35)); }      // most: any further back and there's a beam in the way
      else { const all = ease(0.5, 1, want.zoom), high = who.floor !== 'ground' ? 0.5 : 0; at = [mix(mid[0], 0, all), mix(mid[1] + 0.85, 1.95 + high * 0.6, all), mix(mid[2], 0, all)]; const [a, b] = reach(at[0], at[2]); yaw = clamp(want.yaw, a, b); pitch = want.pitch; away = far(want.zoom);
        // up in the loft it rides up with you and comes in on the beds, unless you've pulled right out
        if (who.floor === 'loft' && want.zoom <= 1.05) { const near = fit(5.0, 3.2) + 1.9; at = [mix(mid[0], mid[0] * 0.4, all), mix(at[1], 2.85, all), mix(at[2], -1.0, all)]; away = Math.min(away, near); } }
      // the buttons along the bottom cover some of the picture, so what's looked at sits a little above the middle
      const under = away * Math.tan(lens * RAD / 2) * 0.1; at = [at[0] + Math.sin(yaw) * Math.sin(pitch) * under, at[1] - Math.cos(pitch) * under, at[2] + Math.cos(yaw) * Math.sin(pitch) * under];
      const goal = { yaw, pitch, far: away, x: at[0], y: at[1], z: at[2], lens }, soft = { yaw: 0.34, pitch: 0.34, far: 0.5, lens: 0.5, x: 0.75, y: 0.9, z: 0.75 }; for (const k in goal) { if (fresh) { S[k].x = goal[k]; S[k].v = 0; } else spring(S[k], goal[k], soft[k] * (frame ? 1.25 : 1) * slow, dt); }
      // the roof: there from low down, gone from high up or far out
      const out = frame ? !!frame.out : want.zoom > (up ? LIFT.back : LIFT.out), steep = frame ? false : want.pitch > (up ? LIFT.down : LIFT.up); up = out || steep; roof = fresh ? (up ? 0 : 1) : clamp(roof + (up ? -dt : dt) / (quiet ? 0.2 : 0.7), 0, 1); fresh = false;
      const cp = Math.cos(S.pitch.x), sp = Math.sin(S.pitch.x), T = [S.x.x, S.y.x, S.z.x], P = [T[0] + Math.sin(S.yaw.x) * cp * S.far.x, T[1] + sp * S.far.x, T[2] + Math.cos(S.yaw.x) * cp * S.far.x];
      return last = { pos: P, target: T, roof, fov: S.lens.x };
    },
  };
}
