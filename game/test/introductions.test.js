import test from 'node:test';
import assert from 'node:assert/strict';
import { encounter } from '../src/app/introductions.js';
import { newGarden, encode, decode } from '../src/core/save.js';

test('old conversations do not spend introductions and names survive a reload independently', () => {
  const g = newGarden();
  g.birdsong.met = true;
  g.birdsong.button = true;
  delete g.birdsong.named;
  delete g.birdsong.buttonNamed;
  delete g.angler.named;
  const old = decode(encode(g)).data;
  assert.deepEqual([old.birdsong.named, old.birdsong.buttonNamed, old.angler.named], [undefined,undefined,undefined]);
  old.birdsong.buttonNamed = old.angler.named = true;
  const next = decode(encode(old)).data;
  assert.deepEqual([next.birdsong.named,next.birdsong.buttonNamed,next.angler.named,next.angler.met,next.birdsong.met], [undefined,true,true,false,true]);
});

test('offscreen approaches wait, returning gets a look alone, still names hold to departure', () => {
  for (const still of [false,true]) {
    let count = 0;
    const meet = encounter(), step = (d, dt, visible=true) => meet(d, dt, still, visible, !!count, () => count++);
    assert.equal(step(4,1).opacity,0);
    assert.equal(step(2,10,false).opacity,0);
    assert.equal(count,0);
    assert.deepEqual(step(2,1), {look:1,opacity:1});
    assert.ok(Math.abs(step(3,2.6).opacity - (still ? 1 : .5)) < .001);
    assert.equal(step(2,10).opacity, Number(still));
    assert.deepEqual(step(4,1), {look:0,opacity:0});
    assert.deepEqual(step(2,1), {look:1,opacity:0});
    assert.equal(count,1);
  }
});
