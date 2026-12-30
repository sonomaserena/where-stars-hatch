import test from 'node:test';
import assert from 'node:assert/strict';
import { turn, recorder, filmFile } from '../src/app/little-film.js';
import { v } from '../src/core/math.js';
import { reach } from '../src/core/stage.js';
import { COTTAGE_FRAME as house } from '../src/core/world.js';
import { toWorld } from '../src/core/rooms.js';
import { ACTIVE_FEATURES } from '../src/core/live-tests.js';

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

test('only the film checklist launches', () => {
  assert.deepEqual(ACTIVE_FEATURES.map(f=>f.id),['little-films']);
});
