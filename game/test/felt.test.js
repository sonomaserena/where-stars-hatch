// The felt axolotl (D-075): her chart colours, marks, trims, wool and movement, from src/core/felt.js.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FAMILIES, prepareCreature, creaturePose, makeTrail } from '../src/core/creatures.js';
import { expressions } from '../src/core/expressions.mjs';

const spec = FAMILIES.axolotl, bytes = () => new Uint8Array(readFileSync(new URL('../../assets/hatchlings/' + spec.file, import.meta.url)));
const PEACH = '#ff9f86', SAGE = '#98cc86', BUTTER = '#ffd866', LAV = '#ad94ea';
const look = (a, b, o = {}) => ({ coat: [a, b], tail: 'curl', markings: [], venus: [{ shape: 'waves', colour: a }, { shape: 'sprig', colour: b }], ...o });
const mean = (P, want) => { const c = P.coat, s = [0, 0, 0]; let n = 0; for (let i = 0; i < c.zone.length; i++) if (want(c.zone[i])) { for (let j = 0; j < 3; j++) s[j] += c.col[i * 4 + j]; n++; } return s.map(x => x / n); };
const body = z => z < 0.5, frill = z => z > 2.5;

test('without charts she is painted exactly as approved', () => {
  const a = prepareCreature(bytes(), 'axolotl').felt(), b = prepareCreature(bytes(), 'axolotl', { coat: null, markings: [], tail: null }).felt();
  assert.deepEqual(a.coat.col, b.coat.col);
  const [r, g, bl] = mean(a, body); assert.ok(r > g + 25 && r > bl + 20, 'pink: ' + [r, g, bl]);
});

test('her felt leans to her people’s colours without going muddy: sage ruffles are green, not brown', () => {
  const P = prepareCreature(bytes(), 'axolotl', look(LAV, SAGE)).felt(), [r, g, b] = mean(P, frill), [br, bg, bb] = mean(P, body);
  assert.ok(g > r && g > b, 'sage ruffles: ' + [r, g, b]); assert.ok(bb > bg + 15, 'lavender coat: ' + [br, bg, bb]);
});

test('each person’s Venus is stitched on their side of her ruffles, and every trim makes real yarn', async () => {
  const { yarn } = await import('../src/core/felt.js');
  for (const shape of ['sprig', 'scallops', 'waves', 'teardrop']) {
    const Y = yarn(prepareCreature(bytes(), 'axolotl', look(BUTTER, LAV, { venus: [{ shape, colour: BUTTER }, { shape, colour: LAV }], markings: ['freckles', 'spots', 'crescent'].map(kind => ({ kind, colour: SAGE })) })).felt());
    assert.ok(Y.pos.every(Number.isFinite) && Y.nor.every(Number.isFinite), shape); assert.ok(Math.max(...Y.idx.subarray(0, 60000)) < Y.twist.length, shape);
    const blue = [0, 0], n = [0, 0]; for (let i = 0; i < Y.twist.length; i++) if (Math.abs(Y.pos[i * 3]) > 1.0) { const s = Y.pos[i * 3] > 0 ? 0 : 1; blue[s] += Y.col[i * 4 + 2] - Y.col[i * 4 + 1]; n[s]++; }
    assert.ok(n[0] && n[1] && blue[1] / n[1] > blue[0] / n[0] + 25, shape + ' colours: ' + blue.map((x, i) => x / n[i]));
  }
});

test('her wool: every fibre held by her bones, none standing in front of an eye', async () => {
  const { wool } = await import('../src/core/felt.js');
  const P = prepareCreature(bytes(), 'axolotl').felt(), W = wool(P, 34000); assert.equal(W.count, 34000);
  for (let i = 0; i < W.count; i++) {
    const h = W.hold[i * 4] + W.hold[i * 4 + 1] + W.hold[i * 4 + 2] + W.hold[i * 4 + 3]; assert.ok(h > 240 && h < 270, 'held: ' + h);
    for (let j = 0; j < 4; j++) assert.ok(W.bone[i * 4 + j] < P.bones.length);
    for (const e of P.eyes) assert.ok(Math.hypot(W.root[i * 3] - e.at[0], W.root[i * 3 + 1] - e.at[1], W.root[i * 3 + 2] - e.at[2]) > 0.1, 'clear of her eyes');
  }
});

test('asleep she lies down with her eyes shut, tucked in she dozes sitting up; reduced motion stays still', () => {
  const B = spec.bones, nap = creaturePose(B, { t: 3, asleep: true, eyes: 1 }), bed = creaturePose(B, { t: 3, asleep: true, tucked: true, eyes: 1 });
  assert.ok(nap.shifts.head[1] < -0.4 && nap.eyes < 0.2 && nap.asleep === 1); assert.ok(bed.shifts.head[1] > -0.1 && bed.eyes < 0.2);
  // she settles into it and gets up again, never in one frame
  const trail = makeTrail(); creaturePose(B, { t: 0, eyes: 1, trail }); const first = creaturePose(B, { t: 1 / 60, asleep: true, eyes: 1, trail });
  assert.ok(first.asleep < 0.1);
  const a = creaturePose(B, { t: 1, moving: true, reduced: true, eyes: 1 }), b = creaturePose(B, { t: 4.4, moving: true, reduced: true, eyes: 1 });
  assert.deepEqual(a.turns['frontUpr.L'], b.turns['frontUpr.L']); assert.deepEqual(a.turns.tail1, b.turns.tail1);
  for (const e of Object.keys(expressions.companion)) { const p = creaturePose(B, { t: 1, expression: e, eyes: 1, wiggle: 0.5, moving: true }); assert.ok(Object.values(p.turns).flat().concat(Object.values(p.shifts).flat(), p.eyes, p.mouthWidth, p.chest).every(Number.isFinite), e); }
});
