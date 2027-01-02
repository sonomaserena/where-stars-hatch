// The calmer garden (D-197, build plan 2.22): what's always on the page, what's in the toolbox, the one soft tap, and the checklist that follows along.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CONTROLS } from '../src/core/tryout.js';
import { FEATURES, ACTIVE_FEATURES } from '../src/core/live-tests.js';
import { HINTS } from '../src/core/content.js';

const read = p => readFileSync(new URL(p, import.meta.url), 'utf8'), page = read('../index.html'), main = read('../src/app/main.js');
const between = (a, b) => { const i = page.indexOf(a); assert.ok(i >= 0, a); return page.slice(i, page.indexOf(b, i)); };
const ids = html => [...html.matchAll(/<button[^>]*?(?:id="([^"]+)"|data-view="([^"]+)")/g)].map(m => m[1] || m[2]);

test('the books, the toolbox and the door are on the bar, and the rest is in a toolbox that starts shut', () => {
  const nav = between('<nav id="pocket"', '</nav>'), tray = between('<div id="tools"', '</div>');
  assert.match(tray, /^<div id="tools"[^>]* hidden>/); assert.deepEqual(ids(tray), ['journal-btn', 'photo-btn', 'closer', 'planet', 'reset-view', 'menu-btn']);
  assert.deepEqual(ids(nav).filter(id => !ids(tray).includes(id)), ['chart-btn', 'bond-btn', 'tools-btn', 'home-btn']);
  assert.match(nav, /id="tools-btn" aria-expanded="false" aria-controls="tools"/); for (const m of nav.matchAll(/<button.*?<\/button>/gs)) assert.match(m[0], /<span>[^<]+<\/span>/, 'every one has its name on it');
});
test('the founder’s buttons are on a sheet of their own, and the garden’s has none of them', () => {
  const menu = between('id="menu" hidden', '<!-- for the founder'), founder = between('id="founder" hidden', 'id="results" hidden');
  for (const id of ['results-btn', 'test-btn', 'loading-report', 'long-test', 'habit-btn', 'grow-btn', 'preview-row']) { assert.ok(!menu.includes(`id="${id}"`), id); assert.ok(founder.includes(`id="${id}"`), id); }
  assert.doesNotMatch(menu, /founder|speed/i); assert.match(menu, /data-set="sounds"/); assert.match(menu, /data-set="reducedMotion"/);
  assert.match(page, /id="testroom-founder" hidden/); assert.match(main, /founderReady = \(\) => TEST_ROOM &&/);
});
test('everything you press is big enough, and the bar keeps clear of the edges of a phone', () => {
  assert.match(page, /#pocket button\{[^}]*height:52px/); assert.match(page, /#stick\.idle\{transform:scale\(\.5\)/); const small = +page.match(/#stick\{width:(\d+)px/)[1]; assert.ok(small * 0.5 >= 44, 'the folded circle on the smallest phone');
  assert.match(page, /#pocket\{[^}]*safe-area-inset-bottom/); assert.match(page, /\(\.talking,\.abed,\.opening\)[^{]*#pocket\{[^}]*safe-area-inset-top/);
});
test('the first hint tells you both ways to walk, and the Bond Book’s says where it is', () => { assert.match(HINTS.start, /Tap the grass/); assert.match(HINTS.start, /circle/); assert.doesNotMatch(HINTS.bond, /top/); });
test('the accepted checklist is retired, and its retained card follows what has been tried', () => {
  assert.ok(!ACTIVE_FEATURES.some(f => f.id === 'quiet-controls')); const f = FEATURES.find(f => f.id === 'quiet-controls'); assert.equal(f.retired, true); assert.equal(f.steps.length, 4);
  const walked = (step, ...rows) => rows.map(([s, now]) => CONTROLS(step, s, now)), all = [
    ...walked(0, [{}], [{ tools: 1 }], [{ tools: 1, shut: 1 }], [{ tools: 1, shut: 1, chart: 1 }], [{ tools: 1, shut: 1, chart: 1, bond: 1 }], [{ tools: 1, shut: 1, chart: 1, bond: 1, door: 1 }]),
    ...walked(1, [{}], [{ walk: 1 }, { walking: true }], [{ walk: 1 }], [{ walk: 1, again: 1 }, { walking: true }], [{ walk: 1, again: 1 }], [{ walk: 1, again: 1, stick: 1 }]),
    ...walked(2, [{}], [{}, { walking: true }], [{ jetty: 1 }], [{ jetty: 1, nowhere: 1 }]), ...walked(3, [{}], [{ photo: 1 }], [{ photo: 1, hushed: 1 }])];
  assert.equal(new Set(all).size, all.length, 'every moment has something of its own to say'); assert.ok(all.every(t => t && !/undefined/.test(t)));
});
test('one tap is Astral Bloom’s tap once: its two partials, its breath of noise, its room, a little different each time; and Sounds off means none at all', async () => {
  const tones = [], breaths = [], gains = [], links = [], code = read('../src/platform/audio.js'), param = at => ({ value: 0, at: [], setValueAtTime(v) { this.at.push(v); }, linearRampToValueAtTime(v, t) { this.at.push([v, +t.toFixed(4)]); }, exponentialRampToValueAtTime(v, t) { this.at.push([v, +t.toFixed(4)]); }, setTargetAtTime(v) { this.value = v; }, cancelScheduledValues() {} });
  class Ctx {
    constructor() { this.state = 'running'; this.currentTime = 0; this.sampleRate = 100; this.destination = {}; } resume() { return Promise.resolve(); } close() {}
    node(kind, more = {}) { const n = { kind, connect: to => { links.push([n, to]); }, disconnect() {}, start() {}, stop() {}, ...Object.fromEntries(['gain', 'frequency', 'Q', 'delayTime', 'threshold', 'ratio', 'detune', 'pan', 'playbackRate'].map(k => [k, param()])), ...more }; return n; }
    createBuffer(c, len) { return { len, getChannelData: () => new Float32Array(len) }; }
    createGain() { const g = this.node('gain'); gains.push(g); return g; } createOscillator() { const o = this.node('osc', { start: () => tones.push(o) }); return o; } createBufferSource() { const b = this.node('noise', { start: () => breaths.push(b) }); return b; }
    createConvolver() { return this.node('room'); } createBiquadFilter() { return this.node('filter'); } createDelay() { return this.node('delay'); } createDynamicsCompressor() { return this.node('comp'); } createChannelMerger() { return this.node('merge'); } createStereoPanner() { return this.node('pan'); }
  }
  globalThis.window = { AudioContext: Ctx, __asset: () => Promise.reject(new Error('the tap needs nothing fetched')) }; globalThis.document ??= Object.assign(new EventTarget(), { hidden: false });
  const { createAudio } = await import('../src/platform/audio.js'), audio = createAudio(); audio.set('music', false); audio.start();
  const from = n => links.filter(l => l[0] === n).map(l => l[1]), clear = () => { tones.length = breaths.length = 0; }; clear(); audio.play('path');
  assert.equal(tones.length, 2); assert.equal(breaths.length, 1); const [low, high] = tones.map(o => o.frequency.value); assert.ok(low >= 560 && low < 650, `${low}`); assert.ok(Math.abs(high / low - 2.6) < 1e-9);
  assert.deepEqual(tones.map(o => from(o)[0].gain.value), [1, 0.22]); const env = from(from(low && tones[0])[0])[0]; assert.deepEqual(env.gain.at, [0, [0.09, 0.005], [0.0001, 0.14]]);
  const band = from(breaths[0])[0]; assert.deepEqual([band.type, band.frequency.value, band.Q.value], ['bandpass', 1600, 1.2]); assert.deepEqual(from(band)[0].gain.at, [0, [0.03, 0.004], [0.0001, 0.025]]);
  const bus = from(env)[0], out = from(bus), room = out.find(n => n.kind === 'room'); assert.ok(room, 'and it has the room'); assert.equal(from(room)[0].gain.value, 0.32); assert.ok(Math.abs(bus.gain.value - 0.55 * 0.75 * 3) < 1e-9);
  const pitches = new Set(); for (let i = 0; i < 20; i++) { clear(); audio.play('path'); assert.equal(tones.length, 2); pitches.add(tones[0].frequency.value); } assert.ok(pitches.size > 10, 'never quite the same twice');
  const way = out.find(n => n.kind === 'gain'); clear(); audio.set('sounds', false); audio.play('path'); assert.equal(tones.length + breaths.length, 0); assert.equal(way.gain.value, 0, 'and the room goes quiet too');
  audio.mode('faraway'); audio.set('sounds', true); audio.mode('garden'); assert.equal(way.gain.value, 1, 'turned back on from far away'); clear(); audio.play('path'); assert.equal(tones.length, 2); audio.close();
  assert.doesNotMatch(read('../build.mjs'), /path-tap/, 'the recorded one no longer ships'); assert.match(code, /path: k => pathTap\(k\)/);
});
