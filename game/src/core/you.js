// The player's new body (CH-10, D-148): what the game needs to know that isn't in the model. TONE and LOOKS are copied from
// experiments/felt-player/player.json. SIZE brings the model to the height the old doll stands at.
export const SIZE = 1.7 / 1.9;
export const TONE = [0.965, 0.79, 0.656];
export const LOOKS = { knit: { glow: [0.60, 0.43, 0.47], hollow: [0.50, 0.34, 0.41] } };
// the garden's shade is bluer than the studio's and turned the sheet's mauve sweater violet
export const DYE = { Knit: [1.06, 1, 0.9] };
// an apple held out in front, stem up, in the right hand's own space (CARRY's pose)
export const APPLE = { at: [-0.1086, 0.1651, -0.0296], turn: [-0.5378, 0.1725, 0.4641, 0.6823] };

// Private hosted garden. Keep the Test room's explicit comparison and the
// offline build's bundled doll (it has no resident files).
export const useNewBody = (host, trial) => host === 'web' && (!trial || trial.body === 'new');
