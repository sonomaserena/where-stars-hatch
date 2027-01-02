// Asked into the Nest (D-101, D-156), played through with no renderer
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createGame } from '../src/core/game.js';
import { newGarden } from '../src/core/save.js';
import { HILL, NEST, dist, OBSTACLES } from '../src/core/world.js';
import { asksTonight, GAP, INSIDE } from '../src/core/nestVisit.js';
import { BIRDSONG } from '../src/core/content.js';
import { readFileSync } from 'node:fs';
import { FEATURES, ACTIVE_FEATURES } from '../src/core/live-tests.js';
import { CHOICES } from '../src/core/tryout.js';

const NOW = Date.UTC(2026, 11, 8, 23), SPOT = [HILL.chair[0] + 0.4, HILL.chair[1] - 0.8];
const run = (g, s, each) => { const out = []; for (let i = 0; i < s * 30; i++) { g.update(1 / 30, {}); each?.(g.frame, i / 30); out.push(...g.events.splice(0)); } return out; };
const says = evs => evs.filter(e => e.type === 'say'), words = evs => evs.filter(e => e.type === 'caption').map(e => e.text);
const hatched = g => { g.hatched = { family: 'bunny', name: 'Pip', stage: 'hatchling', shownAs: 'bunny', felt: true, quirks: [], hatchedAt: new Date(NOW).toISOString() }; return g; };
function evening({ visits = 4, known = true, nest = '', little = true, spot = SPOT, last = 0 } = {}) {
  const garden = newGarden(NOW); garden.visits = visits; garden.angler.met = true; garden.birdsong.met = known; garden.birdsong.nestAsked = last; if (little) hatched(garden);
  const g = createGame({ garden, now: NOW, seed: 5, nest, start: 'hill', weather: 'dry' }); g.player.auto = null; g.debug.teleport(HILL.at(...spot)); return g;
}
// after dusk, the telescope looked through, and back in her chair
function later(g) { g.visit.hour = 19.6; g.birdsong.night.looked = g.birdsong.night.metBirdsong = true; run(g, 1); return g; }
const ask = g => { g.tap('birdsong'); return says(run(g, 4))[0]; };
const wantsYou = e => !!e?.choices.some(c => c.id === 'nest:in');

test('she asks some evenings, and never the first one you meet', () => {
  assert.ok(wantsYou(ask(later(evening()))));
  assert.ok(!wantsYou(ask(later(evening({ known: false })))));
  const garden = newGarden(NOW); garden.birdsong.met = true; const asked = [];
  for (garden.visits = 1; garden.visits < 11; garden.visits++) if (asksTonight(garden)) { asked.push(garden.visits); garden.birdsong.nestAsked = garden.visits; }
  assert.deepEqual(asked, [1, 1 + GAP, 1 + 2 * GAP, 1 + 3 * GAP]);
});
test('not before the telescope, and not when the little one is ready to grow', () => {
  assert.ok(!wantsYou(ask(evening())));
  const g = later(evening()); g.visit.sleepyAt = g.visit.time + 99; assert.ok(!wantsYou(ask(g)));
});
test('say no and nothing happens, and it still stands that evening', () => {
  const g = later(evening()); assert.ok(wantsYou(ask(g))); g.act('later'); run(g, 12);
  assert.equal(g.nestVisit.on, false); assert.equal(g.frame.nest.moment, 'out'); assert.equal(g.birdsong.home, '');
  const again = ask(g); assert.notEqual(again.text, BIRDSONG.nest.ask.both); assert.ok(wantsYou(again)); g.act('nest:in'); assert.ok(g.nestVisit.on);
});
for (const [name, opts] of [['from beside her chair', {}], ['from the other side', { spot: [2.0, 0.4] }], ['on your own', { little: false }]]) test('in, a while, and out again: ' + name, () => {
  const g = later(evening(opts)), seen = []; assert.ok(!g.frame.player.marmalade && !g.frame.hatchling.marmalade, 'clean going in'); assert.ok(wantsYou(ask(g))); g.act('nest:in');
  let was = null, away = 0;
  const evs = run(g, 75, f => {
    const k = [g.nestVisit.phase, f.nest.moment, f.birdsong.show, !f.player.hidden, !f.hatchling.hidden].join(); if (seen.at(-1) !== k) seen.push(k);
    if (f.player.hidden) { away++; assert.ok(f.nest.moment !== 'out'); } if (g.nestVisit.phase === 'inside') { assert.equal(f.nest.moment, 'asked'); assert.equal(f.birdsong.show, false); assert.equal(f.action.id, 'nest:out'); }
    if (was) assert.ok(dist(was, g.player.w.n) < 0.06, 'nobody jumps'); was = g.player.w.n;
  });
  const order = seen.map(s => s.split(',')[1]).filter((m, i, a) => m !== a[i - 1]);
  assert.deepEqual(order, ['out', 'open', 'asked', 'goodnight', 'asked'], seen.join(' | '));
  assert.ok(away / 30 > INSIDE); const said = words(evs); for (const o of BIRDSONG.nest.outside) assert.ok(said.includes(o.text), o.text);
  assert.ok(said.some(t => /marmalade on your sleeve/.test(t))); assert.equal(said.some(t => /Pip has it on its whole face/.test(t)), opts.little !== false);
  assert.equal(g.frame.player.marmalade, true); assert.equal(g.frame.hatchling.marmalade, opts.little !== false, 'only if it came in too');
  assert.equal(g.player.mode, 'free'); assert.equal(g.nestVisit.on, false); assert.equal(g.birdsong.home, 'asked', 'she stays in'); assert.equal(g.camera.override, null);
  if (opts.little !== false) assert.ok(['follow', 'quirk'].includes(g.debug.hatch.mode), g.debug.hatch.mode);
  for (const [n, r, , water, passable] of OBSTACLES) if (!water && !passable) assert.ok(dist(g.player.w.n, n) > r + 0.25, 'you aren’t left inside something');
  assert.ok(!g.birdsong.targets().some(t => t.id === 'birdsong')); assert.equal(g.birdsong.telescopeTap(), 'capped');
  const at = g.player.w.n; for (let i = 0; i < 30; i++) g.update(1 / 30, { x: 0, y: -1 }); assert.ok(dist(at, g.player.w.n) > 0.4, 'and you can walk off');
});
test('while it lasts nothing else can be tapped, and you can say goodnight early', () => {
  const g = later(evening()); ask(g); g.act('nest:in'); g.tap('door'); g.act('home'); assert.equal(g.player.auto, null); assert.equal(g.setView('planet'), 'wander');
  let t = 0; while (g.nestVisit.phase !== 'inside' && t++ < 60 * 30) { g.update(1 / 30, { x: 1, y: 1 }); g.events.length = 0; } assert.equal(g.nestVisit.phase, 'inside');
  run(g, 2); g.act('nest:out'); assert.equal(g.nestVisit.phase, 'out'); run(g, 7); assert.equal(g.nestVisit.phase, 'back'); g.update(1 / 30, { x: 0, y: 1 }); assert.equal(g.nestVisit.on, false, 'the stick is yours the moment you want it');
});
test('the Test room can have her ask straight away', () => { const g = evening({ nest: 'invite', known: false, visits: 1 }); run(g, 8); assert.equal(g.frame.nest.moment, 'out'); assert.ok(wantsYou(ask(g))); });
test('nothing she says gives away who else might be in', () => { assert.doesNotMatch(JSON.stringify(BIRDSONG.nest), /Mr\.|somebody|someone|shadow|husband| he | they /i); });

