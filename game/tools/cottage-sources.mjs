// What the packed cottage is made from, and a stamp of it. The packs keep the stamp they were made with, so a test can tell when they've
// gone stale. Then: node tools/bake-cottage.mjs
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const HOME = new URL('../../', import.meta.url);
export const SOURCES = [...['cottage.js', 'cottage-inside.js', 'cottage-things.js', 'cottage-soft.js', 'cottage-shapes.js', 'trees.js', 'nest.js'].map(f => 'experiments/lookdev-room/' + f), 'game/src/core/cottageLot.js', 'game/tools/packing.mjs', 'game/tools/bake-cottage.mjs'];
export const stamp = () => { const h = createHash('sha256'); for (const f of SOURCES) h.update(f + '\0').update(readFileSync(new URL(f, HOME))); return h.digest('hex').slice(0, 16); };
