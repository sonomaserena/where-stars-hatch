import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { build } from 'esbuild';
import { FAMILIES, prepareCreature } from '../src/core/creatures.js';
import { wool, yarn } from '../src/core/felt.js';
import * as bunny from '../src/core/felt-bunny.js';
import * as bear from '../src/core/felt-bear.js';
import * as fox from '../src/core/felt-fox.js';
import { buttonParts, buttonWool, buttonYarn } from '../src/core/felt-button.js';

test('hosted worker returns the original wool and yarn streams without detaching the coat', async () => {
  const code = await build({ entryPoints: [new URL('../src/app/fibres-worker.js', import.meta.url).pathname],
    bundle: true, minify: true, format: 'iife', write: false, target: ['safari16'] });
  let result;
  const worker = { postMessage(value, transfer) { result = structuredClone(value, { transfer }); } };
  new Function('self', code.outputFiles[0].text)(worker);
  const bytes = file => new Uint8Array(readFileSync(new URL('../../assets/' + file, import.meta.url)));
  function compare(parts, loose, sewn) {
    worker.onmessage({ data: structuredClone(parts) });
    assert.ok(parts.coat.pos.byteLength);
    for (const [actual, expected] of [[result.W, loose(parts)], [result.Y, sewn(parts)]]) {
      assert.deepEqual(Object.keys(actual), Object.keys(expected));
      for (const [key, value] of Object.entries(expected)) {
        const got = actual[key];
        if (ArrayBuffer.isView(value)) {
          assert.equal(got.constructor, value.constructor);
          assert.ok(Buffer.from(got.buffer).equals(Buffer.from(value.buffer)), key);
        } else assert.deepEqual(got, value);
      }
    }
  }
  compare(buttonParts(bytes('residents/button.glb')), buttonWool, buttonYarn);
  for (const [family, cloth] of Object.entries({ bunny, bear, fox, axolotl: { curls: wool, stitches: yarn } })) {
    compare(prepareCreature(bytes('hatchlings/' + FAMILIES[family].file), family).felt(), cloth.curls, cloth.stitches);
  }
});
