// Photographs the hair and clothes the dressing tray offers, for its cards: every head front and back, every outfit front, always in the same light and
// from the same place. One browser, one nook, one change after another. Then the same nook is looked over with its tray. Slow without a graphics card.
//   node build.mjs --host && node tools/snap-dressing.mjs <folder for the look-over> [--look]     --look: only the look-over
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, normalize } from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright'), [out, only] = process.argv.slice(2), dir = 'assets/dressing/', t0 = Date.now(), log = (...x) => console.log(((Date.now() - t0) / 1000).toFixed(0) + 's', ...x);
const type = { html: 'text/html', js: 'text/javascript', json: 'application/json', webp: 'image/webp' };
const server = createServer((q, s) => { const f = join('dist-host', normalize(new URL(q.url, 'http://x').pathname).replace(/^\/$/, '/index.html')); if (!existsSync(f)) return s.writeHead(404).end(); s.writeHead(200, { 'content-type': type[f.split('.').pop()] || 'application/octet-stream' }).end(readFileSync(f)); });
await new Promise(r => server.listen(0, '127.0.0.1', r)); mkdirSync(dir, { recursive: true });
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] }), page = await browser.newPage({ viewport: { width: 390, height: 664 }, reducedMotion: 'reduce' });
page.on('pageerror', e => log('PAGE ERROR', e.message)); page.on('requestfailed', r => log('REQUEST FAILED', new URL(r.url()).host)); page.on('response', r => r.status() >= 400 && log(r.status(), new URL(r.url()).pathname));
page.setDefaultTimeout(400000);
await page.goto(`http://127.0.0.1:${server.address().port}/?snap=dressing&skin=brown&hair=buns&haircolour=dark-brown`); log('page');
await page.waitForFunction(() => window.__wsh?.nook?.phase === 'dressing', null, { polling: 1000 }); log('nook open');
const wear = look => page.evaluate(look => __wsh.nook.choose(look), look), snap = (name, how) => page.evaluate(async how => { const i = new Image(); i.src = __wsh.nook.portrait(320, how); await i.decode(); const c = document.createElement('canvas'); c.width = c.height = 160; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, 160, 160); return c.toDataURL('image/webp', 0.84); }, how).then(u => { writeFileSync(dir + name + '.webp', Buffer.from(u.split(',')[1], 'base64')); log(name); });
if (out) { mkdirSync(out, { recursive: true }); await page.screenshot({ path: out + '/first.png', timeout: 400000 }); log('first look'); }
if (only !== '--look') {
  const { HAIR, OUTFITS } = await import('../src/core/you.js');
  for (const { key } of HAIR) { await wear({ hair: key }); await snap(`hair-${key}-front`, {}); await snap(`hair-${key}-back`, { back: true }); }
  await wear({ hair: 'crop' }); for (const { key } of OUTFITS) { await wear({ outfit: key }); await snap(`outfit-${key}-front`, { clothes: true }); }
}
if (out) {
  const look = async (name, parts, near) => { log(name, 'on:', await wear(parts)); await page.evaluate(n => __wsh.nook.look(n), near); await page.waitForTimeout(1500); await page.screenshot({ path: `${out}/${name}.png`, timeout: 400000 }); log(name); };
  await look('deep-black-bridge', { skin: 'deep', hair: 'crop', haircolour: 'natural-black', outfit: 'default', brow: 'thick', freckles: 'bridge', beautyMark: 'mouth' }, 1);
  await look('deep-black-dense', { brow: 'tapered', freckles: 'dense', beautyMark: 'cheek' }, 1);
  await page.getByRole('tab', { name: 'Hair' }).click(); await page.getByRole('button', { name: 'Show the back' }).click(); await look('hair-back', { hair: 'puffs', haircolour: 'auburn' }, 0);
  await page.getByRole('tab', { name: 'Clothes' }).click(); await page.getByRole('button', { name: 'Show the front' }).click(); await look('clothes', { outfit: 'blue-jumpsuit' }, 0);
  const wearing = await page.evaluate(() => { document.querySelector('#tray .go').click(); return __wsh.dressing.state.look; });
  await page.waitForFunction(() => __wsh.nook.phase === 'gone' && __wsh.T.firstFrame, null, { polling: 500 }); log('the evening', JSON.stringify(await page.evaluate(() => [__wsh.wearing(), !!document.getElementById('tray'), __wsh.dressing.phase])), JSON.stringify(wearing));
  log('canvases', await page.evaluate(() => document.querySelectorAll('canvas#scene').length), 'errors', await page.evaluate(() => __wsh.errors));
}
await browser.close(); server.close(); log('done');
