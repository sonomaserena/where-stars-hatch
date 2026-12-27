// The Nest (D-101, D-126): how Mrs. Birdsong's house sits in the ground, what each moment shows, and the strands on its roof.
// The house itself is look/nestPack.js, drawn by render/nest.js. Where it stands is NEST in world.js. Engine-free.
// x and z are in the house's own metres: its front faces +z, its middle is 0, 0, and its floor is STEP above the ground in front.
const clamp = x => Math.min(1, Math.max(0, x)), mix = (a, b, t) => a + (b - a) * t, ease = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = ease(0, 1, x - i), v = ease(0, 1, y - j); return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v); };

export const STEP = 0.15;       // the doorstep's height, and the house's floor
export const SINK = 0.78;       // how far the house is let into the planet, so the ground meets the doorstep instead of curving away from it
export const EDGE = 4.6;        // past this many metres from its middle, the planet is only itself

/** The room's bank (experiments/lookdev-room/nest.js): level in front, climbing round the sides to the eave. True against the wall. */
export function bank(x, z) {
  const a = Math.abs(Math.atan2(x, z)) * 180 / Math.PI;
  return (1.70 * ease(38, 104, a) + 0.20 * ease(120, 180, a)) * ease(1.2, 2.0, Math.hypot(x, z)) * (0.94 + 0.12 * noise(x * 1.3 + 9, z * 1.3 + 4));
}
/** The ground round the house, in its own metres. The room is flat and lets the bank run on for four metres. Here it comes down to
 *  the planet sooner. `round`: how high the bare planet is at that spot. */
export function ground(x, z, round) {
  const r = Math.hypot(x, z), side = ease(42, 78, Math.abs(Math.atan2(x, z)) * 180 / Math.PI);
  return mix(bank(x, z), round, ease(mix(3.45, 2.35, side), mix(4.0, EDGE, side), r));
}
/** The room's ground (experiments/lookdev-room/nest.js), which the packed flowers and fallen leaves were stood on: its bank runs on for four metres. */
export function roomGround(x, z) {
  const r = Math.hypot(x, z), a = Math.abs(Math.atan2(x, z)) * 180 / Math.PI;
  return bank(x, z) * (1 - ease(2.25, 2.25 + mix(2.6, 4.2, ease(70, 180, a)), r)) + 0.05 * (noise(x * 2.1, z * 2.1) - 0.5) * ease(2.9, 3.8, r);
}
/** How far onto the doorstep a spot is: 1 on it, 0 off it, and in between on its worn edge. */
export const onStep = (x, z, grow = 0) => 1 - ease(0.93, 1.03, (((x - 0.02) / (1.95 + grow)) ** 4 + ((z - 2.62) / (0.78 + grow)) ** 4) ** 0.25);
/** Where the slippers stand, and never move from: x, z and how much room they take. */
export const SLIPPERS = [-1.1, 2.72, 0.24];

/** The mossy stones round it: x, z, size, turn. The room has two more, where her chairs and her telescope stand in the garden. */
export const BOULDERS = [[-2.85, 2.35, 0.55, 20], [-2.15, 3.85, 0.56, 130], [2.75, 2.60, 0.52, 250], [-3.4, 3.9, 0.45, 300], [3.6, 2.95, 0.6, 10]];

/** Her armchairs, as sculpted, fitted to whoever sits in them: how far behind the sitter's heels the middle is, and how wide, high and
 *  deep. Hers is shallower, so her calves hang in front of the seat. The other's back is Button's perch (songbird.js). */
export const ARMCHAIRS = [['chair', 0.45, [0.9, 0.81, 0.72]], ['otherChair', 0.35, [0.9, 0.77, 0.8]]];

// What each moment shows. The rule under all of them: while she's out nothing's lit and nothing smokes, and there's never a second shadow
export const MOMENTS = {
  out: {},                                                                          // every evening so far: she's at the telescope, or in her chair
  reading: { home: true, lit: true, shadow: true, smoke: true, boots: true, weather: true },   // wet days, once the weather's in (build plan 4.5)
  asked: { home: true, lit: true, smoke: true, boots: true },                       // now and then of an evening, she asks you in (nestVisit.js)
  open: { home: true, lit: true, smoke: true, open: true },                         // the door, as she comes to it. Her boots are on her feet
  goodnight: { home: true, lit: true, smoke: true, boots: true, open: true },       // the door again, as you leave. She's staying in
};
/** The strands friends' gifts leave in the yarn (D-105). One at a time, in the order they're given, and never fewer. */
export const MOST_STRANDS = 13;
export const strandsOf = garden => Math.min(MOST_STRANDS, Math.max(0, Math.floor(Number(garden?.birdsong?.strands) || 0)));
export function addStrand(garden) { garden.birdsong.strands = Math.min(MOST_STRANDS, strandsOf(garden) + 1); return garden.birdsong.strands; }
