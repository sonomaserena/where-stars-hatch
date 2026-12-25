// The page as a phone sees it: every button big enough, nothing off screen, no errors. node phone.cjs OUT_DIR drawer|hair|cloths|birdsong|trees|sky|nest|moments [url]
// Eight parts that don't need each other, so they can run side by side.
const http = require('http'), fs = require('fs'), path = require('path'), { chromium, devices } = require('playwright'); const out = process.argv[2], PART = process.argv[3], D = path.join(__dirname, 'dist'), T = { html: 'text/html', js: 'text/javascript', wasm: 'application/wasm', jpg: 'image/jpeg', webp: 'image/webp' };
(async () => {
  const s = http.createServer((q, r) => { let f = path.join(D, new URL(q.url, 'http://x').pathname); if (f.endsWith('/')) f += 'index.html'; if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(D, 'index.html'); r.writeHead(200, { 'Content-Type': T[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), c = await b.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1 }), p = await c.newPage(), bad = [];
  p.on('pageerror', e => bad.push('error: ' + e)); p.on('console', m => m.type() === 'error' && bad.push('console: ' + m.text().slice(0, 300)));
  await p.goto(process.argv[4] || `http://127.0.0.1:${s.address().port}/`); await p.waitForFunction('window.READY', null, { timeout: 60000 }); fs.mkdirSync(out, { recursive: true });
  const snap = async n => { await p.waitForTimeout(1500); await p.screenshot({ path: `${out}/${n}.png` }); }, press = q => p.locator(q).first().click({ timeout: 15000 });
  const fits = async () => bad.push(...await p.evaluate(() => [...document.querySelectorAll('button')].filter(e => e.offsetParent).flatMap(e => { const r = e.getBoundingClientRect(), q = e.parentElement.getBoundingClientRect(), cut = r.bottom > q.bottom + 1 || r.top < q.top - 1; return cut || r.height < 43.5 || r.width < 43.5 ? [(cut ? 'cut off: ' : 'too small: ') + (e.textContent || e.getAttribute('aria-label'))] : []; })));      // all at once: asking about them one by one took a minute
  if (PART === 'drawer') {
    await snap('1-open'); await press('#drawer'); await press('[data-tone="#895537"]'); await press('[data-season=winter]'); await press('#face'); await fits(); await snap('2-drawer');
    for (const q of ['[data-season=spring]', '[data-season=autumn]', '[data-season=summer]', '#evening']) { await press(q); if (await p.locator(q).getAttribute('aria-pressed') !== 'true') bad.push(q + ' did not stay pressed'); }
    await p.locator('#fuzz').evaluate(e => { e.value = 1; e.dispatchEvent(new Event('input', { bubbles: true })); }); if (await p.locator('#fuzzV').textContent() !== '1.00') bad.push('the fuzz slider did nothing');
    if (await p.locator('#hers').isVisible()) bad.push('her light is offered when she is away');
  } else if (PART === 'sky') {
    if (await p.locator('#worlds').isVisible()) bad.push('planets are offered before anyone asks for them'); await press('[data-view=sky]'); if (await p.locator('#worlds button').count() !== 12) bad.push('there should be eight planets, the Moon, the astronaut, the stars and all of them'); await fits(); await snap('9-planets');
    for (const id of ['saturn', 'pluto', 'moon', 'astronaut', 'stars']) { await press(`[data-planet=${id}]`); await p.waitForFunction(id => document.querySelector(`[data-planet=${id}]`).getAttribute('aria-pressed') === 'true', id, { timeout: 20000 }); await snap('9-' + id); } await press('[data-view=doll]'); if (await p.locator('#worlds').isVisible()) bad.push('planets are still offered beside the doll');
  } else if (PART === 'trees') {
    if (await p.locator('#plants').isVisible()) bad.push('trees are offered before anyone asks for them');
    await press('[data-view=trees]'); await press('[data-season=autumn]'); if (await p.locator('[data-season=autumn]').getAttribute('aria-pressed') !== 'true') bad.push('autumn did not stay pressed'); await press('[data-season=spring]'); for (const id of ['cloudblossom', 'willow', 'mitten', 'nightcap', 'bushes']) { await press(`[data-plant=${id}]`); await p.waitForFunction('window.TREE > 5000', null, { timeout: 20000 }); await snap('6-' + id); }
    await press('[data-plant=whispering]'); await press('[data-season=winter]'); await press('#evening'); await p.waitForFunction(`document.querySelector('[data-plant=whispering]').getAttribute('aria-pressed') === 'true'`, null, { timeout: 20000 }); await snap('6-snowy'); await press('#lamps'); if (await p.locator('#lamps').getAttribute('aria-pressed') !== 'false') bad.push('the lanterns did not go out');
    await fits(); await snap('6-lamps-off'); await press('[data-view=doll]'); if (await p.locator('#plants').isVisible()) bad.push('trees are still offered beside the doll'); if (await p.locator('#lamps').isVisible()) bad.push('lanterns are offered where there are none');
  } else if (PART === 'nest') {
    if (await p.locator('#nest').isVisible()) bad.push('the Nest is offered before anyone asks for it'); await press('[data-view=nest]'); const held = q => p.waitForFunction(q => document.querySelector(q).getAttribute('aria-pressed') === 'true', q, { timeout: 30000 }); await held('[data-view=nest]'); await p.waitForFunction('window.NEST > 50000', null, { timeout: 20000 }); await snap('7-nest'); if (await p.locator('#evening').isVisible()) bad.push('the evening button is offered at the Nest, which has moments of its own');
    await press('#strandAdd'); if (await p.locator('#strandNew').getAttribute('aria-pressed') !== 'false') bad.push('a strand did not go in'); await press('#strandAll'); await held('#strandAll'); if (!await p.locator('#strandAdd').isDisabled()) bad.push('there is room for a strand on a full roof'); await press('#beside'); await held('#beside'); await fits(); await snap('7-beside'); await press('[data-view=doll]'); if (await p.locator('#nest').isVisible()) bad.push('the Nest is still offered beside the doll');
  } else if (PART === 'moments') {
    const held = q => p.waitForFunction(q => document.querySelector(q).getAttribute('aria-pressed') === 'true', q, { timeout: 30000 }); await press('[data-view=nest]'); await held('[data-view=nest]'); await press('#beside'); await held('#beside');
    for (const id of ['rain', 'asked', 'open', 'out']) { await press(`[data-moment=${id}]`); await held(`[data-moment=${id}]`); } if (await p.locator('#beside').getAttribute('aria-pressed') !== 'false') bad.push("she can't be at the telescope and by the door"); await snap('7-out'); await press('[data-season=winter]'); await held('[data-season=winter]'); await press('[data-moment=house]'); await snap('7-winter');
  } else if (PART === 'cloths') {
    await press('[data-view=cloths]'); await p.waitForFunction(`document.querySelector('[data-view=cloths]').getAttribute('aria-pressed') === 'true'`, null, { timeout: 30000 }); await snap('4-cloths');
  } else if (PART === 'hair') {
    await press('#drawer'); await press('[data-view=doll]');
    if (await p.locator('#dyes').isVisible()) bad.push('hair colours are offered for the old yarn');
    for (const id of ['COILS_TIGHT', 'CURLS_DEFINED', 'BRAIDS', 'LOCS_TWISTS']) { const q = `[data-hair=MAT_HAIR_${id}]`; await press(q); await p.waitForFunction(q => document.querySelector(q).getAttribute('aria-pressed') === 'true', q, { timeout: 30000 }); }
    await press('[data-dye="#574a45"]'); await fits(); await snap('5-hair');
  } else {
    await press('[data-view=birdsong]'); await p.waitForFunction(`document.querySelector('[data-view=birdsong]').getAttribute('aria-pressed') === 'true'`, null, { timeout: 30000 }); await press('#drawer'); await press('#hers'); await fits(); await snap('3-birdsong');
  }
  if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)) bad.push('the page scrolls sideways');
  console.log(bad.length ? bad.join('\n') : PART + ' on a phone: all good'); await b.close(); s.close(); process.exit(bad.length ? 1 : 0);
})().catch(e => { console.log(String(e).slice(0, 900)); process.exit(1); });
