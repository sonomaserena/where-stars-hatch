// One current check, replaced after the founder accepts it. The permanent choices stay in tryout.
import { cleanChoices, LOOKS, MOVES, CHOICES } from './tryout.js';

// Alongside the current art check, both automated routes use a fresh pretend garden.
export const SPEED_CHECK = 'Start with a cool phone, Low Power Mode off and no recording. Each test reopens in a winter garden. Keep the game in view, then copy the speed report.';

export const FEATURE = {
  id: 'fade-shaved-dyes', title: 'The new hair', tab: 'You',
  start: cleanChoices({ place: 'garden', family: 'bunny', weather: 'dry', light: 'noon', skin: 'deep', hair: 'fade', haircolour: 'natural-black' }),
  steps: [
    { title: 'Fade. Drag to see the front, a side and the back. Does it thin softly, with no gaps?', patch: { hair: 'fade', haircolour: 'natural-black', skin: 'deep' }, view: 'Face' },
    { title: 'Shaved head, deepest skin. Soft and short all over?', patch: { hair: 'shaved', haircolour: 'natural-black', skin: 'deep' }, view: 'Face' },
    { title: 'Shaved head, Very light skin. Any patches along the hairline?', patch: { hair: 'shaved', haircolour: 'dark-brown', skin: 'very-light' }, view: 'Face' },
    { title: 'Auburn', patch: { hair: 'waves', haircolour: 'auburn', skin: 'very-light' }, view: 'Face' },
    { title: 'Honey blonde. Lighter than Honey brown? Can you see the brows?', patch: { hair: 'crop', haircolour: 'honey-blonde', skin: 'very-light' }, view: 'Face' },
    { title: 'Silver. Can you still see each coil in the sun?', patch: { hair: 'crop', haircolour: 'silver', skin: 'very-light' }, view: 'Face' },
    { title: 'Rose', patch: { hair: 'fade', haircolour: 'rose', skin: 'very-light' }, view: 'Face' },
    { title: 'Lilac, long. Does it stand apart from the jumper?', patch: { hair: 'straight', haircolour: 'lilac', skin: 'very-light' }, view: 'Body' },
  ],
};
export const FOLK = {
  juniper: ['Juniper', 'orchard', 'juniperface'], gardener: ['Gardener', 'moongarden', 'gardenerface'],
  angler: ['Angler', 'dock'], frog: ['Pond frog', 'dock'], bird: ['Mrs. Birdsong', 'hill'], button: ['Button', 'hill'],
};
export const PLACES = { orchard: 'Orchard', moongarden: 'Moon Garden', dock: 'Dock', hill: 'Hill', nest: 'Nest', spruce: 'Spruce', doorstep: 'Doorstep', cottage: 'Cottage', garden: 'Garden' };
export const ANIMAL = ['family', 'age', ...LOOKS];
export const NATURAL = Object.fromEntries(['hands', 'mood', 'move', 'gardenerface', 'juniperface', ...Object.keys(FOLK)].map(k => [k, '']));
const live = new Set([...ANIMAL, ...Object.keys(NATURAL), 'skin', 'hair', 'haircolour', 'light', 'clock', 'weather', 'place', 'house', 'mailbox', 'cupboard', 'speaker', 'feeling', 'callAge']);
export function needsRestart(before, after) {
  if (!before) return true;
  const ordinary = c => ['hatchling', 'budling'].includes(c.age);
  return Object.keys(CHOICES).some(k => before[k] !== after[k] && (
    !live.has(k) || k === 'place' && !Object.hasOwn(PLACES, after.place) ||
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
