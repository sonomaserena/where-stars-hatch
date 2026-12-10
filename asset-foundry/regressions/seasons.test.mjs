import test from 'node:test';
import assert from 'node:assert/strict';
import { SEASONS, gardenLayers } from '../runtime/seasons.mjs';
test('every season remains distinct with independently switchable decorations', () => {
  assert.equal(new Set(Object.values(SEASONS).map(s => s.ground.join())).size,4);
  for (const season of Object.keys(SEASONS)) for (const cozyDecor of [true,false]) for (const festiveDecor of [true,false]) {
    const s = gardenLayers(season, {cozyDecor,festiveDecor},12);
    assert.equal(s.core, SEASONS[season]); assert.equal(s.cozy,cozyDecor); assert.equal(s.festive,festiveDecor);
  }
  assert.equal(gardenLayers('winter',{},1).festive,false);
  assert.equal(gardenLayers('summer',{},12).festive,true);
  assert.throws(() => gardenLayers('constructor'));
});
