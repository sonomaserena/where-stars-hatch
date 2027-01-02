// The little planet: its size, places, scenery and the spots the game needs to know about.
// Engine-independent: it produces plain mesh arrays and positions. The planet and the four places
// come from the planet test (P3-04A), which the founder walked on an iPhone; the dock is rebuilt
// here for the first evening scene: a longer bench, a pink lily, reeds and a jetty lantern.
import { v, rotate, tangent, rng, mix, hex, fromLatLon } from './math.js';
import { MeshBuilder, place, dirOf, subFrame, lathe, ball, ellipsoid, box, disc, tube } from './mesh.js';

import { SEASONS } from './seasons.mjs';
import { SIZES } from './grove.js';
import { SINK, EDGE, STEP, SLIPPERS, BOULDERS, ground, onStep } from './nest.js';
import * as Lot from './cottageLot.js';
import * as Moon from './moonGarden.js';
const { PLAN } = Lot;

export const RADIUS = 15;           // metres; the doll is 1.7 m tall. Sized for every place in the plan, not only the first four (D-129)
// Gaits, as accepted in P3-04B: the walk runs ahead of its short stride; the jog plants its feet at 2 m/s.
export const WALK_RATE = 2.8;
export const WALK_SPEED = 0.32 / 1.375 * WALK_RATE * 1.55;
export const JOG_SPEED = 2.0;
export const JOG_ON = 0.75, JOG_OFF = 0.65;

export const PLACES = {
  cottage: fromLatLon(90, 0),
  dock: fromLatLon(12, 0),
  hill: fromLatLon(-48, 115),
  orchard: fromLatLon(8, 235),
};
const LOOP = ['cottage', 'dock', 'hill', 'orchard', 'cottage'];
// Room kept for the places still to come (D-129), each as wide as its approved sheet makes it, `r` metres from its middle to its edge.
// Until one is built its spot is an open clearing. The Moon Garden goes beside the cottage, and the Wandering Path is a path
export const SITES = {
  bakery: { n: v.norm([-0.2510, 0.5100, -0.8227]), r: 3.8 },
  workshop: { n: v.norm([-0.0334, -0.2787, -0.9598]), r: 3.8 },
  lanternwood: { n: v.norm([0.1087, -0.8373, 0.5359]), r: 4.6 },
  whisperingGrove: { n: v.norm([0.8391, -0.2357, 0.4903]), r: 4.4 },
  farMeadow: { n: v.norm([-0.5077, -0.7882, -0.3477]), r: 5 },
  mushroomHollow: { n: v.norm([0.9079, 0.3875, -0.1597]), r: 3.4 },
  moonmirror: { n: v.norm([-0.7295, -0.3918, 0.5607]), r: 3.6 },
  nettlesGate: { n: v.norm([0.4208, 0.4044, -0.8121]), r: 3.4 },
  railway: { n: v.norm([-0.8107, 0.4612, 0.3607]), r: 3.6 },
};
// how much more ground there is than on the 7 m planet everything was first planted on
const ROOMIER = (RADIUS / 7) ** 2;
// The path (D-127): straight as you leave a place and as you arrive, and bending between, so what's ahead comes into view a little at a
// time. The two long legs wander one way and then the other. `ways` holds each leg as short straight steps
const LEAVE = 4.5, ways = LOOP.slice(1).map((name, i) => {
  const a = PLACES[LOOP[i]], b = PLACES[name], across = v.norm(v.cross(a, b)), ang = Math.acos(v.dot(a, b)), long = ang * RADIUS, on = t => {
    const s = t * long, u = Math.min(1, Math.max(0, (s - LEAVE) / (long - 2 * LEAVE))), off = long > 26 ? 2.6 * Math.sin(2 * Math.PI * u) * Math.sin(Math.PI * u) : 1.2 * Math.sin(Math.PI * u) ** 2;
    return v.norm(v.add(rotate(a, across, t * ang), v.mul(across, off / RADIUS)));
  };
  const points = Array.from({ length: 49 }, (_, k) => on(k / 48)), wide = 4 * long / 48 / RADIUS * 1.15;
  return { across, on, points, parts: [4, 12, 20, 28, 36, 44].map(k => [points[k], wide, k - 4]) };      // in six stretches, so a far one can be passed over
});

export const dist = (p, q) => Math.acos(Math.min(1, v.dot(p, q))) * RADIUS;
// The way home from the orchard comes up behind the cottage. So its last few metres swing round the left side of the house to the front
// path (D-134). `legs` is the path as it's drawn and walked. `ways` is as it was before the house was this size, straight through where the
// house now stands: the wood was planted by that one, and every tree would move if it changed
const HOME_BEND = (() => {
  const home = ways[3], cut = home.points.findIndex(p => p[1] > Math.cos(7.5 / RADIUS)), q = home.points[cut], turn = Math.atan2(q[0], q[2]), far = Math.acos(q[1]) * RADIUS, ease = t => t * t * (3 - 2 * t);
  const points = Array.from({ length: 49 }, (_, k) => { const t = k / 48, a = turn * (1 - t * (0.6 + 0.4 * ease(t))), r = (far + (6.7 - far) * ease(Math.min(1, t * 2.4))) / RADIUS; return [Math.sin(a) * Math.sin(r), Math.cos(r), Math.cos(a) * Math.sin(r)]; });
  return { cut, points, parts: [4, 12, 20, 28, 36, 44].map(k => [points[k], 1.5 / RADIUS, k - 4]) };
})();
const legs = [...ways.slice(0, 3), { ...ways[3], points: ways[3].points.map((p, i, L) => L[Math.min(i, HOME_BEND.cut)]) }, HOME_BEND];
export const pathDistance = (p, list = legs, limitSquared = 4) => {
  let best = limitSquared;                       // the shortest way so far, straight through the ground and squared
  for (const { across, points, parts } of list) {
    const aside = across ? Math.abs(v.dot(p, across)) - 2.8 / RADIUS : 0; if (aside > 0 && aside * aside > best) continue;      // no part of this leg can be nearer
    for (const [[mx, my, mz], wide, from] of parts) {
      const off = Math.sqrt((p[0] - mx) ** 2 + (p[1] - my) ** 2 + (p[2] - mz) ** 2) - wide; if (off > 0 && off * off > best) continue;
      for (let i = from + 1; i <= from + 8; i++) {
        const [ax, ay, az] = points[i - 1], [bx, by, bz] = points[i], dx = bx - ax, dy = by - ay, dz = bz - az, x = p[0] - ax, y = p[1] - ay, z = p[2] - az;
        const t = Math.min(1, Math.max(0, (x * dx + y * dy + z * dz) / (dx * dx + dy * dy + dz * dz || 1))), d = (x - t * dx) ** 2 + (y - t * dy) ** 2 + (z - t * dz) ** 2; if (d < best) best = d;
      }
    }
  }
  return 2 * Math.asin(Math.sqrt(best) / 2) * RADIUS;
};
// Terrain and tuft placement only distinguish distances up to 1.3 metres.
// Start with a 1.5 m chord so distant legs can be rejected immediately.
const nearbyLimit = (1.5 / RADIUS) ** 2;
export const nearPathDistance = p => pathDistance(p, legs, nearbyLimit);
const asPlanted = p => pathDistance(p, ways);
const placeDistance = p => Math.min(...Object.values(PLACES).map(q => dist(p, q)));
// Preserve the original seed sequence and subsequent garden adjustments. Changing the
// rejection areas here would reshuffle planting everywhere. Move the affected plants last.
const oldBakery = v.norm([0.5276, 0.6283, 0.5718]);
const plantedSites = Object.values({ ...SITES, bakery: { n: oldBakery, r: 3.8 } });
const inClearing = (p, room = 0) => plantedSites.some(s => dist(p, s.n) < s.r + room);

// a frame standing on the planet at unit point n, turned by heading
export function frameAt(n, heading = 0) {
  const ref = Math.abs(n[1]) > 0.95 ? [0, 0, 1] : [0, 1, 0];
  let f = tangent(ref, n); f = rotate(f, n, heading);
  return { o: v.mul(n, RADIUS), r: v.cross(n, f), u: n, f };
}
// a frame standing on the planet under a point given in another frame's local coordinates
export function groundFrame(fr, x, z, heading = 0) {
  const n = v.norm(place(fr, x, 0, z)), f = tangent(rotate(fr.f, fr.u, heading), n);
  return { o: v.mul(n, RADIUS), r: v.cross(n, f), u: n, f };
}

// ---------- palette (Celestial Folkcraft anchors) ----------
export const P = {
  grass: hex('#94b876'), grass2: hex('#a9c483'), moss: hex('#7fa66a'), path: hex('#ead8b0'),
  trunk: hex('#8a6448'), blossom: hex('#f0bccb'), cream: hex('#fff3df'), lavender: hex('#b9a9d8'),
  leaf: hex('#6e9a5e'), leaf2: hex('#86ad6b'), fir: hex('#5e8a68'),
  roof: hex('#d98c9c'), wall: hex('#f6e8cf'), stone: hex('#cbbba6'), door: hex('#6b4f7a'),
  water: hex('#7fb4b8'), lily: hex('#7fae73'), pink: hex('#ef9fb8'), timber: hex('#a07a55'), plank: hex('#b58c63'),
  lantern: hex('#ffd68a'), window: hex('#ffc982'), brass: hex('#c9a45c'), brick: hex('#c08a74'), apple: hex('#cf6f78'),
  reed: hex('#9aa86a'), cattail: hex('#7a5a3e'),
  gold: hex('#e7b857'), appleGreen: hex('#a8c46a'), frost: hex('#f4f7fb'), wicker: hex('#c9a46e'), clover: hex('#6f9e5c'),
  flowers: [hex('#cf6f78'), hex('#e8bd77'), hex('#a99bc9'), hex('#fff3df'), hex('#f0bccb')],
};

