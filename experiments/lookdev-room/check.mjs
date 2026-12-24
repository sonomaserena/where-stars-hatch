// The library against its spec and its files. node check.mjs
import assert from 'node:assert/strict'; import { readdirSync, readFileSync } from 'node:fs'; import { TEXTILES as T, ALL_FILES, HAIR, SKIN_TONES } from './materials/textileRegistry.js'; import { LOOK } from './materials/felt.js'; import { RIG } from './lighting/storybookRig.js';
const dir = new URL('../../assets/textures/pbr/', import.meta.url);
assert.deepEqual([...ALL_FILES].sort(), readdirSync(dir).filter(f => f.endsWith('.jpg')).sort(), 'every map is used once, by its exact name');
const row = (id, ...n) => assert.deepEqual([T[id].roughness, T[id].bump, T[id].sheen, T[id].tile], n, id);
row('MAT_FELT_BODY', .92, .35, .75, 4); row('MAT_KNIT_CHUNK', .88, 1.5, .65, 3); row('MAT_YARN_BRAID', .90, 1, .70, 3); row('MAT_FABRIC_WOVEN', .85, .45, .35, 8); row('MAT_LEATHER_MATTE', .72, .40, .20, 4); row('MAT_WOOD_PAINTED', .78, .80, .10, 2); row('MAT_WICKER_REED', .86, .90, .25, 5); row('MAT_MOSS_TERRAIN', .95, .95, .80, 10);
assert.deepEqual([T.MAT_METAL_MUTED.metalness, T.MAT_METAL_MUTED.roughness, T.MAT_METAL_MUTED.sheen], [.65, .60, 0]);
for (const [id, t] of Object.entries(T)) { assert.equal(!!t.aoFlip, ['MAT_YARN_BRAID', 'MAT_WICKER_REED', 'MAT_HAIR_LOCS_TWISTS'].includes(id), id + ' flip'); if (t.aoFlip && !t.hair) assert.equal(t.ao, .65); if (t.hair) assert.ok(t.roughness >= .90 && t.roughness <= .94 && t.ao >= .85 && t.direct, id + ' is matte and deep'); assert.equal(!!t.snow, !!t.aoFlip && !t.hair || id === 'MAT_MOSS_TERRAIN', id + ' snow'); }
assert.deepEqual([LOOK.fuzz, LOOK.fuzzPower, LOOK.fuzzTint, LOOK.wrap, LOOK.shadowTint, LOOK.shadowBlend, LOOK.wetDark, LOOK.wetGloss], [.65, 2.6, '#FFF4E0', .25, '#6B4433', .18, .15, .18]); assert.ok(LOOK.grain >= .08 && LOOK.grain <= .15 && LOOK.sheenGloss >= .15 && LOOK.sheenGloss <= .25);
assert.deepEqual([RIG.sun, RIG.intensity, RIG.sky, RIG.ground, RIG.exposure], ['#FFF0D6', 1.15, '#DCE4F5', '#C9B29B', 1.05]); assert.equal(SKIN_TONES.length, 8);
assert.ok(!/game\/src|felt-yarn|felt-skin/.test(readFileSync(new URL('./materials/felt.js', import.meta.url), 'utf8').replace(/^\/\/.*$/gm, '')), "felt.js borrows nothing of the game's");
assert.equal(HAIR.length, 4); assert.ok(!/fetch|load\(/.test(readFileSync(new URL('./nature.js', import.meta.url), 'utf8')), 'the meadow is made in code and downloads nothing'); assert.deepEqual(Object.keys(T).filter(id => T[id].fleck), ['MAT_FELT_BODY'], 'only skin is heathered');
const M = JSON.parse(readFileSync(new URL('manifest.json', dir))); assert.deepEqual(M.files.map(f => f.filename).sort(), [...ALL_FILES].sort()); for (const f of M.files) assert.equal(readFileSync(new URL(f.filename, dir)).length, f.size_bytes, f.filename + ' is as it arrived');
const { PLANTS, growPlant } = await import('./trees.js'); for (const id in PLANTS) for (const s of ['spring', 'summer', 'autumn', 'winter']) {
  const g = growPlant(id, s), all = Object.values(g.lots).flat(); assert.ok([...g.wood.pos, ...g.wood.nor, ...all].every(Number.isFinite), id + ' ' + s + ' has a hole in it'); assert.ok(Object.keys(g.lots).every(k => g.shapes[k]), id + ' ' + s + ' wears a shape nobody made');
  assert.equal(all.length === 0, s === 'winter' && id !== 'moonshrub', id + ' is bare in winter, except the moonleaf shrub'); assert.deepEqual(growPlant(id, 'winter').wood.pos, g.wood.pos, id + ' is the same tree all year');
}
console.log('the library matches its spec and its files, and every tree and bush grows');
