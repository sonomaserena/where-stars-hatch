// What a hatchling inherits from the two charts beyond its family (design 4, "What the charts change";
// D-025). Like a child from two parents, it takes something from each person, and every trait can be
// traced back to what made it:
//   coat      one felt colour from each person's own strongest element, felted together
//   markings  each person's Moon leaves a mark: fire a rosy blush, water freckles, earth soft spots on the
//             crown, air a little crescent on the forehead. Two Moons of one element give one mark, deeper.
//   tail      the closest Mars contact between the charts: none, a short sweet tail; an easy one (a
//             conjunction, trine or sextile), a tail that curls up; one with push in it (a square or an
//             opposition), a long tail that sweeps and is never quite still.
//   venus     each person's Venus embroiders an ornament inside the ear on their side (A's left, B's right;
//             the axolotl's frills), in their colour, its shape from that Venus's element: fire teardrops,
//             earth a leafy sprig, air soft scallops, water waves.
//   spot      the strongest contact between the charts gives it a favourite place in the garden, from the
//             planet in it with the most to say about places (SPOT_OF). The same contact will paint its wings.
// The profile (profileOf) is what it looks like, kept with the hatchling from the night it hatches so it
// never changes and can be drawn the same on any device: no signs, degrees or birth details in it (D-030).
// The tables start from the Astral Bloom prototype's (D-016), refined for this game. Engine-free.
import { synastry, signOf, elementOf, SIGNS, NAME } from './chart.js';
import { inherit } from './hatching.js';

export const COLOUR_NAME = { fire: 'peach', earth: 'sage', air: 'butter yellow', water: 'lavender' };
export const MARK_OF = { fire: 'blush', water: 'freckles', earth: 'spots', air: 'crescent' };
export const VENUS_SHAPE = { fire: 'teardrop', earth: 'sprig', air: 'scallops', water: 'waves' };
// the garden places a hatchling can make its own, and the planet that sends it to each
export const SPOTS = ['step', 'jetty', 'bench', 'hilltop', 'chair', 'orchard'];
export const SPOT_OF = { moon: 'step', asc: 'step', sun: 'hilltop', jupiter: 'hilltop', uranus: 'hilltop', mc: 'hilltop',
  venus: 'orchard', pluto: 'orchard', mars: 'jetty', neptune: 'jetty', mercury: 'chair', saturn: 'bench' };
// of the two planets in the contact, the one that picks: anything before the lights
const PICK = ['venus', 'mars', 'mercury', 'saturn', 'jupiter', 'neptune', 'uranus', 'pluto', 'asc', 'mc', 'moon', 'sun'];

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
  // each person's Venus, on their own side
  const venus = ['a', 'b'].map(who => {
    const c = charts[who], sign = signOf(c.lon.venus), element = elementOf(sign), u = c.uncertain?.venus;
    return { who, sign: SIGNS[sign], element, shape: VENUS_SHAPE[element], colour: who === 'a' ? colours[0] : colours[1],
      unsure: !!(u && elementOf(u[0]) !== elementOf(u[1])) };
  });
  // the strongest contact, certain ones first; with none at all it keeps to the doorstep, and says so
  const si = S.findIndex(x => !x.timeDependent), i = si >= 0 ? si : S.length ? 0 : -1;
  const strongest = i < 0 ? null : S[i], picker = strongest && PICK.find(p => p === strongest.a || p === strongest.b);
  const spot = !strongest ? { place: 'step', symbolic: true, aspect: null }
    : { place: SPOT_OF[picker], planet: picker, aspect: i, contact: strongest, symbolic: false };
  return { family, coat, markings, tail, venus, spot };
}

// The hatchling's celestial genetic profile (design 4): everything about how it looks, fixed at hatching.
// Versioned so a later table never quietly changes a hatchling that already exists.
export const PROFILE_VERSION = 1;
export function profileOf(t) {
  const c = t.spot.contact;
  return { v: PROFILE_VERSION, family: t.family, coat: [t.coat.a.colour, t.coat.b.colour], tail: t.tail.kind,
    markings: t.markings.map(m => ({ kind: m.kind, colour: m.colour, both: !!m.both })),
    venus: t.venus.map(x => ({ shape: x.shape, colour: x.colour })),
    spot: t.spot.place,
    motif: c ? { aspect: c.type, planets: [c.a, c.b] } : { aspect: 'symbolic', planets: [] } };   // for its Bloom wings
}

// what the renderer needs to dress the hatchling (creatures.js prepareCreature): the profile itself
export const lookOf = profileOf;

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
  const shape = { teardrop: ['little teardrops', 'a fire Venus loves out loud'], sprig: ['a leafy sprig', 'an earth Venus shows love by tending things'],
    scallops: ['soft cloud-edge scallops', 'an air Venus loves through talk and play'], waves: ['two little waves', 'a water Venus feels everything, deeply'] };
  const ear = t.family === 'axolotl' ? ['On its left frills', 'On its right frills'] : ['Inside its left ear', 'Inside its right ear'];
  const venus = t.venus.map((x, i) => ({ who: x.who,
    text: `${ear[i]}, ${shape[x.shape][0]} in ${poss(N(x.who))} colour, from ${poss(N(x.who))} Venus in ${x.sign}: ${shape[x.shape][1]}.${x.unsure ? ` Without ${poss(N(x.who))} birth time that Venus could sit in the next sign, so hold this one loosely.` : ''}` }));
  const where = { step: 'the cottage step', jetty: 'the end of the jetty', bench: 'the dock bench', hilltop: 'the top of the hill, by the telescope',
    chair: 'Mrs. Birdsong’s chair', orchard: 'under the apple trees' };
  const because = { venus: 'Venus loves sweet things', mars: 'Mars likes the edge of things', mercury: 'Mercury likes to be where the talking is',
    saturn: 'Saturn knows how to wait, like the Angler', jupiter: 'Jupiter wants the most sky it can get', uranus: 'Uranus wants the widest sky',
    neptune: 'Neptune is drawn to water', pluto: 'Pluto likes deep roots', asc: 'the Ascendant is a doorway', mc: 'the Midheaven is the top of the chart',
    moon: 'the Moon means home', sun: 'the Sun wants to be up in the light' };
  const s = t.spot, sc = s.contact;
  const spot = s.symbolic
    ? `Its favourite spot is ${where.step}, home. No contact between your charts is close enough to choose one, so this is a stand-in, not a reading.`
    : `Its favourite spot is ${where[s.place]}, from ${poss(N('a'))} ${NAME[sc.a]} ${sc.type} ${poss(N('b'))} ${NAME[sc.b]}, the strongest contact between your charts: ${because[s.planet]}.${sc.timeDependent ? ' It leans on a Moon that needs a birth time, so hold this one loosely.' : ''}`;
  return { coat, markings, tail, venus, spot };
}
