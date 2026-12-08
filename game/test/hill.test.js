// The stargazing hill and Mrs. Birdsong (Volume I), played through with no renderer.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame } from '../src/core/game.js';
import { newGarden, migrate } from '../src/core/save.js';
import { HILL, PLACES, dist } from '../src/core/world.js';
import { BIRDSONG } from '../src/core/content.js';
import { telescopeTarget, moonAge } from '../src/core/sky.js';

const run = (g, seconds, input = {}) => { const out = []; for (let i = 0; i < seconds * 30; i++) { g.update(1 / 30, typeof input === 'function' ? input() : input); out.push(...g.events.splice(0)); } return out; };
const says = evs => evs.filter(e => e.type === 'say');
const texts = evs => evs.filter(e => e.type === 'say' || e.type === 'caption').map(e => e.text);
const DEC8 = Date.UTC(2026, 11, 8, 23);
const toHill = (g, x = -0.3, z = -0.6) => { g.player.auto = null; g.debug.teleport(HILL.at(HILL.chair[0] + x, HILL.chair[1] + z)); };
const evening = (visitsBefore = 0, now = DEC8) => {
  const garden = newGarden(DEC8); garden.visits = visitsBefore; garden.angler.met = visitsBefore > 0;
  return createGame({ garden, now, seed: 5 });
};

test('before dusk she is knitting: the cuff, a first welcome and the cuff question', () => {
  const g = evening(0);
  assert.equal(g.birdsong.occ, 'knit');
  toHill(g);
  const near = run(g, 3);
  assert.ok(texts(near).some(t => /turns the cuff over/.test(t) && /came out nicely/.test(t)), 'the ambient cuff');
  g.tap('birdsong');
  const hello = says(run(g, 1))[0];
  assert.match(hello.text, /face above the knitting/);
  const ids = hello.choices.map(c => c.id);
  assert.ok(ids.includes('bird:cuff'), 'the cuff question, after seeing the cuff');
  assert.ok(ids.length <= 3, 'two questions at most, plus walking on');
  g.act('later');
  g.tap('birdsong');
  const again = says(run(g, 1))[0];
  assert.deepEqual(again.choices.map(c => c.id), ids, 'dismissing does not reroll the offer');
  g.act('bird:cuff');
  const ans = says(run(g, 1))[0];
  assert.match(ans.text, /where all the work is/);
  assert.equal(g.garden.birdsong.heard.cuff, 1);
  g.tap('birdsong');
  assert.equal(says(run(g, 1))[0].choices.length, 0, 'one personal opening per evening');
});

test('at dusk she sets the telescope: distracted, then a look through it at the real sky', () => {
  const g = evening(0);
  g.debug.setHour(18.45);
  run(g, 1);
  assert.equal(g.birdsong.bird.state, 'rising', 'she gets up at dusk');
  run(g, 4);
  assert.equal(g.birdsong.bird.state, 'scope');
  toHill(g, -1.2, 0.3);
  const seen = run(g, 2);
  assert.ok(texts(seen).some(t => /one eye to the telescope/.test(t)));
  g.tap('birdsong');
  let evs = run(g, 0.5);
  assert.match(says(evs)[0].text, /just coming clear/);
  assert.equal(says(evs)[0].choices.length, 0, 'no questions at the telescope');
  evs = run(g, 4);
  const invite = says(evs).find(e => /have a look/.test(e.text));
  assert.ok(invite, 'once it is clear she offers a look');
  g.act('scope:look');
  evs = run(g, 6);
  const view = evs.find(e => e.type === 'eyepiece');
  assert.ok(view, 'the player looked through the telescope');
  assert.equal(view.title, 'The Seven Sisters', 'December 8, 2026: new Moon, so the Pleiades');
  assert.match(view.line, /^No Moon tonight\./);
  assert.ok(dist(g.player.w.n, HILL.at(...HILL.eyepiece)) < 0.3, 'standing at the eyepiece');
  run(g, 6);
  assert.equal(g.birdsong.bird.state, 'quiet', 'she goes back to her chair');
  g.tap('telescope');
  assert.ok(run(g, 3).some(e => e.type === 'eyepiece'), 'the telescope stays open to look through');
});

