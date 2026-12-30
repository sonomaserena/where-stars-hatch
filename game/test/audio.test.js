// The music has to survive an iPhone: sound only starts inside a finished touch, and a call or another app can take it away.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

let touching = false, made = null;
const param = () => new Proxy({ value: 0 }, { get: (o, k) => (k in o ? o[k] : () => {}) });
const node = () => new Proxy({ connect() {}, start() {}, stop() {}, getChannelData: () => new Float32Array(60) }, { get: (o, k) => (k in o ? o[k] : (o[k] = param())), set: () => true });
class PhoneAudio {
  constructor() { this.state = 'suspended'; this.currentTime = 0; this.sampleRate = 10; this.asked = 0; made = this; return new Proxy(this, { get: (o, k) => (k in o ? (typeof o[k] === 'function' ? o[k].bind(o) : o[k]) : /^create/.test(k) ? node : undefined) }); }
  async resume() { this.asked++; if (!touching) return new Promise(() => {}); this.state = 'running'; }   // out of a touch, Safari leaves the promise hanging
  async suspend() { this.state = 'suspended'; }
}
globalThis.window = { AudioContext: PhoneAudio };
const page = globalThis.document = Object.assign(new EventTarget(), { hidden: false });
const { createAudio } = await import('../src/platform/audio.js');
const touch = () => { page.dispatchEvent(new Event('pointerdown')); touching = true; page.dispatchEvent(new Event('touchend')); page.dispatchEvent(new Event('click')); touching = false; };

test('music asked for before a touch starts with the first one, in the Test room too', async () => {
  const audio = createAudio(); audio.start(); assert.notEqual(audio.info().state, 'running'); touch(); await 0;
  assert.equal(audio.info().state, 'running'); assert.equal(audio.info().playing, true);
  made.state = 'interrupted'; audio.resume(); await 0; assert.equal(audio.info().state, 'interrupted', 'a call took it, and coming back to the page is not a touch');
  touch(); await 0; assert.equal(audio.info().state, 'running', 'the next touch brings it back');
  const asked = made.asked; touch(); assert.equal(made.asked, asked, 'and it is left alone while it plays');
  audio.close();
});
test('Safari keeps Garden voices audible with Music off, including a saved quiet start', () => {
  const session = { type: 'auto' }, was = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  Object.defineProperty(globalThis, 'navigator', { value: { audioSession: session }, configurable: true });
  const audio = createAudio();
  try {
    audio.set('music', false);
    audio.set('sounds', false);
    audio.start();
    assert.equal(session.type, 'playback', 'only Voices is enabled at startup');
    audio.set('voices', false);
    assert.equal(session.type, 'ambient');
    audio.set('voices', true);
    assert.equal(session.type, 'playback');
    audio.set('music', true);
    audio.set('music', false);
    assert.equal(session.type, 'playback', 'toggling Music leaves Voices on');
    audio.set('sounds', true);
    audio.set('voices', false);
    assert.equal(session.type, 'ambient', 'effects alone retain the Garden silent-switch behavior');
    audio.set('music', true);
    assert.equal(session.type, 'playback');
  } finally {
    audio.close();
    if (was) Object.defineProperty(globalThis, 'navigator', was); else delete globalThis.navigator;
  }
});
test('Planet has music of its own to turn off, and what is left still plays on a phone set to silent (D-141)', () => {
  const session = { type: 'auto' }, was = Object.getOwnPropertyDescriptor(globalThis, 'navigator'); Object.defineProperty(globalThis, 'navigator', { value: { audioSession: session }, configurable: true }); globalThis.window.__asset = async () => { throw new Error('none here'); };
  const audio = createAudio(); audio.start(); touch(); assert.equal(audio.farMusic, true); audio.mode('faraway'); assert.equal(audio.ambienceInfo('far-music').want, true);
  audio.set('farMusic', false); assert.equal(audio.farMusic, false); assert.equal(session.type, 'playback', 'space is still playing'); audio.set('sounds', false); audio.set('voices', false); assert.equal(session.type, 'ambient', 'nothing is');
  audio.mode('garden'); assert.equal(session.type, 'playback', 'the garden’s own Music was never touched'); assert.equal(audio.ambienceInfo('far-music').want, false); assert.equal(audio.once('star'), false, 'nobody hears a star from the garden'); audio.close();
  const quiet = createAudio(); quiet.set('music', false); assert.equal(quiet.farMusic, false, 'until it is touched, it follows Music'); quiet.set('farMusic', true); assert.equal(quiet.farMusic, true); quiet.close(); if (was) Object.defineProperty(globalThis, 'navigator', was); else delete globalThis.navigator;
});
test('it stays quiet until something asks for sound', () => { made = null; const audio = createAudio(); touch(); assert.equal(made, null); audio.close(); });
test('getting dressed has no music of its own yet, and nothing stands in for it (AUD-003)', () => {
  const code = readFileSync(new URL('../src/platform/audio.js', import.meta.url), 'utf8'), cue = JSON.parse(readFileSync(new URL('../../design/audio-register.json', import.meta.url), 'utf8'));
  assert.match(code, /if \(!on\.music \|\| mode === 'dressing'\) return;/); assert.match(JSON.stringify(cue).match(/\{[^{}]*AUD-003[^{}]*/)[0], /pending-verification/);
});
