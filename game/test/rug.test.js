import test from 'node:test';
import assert from 'node:assert/strict';
import { synastry } from '../src/core/chart.js';
import { mercury, rhythm } from '../src/core/rug.js';
import { tryoutGarden } from '../src/core/tryout.js';
import { ACTIVE_FEATURES } from '../src/core/live-tests.js';

for (const family of ['bear','fox','bunny','axolotl']) {
  test(family + ' has the requested contact on the actual pretend wheel', () => {
    for (const rug of ['ordinary','cheat','quiet','sleep','interrupt']) {
      const {garden, missed} = tryoutGarden({...ACTIVE_FEATURES.find(f => f.id === 'rug').start, family, rug});
      assert.deepEqual(missed, []);
      assert.equal(garden.hatched.family, family);
      const before = JSON.stringify(garden);
      const {a,b} = garden.charts, lines = synastry(a,b);
      const index = lines.findIndex(x => [x.a,x.b].includes('mercury') && !x.timeDependent);
      const contact = mercury(garden.charts);
      if (rug === 'quiet') {
        assert.equal(index,-1);
        assert.equal(contact,null);
        assert.equal(rhythm(contact).tap(0),false);
      } else {
        assert.equal(contact.aspect, index);
        assert.equal(contact.cheat, rug === 'cheat');
        assert.equal([90,180].includes(lines[index].angle),contact.cheat);
      }
      assert.equal(JSON.stringify(garden),before);
    }
  });
}

test('skip an uncertain Moon without renumbering Mercury', () => {
  const a = {lon:{mercury:5},timeKnown:true}, b = {lon:{moon:5},timeKnown:false};
  assert.equal(mercury({a,b}),null);
  b.lon.mars = 100;
  assert.deepEqual(mercury({a,b}), {aspect:1,cheat:true});
  b.lon.mars = 185;
  assert.equal(mercury({a,b}).cheat,true);
});

test('a pause waits for the player, then a long and a short gap and one stolen beat', () => {
  for (const cheat of [true,false]) {
    const p = rhythm({cheat});
    for (const t of [0,600,800]) assert.ok(p.tap(t));
    assert.equal(p.tick(8000),false);
    p.handOver(8000);
    assert.equal(p.tap(8400),false);
    for (const t of [8420,9062,9252,...(cheat ? [9462] : [])]) {
      assert.equal(p.tick(t-1),false);
      assert.equal(p.tick(t),true);
    }
    assert.equal(p.state,'again');
    assert.ok(p.tap(10000));
    assert.equal(p.count,1);
  }
});

test('sleep and interruption clear a pending reply, including automatic handover', () => {
  for (const sleep of [true,false]) {
    const p = rhythm({cheat:true});
    for (let i=0;i<6;i++) p.tap(i*200);
    assert.equal(p.state,'reply');
    assert.ok(p.tick(5000));
    assert.equal(p.tick(5000),false);
    p.end(sleep);
    assert.equal(p.state,sleep?'sleep':'done');
    assert.equal(p.count,0);
    assert.equal(p.tick(9000),false);
    assert.equal(p.tap(9100),false);
  }
});
