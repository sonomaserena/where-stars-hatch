// Clipboard handling (src/clipboard.js) against a stand-in for WebKit's rule: a clipboard call is allowed only
// while the tap is being handled. The tap ends when the click handler returns, so anything after an await is late.
// Run: node --test concept-art/studio/test/clipboard.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { copyToClipboard } from '../src/clipboard.js';

function webkit({ clipboardItem = true } = {}) {
  const env = { active: false, written: null, legacyTried: 0 };
  const allowed = () => env.active;
  env.navigator = { clipboard: {
    writeText: (t) => (allowed() ? ((env.written = t), Promise.resolve()) : Promise.reject(Object.assign(Error('not allowed'), { name: 'NotAllowedError' }))),
    write: (items) => {
      if (!allowed()) return Promise.reject(Object.assign(Error('not allowed'), { name: 'NotAllowedError' }));
      return Promise.resolve(items[0].data['text/plain']).then((b) => b.text()).then((t) => { env.written = t; });
    },
  } };
  if (clipboardItem) env.ClipboardItem = class { constructor(data) { this.data = data; } };
  env.document = { body: { appendChild() {} }, createElement: () => ({ setAttribute() {}, style: {}, select() {}, setSelectionRange() {}, remove() {} }),
    execCommand: () => { env.legacyTried++; return allowed(); } };
  // A tap: the handler runs synchronously with permission, then the tap is over.
  env.tap = (handler) => { env.active = true; try { return handler(); } finally { env.active = false; } };
  return env;
}
const later = (text, ms = 5) => new Promise((r) => setTimeout(() => r(text), ms));
const REQUEST = 'Please write a Where Stars Hatch panel guide…\n'.repeat(400) + '# The plan, in full';

test('the old Copy guide request failed: awaiting a fetch before copying loses the tap', async () => {
  const env = webkit();
  const old = async () => { const t = await later(REQUEST); return copyToClipboard(t, env); };
  const r = await env.tap(old);
  assert.equal(r.ok, false);
  assert.equal(env.written, null);
  assert.equal(r.text, REQUEST, 'the text comes back so the viewer can show it');
});

test('text that is ready copies inside the tap', async () => {
  const env = webkit();
  const r = await env.tap(() => copyToClipboard('Copy prompt text', env));
  assert.equal(r.ok, true);
  assert.equal(env.written, 'Copy prompt text');
});

test('text still being fetched copies whole through a ClipboardItem handed over inside the tap', async () => {
  const env = webkit();
  const r = await env.tap(() => copyToClipboard(later(REQUEST), env));
  assert.equal(r.ok, true);
  assert.equal(env.written, REQUEST);
  assert.equal(env.written.length, REQUEST.length);
});

test('without ClipboardItem a late copy is refused and the full text is returned for the viewer', async () => {
  const env = webkit({ clipboardItem: false });
  const r = await env.tap(() => copyToClipboard(later(REQUEST), env));
  assert.equal(r.ok, false);
  assert.equal(env.legacyTried, 1);
  assert.equal(r.text, REQUEST);
});

test('a failed fetch is reported, not shown as copied', async () => {
  const env = webkit();
  const r = await env.tap(() => copyToClipboard(Promise.reject(Error('offline')), env));
  assert.equal(r.ok, false);
  assert.equal(r.text, null);
  assert.match(r.error.message, /offline/);
});
