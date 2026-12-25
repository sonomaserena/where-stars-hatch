import test from 'node:test';
import assert from 'node:assert/strict';
import { buildDecor,buildPlanet,COTTAGE_FRAME,OBSTACLES,TREES } from '../src/core/world.js';
import { FLOOR } from '../src/core/cottageLot.js';
import { modelFor,creaturePose } from '../src/core/creatures.js';
import { SEASONS } from '../src/core/seasons.mjs';
import { expressions } from '../src/core/expressions.mjs';
import { v } from '../src/core/math.js';
import { encode,decode,newGarden } from '../src/core/save.js';

test('four seasons preserve terrain topology, required routes and finite decoration batches', () => {
  const baseline=buildPlanet('summer');
  let layout;
  for(const season of Object.keys(SEASONS)) {
    const terrain=buildPlanet(season), kit=buildDecor({season});
    assert.deepEqual(terrain.positions,baseline.positions);
    assert.deepEqual(terrain.indices,baseline.indices);
    const positions=JSON.stringify({obstacles:OBSTACLES,trees:TREES});
    if(layout) assert.equal(positions,layout); else layout=positions;
    for(const mesh of [kit.cozy,kit.festive,kit.motes]) {
      assert.ok(mesh.positions.every(Number.isFinite));
      assert.ok(mesh.indices.length>0 && mesh.indices.every(i => i<mesh.positions.length/3));
    }
    // The approach between the step edges is clear up to a 1.7 m player's head.
    // The wreath is on the door plane, behind the approach.
    const f=COTTAGE_FRAME;
    for(const mesh of [kit.cozy,kit.festive]) for(let i=0;i<mesh.positions.length;i+=3){
      const p=v.sub(mesh.positions.subarray(i,i+3),f.o);
      assert.ok(Math.abs(v.dot(p,f.r))>0.70 || v.dot(p,f.f)<3.95 || v.dot(p,f.u)>FLOOR+1.7);
    }
  }
});
test('legacy saves gain switchable decor without changing other settings',()=>{
  const g=newGarden();delete g.settings.cozyDecor;delete g.settings.festiveDecor;
  g.settings.music=false;
  const a=decode(encode(g)).data;
  assert.equal(a.settings.cozyDecor,true);assert.equal(a.settings.festiveDecor,true);
  a.settings.festiveDecor=false;
  const b=decode(encode(a)).data;
  assert.equal(b.settings.festiveDecor,false);assert.equal(b.settings.music,false);
});
test('every available dedicated rig has finite rest-relative expression targets',()=>{
  for(const [family,stage] of [['bear','hatchling'],['fox','hatchling'],['axolotl','hatchling'],['bunny','hatchling'],['fox','budling'],['bunny','budling']]){
    const {spec}=modelFor(family,stage);
    const s={t:0.2,eyes:1,reduced:true,ears:[0,0]};
    const rest=creaturePose(spec.bones,s);
    for(const expression of Object.keys(expressions.companion)){
      const pose=creaturePose(spec.bones,{...s,expression});
      assert.ok(Object.values(pose.turns).flat().every(Number.isFinite));
      assert.deepEqual(creaturePose(spec.bones,{...s,expression,intensity:0}),rest);
    }
  }
});