// ---------- the planet ----------
// Its colour is the moss Serena approved (D-111). The season, the drifts of warm and cool, the bumps and the snow are laid over it
// as it's drawn (render/meadow.js), and so that they can leave the path alone, a vertex's alpha is 0 on the path and 1 off it.
export function buildPlanet() {
  const moss = hex('#88925f');
  const t = (1 + Math.sqrt(5)) / 2;
  let verts = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(v.norm);
  let faces = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  for (let k = 0; k < 5; k++) {
    const cache = new Map(), next = [];
    const mid = (a, b) => { const key = a < b ? a + '_' + b : b + '_' + a; if (!cache.has(key)) { cache.set(key, verts.length); verts.push(v.norm(v.mul(v.add(verts[a], verts[b]), 0.5))); } return cache.get(key); };
    for (const [a, b, c] of faces) { const ab = mid(a, b), bc = mid(b, c), ca = mid(c, a); next.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]); }
    faces = next;
  }
  // the ground is cut finer along the path, so its edge stays smooth, and finer again round the two houses, where the ground has a shape
  // of its own. The new points along the outside of each patch sit on the old edges, so no gap opens
  for (const nearby of [p => nearPathDistance(p) < 1.3 || v.dot(p, NEST.n) > Math.cos((EDGE + 2.6) / RADIUS) || p[1] > Math.cos((Lot.EDGE + 1.6) / RADIUS) || v.dot(p, MOON_GARDEN.n) > Math.cos((MOON_GARDEN.room + 0.5) / RADIUS), p => nearPathDistance(p) < 0.85 || p[1] > Math.cos((Lot.EDGE + 0.6) / RADIUS) && p[1] < Math.cos(3.4 / RADIUS) || v.dot(p, NEST.n) > Math.cos((EDGE + 1.4) / RADIUS), p => v.dot(p, NEST.n) > Math.cos((EDGE + 0.5) / RADIUS)]) {
    const close = verts.map(nearby), mids = new Map(), next = [], flat = new Map(), fine = f => f.some(i => close[i]), id = (a, b) => a < b ? a + '_' + b : b + '_' + a;
    const coarse = new Set(); for (const f of faces) if (!fine(f)) for (let i = 0; i < 3; i++) coarse.add(id(f[i], f[(i + 1) % 3]));
    const mid = (a, b) => { const key = id(a, b); if (!mids.has(key)) { mids.set(key, verts.length); const m = v.mul(v.add(verts[a], verts[b]), 0.5); verts.push(coarse.has(key) ? m : v.norm(m)); } return mids.get(key); };
    for (const f of faces) { if (!fine(f)) { next.push(f); continue; } const [a, b, c] = f, ab = mid(a, b), bc = mid(b, c), ca = mid(c, a); next.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]); }
    faces = next;
  }
  // which way the ground faces where it isn't simply up
  const slope = p => { const a = tangent(Math.abs(p[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], p), b = v.cross(p, a), e = 0.012, on = d => { const q = v.norm(v.add(p, d)); return v.mul(q, RADIUS + rise(q)); }; return v.norm(v.cross(v.sub(on(v.mul(a, e)), on(v.mul(a, -e))), v.sub(on(v.mul(b, e)), on(v.mul(b, -e))))); };
  // a little darker where the Moon Garden's stones meet the grass
  const tucked = p => { const d = dist(p, MOON_GARDEN.n) / MOON_GARDEN.scale; return d > 2.6 ? 1 : 0.55 + 0.45 * Math.max(0, (d - 2.0) / 0.6); };
  const mb = new MeshBuilder();
  for (const at of verts) {
    const p = v.norm(at), lift = rise(p), pd = nearPathDistance(p);
    const off = Math.min(1, Math.max(0, (pd - 0.38) / 0.22));
    mb.vertex(v.mul(at, RADIUS + lift), NEST.near(p) || COTTAGE.near(p) || MOON_GARDEN.near(p) ? slope(p) : p, v.mul(mix(P.path, moss, off), tucked(p)), off);
  }
  for (const [a, b, c] of faces) mb.tri(a, b, c);
  return mb.finish();
}

// a disc that follows the planet's curve (the pond), lifted slightly above the ground
function cap(mb, centre, radius, lift, color, rings = 6, seg = 28) {
  const fr = frameAt(centre, 0), start = mb.count;
  for (let i = 0; i <= rings; i++) for (let s = 0; s < (i ? seg : 1); s++) {
    const rr = radius * i / rings, a = s / seg * Math.PI * 2;
    const n = v.norm(v.add(v.mul(centre, RADIUS), v.add(v.mul(fr.r, Math.cos(a) * rr), v.mul(fr.f, Math.sin(a) * rr))));
    const edge = i / rings;
    mb.vertex(v.mul(n, RADIUS + lift), n, typeof color === 'function' ? color(edge) : color);
  }
  for (let s = 0; s < seg; s++) mb.tri(start, start + 1 + (s + 1) % seg, start + 1 + s);
  for (let i = 1; i < rings; i++) for (let s = 0; s < seg; s++) {
    const a = start + 1 + (i - 1) * seg + s, b = start + 1 + (i - 1) * seg + (s + 1) % seg, c = a + seg, d = b + seg;
    mb.tri(a, b, c); mb.tri(b, d, c);
  }
}

// ---------- the dock, in its own frame (x right, z toward the bench, -z out over the pond) ----------
export const DOCK = (() => {
  const fr = frameAt(PLACES.dock, Math.PI / 2);
  const at = (x, z) => v.norm(place(fr, x, 0, z));
  return {
    frame: fr,
    at,
    pond: { centre: at(0, -1.9), radius: 2.35 },
    // the bench faces the pond (-z). Seats are where a sitter's feet stand (the Sit clip moves the
    // body 0.22 m back onto the seat). The Angler shifts to his right, by the jetty, as in his clip (CH-01), which clears
    // the end you come to from the cottage. How far he goes is the clip's own (ROOM.far in angler.js).
    bench: { x: -0.85, z: 1.3, halfWidth: 0.98, seatHeight: 0.3 },
    seats: { anglerStart: [-0.49, 1.08], anglerEnd: [-0.15, 1.08], hatchling: [-0.85, 1.3], player: [-1.55, 1.08] },
    lily: [0.15, -0.95],        // the pink lily the frog uses, just off the jetty
    float: [-1.15, -1.6],      // where the Angler's float rests
    lookSpot: [0.82, -0.9],     // on the jetty, beside the lily
    jetty: { x: 0.95, from: 0.95, to: -1.53, halfWidth: 0.42 },
    lantern: [1.55, 1.15, 2.0], // x, z, height of the lantern globe
  };
})();
// ---------- the hill, in its own frame (x right, -z toward the view the telescope looks at) ----------
export const HILL = (() => {
  const fr = frameAt(PLACES.hill, 0.6);
  const at = (x, z) => v.norm(place(fr, x, 0, z));
  return {
    frame: fr, at,
    telescope: [0, 0], pivot: 1.72,     // the tube turns about this height above the tripod's feet
    tubeTilt: 1.18,                     // from straight up toward -z: about 22 degrees above level
    eyepiece: [0, 0.72],                // where someone stands to look (feet), facing -z
    herSpot: [0, 1.08],                 // Mrs. Birdsong stands a little further back, for her glasses
    chair: [1.35, 0.75], otherChair: [2.7, 0.75], seatHeight: 0.3,  // feet positions, as on the bench
    table: [2.02, 0.95],
    lamp: [-1.05, 0.9, 2.7],            // x, z, height of the lamp globe
    talkSpot: [0.85, 1.55],             // a step back from her, either at the telescope or in her chair
  };
})();
// The Nest (D-101, D-126), behind her chairs and to the left as you look through the telescope, so the telescope keeps its sky and you
// see the house as you come up from the dock. Its door faces the other chair. `frame` stands on the house's own ground, let into the hill.
// rise(p): how far the ground there is above the bare planet (below it, under the front of the house). x, z: a spot in the house's metres
// how a house's own flat metres lie on the round planet. shape(x, z, round): its ground, for a spot where the bare planet is `round` high
const plot = (n, f, low, edge, shape) => {
  const r = v.cross(n, f), frame = { o: v.mul(n, low), r, u: n, f }, rim = Math.cos((edge + 0.5) / RADIUS), round = (x, z) => Math.sqrt(RADIUS * RADIUS - x * x - z * z) - low, at = (x, z) => v.norm(place(frame, x, shape(x, z, round(x, z)), z));
  const local = p => {
    const right = v.dot(p, r), forward = v.dot(p, f), up = v.dot(p, n);
    let t = RADIUS, x, z, y;
    for (let i = 0; i < 12; i++) {
      x = t * right; z = t * forward; y = shape(x, z, round(x, z));
      const next = (y + low) / up;
      if (next === t) break; // identical inputs on every remaining iteration
      t = next;
    }
    return [x, z, y, t];
  };
  return { n, frame, at, local, near: p => v.dot(p, n) > rim, rise: p => v.dot(p, n) > rim ? local(p)[3] - RADIUS : 0 };
};
export const NEST = (() => {
  const H = HILL.frame, away = rotate(H.f, H.u, -50 * Math.PI / 180), n = v.norm(rotate(H.u, v.norm(v.cross(H.u, away)), 5.6 / RADIUS)), f = tangent(v.sub(HILL.at(2.7, 1.2), n), n);
  return plot(n, f, RADIUS - SINK, EDGE, ground);
})();
// The cottage (ARC-001, D-134), on the very top of the planet, looking down the path to the pond. Its ground is level from wall to wall
export const COTTAGE = plot(PLACES.cottage, frameAt(PLACES.cottage, 0).f, RADIUS - Lot.SINK, Lot.EDGE, Lot.ground);
// The Moon Garden (LM-01, D-144), in the open grass to the left of the cottage's path. Its bench has its back to the cottage door, and it looks west over the
// meadow. Its own metres and spots are core/moonGarden.js, and SITE there moves, turns or resizes all of it, ground and trees included
export const MOON_GARDEN = (() => {
  const { at: [x, z], turn, scale: k } = Moon.SITE, F = COTTAGE.frame, n = v.norm(v.add(v.mul(F.u, Math.sqrt(RADIUS * RADIUS - x * x - z * z)), v.add(v.mul(F.r, x), v.mul(F.f, z)))), east = rotate(tangent(v.sub(COTTAGE.at(0, 5.45), n), n), n, turn * Math.PI / 180);
  const lot = plot(n, v.cross(east, n), RADIUS - Moon.sink(RADIUS, k), Moon.EDGE * k, (x, z, round) => Moon.ground(x, z, round, k)), { r, u, f } = lot.frame;
  return { ...lot, scale: k, room: Moon.ROOM * k, solid: Moon.SOLID * k,
    /** One of moonGarden.js's SPOTS out in the world: where it is, the ground under it as a unit point, and the way somebody there faces. */
    spot({ at: [x, y, z], face: [a, b] }) { const pos = place(lot.frame, x * k, y * k, z * k); return { pos, n: v.norm(pos), up: u, f: v.norm(v.add(v.mul(r, a), v.mul(f, b))) }; } };
})();
/** How much higher or lower the ground is than the bare planet, under either house and round the Moon Garden. */
export const rise = p => NEST.rise(p) + COTTAGE.rise(p) + MOON_GARDEN.rise(p);
/** How high the ground is under someone's feet, above the bare planet: the bank round the Nest and its doorstep, and the cottage's plot and steps. */
export function groundRise(p) {
  if (COTTAGE.near(p)) { const [x, z, y, t] = COTTAGE.local(p); return t - RADIUS + Lot.standing(x, z, y) - y; }
  if (!NEST.near(p)) return MOON_GARDEN.rise(p);
  const [x, z, y, t] = NEST.local(p); return t - RADIUS + Math.max(0, STEP - y) * onStep(x, z);
}
/** Which way is up for someone standing here. Everywhere but the two houses it's straight out from the planet. A house and its doorstep are square to
 *  one another, not to the planet, so people straighten up to match as they come near the door. By her chairs and the telescope nothing changes. */
