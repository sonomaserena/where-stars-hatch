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
import {v,rotate} from '../src/core/math.js';
for(const family of families) for (const kind of ['stone','copy']) test(kind+' with '+family,()=>{
  const g=make(family), h=g.debug.hatch, faces=new Set(), turns=[];
  assert.ok(g.tryGame(kind));
  let far=0, near=5, back=false;
  for(let i=0;i<300 && h.mode==='play';i++){
    const {hatchling:H,stone,action}=tick(g);
    faces.add(H.feeling);
    if (stone) {
      const m=dist(stone.n,g.player.w.n);
      far=Math.max(far,m);near=Math.min(near,m);
      if (faces.has('delighted') && m>1) back=true;
    }
    if (action?.id==='play:roll' && family!=='bear') g.act(action.id);
    if (action?.id==='play:watch' || action?.id==='play:check') {
      const f=g.player.w.f;
      g.camera.heading=rotate(g.camera.heading,g.player.w.n,0.5);
      assert.equal(tick(g).action.id,action.id);
      assert.ok(v.dot(f,g.player.w.f)>0.999);
      turns.push(f); g.act(action.id);
    }
  }
  if(kind==='copy') {
    assert.equal(turns.length,2);
    assert.ok(v.dot(...turns)<-0.99 && v.dot(turns[0],g.player.w.f)>0.99);
    assert.ok(faces.has('confused') && faces.has('delighted'));
  } else assert.ok(far>1 && near<0.35 && (family==='bear'?faces.has('bashful'):back),[far,near,...faces].join());
  assert.equal(h.mode,'follow'); assert.ok(!g.frame.stone);
});
