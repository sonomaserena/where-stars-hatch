import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { moments, together, pauseNearby, makeTrial, LASTS } from '../src/core/together.js';
import { NEARBY, walkingPairs, cleanChoices, tryoutGarden } from '../src/core/tryout.js';
import { createGame } from '../src/core/game.js';
import { COTTAGE, OBSTACLES, buildDecor, dist, onWalkway } from '../src/core/world.js';
import { walker } from '../src/core/movement.js';
import { modelFor, prepareCreature, creaturePose } from '../src/core/creatures.js';
import { joints, placed } from '../src/core/budling-bear.js';
import { v } from '../src/core/math.js';

buildDecor();
function trial(pair = walkingPairs[0], trialPause = 'investigate', reducedMotion = false) {
  const { garden } = tryoutGarden(cleanChoices({...pair, evening:'pause'}));
  const game = createGame({garden, start:'doorstep', trialPause, reducedMotion});
  assert.ok(game.jump('doorstep'));
  return game;
}
// An ordinary garden, with nothing held back, whose next moment is the one wanted
function ordinary(pair, choice) {
  const g = trial(pair, '');
  for (let i=0;i<400 && !g.debug.outing?.moment;i++) g.update(.05,{});
  g.debug.outing.moment.choice = choice;
  assert.equal(g.trial,null);
  return g;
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
      if (g.trial.state === 'done') break;
      if (!b?.phase) continue;
      if (last !== b.phase) phases.push(last = b.phase);
      home ||= h.w.n;
      parameters ||= [b.wait,b.angle,b.dwell,b.cooldown];
      assert.ok(h.speed <= 1.1001 && Math.abs(dist(from,h.w.n) - h.speed * dt) < .00001);
      const gap = dist(g.player.w.n,h.w.n);
      assert.ok(gap >= s.min && gap <= (['bunny','axolotl'].includes(pair.family) ? 1.95 : 2));
      assert.ok(!onWalkway(h.w.n));
      if (dt === .09) assert.ok(!h.bounce);
      if (last === 'dwell') assert.ok(dist(home,h.w.n) >= 1.199 && dist(home,h.w.n) <= 1.401, 'far enough to see: ' + dist(home,h.w.n));
    }
    assert.deepEqual(phases, ['search','approach','dwell','return']);
    assert.deepEqual(parameters, expected ||= parameters);
    assert.ok(g.debug.outing.cooldown >= 18 && dist(home,h.w.n)<.001);
    assert.equal(JSON.stringify(g.garden.hatched),original);
  }
});

test('quiet stays planted, and with no clear way it rests in place, stays quietly, or says so in the comparison', () => {
  const p = {w:walker(COTTAGE.at(0,10),COTTAGE.frame.f),speed:0};
  const make = choice => {
    const w = walker(COTTAGE.at(1.35,10),p.w.f);
    return { w, home:w.n, s:together('bunny','hatchling',p.w,w), cycle:() => ({wait:5, choice, angle:0, dwell:2, cooldown:18}) };
  };
  const tick = (m, trial) => pauseNearby(m.s,m.w,p,.05,m.cycle,null,0,trial);
  // A temporary soft trunk beside the route blocks every first step.
  const n = OBSTACLES.length;
  try {
    for (const x of [1.75,.95]) OBSTACLES.push([COTTAGE.at(x,10),.08,1,false,true]);
    for (const [choice, phase] of [['investigate','quiet'],['rest','rest'],['quiet','quiet']]) {
      const m = make(choice);
      for (let i=0;i<150;i++) tick(m);
      assert.equal(m.s.moment.phase,phase,choice);
      assert.equal(!!m.s.down,choice === 'rest');
      assert.deepEqual(m.w.n,m.home);
      for (let i=0;i<400 && m.s.moment;i++) tick(m);
      assert.ok(!m.s.moment && !m.s.down && m.s.cooldown > 17 && m.s.settled);
      assert.deepEqual(m.w.n,m.home);
    }
    const m = make('rest'), trial = makeTrial('investigate');
    for (let i=0;i<90;i++) tick(m,trial);
    assert.equal(trial.state,'blocked');
    assert.match(NEARBY(trial,{family:'bunny',age:'hatchling'}),/clear ground/);
  } finally { OBSTACLES.length = n; }
});

