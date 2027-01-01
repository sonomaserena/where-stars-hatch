import test from 'node:test';
import assert from 'node:assert/strict';
import { stickBudget, watchLeg, exitSettle } from './journey-check.mjs';
import { groundOK, STAIRS } from '../game/src/core/rooms.js';

test('blocked walker, delayed frames and missing scene change are distinct', () => {
  const walk = watchLeg(0, 10, 2);
  assert.equal(walk(3000, 12, 2), undefined);
  assert.equal(walk(4000, 40, 1), undefined);
  assert.equal(walk(7000, 65, 1), 'movement stall');
  assert.equal(watchLeg(0, 0, 2)(240001, 3, 2), 'slow rendering');
  const door = watchLeg(0, 0, Infinity);
  assert.equal(door(8000, 300, Infinity), undefined);
  assert.equal(door(240001, 500, Infinity), 'transition timeout');
  assert.equal(door(8000, 300, Infinity, true), 'arrived');
});

test('the lane passes the small bed within reach of the stair action', () => {
  for (let x = 0; x <= 1.75; x += 0.02) assert.ok(groundOK(x, 1.55));
  assert.ok(Math.hypot(STAIRS.foot[0] - 1.75, STAIRS.foot[1] - 1.55) < 0.8);
});

test('1,500 polls during 12 slow stair frames do not exhaust controls or signal a stall', () => {
  const watch = watchLeg(0, 67, 4), send = stickBudget(12);
  let inputs = 0;
  for (let poll = 0; poll < 1500; poll++) {
    const frame = 68 + Math.floor(poll / 125);
    assert.equal(watch(poll * 75, frame, 4 - (frame - 67) * 0.2875), undefined);
    if (send(frame)) inputs++;
  }
  assert.equal(inputs, 12);
  assert.throws(() => send(80), /input budget/);
  assert.equal(watch(150000, 82, 0, true), 'arrived');
});

test('D-185 recorded exit gaps and signed sides require a stable stop', () => {
  const p = [0,1,0];
  function sample(gap, side, time) {
    const y = Math.cos(gap/15), x = side/15;
    return {p, h:[x,y,-Math.sqrt(1-y*y-x*x)], time};
  }
  const check = exitSettle([0,Math.cos(.1),-Math.sin(.1)]);
  check(sample(1.410,-1.147,0), false);
  for (const [gap, side] of [[1.097,-.481],[1.410,1.147],[1.410,-.481],[1.51,-1.147],[1.09,-1]]) {
    check(sample(gap,side,0),false);
    assert.equal(check(sample(gap,side,0),true),false);
    assert.throws(() => check(sample(gap,side,1),true), /out of bounds/);
  }
  for (const t of [2,2,2.4]) assert.equal(check(sample(1.410,-1.147,t), true), false);
  assert.equal(check(sample(1.440,-1.147,2.6),true),false);
  assert.equal(check(sample(1.410,-1.147,3),true),false);
  assert.equal(check(sample(1.410,-1.147,3.6),true),true);
});
