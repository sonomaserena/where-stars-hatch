// The hatchling's quirks (design 4, "Hatchling to Budling"; D-032). Hard aspects give quirks, never
// penalties: each square or opposition between the two charts, strongest first, gives the little one a
// habit, shaped by the planet in it with the most to say about how it behaves (PICK). Three in nearly
// every garden. A garden without three gets honest stand-ins, clearly labelled, never a made-up contact.
//
// Each quirk is found through a small encounter in the world (game.js): it does the thing, you respond,
// and a Bond Book page explains the real contact behind it, with See the connection. The list is fixed
// the night it hatches and kept with the hatchling, so a later table never changes one that exists.
// What is kept is the habit and the two planets and the aspect's kind: no signs, degrees or births.
// Engine-free.
import { synastry, NAME } from './chart.js';
import { BOND } from './content.js';

export const QUIRK_COUNT = 3;
// each planet's habit, and where it shows: anywhere you stop, or at one place in the garden
export const KIND_OF = { sun: 'showoff', moon: 'circles', mercury: 'chatter', venus: 'preen', mars: 'pounce',
  jupiter: 'tiptoe', saturn: 'stillness', uranus: 'zoomies', neptune: 'staring', pluto: 'digging' };
export const WHERE = { showoff: 'anywhere', circles: 'anywhere', pounce: 'anywhere', zoomies: 'anywhere', preen: 'after a cuddle',
  chatter: 'the frog at dusk', tiptoe: 'the hilltop', stillness: 'the dock bench', staring: 'the pond’s edge', digging: 'the orchard' };
// of the two planets in a contact, the one whose habit it becomes: the personal planets first
const PICK = ['moon', 'mercury', 'venus', 'mars', 'sun', 'jupiter', 'saturn', 'neptune', 'uranus', 'pluto'];
// stand-ins, in order: habits that show anywhere, so a garden of stand-ins can always find them all
const STAND_INS = ['circles', 'preen', 'showoff', 'pounce', 'zoomies'];

export function quirksOf(charts) {
  const S = synastry(charts.a, charts.b), hard = S.filter(x => x.type === 'square' || x.type === 'opposition');
  // certain contacts first; one that leans on a Moon without a birth time only if there aren't enough
  const ordered = [...hard.filter(x => !x.timeDependent), ...hard.filter(x => x.timeDependent)];
  const out = [], used = new Set();
  for (const x of ordered) {
    if (out.length >= QUIRK_COUNT) break;
    const planet = PICK.find(p => (p === x.a || p === x.b) && !used.has(KIND_OF[p]));
    if (!planet) continue;
    used.add(KIND_OF[planet]);
    out.push({ kind: KIND_OF[planet], planet, planets: [x.a, x.b], type: x.type, symbolic: false });
  }
  for (const kind of STAND_INS) {
    if (out.length >= QUIRK_COUNT) break;
    if (!used.has(kind)) { used.add(kind); out.push({ kind, symbolic: true }); }
  }
  return out;
}

// where a kept quirk's contact sits in the pair's synastry now, for See the connection (-1: none)
export function quirkAspect(q, charts) {
  if (q.symbolic || !charts?.a || !charts?.b) return -1;
  return synastry(charts.a, charts.b).findIndex(x => x.a === q.planets[0] && x.b === q.planets[1] && x.type === q.type);
}

// The Bond Book page: what it does, and the real contact behind it told as the Almanac Tale (Celestial
// Storybook English 4A.06): the temperaments, whose planet sits where, the habit that grows out of it, then
// the real term. The first page found also carries the tale's framing line.
const poss = n => n + (/s$/i.test(n) ? '’' : '’s');
export function talePage(q, names, hatchName) {
  const T = BOND.tale, [pa, pb] = q.planets, label = p => T.label[p] || NAME[p];
  const temps = [...new Set([pa, pb])].map(p => T.temperament[p]).filter(Boolean);
  const told = temps.length ? T.opening + temps.join(', and ') + '. ' : '';
  return told + `With ${poss(names.a)} ${label(pa)} ${T.away[q.type]} ${poss(names.b)} ${label(pb)}, ${BOND.kinds[q.kind][q.type].replace(/\{n\}/g, hatchName)} ${T.term[q.type]}`;
}
export function quirkPage(q, names, charts, hatchName = 'your hatchling', family = 'bunny', first = false) {
  const K = BOND.kinds[q.kind], frills = family === 'axolotl';
  const own = t => (frills ? t.replace(/\bears\b/g, 'frills').replace(/\bear\b/g, 'frill') : t).replace(/\{n\}/g, hatchName);
  const i = quirkAspect(q, charts), x = i >= 0 ? synastry(charts.a, charts.b)[i] : null;
  const why = q.symbolic ? BOND.symbolic : (first ? BOND.tale.frame + ' ' : '') + own(talePage(q, names, hatchName)) + (x?.timeDependent ? ' ' + BOND.loose : '');
  return { kind: q.kind, title: own(K.title), does: own(K.does), why, aspect: i, symbolic: !!q.symbolic };
}
