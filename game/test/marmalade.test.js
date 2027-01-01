// Marmalade (D-101, D-103): on whatever body it's given, with the eyes and mouth kept clean, for the rest of the evening.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FAMILIES, BUDLINGS, prepareCreature, readGlb } from '../src/core/creatures.js';
import { onFace, onSleeve, EDGE } from '../src/core/marmalade.js';
import { faceOf } from '../src/render/marmalade.js';
import { createGame } from '../src/core/game.js';
import { tryoutGarden, cleanChoices, dateFor } from '../src/core/tryout.js';

const file = p => new Uint8Array(readFileSync(new URL('../../assets/' + p, import.meta.url)));
function sound(J, [ex, ey], mouth) {
  assert.ok(J.idx.length > 900, 'there is plenty of it'); assert.ok([...J.pos, ...J.nor].every(Number.isFinite)); assert.ok(J.idx.every(i => i < J.pos.length / 3));
  let left = 0, right = 0;
  for (let i = 0; i < J.jam.length; i += 3) if (J.jam[i] > EDGE) {
    const x = J.pos[i], y = J.pos[i + 1]; if (x > 0) left++; else right++;
    assert.ok(Math.hypot((Math.abs(x) - ex) / ex / 0.5, (y - ey) / ex / 0.56) > 1, 'not in its eyes'); assert.ok(Math.hypot(x / ex / 0.5, ((y - mouth) / ex + 0.08) / 0.3) > 1, 'not over its mouth');
  }
  assert.ok(left > 100 && right > 100, 'both cheeks');
}
for (const f in FAMILIES) test(`the ${f}’s face gets sticky, and its eyes and mouth stay clear`, () => {
  const P = prepareCreature(file(`hatchlings/${FAMILIES[f].file}`), f).felt(), face = faceOf(P); sound(onFace(P.coat.pos, P.coat.idx, face), face.eye, face.mouth);
});
for (const f in BUDLINGS) test(`so does the ${f} Budling’s`, () => {
  if (BUDLINGS[f].felt) { const P = prepareCreature(file(`budlings/${BUDLINGS[f].file}`), f, null, 'budling').felt(), face = faceOf(P); return sound(onFace(P.coat.pos, P.coat.idx, face), face.eye, face.mouth); }   // one in felt wears it as the felt hatchlings do
  const bytes = file(`budlings/${BUDLINGS[f].file}`), { face } = prepareCreature(bytes.slice(), f, null, 'budling'), g = readGlb(bytes), p = g.json.meshes[0].primitives[0];
  const read = (i, T, n) => { const a = g.json.accessors[i], b = g.json.bufferViews[a.bufferView], o = (b.byteOffset || 0) + (a.byteOffset || 0); return new T(g.bin.slice(o, o + a.count * n * T.BYTES_PER_ELEMENT).buffer); };
  sound(onFace(read(p.attributes.POSITION, Float32Array, 3), read(p.indices, g.json.accessors[p.indices].componentType === 5125 ? Uint32Array : Uint16Array, 1), face), face.eye, face.mouth);
});
test('it goes on any sleeve, a little off the knitting, and never inside it', () => {
  const pos = [], idx = [], N = 32; for (let j = 0; j <= 10; j++) for (let i = 0; i < N; i++) { const a = i / N * 2 * Math.PI; pos.push(j * 0.03, Math.cos(a) * 0.06, Math.sin(a) * 0.06); if (j < 10) { const k = j * N + i, l = j * N + (i + 1) % N; idx.push(k, l, k + N, l, l + N, k + N); } }
  const J = onSleeve(new Float32Array(pos), idx, { from: [0, 0, 0], to: [0.3, 0, 0], out: [0, 1, 0] }); assert.ok(J.idx.length > 900);
  for (let i = 0; i < J.jam.length; i += 3) if (J.jam[i] > EDGE + 0.05) { const r = Math.hypot(J.pos[i + 1], J.pos[i + 2]); assert.ok(r > 0.0595 && r < 0.078, String(r)); assert.ok(J.pos[i] > 0 && J.pos[i] < 0.3); }
});
test('the Test room can put it on either of you, or both', () => {
  for (const [k, you, little] of [['', false, false], ['both', true, true], ['you', true, false], ['little', false, true]]) {
    const c = cleanChoices({ marmalade: k }), g = createGame({ garden: tryoutGarden(c).garden, now: dateFor(c).getTime(), marmalade: c.marmalade }); g.update(1 / 30, {});
    assert.deepEqual([g.frame.player.marmalade, g.frame.hatchling.marmalade], [you, little], k);
  }
});