export function upright(p) {
  if (v.dot(p, COTTAGE.n) > Math.cos(8.2 / RADIUS)) { const t = Math.min(1, Math.max(0, (8 - dist(p, COTTAGE.n)) / 2.6)); return t ? v.norm(v.lerp(p, COTTAGE.n, t * t * (3 - 2 * t))) : p; }
  if (!NEST.near(p)) return p;
  const [x, z] = NEST.local(p), t = Math.min(1, Math.max(0, (4.6 - Math.hypot(x, z)) / 1.7));
  return t ? v.norm(v.lerp(p, NEST.n, t * t * (3 - 2 * t))) : p;
}
// The orchard (design 3: "cultivated abundance"): four apple trees in two rows either side of the path
// home, so the rows make a recognisable way back; a sheltered basket and a modest bench face each other
// across the path, with a few short fence pieces and clover. Its frame looks along the path toward the
// cottage (+z); the path from the hill comes in behind, on the +x side. x, z in metres.
export const ORCHARD = (() => {
  const n = PLACES.orchard, f = v.norm(tangent(v.sub(PLACES.cottage, n), n));
  const fr = { o: v.mul(n, RADIUS), u: n, f, r: v.cross(n, f) };
  const at = (x, z) => v.norm(place(fr, x, 0, z));
  return {
    frame: fr, at,
    trees: [[-1.75, 0.55], [1.75, 0.55], [-1.75, 2.65], [1.75, 2.65]],
    basket: [-1.0, 1.6], bench: [1.05, 1.6], benchSeatHeight: 0.34,
    fences: [[-2.55, -0.15, 0.25], [-2.6, 3.35, -0.2], [2.55, 3.35, 0.2]],   // x, z, turn
    musicBox: [-2.35, 1.6],      // reserved for the music box (design 9); nothing stands here yet
    shake: 0.95,                 // how far from a trunk you stand to shake it, toward the path
  };
})();
export const dockPoint = (x, z) => DOCK.at(x, z);
/** The house's own metres: x to the right of the door as you look out of it, z straight out of it, y up from the ground at the door. */
export const COTTAGE_FRAME = COTTAGE.frame;
export const COTTAGE_DOOR = COTTAGE.at(0, 5.45);       // the foot of the steps
// the fairy lights, tucked close under the front of the eave: the wire, and a bulb hanging at each point of it
export const WIRE = Array.from({ length: 31 }, (_, i) => { const a = (i - 15) * 0.062, r = 4.46; return [r * Math.sin(a), Lot.FLOOR + 2.25 - 0.04 * Math.cos(i * Math.PI / 2), r * Math.cos(a)]; }), BULBS = WIRE.map(([x, y, z]) => [x, y - 0.038, z]);
export const DOORWAY = COTTAGE.at(0, 4.22);            // on the mat, up at the purple door
/** Whether a spot in the air is inside the house, or up under its roof. */
export function inCottage(p, grow = 0) {
  const d = v.sub(p, COTTAGE_FRAME.o), y = v.dot(d, COTTAGE_FRAME.u), r = Math.hypot(v.dot(d, COTTAGE_FRAME.r), v.dot(d, COTTAGE_FRAME.f)); if (y < -1 || r > 5 + grow) return false;
  const roof = Lot.FLOOR + PLAN.eave + 0.25 + (5 - r) * 0.72 + grow; return y < roof && (r < 3.95 + grow || y > Lot.FLOOR + PLAN.eave - 0.35 - grow);
}

export const OBSTACLES = [];  // [unit point, radius in metres, camera height limit, is water, passable]
// Trees: each has its own mesh so it can fade away when it would hide the player (D-017). You walk
// through them; they still keep bushes and flowers from growing under them.
export const TREES = [];      // { n: unit point, crown: height of the crown's centre, reach: crown radius, kind, turn, high, lit }
export const BUSHES = [];     // { n, kind, turn, high }
// The jetty is a walkway over the water: on it, the pond does not push the walker back to shore.
export function onWalkway(n) {
  const fr = DOCK.frame, d = v.sub(v.mul(n, RADIUS), fr.o), x = v.dot(d, fr.r), z = v.dot(d, fr.f), J = DOCK.jetty;
  return Math.abs(x - J.x) < J.halfWidth - 0.12 && z < J.from + 0.25 && z > J.to + 0.12 && v.dot(n, fr.u) > 0.9;
}
/** The planks as you see them, out to their edges. A finger there means the jetty, so this gives the nearest place on it you can stand, or null. */
export function ontoDeck(n) {
  const fr = DOCK.frame, d = v.sub(v.mul(n, RADIUS), fr.o), x = v.dot(d, fr.r), z = v.dot(d, fr.f), J = DOCK.jetty, side = J.halfWidth - 0.16;
  if (Math.abs(x - J.x) > J.halfWidth || z > J.from + 0.25 || z < J.to || v.dot(n, fr.u) < 0.9) return null;
  return DOCK.at(J.x + Math.max(-side, Math.min(side, x - J.x)), Math.max(J.to + 0.2, Math.min(J.from + 0.2, z)));
}
export const DECOR_COUNTS = {};

// The old Mitten Spruce with the nightcap (D-121), on the last stretch of path home from the orchard. Its hollow looks out over the
// path: `front` is the way it faces (the model's own hollow is ten degrees off its middle), and out(m) is so many metres from the trunk's
// middle that way. A little one curls up at `den`, and goes in by `mouth`.
export const SPRUCE = (() => {
  const n = (() => { const home = ways[3]; return v.norm(v.add(home.on(0.662), v.mul(home.across, 4.32 / RADIUS))); })(), turn = 5.759, high = 4.3, fr = frameAt(n, turn), a = -10 / 180 * Math.PI, front = v.add(v.mul(fr.r, Math.sin(a)), v.mul(fr.f, Math.cos(a)));
  const out = (m, side = 0) => v.norm(v.add(fr.o, v.add(v.mul(front, m), v.mul(v.cross(n, front), side))));
  return { n, turn, high, front, out, den: out(0.46), mouth: out(1.3), stand: out(3.6) };
})();
// the ground in front of it, from its foot to the path, which nothing grows over
const byTheSpruce = p => dist(p, SPRUCE.n) < 1.9 || [1, 1.8, 2.6, 3.4, 4.2].some(m => dist(p, SPRUCE.out(m)) < 1.0);

