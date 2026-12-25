// Combs the skies for the view from far away (D-122), and the clouds it opens from behind, with the look-dev room's own hand
// (experiments/lookdev-room/moments.js), so they're the ones Serena approved:   node tools/bake-faraway-sky.cjs [name …]
// One sky for each pair of colours two people can bring, the two combed together edge to edge, and quiet behind the house. The game only fetches its own.
const fs = require('fs'), path = require('path'), { chromium } = require('playwright'), only = process.argv.slice(2);
const ROOM = path.join(__dirname, '../../experiments/lookdev-room'), OUT = path.join(__dirname, '../../assets/sky/garden');
(async () => {
  const code = require('esbuild').buildSync({ stdin: { contents: `import { homeSky, banks } from './moments.js'; import { STAR_COLOURS } from '../../game/src/core/hatching.js'; window.SKY = { homeSky, banks, STAR_COLOURS };`, resolveDir: ROOM }, bundle: true, write: false, format: 'iife' }).outputFiles[0].text;
  const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => { console.error(String(e)); process.exit(1); }); await p.setContent('<body>'); await p.addScriptTag({ content: code });
  const E = ['fire', 'earth', 'air', 'water'], jobs = []; for (let i = 0; i < 4; i++) for (let j = i; j < 4; j++) jobs.push(['sky-' + E[i] + '-' + E[j], E[i], E[j]]); for (let i = 0; i < 4; i++) jobs.push(['cloud-' + i, i]);
  for (const [name, m, n] of jobs) {
    if (only.length && !only.includes(name)) continue;
    const r = await p.evaluate(async ([m, n]) => {
      const lin = h => [1, 3, 5].map(i => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2), mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t), cloud = n === undefined;
      // each colour as wool: a deeper lock of it with some of the sky's violet still in it, and a light one
      const wool = e => { const c = lin(SKY.STAR_COLOURS[e]); return [mix(c, lin('#8750aa'), 0.30).map(x => x * 0.80), mix(c, [1, 0.9, 0.85], 0.12)]; };
      const g = cloud ? SKY.banks(100, 864)[m] : SKY.homeSky([wool(m), wool(n)])[0], { at: [x0, y0, x1, y1], draw } = g.pieces[0].paint, c = document.createElement('canvas'); c.width = cloud ? 900 : 1500; c.height = Math.round(c.width * (y1 - y0) / (x1 - x0)); draw(c.getContext('2d'), c.width, c.height);
      return { url: c.toDataURL('image/webp', cloud ? 0.80 : 0.80), at: [x0, y0, x1, y1], part: g.part, w: c.width, h: c.height };
    }, [m, n]);
    const bytes = Buffer.from(r.url.split(',')[1], 'base64'); fs.writeFileSync(path.join(OUT, name + '.webp'), bytes); console.log(name, r.w, r.h, Math.round(bytes.length / 1024) + ' kB', r.at.map(x => x.toFixed(2)).join(), r.part ?? '');
  }
  await b.close();
})();
