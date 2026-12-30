// The dressing tray in a real browser without the garden: the true tray, nook and saving, with a stand-in for what's drawn. Under a minute.
//   node tools/check-tray.mjs [folder for pictures]
import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';

const { chromium } = createRequire(import.meta.url)('playwright'), out = process.argv[2];
const entry = `
import { createTray } from './src/app/tray.js'; import { createNook } from './src/app/nook.js'; import { createDressing } from './src/app/dressing.js';
const q = new URLSearchParams(location.search), key = 'pretend', state = { saves: true, slow: 0, fail: false, log: [], frames: [] };
const garden = JSON.parse(sessionStorage.getItem(key)) || { createdAt: 'x', birth: { a: { name: 'Wren' }, b: { name: 'Rowan' } }, charts: {}, dressing: q.get('legacy') ? undefined : { status: 'draft', tab: 'you', page: 0, look: { skin: 'medium', hair: 'buns', haircolour: 'honey', outfit: 'default', brow: 'arched', freckles: 'none', beautyMark: 'none', name: q.get('name') || 'Wren' } } };
const player = { skinKey: 'medium', set() {}, play() {}, live() {}, retint() {}, dyeHair() {}, applyFace() {}, bone: () => ({ pos: state.neck || [0, 0, 0] }), readyHair: async () => ({ wear: () => true, drop() {} }), readyOutfit: async () => ({ wear: () => true, drop() {} }) };
const scene = { open() {}, light() {}, pair() {}, dispose() {}, lit: true }, R = { nook: () => scene, room: { show() {}, light() {} }, air() {}, under() {}, setCamera(p, t) { state.neck = t; } };
const original = await (await fetch('/skin.bin')).arrayBuffer().then(b => new Uint8Array(b));
const tray = createTray({ words: () => Number(q.get('words')) || 1, exportCopy: async g => { state.copy = g; return q.get('nofile') ? JSON.stringify(g) : ''; }, pictures: async () => q.get('pictures') ? { 'hair-buns-front': '/nothing.webp' } : {} });
let step; const nook = createNook({ tray, open: async () => { if (state.fail || q.get('shut') && !state.tried) { state.tried = true; throw new Error('pretend: offline'); } return { R, player, house: { step() {}, lamps: [] }, stars: [], original, fetchFile: async () => { if (state.slow) await new Promise(r => setTimeout(r, state.slow)); if (state.fail) throw new Error('pretend: offline'); return new Uint8Array(1); } }; }, draw: f => { step = f; const go = () => { if (nook.phase === 'gone') return; step(1 / 60); requestAnimationFrame(go); }; go(); }, reduced: () => true, shadows: async () => {} });
const frame = nook.frame; nook.frame = r => { state.free = r; frame(r); };
const dressing = createDressing({ garden: () => garden, save: g => { if (state.saves) sessionStorage.setItem(key, JSON.stringify(g)); return { ok: state.saves }; }, lasting: () => !q.get('volatile'), begin: () => { state.log.push('begin'); nook.close(); return Promise.resolve(); }, view: nook.view });
nook.serve(dressing); tray.serve(nook, dressing); Object.assign(window, { state, nook, dressing, garden });
if (q.get('legacy')) { document.getElementById('return').hidden = false; dressing.invite(); } else { document.getElementById('title').hidden = true; dressing.enter('return'); }`;
const js = (await build({ stdin: { contents: entry, resolveDir: process.cwd() }, bundle: true, format: 'esm', write: false, target: ['safari16'], define: { HOST: '"web"', BUILD_ID: '"check"', TEST_ROOM: 'true' } })).outputFiles[0].text;
const html = readFileSync('index.html', 'utf8').replace(/<script[\s\S]*?<\/script>/g, '').replace(/<!--(CODE|EMBED)-->/g, '') + '<script type="module" src="/check.js"></script>', skin = readFileSync('../assets/residents/player-scalp-skin.bin', { flag: 'r' });
const browser = await chromium.launch(), problems = [];
async function open(size, query = '') {
  const context = await browser.newContext({ viewport: { width: size[0], height: size[1] }, hasTouch: true, reducedMotion: 'reduce' }), page = await context.newPage();
  page.on('pageerror', e => problems.push(`${size} ${query}: ${e.message}`));
  await page.route('**/*', r => { const p = new URL(r.request().url()).pathname; return p === '/' ? r.fulfill({ contentType: 'text/html', body: html }) : p === '/check.js' ? r.fulfill({ contentType: 'text/javascript', body: js }) : p === '/skin.bin' ? r.fulfill({ body: skin }) : r.fulfill({ status: 404 }); });
  await page.goto('http://tray.test/?' + query); await page.waitForFunction(free => free ? window.state?.free : window.state, !/legacy|shut/.test(query));
  return page;
}
const tap = (page, name, role = 'button') => page.getByRole(role, { name, exact: true }).click(), look = page => page.evaluate(() => dressing.state.look);
const sizes = [[320, 568], [390, 664], [390, 844], [844, 390], [834, 1194], [1194, 834], [1440, 900], [195, 332], [390, 844, 'words=1.6'], [390, 844, 'words=1.3'], [320, 568, 'words=1.6'], [844, 390, 'words=1.6']];
await Promise.all(sizes.map(async ([w, h, query = '']) => {
  const page = await open([w, h], query + '&name=Bartholomew-Featherstonehaugh of the Hill'), at = `${w}×${h} ${query}`;
  for (const tab of ['You', 'Hair', 'Clothes']) {
    await tap(page, tab, 'tab');
    const seen = await page.evaluate(() => { const box = e => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom, b.width, b.height]; }, live = [...document.querySelectorAll('#tray button')].filter(e => e.getClientRects().length), page = document.querySelector('#tray .page');
      return { small: live.filter(e => box(e)[4] < 47.5 || box(e)[5] < 47.5).map(e => e.textContent), wide: live.filter(e => box(e)[0] < -0.5 || box(e)[2] > innerWidth + 0.5 || e.scrollWidth > e.clientWidth + 1).map(e => e.textContent), page: box(page), scroll: page.scrollHeight > page.clientHeight + 1, free: state.free, go: box(document.querySelector('#tray .go')), high: innerHeight }; });
    assert.deepEqual([seen.small, seen.wide], [[], []], at + ' ' + tab); assert.ok(seen.free.h >= 100 && seen.free.w >= 190, at + ' leaves ' + JSON.stringify(seen.free)); assert.ok(seen.page[3] <= seen.high + 1, at + ' runs off');
    if (tab === 'You') { console.log(at.padEnd(24), await page.evaluate(() => document.querySelector('#tray').dataset.mode), 'stage', Math.round(seen.free.w) + '×' + Math.round(seen.free.h), seen.scroll ? 'scrolls' : ''); if (out) await page.screenshot({ path: `${out}/tray-${w}x${h}${query && '-' + query.replace('=', '')}.png` }); }
    if (!/1\.6/.test(query) && w > 200) assert.ok(seen.go[3] <= seen.high && !seen.scroll, at + ': I’m ready is out of sight');
  }
}));
{ // every choice, by tap and then by keyboard, and nothing else moves
  const page = await open([390, 844]); let n = 0;
  // every tick on the page is what's on the doll, never what was only asked for
  const honest = async when => assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll('#tray .choice[aria-checked=true]')].filter(b => !Object.values(nook.wearing).includes(b.dataset.key)).map(b => b.dataset.key)), [], 'a tick without the thing itself, after ' + when);
  for (const tab of ['You', 'Hair', 'Clothes']) { await tap(page, tab, 'tab'); for (;;) {
    for (const key of await page.$$eval('#tray .choice', l => l.map(b => b.dataset.key))) { await page.click(`#tray .choice[data-key="${key}"]`); await page.waitForSelector(`#tray .choice[data-key="${key}"][aria-checked=true]`); await honest('a tap on ' + key); n++; }
    const next = page.locator('#tray .turner > button').last(); if (await next.getAttribute('aria-disabled') === 'true') break; await next.click(); } }
  assert.equal(n, 8 + 6 + 5 + 4 + 13 + 9 + 7); assert.equal((await look(page)).name, 'Wren');
  await page.locator('#tray-clothes').focus(); await page.keyboard.press('ArrowRight'); assert.equal(await page.evaluate(() => document.activeElement.id), 'tray-you');
  for (;;) { await page.keyboard.press('Tab'); if (await page.evaluate(() => document.activeElement.classList.contains('choice'))) break; } await page.keyboard.press('Home'); await page.keyboard.press('ArrowRight'); await page.keyboard.press('Enter'); await page.waitForFunction(() => dressing.state.look.skin === 'light');
  const order = []; for (let i = 0; i < 8; i++) { await page.keyboard.press('Tab'); order.push(await page.evaluate(() => document.activeElement.getAttribute('aria-label') || document.activeElement.textContent)); }
  assert.deepEqual(order.map(x => x.replace(/ · .*/, '')), ['Show the back', 'Turn left', 'Closer', 'Turn right', 'Your name', 'Undo', 'Surprise me', 'I’m ready']);
  await tap(page, 'Undo'); await page.waitForFunction(() => dressing.state.look.skin !== 'light'); assert.equal(await page.getByRole('button', { name: 'Undo', exact: true }).getAttribute('aria-disabled'), 'true'); await honest('Undo');
  await page.evaluate(() => nook.choose({ skin: 'light-medium' })); assert.equal(await page.getAttribute('#tray .choice[aria-checked=true]', 'data-key'), 'light-medium', 'the tick lagged behind');
  // turning the page while hair is on its way keeps the hair, and the tick waits for it
  await tap(page, 'Hair', 'tab'); await page.evaluate(() => { state.slow = 400; }); await page.click('#tray .choice[data-key=afro]'); assert.equal(await page.getAttribute('#tray .choice[data-key=afro]', 'aria-checked'), 'false');
  await page.getByRole('button', { name: /^Next/ }).click(); await page.waitForFunction(() => dressing.state.look.hair === 'afro'); await honest('a page turned while hair loads');
  // one that can't be had
  await page.evaluate(() => { state.slow = 0; state.fail = true; }); await page.click('#tray .choice >> nth=0'); await page.locator('#tray .word p', { hasText: 'That one didn’t come' }).waitFor(); assert.equal((await look(page)).hair, 'afro'); await honest('one that didn’t come'); await page.evaluate(() => { state.fail = false; }); await tap(page, 'Try again'); await page.waitForFunction(() => dressing.state.look.hair !== 'afro'); assert.equal(await page.locator('#tray .word').isVisible(), false);
  // your name: blank, cancelled, kept, and long
  const kept = await look(page); await page.click('#tray .label'); await page.fill('#tray-name', '  '); await tap(page, 'Save'); assert.match(await page.textContent('#tray-wrong'), /stay Wren/); await page.keyboard.press('Escape'); assert.equal((await look(page)).name, 'Wren'); assert.ok(await page.evaluate(() => document.activeElement.classList.contains('label')));
  await page.click('#tray .label'); await page.fill('#tray-name', ' <b>Pip</b> '); await page.keyboard.press('Enter'); await page.waitForFunction(() => dressing.state.look.name === '<b>Pip</b>'); assert.deepEqual({ ...await look(page), name: 'Wren' }, kept); assert.equal(await page.locator('#tray .label b b').count(), 0);
  await tap(page, 'Show the back'); await page.locator('#tray .collar').waitFor(); await page.click('#tray .collar'); await page.fill('#tray-name', 'Wren'); await tap(page, 'Save'); await tap(page, 'Show the front'); await page.locator('#tray .collar').waitFor({ state: 'hidden' });
  // a full disk: try again, or take a copy that has the look that wasn't kept
  await page.evaluate(() => { state.saves = false; }); await tap(page, 'Surprise me'); await page.locator('#tray .word p', { hasText: 'That wasn’t kept' }).waitFor(); const now = await look(page); assert.equal(now.name, 'Wren'); await tap(page, 'Save a copy'); assert.deepEqual(await page.evaluate(() => state.copy.dressing.look), now); assert.notDeepEqual(await page.evaluate(() => garden.dressing.look), now);
  if (out) await page.screenshot({ path: `${out}/tray-not-kept.png` });
  await tap(page, 'I’m ready'); assert.deepEqual(await page.evaluate(() => state.log), []); await page.evaluate(() => { state.saves = true; }); await tap(page, 'Try again'); assert.deepEqual(await page.evaluate(() => garden.dressing.look), now); assert.equal(await page.locator('#tray .word').isVisible(), false);
  // the same page and the same look after a reload, and a new shape of screen keeps what you were looking at
  await tap(page, 'Hair', 'tab'); await page.getByRole('button', { name: /^Next/ }).click(); const first = () => page.getAttribute('#tray .choice', 'data-key'), was = await first(); await page.waitForTimeout(500); await page.reload(); await page.waitForFunction(() => window.state?.free); assert.equal(await first(), was); assert.deepEqual(await look(page), now);
  const part = await page.textContent('#tray h3'); await page.setViewportSize({ width: 320, height: 568 }); await page.waitForFunction(() => document.querySelector('#tray').dataset.mode === 'small'); assert.equal(await page.getAttribute('#tray .choices', 'aria-label'), part);
  await page.evaluate(() => { const b = document.querySelector('#tray .go'); b.click(); b.click(); }); await page.waitForFunction(() => state.log.length); assert.deepEqual(await page.evaluate(() => [state.log, garden.dressing.status, !!document.querySelector('#tray')]), [['begin'], 'ready', false]);
}
await Promise.all([
  (async () => { const page = await open([390, 664], 'volatile=1&nofile=1'); await page.locator('#tray .word p', { hasText: 'This viewer keeps nothing' }).waitFor(); await tap(page, 'Save a copy'); assert.match(await page.inputValue('#tray textarea'), /"Wren"/); await tap(page, 'Carry on'); await tap(page, 'I’m ready'); await tap(page, 'Play just this visit'); await page.waitForFunction(() => state.log[0] === 'begin'); })(),
  (async () => { const page = await open([390, 664], 'shut=1'); await tap(page, 'Try again'); await page.waitForFunction(() => window.state?.free); assert.ok(await page.getByRole('button', { name: 'I’m ready' }).isVisible()); })(),
  (async () => { const page = await open([390, 844], 'legacy=1'); if (out) await page.screenshot({ path: `${out}/tray-offer.png` }); await tap(page, 'No, thank you'); assert.deepEqual(await page.evaluate(() => [garden.dressing.status, !!document.querySelector('#ask-dress')]), ['skipped', false]); })(),
  (async () => { const page = await open([390, 844], 'legacy=1'); await page.evaluate(() => { state.saves = false; }); await tap(page, 'Get dressed'); await page.locator('#tray .word p', { hasText: 'nothing’s changed' }).waitFor(); await page.evaluate(() => { state.saves = true; }); await tap(page, 'Try again'); await page.waitForFunction(() => state.free); assert.equal((await look(page)).name, 'Wren'); })(),
  (async () => { const page = await open([390, 844], 'pictures=1'); await tap(page, 'Hair', 'tab'); await page.waitForFunction(() => document.querySelector('#tray .choice[data-key=buns] svg')); })(),
  (async () => { const page = await open([390, 664]); await page.click('#tray .label'); await page.setViewportSize({ width: 390, height: 330 }); await page.waitForTimeout(100); for (const name of ['Save', 'Cancel', 'I’m ready']) { const b = await page.getByRole('button', { name, exact: true }).boundingBox(); assert.ok(b.y + b.height <= 330, name + ' is under the keyboard'); } assert.ok((await page.locator('#tray .stage').boundingBox()).height > 110); if (out) await page.screenshot({ path: `${out}/tray-name.png` }); })(),
]);
await browser.close(); assert.deepEqual(problems, []); console.log('The tray passed.');
