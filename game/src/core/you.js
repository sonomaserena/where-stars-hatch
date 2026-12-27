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
export const LOOKS = { knit: { glow: [0.60, 0.43, 0.47], hollow: [0.50, 0.34, 0.41] } };
// the garden's shade is bluer than the studio's and turned the sheet's mauve sweater violet
export const DYE = { Knit: [1.06, 1, 0.9] };
// an apple held out in front, stem up, in the right hand's own space (CARRY's pose)
export const APPLE = { at: [-0.1086, 0.1651, -0.0296], turn: [-0.5378, 0.1725, 0.4641, 0.6823] };

// The hosted garden. The offline build keeps the bundled doll, because it has no resident files.
export const useNewBody = host => host === 'web';
