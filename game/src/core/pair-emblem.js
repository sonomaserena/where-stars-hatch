// The pair's emblem (game design, "The pair's emblem"): two stars on the cottage door, the upper in the first person's colour and the lower
// in the second's, and on each one point that catches more light. Which point comes from the kind of aspect their charts make most often.
// Worked out on the device each time it's wanted and never saved. All that goes on from here is two colours from the egg's palette and one
// of five points: no degrees, orbs, birthdays, places or names. It says something about the two of them, so it's no promise of anonymity.
import { ASPECTS, elements, synastry } from './chart.js';
import { STAR_COLOURS, strongest } from './hatching.js';

const TYPES = ASPECTS.map(a => a.type);      // conjunction, sextile, square, trine, opposition: always counted in this order

/** a, b: each person's strongest element, in the order they're saved. types: the kind of each contact between them. Null leaves both stars gold */
export function pairEmblem(a, b, types = []) {
  if (!Object.hasOwn(STAR_COLOURS, a) || !Object.hasOwn(STAR_COLOURS, b)) return null;
  const counts = TYPES.map(t => types.filter(x => x === t).length), most = Math.max(...counts);
  return { upper: STAR_COLOURS[a], lower: STAR_COLOURS[b], facet: most ? counts.indexOf(most) : null };
}

/** The same, from two saved charts. Contacts that would change with an unknown birth time are left out */
export function emblemOf(charts) {
  const { a, b } = charts || {};
  if (!a?.lon || !b?.lon || !Object.keys(a.lon).length || !Object.keys(b.lon).length) return null;
  return pairEmblem(strongest(elements(a)), strongest(elements(b)), synastry(a, b).filter(c => !c.timeDependent).map(c => c.type));
}
