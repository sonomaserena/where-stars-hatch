// How a Budling leaves the ground (D-201). It hops, and it may flutter as it does, but the flutter gets it nowhere: what goes up comes straight down again, at the pace
// things really fall, and it covers ground on its feet. Only a Bloom flies (phase 5.4). Hatchlings keep their own bounce.
const G = 9.8;
/** The most a Budling clears what it's hopping over, and the furthest it pounces, in metres */
export const CLEAR = 0.11, REACH = 0.25;
/** One hop from a height to a height: how long it takes, and where it is at k (0 to 1) of the way. Nothing in it can hold anyone up. */
export function hopArc(h0 = 0, h1 = h0, clear = CLEAR) {
  const top = Math.max(h0, h1) + clear, rise = Math.sqrt(2 * (top - h0) / G), long = rise + Math.sqrt(2 * (top - h1) / G);
  return { long, top, at: k => { const t = k * long - rise; return top - G * t * t / 2; } };
}
/** The same hop on the spot, begun at `from`: how high it is at t */
export const HOP_TIME = hopArc().long;
export const hopLift = (t, from = 0) => (t > from && t < from + HOP_TIME ? hopArc().at((t - from) / HOP_TIME) : 0);
