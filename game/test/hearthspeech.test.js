import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { animals, residents, contours, stages, rates, feeling } from '../src/core/hearthspeech.js';

test('every speaker has a separate source and every contour changes the reading', () => {
  const files = new URL('../../assets/hearthspeech/', import.meta.url);
  const manifest = JSON.parse(readFileSync(new URL('manifest.json', files)));
  assert.deepEqual(manifest.map(x => x.key), [...residents, ...animals]);
  assert.equal(new Set(manifest.map(x => x.selected)).size, 18);
  for (const { key, selected, takes } of manifest) {
    assert.ok(takes.includes(selected));
    assert.ok(readFileSync(new URL(key + '.mp3', files)).length > 1000);
  }
  for (const key of residents) {
    const paths = Object.keys(contours).map(m => rates(key, m, null, 0).join());
    assert.equal(new Set(paths).size, 6);
  }
  for (const key of animals) {
    const [a,b,c] = Object.keys(stages).map(stage => rates(key, 'talk', stage, 0)[0]);
    assert.ok(a > b && b > c);
    assert.equal(rates(key, 'talk', 'bloom', 0)[0], c);
  }
  assert.equal(feeling('Hello?', 0), 'puzzled');
  assert.equal(feeling('Goodnight.', 2), 'sleepy');
  assert.equal(feeling('Yes!', 1), 'pleased');
  assert.notEqual(feeling('Once', 1), feeling('more', 2));
});
