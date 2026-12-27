// The player's new body (D-148): the game's copy of its colours, and who gets to see it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as YOU from '../src/core/you.js';

test('the game wears the same skin and wool as the character file', () => {
  const c = JSON.parse(readFileSync(new URL('../../experiments/felt-player/player.json', import.meta.url)));
  assert.deepEqual(YOU.TONE, c.skin.tone);
  assert.deepEqual(YOU.LOOKS, c.looks);
});

test('the hosted garden and its Test room use the new player', () => {
  assert.equal(YOU.useNewBody('web'), true);
  assert.equal(YOU.useNewBody('offline'), false);
});
