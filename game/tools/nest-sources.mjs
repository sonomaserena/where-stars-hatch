// What the packed Nest is made from, and a stamp of it. The pack keeps the stamp it was made with, so a test can tell when it's
// gone stale. Then: node tools/bake-nest.mjs
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const HOME = new URL('../../', import.meta.url);
export const SOURCES = ['experiments/lookdev-room/nest.js', 'experiments/lookdev-room/trees.js', 'game/tools/bake-nest.mjs', ...['slipper', 'boot', 'chair', 'telescope'].map(n => `assets/nest/${n}.glb`)];
export const stamp = () => { const h = createHash('sha256'); for (const f of SOURCES) h.update(f + '\0').update(readFileSync(new URL(f, HOME))); return h.digest('hex').slice(0, 16); };
