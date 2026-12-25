// Mrs. Birdsong's faces and gestures (core/acting.js, D-084)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FACES, GESTURES, pose } from '../src/core/acting.js';
import { BIRDSONG } from '../src/core/content.js';
import { CHOICES, cleanChoices, tryoutGarden } from '../src/core/tryout.js';
import { createGame } from '../src/core/game.js';

test('every face and gesture her lines and the test room name is one she has', () => {
  for (const l of [...BIRDSONG.ordinary, ...Object.values(BIRDSONG.topics)]) { if (l.face) assert.ok(FACES[l.face], l.text || l.answer); if (l.gesture) assert.ok(GESTURES[l.gesture], l.text || l.answer); }
  // two are movements of her own, in her model (D-103)
  const glb = readFileSync(new URL('../../assets/residents/mrs-birdsong-r02.glb', import.meta.url)), own = new Set(JSON.parse(glb.subarray(20, 20 + glb.readUInt32LE(12))).animations.map(a => a.name));
  for (const [k] of CHOICES.bird[1]) assert.ok(!k || k === 'cuffOut' || FACES[k] || GESTURES[k] || own.has(k), k);
  for (const [k, g] of Object.entries(GESTURES)) for (let t = 0; t <= g.seconds; t += 0.1) assert.ok(FACES[g.face(t)], `${k} at ${t}`);
});

test('every gesture starts and ends with her hands at rest, and nothing jumps on the way', () => {
  for (const [gesture, g] of Object.entries(GESTURES)) {
    let was = pose({ gesture, t: 0 });
    for (const t of [0, g.seconds]) { const p = pose({ gesture, t }); for (const k of ['point', 'finger', 'fix', 'cuff', 'lens']) assert.ok(p[k] < 0.01, `${gesture} ${k} at ${t}`); }
    for (let t = 1 / 60; t < g.seconds; t += 1 / 60) { const p = pose({ gesture, t }); for (const k of ['point', 'finger', 'fix', 'cuff', 'lens', 'curl']) assert.ok(Math.abs(p[k] - was[k]) < 0.4, `${gesture} ${k} jumps at ${t}`); was = p; }
  }
});

test('when she lets you finish, the finger folds far more slowly than it rose', () => {
  const at = t => pose({ gesture: 'letFinish', t }).curl, when = (from, to, below) => { for (let t = from; t < to; t += 0.01) if ((at(t) < 1.5) === below) return t; };
  assert.ok(when(0, 1, true) < 0.3); assert.ok(when(1, 5, false) - 1.6 > 0.9);
});

test('with motion reduced her face still changes and her hands stay in her lap', () => {
  const p = pose({ gesture: 'interrupt', t: 1, talk: 2 }, { lively: false });
  assert.equal(p.point, 0); assert.equal(p.finger, 0); assert.equal(p.open, FACES.interrupt.open);
});

test('she wears the mend facing out for one evening, the next knitting one after she has explained it', () => {
  // opening the garden counts the visit
  const out = (heard, visits) => { const { garden } = tryoutGarden(cleanChoices({ evening: 'pause', place: 'hill' })); garden.visits = visits - 1; garden.birdsong.heard = heard; const g = createGame({ garden, start: 'hill' }); g.update(1 / 60, {}); return g.frame.birdsong.cuffOut; };
  assert.equal(out({}, 5), false); assert.equal(out({ cuff: 5 }, 5), false); assert.equal(out({ cuff: 5 }, 7), true); assert.equal(out({ cuff: 5, cuffLater: 7 }, 9), false);
});

test('coming near while she knits, you see her turn the cuff over', () => {
  const { garden } = tryoutGarden(cleanChoices({ evening: 'pause', place: 'hill' })), g = createGame({ garden, start: 'hill' }), seen = new Set(); let over = false;
  for (let i = 0; i < 60 * 12; i++) { g.update(1 / 60, {}); const a = g.frame.birdsong.act; if (a) seen.add(a.gesture || a.face); over ||= seen.has('mend') && !a; }
  assert.ok(seen.has('mend'), [...seen].join()); assert.ok(over, 'and then it’s over');
});
