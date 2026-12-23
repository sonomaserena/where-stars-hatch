// The real page at phone size, buttons and all: node phone.cjs out.png [url]. Taps Hop up close and checks it steps back first.
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const [out, url = 'file://' + path.join(__dirname, 'dist/index.html')] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const run = async (w, h, steps) => { const pg = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: true }); pg.on('pageerror', e => console.log('ERR', e.message)); pg.on('console', m => m.type() === 'error' && console.log(m.text().slice(0, 400)));
    await pg.goto(url); await pg.waitForFunction(() => /still|nobody/.test(document.getElementById('note').textContent), null, { timeout: 90000 }); const ims = [];
    for (const s of steps) { if (s.tap) await pg.click(s.tap); if (s.until) await pg.waitForFunction(t => document.getElementById('note').textContent.includes(t), s.until, { timeout: 40000 }); await pg.waitForTimeout(s.ms || 400); ims.push((await pg.screenshot()).toString('base64')); const r = await pg.evaluate(() => ({ note: document.getElementById('note').textContent, view: document.querySelector('[data-v][aria-pressed=true]').textContent, off: [...document.querySelectorAll('button')].filter(e => { const q = e.getBoundingClientRect(); return q.left < 0 || q.right > innerWidth || q.bottom > innerHeight || q.height < 44; }).length })); console.log(w, s.tap || 'open', JSON.stringify(r)); }
    await pg.close(); return ims; };
  const all = (await Promise.all([run(390, 844, [{}, { tap: '[data-m=first]' }, { tap: '[data-m=now]' }, { tap: '#hop', until: 'Off it goes' }, { tap: '[data-w=dusk]' }, { tap: '[data-v=game]' }]), run(320, 568, [{ tap: '[data-w=night]' }])])).flat();
  const s = await b.newPage({ viewport: { width: 390 * all.length, height: 844 } }); await s.setContent('<style>body{margin:0;display:flex}img{height:844px}</style>' + all.map(i => `<img src="data:image/png;base64,${i}">`).join('')); await s.waitForTimeout(300); await s.screenshot({ path: out }); await b.close();
})();
