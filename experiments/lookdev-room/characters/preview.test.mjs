import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import worker, { GUEST_ROUND } from '../worker.js';

const root = new URL('../dist/characters/', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
const catalog = JSON.parse(readFileSync(new URL('catalog.json', import.meta.url)));
test('the index loads no assets and studios use separate bundles', () => {
  const index = read('index.html');
  assert.doesNotMatch(index, /<script|<img|<link|url\(/i);
  for (const {id} of catalog) {
    assert.ok(index.includes('href="' + id + '/"'));
    const page = read(id + '/index.html');
    assert.deepEqual([...page.matchAll(/src="([^"]+)"/g)].map(m => m[1]), ['studio.js']);
    for (const control of ['moods','charts','front','blink','wear']) assert.ok(page.includes('id="'+control+'"'));
    assert.doesNotMatch(read(id + '/studio.js'), /\/pbr\/|doll\.glb|grove-.*?\.bin/);
  }
});
test('every published studio file requires the owner cookie', async () => {
  const key = 'synthetic-preview-test-key-only';
  const hash = s => createHash('sha256').update(s).digest('hex');
  const guest = '/g/' + hash('wsh-lookdev-guest-' + GUEST_ROUND + ':' + key) + '/';
  const env = { GATE_KEY:key, ASSETS:{fetch:async () => new Response('ok')} };
  for (const file of readdirSync(root, {recursive:true, withFileTypes:true})) {
    if (!file.isFile()) continue;
    const path = file.parentPath.split('/dist/').pop().replace(/\/$/, '') + '/' + file.name;
    const ask = (prefix, cookie='') => worker.fetch(new Request('https://room.test'+prefix+path, {headers:{cookie}}), env);
    assert.equal((await ask('/')).status,404,path);
    assert.equal((await ask(guest)).status,404,path);
    assert.equal((await ask('/', 'room='+hash('wsh-lookdev:'+key))).status,200,path);
  }
});