// Last of all, whatever grew where the Nest stands moves to the nearest free ground, and nothing else in the garden stirs. Then the house
// itself: you can come up onto the doorstep, but not through the walls or up the bank to the eaves
function makeRoomForTheNest() {
  // nothing tall between her chairs and her door, either
  const infront = p => { if (dist(p, NEST.n) > 9) return false; const [x, z] = NEST.local(p); return z > 2 && Math.abs(x) < 3.4; }, clear = (p, far) => dist(p, NEST.n) > far && !infront(p) && placeDistance(p) > 2.6, free = (from, ok) => { for (let m = 0.4; m < 30; m *= 1.05) for (let i = 0; i < 40; i++) { const f = frameAt(from, i / 40 * Math.PI * 2), p = v.norm(v.add(f.o, v.mul(f.f, m))); if (ok(p)) return p; } return null; };
  for (const t of TREES) {
    if (dist(t.n, NEST.n) >= 5 && !infront(t.n)) continue;
    const base = OBSTACLES.find(o => o[0] === t.n), p = free(t.n, p => clear(p, 5) && placeDistance(p) > 4 && !inClearing(p, 0.6) && dist(p, SPRUCE.n) > SIZES[t.kind].reach * SIZES[t.kind].least + 2.5 && asPlanted(p) > 1.9 && TREES.every(q => q === t || dist(q.n, p) > 2.3) && OBSTACLES.every(([q, r, , , soft]) => soft || dist(q, p) > r + 1.4) && BUSHES.every(b => dist(b.n, p) > 0.9));
    if (!p) throw new Error('nowhere for a tree to go'); const K = SIZES[t.kind], next = Math.min(...TREES.filter(q => q !== t).map(q => dist(q.n, p))), high = Math.max(K.least, Math.min(t.high, next * 0.62 / K.reach, (dist(p, SPRUCE.n) - 2.45) / K.reach));
    Object.assign(t, { n: p, high, crown: K.crown * high, reach: K.reach * high }); base[0] = p;
  }
  for (const b of BUSHES) { if (dist(b.n, NEST.n) >= 5 && !infront(b.n)) continue; const p = free(b.n, p => clear(p, 5) && asPlanted(p) > 1 && !inClearing(p, -0.4) && OBSTACLES.every(([q, r]) => dist(q, p) > r + 0.6) && BUSHES.every(q => q === b || dist(q.n, p) > 0.7)); if (p) b.n = p; }
  OBSTACLES.push([NEST.n, 2.5, 3.6], [NEST.at(0, -0.95), 2.9, 3.6], [NEST.at(SLIPPERS[0], SLIPPERS[1]), SLIPPERS[2]], ...BOULDERS.map(([x, z, k]) => [NEST.at(x, z), 0.42 * k]));
}

// The same for the cottage, now that it's the size she drew it (D-134). Whatever grew under its eaves, on the new bit of path or in front of the
// door moves to the nearest free ground. Then the house: up the steps to the door, but not through the walls, the flowerpot or the Starpost
function makeRoomForTheCottage() {
  const clear = (p, far, side) => { const [x, z] = [v.dot(p, COTTAGE_FRAME.r) * RADIUS, v.dot(p, COTTAGE_FRAME.f) * RADIUS], m = dist(p, COTTAGE.n); return m > far && !(p[1] > 0 && z > 3 && m < 12.5 && Math.abs(x) < side) && dist(p, NEST.n) > 5 && Object.values(PLACES).every(q => dist(p, q) > 4); };
  const free = (from, ok) => { for (let m = 0.4; m < 30; m *= 1.05) for (let i = 0; i < 40; i++) { const f = frameAt(from, i / 40 * Math.PI * 2), p = v.norm(v.add(f.o, v.mul(f.f, m))); if (ok(p)) return p; } return null; };
  const roomy = t => clear(t.n, 5.2 + t.reach, 1.7 + t.reach) && (dist(t.n, COTTAGE.n) > 12 || pathDistance(t.n) > t.reach + 0.3);
  for (const t of TREES) {
    if (t.kind === 'nightcap' || t.kind === 'willow' || t.kind === 'apple' || dist(t.n, COTTAGE.n) > 14 || roomy(t)) continue; const K = SIZES[t.kind], base = OBSTACLES.find(o => o[0] === t.n);
    const p = free(t.n, p => clear(p, 5.2 + K.reach * K.least, 1.7 + K.reach * K.least) && !inClearing(p, 0.6) && dist(p, SPRUCE.n) > K.reach * K.least + 2.5 && pathDistance(p) > 1.9 && TREES.every(q => q === t || dist(q.n, p) > 2.3) && OBSTACLES.every(([q, r, , , soft]) => soft || dist(q, p) > r + 1.4) && BUSHES.every(b => dist(b.n, p) > 0.9));
    if (!p) throw new Error('nowhere for a tree to go'); const next = Math.min(...TREES.filter(q => q !== t).map(q => dist(q.n, p))), high = Math.max(K.least, Math.min(t.high, next * 0.62 / K.reach, (dist(p, SPRUCE.n) - 2.45) / K.reach, (dist(p, COTTAGE.n) - 5.2) / K.reach, (pathDistance(p) - 0.3) / K.reach));
    Object.assign(t, { n: p, high, crown: K.crown * high, reach: K.reach * high }); if (base) base[0] = p;
  }
  for (const b of BUSHES) { if (dist(b.n, COTTAGE.n) > 14 || clear(b.n, 6.1, 3.3) && pathDistance(b.n) > 1) continue; const p = free(b.n, p => clear(p, 6.1, 3.3) && pathDistance(p) > 1 && !byTheSpruce(p) && !inClearing(p, -0.4) && OBSTACLES.every(([q, r]) => dist(q, p) > r + 0.6) && BUSHES.every(q => q === b || dist(q.n, p) > 0.7)); if (p) b.n = p; }
  OBSTACLES[OBSTACLES.findIndex(o => o[0] === PLACES.cottage)] = [COTTAGE.n, 3.85]; OBSTACLES.push([COTTAGE.at(PLAN.pot[0], PLAN.pot[2]), 0.12], [COTTAGE.at(PLAN.post[0], PLAN.post[2]), 0.14]);
}

// And for the Moon Garden (D-144), once the waymarks are up, so none of them moves for it: any tree with a branch over the grass you walk round it on, and any
// bush there or in the open meadow west of it, goes to the nearest free ground. You can't walk through the bed or its bench
function makeRoomForTheMoonGarden() {
  const G = MOON_GARDEN, west = p => { const [x, z] = G.local(p); return x < 0 && Math.abs(z) < -x * 0.9 && dist(p, G.n) < 9; }, off = (p, room) => dist(p, COTTAGE.n) > 5.2 + room && !(Math.abs(v.dot(p, COTTAGE_FRAME.r)) * RADIUS < 1.7 + room && v.dot(p, COTTAGE_FRAME.f) > 0 && dist(p, COTTAGE.n) < 12.5) && dist(p, NEST.n) > 5 && placeDistance(p) > 4;
  const free = (from, ok) => { for (let m = 0.4; m < 30; m *= 1.05) for (let i = 0; i < 40; i++) { const f = frameAt(from, i / 40 * Math.PI * 2), p = v.norm(v.add(f.o, v.mul(f.f, m))); if (ok(p)) return p; } return null; };
  const read = WAYMARKS.flatMap(w => [w.n, v.norm(v.add(w.n, v.mul(w.frame.f, 1.6 / RADIUS))), v.norm(v.add(w.n, v.mul(w.frame.f, 2.6 / RADIUS)))]);      // each waymark, and where you'd stand to look at it
  for (const t of TREES) {
    if (dist(t.n, G.n) > G.room + t.reach) continue; const K = SIZES[t.kind], least = K.reach * K.least, base = OBSTACLES.find(o => o[0] === t.n);
    const p = free(t.n, p => dist(p, G.n) > G.room + least + 0.1 && !west(p) && off(p, least) && !inClearing(p, 0.6) && dist(p, SPRUCE.n) > least + 2.5 && pathDistance(p) > Math.max(1.9, least + 0.3) && read.every(q => dist(p, q) > least + 0.6) && TREES.every(q => q === t || dist(q.n, p) > 2.3) && OBSTACLES.every(([q, r, , , soft]) => soft || dist(q, p) > r + 1.4) && BUSHES.every(b => dist(b.n, p) > 0.9));
    if (!p) throw new Error('nowhere for a tree to go'); const next = Math.min(...TREES.filter(q => q !== t).map(q => dist(q.n, p))), high = Math.max(K.least, Math.min(t.high, next * 0.62 / K.reach, (dist(p, SPRUCE.n) - 2.45) / K.reach, (dist(p, COTTAGE.n) - 5.2) / K.reach, (pathDistance(p) - 0.3) / K.reach, (dist(p, G.n) - G.room - 0.05) / K.reach, ...read.map(q => (dist(p, q) - 0.55) / K.reach)));
    Object.assign(t, { n: p, high, crown: K.crown * high, reach: K.reach * high }); if (base) base[0] = p;
  }
  for (const b of BUSHES) { if (dist(b.n, G.n) > G.room + 0.6 && !west(b.n)) continue; const p = free(b.n, p => dist(p, G.n) > G.room + 0.6 && !west(p) && off(p, 1) && pathDistance(p) > 1 && !byTheSpruce(p) && !inClearing(p, -0.4) && read.every(q => dist(p, q) > 1.05) && OBSTACLES.every(([q, r]) => dist(q, p) > r + 0.6) && BUSHES.every(q => q === b || dist(q.n, p) > 0.7)); if (p) b.n = p; }
  OBSTACLES.push([G.n, G.solid, 1.35 * G.scale]);
}