// ---------- the kettle and the spoon, through the wall (2.9, D-191) ----------
const NAMES = BIRDSONG.nest.outside.filter(o => o.sound).map(o => o.sound), cues = evs => evs.filter(e => e.type === 'sound' && NAMES.includes(e.name)).map(e => [e.name, e.ready ? 'ready' : e.stop ? 'stop' : 'play']);
const inside = g => { ask(g); g.act('nest:in'); const evs = []; let t = 0; while (g.nestVisit.phase !== 'inside' && t++ < 60 * 30) { g.update(1 / 30, {}); evs.push(...g.events.splice(0)); } return evs; };
test('the kettle and the spoon are heard once each, with their own captions, and never over her voice', () => {
  const g = later(evening()), before = inside(g); assert.deepEqual(cues(before), NAMES.map(n => [n, 'ready']), 'fetched on the way in'); const at = [];
  for (let i = 0; i < 40 * 30; i++) { g.update(1 / 30, {}); for (const e of g.events.splice(0)) at.push([i / 30, e]); }
  assert.deepEqual(cues(at.map(a => a[1])), [...NAMES.map(n => [n, 'play']), ...NAMES.map(n => [n, 'stop'])]);
  const when = f => at.filter(a => f(a[1])).map(a => a[0]), line = k => when(e => e.type === 'caption' && e.text === BIRDSONG.nest.outside[k].text)[0], rings = n => when(e => e.name === n && !e.stop)[0], voice = when(e => e.name === 'birdsong');
  assert.ok(Math.abs(line(0) - 1.6) < 0.1 && Math.abs(line(1) - 9) < 0.1 && Math.abs(line(2) - 17) < 0.1, 'the accepted timing'); assert.equal(voice.length, 2); assert.ok(at.filter(a => a[1].name === 'birdsong').every(a => a[1].muffled && a[1].gain === 0.8));
  assert.ok(rings('nest-kettle') - line(0) < 0.1); assert.ok(rings('nest-spoon') >= voice[0] + 1, 'after the murmur, which lasts 0.9 s');
  for (const [name, secs] of Object.entries(SECONDS)) for (const v of voice) assert.ok(v + 0.9 <= rings(name) || v >= rings(name) + secs, name + ' leaves her voice alone');
  assert.ok(rings('nest-spoon') + SECONDS['nest-spoon'] < INSIDE, 'over before the door opens');
});
for (const [name, wait, played] of [['before the kettle', 1, 0], ['while the kettle’s on', 4, 1], ['between the murmur and the spoon', 9.6, 1], ['with the spoon going round', 12, 2]]) test('say goodnight ' + name + ' and nothing is left sounding, or still to come', () => {
  const g = later(evening()); inside(g); assert.equal(cues(run(g, wait)).filter(c => c[1] === 'play').length, played); g.act('nest:out'); const after = cues(run(g, 30)); assert.deepEqual(after, NAMES.map(n => [n, 'stop']));
});
const SECONDS = { 'nest-kettle': 7.3, 'nest-spoon': 6.6 };      // how long the files are (assets/audio/README.md)