test('Mr. Birdsong exists only in the player’s question and her one-line answers', () => {
  const pools = [BIRDSONG.welcomeFirst, BIRDSONG.welcomeFamiliar, BIRDSONG.ordinary.map(o => o.text), BIRDSONG.ambient, BIRDSONG.hatchling,
    BIRDSONG.scope, BIRDSONG.scopeSeen, BIRDSONG.scopeDone, BIRDSONG.invite, BIRDSONG.sitsDown, BIRDSONG.cuffLater,
    Object.entries(BIRDSONG.topics).filter(([k]) => k !== 'mystery').map(([, t]) => t)];
  const text = JSON.stringify(pools);
  assert.doesNotMatch(text, /Mr\.? Birdsong|husband|slipper|crossword|\bhis tea\b|\bhe went\b/i);
  // over many evenings the question turns up sometimes, never with an immediate repeat of a line
  const garden = newGarden(DEC8); let seen = 0, last = [];
  for (let k = 0; k < 24; k++) {
    const g = createGame({ garden, now: DEC8, seed: 11 + k });
    toHill(g); run(g, 2);
    g.tap('birdsong');
    const hello = says(run(g, 1))[0];
    if (!hello.choices.some(c => c.id === 'bird:mystery')) continue;
    seen++;
    g.act('bird:mystery');
    const line = says(run(g, 1))[0].text;
    assert.ok(BIRDSONG.mystery.includes(line));
    assert.ok(!last.includes(line), 'no repeat among the last few');
    last.push(line); if (last.length > 6) last.shift();
    assert.equal(garden.birdsong.heard.mystery, undefined, 'asking records no story knowledge');
  }
  assert.ok(seen >= 3 && seen <= 20, 'intermittent: ' + seen + ' of 24 evenings');
});

test('reading evenings: the dog’s voice, then who did it first, then letting a story finish', () => {
  const garden = newGarden(DEC8); garden.visits = 1; garden.birdsong.met = true;
  let g = createGame({ garden, now: DEC8, seed: 2 });
  assert.equal(g.birdsong.occ, 'read');
  toHill(g);
  assert.ok(texts(run(g, 3)).some(t => /doing the dog’s part/.test(t)));
  g.tap('birdsong');
  const hello = says(run(g, 1))[0];
  assert.match(hello.text, /wanting to tell you this bit/);
  g.act('bird:dog');
  assert.match(says(run(g, 1))[0].text, /dog’s evidence/);
  garden.visits = 3; // two evenings on, another reading evening
  g = createGame({ garden, now: DEC8, seed: 2 });
  toHill(g);
  assert.ok(texts(run(g, 3)).some(t => /finger goes up to dispute the evidence/.test(t)));
  g.tap('birdsong');
  const ids = says(run(g, 1))[0].choices.map(c => c.id);
  assert.ok(ids.includes('bird:dogFirst') && ids.includes('bird:finish'), ids.join());
  g.act('bird:finish');
  assert.match(says(run(g, 1))[0].text, /whole chapter once/);
  garden.visits = 5;
  g = createGame({ garden, now: DEC8, seed: 2 });
  toHill(g);
  assert.ok(texts(run(g, 3)).some(t => /slowly folds back down/.test(t)), 'later, the finger folds back down');
});

test('the hatchling goes to look at her knitting, and comes back', () => {
  const g = evening(0);
  toHill(g, -0.2, -0.9);
  run(g, 2);
  g.debug.hatch.w.n = g.player.w.n;
  const evs = run(g, 14);
  assert.ok(texts(evs).some(t => /tilts her knitting/.test(t)));
  assert.ok(texts(evs).some(t => /quietly turns it back/.test(t)));
  assert.equal(g.debug.hatch.mode, 'follow');
});

test('once the frog is found, a lamp on the hill draws you on', () => {
  const g = evening(0);
  g.garden.journal.pondFrog = { foundAt: new Date(DEC8).toISOString(), visit: 1 };
  g.debug.teleport(PLACES.dock);
  g.debug.setHour(18.5);
  const evs = run(g, 4);
  assert.ok(evs.some(e => e.type === 'hint' && /lamp has come on up the hill/.test(e.text)));
  assert.ok(g.frame.halos.some(h => dist(PLACES.hill, h.pos.map(x => x / 7)) < 3), 'the hill lamp glows');
  assert.ok(texts(evs).some(t => /hops a little way along the path/.test(t)), 'the hatchling leads the way');
  run(g, 8);
  assert.equal(g.debug.hatch.mode, 'lead', 'it waits along the path');
  assert.ok(dist(g.debug.hatch.w.n, PLACES.hill) < dist(PLACES.dock, PLACES.hill) - 2, 'a few steps toward the hill');
  g.debug.teleport(g.debug.hatch.w.n);
  run(g, 1);
  assert.equal(g.debug.hatch.mode, 'follow', 'and follows again once you catch up');
});

test('the telescope shows only the real sky', () => {
  assert.ok(moonAge(new Date(DEC8)) > 28, 'new Moon on December 8, 2026');
  assert.equal(telescopeTarget(new Date(Date.UTC(2026, 11, 15, 23))).kind, 'moon');
  assert.equal(telescopeTarget(new Date(Date.UTC(2026, 11, 15, 23))).moon.stage, 'waxing');
  assert.equal(telescopeTarget(new Date(Date.UTC(2026, 6, 7, 23))).star, 'albireo');
  // a known full Moon: 2026-03-03 11:38 UTC
  const full = moonAge(new Date(Date.UTC(2026, 2, 3, 11, 38)));
  assert.ok(Math.abs(full - 14.77) < 1, 'full Moon age ' + full.toFixed(2));
});

test('an older garden with no hill record starts with nothing heard', () => {
  const old = newGarden(DEC8); delete old.birdsong;
  const g = migrate(1, old);
  assert.deepEqual(g.birdsong.heard, {});
  assert.equal(g.birdsong.met, false);
});
