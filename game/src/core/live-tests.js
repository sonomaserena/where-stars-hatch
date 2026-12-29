// What's waiting for the founder, newest first. Each goes once she accepts it. The permanent choices stay in tryout.
import { OUTFITS } from './you.js';
import { cleanChoices, LOOKS, MOVES, CHOICES } from './tryout.js';

// Alongside the current art check, both automated routes use a fresh pretend garden.
export const SPEED_CHECK = 'Start with a cool phone, Low Power Mode off and no recording. Each test reopens in a winter garden. Keep the game in view, then copy the speed report.';

const dressed = { outfit: 'green-overalls', hair: 'buns', haircolour: 'honey', skin: 'very-light', light: 'noon', hands: '', pose: '' };
const GREEN_OVERALLS = {
  id: 'green-overalls', title: 'Green Overalls', tab: 'You',
  start: cleanChoices({ place: 'garden', family: 'bunny', weather: 'dry', clock: 'hold', ...dressed }),
  steps: [
    { title: 'Turn in the sun. How do the moss green felt, cream wool and little star look?', patch: dressed, view: 'Body' },
    { title: 'Turn to her back as she waves. Do the straps cross and follow her shoulders?', patch: { ...dressed, pose: 'Greeting' }, view: 'Body' },
    { title: 'Watch the straps and both wrists as she plants.', patch: { ...dressed, pose: 'Plant' }, view: 'Body' },
    { title: 'Sitting. Check the bib in front and both pockets behind.', patch: { ...dressed, pose: 'Sit' }, view: 'Body' },
    { title: 'Kneeling. How do the seams bend at her knees and seat?', patch: { ...dressed, pose: 'KneelDown' }, view: 'Body' },
    { title: 'Running. Do the rolls clear her shoes?', patch: { ...dressed, pose: 'Jog' }, view: 'Body' },
    { title: 'Bob, waving. Does the sleeve catch any hair?', patch: { ...dressed, hair: 'bob', pose: 'Greeting' }, view: 'Body' },
    { title: 'Long hair and Deep skin. Check under her chin and round her hands.', patch: { ...dressed, hair: 'straight', skin: 'deep', hands: 'repeat' }, view: 'Body' },
    { title: 'Blue Jumpsuit. Any straps left behind?', patch: { ...dressed, outfit: 'blue-jumpsuit' }, view: 'Body' },
    { title: 'Star Sweater. Has the belt gone?', patch: { ...dressed, outfit: 'star-sweater' }, view: 'Body' },
    { title: 'Lavender again. Is every bit of it back?', patch: { ...dressed, outfit: 'default' }, view: 'Body' },
    { title: 'Now go for a walk. Then More → Clothes test, and copy me the report.', patch: dressed, play: true },
  ],
};
export const FEATURES = OUTFITS.some(o => o.key === 'green-overalls') ? [GREEN_OVERALLS] : [];
export const FOLK = {
  juniper: ['Juniper', 'orchard', 'juniperface'], gardener: ['Gardener', 'moongarden', 'gardenerface'],
  angler: ['Angler', 'dock'], frog: ['Pond frog', 'dock'], bird: ['Mrs. Birdsong', 'hill'], button: ['Button', 'hill'],
};
export const PLACES = { orchard: 'Orchard', moongarden: 'Moon Garden', dock: 'Dock', hill: 'Hill', nest: 'Nest', spruce: 'Spruce', doorstep: 'Doorstep', cottage: 'Cottage', garden: 'Garden' };
export const ANIMAL = ['family', 'age', ...LOOKS];
export const NATURAL = Object.fromEntries(['hands', 'pose', 'mood', 'move', 'gardenerface', 'juniperface', ...Object.keys(FOLK)].map(k => [k, '']));
const live = new Set([...ANIMAL, ...Object.keys(NATURAL), 'skin', 'hair', 'haircolour', 'outfit', 'light', 'clock', 'weather', 'place', 'house', 'mailbox', 'cupboard', 'speaker', 'feeling', 'callAge']);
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
