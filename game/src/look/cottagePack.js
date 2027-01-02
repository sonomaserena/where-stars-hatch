// The cottage as tools/bake-cottage.mjs packed it, handed to cottageHouse.js by the names it asks for. The outside comes first, in four
// weights: close by (0), with the whole house in view (1), across the garden (2) and far off (3). A season's growth and the furnished rooms
// are files of their own, opened when they're wanted. Engine-free.
import { readPack } from './pack.js';
import { PLAN } from '../core/cottagePlan.js';
import { dyeDoorStars } from './doorStars.js';

const WEDGE = 60, RAD = Math.PI / 180;      // how much of the roof goes when its front is cut back (cottage.js, cutaway)
const parted = m => { const keep = []; for (let i = 0; i < m.length; i += 16) if (Math.abs(Math.atan2(m[i + 12], m[i + 14])) / RAD >= WEDGE) keep.push(...m.slice(i, i + 16)); return Float32Array.from(keep); };

export function cottagePack(bytes) {
  const house = readPack(bytes), seasons = {}, growth = {}; let rooms = null, emblem = null;
  const from = name => name in house.head.parts ? house : rooms && name in rooms.head.parts ? rooms : null;
  return {
    from: house.head.from, spec: { ...PLAN.spec, growth },
    /** Opens a season's leaves and flowers. */
    season(name, more) { seasons[name] ||= readPack(more); growth[name] = Object.keys(seasons[name].head.lots).filter(k => seasons[name].head.lots[k].length); }, grown: name => !!seasons[name],
    /** Whose two stars are on the door (core/pair-emblem.js), or null for plain gold. Every weight is dyed afresh from the pack, so one pair's never show through another's */
    set emblem(e) { emblem = e; },
    /** Opens the rooms, and the pieces only an open house shows. */
    inside(more) { rooms ||= readPack(more); }, get furnished() { return !!rooms; },
    weights: name => (name.includes('-') && seasons[name.split('-')[0]] ? 4 : from(name)?.head.parts[name].length ?? 1),
    part(name, far = 0) {
      const [season, k] = name.split('-'), g = seasons[season];
      if (g) { const lots = g.head.lots[k === 'roofCut' ? 'roof' : k]; return lots?.length ? g.join(lots.map(([kept, where]) => [kept[far], where]), k === 'roofCut' ? parted : undefined) : null; }
      const p = from(name), i = p?.head.parts[name][far]; if (i === null || i === undefined) return null; const d = p.shape(i); if (p.head.ends?.[name]) d.ends = p.head.ends[name]; return name === 'doorBrass' ? dyeDoorStars(d, emblem, far) : d;
    },
    many: name => { const p = name in house.head.many ? house : rooms; return p.spots(p.head.many[name]); },
  };
}