for (const phase of ['search','approach','dwell','return','settle','rest','rise']) test('departure and framing during '+phase, () => {
  for (const pair of [walkingPairs[0],walkingPairs[3]]) for (const shot of [false,true]) {
    const g = trial(pair,['settle','rest','rise'].includes(phase) ? 'rest' : 'investigate');
    for (let i=0; i<600 && g.debug.outing?.moment?.phase !== phase; i++) g.update(.05,{});
    if (phase === 'rest') for (let i=0;i<50;i++) g.update(.05,{});
    const s = g.debug.outing, h = g.debug.hatch, at = h.w.n;
    assert.equal(s.moment.phase,phase);
    if (shot) {
      const down = s.down;
      for (let i=0;i<20;i++) g.update(.05,{},true);
      assert.equal(s.moment,null);
      assert.equal(g.trial.state,'framed');
      assert.deepEqual(h.w.n,at);
      assert.equal(s.down,down,'a picture keeps the pose it found');
      if (phase === 'rest') assert.equal(g.frame.hatchling.dozing,true);
      g.update(.05,{});
      assert.notEqual(g.debug.outing,s);
      assert.ok(!g.debug.outing.moment?.phase && !g.debug.outing.down);
      for (let i=0;i<10;i++) g.update(.05,{});
      assert.ok(!g.debug.outing.rest);
    } else {
      const before = g.player.w.n;
      g.update(.05,{dir:COTTAGE.frame.f});
      assert.ok(dist(g.player.w.n,before)>.00001);
      assert.ok(!s.moment && !s.down && g.trial.state === 'left');
      if (phase === 'rest') {
        assert.ok(g.frame.hatchling.hurry && !g.frame.hatchling.dozing, 'up from the first frame');
        assert.deepEqual(h.w.n,at);
      }
      // its paws wait till it's up, and then it comes
      for (let i=0;i<8;i++) { g.update(.05,{dir:COTTAGE.frame.f}); if (h.speed) assert.ok(s.rest < .05); }
      assert.ok(!s.rest && !s.interest);
      for (let i=0;i<14;i++) g.update(.05,{dir:COTTAGE.frame.f});
      assert.ok(h.speed > .2, 'on its way within about a second');
    }
  }
});

