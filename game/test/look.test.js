// One set of cloth, light and pictures for the game and the look-dev room, and one packed Nest that both of them open
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { ALL_FILES, TEXTILES, assetOf } from '../src/look/textileRegistry.js';
import { LOOK as FELT, NOISE, WRAPPED } from '../src/look/felt.js';
import { LOOK as LAWN } from '../src/render/meadow.js';
import { FAR, openNest, weightAt } from '../src/look/nestPack.js';
import { stamp } from '../tools/nest-sources.mjs';

const HOME = new URL('../../', import.meta.url), text = f => readFileSync(new URL(f, HOME), 'utf8'), code = d => readdirSync(new URL(d, HOME), { recursive: true }).filter(f => /\.m?js$/.test(f) && !/^dist|node_modules/.test(f)).map(f => d + f);
const pack = openNest(readFileSync(new URL('assets/nest/garden/nest.bin', HOME)));

test('there is one copy of the cloth and the light, and the room reads it from the game', () => {
  const all = [...code('game/src/'), ...code('experiments/lookdev-room/')], holds = s => all.filter(f => text(f).includes(s));
  for (const [what, home] of [['float folkNoise(', 'felt.js'], ['float getLightDiffuse(', 'felt.js'], ["map: 'mat_felt_body'", 'textileRegistry.js'], ['void addAmbient(', 'storybookRig.js']]) assert.deepEqual(holds(what).filter(f => !/felt-(yarn|skin)|render\/felt/.test(f)), ['game/src/look/' + home], what);
  for (const f of ['felt', 'textileRegistry', 'storybookRig', 'nestPack']) assert.ok(all.some(p => p.startsWith('experiments/') && text(p).includes(`../../game/src/look/${f}.js`)), 'the room reads ' + f);
});
test('the lawn and the trees keep the room’s numbers, and only their own light is theirs', () => {
  for (const k of ['fuzz', 'fuzzPower', 'wrap', 'shadowTint', 'shadowBlend']) assert.equal(LAWN[k], FELT[k], k);
  assert.deepEqual([LAWN.bump, LAWN.mottle], [TEXTILES.MAT_MOSS_TERRAIN.bump, TEXTILES.MAT_MOSS_TERRAIN.mottle]); for (const s of [NOISE, WRAPPED]) assert.ok(s.length > 50);
});
test('every map in the library ships from the one folder', () => {
  const build = text('game/build.mjs'); assert.equal(ALL_FILES.length, 40); assert.equal(new Set(ALL_FILES.map(assetOf)).size, 40);
  for (const f of ALL_FILES) { assert.ok(existsSync(new URL('assets/textures/pbr/' + f, HOME)), f); assert.match(build, new RegExp(`'${f.replace('.', '\\.')}': '[0-9a-f]{64}'`)); }
});
test('trying something in the room never publishes the game', () => {
  assert.match(text('.github/workflows/deploy.yml'), /branches-ignore: \[lookdev-pbr\]/); assert.match(text('.github/workflows/deploy-lookdev-room.yml'), /branches: \[lookdev-pbr\][\s\S]*'game\/src\/look\/\*\*'/);
});
test('the packed Nest is made from what the room draws now', () => { assert.equal(pack.from, stamp(), 'run node tools/bake-nest.mjs'); });
test('every piece is whole, and lighter the further off you stand', () => {
  const whole = (d, what) => { assert.ok(d.positions.length && [d.positions, d.normals, d.uvs].every(l => l.every(Number.isFinite)), what); const n = d.positions.length / 3; assert.ok(d.indices.length % 3 === 0 && d.indices.every(i => i < n), what); return d.indices.length / 3; };
  for (const name of pack.parts) { let was = Infinity; for (let far = 0; far <= FAR.length; far++) { const d = pack.part(name, far); if (!d) { was = 0; continue; } const t = whole(d, name + far); assert.ok(t <= was, name + ' grows with distance'); was = t; } }
  for (const s of ['spring', 'summer', 'autumn']) for (let far = 0; far <= FAR.length; far++) whole(pack.dressing(s, far), s + far); assert.equal(pack.dressing('winter', 0), undefined);
  for (let far = 0; far <= FAR.length; far++) { whole(pack.edge(far), 'moss'); const d = pack.strands(far); whole(d, 'strands'); assert.equal(d.ends.length, 13); assert.ok(d.ends.every((e, i) => e > (d.ends[i - 1] || 0))); assert.equal(d.ends.at(-1), d.indices.length); const f = pack.fibres(far); assert.ok(f.under > 0 && f.under < f.spots.length / 16); }
});
test('the whole house stays within what a phone can carry', () => {
  // everything that could be out at once, with every strand given. The lawn and Mrs. Birdsong are counted apart
  const at = far => pack.parts.filter(p => p !== 'shade' && p !== 'snow').reduce((n, p) => n + (pack.part(p, far)?.indices.length || 0) / 3, 0) + pack.edge(far).indices.length / 3 + pack.strands(far).indices.length / 3 + Math.max(...['spring', 'summer', 'autumn'].map(s => pack.dressing(s, far).indices.length / 3)) + pack.fibres(far).spots.length / 16 * 3;
  const most = [350e3, 260e3, 130e3, 45e3]; most.forEach((m, far) => assert.ok(at(far) < m, `weight ${far}: ${Math.round(at(far))}`)); assert.ok(pack.part('shade', 2).indices.length / 3 < 25000);
});
test('the weight changes with how big the house looks, and never flickers', () => {
  const fov = 28, d = seen => seen / 2 / Math.tan(fov * Math.PI / 360); assert.deepEqual([3, 7, 14, 30].map(s => weightAt(d(s), fov)), [0, 1, 2, 3]);
  FAR.forEach((f, i) => { assert.equal(weightAt(d(f), fov, i), i); assert.equal(weightAt(d(f), fov, i + 1), i + 1); });
});
