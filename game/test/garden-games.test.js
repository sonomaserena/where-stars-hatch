import test from 'node:test';
import assert from 'node:assert/strict';
import {tryoutGarden,cleanChoices} from '../src/core/tryout.js';
import {createGame} from '../src/core/game.js';
import {buildDecor,dist,DOCK,onWalkway} from '../src/core/world.js';
buildDecor();
const families=['bear','bunny','fox','axolotl'];
function make(family='bear',reducedMotion=false){
  return createGame({...tryoutGarden(cleanChoices({family,age:'hatchling',evening:'pause'})),reducedMotion});
}
function tick(g) { g.update(0.05,{x:0,y:0}); return g.frame; }
for(const family of families) for(const kind of ['hide','step']) test(kind+' with '+family,()=>{
  const g=make(family,family==='fox'), h=g.debug.hatch, faces=new Set(), pages=JSON.stringify(g.garden.bond.pages);
  assert.ok(g.tryGame(kind));
  let helped=false,landed=false,found=false;
  for(let i=0;i<310 && h.mode==='play';i++){
    const {hatchling:H,action,player}=tick(g);
    faces.add(H.feeling);
    assert.ok(Number.isFinite(h.lift));
    assert.ok(onWalkway(h.w.n)||dist(h.w.n,DOCK.pond.centre)>=2.55);
    if(action?.id==='play:feet' || action?.id==='play:peek') g.act(action.id);
    if(player.clip==='KneelDown' && player.phase>0.95) helped=true;
    if(H.feeling==='proud') {assert.equal(h.lift,0.19);assert.ok(onWalkway(h.w.n));landed=true;}
    if(H.feeling==='delighted') found=true;
  }
  assert.equal(h.mode,'follow');
  assert.ok(kind==='step'?helped && landed && faces.has('upset'):found && faces.has('mischievous'),[...faces].join());
  assert.equal(JSON.stringify(g.garden.bond.pages),pages);
  assert.equal(g.visit.pagesFound,0);
  assert.equal(g.garden.hatched.growth,undefined);
});