test('games and favourites take over a live outing without losing idle time', () => {
  for (const owner of ['play','favourite','carry','ended','quirk']) {
    const g = ordinary(walkingPairs[0],'investigate'), h = g.debug.hatch;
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

// ---- the Test room's comparison, and what is really drawn ----
const LOAFS = p => p.family === 'bunny' && p.age === 'budling';
for (const pair of walkingPairs) test(pair.family+' '+pair.age+' runs every comparison from a clean start and again', () => {
  for (const [choice, want] of [['investigate','ready search approach dwell return done'],['rest','ready search approach settle rest rise return done'],['quiet','ready quiet done']]) {
    const g = trial(pair,''), h = g.debug.hatch;
    for (let round=0; round<2; round++) {
      // whatever it was in the middle of, and everything else that could step in
      Object.assign(h,{asleep:true,lie:1,lieTo:1,stretch:1});
      g.visit.time = 40; g.garden.hatched.profile.spot = 'step';
      assert.ok(g.jump('doorstep')); g.rehearse({pause:choice},round ? [] : ['pause']);
      const seen = [], home = []; let t = 0, lay = 0, gestures = 0;
      for (; t<40 && g.trial.state !== 'done'; t+=1/30) {
        g.update(1/30,{});
        const H = g.frame.hatchling, s = g.trial.state, down = g.debug.outing?.moment?.phase === 'rest';
        assert.equal(h.mode,'follow');
        assert.ok(NEARBY(g.trial,pair).length > 12);
        if (s !== 'waiting' && seen.at(-1) !== s) seen.push(s);
        if (s === 'ready') home[0] = h.w.n;
        if (down) { assert.ok(LOAFS(pair) ? H.lounge : H.dozing); lay += 1/30; }
        else assert.ok(!H.dozing && (!H.lounge || pair.family === 'bear' && s === 'settle'), s);
        if (s === 'dwell' && [H.paw,H.pounce,H.flare,H.twitch].some(x => x != null)) gestures++;
        if (choice === 'quiet' && home[0]) assert.ok(!H.moving && dist(home[0],h.w.n) < .001);
      }
      assert.equal(seen.join(' '),want);
      assert.equal(gestures > 30,choice === 'investigate' && pair.age === 'budling');
      if (choice === 'rest') assert.ok(lay > 8.9 && lay < 15.1);
      assert.ok(t < 30);
      for (let i=0;i<60;i++) g.update(1/30,{});
      assert.equal(g.trial.state,'done');
    }
  }
});

test('the comparison waits behind the open panel, and never reaches a garden of your own', () => {
  const g = trial(walkingPairs[0],'rest');
  g.holdTrial(true);
  for (let i=0;i<400;i++) g.update(.05,{});
  assert.ok(!g.debug.outing.moment?.phase && g.trial.left === 3);
  g.holdTrial(false);
  for (let i=0;i<70;i++) g.update(.05,{});
  assert.ok(g.debug.outing.moment?.phase);
  const { garden } = tryoutGarden(cleanChoices({...walkingPairs[0],evening:'pause'}));
  delete garden.pretend;
  const own = createGame({garden,start:'doorstep',trialPause:'rest'});
  assert.ok(own.trial === null && !own.rehearse);
});

test('an ordinary rest lasts, and its small habits carry on afterwards from where they were', () => {
  for (const pair of walkingPairs) {
    const g = ordinary(pair,'rest'), h = g.debug.hatch; let lay = 0, stood = 0;
    g.garden.hatched.profile.spot = 'bench'; g.garden.bond.pages = Object.fromEntries(g.garden.hatched.quirks.map(q => [q.kind,1]));
    g.visit.time = 0;   // before any garden game
    for (let i=0;i<31/.05;i++) { g.update(.05,{}); if (g.debug.outing?.down) { lay += .05; assert.ok(LOAFS(pair) ? g.frame.hatchling.lounge : g.frame.hatchling.dozing); assert.equal(h.speed,0); } }
    assert.ok(lay > 8.9, pair.family+pair.age+' lay for '+lay);
  }
});

// The skin itself: a rest has to look different from standing, hold still, and lie no deeper than the same pose already does.
test('the eight resting shapes are plainly different from standing, steady and on the ground', () => {
  for (const {family, age} of walkingPairs) {
    const {spec} = modelFor(family,age), model = prepareCreature(new Uint8Array(readFileSync(new URL('../../assets/'+age+'s/'+spec.file,import.meta.url))),family,null,age);
    const {bones,coat:c} = model.felt(), trail = {root:0,tip:0,tail:0,tailTip:0,eyes:1};
    const shape = pose => {
      const J = joints(bones,pose), out = [];
      for (let i=0;i<c.pos.length/3;i+=7) {
        let p = [0,0,0];
        for (let a=i*4;a<i*4+4;a++) if (c.wgt[a]) p = v.add(p,v.mul(placed(J[c.jnt[a]],v.sub(c.pos.subarray(i*3,i*3+3),bones[c.jnt[a]].rest)),c.wgt[a]/255));
        out.push(v.mul(p,model.scale));
      }
      return out;
    };
    const moved = (a,b) => a.reduce((n,p,i) => n+Math.hypot(...v.sub(p,b[i])),0)/a.length;
    const low = a => Math.min(...a.map(p => p[1]))+model.floor;
    const loafs = LOAFS({family,age}), name = family+' '+age;
    for (const reduced of [false,true]) {
      const shot = {}; let deepest = 9;
      for (let f=0;f<=210;f++) {
        const on = f > 15;
        const pose = creaturePose(spec.bones,{t:f/30,trail,reduced,speed:0,moving:false,eyes:1,ears:[0,0],wiggle:0,tail:'short',asleep:!loafs && f > (family === 'bear' ? 63 : 15),lounge:loafs ? on : family === 'bear' && on && f <= 63});   // a bear sits back first
        if ([15,150,210].includes(f)) shot[f] = shape(pose);
        if (f % 6 === 0) deepest = Math.min(deepest,low(shape(pose)));   // on the way down too
      }
      if (process.env.SHOW) console.log(name,reduced,'moved',moved(shot[15],shot[150]).toFixed(3),'after',moved(shot[150],shot[210]).toFixed(4),'low',low(shot[15]).toFixed(3),low(shot[150]).toFixed(3));
      assert.ok(moved(shot[15],shot[150]) > .1, name+' looks different lying down');
      assert.ok(moved(shot[15],shot[210]) > .1, name+' stays down');
      if (process.env.SHOW) console.log(name,'deepest',deepest.toFixed(3));
      assert.ok(deepest > -.07, name+' is no deeper in the grass than its approved nap');
    }
    if (loafs) continue;
    // Called away, it's up within half a second
    let up;
    for (let f=0;f<=104;f++) up = creaturePose(spec.bones,{t:f/30,trail,reduced:false,speed:0,moving:false,eyes:1,ears:[0,0],wiggle:0,tail:'short',asleep:f <= 90,hurry:f > 90});
    assert.ok(up.asleep < .05, name+' gets up quickly: '+up.asleep);
  }
});
