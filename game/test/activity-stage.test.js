import test from 'node:test';
import assert from 'node:assert/strict';
import {tryoutGarden,cleanChoices,walkingPairs} from '../src/core/tryout.js';
import {createGame} from '../src/core/game.js';
import {buildDecor} from '../src/core/world.js';
import {measurePebble} from '../src/app/pebble-measure.js';
buildDecor();
function ready(g) {
  assert.ok(g.tryGame('stone'));
  for(let i=0;i<480&&!g.pebble.offer();i++) g.update(.05,{x:0,y:0});
  assert.ok(g.pebble.offer());
  return g.pebble.offer();
}
for(const pair of walkingPairs) for(const reducedMotion of [false,true]) test('Pebble '+pair.family+' '+pair.age+' reduced '+reducedMotion,()=>{
  const make=()=>createGame({...tryoutGarden(cleanChoices({...pair,evening:'pause'})),reducedMotion});
  const g=make(),outside=make(), p=g.pebble;
  const old=ready(g), first=p.claim(old);
  assert.ok(first);assert.ok(!p.claim(old));
  first.sample(300); first.finish();
  assert.equal(p.offer(),old);
  const leave=p.claim(old);leave.finish(true);leave.finish();
  assert.equal(p.phase,'shy');assert.ok(!leave.send());
  const current=ready(g);ready(outside);
  assert.ok(!p.claim(old));
  const s=p.claim(current), before=JSON.stringify([g.player.w,g.debug.hatch.w,g.garden]);
  assert.ok(s.send());assert.ok(!s.send());outside.act('play:roll');
  for(let i=0;i<50;i++){
    const a=s.sample(.05);outside.update(.05,{x:0,y:0});
    assert.equal(a.face,outside.frame.hatchling.feeling);
    assert.equal(a.spin,outside.frame.stone.spin);
  }
  assert.equal(JSON.stringify([g.player.w,g.debug.hatch.w,g.garden]),before);
  assert.ok(s.sample(.2).done);s.finish();s.finish();
  assert.equal(g.debug.hatch.mode,'follow');assert.equal(p.phase,'');
  const interrupted=p.claim(ready(g));interrupted.send();interrupted.finish();
  assert.equal(p.phase,'');assert.ok(!interrupted.valid());
  const stale=p.claim(ready(g));g.stopGame();assert.ok(!stale.send());
});
test('measurement cancellation is idempotent',()=>{
  let cancelled=0,result;
  const run=measurePebble({settings:()=>({}),sample:()=>({}),cancel:()=>cancelled++},()=>{},r=>result=r);
  run.stop('Cancelled');run.stop('Again');
  assert.equal(result.reason,'Cancelled');assert.equal(cancelled,1);
});

test('one measurement runs ten warm pairs plus first and interrupted samples',t=>{
  globalThis.document={hidden:false};
  t.after(()=>delete globalThis.document);
  let time=0,phase='',report,starts=0;
  t.mock.method(performance,'now',()=>time);
  const run=measurePebble({
    settings:()=>({}),sample:()=>({drawCalls:9,pictures:1048576,shapes:0,worldTicks:1,dollSteps:0,submissions:1,unrelated:0}),
    start:()=>{phase='roll';return ++starts;},join:()=>phase='ready',
    send:()=>phase=phase==='ready'?'replying':'return',cancel:()=>phase=''
  },()=>{},r=>report=r);
  let count=0;
  for(let i=0;i<3000&&!report;i++){
    time+=100;
    if (['replying','return'].includes(phase)) {if (++count>26) phase='';} else count=0;
    run.tick({phase,offer:phase==='roll'},.1);
  }
  assert.equal(report.reason,'Complete');assert.equal(starts,23);
  for(const route of ['garden','close']){
    const warm=report.cycles.filter(c=>c.route===route&&Number.isInteger(c.run));
    assert.equal(warm.length,10);
    assert.ok(warm.every(c=>c.reply.frames===26 && c.ready.peakMiB[0]===1 && c.settled));
  }
});

import {activityStage} from '../src/app/activity-stage.js';
test('stage unwinds exactly once including failed mounts and lifecycle edges',t=>{
  class Element extends EventTarget {
    children=[]; attrs=new Map();classList={add(){}};
    getAttribute(k){return this.attrs.get(k);}
    setAttribute(k,v){this.attrs.set(k,v);}
    removeAttribute(k){this.attrs.delete(k);}
    append(...ns){this.children.push(...ns);}
    remove(){}
    focus(){document.activeElement=this;}
    querySelector(){return exit;}
  }
  const exit=new Element(),stage=new Element(),box=new Element();
  stage.setAttribute('role','img');
  globalThis.window=new EventTarget();
  globalThis.document=Object.assign(new Element(),{
    head:new Element(),body:new Element(),createElement:()=>new Element(),
    getElementById:id=>id==='spot-stage'?stage:id==='spotlight'?box:new Element()
  });
  t.after(()=>{delete globalThis.window;delete globalThis.document;});
  for(const event of ['pagehide','visibilitychange','webglcontextlost','error','failure']) for(const sent of [false,true]){
    let released=0,restored=0,errors=0,done=0,throws=false;
    document.hidden=false;
    let present;
    const host=activityStage({still:true,session:{
      valid:()=>true,finish:()=>done++,sample:()=>({}),send:()=>true
    },play:{draw(){if(throws)throw Error('late');return 'Ready';}},
    renderer:{afterPicture(fn){present=fn;return ()=>{};},stage:{borrow(_,defer){defer(()=>released++);}}},
    backdrop(){if(event==='failure'&&!sent)throw Error('early');},
    restore:committed=>{assert.equal(committed,sent);restored++;},failed:()=>errors++});
    if(sent){present();host.send();}
    if(event==='failure'){throws=true;if(sent)host.tick(.1);}
    else if(event==='visibilitychange'){document.hidden=true;document.dispatchEvent(new Event(event));}
    else window.dispatchEvent(new Event(event));
    host.close();present?.();host.send();assert.equal(host.phase,"idle");
    assert.deepEqual([done,released,restored,errors],[1,1,1,Number(event==='failure')]);
    assert.equal(stage.getAttribute('role'),'img');
  }
});
