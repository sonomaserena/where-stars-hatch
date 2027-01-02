import test from 'node:test';
import assert from 'node:assert/strict';
import {tryoutGarden,cleanChoices,walkingPairs} from '../src/core/tryout.js';
import {createGame} from '../src/core/game.js';
import {buildDecor} from '../src/core/world.js';
import {measurePlay} from '../src/app/play-measure.js';
buildDecor();
function ready(g) {
  assert.ok(g.tryGame('stone'));
  for(let i=0;i<480&&!g.invite.offer();i++) g.update(.05,{x:0,y:0});
  assert.ok(g.invite.offer());
  return g.invite.offer();
}
for(const pair of walkingPairs) for(const reducedMotion of [false,true]) test('Pebble '+pair.family+' '+pair.age+' reduced '+reducedMotion,()=>{
  const make=()=>createGame({...tryoutGarden(cleanChoices({...pair,evening:'pause'})),reducedMotion});
  const g=make(),outside=make(), p=g.invite;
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
  const run=measurePlay({settings:()=>({}),sample:()=>({}),cancel:()=>cancelled++},()=>{},r=>result=r);
  run.stop('Cancelled');run.stop('Again');
  assert.equal(result.reason,'Cancelled');assert.equal(cancelled,1);
});

test('one measurement runs ten warm pairs plus first and interrupted samples',t=>{
  globalThis.document={hidden:false};
  t.after(()=>delete globalThis.document);
  let time=0,phase='',report,starts=0;
  t.mock.method(performance,'now',()=>time);
  const run=measurePlay({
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

import {signedAngle} from '../src/core/math.js';
import {copycatShot} from '../src/app/copycat-play.js';
import {FEATURES} from '../src/core/live-tests.js';
import {STAGE_SCALE} from '../src/core/growth.js';
function asked(g) {
  assert.ok(g.tryGame('copy'));
  for(let i=0;i<480&&!g.invite.offer();i++) g.update(.05,{x:0,y:0});
  assert.equal(g.invite.kind,'copy');
  return g.invite.offer();
}
const near=(a,b)=>assert.ok(Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)))<.02,[a,b].join());
for(const pair of walkingPairs) for(const reducedMotion of [false,true]) test('Copycat '+pair.family+' '+pair.age+' reduced '+reducedMotion,()=>{
  const make=()=>createGame({...tryoutGarden(cleanChoices({...pair,evening:'pause'})),reducedMotion});
  const g=make(), outside=make(), still={x:0,y:0};
  const token=asked(g); asked(outside);
  // interrupted before you've turned, the invitation is still there; turned down, it's over as it is outdoors
  const early=g.invite.claim(token); early.sample(300); early.finish();
  assert.equal(g.invite.offer(),token);
  const before=JSON.stringify([g.player.w,g.debug.hatch.w,g.garden]), s=g.invite.claim(token);
  assert.ok(!g.invite.claim(token));
  const w=outside.player.w, h=outside.debug.hatch.w;
  for(const phase of ['watch','check']) {
    for(let i=0;i<200;i++) { const a=s.sample(.05); assert.ok(a.ready&&!a.done); assert.equal(a.phase,phase); }      // no hurry
    near(s.sample(0).me,0);
    while(outside.invite.phase!==phase) outside.update(.05,still);
    for(let i=0;i<12;i++) outside.update(.05,still);      // it has turned to look at you
    const you=w.f.slice(), it=h.f.slice(), from=s.sample(0).you, way=reducedMotion&&phase==='check'?-1:1;
    assert.ok(s.send()); assert.ok(!s.send()); outside.act('play:'+phase);
    for(let i=0;i<(pair.age==='budling'?34:26);i++) {
      const a=s.sample(.05); outside.update(.05,still);
      assert.ok(!a.ready); assert.equal(a.face,outside.frame.hatchling.feeling);
      near(a.you-from,way*signedAngle(you,w.f,w.n)); near(a.me,way*signedAngle(it,h.f,h.n));
    }
    if(phase==='watch') while(!s.sample(.05).ready);
  }
  let a, pleased=0;
  for(let i=0;i<80&&!(a=s.sample(.05)).done;i++) if(a.said&&a.face==='delighted'&&Math.abs(a.me)<.05) pleased+=.05;
  assert.ok(a.done); assert.ok(pleased>.7,'its pleased face is turned to you for '+pleased); near(a.you,0);
  assert.equal(JSON.stringify([g.player.w,g.debug.hatch.w,g.garden]),before);
  s.finish(); s.finish();
  assert.equal(g.debug.hatch.mode,'follow'); assert.equal(g.invite.phase,'');
  const left=g.invite.claim(asked(g)); left.finish(true);
  assert.equal(g.invite.phase,''); assert.ok(!left.send());
  const cut=g.invite.claim(asked(g)); cut.send(-1,-.3); assert.ok(cut.sample(.1).you<0); cut.finish();
  assert.equal(g.invite.phase,''); assert.ok(!cut.valid());
});
test('a slide carries straight on from where your finger left it',()=>{
  for(const way of [1,-1]) {
    const g=createGame(tryoutGarden(cleanChoices({...walkingPairs[0],evening:'pause'}))), s=g.invite.claim(asked(g));
    s.send(way,way*.5); let last=way*.5;
    for(let i=0;i<20;i++) { const {you}=s.sample(.05); assert.ok(way*(you-last)>=-1e-9); last=you; }
    near(last,way*Math.PI);
  }
});
test('both of you fit on any phone, and you’re big enough to touch',()=>{
  for(const [w,h] of [[320,568],[375,547],[390,664],[430,932],[664,390],[844,390],[1024,768]]) for(const size of [STAGE_SCALE.hatchling,STAGE_SCALE.budling]) {
    const {see,spot}=copycatShot([0,40,0],size,w/h);
    for(const x of [-.56,.56]) for(const y of [0,.82]) {
      const [a,b]=see(x,y); assert.ok(a>.01&&a<.99&&b>.1&&b<.9,[w,h,size,x,y,a,b].join());
    }
    assert.ok(spot.w*w>48&&spot.h*h>48,[w,h,spot.w*w].join());
    assert.ok(spot.x+spot.w/2<.5);      // and your side is only you
  }
});

test('one measurement plays Copycat through both ways, two turns each time, in the time it says',t=>{
  globalThis.document={hidden:false};
  t.after(()=>delete globalThis.document);
  let time=0,report,s,ready=false,turns=0;
  t.mock.method(performance,'now',()=>time);
  const g=createGame(tryoutGarden(cleanChoices({...walkingPairs[0],evening:'first'}))), end=()=>{s?.finish();s=null;};
  const run=measurePlay({
    settings:()=>({}),sample:()=>({drawCalls:9,pictures:0,shapes:0,worldTicks:0,dollSteps:0,submissions:0,unrelated:0}),
    start:()=>g.tryGame('copy'),join:()=>{s=g.invite.claim(g.invite.offer());ready=true;},
    send:()=>{turns++;if(s){s.send();ready=false;}else g.act('play:'+g.invite.phase);},cancel:()=>{end();g.stopGame();}
  },()=>{},r=>report=r);
  for(let i=0;i<20000&&!report;i++) {
    time+=50;
    if(s) {const a=s.sample(.05);ready=!!a.ready;if(a.done)end();} else g.update(.05,{x:0,y:0});
    run.tick({phase:s?ready?'ready':'replying':g.invite.phase,offer:!!g.invite.offer()});
  }
  assert.equal(report.reason,'Complete'); assert.equal(report.cycles.length,23);
  assert.equal(turns,22*2+1);      // the last one's interrupted in its first turn
  const said=FEATURES.find(f=>f.id==='copycat').steps.find(x=>x.measure).title;
  assert.ok(said.includes('about '+['','one','two','three','four','five','six','seven'][Math.round(time/60000)]+' minutes'),time/60000+' minutes: '+said);
});

import {activityStage} from '../src/app/activity-stage.js';
test('the stage asks for a second go, and a slide says which way',t=>{
  const made=[];
  class Element extends EventTarget {
    attrs=new Map();children=[];style={};classList={add(){}};
    getAttribute(k){return this.attrs.get(k);} setAttribute(k,v){this.attrs.set(k,v);} removeAttribute(k){this.attrs.delete(k);}
    append(){} remove(){} focus(){document.activeElement=this;} querySelector(){return exit;} setPointerCapture(){} hasPointerCapture(){return false;}
  }
  const exit=new Element(), nodes={};
  globalThis.window=new EventTarget();
  globalThis.document=Object.assign(new Element(),{head:new Element(),body:new Element(),hidden:false,createElement:()=>{const e=new Element();made.push(e);return e;},getElementById:id=>nodes[id]??=new Element()});
  t.after(()=>{delete globalThis.window;delete globalThis.document;});
  let present, sample={ready:true}; const sent=[];
  const host=activityStage({still:true,session:{valid:()=>true,finish(){},sample:()=>sample,send:(...a)=>sent.push(a)>0},
    play:{draw:()=>'',hint:'',accept:x=>Math.sign(x),lean:()=>.2,drag(){}},renderer:{afterPicture(f){present=f;return ()=>{};},stage:{borrow(){}}},backdrop(){},restore(){},failed(e){throw e;}});
  const button=made[0], slide=x=>{ for(const [type,at] of [['pointerdown',0],['pointerup',x]]) { const e=Object.assign(new Event(type),{pointerId:1,isPrimary:true,button:0,clientX:at,clientY:0});
    if(type==='pointerdown') {Object.defineProperty(e,'target',{value:button});window.dispatchEvent(e);} else button.dispatchEvent(e); } };
  present(); assert.equal(host.phase,'ready'); slide(-60);
  assert.equal(host.phase,'replying'); assert.equal(button.disabled,true); slide(60);      // not your go
  sample={}; host.tick(.1); assert.equal(host.phase,'replying');
  sample={ready:true}; host.tick(.1); assert.equal(host.phase,'ready'); assert.equal(button.disabled,false); assert.equal(document.activeElement,button);
  slide(60); assert.deepEqual(sent,[[-1,.2],[1,.2]]); host.close();
});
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
