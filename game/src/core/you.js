// The player's new body (CH-10, D-148): what the game needs to know that isn't in the model. TONE and LOOKS are copied from
// experiments/felt-player/player.json. SIZE brings the model to the height the old doll stands at.
import { SKIN_TONES } from '../look/textileRegistry.js';

export const SIZE = 1.7 / 1.9;
export const TONE = [0.965, 0.79, 0.656];
// The eight approved skins (CH-10), in the sheet's order: how each is named and dyed. The model's skin is baked in TONE, the first,
// and the rest are that same file redyed (redye, in render/felt-skin.js), fitted until the forehead matched the sheet's swatch
const FITTED = [TONE, [0.858, 0.703, 0.529], [0.828, 0.630, 0.428], [0.797, 0.578, 0.358], [0.783, 0.528, 0.277], [0.659, 0.418, 0.232], [0.572, 0.358, 0.196], [0.465, 0.295, 0.191]];
export const SKINS = SKIN_TONES.map(([label], i) => ({ key: label.toLowerCase().replace(' ', '-'), label, tone: FITTED[i] }));
export const toneOf = key => (SKINS.find(s => s.key === key) || SKINS[0]).tone;
// Your hair (CH-11). file: a style made on its own, worn with the body that has no buns. The buns are part of the body they came with.
// scalp: worn with the skin that goes all the way over the head and has whole ears, because this hair shows them (D-172)
export const HAIR = [{ key: 'buns', label: 'Two buns' }, { key: 'afro', label: 'Full Afro', file: 'player-hair-afro' }, { key: 'puffs', label: 'Afro puffs', file: 'player-hair-puffs' },
  { key: 'locs', label: 'Locs', file: 'player-hair-locs' }, { key: 'braids', label: 'Box braids', file: 'player-hair-braids' },
  { key: 'cornrows', label: 'Cornrows', file: 'player-hair-cornrows', scalp: true }, { key: 'crop', label: 'Short coily crop', file: 'player-hair-crop', scalp: true },
  { key: 'curls', label: 'Loose curls', file: 'player-hair-curls' }, { key: 'waves', label: 'Soft waves', file: 'player-hair-waves' },
  { key: 'straight', label: 'Long straight', file: 'player-hair-straight', scalp: true },
  { key: 'bob', label: 'Bob', file: 'player-hair-bob' }];
// What each dye is, in linear light. asMade: the buns keep the dye they were made in. The brows go with the hair, dark brown as on CH-10.
// Fitted on Deep in the studio: dark brown to CH-11's yarn ball, natural black to CH-14's
export const HAIR_COLOURS = [
  { key: 'honey', label: 'Honey brown', asMade: true, yarn: [0.93, 0.50, 0.28], brow: [0.075, 0.036, 0.020] },
  { key: 'dark-brown', label: 'Dark brown', yarn: [0.235, 0.121, 0.074], brow: [0.075, 0.036, 0.020] },
  { key: 'natural-black', label: 'Natural black', yarn: [0.092, 0.090, 0.096], brow: [0.034, 0.022, 0.018] },
];
export const hairOf = key => HAIR.find(h => h.key === key) || HAIR[0];
export const hairColourOf = key => HAIR_COLOURS.find(c => c.key === key) || HAIR_COLOURS[0];
/** How much wool their skin grows, against the usual. The scalp more than doubles the skin, and its wool has to lie as thick */
export const woolOf = key => hairOf(key).scalp ? 2.1 : 1;
/** The player's files for one style: only that hair is ever asked for. In loadResident's order, and the hair last */
export const filesFor = key => { const { file, scalp } = hairOf(key), body = file ? 'resident-player-bare' : 'resident-player'; return [body, 'felt-grain', 'draco-js', 'draco-wasm', scalp ? 'player-scalp-skin' : body + '-skin', ...(file ? [file] : [])]; };
export const LOOKS = { knit: { glow: [0.60, 0.43, 0.47], hollow: [0.50, 0.34, 0.41] } };
// the garden's shade is bluer than the studio's and turned the sheet's mauve sweater violet
export const DYE = { Knit: [1.06, 1, 0.9] };
// an apple settled in the right palm, its stem leaning out past the thumb, in that hand's own space (CARRY's pose, D-161)
export const APPLE = { at: [0.0315, 0.0981, -0.0108], turn: [-0.199, 0.3525, 0.3478, 0.8457] };
// The mitten closed round that apple: fingers curled 45 degrees, thumb 29, the way move.py's hold does it. The left is its mirror.
// Open is how the model rests, so a pose is always worked out from there and never from wherever the last frame left the hand
const RIGHT = { Fingers: [-0.2396, -0.0105, -0.2985, 0.9238], Thumb: [0.0966, -0.2232, -0.0697, 0.9675] };
/** The fingers and thumb of one hand ('.L' or '.R'), from open (0) to closed (1). */
export function handPose(side, k) {
  const m = side === '.L' ? -1 : 1, out = {};
  for (const n in RIGHT) { const [x, y, z, w] = RIGHT[n], a = Math.acos(w), s = Math.sin(a * k) / Math.sin(a); out[n + side] = [x * s, m * y * s, m * z * s, Math.cos(a * k)]; }
  return out;
}
/** How far the hand has closed, a moment later: the same after a second whatever the frame rate. */
export const closing = (k, holding, dt) => { const to = holding ? 1 : 0, next = to + (k - to) * Math.exp(-7 * dt); return Math.abs(next - to) < 0.004 ? to : next; };
/** What to write on the hand this frame. Once it has let go it's opened a last time, then left to the clips, because only kneeling and planting move these bones. */
export function handTurn(state, side, k) {
  if (k > 0) { state.closed = true; return handPose(side, k); }
  if (!state.closed) return null;
  state.closed = false; return handPose(side, 0);
}
/** The Test room's Hands choice: whether an apple is in the hand now. Left alone, it's whatever the evening says. */
export const holdsApple = (choice, holding, t) => choice === 'hold' || (choice === 'repeat' ? t % 4 < 2.4 : choice === 'open' ? false : holding === 'apple');

// Your own Look Closer page (build plan 2.3): what a tap brings, in turn, from the CH-10 expressions sheet. [face, seconds, clip]. No clip: standing as you are
export const MOODS = [['pDelighted', 0, 'Greeting'], ['pCurious', 3], ['pSurprised', 2.4], ['pContent', 3.2], ['pWorried', 3], ['pSleepy', 3.4]];
/** How far through its clip a body was when it was called away, so it can go on from there. A clip that plays once stays at its end. */
export const partWay = ({ current, time }, durations, once = []) => { const d = durations[current]; return !(d > 0) || !(time > 0) ? 0 : once.includes(current) ? Math.min(0.999, time / d) : time % d / d; };
export const ONCE = ['Sit', 'Greeting', 'KneelDown', 'Plant'];

// The hosted garden. The offline build keeps the bundled doll, because it has no resident files.
export const useNewBody = host => host === 'web';
