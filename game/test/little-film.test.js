import test from 'node:test';
import assert from 'node:assert/strict';
import { turn, recorder, filmFile } from '../src/app/little-film.js';
import { v } from '../src/core/math.js';
import { reach } from '../src/core/stage.js';
import { COTTAGE_FRAME as house } from '../src/core/world.js';
import { toWorld } from '../src/core/rooms.js';
import { FEATURES, ACTIVE_FEATURES } from '../src/core/live-tests.js';

test('one eased turn keeps the subject in place in the picture and leaves the camera alone', () => {
  const view = { pos:[0,1,4], target:[0,1,0], up:[0,1,0] }, pivot = [1,1,0];
  const path = turn(view,view,pivot,false,false);
  const angle = ms => {
    const p = path(ms);
    assert.ok(Math.abs(v.len(v.sub(p.pos,pivot))-Math.sqrt(17)) < 1e-8);
    const d = v.sub(p.pos,p.target);
    return Math.atan2(d[0],d[2]);
  };
  assert.deepEqual(path(0),view);
  assert.ok(angle(500) < angle(3000)/6);
  assert.ok(Math.abs(angle(3000)-Math.PI/12)<1e-8);
  assert.ok(Math.abs(angle(6000)-Math.PI/6)<1e-8);
  assert.deepEqual(path(7000),path(6000));
  assert.deepEqual(view.pos,[0,1,4]);
  assert.equal(turn(view,view,pivot,false,true)(6000),view);
});

test('the indoor arc turns inwards from either wall, even with Portrait aimed elsewhere', () => {
  for (const x of [-3,0,3]) {
    const limits = reach(x,-1), target = toWorld(x,1,-1);
    for (const yaw of limits) {
      const pos = toWorld(x+5*Math.sin(yaw),3,-1+5*Math.cos(yaw));
      const base = {pos,target,up:house.u}, view = {...base,target:toWorld(1,1,1)};
      const path = turn(view,base,view.target,true,false);
      for (let ms=0;ms<=6000;ms+=100) {
        const d = v.sub(path(ms).pos,target);
        const a = Math.atan2(v.dot(d,house.r),v.dot(d,house.f));
        assert.ok(a >= limits[0]-1e-8 && a <= limits[1]+1e-8);
      }
      assert.ok(v.len(v.sub(path(6000).pos,pos)) > .1);
      assert.equal(turn(view,base,target,true,true)(3000),view);
    }
  }
});

test('prefer MP4 and retry a rejected native start, including browsers without MIME probes', () => {
  class Native {
    constructor(stream,opts) { this.type = opts?.mimeType; }
    start() { if (this.type?.includes('avc1')) throw Error(); }
  }
  assert.equal(recorder(Native,{},false).type,'video/mp4');
  Native.isTypeSupported = t => t.includes('webm');
  assert.equal(recorder(Native,{},true).type,'video/webm;codecs=vp8,opus');
  assert.throws(()=>recorder(null,{},false));
});

test('saved type and extension follow bytes even if the recorder supplied a misleading label', async () => {
  const mp4 = await filmFile([new Blob(['0000ftypisom'],{type:'video/webm'})]);
  assert.equal(mp4.type,'video/mp4');
  assert.match(mp4.name,/\.mp4$/);
  const webm = await filmFile([new Uint8Array([26,69,223,163])]);
  assert.equal(webm.type,'video/webm');
  assert.match(webm.name,/\.webm$/);
  await assert.rejects(filmFile([]));
  await assert.rejects(filmFile(['unknown']));
});

test('accepted film checklist is retired but its scenario remains', () => {
  const film = FEATURES.find(f => f.id === 'little-films');
  assert.ok(film?.retired);
  assert.ok(film.steps.length > 0);
  assert.ok(!ACTIVE_FEATURES.some(f => f.id === 'little-films'));
});

test('film lifecycle releases the compositor, tracks, mix and preview on success, hide, failure and exit', async t => {
  const { littleFilm } = await import('../src/app/little-film.js');
  t.mock.timers.enable({apis:['setTimeout']});
  const nodes = {}, events = {};
  const get = id => nodes[id] ||= {
    classList:{add(){},remove(){}}, insertAdjacentHTML(){}, setAttribute(){}, focus(){},
    showModal(){this.open=true;}, close(){this.open=false;}, querySelector:get,
    pause(){}, load(){}, removeAttribute(){}, width:1600, height:900,
    getContext:()=>({ save(){}, restore(){}, scale(){}, translate(){}, drawImage(){} }),
    captureStream:()=>stream
  };
  get("input").parentElement = get("label");
  const listen = (k,f) => events[k] = f;
  const doc = { body:{append(){}}, createElement:get, getElementById:get, addEventListener:listen };
  let current, draw, connected = false, tracks;
  const track = () => ({stop(){this.ended=true;}});
  const stream = {getTracks:()=>tracks, getVideoTracks:()=>tracks.slice(0,1), addTrack(a){tracks.push(a);}};
  const mix = {
    gain:{value:.9}, connect(){connected=true;}, disconnect(){connected=false;},
    context:{state:'running',createMediaStreamDestination(){
      const a = track();
      return {stream:{getAudioTracks:()=>[a],getTracks:()=>[a]}};
    }}
  };
  class Recorder {
    start(){current=this; this.state='recording';}
    stop(){
      this.state='inactive';
      this.ondataavailable?.({data:new Blob(['0000ftypisom'])});
      this.done=this.onstop?.();
    }
  }
  for (const [k,value] of Object.entries({document:doc,addEventListener:listen,MediaRecorder:Recorder})) {
    const old = Object.getOwnPropertyDescriptor(globalThis,k);
    Object.defineProperty(globalThis,k,{value,configurable:true});
    t.after(()=>old ? Object.defineProperty(globalThis,k,old) : delete globalThis[k]);
  }
  const revoke = t.mock.method(URL,'revokeObjectURL');
  const S = {on:true,pose:{pos:[0,1,3],target:[0,1,0],up:[0,1,0]}};
  const exit = littleFilm({
    S,drawer(){}, audio:{filmMix:()=>mix}, R:{afterPicture(f){draw=f;return ()=>{draw=null;};}},
    frame:()=>({crop:(w,h)=>[0,0,w,h],decorate(){}}), paint(){},
    reduced:()=>false,indoors:()=>false,pivot:()=>S.pose.target
  });
  function begin(sound) {
    tracks=[track()];
    get('little-film').onclick();
    get('input').checked=sound;
    get('film-start').onclick();
    draw();
    assert.equal(get('canvas').width,1280);
    assert.equal(connected,sound);
    assert.equal(tracks.length,sound ? 2 : 1);
  }
  function released(){
    assert.ok(tracks.every(t=>t.ended));
    assert.equal(connected,false);
    assert.equal(get('canvas').width,0);
    assert.equal(draw,null);
    assert.equal(S.turn,null);
  }
  begin(true);
  t.mock.timers.tick(5999);
  assert.equal(current.state,'recording');
  t.mock.timers.tick(1);
  await current.done;
  released();
  assert.equal(get('video').hidden,false);
  assert.equal(mix.gain.value,0);
  get('film-close').onclick();
  assert.equal(revoke.mock.callCount(),1);
  assert.equal(mix.gain.value,.9);
  begin(false); get('film-close').onclick(); released();
  begin(true); doc.hidden=true; events.visibilitychange(); released();
  doc.hidden=false;
  begin(true); current.onerror(); released();
  get('film-close').onclick();
  begin(false); exit(); released();
  t.mock.timers.tick(10000);
  assert.equal(revoke.mock.callCount(),1);
});
