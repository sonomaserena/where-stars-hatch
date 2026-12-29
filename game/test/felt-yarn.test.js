// Mrs. Birdsong's surface, as Serena approved it on December 22, 2026. These numbers are hers: if this test fails, put them back.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as fy from '../src/render/felt-yarn.js';

test('the approved surface numbers have not moved', () => {
  assert.deepEqual({ ...fy.FELT }, { bumpiness: 1.8, aoIntensity: 1.5, sheenGloss: 0.35 });
  assert.deepEqual({ ...fy.YARN }, { bumpiness: 0.68, aoIntensity: 0.7, sheenGloss: 0.43 });
  assert.deepEqual({ ...fy.MATTE }, { gloss: 0.12, metalness: 0, fuzzGlow: 1.15, grainTiling: 5.32 });
  assert.deepEqual(JSON.parse(JSON.stringify(fy.GLASSES)), { gloss: 0.4, metalness: 0.15, diffuse: [0.32, 0.23, 0.14] });
  assert.deepEqual(JSON.parse(JSON.stringify(fy.BACK_LIGHT)), { color: [1, 0.88, 0.76], intensity: 0.75, from: [0.35, 0.85, -1] });
  assert.deepEqual(Object.fromEntries(Object.entries(fy.LOOK).map(([k, v]) => [k, [v.bright, ...(v.hollow || [])]])), {
    skin: [0.5], hair: [0.72, 0.56, 0.44, 0.34], hair2: [0.5, 0.52, 0.46, 0.42], knit: [0.72, 0.48, 0.41, 0.45], rib: [0.62, 0.56, 0.48, 0.52], cloth: [0.3], shoe: [0.26], loose: [0.5], thread: [0.3] });
  assert.throws(() => { fy.YARN.bumpiness = 2; });
});

test('pale fuzz never goes ashy on dark cloth, and hers is untouched', () => {
  const boot = [0.201, 0.134, 0.086];                                    // the darkest thing she wears
  assert.deepEqual(fy.glowFor('shoe', boot), fy.LOOK.shoe.glow.map(x => x * 0.26));
  const deep = fy.glowFor('skin', [0.10, 0.035, 0.022]), light = fy.glowFor('skin', [1, 0.5, 0.336]);
  assert.ok(deep[0] < light[0] / 2 && deep[2] / deep[0] < light[2] / light[0], 'dimmer, and warmer');
});

test('Mrs. Birdsong’s own material names still find their cloth', () => {
  for (const [n, r] of [['Honey yarn', 'hair'], ['Silver yarn', 'hair2'], ['Fuzz.2 Knit', 'knit'], ['Sage felt', 'cloth'], ['Hair yarn', 'hair'], ['Shoe felt', 'shoe']]) assert.equal(fy.roleOf(n), r);
  assert.equal(fy.roleOf('Brass'), undefined);
});

test('the test page runs this same file', () => {
  const at = p => readFileSync(new URL(p, import.meta.url));
  assert.ok(at('../src/render/felt-yarn.js').equals(at('../../asset-foundry/felt-yarn-character/scripts/felt-yarn.js')), 'copy game/src/render/felt-yarn.js over the one in asset-foundry/felt-yarn-character/scripts');
});

test('only the CH-11 r02 locks get their deeper direct-light shadows', () => {
  class StandardMaterial {
    name = 'Hair yarn';
    diffuse = { r: 1, g: 1, b: 1 };
    chunks = new Map();
    getShaderChunks() { return this.chunks; }
    update() {}
  }
  const wool = fy.feltYarn({ StandardMaterial, Color: class {} });
  for (const style of ['braids', 'crop', 'waves', 'curls']) {
    const material = new StandardMaterial(), deep = ['waves', 'curls'].includes(style);
    wool.dress({ findComponents: () => [{ entity: { name: 'Hair ' + style }, meshInstances: [{ material }] }] });
    assert.equal(!!material.occludeDirect, deep);
    assert.equal(material.aoIntensity, deep ? 1 : fy.YARN.aoIntensity);
    assert.equal(material.chunks.get('aoDiffuseOccPS').includes('smoothstep(.0,.79,ao)'), deep);
  }
});
