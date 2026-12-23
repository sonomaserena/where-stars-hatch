// Pictures of the test page: node shots.cjs out.png columns width height '{"yaw":0}' ... Build first. Software drawing, so it says nothing about speed.
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const [out, cols, w, h, ...jobs] = process.argv.slice(2), W = +w, H = +h, b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ims = [], draw = async (first, step) => {      // several pages at once, each waiting for real frames
    const pg = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 }); pg.on('pageerror', e => console.log('ERR', e.message)); pg.on('console', m => /error|warning/.test(m.type()) && !/GPU stall/.test(m.text()) && console.log(m.text().slice(0, 900)));
    await pg.goto('file://' + path.join(__dirname, 'dist/test.html')); await pg.waitForFunction('window.FROG?.ready', null, { timeout: 120000 }); await pg.addStyleTag({ content: 'nav{display:none}' });
    for (let i = first; i < jobs.length; i += step) { await pg.evaluate(o => { FROG.shot(o); return new Promise(r => { let n = 4; const f = () => (n-- ? requestAnimationFrame(f) : r()); f(); }); }, JSON.parse(jobs[i])); ims[i] = (await pg.screenshot()).toString('base64'); }
    await pg.close();
  };
  const n = Math.min(3, jobs.length); await Promise.all(Array.from({ length: n }, (_, i) => draw(i, n)));
  const s = await b.newPage({ viewport: { width: W * +cols, height: H * Math.ceil(ims.length / cols) } }); await s.setContent(`<style>body{margin:0;display:grid;grid-template-columns:repeat(${cols},${W}px)}img{display:block}</style>` + ims.map(i => `<img src="data:image/png;base64,${i}">`).join('')); await s.waitForTimeout(300); await s.screenshot({ path: out }); await b.close();
})();
