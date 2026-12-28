import test from 'node:test';
import assert from 'node:assert/strict';
import { readScenery, restoreScenery, storeScenery } from '../src/platform/landscape-cache.js';
import { buildDecor, buildPlanet, TREES, BUSHES, OBSTACLES, WAYMARKS, ORCHARD, DECOR_COUNTS } from '../src/core/world.js';
import { SEAT_FRONT } from '../src/core/birdsong.js';
import { plantMeadow } from '../src/core/meadow.js';
import { SEASONS } from '../src/core/seasons.mjs';

test('hosted scenery survives a structured clone with all four seasonal layouts and their shared points', () => {
  const terrain = buildPlanet();
  for (const season of Object.keys(SEASONS)) {
    const decor = buildDecor({ season, seatFront: SEAT_FRONT });
    const meadow = plantMeadow();
    const saved = structuredClone({ terrain, meadow, decor, trees: TREES, bushes: BUSHES,
      obstacles: OBSTACLES, signs: WAYMARKS, orchard: ORCHARD.treeInfo, counts: DECOR_COUNTS });
    const first = TREES[0];
    for (const broken of [
      { terrain: {} }, { meadow: meadow.slice(1) }, { decor: { ...decor, lit: null } },
      { orchard: structuredClone(saved.orchard) }, { signs: [] }, { obstacles: [] }
    ]) {
      assert.equal(restoreScenery({ ...saved, ...broken }), null);
      assert.equal(TREES[0], first);
    }
    for (const list of [TREES, BUSHES, OBSTACLES, WAYMARKS]) list.length = 0;
    ORCHARD.treeInfo = [];
    DECOR_COUNTS.trees = 0;
    const result = restoreScenery(saved);
    assert.deepEqual(result, { decor, terrain, meadow });
    assert.deepEqual(TREES, saved.trees);
    assert.deepEqual(BUSHES, saved.bushes);
    assert.deepEqual(OBSTACLES, saved.obstacles);
    assert.deepEqual(WAYMARKS, saved.signs);
    assert.deepEqual(DECOR_COUNTS, saved.counts);
    assert.ok(ORCHARD.treeInfo.every(t => TREES.includes(t) && OBSTACLES.some(o => o[0] === t.n)));
    assert.ok(WAYMARKS.every(s => OBSTACLES.some(o => o[0] === s.n)));
  }
});

test('denied storage does not prevent play or a later attempt', async t => {
  const old = Object.getOwnPropertyDescriptor(globalThis, 'indexedDB');
  t.after(() => {
    if (old) Object.defineProperty(globalThis, 'indexedDB', old);
    else delete globalThis.indexedDB;
    delete globalThis.document;
  });
  globalThis.document = { hidden: false };
  Object.defineProperty(globalThis, 'indexedDB', { configurable: true, get() { throw Error('disabled'); } });
  assert.equal(await readScenery(['a','winter',SEAT_FRONT]), null);
  assert.equal(await storeScenery(['a','winter',SEAT_FRONT]), false);
});
