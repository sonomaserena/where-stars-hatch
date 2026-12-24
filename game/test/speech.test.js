// The speech card (D-089): two short lines at a time, the questions afterwards, and a face you can always see.
import test from 'node:test';
import assert from 'node:assert/strict';
import { sentences, pagesOf, pageAt, talkSide, twoShot, TALK } from '../src/core/speech.js';
import { ANGLER, BIRDSONG } from '../src/core/content.js';
import { GESTURES, FACES } from '../src/core/acting.js';
import { DOCK, HILL } from '../src/core/world.js';
import { v, tangent } from '../src/core/math.js';
import { createGame } from '../src/core/game.js';
import { newGarden } from '../src/core/save.js';

// about what fits across an iPhone: two lines of `wide` letters
const fits = (wide, lines = 2) => text => { let n = 1, at = 0; for (const w of text.split(' ')) { if (at && at + 1 + w.length > wide) { n++; at = w.length; } else at += (at ? 1 : 0) + w.length; } return n <= lines; };
const every = o => (typeof o === 'string' ? [o] : Array.isArray(o) ? o.flatMap(every) : []);
const LINES = [...every(ANGLER.welcomeFirst), ANGLER.budling.text, ...ANGLER.ordinary.map(l => l.text), ANGLER.frog, ANGLER.frogAgain, ANGLER.snag.line, ANGLER.breathe, ...Object.values(ANGLER.topics).map(t => t.answer),
  ...BIRDSONG.ordinary.map(l => l.text), ...BIRDSONG.mystery, ...Object.values(BIRDSONG.topics).map(t => t.answer).filter(Boolean), BIRDSONG.budling, BIRDSONG.cuffLater, ...Object.values(BIRDSONG.chart.lines).flat()];

test('every line turns into pages of two lines, with no word lost, at ordinary and at large sizes', () => {
  assert.ok(LINES.length > 45);
  for (const wide of [38, 30, 22]) for (const text of LINES) {
    const pages = pagesOf(text, fits(wide));
    assert.equal(pages.map(p => p.text).join(' '), text.replace(/\s+/g, ' '));
    for (const p of pages) assert.ok(fits(wide)(p.text), `${wide}: ${p.text}`);
    assert.ok(pages.every((p, i) => p.beat < sentences(text).length && (!i || p.beat >= pages[i - 1].beat)));
  }
});
test('a page ends with a sentence where it can, and never leaves one word alone', () => {
  const chair = BIRDSONG.ordinary.find(l => /It was the chair/.test(l.text)).text;
  assert.deepEqual(pagesOf(chair, fits(40)).map(p => p.text), ['I had a theory the left sleeve wears out first, being the one under the book.', 'Switched arms for an afternoon. It was the chair all along.', 'I owe the book an apology. I have very little to say to the chair.']);
  for (const text of LINES) { const p = pagesOf(text, fits(38)); if (p.length > 1) assert.ok(p.every(x => x.text.split(' ').length > 1), text); }
  const pages = pagesOf(chair, fits(40)); assert.equal(pageAt(pages, 0), 0); assert.equal(pageAt(pages, 1e4), pages.length - 1);
});
test('each question fits on one line, and each beat is something they can do', () => {
  for (const q of [BIRDSONG.chart.ask, ...Object.values(BIRDSONG.topics).map(t => t.ask), ...Object.values(ANGLER.topics).map(t => t.ask)]) assert.ok(q.length <= 41, q);
  for (const l of [...BIRDSONG.ordinary, ...Object.values(BIRDSONG.topics)]) if (l.beats) { assert.equal(l.beats.length, sentences(l.text || l.answer).length, l.text || l.answer); for (const b of l.beats) assert.ok(GESTURES[b] || FACES[b], b); }
  for (const t of Object.values(ANGLER.topics)) if (t.beats) assert.equal(t.beats.length, sentences(t.answer).length);
});
test('wherever you stand to talk, you never cover their face', () => {
  const seat = DOCK.at(...DOCK.seats.anglerEnd), chair = HILL.at(...HILL.chair);
  const them = [[{ n: seat, f: v.mul(tangent(DOCK.frame.f, seat), -1), eye: 0.98, turns: 1 }, (x, z) => DOCK.at(DOCK.seats.anglerEnd[0] + x, DOCK.seats.anglerEnd[1] + z)],
    [{ n: chair, f: tangent(v.mul(HILL.frame.f, -1), chair), eye: 1, turns: 0.6 }, (x, z) => HILL.at(HILL.chair[0] + x, HILL.chair[1] + z)]];
  for (const [who, near] of them) for (let a = 0; a < 6.28; a += 0.3) for (const r of [0.8, 1.2, 1.7]) {
    const s = talkSide(who, near(Math.cos(a) * r, Math.sin(a) * r)), t = twoShot(who, near(Math.cos(a) * r, Math.sin(a) * r), s);
    assert.ok(t.air > -0.03, `air ${t.air.toFixed(2)} at ${a.toFixed(1)}, ${r}`); assert.ok(Math.abs(s) <= TALK.widest + 1e-6);
  }
});

const run = (g, s, input = {}) => { const out = []; for (let i = 0; i < s * 30; i++) { g.update(1 / 30, input); out.push(...g.events.splice(0)); } return out; };
const upHill = () => { const g = createGame({ garden: newGarden(Date.UTC(2026, 11, 8, 23)), now: Date.UTC(2026, 11, 8, 23), seed: 5 }); g.debug.teleport(HILL.at(HILL.chair[0] - 0.3, HILL.chair[1] - 0.6)); run(g, 3); return g; };
test('while the card is up nobody walks, the camera stays with them and dusk waits; then everything comes back', () => {
  const g = upHill(); g.tap('birdsong'); const line = run(g, 0.5).find(e => e.type === 'say');
  g.speak({ who: line.voice, page: 0, beat: 0, letters: line.text.length });
  const stood = [...g.player.w.n]; g.debug.setHour(19.5); run(g, 40, { x: 0, y: 1 });
  assert.deepEqual([...g.player.w.n], stood); assert.equal(g.camera.override, 'talk'); assert.equal(g.birdsong.bird.state, 'quiet', 'she doesn’t get up in the middle');
  g.speak({ who: line.voice, asking: true }); run(g, 0.2); assert.equal(g.frame.birdsong.act.gesture, 'listen');
  g.spoken(); run(g, 1, { x: 0, y: 1 });
  assert.equal(g.camera.override, null); assert.notDeepEqual([...g.player.w.n], stood);
});
test('her face changes as the pages turn', () => {
  const g = createGame({ garden: newGarden(Date.UTC(2026, 11, 8, 23)), now: Date.UTC(2026, 11, 8, 23), seed: 5, talk: 'long' }); g.debug.teleport(HILL.at(HILL.chair[0] - 0.3, HILL.chair[1] - 0.6)); run(g, 3);
  g.tap('birdsong'); run(g, 0.5); g.act('later'); g.spoken(); g.tap('birdsong'); const line = run(g, 0.5).find(e => e.type === 'say'), seen = [];
  pagesOf(line.text, fits(40)).forEach((p, page) => { g.speak({ who: line.voice, page, beat: p.beat, letters: p.text.length }); run(g, 0.1); const a = g.frame.birdsong.act; seen.push(a.gesture || a.face); });
  assert.deepEqual(seen, ['thought', 'doubt', 'finish']);
});
