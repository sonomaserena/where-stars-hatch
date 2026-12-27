import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { animals, residents, contours, stages, rates, feeling } from '../src/core/hearthspeech.js';

test('each speaker has a distinct clip and every contour changes the reading', () => {
  const files = new URL('../../assets/hearthspeech/', import.meta.url);
  const manifest = JSON.parse(readFileSync(new URL('manifest.json', files)));
  assert.deepEqual(manifest.map(x => x.key), [...residents, ...animals]);
  const sources = JSON.parse(readFileSync(new URL('bases/sources.json', files)));
  const groups = {
    feminine: ['birdsong', 'gardener', 'juniper', 'clover', 'mothkeeper', 'mallow'],
    'soft-tenor': ['angler', 'bramble', 'peregrine', 'fern', 'nettle'],
    neutral: ['cartographer'],
  };
  const clips = new Set();
  for (const { key, base, selected, takes, gain } of manifest) {
    const expected = Object.keys(groups).find(b => groups[b].includes(key));
    assert.equal(base, expected);
    if (base) assert.ok(sources[base].takes.includes(sources[base].selected));
    else assert.ok(takes.includes(selected));
    assert.ok(gain > 0 && gain < 0.4);
    const clip = readFileSync(new URL(key + '.mp3', files));
    assert.ok(clip.length > 1000);
    clips.add(clip.toString('base64'));
  }
  assert.equal(clips.size, 18);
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
