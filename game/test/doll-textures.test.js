import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dollColours, dollImages, mipChain } from '../src/render/doll-textures.js';

test('each r04 ASTC chain covers 2048 through 1 with a full block at the smallest levels', () => {
  for (const name of dollColours) {
    const bytes = readFileSync(new URL('../../assets/doll/' + name + '.astc4', import.meta.url));
    const levels = mipChain(bytes);
    assert.deepEqual(levels.map(l => l.length), [4194304,1048576,262144,65536,16384,4096,1024,256,64,16,16,16]);
    assert.ok(levels.every(l => l.buffer === bytes.buffer));
    assert.throws(() => mipChain(bytes.subarray(1)), /Incomplete/);
  }
});

test('GLB loader keeps small maps and falls back when a chain is unavailable', async () => {
  const requests = [];
  const { image } = dollImages(async key => { requests.push(key); throw Error('offline'); }, assert.fail);
  for (const name of ['rolled-collar-colour', 'turn-ups-colour', 'Deep']) {
    const result = await new Promise((resolve, reject) => image.processAsync({ name }, (err, asset) => err ? reject(err) : resolve(asset)));
    assert.equal(result, null);
  }
  assert.deepEqual(requests, ['doll-Deep']);
});
