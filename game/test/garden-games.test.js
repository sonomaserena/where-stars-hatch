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
for (const family of families) test('pond with '+family,()=>{
  const g=make(family,family==='fox'), h=g.debug.hatch, faces=new Set();
  assert.ok(g.tryGame('pond'));
  let tilt=0, leap=0;
  for(let i=0;i<240 && h.mode==='play';i++){
    const f=tick(g);
    assert.ok(onWalkway(h.w.n));
    if(f.reflection!=null) {
      faces.add(f.hatchling.feeling);
      tilt=Math.max(tilt,Math.abs(h.pose.roll));
      leap=Math.max(leap,h.lift-0.19);
      if (family==='fox') assert.equal(f.reflection,0);
    }
  }
  assert.deepEqual([...faces],['curious','surprised','happy']);
  assert.ok(tilt>0.05 && (family==='fox'?leap===0:leap>0.1));
  assert.equal(h.mode,'follow'); assert.equal(g.frame.reflection,undefined);
});
test('a single quiet interval, then play only while free',()=>{
  const g=make(); g.jump('dock');
  const h=g.debug.hatch;
  g.visit.time=30;
  for(let i=0;i<80;i++) assert.notEqual(tick(g).hatchling.mode,'play');
  for(let i=0;i<30;i++) tick(g);
  assert.equal(h.mode,'play');
  g.update(0.1,{x:1,y:0});
  assert.equal(h.mode,'follow');
  for(let i=0;i<300;i++) assert.notEqual(tick(g).hatchling.mode,'play');
});
test('swaps, tripod, sleep, actions and walking away release play',()=>{
  for (const [kind,cancel] of [
    ['stone',g=>g.rehearse({},[])],['pond',g=>g.tripod=true],
    ['copy',g=>g.visit.sleepyAt=g.visit.time],['hide',g=>g.act('home')],
    ['step',g=>g.update(.1,{x:1,y:0})],['stone',g=>g.comeOut(true)]
  ]) {
    const g=make(); assert.ok(g.tryGame(kind));
    for(let i=0;i<60;i++) tick(g);
    assert.equal(g.debug.hatch.mode,'play');
    cancel(g);
    const f=tick(g);
    assert.notEqual(f.hatchling.mode,'play');
    assert.ok(!f.action?.id.startsWith('play:') && !f.stone && f.reflection==null);
  }
});
test('pond comparison looks over water until the player takes the camera',()=>{
  const g=make();
  assert.ok(g.tryGame('pond'));
  for(let i=0;i<36;i++) tick(g);
  const eye=g.frame.camera.pos;
  assert.ok(dist(v.norm(eye),DOCK.pond.centre)<2.35);
  assert.ok(dist(v.norm(g.frame.camera.target),DOCK.at(.95,-1.62))<.01);
  g.turnCamera(.1,0);
  tick(g);
  assert.ok(v.len(v.sub(eye,g.frame.camera.pos))>1);
});
