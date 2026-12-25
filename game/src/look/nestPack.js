// The Nest as tools/bake-nest.mjs packed it, from the shapes Serena accepted in the look-dev room (D-124). The room and the
// garden both open this one file, so there's only one house. Everything comes in four weights: close by (0), with the whole
// house in view (1), across the garden (2) and far off (3). Pieces that share a cloth are already joined, because every separate piece is another trip for the phone.
// Engine-free: this hands back plain lists of points.
import { readPack } from './pack.js';

// how much of the world, in metres from top to bottom, the picture takes in at the house: past each number the next lighter
// weight will do. Metres of distance alone wouldn't say, because the room looks through a longer lens than the garden
export const FAR = [4.6, 9.5, 20];
/** Which weight to draw. was: the one there now, so it doesn't flicker between two. fov: from top to bottom, in degrees. */
export const weightAt = (metres, fov, was = 0) => { const seen = 2 * metres * Math.tan(fov * Math.PI / 360); const i = FAR.findIndex((f, i) => seen < f * (was > i ? 0.95 : 1.05)); return i < 0 ? FAR.length : i; };

export function openNest(bytes) {
  const { head, shape, spots, join } = readPack(bytes);
  // moved to the ground under them, or left out
  const settled = settle => settle && (m => { const keep = []; for (let c = 0; c < m.length; c += 16) { const up = settle(m[c + 12], m[c + 13], m[c + 14]); if (up !== null) { const q = m.slice(c, c + 16); q[13] += up; keep.push(...q); } } return Float32Array.from(keep); });
  return {
    from: head.from, parts: Object.keys(head.parts), seasons: Object.keys(head.seasons),
    /** One joined piece, already standing where it goes. Undefined if it's left out at that weight. */
    part: (name, far = 0) => { const s = head.parts[name][far]; return s === null || s === undefined ? undefined : shape(s); },
    /** A season's ivy, flowers and fallen leaves, all in one piece. Winter has none. settle(x, y, z) says how far to raise the one standing
     *  there, for ground that isn't the room's, or null to leave it out. */
    dressing: (season, far = 0, only = '', settle = null) => { const l = head.seasons[season].filter(([, , k]) => k.startsWith(only)); return l.length ? join(l.map(([shapes, where]) => [shapes[far], where]), settled(settle) || undefined) : undefined; },
    /** The moss along the doorstep's edge, all in one piece. */
    edge: (far = 0) => join([[head.edge[far], head.edgeAt]]),
    /** The strands friends have given, in order, as one piece, and where each one ends in it: draw up to ends[n - 1] for n. */
    strands: (far = 0) => ({ ...shape(head.strands[far].shape), ends: head.strands[far].ends }),
    /** Loose fibres on the roof: one fibre, and where they stand. The first `under` stay when there's snow on top. */
    fibres: (far = 0) => { const f = head.fibres[far]; return f && { shape: shape(f.shape), spots: spots(f.spots), under: f.under }; },
  };
}