// The waymarks (LM-03, D-130): a signpost where the paths part at each place, and ribbon posts between, so there's always one in sight. They're
// stood on free ground once everything has grown, so nothing moves for them. A board points along the way you'd walk, and to the
// place it doesn't have a path to, the shorter way round.
//   { kind: 'sign', at: the place, n, frame, boards: [{ to, side: 1 or -1, tilt }] }     { kind: 'ribbon', n, frame, look: which side to look from }
export const WAYMARKS = [];
const BOARDS = ['dock', 'hill', 'orchard', 'cottage'];      // from the top down, and home is always the lowest
const wayLong = ways.map(w => w.points.slice(1).reduce((s, p, i) => s + dist(w.points[i], p), 0));
/** So many metres along a leg of the path, from its start, or from its end if m is negative. */
const along = (leg, m) => ways[leg].on(m < 0 ? 1 + m / wayLong[leg] : m / wayLong[leg]);
function standWaymarks() {
  WAYMARKS.length = 0;
  const free = p => { const d = pathDistance(p); return d > 1.15 && d < 1.95 && !inClearing(p, 0.3) && !byTheSpruce(p) && dist(p, NEST.n) > 4.6 && dist(p, COTTAGE.n) > 5.9 && dist(p, COTTAGE_DOOR) > 1.5 && dist(p, COTTAGE.at(PLAN.post[0], PLAN.post[2])) > 1.2 && OBSTACLES.every(([q, r, , water]) => dist(p, q) > r + (water ? 0.9 : 0.75)) && TREES.every(t => dist(p, t.n) > t.reach + 0.55) && BUSHES.every(b => dist(p, b.n) > 1.05); };
  // and no tree or bush between it and where you'd be standing to read it
  const seenFrom = (p, from) => { const to = tangent(from, p); return [0.9, 1.7, 2.5, 3.3].every(m => { const q = v.norm(v.add(p, v.mul(to, m / RADIUS))); return m > dist(p, from) || TREES.every(t => dist(q, t.n) > t.reach * 0.85 + 0.2) && BUSHES.every(b => dist(q, b.n) > 0.7); }); };
  const facing = (n, to) => { const f = tangent(to, n); return { o: v.mul(n, RADIUS), r: v.cross(n, f), u: n, f }; };
  LOOP.slice(0, 4).forEach((name, i) => {
    const P = PLACES[name], ahead = i, back = (i + 3) % 4, ends = name === 'cottage' ? [HOME_BEND.points[48], HOME_BEND.points[40]] : [along(ahead, 4), along(back, -4)]; let best = null;
    for (let m = name === 'cottage' ? 6 : 2; m < (name === 'cottage' ? 10 : 7); m += 0.3) for (let k = 0; k < 72; k++) { const f = frameAt(P, k / 36 * Math.PI), p = v.norm(v.add(f.o, v.mul(f.f, m))); if (!free(p) || !seenFrom(p, P)) continue; const s = dist(p, ends[0]) + dist(p, ends[1]) + 0.4 * m; if (!best || s < best.s) best = { s, p }; }
    if (!best) throw new Error('nowhere for the signpost at the ' + name);
    // it stands square between the two ways, with its face to the place
    const n = best.p, d1 = tangent(along(ahead, name === 'cottage' ? 15 : 8), n), d2 = tangent(name === 'cottage' ? HOME_BEND.points[20] : along(back, -8), n), sq = v.cross(n, v.norm(v.sub(d1, d2))), frame = facing(n, v.add(n, v.mul(sq, v.dot(sq, tangent(P, n)) < 0 ? -1 : 1))), across = (i + 2) % 4, on = wayLong[ahead] + wayLong[(i + 1) % 4] <= wayLong[back] + wayLong[(i + 2) % 4];
    const boards = BOARDS.filter(to => to !== name).map(to => { const j = LOOP.indexOf(to), forward = j === (i + 1) % 4 || j === across && on, d = forward ? d1 : d2, x = v.dot(d, frame.r), z = v.dot(d, frame.f); return { to, side: x < 0 ? -1 : 1, tilt: Math.max(-0.55, Math.min(0.55, Math.atan2(z, Math.abs(x)))) }; });
    WAYMARKS.push({ kind: 'sign', at: name, n, frame, boards });
  });
  ways.forEach((w, leg) => { for (const t of wayLong[leg] > 26 ? [0.34, 0.66] : [leg ? 0.58 : 0.62]) {
    let best = null; for (let m = -4; m <= 4; m += 0.25) for (const side of [1, -1]) for (const a of [1.2, 1.45, 1.7]) {
      const q = w.on(t + m / wayLong[leg]), p = v.norm(v.add(q, v.mul(w.across, side * a / RADIUS))); if (!free(p)) continue; const F = facing(p, q), s = Math.abs(m) + a; if (best && s >= best.s) continue;
      // room to stand and look at it, from one side or the other
      const look = [1, -1].find(k => { const eye = v.norm(v.add(p, v.add(v.mul(F.f, 2.4 / RADIUS), v.mul(F.r, -0.45 * k / RADIUS)))); return TREES.every(t => dist(eye, t.n) > t.reach + 0.2) && BUSHES.every(b => dist(eye, b.n) > 0.8); }); if (look) best = { s, p, q, look };
    }
    if (!best) throw new Error('nowhere for a ribbon'); WAYMARKS.push({ kind: 'ribbon', leg, look: best.look, n: best.p, frame: facing(best.p, best.q) });
  } });
  for (const w of WAYMARKS) OBSTACLES.push([w.n, 0.14]);
}

