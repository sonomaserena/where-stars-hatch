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
