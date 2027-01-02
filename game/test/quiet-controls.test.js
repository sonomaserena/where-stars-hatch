// The calmer garden (D-197, build plan 2.22): what's always on the page, what's in the toolbox, the one soft tap, and the checklist that follows along.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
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
test('the checklist is the one outstanding, and its card follows what has been tried', () => {
  assert.deepEqual(ACTIVE_FEATURES.map(f => f.id), ['quiet-controls']); const f = FEATURES.find(f => f.id === 'quiet-controls'); assert.equal(f.steps.length, 4);
  const walked = (step, ...rows) => rows.map(([s, now]) => CONTROLS(step, s, now)), all = [
    ...walked(0, [{}], [{ tools: 1 }], [{ tools: 1, shut: 1 }], [{ tools: 1, shut: 1, chart: 1 }], [{ tools: 1, shut: 1, chart: 1, bond: 1 }], [{ tools: 1, shut: 1, chart: 1, bond: 1, door: 1 }]),
    ...walked(1, [{}], [{ walk: 1 }, { walking: true }], [{ walk: 1 }], [{ walk: 1, again: 1 }, { walking: true }], [{ walk: 1, again: 1 }], [{ walk: 1, again: 1, stick: 1 }]),
    ...walked(2, [{}], [{}, { walking: true }], [{ jetty: 1 }], [{ jetty: 1, nowhere: 1 }]), ...walked(3, [{}], [{ photo: 1 }], [{ photo: 1, hushed: 1 }])];
  assert.equal(new Set(all).size, all.length, 'every moment has something of its own to say'); assert.ok(all.every(t => t && !/undefined/.test(t)));
});
test('the soft tap is the recorded one, in both builds', () => {
  const build = read('../build.mjs'), [, file, sha] = build.match(/'path-tap': \['([^']+)', '([0-9a-f]{64})'\]/), bytes = readFileSync(new URL('../../assets/audio/' + file, import.meta.url));
  assert.equal(createHash('sha256').update(bytes).digest('hex'), sha); assert.ok(bytes.length < 8000); assert.match(build, /!CUES\.files\[key\]/);
});
test('one tap plays it once, a quick second takes over, and Sounds off means none at all', async () => {
  const played = [], stopped = [], param = () => new Proxy({ value: 0 }, { get: (o, k) => (k in o ? o[k] : () => {}) });
  const node = extra => new Proxy({ connect() {}, disconnect() {}, start() {}, stop() {}, getChannelData: () => new Float32Array(60), ...extra }, { get: (o, k) => (k in o ? o[k] : (o[k] = param())), set: (o, k, x) => { o[k] = x; return true; } });
  const tap = { tap: true }, asked = [];
  class Ctx { constructor() { this.state = 'running'; this.currentTime = 0; this.sampleRate = 10; return new Proxy(this, { get: (o, k) => (k in o ? (typeof o[k] === 'function' ? o[k].bind(o) : o[k]) : k === 'createBufferSource' ? () => { const s = node({ start() { if (s.buffer === tap) played.push(s); } }); return s; } : k === 'createGain' ? () => node({ gain: { value: 0, setTargetAtTime: to => { if (!to) stopped.push(1); }, cancelScheduledValues() {}, setValueCurveAtTime() {}, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} } }) : /^create/.test(k) ? () => node() : undefined) }); } async decodeAudioData() { return tap; } async resume() {} async suspend() {} }
  globalThis.window = { AudioContext: Ctx, __asset: async id => { asked.push(id); return { bytes: new Uint8Array(4) }; } }; globalThis.document ??= Object.assign(new EventTarget(), { hidden: false });
  const { createAudio } = await import('../src/platform/audio.js'), audio = createAudio(); audio.set('music', false); audio.start(); audio.play('path'); assert.equal(played.length, 0, 'not here yet: silence, never a late one');
  await new Promise(r => setTimeout(r, 20)); assert.deepEqual(asked.filter(a => a === 'path-tap'), ['path-tap']); audio.play('path'); assert.equal(played.length, 1); const before = stopped.length; audio.play('path'); assert.equal(played.length, 2); assert.ok(stopped.length > before, 'the first gives way');
  audio.set('sounds', false); audio.play('path'); assert.equal(played.length, 2); audio.set('sounds', true); audio.play('path'); assert.equal(played.length, 3); audio.close();
});