test('the engine plays each once, obeys Sounds, and lets go on the way out, even if the file is late', async () => {
  const started = [], param = () => ({ value: 1, to: [], setTargetAtTime(v) { this.value = v; }, setValueAtTime(v) { this.value = v; }, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, cancelScheduledValues() {} }), files = [];
  class Ctx {
    constructor() { this.state = 'running'; this.currentTime = 0; this.sampleRate = 100; this.destination = {}; } resume() { return Promise.resolve(); }
    node(more = {}) { const n = { out: [], connect(to) { n.out.push(to); }, disconnect() { n.gone = true; }, start() {}, stop() {}, ...Object.fromEntries(['gain', 'frequency', 'Q', 'delayTime', 'threshold', 'ratio', 'detune', 'playbackRate'].map(k => [k, param()])), ...more }; return n; }
    createBuffer(c, len) { return { getChannelData: () => new Float32Array(len) }; } async decodeAudioData(b) { return { from: b, duration: 5 }; }
    createBufferSource() { const b = this.node({ start() { if (b.buffer?.from) started.push(b); }, stop(t) { b.stopped = t; } }); return b; }
  }
  for (const k of ['Gain', 'Oscillator', 'Convolver', 'BiquadFilter', 'Delay', 'DynamicsCompressor', 'ChannelMerger']) Ctx.prototype['create' + k] = function () { return this.node(); };
  globalThis.window = { AudioContext: Ctx, __asset: id => new Promise((yes, no) => files.push({ id, yes: () => yes({ bytes: new Uint8Array(4) }), no: () => no(new Error('not in this build')) })) }; globalThis.document ??= Object.assign(new EventTarget(), { hidden: false });
  const { createAudio } = await import('../src/platform/audio.js'), audio = createAudio(), settle = () => new Promise(r => setTimeout(r, 5)); audio.start();
  audio.play('nest-kettle', { ready: true }); assert.equal(files.length, 1); files[0].yes(); await settle(); assert.equal(started.length, 0, 'ready isn’t playing');
  audio.play('nest-kettle'); await settle(); assert.equal(files.length, 1, 'fetched once'); assert.equal(started.length, 1); const [kettle] = started, own = kettle.out[0], gate = own.out[0]; assert.ok(own.gain.value > 0 && own.gain.value < 1);
  audio.set('sounds', false); assert.equal(gate.gain.value, 0, 'Sounds off, mid-simmer'); audio.play('nest-spoon', { ready: true }); audio.play('nest-spoon'); await settle(); assert.equal(started.length, 1); assert.equal(files.length, 1, 'nothing fetched for nobody');
  audio.set('sounds', true); assert.equal(gate.gain.value, 1, 'and on again'); audio.set('music', false); audio.set('voices', false); assert.equal(gate.gain.value, 1, 'the other switches leave it be');
  audio.play('nest-kettle', { stop: true }); assert.equal(own.gain.value, 0); assert.ok(kettle.stopped > 0 && kettle.stopped < 1, 'gone within a second');
  audio.play('nest-spoon'); audio.play('nest-spoon', { stop: true }); files[1].yes(); await settle(); assert.equal(started.length, 1, 'you had already said goodnight');
  audio.play('nest-spoon'); files[2].no(); await settle(); assert.equal(started.length, 1, 'a build without them is only quiet'); audio.play('nest-spoon'); assert.equal(files.length, 4, 'and it may try again'); files[3].yes(); await settle(); assert.equal(started.length, 2);
  audio.mode('faraway'); assert.equal(started[1].out[0].gain.value, 0); audio.close();
});
test('only the hosted build carries them, and every sound a caption asks for is there', () => {
  const build = readFileSync(new URL('../build.mjs', import.meta.url), 'utf8'), audio = build.slice(build.indexOf('const AUDIO'), build.indexOf('} };', build.indexOf('const AUDIO'))), code = readFileSync(new URL('../src/platform/audio.js', import.meta.url), 'utf8');
  assert.deepEqual(NAMES, ['nest-kettle', 'nest-spoon']); for (const n of NAMES) { assert.ok(audio.includes(`'${n}': ['${n}-v1.m4a'`), n); assert.ok(code.match(/const CUES = (.*);/)[1].includes(`'${n}'`), n); }
});
test('the accepted sound checklist is retired, retaining its evening scenario', () => {
  const f = FEATURES.find(f => f.id === 'nest-sounds'); assert.equal(f.retired, true); assert.ok(!ACTIVE_FEATURES.some(f => f.id === 'nest-sounds')); assert.equal(f.steps.length, 1); assert.equal(f.start.nest, 'invite'); assert.ok(CHOICES.nest[1].some(([k]) => k === f.start.nest)); assert.equal(f.start.weather, '');
});
