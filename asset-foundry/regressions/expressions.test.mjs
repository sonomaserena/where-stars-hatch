import test from 'node:test';
import assert from 'node:assert/strict';
import { expressions,targetPose } from '../runtime/expressions.mjs';
test('each canonical state releases completely and has finite independent channels', () => {
  assert.equal(Object.keys(expressions.people).length,12);
  assert.equal(Object.keys(expressions.companion).length,14);
  for(const [group,states] of Object.entries(expressions)) for(const state of Object.keys(states)){
    assert.deepEqual(targetPose(group,state,0),targetPose(group,'neutral'));
    assert.ok(Object.values(targetPose(group,state)).every(Number.isFinite));
    assert.deepEqual(targetPose(group,state,2),targetPose(group,state));
  }
  assert.throws(()=>targetPose('companion','missing'));
});
