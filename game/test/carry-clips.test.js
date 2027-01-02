// The packed carrying movements (2.16) are the ones Serena accepted in the studio, frame for frame.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { unpackCarrying, play } from '../src/core/carry-clips.js';

const at = p => new URL('../../' + p, import.meta.url), studio = JSON.parse(readFileSync(at('experiments/carrying/clips.json'))).who, files = JSON.parse(readFileSync(at('assets/carrying/files.json')));
const open = k => unpackCarrying(new Uint8Array(readFileSync(at('assets/carrying/' + files[k][0])))), small = open('carrying-hatchlings'), big = open('carrying-budlings');
const turn = (a, b) => { const l = Math.hypot(...a) * Math.hypot(...b), c = Math.hypot(...a.map((x, i) => x / Math.hypot(...a) - Math.sign(a.reduce((s, y, j) => s + y * b[j], 0)) * b[i] / Math.hypot(...b))); return l && 4 * Math.asin(Math.min(1, c / 2)) * 180 / Math.PI; };

test('all four little ones, every movement, every frame', () => {
  let worstTurn = 0, worstPlace = 0, worstK = 0;
  for (const [id, w] of Object.entries(studio)) {
    const mine = id.startsWith('big-') ? big[id.slice(4)] : small[id]; assert.deepEqual(Object.keys(mine.clips), Object.keys(w.clips), id);
    for (const [n, c] of Object.entries(w.clips)) {
      const m = mine.clips[n]; assert.equal(m.long, c.long); assert.equal(m.loop, !!c.loop); assert.equal(m.at.length, c.at.length); assert.deepEqual(Object.keys(m.bones).sort(), Object.keys(c.bones).sort());
      for (const b in c.bones) c.bones[b].forEach((q, i) => { worstTurn = Math.max(worstTurn, turn(q, m.bones[b][i])); });
      c.at.forEach((p, i) => { for (const k of ['at', 'hips']) worstPlace = Math.max(worstPlace, Math.hypot(...c[k][i].map((x, j) => x - m[k][i][j]))); worstTurn = Math.max(worstTurn, turn(c.turn[i], m.turn[i])); worstK = Math.max(worstK, Math.abs(c.k[i] - m.k[i])); });
    }
    for (const part of ['turn', 'looks', 'shift', 'size']) for (const b in w.hold[part] || {}) w.hold[part][b].forEach((x, i) => assert.ok(Math.abs(x - mine.hold[part][b][i]) < 1e-5));
  }
  assert.ok(worstTurn < 0.06, worstTurn + ' degrees'); assert.ok(worstPlace < 0.0005, worstPlace + ' m'); assert.ok(worstK < 0.0005);
});
test('small enough to travel, and each file is the one written down', () => {
  let squeezed = 0; for (const [file, sha] of Object.values(files)) { const b = readFileSync(at('assets/carrying/' + file)); assert.equal(createHash('sha256').update(b).digest('hex'), sha); squeezed += gzipSync(b, { level: 9 }).length; }
  assert.ok(squeezed < 90_000, squeezed + ' bytes'); assert.ok(squeezed * 15 < statSync(at('experiments/carrying/clips.json')).size);
});
test('a hold and a walk come round without a join', () => {
  for (const w of Object.values(small)) for (const n of ['hold', 'walk']) { const c = w.clips[n], a = play(c, 0), b = play(c, c.long - 1e-6); assert.ok(Math.hypot(...a.at.map((x, i) => x - b.at[i])) < 0.002); for (const k in a.bones) assert.ok(turn(a.bones[k], b.bones[k]) < 0.3); }
});
