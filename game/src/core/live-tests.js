// What's waiting for the founder, newest first. Each goes once she accepts it. The permanent choices stay in tryout.
import { OUTFITS } from './you.js';
import { cleanChoices, LOOKS, MOVES, CHOICES } from './tryout.js';

// Alongside the current art check, both automated routes use a fresh pretend garden.
export const SPEED_CHECK = 'Start with a cool phone, Low Power Mode off and no recording. Each test reopens in a winter garden. Keep the game in view, then copy the speed report.';

const dressed = { outfit: 'blue-jumpsuit', hair: 'buns', haircolour: 'honey', skin: 'very-light', light: 'noon', hands: '', pose: '' };
const BLUE_JUMPSUIT = {
  id: 'blue-jumpsuit', title: 'Blue Jumpsuit', tab: 'You',
  start: cleanChoices({ place: 'garden', family: 'bunny', weather: 'dry', clock: 'hold', ...dressed }),
  steps: [
    { title: 'Turn around in the sun. Indigo, pale sleeves, brass star: is it your picture?', patch: dressed, view: 'Body' },
    { title: 'Star Sweater, straight from the jumpsuit. Any blue left behind?', patch: { ...dressed, outfit: 'star-sweater' }, view: 'Body' },
    { title: 'Jumpsuit, straight from the sweater. Any green left behind?', patch: dressed, view: 'Body' },
    { title: 'Lavender again. Is every bit of it back?', patch: { ...dressed, outfit: 'default' }, view: 'Body' },
    { title: 'Sitting. Tap Hide. Are the lap, buckle and belt tails tidy?', patch: { ...dressed, pose: 'Sit' }, view: 'Body' },
    { title: 'Kneeling. Any gap at the neck, knees or ankles?', patch: { ...dressed, pose: 'KneelDown' }, view: 'Body' },
    { title: 'Planting. Do the rolled sleeves stay with the hands?', patch: { ...dressed, pose: 'Plant' }, view: 'Body' },
    { title: 'Running in place. Do the shoes stay under the cuffs?', patch: { ...dressed, pose: 'Jog' }, view: 'Body' },
    { title: 'Bob, waving. Does the hair clear the collar?', patch: { ...dressed, hair: 'bob', pose: 'Greeting' }, view: 'Body' },
    { title: 'Long straight and Deep skin. Does the collar sit well?', patch: { ...dressed, hair: 'straight', skin: 'deep' }, view: 'Body' },
    { title: 'Dusk. Still blue, with the sleeves paler?', patch: { ...dressed, light: 'dusk' }, view: 'Body' },
    { title: 'Now go for a walk. Then More → Clothes test, and copy me the report.', patch: dressed, play: true },
  ],
};
export const FEATURES = OUTFITS.some(o => o.key === 'blue-jumpsuit') ? [BLUE_JUMPSUIT] : [];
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
