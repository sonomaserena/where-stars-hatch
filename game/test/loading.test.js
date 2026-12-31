import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { gzipSync } from 'node:zlib';
import { loadingLog, ordinaryWaits } from '../src/core/loading.js';
import { launchLine } from '../src/core/speed.js';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const loader = html.slice(html.indexOf('  const manifestEl'), html.indexOf('  const fail = text'));
const url = 'https://example.invalid/private?token=secret';
const id = 'hatchling-secret';
const entry = { initiatorType: 'fetch', startTime: 11, responseEnd: 30, encodedBodySize: 4096, transferSize: 0 };

function fixture(entries, fail = false) {
  const requests = [], window = {};
  let t = 0;
  const clock = { now: () => t += 10, getEntriesByName: entries };
  const manifest = { assets: { [id]: { url, shuffled: 1 } } };
  runInNewContext(loader, { window, Response, Blob, DecompressionStream,
    document: { getElementById: () => ({ textContent: JSON.stringify(manifest) }) },
    fetch: async name => {
      requests.push(name);
      if (fail && requests.length === 1) return { ok: false, status: 503 };
      const packed = gzipSync(Uint8Array.of(1,5,2,6,3,7,4,8));
      return { ok: true, body: null, arrayBuffer: () => packed };
    } });
  const log = loadingLog(clock, 'https://example.invalid/');
  window.__asset.trace = log.trace;
  return { read: window.__asset, requests, log };
}

test('real loader shares a promise, unshuffles intact, forgets and refetches', async () => {
  const { read, requests, log } = fixture(() => [entry]);
  const promise = read(id);
  assert.equal(read(id), promise);
  assert.deepEqual([...(await promise).bytes], [1,2,3,4,5,6,7,8]);
  assert.equal(read(id), promise);
  assert.deepEqual(requests, [url]);
  assert.match(log.report()[2], /^hatchling done 10 30 30 hit 40 10 50 60 70$/);
  assert.match(log.report()[3], /reuse 20$/);
  read.forget();
  await read(id);
  assert.deepEqual(requests, [url, url]);
  assert.match(log.report().at(-1), /unknown/); // stale timing
  assert.doesNotMatch(log.report().join(' '), /secret|private|https/);
});

test('failed request evicted, fresh network attempt matched by interval', async () => {
  const { read, requests, log } = fixture(() => [entry, { ...entry, startTime: 41, responseEnd: 55, transferSize: 4396 }], true);
  await assert.rejects(read(id), /503/);
  await read(id);
  assert.deepEqual(requests, [url,url]);
  assert.match(log.report()[2], /failed 10 20 \? unknown/);
  assert.match(log.report()[3], /done 40 50 55 network 60 5/);
});

test('absent, restricted, duplicate and ambiguous evidence remains unknown', async () => {
  for (const get of [undefined, () => { throw Error('private'); }, () => [], () => [entry, entry],
    () => [{ ...entry, encodedBodySize: 0 }], () => [{ ...entry, transferSize: 300 }],
    () => [{ ...entry, responseEnd: 95 }], () => [{ ...entry, workerStart: 10 }]]) {
    const { read, log } = fixture(get);
    await read(id);
    assert.match(log.report()[2], /unknown/);
  }
});

test('bounded report, named launch milestones and benchmark separation', () => {
  const log = loadingLog();
  for (let i = 0; i < 200; i++) log.trace(url, true);
  assert.equal(log.report().length, 163);
  assert.match(log.report().at(-1), /omitted/);
  assert.doesNotMatch(log.report().join(' '), /secret/);
  const marks = { benchmarkPlanetStart: 100, birth: 11, shaderReady: 50, shaderStart: 20, creaturePrepared: 80 };
  assert.equal(launchLine(marks), 'Milliseconds from reload: shaderStart 20, shaderReady 50, creaturePrepared 80');
  assert.match(launchLine(marks, 200), /benchmarkPlanetStart 100, walk 200$/);
});

test('movement needs real displacement, doors separate approach, rooms and control', () => {
  let t = 0;
  const w = ordinaryWaits({ now: () => ++t });
  w.steer(0, 0.1);
  assert.equal(w.watching(), false);
  w.steer(0, 1);
  w.step([0], { speed: 1, w: { n: [0] } });
  w.step([0], { speed: 1, auto: {}, w: { n: [1] } });
  assert.equal(w.watching(), true);
  w.step([0], { speed: 1, w: { n: [1] } });
  assert.equal(w.watching(), false);
  w.tap();
  assert.match(w.report()[1], /without entry 3/);
  w.enter(); w.furnished(); w.control(true); w.leave(); w.outside();
  w.enter(); w.control(false); w.enter();
  assert.equal(w.report().length, 4);
  assert.match(w.report()[0], /steering 1 .*moved frame 2/);
  assert.match(w.report()[2], /tap 3 .*entry 4 .*furnished 5 .*control 6 .*exit 7 .*outside 8 .*tap to control 3 ms/);
  assert.match(w.report()[3], /control \? .*failed 10/);
});
