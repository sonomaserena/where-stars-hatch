// What a hatchling inherits from the two charts beyond its family (design 4, "What the charts change";
// D-025). Like a child from two parents, it takes something from each person, and every trait can be
// traced back to what made it:
//   coat      one felt colour from each person's own strongest element, felted together
//   markings  each person's Moon leaves a mark: fire a rosy blush, water freckles, earth soft spots on the
//             crown, air a little crescent on the forehead. Two Moons of one element give one mark, deeper.
//   tail      the closest Mars contact between the charts: none, a short sweet tail; an easy one (a
//             conjunction, trine or sextile), a tail that curls up; one with push in it (a square or an
//             opposition), a long tail that sweeps and is never quite still.
// The tables start from the Astral Bloom prototype's (D-016), refined for this game. Engine-free.
import { synastry, signOf, elementOf, SIGNS, NAME } from './chart.js';
import { inherit } from './hatching.js';

export const COLOUR_NAME = { fire: 'peach', earth: 'sage', air: 'butter yellow', water: 'lavender' };
export const MARK_OF = { fire: 'blush', water: 'freckles', earth: 'spots', air: 'crescent' };

export function traits(charts) {
  const { family, elements: el, colours } = inherit(charts);
  const coat = { a: { element: el.a, colour: colours[0], name: COLOUR_NAME[el.a] }, b: { element: el.b, colour: colours[1], name: COLOUR_NAME[el.b] } };
  // each person's Moon
  const moon = who => {
    const c = charts[who], sign = signOf(c.lon.moon), element = elementOf(sign), u = c.uncertain?.moon;
    return { who, sign: SIGNS[sign], element, kind: MARK_OF[element], colour: who === 'a' ? colours[0] : colours[1],
      unsure: !!(u && elementOf(u[0]) !== elementOf(u[1])) };   // a Moon that could change element with the time
  };
  const ma = moon('a'), mb = moon('b');
  const markings = ma.kind === mb.kind ? [{ ...ma, both: true, other: mb }] : [ma, mb];
  // the closest Mars contact, certain ones first; its place in the synastry list is how Our chart finds it
  const S = synastry(charts.a, charts.b), withMars = S.map((x, i) => [x, i]).filter(([x]) => x.a === 'mars' || x.b === 'mars');
  const best = withMars.find(([x]) => !x.timeDependent) || withMars[0] || null;
  const tail = !best ? { kind: 'short', aspect: null }
    : { kind: best[0].type === 'square' || best[0].type === 'opposition' ? 'sweep' : 'curl', aspect: best[1], contact: best[0] };
  return { family, coat, markings, tail };
}

// what the renderer needs to dress the hatchling (creatures.js prepareCreature)
export const lookOf = t => ({ coat: [t.coat.a.colour, t.coat.b.colour], tail: t.tail.kind,
  markings: t.markings.map(m => ({ kind: m.kind, colour: m.colour, both: !!m.both })) });

// The Look Closer page's lines (design 9): plain, warm, and exact about what made each trait.
const poss = n => n + (/s$/i.test(n) ? '’' : '’s');
export function traitLines(t, names) {
  const N = w => names[w];
  const coat = t.coat.a.element === t.coat.b.element
    ? `${t.coat.a.name[0].toUpperCase() + t.coat.a.name.slice(1)} felted through and through: ${t.coat.a.element} is strongest in both your charts.`
    : `${poss(N('a'))} ${t.coat.a.name} and ${poss(N('b'))} ${t.coat.b.name}, felted together. Each is the colour of that person’s strongest element: ${t.coat.a.element} for ${N('a')}, ${t.coat.b.element} for ${N('b')}.`;
  const why = { blush: 'a fire Moon keeps a little warmth showing', freckles: 'a water Moon leaves little drops wherever it’s been',
    spots: 'an earth Moon, steady and patterned like stones in a stream', crescent: 'a little moon for an air Moon, light and easy to spot' };
  const what = { blush: 'Rosy cheeks', freckles: 'Freckles', spots: 'Soft spots on its crown', crescent: 'A little gold crescent on its forehead' };
  const markings = t.markings.map(m => {
    const from = m.both ? `both your Moons, ${poss(N('a'))} in ${m.sign} and ${poss(N('b'))} in ${m.other.sign}, so it came through twice as clearly` : `${poss(N(m.who))} Moon in ${m.sign}`;
    const loose = (m.unsure || m.other?.unsure) ? ` Without ${m.both ? 'both' : poss(N(m.who))} birth time${m.both ? 's' : ''} that Moon could sit in the next sign, so hold this one loosely.` : '';
    return { kind: m.kind, who: m.both ? 'both' : m.who, text: `${what[m.kind]}, from ${from}: ${why[m.kind]}.${loose}` };
  });
  const c = t.tail.contact, contact = c && `${poss(N('a'))} ${NAME[c.a]} ${c.type} ${poss(N('b'))} ${NAME[c.b]}`;
  const tail = t.tail.kind === 'short' ? 'A short, sweet tail. Neither Mars sits close to anything in the other chart, so it saves its energy for cuddles.'
    : t.tail.kind === 'curl' ? `A tail that curls up at the end, from ${contact}: Mars meets the other chart easily, and the tail shows it’s pleased.`
    : `A long tail that sweeps and is never quite still, from ${contact}: a Mars contact with some push in it.`;
  return { coat, markings, tail };
}