// The scenery as three meshes: lit (ordinary materials), glow (lanterns and windows, which light up
// toward dusk) and water (the pond, drawn with a soft sheen).
// seatFront: where the seat of Mrs. Birdsong's chair starts, behind the place her heels stand (her second body needs it further back)
export function buildDecor({ season = 'autumn', seatFront = 0 } = {}) {
  const mb = new MeshBuilder(), glow = new MeshBuilder(), water = new MeshBuilder(), rand = rng(42);
  OBSTACLES.length = 0; TREES.length = 0;
  BUSHES.length = 0;
  // a tree of one kind (core/grove.js), `high` metres tall. lit: it carries its lanterns when cozy decor is on
  const tree = (kind, n, turn, high, lit = false) => { const t = { n, crown: SIZES[kind].crown * high, reach: SIZES[kind].reach * high, kind, turn, high, lit }; TREES.push(t); return t; };
  const seats = new MeshBuilder(), cozy = new MeshBuilder(), festive = new MeshBuilder(), motes = new MeshBuilder();

  // The cottage (ARC-001). The house itself is packed (look/cottageHouse.js, render/cottage.js). This is a plain one the same size, in a mesh of
  // its own, until that comes, or for a page that hasn't got it. Then what Serena can hang on the house, and what's in the air round it
  const plainHouse = new MeshBuilder();
  {
    const fr = COTTAGE_FRAME, F = Lot.FLOOR, W = PLAN.front, mb = plainHouse;
    lathe(mb, fr, [[W + 0.30, -0.2], [W + 0.30, F + 0.1], [W + 0.05, F + 0.3]], P.stone, 40);
    lathe(mb, fr, [[W - 0.05, F], [W + 0.08, F + 1.2], [W - 0.2, F + PLAN.eave + 0.1]], P.wall, 40);
    lathe(mb, fr, [[W - 0.4, F + PLAN.eave], [4.75, F + PLAN.eave - 0.25], [4.5, F + 3.35], [3.2, F + 3.95], [1.9, F + 4.75], [0.8, F + 5.45], [0.02, F + PLAN.high]], season === 'winter' ? mix(P.roof, P.frost, 0.82) : P.roof, 40);
    lathe(mb, fr, [[0.5, F + 3.4], [0.5, F + 5.7], [0.62, F + 5.75], [0.62, F + 6.0], [0.001, F + 6.0]], P.brick, 12, [2.06, 0, -1.16]);
    lathe(mb, fr, [[1.8, -0.2], [1.8, F - 0.2], [0.01, F - 0.2]], P.stone, 28, [0, 0, 3.45], null, [1, 1, 0.9]); lathe(mb, fr, [[1.58, 0], [1.58, F], [0.01, F]], P.stone, 28, [0, 0, 3.45], null, [1, 1, 0.77]);
    box(mb, fr, [0, F + 1.0, W], [0.78, 1.02, 0.1], P.timber); box(mb, fr, [0, F + 0.96, W + 0.06], [0.66, 0.95, 0.08], P.door);
    for (const [deg, up, r] of [[31, 1.46, 0.66], [-37.5, 1.42, 0.46], [-84, 1.58, 0.42]]) { const fw = { o: fr.o, u: fr.u, f: rotate(fr.f, fr.u, deg * Math.PI / 180), r: null }; fw.r = v.cross(fw.u, fw.f); lathe(mb, fw, [[r, 0], [r, 0.2], [0.001, 0.2]], P.window, 24, [0, F + up, W - 0.1], [[1, 0, 0], Math.PI / 2]); }
  }
  {
    const fr = COTTAGE_FRAME, F = Lot.FLOOR, W = PLAN.front;
    // cozy: warm bulbs on a brass wire along the front eave, over the door and both windows
    tube(cozy, fr, WIRE, 0.010, P.brass, 5); BULBS.forEach(([x, y, z], i) => ball(cozy, fr, x, y, z, 0.034, i % 3 ? P.lantern : P.cream, 8));
    // festive: a wreath round the star on the door, and a little fir in a pot across the porch from the daisies, with two parcels
    const ring = Array.from({ length: 21 }, (_, i) => [0.33 * Math.cos(i * Math.PI / 10), F + 1.52 + 0.33 * Math.sin(i * Math.PI / 10), W + 0.05]);
    tube(festive, fr, ring, 0.065, P.fir, 8); for (const i of [1, 4, 8, 12, 16, 19]) ball(festive, fr, ring[i][0], ring[i][1], W + 0.105, 0.036, i % 2 ? P.gold : P.apple, 8);
    const pot = subFrame(fr, -1.13, F, 4.0);
    lathe(festive, pot, [[0.12, 0], [0.18, 0.23], [0.16, 0.26]], P.brick, 10);
    for (const [y, r] of [[0.20, 0.30], [0.43, 0.24], [0.63, 0.17]]) {
      lathe(festive, pot, [[0.06, y], [r, y + 0.04], [0.01, y + 0.37]], P.fir, 12);
      for (let i = 0; i < 5; i++) { const angle = i * Math.PI * 2 / 5 + y * 4; ball(festive, pot, Math.cos(angle) * r * 0.88, y + 0.09, Math.sin(angle) * r * 0.88, 0.033, i % 2 ? P.apple : P.gold, 6); }
    }
    for (const [x, z] of [[-0.24, 0.18], [0.20, 0.12]]) { box(festive, pot, [x, 0.08, z], [0.09, 0.08, 0.075], P.lavender); box(festive, pot, [x, 0.08, z], [0.023, 0.081, 0.076], P.gold); }
    // A small ambient patch on either side of the cottage, kept clear of the approach.
    const air = rng(316);
    for (let i = 0; i < 30; i++) {
      const x = (i % 2 ? 1 : -1) * (2.3 + air() * 2.2), y = 0.45 + air() * 1.9, z = 4.6 + air() * 1.6;
      const radius = season === 'winter' ? 0.021 : season === 'summer' ? 0.018 : 0.042, color = season === 'winter' ? P.frost : season === 'summer' ? P.lantern : season === 'spring' ? P.blossom : P.gold;
      ellipsoid(motes, fr, [x, y, z], [radius, radius * (season === 'autumn' ? 0.4 : 0.75), radius * 0.7], color, 6);
    }
    for (let k = 0; k < 24; k++) rand();      // what the old cottage's two flowerpots drew, so nothing planted after them moves
    OBSTACLES.push([PLACES.cottage, 2.0, 5.6]);      // the old house's footprint, while the wood is planted. makeRoomForTheCottage puts the real one in its place
  }

  // the dock: a round pond, a plank jetty, a long bench, reeds, lily pads and one pink lily.
  // Each piece stands on its own patch of ground (groundFrame): over two metres the planet curves
  // away by about 20 cm, so a flat layout would leave the jetty's far end floating.
  {
    const D = DOCK, fr = D.frame, gf = (x, z, h = 0) => groundFrame(fr, x, z, h);
    cap(water, D.pond.centre, D.pond.radius, 0.03, e => mix(hex('#6aa3ab'), hex('#9ccac7'), e * e), 8, 48);
    const fp = frameAt(D.pond.centre, 0);
    const jetty = D.at(D.jetty.x, -0.2);
    for (let i = 0; i < 44; i++) {
      const a = i / 44 * Math.PI * 2, sp = v.norm(place(fp, Math.cos(a) * 2.4, 0, Math.sin(a) * 2.4));
      if (dist(sp, jetty) < 0.75) continue;
      ball(mb, frameAt(sp, 0), 0, 0.02, 0, 0.1 + rand() * 0.06, mix(P.stone, P.moss, rand() * 0.3), 10);
    }
    for (const [x, z] of [[-1.1, -0.2], [-0.55, 0.55], [0.45, -2.6], [-1.75, -1.4], [-0.3, -2.9]]) cap(mb, D.at(x, z), 0.22, 0.05, P.lily, 2, 14);
    {
      const lp = D.at(D.lily[0], D.lily[1]);
      cap(mb, lp, 0.3, 0.05, hex('#8cba7c'), 2, 16);
      const g = frameAt(lp, 0.7);
      for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2; ellipsoid(mb, g, [Math.cos(a) * 0.08 - 0.16, 0.1, Math.sin(a) * 0.08 + 0.08], [0.06, 0.03, 0.035], P.pink, 8, [[0, 1, 0], -a]); }
      ball(mb, g, -0.16, 0.13, 0.08, 0.04, hex('#ffe3a0'), 8);
    }
    // jetty: planks on posts reaching over the water, each plank on its own patch of curve
    const J = D.jetty, planks = 9;
    for (let k = 0; k < planks; k++) {
      const z = J.from - k * (J.from - J.to) / (planks - 1);
      box(mb, gf(J.x, z), [0, 0.15, 0], [J.halfWidth, 0.04, 0.145], k % 2 ? P.plank : mix(P.plank, P.timber, 0.4));
    }
    for (const [x, z] of [[J.x - 0.37, J.to], [J.x + 0.37, J.to], [J.x - 0.37, J.to + 1.1], [J.x + 0.37, J.to + 1.1], [J.x - 0.37, J.from - 0.4], [J.x + 0.37, J.from - 0.4]]) lathe(mb, gf(x, z), [[0.06, -0.25], [0.06, 0.3], [0.001, 0.3]], P.timber, 8);
    // the bench: a seat, a back rail and legs
    const B = D.bench, bf = gf(B.x, B.z);
    box(mb, bf, [0, B.seatHeight - 0.03, 0], [B.halfWidth, 0.04, 0.2], P.timber);
    box(mb, bf, [0, B.seatHeight + 0.3, 0.22], [B.halfWidth, 0.11, 0.035], mix(P.timber, P.plank, 0.5));
    for (const x of [-B.halfWidth + 0.08, 0, B.halfWidth - 0.08]) box(mb, bf, [x, B.seatHeight / 2 - 0.05, 0], [0.04, B.seatHeight / 2 + 0.02, 0.16], P.timber);
    for (const x of [-B.halfWidth + 0.08, B.halfWidth - 0.08]) box(mb, bf, [x, B.seatHeight + 0.15, 0.22], [0.035, 0.18, 0.03], P.timber);
    // a tackle tin at the Angler's end
    box(mb, gf(B.x + B.halfWidth + 0.24, B.z - 0.05), [0, 0.08, 0], [0.13, 0.08, 0.09], hex('#87bdbd'));
    // lantern post at the land end of the jetty: the light that draws the player over the rise
    const [lx, lz, lh] = D.lantern, lf = gf(lx, lz);
    lathe(mb, lf, [[0.07, 0], [0.055, lh - 0.12], [0.001, lh - 0.12]], P.timber, 8);
    box(mb, lf, [-0.12, lh + 0.02, 0], [0.15, 0.025, 0.025], P.timber);
    tube(mb, lf, [[-0.24, lh + 0.02, 0], [-0.24, lh - 0.04, 0]], 0.01, P.brass, 4);
    lathe(mb, lf, [[0.001, 0.08], [0.11, 0.09], [0.03, 0.15], [0.001, 0.15]], P.brass, 10, [-0.24, lh - 0.12, 0]);
    ball(glow, lf, -0.24, lh - 0.12, 0, 0.13, P.lantern, 14);
    // reeds and cattails round the far side of the pond
    for (let k = 0; k < 16; k++) {
      const a = -Math.PI / 2 + (rand() - 0.5) * Math.PI * 1.5, r = 2.25 + rand() * 0.35;
      const g = frameAt(D.at(Math.cos(a) * r, -1.9 + Math.sin(a) * r), rand() * 6);
      for (let s = 0; s < 4; s++) {
        const h = 0.55 + rand() * 0.55, lean = (rand() - 0.5) * 0.25, x = (rand() - 0.5) * 0.25, z = (rand() - 0.5) * 0.25;
        tube(mb, g, [[x, 0, z], [x + lean * 0.4, h * 0.5, z], [x + lean, h, z]], t => 0.014 * (1 - t * 0.6), P.reed, 4);
        if (s === 0) ellipsoid(mb, g, [x + lean, h - 0.05, z], [0.03, 0.09, 0.03], P.cattail, 6);
      }
    }
    // a lantern willow leaning over the far bank
    { const g = gf(-2.3, -4.2); OBSTACLES.push([v.norm(g.o), 0.35]); tree('willow', v.norm(g.o), 0.4, 3.2, true); for (let k = 0; k < 56; k++) rand(); }   // what the first willow drew
    OBSTACLES.push([D.pond.centre, 2.25, 0, true]); // water: the jetty walkway crosses it
    for (const x of [-0.55, 0.55]) OBSTACLES.push([D.at(B.x + x, B.z + 0.12), 0.36]);
    OBSTACLES.push([D.at(lx, lz), 0.1]);
  }

  // stargazing hill: Mrs. Birdsong's telescope on a tall tripod (its brass tube is a separate prop so it
  // can turn), her chair and a second one, a little table with two cups and a folded crossword, a basket of yarn,
  // a tall lamp that lights at dusk, and wildflowers in the grass. The enormous slippers are on the Nest's doorstep now.
  // The second cup, the slippers and the crossword are never labelled (Volume I, the household mystery).
  {
    const H = HILL, fr = H.frame, gf = (x, z, h = 0) => groundFrame(fr, x, z, h);
    const tf = gf(H.telescope[0], H.telescope[1]), top = H.pivot - 0.06;
    for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2 + 0.5; tube(seats, tf, [[Math.cos(a) * 0.42, -0.05, Math.sin(a) * 0.42], [Math.cos(a) * 0.2, top * 0.55, Math.sin(a) * 0.2], [0, top, 0]], 0.028, P.timber, 5); }
    lathe(seats, tf, [[0.001, top - 0.02], [0.07, top - 0.02], [0.07, top + 0.05], [0.001, top + 0.05]], P.brass, 10);
    // chairs: a seat on four legs and a back, facing the view (-z); seats are where a sitter's feet stand
    // deep: how much further back the seat goes, for a big sweater. These are plain stand-ins, in a mesh of their own, until the sculpted armchairs come (render/nest.js)
    const chair = (x, z, c, deep = 0, front = 0) => {
      const cf = gf(x, z + 0.22);
      box(seats, cf, [0, H.seatHeight - 0.03, (deep + front) / 2], [0.24, 0.035, 0.22 + (deep - front) / 2], c);
      box(seats, cf, [0, H.seatHeight + 0.32, 0.2 + deep], [0.24, 0.16, 0.03], c);
      for (const [lx, lz] of [[-0.2, front - 0.18], [0.2, front - 0.18], [-0.2, 0.18 + deep], [0.2, 0.18 + deep]]) box(seats, cf, [lx, H.seatHeight / 2 - 0.03, lz], [0.025, H.seatHeight / 2, 0.025], P.timber);
      OBSTACLES.push([v.norm(gf(x, z + 0.36).o), 0.42]);
    };
    chair(H.chair[0], H.chair[1], hex('#b98fb8'), 0.16, seatFront);
    chair(H.otherChair[0], H.otherChair[1], hex('#8fa9b9'), 0.3);
    // the table, two cups, a folded paper with a half-filled grid
    const tb = gf(H.table[0], H.table[1]);
    lathe(mb, tb, [[0.001, 0.5], [0.3, 0.5], [0.3, 0.54], [0.001, 0.54]], P.timber, 18);
    lathe(mb, tb, [[0.04, 0], [0.04, 0.5]], P.timber, 8);
    lathe(mb, tb, [[0.001, 0], [0.16, 0], [0.16, 0.03], [0.001, 0.03]], P.timber, 12);
    for (const [cx, cz, c] of [[-0.14, -0.05, hex('#f6e8cf')], [0.15, -0.08, hex('#cfe0e6')]]) {
      lathe(mb, tb, [[0.001, 0.54], [0.07, 0.545], [0.075, 0.555], [0.001, 0.555]], c, 12, [cx, 0, cz]);
      lathe(mb, tb, [[0.001, 0.555], [0.032, 0.555], [0.042, 0.62], [0.036, 0.62], [0.001, 0.6]], c, 12, [cx, 0, cz]);
    }
    box(mb, tb, [0.04, 0.548, 0.14], [0.11, 0.006, 0.08], hex('#f4efe4'));
    for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) if ((i + k) % 3 !== 1) box(mb, tb, [-0.03 + i * 0.035, 0.555, 0.1 + k * 0.025], [0.012, 0.002, 0.009], (i * 7 + k) % 4 ? hex('#3b3550') : hex('#f4efe4'));
    OBSTACLES.push([v.norm(tb.o), 0.36]);
    // a basket of yarn beside her chair, two colours
    const bk = gf(H.chair[0] - 0.66, H.chair[1] + 0.25);
    lathe(mb, bk, [[0.001, 0], [0.15, 0], [0.19, 0.16], [0.17, 0.17], [0.001, 0.05]], P.timber, 14);
    ball(mb, bk, -0.05, 0.17, 0, 0.08, hex('#d9727a'), 10); ball(mb, bk, 0.06, 0.16, 0.03, 0.075, hex('#e8bd77'), 10);
    // the tall lamp: lit at dusk, it is what shows over the curve of the planet from the dock path
    const lf = gf(H.lamp[0], H.lamp[1]), lh = H.lamp[2];
    lathe(mb, lf, [[0.06, 0], [0.045, lh - 0.1], [0.001, lh - 0.1]], P.timber, 8);
    box(mb, lf, [0.14, lh + 0.02, 0], [0.17, 0.025, 0.025], P.timber);
    tube(mb, lf, [[0.28, lh + 0.02, 0], [0.28, lh - 0.05, 0]], 0.01, P.brass, 4);
    lathe(mb, lf, [[0.001, 0.08], [0.12, 0.09], [0.03, 0.16], [0.001, 0.16]], P.brass, 10, [0.28, lh - 0.13, 0]);
    ball(glow, lf, 0.28, lh - 0.13, 0, 0.14, P.lantern, 14);
    OBSTACLES.push([v.norm(lf.o), 0.12]);
    OBSTACLES.push([v.norm(tf.o), 0.42]);
    // wildflowers in the open grass round the hilltop
    const hr = rng(115); let n = 0, g = 0;
    while (n < 34 && g++ < 2000) {
      const a = hr() * Math.PI * 2, r = 1.4 + hr() * 2.2, x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (OBSTACLES.some(([q, rr]) => dist(H.at(x, z), q) < rr + 0.25)) continue;
      const ff = gf(x, z), col = P.flowers[(hr() * P.flowers.length) | 0], h = 0.16 + hr() * 0.14;
      n++; if (NEST.near(v.norm(ff.o))) continue;      // the Nest has flowers of its own
      lathe(mb, ff, [[0.01, 0], [0.008, h]], P.moss, 4);
      ball(mb, ff, 0, h + 0.025, 0, 0.045, col, 7);
    }
  }

  // the orchard (ORCHARD), dressed for the real season: blossom in spring, small green fruit in summer,
  // crimson and gold apples in autumn, frosted bare branches in winter. The basket is under a little roof
  // and always holds stored apples, so there's an apple in every season.
  // It draws on its own random sequence and adds its obstacles only after the woodland is placed, so the
  // woods and bushes stand exactly where they did before the orchard was rebuilt (and in every season).
  const late = [];
  for (let k = 0; k < 84; k++) rand();   // what the old orchard drew from the woodland's sequence
  // and the old trees' footprints, held while the woodland is placed, then swapped for the real ones
  const oldFr = frameAt(PLACES.orchard, 0.3), held = [[-1.8, -1.5], [1.8, -1.5], [-1.8, 1.5], [1.8, 1.5]].map(([x, z]) => [v.norm(place(oldFr, x, 0, z)), 0.35, 0, false, true]);
  OBSTACLES.push(...held);
  {
    const O = ORCHARD, fr = O.frame, g = (x, z, h = 0) => groundFrame(fr, x, z, h);
    const rand = rng(235);
    const apple = (tb, tf, x, y, z, r, col) => {
      ball(tb, tf, x, y, z, r, col, 9);
      lathe(tb, tf, [[0.012, 0], [0.008, 0.07]], P.trunk, 4, [x, y + r * 0.85, z]);
      ellipsoid(tb, tf, [x + 0.035, y + r + 0.035, z], [0.035, 0.008, 0.018], P.leaf, 6);
    };
    O.treeInfo = [];
    O.trees.forEach(([x, z], i) => {
      const n = v.norm(place(fr, x, 0, z));
      O.treeInfo.push(tree('apple', n, i * 1.9 + 0.4, 2.35 + 0.05 * i)); late.push([n, 0.3, 0, false, true]);
      // windfalls under the autumn trees
      if (season === 'autumn') for (let k = 0; k < 2; k++) { const gf = g(x + (rand() - 0.5) * 1.2, z + (rand() - 0.5) * 1.2); apple(mb, gf, 0, 0.1, 0, 0.1, k ? P.apple : P.gold); }
    });
    // the basket under its little roof: woven bands, a handle, a heap of stored apples
    {
      const b = g(O.basket[0], O.basket[1], Math.PI / 2);
      for (const sx of [-0.32, 0.32]) for (const sz of [-0.26, 0.26]) lathe(mb, b, [[0.03, -0.05], [0.03, 0.82]], P.timber, 6, [sx, 0, sz]);
      box(mb, subFrame(b, 0, 0.86, 0, 0), [0, 0, 0], [0.44, 0.03, 0.36], P.plank);
      const weave = [[0.24, 0], [0.27, 0.06], [0.29, 0.12], [0.3, 0.18], [0.3, 0.24]];
      for (let k = 0; k < weave.length - 1; k++) lathe(mb, b, [weave[k], weave[k + 1]], k % 2 ? P.timber : P.wicker, 18);
      lathe(mb, b, [[0.3, 0.24], [0.32, 0.26], [0.001, 0.26]], P.timber, 18, [0, 0, 0], null, [1, 1, 1]);
      tube(mb, b, [[-0.29, 0.25, 0], [-0.2, 0.44, 0], [0, 0.5, 0], [0.2, 0.44, 0], [0.29, 0.25, 0]], 0.018, P.wicker, 5);
      for (let k = 0; k < 6; k++) { const a = k / 6 * 6.28 + 0.3, r = k ? 0.13 : 0; apple(mb, b, Math.cos(a) * r, 0.3 + (k ? 0 : 0.06), Math.sin(a) * r, 0.085, k % 3 === 1 ? P.gold : P.apple); }
      late.push([O.at(O.basket[0], O.basket[1]), 0.3]);
    }
    // a modest bench facing the basket across the path
    {
      const b = g(O.bench[0], O.bench[1], -Math.PI / 2), H = O.benchSeatHeight;
      box(mb, subFrame(b, 0, H, 0), [0, 0, 0], [0.55, 0.04, 0.2], P.plank);
      box(mb, subFrame(b, 0, H + 0.3, 0.2), [0, 0, 0], [0.55, 0.05, 0.025], P.plank);
      for (const sx of [-0.45, 0.45]) { box(mb, subFrame(b, sx, H / 2 - 0.05, 0), [0, 0, 0], [0.04, H / 2 + 0.05, 0.17], P.timber); box(mb, subFrame(b, sx, H + 0.16, 0.2), [0, 0, 0], [0.03, 0.16, 0.025], P.timber); }
      late.push([O.at(O.bench[0], O.bench[1]), 0.45]);
    }
    // short fence pieces: two posts and two rails each
    for (const [x, z, h] of O.fences) {
      const f = g(x, z, h);
      for (const sx of [-0.55, 0.55]) lathe(mb, f, [[0.035, -0.1], [0.035, 0.55], [0.001, 0.6]], P.timber, 6, [sx, 0, 0]);
      for (const y of [0.22, 0.42]) box(mb, subFrame(f, 0, y, 0), [0, 0, 0], [0.62, 0.025, 0.02], P.plank);
    }
    // clover in the grass between the rows and round the edges (short, so the trees stay the subject)
    for (let k = 0; k < 40; k++) {
      const x = (rand() < 0.5 ? -1 : 1) * (1.0 + rand() * 1.9), z = -0.6 + rand() * 4.0;
      if (Math.hypot(x - O.musicBox[0], z - O.musicBox[1]) < 0.45 || Math.hypot(x - O.basket[0], z - O.basket[1]) < 0.45 || Math.hypot(x - O.bench[0], z - O.bench[1]) < 0.6) continue;
      const c = g(x, z, rand() * 6.28), col = season === 'winter' ? mix(P.clover, P.frost, 0.35) : P.clover;
      for (let j = 0; j < 3; j++) { const a = j / 3 * 6.28; ellipsoid(mb, c, [Math.cos(a) * 0.035, 0.04, Math.sin(a) * 0.035], [0.035, 0.008, 0.035], col, 6); }
      if (season !== 'winter' && k % 4 === 0) ball(mb, c, 0, 0.09, 0, 0.022, P.cream, 6);
    }
  }

  // woodland groves, kept off the paths and away from the places
  const randomPoint = () => { const z = rand() * 2 - 1, a = rand() * Math.PI * 2, r = Math.sqrt(1 - z * z); return [r * Math.cos(a), z, r * Math.sin(a)]; };
  const grove = p => Math.sin(p[0] * 2.3 + 1.1) * Math.cos(p[1] * 2.1 - p[2] * 1.7);
  const trees = [], spots = [], bushSpots = [];
  let guard = 0;
  while (trees.length < Math.round(34 * ROOMIER * 0.72) && guard++ < 90000) {
    const p = randomPoint();
    if (grove(p) < -0.05 || asPlanted(p) < 1.9 || placeDistance(p) < 4.0) continue;
    if (dist(p, SPRUCE.n) < 5.4 || inClearing(p, 0.6) || trees.some(q => dist(p, q) < 2.3) || OBSTACLES.some(([q, r]) => dist(p, q) < r + 1.4)) continue;
    const turn = rand() * 6.28, kind = rand(), s = 0.85 + rand() * 0.35, other = rand();
    spots.push({ p, turn, kind, other }); OBSTACLES.push([p, 0.35 * s, 0, false, true]);
    trees.push(p);
  }
  // Which tree stands where, and how tall: as tall as there's room for, up to its sheet's own proportions beside a doll. So the ones
  // by the path are young, and the old ones are deep in the wood. Lanterns hang in a few you walk past, never two side by side
  for (const { p, turn, kind, other } of spots) {
    const next = Math.min(...[...trees, ...ORCHARD.treeInfo.map(t => t.n), TREES[0].n].filter(q => q !== p).map(q => dist(p, q))), way = asPlanted(p), room = Math.min(next * 0.62, way - 0.45);
    const name = kind < 0.45 ? (room > 1.5 ? 'whispering' : 'woodland') : kind < 0.7 ? 'cloudblossom' : other < 0.5 ? 'moonleaf' : 'woodland', K = SIZES[name];
    tree(name, p, turn, Math.min(K.tall, Math.max(K.least, room / K.reach)), way < 3.4 && !TREES.some(t => t.lit && dist(t.n, p) < 8));
  }
  guard = 0;
  while (bushSpots.length < Math.round(46 * ROOMIER * 0.85) && guard++ < 90000) {
    const p = randomPoint();
    if (asPlanted(p) < 1.0 || placeDistance(p) < 2.6 || byTheSpruce(p) || inClearing(p, -0.4) || OBSTACLES.some(([q, r]) => dist(p, q) < r + 0.6)) continue;
    const turn = rand() * 6.28, pick = rand(), kind = ['moonshrub', 'berry', 'garden'][Math.floor(pick * 3)];
    BUSHES.push({ n: p, kind, turn, high: SIZES[kind].least + (SIZES[kind].tall - SIZES[kind].least) * (pick * 3 % 1) });
    bushSpots.push(p);
  }
  let patches = 0; guard = 0;      // any that would come up where the house and its new bit of path are is left out
  while (patches < Math.round(26 * RADIUS / 7) && guard++ < 90000) {
    const p = randomPoint(), pd = asPlanted(p);
    if (pd < 0.7 || pd > 1.3 || placeDistance(p) < 2.4 || byTheSpruce(p) || OBSTACLES.some(([q, r]) => dist(p, q) < r + 0.3)) continue;
    const fr = frameAt(p, rand() * 6.28), to = dist(p, COTTAGE.n) < 6.4 || pathDistance(p) < 0.7 || dist(p, MOON_GARDEN.n) < MOON_GARDEN.room + 0.4 ? new MeshBuilder() : mb, col = P.flowers[(rand() * P.flowers.length) | 0];
    for (let k = 0; k < 6; k++) {
      const x = (rand() - 0.5) * 0.7, z = (rand() - 0.5) * 0.7, h = 0.22 + rand() * 0.12;
      lathe(to, fr, [[0.012, 0], [0.01, h]], P.moss, 4, [x, 0, z]);
      ball(to, fr, x, h + 0.03, z, 0.055, col, 8);
    }
    patches++;
  }
  // The Mitten Spruces come last. Three young ones take the places of trees already standing: the nearest to the cottage, to the pond and to the hill
  for (const at of [PLACES.cottage, DOCK.pond.centre, PLACES.hill]) { const t = TREES.filter(t => t.kind !== 'mitten' && t.kind !== 'willow' && t.kind !== 'apple' && !t.lit && asPlanted(t.n) > 2.9).sort((a, b) => dist(a.n, at) - dist(b.n, at))[0], K = SIZES.mitten, next = Math.min(...TREES.filter(q => q !== t).map(q => dist(q.n, t.n))), high = Math.min(K.tall, Math.max(K.least, Math.min(next * 0.62, asPlanted(t.n) - 0.9) / K.reach)); Object.assign(t, { kind: 'mitten', high, crown: K.crown * high, reach: K.reach * high, lit: false }); }
  OBSTACLES.push([SPRUCE.n, 0.78, 0, false, true]);
  TREES.push({ n: SPRUCE.n, kind: 'nightcap', turn: SPRUCE.turn, high: SPRUCE.high, crown: SIZES.nightcap.crown * SPRUCE.high, reach: SIZES.nightcap.reach * SPRUCE.high, lit: true, front: SPRUCE.front });
  for (const h of held) OBSTACLES.splice(OBSTACLES.indexOf(h), 1);
  OBSTACLES.push(...late);
  makeRoomForTheNest(); makeRoomForTheCottage(); standWaymarks(); makeRoomForTheMoonGarden();
  // Move only the two trees and three bushes in the new bakery footprint into the vacated clearing.
  const former = frameAt(oldBakery, 0);
  const transplant = (plants, radius, offsets) => {
    const moved = plants.filter(t => dist(t.n, SITES.bakery.n) < radius);
    if (moved.length > offsets.length) throw new Error('Recheck planting at the bakery');
    moved.forEach((t, i) => {
      const base = OBSTACLES.find(o => o[0] === t.n);
      t.n = groundFrame(former, ...offsets[i]).u;
      if (base) base[0] = t.n;
    });
  };
  transplant(TREES, 4.4, [[-1.5, 0], [1.5, 0]]);
  transplant(BUSHES, 3.9, [[0, 1.7], [-1, -1.7], [1, -1.7]]);
  // plain round stand-ins, for a page that has no trees of its own or hasn't got them yet
  const plain = { woodland: P.leaf, whispering: P.leaf2, cloudblossom: P.blossom, moonleaf: P.lavender, willow: P.lavender, apple: P.leaf2, mitten: P.fir, nightcap: P.fir };
  const roundTree = t => {
    const mb = new MeshBuilder(), fr = frameAt(t.n, t.turn), s = t.high / 3.15; lathe(mb, fr, [[0.2 * s, -0.1], [0.14 * s, 1.2 * s], [0.1 * s, 1.8 * s]], P.trunk, 10);
    if (t.kind === 'mitten' || t.kind === 'nightcap') lathe(mb, fr, [[0.95 * s, 0.75 * s], [0.62 * s, 1.7 * s], [0.02, 3.0 * s]], P.fir, 16);      // the evergreen
    else if (season === 'winter') for (let i = 0; i < 5; i++) { const x = Math.cos(i * Math.PI * 0.4) * s, z = Math.sin(i * Math.PI * 0.4) * s; tube(mb, fr, [[0, 1.22 * s, 0], [0.52 * x, 1.78 * s, 0.52 * z], [0.88 * x, 2.34 * s, 0.88 * z]], 0.065 * s, P.trunk, 6); }
    else { const c = mix(plain[t.kind], hex(SEASONS[season].canopy), season === 'autumn' ? 0.78 : 0.22); ball(mb, fr, 0, 2.15 * s, 0, 1.0 * s, c, 18); ball(mb, fr, 0.62 * s, 1.85 * s, 0.2 * s, 0.68 * s, mix(c, P.cream, 0.06), 14); ball(mb, fr, -0.5 * s, 1.95 * s, -0.35 * s, 0.72 * s, mix(c, P.moss, 0.12), 14); }
    return mb.finish();
  };
  const treeMeshes = TREES.map(roundTree), hedge = new MeshBuilder();
  for (const b of BUSHES) { const fr = frameAt(b.n, b.turn), c = b.kind === 'moonshrub' ? P.moss : P.leaf2; ball(hedge, fr, 0, 0.3, 0, 0.36, c, 14); ball(hedge, fr, 0.33, 0.22, 0.1, 0.26, mix(c, P.grass2, 0.3), 12); }
  DECOR_COUNTS.trees = trees.length; DECOR_COUNTS.bushes = bushSpots.length;
  return { cottage: plainHouse.finish(), seats: seats.finish(), lit: mb.finish(), glow: glow.finish(), water: water.finish(), trees: treeMeshes, bushes: hedge.finish(), cozy: cozy.finish(), festive: festive.finish(), motes: motes.finish() };
}

export { place, dirOf, subFrame, disc };
