// Mrs. Birdsong's second body (D-103): the game holds her things exactly where her hands were animated to hold them, and her
// movements follow her evening.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as H from '../src/core/birdsong.js';
import { unpackHat, unpack } from '../src/render/felt-skin.js';
import { SEASONS } from '../src/core/seasons.mjs';
import { createGame } from '../src/core/game.js';
import { tryoutGarden, CHOICES } from '../src/core/tryout.js';
import { cleanChoices } from '../src/core/tryout.js';

const read = p => readFileSync(new URL(p, import.meta.url)), near = (a, b, e = 1e-3, m) => a.forEach((x, i) => assert.ok(Math.abs(x - b[i]) < e, `${m || ''} ${a} is not ${b}`));
const glb = b => { const n = b.readUInt32LE(12); return JSON.parse(b.subarray(20, 20 + n)); };
const model = glb(read('../../assets/residents/mrs-birdsong-r02.glb')), names = new Set(model.nodes.map(n => n.name)), clips = model.animations.map(a => a.name);
const lasts = Object.fromEntries(model.animations.map(a => [a.name, Math.max(...a.samplers.map(s => model.accessors[s.input].max[0]))]));

test('needles, knitting, book and page are where birdsong_moves.py put her hands', () => {
  const py = read('../../experiments/resident-rigs/birdsong_moves.py').toString(), nums = s => s.match(/-?\d*\.?\d+/g).map(Number);
  near(H.KNIT, nums(py.match(/^KNIT = np\.array\(\[(.*?)\]\)/m)[1])); near(H.BOOK, nums(py.match(/^BOOK = np\.array\(\[(.*?)\]\)/m)[1]));
  assert.equal(H.OPEN, +py.match(/OPEN = ([\d.]+)/)[1]); near([H.WIDE, H.TALL], nums(py.match(/WIDE, TALL = (.*)/)[1]));
  assert.ok(py.includes('return ease(t, 4.95, 5.85)')); assert.deepEqual([H.leafAt(4.9), H.leafAt(5.9)], [0, 1]);
  assert.match(py, /np\.array\(\[s \* \.205, -\.135, \.030\]\), np\.array\(\[s \* -\.055, \.125, \.012 \+ s \* \.012\]\)/);
  near(H.NEEDLE.L.flat(), [0.205, -0.135, 0.03, -0.055, 0.125, 0.024]); near(H.NEEDLE.R.flat(), [-0.205, -0.135, 0.03, 0.055, 0.125, 0]);
  const P = JSON.parse(read('../../experiments/resident-rigs/birdsong-poses.json')); for (const k of ['point', 'mend']) for (const b in P[k]) near(H.POSES[k][b], P[k][b], 1e-3, b);
});
test('she has every movement and bone the game asks for, and her skin and four hats belong to her', () => {
  for (const c of ['Idle', 'Walk', 'Sit', 'Knit', 'Read', 'Scope', 'Hat', 'Greeting']) assert.ok(clips.includes(c), c);
  for (const p of Object.values(H.POSES)) for (const b in p) assert.ok(names.has(b), b);
  const s = unpack(read('../../assets/residents/mrs-birdsong-r02-skin.bin')); assert.ok(s.idx.every(i => i < s.pos.length / 3));
  for (const k of Object.keys(SEASONS)) { const h = unpackHat(new Uint8Array(read(`../../assets/residents/mrs-birdsong-r02-hat-${k}.bin`))); assert.equal(h.season, k); assert.deepEqual(h.perch, H.PERCHES[k]); }
});
test('she walks to her chair, sits once, then knits; at the telescope she looks; idle, she sees to her hat', () => {
  const step = H.createMoves(lasts), seen = []; const run = (B, s, o) => { for (let i = 0; i < s * 60; i++) { const m = step(B, 1 / 60, o); assert.ok(m.at >= 0 && m.at <= lasts[m.clip] + 1e-6, m.clip + ' ' + m.at); if (m.clip !== seen.at(-1)) seen.push(m.clip); if (m.held) assert.ok(['Knit', 'Read'].includes(m.clip)); } };
  run({ clip: 'Walk' }, 2); run({ clip: 'Sit', held: 'knit' }, 5); run({ clip: 'Walk' }, 2); run({ clip: 'Idle', atScope: true }, 5); run({ clip: 'Idle' }, 12);
  assert.deepEqual(seen, ['Walk', 'Sit', 'Knit', 'Walk', 'Scope', 'Idle', 'Hat', 'Idle']);
  const first = H.createMoves(lasts)({ clip: 'Sit', held: 'book' }, 1 / 60, { fresh: true }); assert.deepEqual([first.clip, first.held, first.fade], ['Read', 'book', 0]);
});
test('with motion reduced she holds still', () => { const step = H.createMoves(lasts); for (const B of [{ clip: 'Sit', held: 'book' }, { clip: 'Idle', atScope: true }, { clip: 'Idle' }]) for (let i = 0; i < 90; i++) assert.equal(step(B, 1 / 30, { lively: false }).at, 0); });
test('her things never jump, in her hands or on the way down to her knees', () => {
  for (const [held, long] of [['knit', lasts.Knit], ['book', lasts.Read]]) { let was = null;
    for (let i = 0; i <= long * 60; i++) { const now = H.inHerLap(held, i / 60, Math.min(1, i / 27)); for (const k in now) { assert.ok([...now[k].pos, ...now[k].quat].every(Number.isFinite)); assert.ok(now[k].pos[1] > 0.5, k); if (was) assert.ok(Math.hypot(...now[k].pos.map((x, j) => x - was[k].pos[j])) < 0.03, held + ' ' + k); } was = now; } }
});
test('the one in the garden is still the one everybody gets, and only the test room offers the other', () => {
  assert.equal(cleanChoices(null).her, ''); assert.deepEqual(CHOICES.her[1].map(([k]) => k), ['', 'new']);
  const go = stroll => { const { garden } = tryoutGarden({ evening: 'pause' }), g = createGame({ garden, season: 'autumn', ...(stroll ? { stroll } : {}) }), seen = new Set(); for (let i = 0; i < 60 * 90; i++) { g.visit.hour = 18.6; g.update(1 / 60, {}); if (g.frame.birdsong.clip === 'Walk') seen.add(g.frame.birdsong.rate); } return [...seen]; };
  assert.deepEqual(go(), [2.4]); assert.deepEqual(go(H.STROLL), [H.STROLL.rate]);
});
