import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame } from '../src/core/game.js';
import { newGarden, encode, decode } from '../src/core/save.js';
import { anglerDay, dockInView } from '../src/core/angler.js';
import { DOCK, PLACES } from '../src/core/world.js';
import { EVENING } from '../src/core/sky.js';
import { DARK } from '../src/core/juniper.js';
import { anglerTime, cleanChoices, tryoutGarden } from '../src/core/tryout.js';

function later(options = {}) {
  const garden = newGarden();
  garden.visits = 2;
  garden.angler.met = true;
  return createGame({ garden, season:'summer', start:'hill', ...options });
}
const tick = (g, seconds = .1, input = {}) => {
  for (let i = 0; i < seconds * 20; i++) g.update(.05, input);
  return g.frame.angler;
};
const target = g => g.targets().some(t => t.id === 'angler');

test('the morning blend, frog dusk and dark set the day independently of visits', () => {
  for (const season of ['spring','summer','autumn','winter']) {
    const day = (hour, morning = 0) => anglerDay({ hour, morning }, season);
    const active = season === 'winter' ? 'rest' : 'fish';
    assert.equal(day(17.2, .01), active);
    assert.equal(day(EVENING.frog - .001), 'rest');
    assert.equal(day(EVENING.frog), active);
    assert.equal(day(DARK), 'packed');
  }
  const g = later();
  g.visit.morning = 1;
  assert.equal(tick(g).clip, 'Fish');
  g.visit.morning = 0;
  assert.equal(tick(g).clip, 'Sit');
  g.visit.hour = EVENING.frog - .001;
  assert.equal(tick(g).clip, 'Fish');
  assert.ok(g.frame.rod.line && g.frame.rod.float);
  g.visit.hour = DARK;
  assert.equal(tick(g).gone, true);
  assert.equal(g.frame.rod, null);
});

test('a culled Angler is still there, and an observed bench cannot lose him', () => {
  const g = later();
  assert.equal(tick(g).show, false);
  assert.ok(target(g));
  g.visit.hour = DARK;
  assert.equal(tick(g, 1, {dockInView:true}).show, true);
  g.camera.view = 'planet';
  assert.equal(tick(g).show, true);
  g.camera.view = 'wander';
  assert.equal(tick(g, 1, {photo:true}).gone, false);
  g.speak({who:'angler', letters:20});
  assert.equal(tick(g, 1).gone, false);
  g.spoken();
  assert.ok(tick(g).gone);
  assert.ok(!target(g));
  g.photoHold('angler'); g.tap('angler');
  assert.equal(g.held, null);
  assert.equal(g.player.auto, null);
  g.visit.morning = 1;
  assert.equal(tick(g).gone, false);
});

test('a lens can hold the dock even from afar, but not through the planet', () => {
  const sees = (pos, target) => dockInView({pos,target,up:[0,1,0]}, [0,0,15], .46, 50);
  assert.ok(sees([0,0,32], [0,0,15]));
  assert.ok(!sees([0,0,32], [10,0,32]));
  assert.ok(!sees([0,0,-32], [0,0,15]));
});

test('pack up in company, leave unseen, keep the empty bench and frog usable', () => {
  const g = later({hour:18.5, reducedMotion:true});
  g.debug.teleport(DOCK.at(-1.4,.6));
  g.tap('bench'); tick(g, 7);
  assert.equal(g.player.mode,'sitting');
  g.visit.hour = DARK;
  assert.equal(tick(g, 2).clip, 'Sit');
  assert.ok(g.frame.angler.show && target(g));
  assert.equal(g.frame.rod,null);
  g.act('stand'); tick(g, 2);
  g.debug.teleport(PLACES.hill); tick(g, 4);
  assert.ok(g.frame.angler.gone);
  g.debug.teleport(DOCK.at(-1.4,.6));
  g.events.length = 0; tick(g,12);
  assert.ok(!target(g) && !g.frame.angler.show);
  assert.ok(g.events.some(e => e.name === 'croak'));
  assert.ok(!g.events.some(e => e.voice === 'angler' || /beside the Angler/.test(e.text)));
  g.tap('bench'); tick(g,5);
  assert.equal(g.player.mode,'sitting');
  assert.ok(g.debug.faces().length <= 2);
  g.tap('frog'); tick(g);
  assert.ok(g.garden.journal.pondFrog);
});

test('a late first meeting retains the clue, even in winter, and the save carries no schedule', () => {
  for (const season of ['summer','winter']) {
    const garden = newGarden();
    delete garden.angler.named;
    const g = createGame({garden, season, hour:20.6});
    assert.equal(tick(g,3).gone,false);
    g.debug.teleport(DOCK.at(-1,.6)); tick(g);
    g.tap('angler');
    assert.ok(g.events.some(e => e.voice === 'angler' && e.choices.some(c => c.id === 'look')));
    assert.ok(garden.angler.heardFrog && garden.angler.met);
    const saved = decode(encode(garden)).data;
    assert.deepEqual(saved.angler,garden.angler);
    assert.ok(!('gone' in saved.angler));
    assert.ok(tick(createGame({garden:saved, season, hour:20.6})).gone);
  }
});

test('winter overrides even a held snag and the first welcome still works', () => {
  const c = cleanChoices(anglerTime('winter'));
  assert.equal(c.season,'winter');
  const {garden} = tryoutGarden(c);
  const g = createGame({garden, season:c.season, start:c.place, angler:'snag'});
  g.debug.teleport(DOCK.at(-1,.6)); tick(g,7);
  g.tap('angler');
  assert.ok(g.events.some(e => /sun on your knees/.test(e.text)));
  g.visit.hour = 18.8;
  assert.equal(tick(g).clip,'Sit');
  assert.equal(g.frame.rod,null);
  g.tap('angler');
  assert.ok(garden.angler.heardFrog);
});

test('talk and MakeRoom keep the tackle in sync through rest and return', () => {
  const g = createGame({ garden: newGarden(), start:'dock', season:'summer', morning:true });
  tick(g, 1.4);
  g.debug.teleport(DOCK.at(-2.2, .6));
  tick(g, .5);
  g.speak({who:'angler', page:1, letters:70});
  for (const [light, fishing] of [['morning',true], ['afternoon',false], ['dusk',true]]) {
    g.visit.morning = light === 'morning' ? 1 : 0;
    g.visit.hour = light === 'dusk' ? 18.8 : 17.2;
    const a = tick(g, .6);
    assert.equal(a.clip, 'MakeRoom');
    assert.ok(a.talk > 0);
    assert.equal(a.fishing, fishing);
    if (fishing) assert.ok(g.frame.rod.line && g.frame.rod.float);
    else assert.equal(g.frame.rod, null);
  }
  g.spoken();
  assert.equal(tick(g, 7).clip, 'Fish');
  assert.ok(g.frame.rod.line && g.frame.rod.float);
});
