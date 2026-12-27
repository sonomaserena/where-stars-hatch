// The player's new body (D-148): the game's copy of its colours, and who gets to see it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as YOU from '../src/core/you.js';
import { SKIN_TONES } from '../src/look/textileRegistry.js';

test('the game wears the same skin and wool as the character file', () => {
  const c = JSON.parse(readFileSync(new URL('../../experiments/felt-player/player.json', import.meta.url)));
  assert.deepEqual(YOU.TONE, c.skin.tone);
  assert.deepEqual(YOU.LOOKS, c.looks);
});

test('the hosted garden and its Test room use the new player', () => {
  assert.equal(YOU.useNewBody('web'), true);
  assert.equal(YOU.useNewBody('offline'), false);
});

test('all eight approved skins are there, in the sheet’s order, each darker than the last', () => {
  assert.deepEqual(YOU.SKINS.map(s => s.label), SKIN_TONES.map(([label]) => label)); assert.equal(new Set(YOU.SKINS.map(s => s.key)).size, 8);
  assert.equal(YOU.SKINS[0].tone, YOU.TONE); assert.ok(YOU.SKINS.every(s => s.tone.length === 3 && s.tone.every(x => x > 0 && x < 1)));
  const light = YOU.SKINS.map(s => 0.3 * s.tone[0] + 0.59 * s.tone[1] + 0.11 * s.tone[2]); for (let i = 1; i < 8; i++) assert.ok(light[i] < light[i - 1], YOU.SKINS[i].label);
  assert.equal(YOU.toneOf('deep'), YOU.SKINS[7].tone); for (const stale of [undefined, '', 'gone', 3]) assert.equal(YOU.toneOf(stale), YOU.TONE);
});

const turned = q => 2 * Math.acos(Math.min(1, Math.abs(q[3]))) * 180 / Math.PI;
test('either hand closes from open to a grip, one the mirror of the other', () => {
  for (const side of ['.L', '.R']) {
    const open = YOU.handPose(side, 0), shut = YOU.handPose(side, 1); assert.deepEqual(Object.keys(shut), ['Fingers' + side, 'Thumb' + side]);
    for (const n in open) { assert.ok(turned(open[n]) < 1e-6); assert.ok(turned(shut[n]) > 25 && turned(shut[n]) <= 88, n); assert.ok(Math.abs(Math.hypot(...YOU.handPose(side, 0.4)[n]) - 1) < 1e-3); }
  }
  const L = YOU.handPose('.L', 1), R = YOU.handPose('.R', 1);
  for (const n of ['Fingers', 'Thumb']) { const [x, y, z, w] = R[n + '.R']; assert.deepEqual(L[n + '.L'], [x, -y, -z, w]); }
});
test('the fist opens every time it lets go, then leaves the hand to the clips', () => {
  const bone = {}, state = {}; let k = 0;
  const run = (holding, s) => { let wrote; for (let i = 0; i < s * 60; i++) { k = YOU.closing(k, holding, 1 / 60); wrote = YOU.handTurn(state, '.R', k); if (wrote) Object.assign(bone, wrote); } return wrote; };
  assert.equal(run(false, 0.1), null, 'nothing is written before the first apple');
  for (let i = 0; i < 4; i++) {
    run(true, 1.5); assert.deepEqual(bone, YOU.handPose('.R', 1));
    assert.equal(run(false, 1.5), null); for (const n in bone) assert.ok(turned(bone[n]) < 1e-6, n + ' stuck');
  }
  run(true, 0.2); run(false, 1.5); for (const n in bone) assert.ok(turned(bone[n]) < 1e-6, 'let go half way');
});
test('the hand closes at the same speed at 30, 60 and 120 frames a second', () => {
  const after = (fps, s) => { let k = 0; for (let i = 0; i < Math.round(fps * s); i++) k = YOU.closing(k, true, 1 / fps); return k; };
  for (const s of [0.1, 0.3, 0.6]) for (const fps of [30, 120]) assert.ok(Math.abs(after(fps, s) - after(60, s)) < 1e-9);
  assert.equal(after(60, 2), 1);
});
test('the Test room can hold your hand open, closed or repeating, and otherwise the evening decides', () => {
  assert.equal(YOU.holdsApple('', 'apple', 0), true); assert.equal(YOU.holdsApple(undefined, null, 0), false);
  assert.equal(YOU.holdsApple('open', 'apple', 0), false); assert.equal(YOU.holdsApple('hold', null, 0), true);
  assert.deepEqual([0, 2, 3, 4.5].map(t => YOU.holdsApple('repeat', null, t)), [true, true, false, true]);
});
