// The light people the game carries (D-171): made from the full ones we keep, with every face, bone and movement, and a shadow that fits
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fingerprint, openShade, packShade } from '../src/core/shade.js';

const dir = new URL('../../assets/residents/', import.meta.url), read = p => new Uint8Array(readFileSync(new URL(p, dir)));
const json = b => JSON.parse(new TextDecoder().decode(b.subarray(20, 20 + new DataView(b.buffer, b.byteOffset).getUint32(12, true))));
const built = readFileSync(new URL('../build.mjs', import.meta.url), 'utf8');

test('a shadow file comes back as it went in, with small numbers or large', () => {
  for (const top of [900, 70000]) { const parts = [{ mesh: 1, part: 2, count: top, shade: [0, 1, top - 1] }, { mesh: 3, part: 0, count: 5, shade: [4, 3, 2] }]; assert.deepEqual(openShade(packShade(parts, 7)).map(p => ({ ...p, shade: [...p.shade] })), parts); }
  assert.equal(openShade(new Uint8Array(32)), null); assert.equal(openShade(new Uint8Array(3)), null);
});
for (const name of ['player', 'player-bare', 'player-hair-buns', 'player-hair-afro', 'player-hair-puffs', 'player-hair-locs', 'player-hair-braids', 'player-hair-cornrows', 'player-hair-crop', 'player-hair-fade', 'player-hair-shaved', 'player-hair-curls', 'player-hair-waves', 'player-hair-straight', 'player-hair-bob', 'player-outfit-star-sweater', 'player-outfit-blue-jumpsuit', 'player-outfit-green-overalls', 'player-outfit-star-hoodie', 'player-outfit-golden-pinafore', 'player-outfit-embroidered-cardigan', 'angler', 'mrs-birdsong-r02', 'gardener', 'juniper']) test(name + ' is the full one, lighter', () => {
  const source = read(name + '.glb'), file = read(`light/${name}.glb`), was = json(source), now = json(file), shade = read(`light/${name}-shade.bin`);
  assert.equal(now.asset.extras.fingerprint, fingerprint(source), 'the full model changed: run node tools/bake-light.mjs');
  assert.equal(new DataView(shade.buffer, shade.byteOffset).getUint32(4, true), fingerprint(file), 'its shadow was made for another version');
  if (name === 'player') assert.ok(!built.includes("'light/player.glb'"), 'the combined model is only a source for the buns');
  else assert.ok(built.includes(`'light/${name}.glb'`) && !built.includes(`['${name}.glb'`), 'the game carries the light one');
  const bones = g => (g.skins || []).map(s => s.joints.map(j => g.nodes[j].name)), moves = g => (g.animations || []).map(a => [a.name, a.channels.length]);
  assert.deepEqual(bones(now), bones(was)); assert.deepEqual(moves(now), moves(was));
  const tris = (g, p) => g.accessors[p.indices].count / 3, faces = g => g.meshes.filter(m => m.primitives.some(p => p.targets)).map(m => [m.name, m.extras?.targetNames, ...m.primitives.map(p => tris(g, p))]);
  assert.deepEqual(faces(now), faces(was));
  const all = g => g.meshes.flatMap(m => m.primitives).reduce((s, p) => s + tris(g, p), 0); if (['player-hair-curls', 'player-hair-waves', 'player-hair-straight', 'player-hair-bob'].includes(name)) assert.ok(all(now) < Math.min(80000, all(was)) && file.length < source.length);
  else if (name === 'player-hair-buns') {
    assert.equal(all(now), all(was), 'the buns came from an already lightened model');
    assert.deepEqual(now.nodes.map(n => n.name), ['Two buns']);
    assert.ok(file.length < source.length);
  } else if (name === 'player-hair-shaved') assert.ok(all(now) > all(was) * 0.95 && all(now) < 15000, 'clipped wool is as light as it goes');
  else assert.ok(all(now) < all(was) * 0.8);
  let cast = 0; for (const p of openShade(shade)) { assert.equal(p.count, now.accessors[now.meshes[p.mesh].primitives[p.part].attributes.POSITION].count); assert.ok(p.shade.every(i => i < p.count)); cast += p.shade.length / 3; }
  assert.ok(cast > (name === 'player-hair-shaved' ? 20 : 500) && cast < 16000);          // a shaved head casts a plain round shadow
  for (const p of openShade(shade)) assert.doesNotMatch(now.meshes[p.mesh].name, /^(Turned cuff|Mend|Curled fingers)$/, 'a piece that is hidden most of the time would cast a shadow all day');
});
