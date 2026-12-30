// What's waiting for the founder, newest first. Each goes once she accepts it. The permanent choices stay in tryout.
import { OUTFITS } from './you.js';
import { cleanChoices, LOOKS, MOVES, CHOICES } from './tryout.js';

// Alongside the current art check, both automated routes use a fresh pretend garden.
export const SPEED_CHECK = 'Start with a cool phone, Low Power Mode off and no recording. Each test reopens in a winter garden. Keep the game in view, then copy the speed report.';

const dressed = { outfit: 'star-hoodie', hair: 'crop', haircolour: 'dark-brown', skin: 'medium', light: 'noon', hands: '', pose: '' };
const body = (title, patch = {}) => ({ title, patch: { ...dressed, ...patch }, view: 'Body' });
export const FEATURES = OUTFITS.some(o => o.key === 'star-hoodie') ? [{
  id: 'star-hoodie', title: 'Star Hoodie', tab: 'You',
  start: cleanChoices({ place: 'garden', family: 'bunny', weather: 'dry', clock: 'hold', ...dressed }),
  steps: [
    body('Turn her in the sun. How do the sage fleece, cream star and oatmeal trousers look?'),
    body('Watch from behind as she walks. Does the hood rest on her shoulders?', { pose: 'Walk' }),
    body('Sitting. Can you see both sides of the pocket?', { pose: 'Sit' }),
    body('Kneeling. Watch the knees and both cords.', { pose: 'KneelDown', hair: 'waves' }),
    body('Running. Do the cuffs clear her shoes?', { pose: 'Jog', hair: 'locs' }),
    body('Waving. Does her sleeve catch her bob?', { pose: 'Greeting', hair: 'bob' }),
    body('Planting. Check her wrists and the hood under her braids.', { pose: 'Plant', hair: 'braids' }),
    body('Long hair and Deep skin. Look under her chin and round her hands.', { hair: 'straight', skin: 'deep', hands: 'repeat' }),
    body('Green Overalls. Has the hood gone?', { outfit: 'green-overalls' }),
    body('Blue Jumpsuit. Check the belt.', { outfit: 'blue-jumpsuit' }),
    body('Star Sweater. Just one star?', { outfit: 'star-sweater' }),
    body('Lavender again. Is every bit of it back?', { outfit: 'default' }),
    { title: 'Walk a little. Then More → Clothes test, and copy me the report.', patch: { ...dressed, hair: 'buns' }, play: true },
  ],
}] : [];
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
