// One current check, replaced after the founder accepts it. The permanent choices stay in tryout.
import { cleanChoices, LOOKS, MOVES, CHOICES } from './tryout.js';
import { hairOf } from './you.js';

// Alongside the current art check, both automated routes use a fresh pretend garden.
export const SPEED_CHECK = 'Start with a cool phone, Low Power Mode off and no recording. Each test reopens in a winter garden. Keep the game in view, then copy the speed report.';

export const FEATURE = {
  id: 'lighter-curls', title: 'The lighter curls', tab: 'You',
  start: cleanChoices({ season: 'autumn', place: 'garden', planting: 'fast', family: 'bunny', weather: 'dry', light: 'noon', skin: 'deep', hair: 'afro', haircolour: 'dark-brown' }),
  steps: [
    { title: 'The Afro. Tap yourself, Look closer, turn all the way round. Does it still look like the one you approved?', patch: { hair: 'afro', haircolour: 'dark-brown', skin: 'deep', light: 'noon' }, play: true },
    { title: 'Afro puffs. Look closely at the parting and the little curls by the ears.', patch: { hair: 'puffs', haircolour: 'dark-brown', skin: 'deep' }, play: true },
    { title: 'Box braids. Run in circles, then kneel to plant. Does the game stay smooth?', patch: { hair: 'braids', haircolour: 'honey', skin: 'deep' }, play: true },
    { title: 'Loose curls at dusk, by the dock. Run about, then sit down. Does it stay smooth?', place: 'dock', patch: { hair: 'curls', light: 'dusk' }, play: true },
  ],
};
export const FOLK = {
  juniper: ['Juniper', 'orchard', 'juniperface'], gardener: ['Gardener', 'moongarden', 'gardenerface'],
  angler: ['Angler', 'dock'], frog: ['Pond frog', 'dock'], bird: ['Mrs. Birdsong', 'hill'], button: ['Button', 'hill'],
};
export const PLACES = { orchard: 'Orchard', moongarden: 'Moon Garden', dock: 'Dock', hill: 'Hill', nest: 'Nest', spruce: 'Spruce', doorstep: 'Doorstep', cottage: 'Cottage', garden: 'Garden' };
export const ANIMAL = ['family', 'age', ...LOOKS];
export const NATURAL = Object.fromEntries(['hands', 'mood', 'move', 'gardenerface', 'juniperface', ...Object.keys(FOLK)].map(k => [k, '']));
const live = new Set([...ANIMAL, ...Object.keys(NATURAL), 'skin', 'haircolour', 'light', 'clock', 'weather', 'place', 'house', 'mailbox', 'cupboard', 'speaker', 'feeling', 'callAge']);
export function needsRestart(before, after) {
  if (!before) return true;
  const ordinary = c => ['hatchling', 'budling'].includes(c.age);
  return Object.keys(CHOICES).some(k => before[k] !== after[k] && (
    !live.has(k) && !(k === 'hair' && before.hair !== 'buns' && after.hair !== 'buns' && !hairOf(before.hair).scalp === !hairOf(after.hair).scalp) || k === 'place' && !Object.hasOwn(PLACES, after.place) ||
    ANIMAL.includes(k) && !(ordinary(before) && ordinary(after)) ||
    (k === 'light' || k === 'clock') && before.age === 'waking' ||
    k === 'weather' && before.nest
  ));
}
export function optionsFor(c, key) {
  return CHOICES[key][1].filter(([value]) => key === 'move' ? !value || MOVES[c.family]?.includes(value)
    : key !== 'age' || ['hatchling', 'budling'].includes(value));
}
export function nextValue(c, key, dir) {
  const opts = optionsFor(c, key), index = opts.findIndex(([v]) => v === c[key]);
  return opts[(index + dir + opts.length) % opts.length][0];
}
