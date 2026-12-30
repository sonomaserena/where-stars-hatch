// Photographs the hair and clothes the dressing tray offers, for its cards: every head front and back, every outfit front, always in the same light and
// from the same place. One browser, one nook, one change after another. Slow without a graphics card.
//   node build.mjs --host && node tools/snap-dressing.mjs
// Or the Test room's whole Getting dressed, with motion on: each tick against what the doll really has on, the pat and the glance, a reload, one evening, and an older garden's offer.
//   node build.mjs --host && node tools/snap-dressing.mjs <folder for pictures> --look
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, normalize } from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright'), [out, only] = process.argv.slice(2), dir = 'assets/dressing/', t0 = Date.now(), log = (...x) => console.log(((Date.now() - t0) / 1000).toFixed(0) + 's', ...x);
const type = { html: 'text/html', js: 'text/javascript', json: 'application/json', webp: 'image/webp' };
const server = createServer((q, s) => { const f = join('dist-host', normalize(new URL(q.url, 'http://x').pathname).replace(/^\/$/, '/index.html')); if (!existsSync(f)) return s.writeHead(404).end(); s.writeHead(200, { 'content-type': type[f.split('.').pop()] || 'application/octet-stream' }).end(readFileSync(f)); });
await new Promise(r => server.listen(0, '127.0.0.1', r)); mkdirSync(dir, { recursive: true });
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] }), page = await browser.newPage({ viewport: { width: 390, height: 664 }, reducedMotion: only === '--look' ? 'no-preference' : 'reduce' });
page.on('pageerror', e => log('PAGE ERROR', e.message)); page.on('requestfailed', r => log('REQUEST FAILED', new URL(r.url()).host)); page.on('response', r => r.status() >= 400 && log(r.status(), new URL(r.url()).pathname));
page.setDefaultTimeout(400000);
if (only !== '--look') {
  await page.goto(`http://127.0.0.1:${server.address().port}/?snap=dressing&skin=brown&hair=buns&haircolour=dark-brown`); log('page');
  await page.waitForFunction(() => window.__wsh?.nook?.phase === 'dressing', null, { polling: 1000 }); log('nook open');
  const wear = look => page.evaluate(look => __wsh.nook.choose(look), look), snap = (name, how) => page.evaluate(async how => { const i = new Image(); i.src = __wsh.nook.portrait(320, how); await i.decode(); const c = document.createElement('canvas'); c.width = c.height = 160; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, 160, 160); return c.toDataURL('image/webp', 0.84); }, how).then(u => { writeFileSync(dir + name + '.webp', Buffer.from(u.split(',')[1], 'base64')); log(name); });
  const { HAIR, OUTFITS } = await import('../src/core/you.js');
  for (const { key } of HAIR) { await wear({ hair: key }); await snap(`hair-${key}-front`, {}); await snap(`hair-${key}-back`, { back: true }); }
  await wear({ hair: 'crop' }); for (const { key } of OUTFITS) { await wear({ outfit: key }); await snap(`outfit-${key}-front`, { clothes: true }); }
} else {
  const { createStore } = await import('../src/core/save.js'), { tryoutGarden, cleanChoices } = await import('../src/core/tryout.js'), assert = (await import('node:assert/strict')).default;
  mkdirSync(out, { recursive: true }); const kept = {}, home = `http://127.0.0.1:${server.address().port}/`;
  { const { garden } = tryoutGarden(cleanChoices({ age: 'hatchling' })); delete garden.pretend; createStore({ get: k => kept[k] ?? null, set: (k, v) => { kept[k] = v; }, remove: k => delete kept[k] }).save(garden); }      // a made-up garden in the place a real one would be
  await page.addInitScript(k => { if (!localStorage.length) for (const x in k) localStorage.setItem(x, k[x]); }, kept);
  const untouched = async () => { for (const k in kept) assert.equal(await page.evaluate(k => localStorage.getItem(k), k), kept[k], 'the garden on the device was written to'); };
  const until = (f, arg) => page.waitForFunction(f, arg, { polling: 250 }), shot = async name => { await page.screenshot({ path: `${out}/${name}.png`, timeout: 400000 }); log('picture', name); };
  const tap = (name, role = 'button') => page.getByRole(role, { name, exact: true }).click(), card = key => page.locator(`#tray .choice[data-key="${key}"]`);
  // what the doll itself has: its own wool, clothes, skin and stitches, from what's drawn. The count of yarn in each style tells them apart
  const doll = () => page.evaluate(() => {
    const p = __wsh.parts.player, yarn = [], face = {}, walk = e => { if (!e.enabled) return; if (e.render) for (const m of e.render.meshInstances) { if (/^Hair /.test(e.name) && m.material.name === 'Hair yarn') yarn.push(m.mesh.primitive[0].count); if (['Freckles', 'Beauty mark'].includes(e.name)) face[e.name] = m.mesh.primitive[0].count / 90; } e.children.forEach(walk); };
    walk(p.root); return { hair: p.style, outfit: p.dressed, skin: p.skinKey, yarn: yarn.join(), face, on: __wsh.nook.wearing, saved: __wsh.dressing.state?.look };
  });
  const wool = {}, { dots } = await import('../src/render/player-face.js');
  async function agree(when) {
    const d = await doll(), ticks = await page.$$eval('#tray .choice[aria-checked=true]', l => l.map(b => b.dataset.key));
    for (const k of ['hair', 'outfit', 'skin']) assert.equal(d[k], d.on[k], `${when}: ${k}`); for (const k in d.on) assert.equal(d.saved[k], d.on[k], `${when}: saved ${k}`);
    wool[d.hair] ??= d.yarn; assert.equal(wool[d.hair], d.yarn, `${when}: that isn't ${d.hair}`); assert.equal(new Set(Object.values(wool)).size, Object.keys(wool).length, `${when}: two styles with the same wool`);
    assert.deepEqual([d.face.Freckles || 0, d.face['Beauty mark'] || 0], [dots(d.on.freckles).length, dots(d.on.beautyMark).length], `${when}: the face`);
    assert.ok(ticks.length <= 1 && ticks.every(t => Object.values(d.on).includes(t)), `${when}: ticked ${ticks}, wearing ${JSON.stringify(d.on)}`); log('the tick and the doll agree:', when, '·', ticks[0] || 'its tick is on another page', '·', d.hair, d.outfit, d.skin, d.on.freckles, d.on.beautyMark); return d;
  }
  // all the way there: how much of the arm the pat or the glance has
  const watch = () => page.evaluate(() => { const p = __wsh.parts.player, hold = p.hold; p.hold = (arm, k) => { window.__held = k; hold(arm, k); }; }), gesture = async kind => { await page.waitForFunction(kind => __wsh.nook.doing === kind && window.__held > 0.99, kind, { timeout: 40000 }); };
  const show = async key => { for (let i = 0; i < 3 && !await card(key).count(); i++) await page.getByRole('button', { name: /^Next/ }).click(); if (!await card(key).count()) { for (let i = 0; i < 3 && !await card(key).count(); i++) await page.getByRole('button', { name: /^Previous/ }).click(); } };
  const ticked = key => until(k => document.querySelector(`#tray .choice[data-key="${k}"]`)?.getAttribute('aria-checked') === 'true', key), dressed = () => until(() => window.__wsh?.nook?.phase === 'dressing' && document.querySelector('#tray .choice'));
  await page.goto(home); await until(() => document.querySelector('#testroom-title') && !document.querySelector('#testroom-title').hidden); await page.click('#testroom-title'); await page.click('#testroom-feature'); await dressed(); log('in, from the Test room');
  await watch(); await agree('coming in'); await shot('first');
  await tap('Hide'); await tap('Hair', 'tab'); await show('afro'); await card('afro').click(); await ticked('afro'); await agree('a tap'); await gesture('pat'); await shot('pat');
  // a page turned while hair is on its way
  let release; const held = new Promise(r => { release = r; }); await page.route(/player-hair-braids\./, async r => { await held; await r.continue(); });
  await show('braids'); await card('braids').click(); assert.equal(await card('braids').getAttribute('aria-checked'), 'false'); await agree('while braids are on their way'); await page.getByRole('button', { name: /^(Next|Previous): (?!no more)/ }).first().click(); await agree('a page turned meanwhile');
  release(); await until(() => __wsh.nook.wearing.hair === 'braids' && !__wsh.nook.waiting); await show('braids'); await ticked('braids'); await agree('and once they came');
  // one that never comes
  await page.route(/player-hair-locs\./, r => r.abort()); await show('locs'); await card('locs').click(); await page.locator('#tray .word p', { hasText: 'That one didn’t come' }).waitFor(); assert.equal((await agree('one that never came')).hair, 'braids'); await page.unroute(/player-hair-locs\./);
  const before = (await doll()).on; await tap('Surprise me'); await until(b => JSON.stringify(__wsh.nook.wearing) !== b && !__wsh.nook.waiting && document.querySelector('#tray [aria-busy=true]') === null, JSON.stringify(before)); await agree('Surprise me');
  await tap('Undo'); await until(b => JSON.stringify(__wsh.nook.wearing) === b && !__wsh.nook.waiting, JSON.stringify(before)); await agree('Undo');
  await tap('Clothes', 'tab'); await show('star-hoodie'); await card('star-hoodie').click(); await ticked('star-hoodie'); await gesture('glance'); await shot('glance'); const chosen = (await agree('the hoodie')).on;
  await untouched(); await page.reload(); await dressed(); assert.deepEqual((await agree('after a reload')).on, chosen); assert.equal(await page.getAttribute('#tray [role=tab][aria-selected=true]', 'id'), 'tray-clothes');
  await page.evaluate(() => { const b = document.querySelector('#tray .go'); b.click(); b.click(); }); await until(() => __wsh.nook.phase === 'gone' && __wsh.T.firstFrame); log('the evening');
  await until(() => document.body.textContent.includes('evening started') || document.body.textContent.includes('evenings started')); log(await page.evaluate(() => document.body.innerText.match(/[^\n]*evenings? started[^\n]*/)[0]));
  { const d = await page.evaluate(() => [__wsh.wearing(), !!document.getElementById('tray'), !!document.getElementById('dress-tests'), document.querySelectorAll('canvas#scene').length, __wsh.errors, __wsh.audio.info().playing]); log(JSON.stringify(d)); for (const k of ['hair', 'outfit', 'skin']) assert.equal(d[0][k], chosen[k]); assert.deepEqual([d[1], d[2], d[3], d[4]], [false, false, 1, []]); } await untouched();
  // an older garden: the offer beside Continue
  await page.evaluate(() => { for (const k of Object.keys(sessionStorage)) if (k.startsWith('wsh.garden')) sessionStorage.removeItem(k); sessionStorage.setItem('wsh-testroom', JSON.stringify({ ...JSON.parse(sessionStorage.getItem('wsh-testroom')), dressing: 'older', age: 'hatchling' })); }); await page.reload();
  await page.getByRole('button', { name: 'Get dressed' }).waitFor(); assert.ok(await page.locator('#return').isVisible(), 'no Continue'); await shot('older'); await tap('Get dressed'); await dressed(); await agree('an older garden, dressed for the first time');
  await page.getByRole('button', { name: 'Test', exact: true }).click({ timeout: 3000 }).catch(() => {}); await page.getByLabel('Compare').selectOption({ label: 'Back to my garden' }); await until(() => !sessionStorage.getItem('wsh-testroom') && document.querySelector('#testroom-title')); assert.equal(await page.evaluate(() => Object.keys(sessionStorage).filter(k => k.startsWith('wsh.garden')).length), 0); await untouched(); log('home, and the garden on the device is as it was');
}
await browser.close(); server.close(); log('done');
