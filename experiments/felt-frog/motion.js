// How the frog moves lives in the game now. The first frog, kept here to compare, brings its own cloth because its green is different.
import { frogParts as parts } from '../../game/src/core/felt-frog.js';
import { frogCloth } from './cloth.js';
export * from '../../game/src/core/felt-frog.js';
export const frogParts = bytes => { const P = parts(bytes); return P.X.gold ? P : { ...P, kind: 'frog-first', cloth: frogCloth }; };
