// The Moon Garden (LM-01, D-144): how big it is, where its twelve plots are, and the spots where somebody kneels, sits or climbs up. What it looks
// like is look/moonGarden.js, and where it stands on the planet is core/world.js. x and z are the garden's own metres: its middle is 0, 0, and +x is
// the bench, with its back to the cottage and the path. Heights count from the foot of the stones. Engine-free.
//
// Nothing here plants anything. Everybody's garden is bare soil until planting is made (build plan 6.4), and only the test room's has flowers in it.
// Never put a sign, a glyph or a number on a plot. A flower keeps the colour it opened with, and nothing wilts, in any season.

/** Where it stands. at: metres from the middle of the cottage, to the right of its door and out in front of it. turn: degrees more than facing its bench's back to the door. scale: 1 is the size Serena approved. */
export const SITE = Object.freeze({ at: [-6.70, 7.60], turn: 0, scale: 1 });
export const SIZE = Object.freeze({ doll: 1.7, hatchling: 0.6, rim: 1.8, wall: 0.18, height: 0.4, outer: 2.15, apron: 1.2, middle: 0.45, proud: 0.05, bench: 1.3, seat: 0.6, crest: 1.12, plant: 1.29 });
export const SOIL = SIZE.height - 0.06, INSIDE = SIZE.rim - SIZE.wall, RAIL = SIZE.rim - SIZE.wall / 2, REAR = SIZE.rim + 0.17;
/** From its middle to where the clear grass for walking round it ends. */
export const ROOM = SIZE.outer + SIZE.apron;
/** How far it keeps you out: the stones, and the bench, which is inside them. */
export const SOLID = SIZE.outer - 0.03;

// ---------- the ground ----------
export const LEVEL = 2.35, EDGE = 3.6;      // level as far as the stones, then easing back to the round planet
const ease = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** round: how high the bare planet is at that spot. */
export const ground = (x, z, round, scale = 1) => round * ease(LEVEL * scale, EDGE * scale, Math.hypot(x, z));
/** How far it's let into the planet, so the level part meets the grass at the stones. */
export const sink = (radius, scale = 1) => radius - Math.sqrt(radius * radius - (LEVEL * scale) ** 2);

// ---------- the plots ----------
const RAD = Math.PI / 180, DYES = ['#E87E84', '#A98AD1', '#F4BE46', '#82A9DC', '#EE9868', '#F4E6CE'];
export const DYE_BOOK = Object.freeze(DYES);
/** What the Moon's sign (0 to 11) dyes a flower. */
export const dyeOf = moonSign => DYES[moonSign % 6];
export const STAGES = Object.freeze(['Just planted', 'Two leaves', 'Thread of colour', 'In bloom', 'Two on one stem']);      // 1 to 5. 0 is bare soil
// The twelve, with the Moon signs of the approved arrangement. A plant can't be changed once it's made
export const PLOTS = Object.freeze([2, 5, 0, 9, 4, 7, 6, 1, 8, 3, 10, 11].map((moonSign, i) => Object.freeze({ angle: i * 30, moonSign, color: dyeOf(moonSign) })));
export const EMPTY = Object.freeze(Array(12).fill(0));
export const FILLS = Object.freeze({ empty: EMPTY, sparse: Object.freeze([0, 0, 3, 0, 0, 1, 0, 2, 0, 0, 3, 0]), half: Object.freeze([0, 4, 0, 2, 0, 5, 4, 3, 0, 5, 0, 4]), full: Object.freeze([4, 5, 4, 4, 5, 4, 5, 4, 5, 4, 4, 5]) });
/** What's growing, plot by plot. A real garden has nothing in it yet. choices: the test room's, or null. */
export function growing(choices) {
  if (!choices) return EMPTY;
  const row = FILLS[choices.plots] || FILLS.full, only = choices.gardenMotion === 'settle' ? 1 : choices.gardenMotion === 'open' ? 3 : Number(choices.growth) || 0;
  return only ? Object.freeze(row.map(s => s && only)) : row;
}

// ---------- sitting on the bench ----------
// Where someone's own feet are for the Sit clip, which settles them 0.22 m back and 0.3 m up from there (as on the dock's bench). Snow makes the seat a little higher
const SETTLE = 0.22, HIPS = 0.27, BACK = 0.11;      // BACK: how far forward of the middle of the seat you both are, so nobody's back or tail goes through the slats
/** The way up. side: which end of the bench you come from, -1 or 1. You take the half on your side, and the little one has the other. Points in the garden's metres, from the grass beside it, over the stones and along the rim, to sitting. */
export function wayUp(side, snow = false) {
  const on = (deg, r, y) => [r * Math.cos(deg * RAD), y, side * r * Math.sin(deg * RAD)], rim = SIZE.height + 0.02;
  return [on(38, SIZE.outer + 0.35, 0), on(37, SIZE.outer - 0.2, 0.36), on(32, RAIL - 0.02, rim), on(24, RAIL - 0.16, rim), [RAIL + 0.06 - BACK - SETTLE, SIZE.seat - HIPS + (snow ? 0.04 : 0), side * 0.31]];
}
/** Where the little one hops up from, and its place beside you, turned a little your way so its tail goes past the end of the bench. side: the end it's on. */
export const besideYou = (side, snow = false) => ({ face: [-Math.cos(50 * RAD), -side * Math.sin(50 * RAD)], from: [(SIZE.outer + 0.35) * Math.cos(44 * RAD), 0, side * (SIZE.outer + 0.35) * Math.sin(44 * RAD)], seat: [RAIL + 0.03 - BACK, SIZE.seat + 0.01 + (snow ? 0.04 : 0), side * 0.37] });

// ---------- the spots ----------
// Each is { at: [x, y, z], face: [x, z] }, face being the way somebody there looks
const spot = (angle, r, y, out = 1) => Object.freeze({ at: Object.freeze([r * Math.cos(angle * RAD), y, r * Math.sin(angle * RAD)]), face: Object.freeze([out * Math.cos(angle * RAD), out * Math.sin(angle * RAD)]) });
export const SPOTS = Object.freeze({
  /** Where each plant comes up, in the outer half of its plot. */
  plots: Object.freeze(PLOTS.map((p, i) => spot(p.angle + 1.9 * Math.cos(i * 7), SIZE.plant + 0.089 * Math.sin(i * 11), SOIL))),
  /** Kneeling on the grass to plant that plot. */
  kneel: Object.freeze(PLOTS.map(p => spot(p.angle, SIZE.outer + 0.28, 0, -1))),
  /** The bench: one doll in the middle, or two side by side. */
  sit: Object.freeze({ one: spot(0, RAIL + 0.06, SIZE.seat, -1), two: Object.freeze([-0.31, 0.31].map(z => spot(z / RAIL / RAD, RAIL + 0.06, SIZE.seat, -1))) }),
  /** Where their feet come down inside the rim. */
  swing: Object.freeze([0, -0.31, 0.31].map(z => spot(z / RAIL / RAD, INSIDE - 0.1, SIZE.height + 0.03, -1))),
  /** The little one's seat on the middle stone, and its way there along the cords. */
  hatchling: Object.freeze({ at: Object.freeze([0, SOIL + SIZE.proud, 0]), face: Object.freeze([1, 0]) }),
  tiptoe: Object.freeze(PLOTS.map(p => Object.freeze([INSIDE, SIZE.middle].map(r => spot(p.angle + 15, r, SOIL + 0.035, -1))))),
});
