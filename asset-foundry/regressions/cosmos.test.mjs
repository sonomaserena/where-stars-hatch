import test from 'node:test';
import assert from 'node:assert/strict';
import { cosmosV1,skyEvent } from '../runtime/cosmos.mjs';
test('cosmetic identity uses only recognized derived traits and round-trips across devices', () => {
  const p={coat:['#98cc86','#ad94ea'],motif:{aspect:'trine'}};
  const a=cosmosV1(p);
  assert.deepEqual(a,cosmosV1({...JSON.parse(JSON.stringify(p)),privateExample:'ignored'}));
  assert.notDeepEqual(a.stars,cosmosV1({...p,motif:{aspect:'square'}}).stars);
  assert.deepEqual(cosmosV1(),cosmosV1({coat:['unknown'],motif:{aspect:'unknown'}}));
  assert.equal(a.stars.length,48);
});
test('events recur without requiring visits or changing astronomical data', () => {
  for(const seed of [0,42,0xffffffff]){
    const period=Array.from({length:18},(_,d)=>skyEvent(seed,d*86400000));
    assert.deepEqual(period.filter(Boolean).sort(),['aurora','comet','shooting star']);
    for(let day=0;day<18;day++) assert.equal(period[day],skyEvent(seed,(day+19)*86400000-1));
  }
});
