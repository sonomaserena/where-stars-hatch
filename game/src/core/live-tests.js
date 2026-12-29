// What's waiting for the founder, newest first. Each goes once she accepts it. The permanent choices stay in tryout.
import { OUTFITS } from './you.js';
import { cleanChoices, LOOKS, MOVES, CHOICES } from './tryout.js';

// Alongside the current art check, both automated routes use a fresh pretend garden.
export const SPEED_CHECK = 'Start with a cool phone, Low Power Mode off and no recording. Each test reopens in a winter garden. Keep the game in view, then copy the speed report.';

const crimson = { hair: 'afro', haircolour: 'crimson', skin: 'very-light' };
const CRIMSON = {
  id: 'crimson', title: 'Crimson', tab: 'You',
  start: cleanChoices({ place: 'garden', family: 'bunny', weather: 'dry', light: 'noon', clock: 'hold', ...crimson }),
  steps: [
    { title: 'Turn the coils in the sun. Warm red in shade too, with darker brows?', patch: crimson, view: 'Face' },
    { title: 'Auburn. Can you tell the two apart?', patch: { ...crimson, haircolour: 'auburn' }, view: 'Face' },
    { title: 'Rose. Does Crimson look deeper and redder?', patch: { ...crimson, haircolour: 'rose' }, view: 'Face' },
    { title: 'Crimson again. Can you see each strand against the jumper?', patch: { ...crimson, hair: 'straight' }, view: 'Body' },
    { title: 'Shaved head. Does the short wool look soft on Very light skin?', patch: { ...crimson, hair: 'shaved' }, view: 'Face' },
    { title: 'And on Deep skin? Try Fade too.', patch: { ...crimson, hair: 'shaved', skin: 'deep' }, view: 'Face' },
  ],
};
const dressed = { outfit: 'star-sweater', hair: 'buns', haircolour: 'honey', skin: 'very-light', light: 'noon', hands: '', pose: '' };
const STAR_SWEATER = {
  id: 'star-sweater', title: 'Star Sweater', tab: 'You',
  start: cleanChoices({ place: 'garden', family: 'bunny', weather: 'dry', clock: 'hold', ...dressed }),
  steps: [
    { title: 'Turn around in the sun. Sage, cream star, brown cords: is it your picture?', patch: dressed, view: 'Body' },
    { title: 'Lavender again. Is every bit of it back, and the gold stitches?', patch: { ...dressed, outfit: 'default' }, view: 'Body' },
    { title: 'Running in place. Tap Hide to see the feet. Do the shoes stay tucked under the cuffs?', patch: { ...dressed, pose: 'Jog' }, view: 'Body' },
    { title: 'Kneeling. Tap Hide again. Any gap at the waist, neck or ankles?', patch: { ...dressed, pose: 'KneelDown' }, view: 'Body' },
    { title: 'Holding and letting go. Does the cuff stay with the hand?', patch: { ...dressed, hands: 'repeat' }, view: 'Hand' },
    { title: 'Long hair and Deep skin. Does the collar sit well?', patch: { ...dressed, hair: 'straight', skin: 'deep' }, view: 'Body' },
    { title: 'Dusk. Still sage?', patch: { ...dressed, light: 'dusk' }, view: 'Body' },
    { title: 'Now go for a walk. Then More → Clothes test, and copy me the report.', patch: dressed, play: true },
  ],
};
export const FEATURES = [...(OUTFITS.some(o => o.key === 'star-sweater') ? [STAR_SWEATER] : []), CRIMSON];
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
