import test from 'node:test';
import assert from 'node:assert/strict';
import { moments, together, pauseNearby } from '../src/core/together.js';
import { walkingPairs, cleanChoices, tryoutGarden } from '../src/core/tryout.js';
import { createGame } from '../src/core/game.js';
import { COTTAGE, OBSTACLES, buildDecor, dist, onWalkway } from '../src/core/world.js';
import { walker } from '../src/core/movement.js';

buildDecor();
function trial(pair = walkingPairs[0], trialPause = 'investigate', reducedMotion = false) {
  const { garden } = tryoutGarden(cleanChoices({...pair, evening:'pause'}));
  const game = createGame({garden, start:'doorstep', trialPause, reducedMotion});
  assert.ok(game.jump('doorstep'));
  return game;
}

test('private sequence, neutral fallback and personality', () => {
  for (const [kind, expected] of [
    ['', ['quiet','rest','rest','rest','investigate']],
    ['zoomies', ['quiet','investigate','investigate','quiet','rest']],
    ['staring', ['rest','investigate','investigate','rest','investigate']]
  ]) {
    const next = moments({ family:'bunny', quirks:kind ? [{kind}] : undefined }, 'hatchling');
    for (const choice of expected) {
      const b = next();
      assert.equal(b.choice, choice);
      assert.ok(b.wait >= 5 && b.wait <= 9 && b.dwell >= 2 && b.dwell <= 4 && b.cooldown >= 18 && b.cooldown <= 32);
    }
  }
});

for (const pair of walkingPairs) test(pair.family+' '+pair.age+' investigates and retraces a safe arc', () => {
  let expected;
  for (const dt of [1/60,1/30,.09]) {
    const g = trial(pair,'investigate',dt === .09), h = g.debug.hatch;
    const original = JSON.stringify(g.garden.hatched);
    let home, parameters, last, phases = [];
    for (let i = 0; i < 22/dt; i++) {
      const from = h.w.n;
      g.update(dt,{});
      const s = g.debug.outing, b = s?.moment;
      assert.equal(h.mode,'follow');
      if (s?.cooldown) break;
      if (!b?.phase) continue;
      if (last !== b.phase) phases.push(last = b.phase);
      home ||= h.w.n;
      parameters ||= [b.wait,b.angle,b.dwell,b.cooldown];
      assert.ok(h.speed <= 1.1001 && Math.abs(dist(from,h.w.n) - h.speed * dt) < .00001);
      const gap = dist(g.player.w.n,h.w.n);
      assert.ok(gap >= s.min && gap <= (['bunny','axolotl'].includes(pair.family) ? 1.95 : 2));
      assert.ok(!onWalkway(h.w.n));
      if (dt === .09) assert.ok(!h.bounce);
      if (last === 'dwell') assert.ok(Math.abs(dist(home,h.w.n)-.8)<.001);
    }
    assert.deepEqual(phases, ['search','approach','dwell','return']);
    assert.deepEqual(parameters, expected ||= parameters);
    assert.ok(g.debug.outing.cooldown >= 18 && dist(home,h.w.n)<.001);
    assert.equal(JSON.stringify(g.garden.hatched),original);
  }
});

test('quiet stays planted, four rejected probes rest in place, then cooldown and repeat', () => {
  const p = {w:walker(COTTAGE.at(0,10),COTTAGE.frame.f),speed:0};
  const w = walker(COTTAGE.at(1.35,10),p.w.f), home = w.n;
  const s = together('bunny','hatchling',p.w,w);
  const cycle = () => ({wait:5, choice:'investigate', angle:0, dwell:2, cooldown:18});
  const tick = preview => pauseNearby(s,w,p,.05,cycle,null,0,preview);
  // A temporary soft trunk beside the route blocks every first step.
  const n = OBSTACLES.length;
  try {
    for (const x of [1.75,.95]) OBSTACLES.push([COTTAGE.at(x,10),.08,1,false,true]);
    for (let i=0;i<120;i++) tick();
    assert.equal(s.moment.index,4);
    assert.equal(s.moment.phase,'rest');
    assert.equal(s.rest,1);
  } finally { OBSTACLES.length = n; }
  for (let i=0;i<50 && s.moment;i++) tick();
  p.speed = .2; tick(); p.speed = 0;
  assert.equal(s.cooldown,18);
  for (let i=0;i<470;i++) tick('quiet');
  assert.ok(s.cooldown > 17 && !s.moment);
  assert.deepEqual(w.n,home);
});

for (const phase of ['search','approach','dwell','return','rest']) test('departure and framing during '+phase, () => {
  for (const shot of [false,true]) {
    const g = trial(walkingPairs[0],phase === 'rest' ? 'rest' : 'investigate');
    for (let i=0; i<400 && g.debug.outing?.moment?.phase !== phase; i++) g.update(.05,{});
    const s = g.debug.outing, h = g.debug.hatch, at = h.w.n;
    assert.equal(s.moment.phase,phase);
    if (shot) {
      for (let i=0;i<20;i++) g.update(.05,{},true);
      assert.equal(s.moment,null);
      assert.deepEqual(h.w.n,at);
      g.update(.05,{});
      assert.notEqual(g.debug.outing,s);
      assert.ok(!g.debug.outing.moment?.phase);
    } else {
      const before = g.player.w.n;
      g.update(.05,{dir:COTTAGE.frame.f});
      assert.ok(dist(g.player.w.n,before)>.00001);
      assert.ok(!s.moment && s.cooldown >= 18);
      for (let i=0;i<4;i++) g.update(.05,{dir:COTTAGE.frame.f});
      assert.ok(!s.rest && !s.interest);
    }
  }
});

test('games and favourites take over a live outing without losing idle time', () => {
  for (const owner of ['play','favourite','carry','ended','quirk']) {
    const g = trial(), h = g.debug.hatch;
    g.garden.hatched.profile.spot = owner === 'favourite' ? 'step' : 'bench';
    if (owner === 'favourite') g.debug.teleport(COTTAGE.at(.35,8));
    for (let i=0;i<350 && g.debug.outing?.moment?.phase !== 'dwell';i++) g.update(.05,{});
    assert.equal(g.debug.outing.moment.phase,'dwell');
    if (owner === 'play') {
      g.visit.time = 32;
      for (let i=0;i<54 && h.mode==='follow';i++) g.update(.05,{});
    } else {
      if (owner === 'favourite') g.visit.time = 20;
      if (owner === 'carry') g.debug.orchard.st.carried = true;
      if (owner === 'ended') g.visit.ended = true;
      if (owner === 'quirk') g.debug.quirk('preen');
      g.update(.05,{});
    }
    assert.ok(!g.debug.outing?.moment && !g.debug.outing?.interest, owner+' '+h.mode);
    if (owner === 'carry' || owner === 'ended') assert.equal(h.mode,'follow');
    else assert.equal(h.mode,owner);
  }
});
