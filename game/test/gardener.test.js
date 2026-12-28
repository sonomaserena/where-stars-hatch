// The Gardener (CH-17, D-146): the face shapes only they have, and nobody else's face changed by them.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FACES, GESTURES, pose } from '../src/core/acting.js';
import { actor } from '../src/render/acting.js';
import { rosy } from '../src/render/felt-skin.js';
import { readGlb } from '../src/core/creatures.js';
const glb = p => readGlb(new Uint8Array(readFileSync(new URL('../../' + p, import.meta.url)))).json;
const shapes = p => Object.fromEntries(glb(p).meshes.filter(m => m.extras?.targetNames).map(m => [m.name, m.extras.targetNames]));
const OWN = ['rest', 'frown', 'smirk', 'grin', 'rose'];

// a face with nothing but its pieces, that remembers what it was told
function sitter(parts) {
  const told = {}, on = {}, spin = { clone() { return this; }, mul2() { return this; }, setFromEulerAngles() { return this; } }, piece = name => ({ name, set enabled(v) { on[name] = v; }, get enabled() { return on[name]; }, getLocalRotation: () => spin, setLocalRotation() {}, setLocalScale() {}, findByName: () => null });
  const renders = Object.entries(parts).map(([name, names]) => ({ entity: piece(name), meshInstances: [{ morphInstance: { morph: { targets: names.map(n => ({ name: n })) }, setWeight: (k, v) => { (told[name] ??= {})[k] = v; } } }] })), head = piece('Head');
  const a = actor({ findComponents: () => renders, findByName: n => (n === 'Head' ? head : null) }, { Quat: class { constructor() { return spin; } }, Vec3: class {} }); return { told, on, move: (face, shut = 0) => a.move(pose({ face }), 1 / 60, shut, true) };
}

test('the Gardener can rest their eyes, frown, half smile and grin', () => {
  const g = sitter(shapes('experiments/felt-gardener/gardener.glb'));
  g.move('gRest'); for (const n of ['Eye.L', 'Eye.R', 'Glint.L', 'Glint.R']) { assert.equal(g.told[n].rest, 1); assert.equal(g.told[n].side, 0); }
  g.move('gRest', 1); assert.equal(g.told['Eye.L'].blink, 0, 'shut eyes don’t blink');
  g.move('gWrong'); assert.equal(g.told.Smile.frown, 1); assert.equal(g.on.Mouth, false); assert.equal(g.told['Eye.L'].rest, 0);
  g.move('gRather'); assert.equal(g.told.Smile.smirk, 1); assert.equal(g.told.Smile.frown, 0); assert.equal(g.told['Brow.L'].up, 0.55); assert.equal(g.told['Brow.R'].up, 0);
  g.move('gDelight'); assert.equal(g.told.Mouth.grin, 1); assert.equal(g.on.Mouth, true); assert.equal(g.on.Smile, false);
  g.move('gKneel'); assert.equal(g.told['Eye.L'].up, -1); assert.equal(g.on.Smile, true);
});
test('Mrs. Birdsong and the Angler have none of those shapes, and none of their faces ask for them', () => {
  for (const [k, f] of Object.entries(FACES)) if (!/^[gjp][A-Z]/.test(k)) for (const n of OWN) assert.ok(!(n in f), `${k} ${n}`);
  for (const g of Object.values(GESTURES)) for (let t = 0; t < g.seconds; t += 0.2) { assert.ok(!/^[gjp][A-Z]/.test(g.face(t))); for (const n of OWN) assert.ok(!(n in g.hands(t))); }
  for (const file of ['mrs-birdsong-r02', 'angler']) {
    const names = shapes(`assets/residents/${file}.glb`), s = sitter(names);
    for (const list of Object.values(names)) for (const n of OWN) assert.ok(!list.includes(n), `${file} ${n}`);
    for (const k of Object.keys(FACES)) if (!/^[gjp][A-Z]/.test(k)) for (const shut of [0, 0.4, 1]) {   // exactly what they were told before the Gardener, Juniper and the player came
      s.move(k, shut); const p = pose({ face: k }), left = 1 - shut, w = n => p[n] || 0, level = Math.max(w('level'), Math.min(1, w('open') * 6));
      assert.deepEqual(s.told['Eye.L'], { blink: shut, half: w('half') * left, mend: w('mend') * left, laugh: w('laugh') * left, side: w('side') * left, up: w('up') * left }, `${file} ${k}`);
      assert.equal(s.on.Mouth, w('open') > 0.12); if (w('open') <= 0.12) assert.deepEqual(s.told.Smile, { level, wide: w('wide') * (1 - level), small: w('small') * (1 - level) }); else assert.deepEqual(s.told.Mouth, { open: w('open'), ah: w('ah') });
    }
  }
});
test('a blush goes only where it is asked to, or says so', () => {
  assert.match(rosy('void main(){vC=aCol;}', 'vC=aCol;', 'vC=aCol;', 'vC.rgb', 'aPos', 'aNor', [0.2, 1.2, 0.06, 0.05]), /uniform float uRose;\nvoid main\(\)\{vC=aCol;vC\.rgb=mix/);
  assert.throws(() => rosy('void main(){}', 'vC=aCol;', '', 'c', 'p', 'n', [0, 0, 1, 1]));
});
