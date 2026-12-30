// What's waiting for the founder, newest first. Each goes once she accepts it. The permanent choices stay in tryout.
import { OUTFITS } from './you.js';
import { cleanChoices, LOOKS, MOVES, CHOICES } from './tryout.js';

// Alongside the current art check, both automated routes use a fresh pretend garden.
export const SPEED_CHECK = 'Start with a cool phone, Low Power Mode off and no recording. Each test reopens in a winter garden. Keep the game in view, then copy the speed report.';

const dressed = { outfit: 'embroidered-cardigan', hair: 'crop', haircolour: 'dark-brown', skin: 'medium', light: 'noon', hands: '', pose: '' };
const body = (title, patch = {}) => ({ title, patch: { ...dressed, ...patch }, view: 'Body' });
// The Pinafore's neck, repaired December 30, 2026. A short crop leaves the whole join in view.
const pinny = { ...dressed, outfit: 'golden-pinafore' };
const neck = (title, patch = {}) => ({ title, patch: { ...pinny, ...patch }, view: 'Body' });
const waiting = [{
  id: pinny.outfit, title: 'Pinafore neck', tab: 'You',
  start: cleanChoices({ place: 'garden', family: 'bunny', weather: 'dry', clock: 'hold', ...pinny }),
  steps: [
    neck('Look under her chin, then turn her to the side. Is the ridge gone?'),
    neck('Tilt up from below. Her throat should run straight into her chin.', { hair: 'fade', skin: 'very-light' }),
    neck('Waving. Watch her neck and both straps.', { pose: 'Greeting' }),
    neck('Sitting. Look at the front, then the side.', { pose: 'Sit' }),
    neck('Kneeling, she looks up. Check for a gap or a fold at her throat.', { pose: 'KneelDown', skin: 'deep' }),
    neck('Try Cycle skins, then Stop. Do chin, neck and chest match?'),
    neck('Long hair. Is there loose yarn under her chin?', { hair: 'locs' }),
    neck('Lavender again. Check her collar and sleeves.', { outfit: 'default' }),
    { title: 'Walk a little. Then More → Clothes test and copy the report.', patch: { ...pinny, hair: 'buns' }, play: true },
  ],
}, {
  id: dressed.outfit, title: 'Embroidered Cardigan', tab: 'You',
  start: cleanChoices({ place: 'garden', family: 'bunny', weather: 'dry', clock: 'hold', ...dressed }),
  steps: [
    body('Turn her in the sun. Look for the cream collar, three buttons each side and flowers on the back.'),
    body('Walk with Lilac hair. Check the purple wool, skirt pleats and shoes.', { pose: 'Walk', haircolour: 'lilac' }),
    body('Wave with a Rose bob. Watch the rolled cuff and her chin.', { pose: 'Greeting', hair: 'bob', haircolour: 'rose' }),
    body('Look under the skirt as she sits. Is the lining closed?', { pose: 'Sit', hair: 'waves' }),
    body('Kneeling with braids. Watch the hem and both knees.', { pose: 'KneelDown', hair: 'braids', skin: 'deep' }),
    body('Planting. Watch the front edges over her waistband.', { pose: 'Plant', hair: 'straight' }),
    body('Running with locs. Watch her rise and swing her feet.', { pose: 'Jog', hair: 'locs' }),
    body('Check the apple and her wrists. Try Cycle skins, then Stop.', { hands: 'repeat' }),
    body('Golden Pinafore. Has the cardigan gone?', { outfit: 'golden-pinafore' }),
    body('Lavender again. Check her sleeves and trousers.', { outfit: 'default' }),
    { title: 'Walk a little. Then More → Clothes test and copy the report.', patch: { ...dressed, hair: 'buns' }, play: true },
  ],
}];
export const FEATURES = waiting.filter(f => OUTFITS.some(o => o.key === f.id));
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
