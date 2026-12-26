// Photographs everybody in the view from far away for the game (D-139):   node tools/photograph-faraway.cjs [night number …]
// The set is tools/faraway-set.js, hung from tools/bake-faraway.mjs's shapes. Each night below photographs whoever it's the first to have.
// Raw pictures go to OUT, and tools/faraway-pictures.py turns them into what the game fetches.
const fs = require('fs'), path = require('path'), http = require('http'), { chromium } = require('playwright'), only = process.argv.slice(2).map(Number);
const GAME = path.join(__dirname, '..'), SHAPES = path.join(GAME, '../assets/sky/shapes'), SKIES = path.join(GAME, '../assets/sky/garden'), PBR = path.join(GAME, '../assets/textures/pbr'), OUT = process.env.OUT || '/tmp/faraway-photos';
const BIG = ['saturn', 'venus', 'neptune', 'jupiter', 'mars', 'uranus', 'pluto', 'mercury'], SEASONS = ['spring', 'summer', 'autumn', 'winter'], MOODS = ['leaning', 'across', 'back', 'easy', 'turns'];
const NIGHTS = []; for (const asleep of [false, true]) for (let i = 0; i < 8; i++) {
  const L = asleep ? '-late' : '', big = BIG[i], season = SEASONS[i % 4], passing = asleep ? 'nothing' : ['post', 'comet'][i] || 'nothing', mood = asleep ? 'asleep' : MOODS[i % 5], nap = asleep ? '-asleep' : '', want = [{ file: 'far-' + big, pics: [big + L] }];
  if (!asleep) want.push({ file: 'far-' + big, pics: [big + '-open'], open: true }); if (i < 4) want.push({ file: 'far-home-' + season, pics: [null, 'home-' + season + L, i ? null : 'smoke' + L] });
  if (i < 2) want.push({ file: 'far-moon' + nap, pics: ['moon' + L + (i ? '-dark' : ''), i ? null : 'washing' + L, !i && asleep ? 'rope-late' : null] }); if (!i) want.push({ file: 'far-astronaut' + nap, pics: asleep ? ['astronaut-late'] : ['astronaut', 'tether'] }, { file: 'far-sewn', pics: ['sewn' + L] });
  if (asleep ? !i : i < 5) want.push({ file: 'far-stars-' + mood, pics: [0, 1].map(k => 'stars-' + mood + '-' + k) }); if (passing !== 'nothing') want.push({ file: 'far-' + passing, pics: [passing, passing + '-tail'] });
  NIGHTS.push({ plan: { big, small: [BIG[(i + 3) % 8], BIG[(i + 5) % 8]], asleep, passing, opens: !asleep, mood, sky: 'sky-fire-water' }, season, moon: i === 1 ? [0, true] : [1, true], t: passing === 'nothing' ? 0 : 20, want });
}
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); const code = require('esbuild').buildSync({ entryPoints: [path.join(__dirname, 'faraway-photos.js')], bundle: true, format: 'iife', write: false, define: { HOST: "'web'" } }).outputFiles[0].text;
  const find = k => k.startsWith('far-') ? path.join(SHAPES, k.slice(4) + '.bin') : k.startsWith('sky-') ? path.join(SKIES, k + '.webp') : path.join(PBR, k.replace('cloth-', '') + '.jpg');
  const srv = http.createServer((q, r) => { if (q.url === '/') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end('<body style="margin:0"><script src="/code.js"></script>'); } if (q.url === '/code.js') { r.writeHead(200, { 'content-type': 'text/javascript' }); return r.end(code); }
    try { r.writeHead(200); r.end(fs.readFileSync(find(decodeURIComponent(q.url.slice(6))))); } catch (e) { console.error('no file', q.url); r.end(); } }); await new Promise(r => srv.listen(0, r));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const i of only.length ? only : NIGHTS.keys()) { const p = await b.newPage(), t0 = Date.now(); p.on('pageerror', e => console.error('PAGE', String(e.stack).slice(0, 500))); p.on('console', m => { const s = m.text(); if (m.type() === 'error') console.error(s.slice(0, 500)); else if (m.type() === 'log' && process.env.TELL) console.log(Math.round((Date.now() - t0) / 1000) + 's', s.slice(0, 200)); });
    await p.goto('http://localhost:' + srv.address().port + '/'); await p.waitForFunction(() => window.STATE === 'ready'); const got = await p.evaluate(n => window.night(n), NIGHTS[i]), facts = [];
    for (const o of got) { if (o.px) { fs.writeFileSync(path.join(OUT, o.name + '.rgba'), Buffer.from(o.px, 'base64')); delete o.px; } if (o.whole) { fs.writeFileSync(path.join(OUT, 'night-' + i + '.rgba'), Buffer.from(o.whole, 'base64')); delete o.whole; o.night = i; } facts.push(o); }
    fs.writeFileSync(path.join(OUT, 'night-' + i + '.json'), JSON.stringify(facts)); console.log(i, got.filter(o => o.box).map(o => o.name + ' ' + o.w + 'x' + o.h).join(', '), Math.round((Date.now() - t0) / 1000) + 's'); await p.close(); }
  await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
