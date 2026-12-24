// Pictures of the room. node shots.cjs OUT_DIR '[{"name":"a","view":"doll"}]' [width height]
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright'); const [out, list, w = 900, h = 1100] = process.argv.slice(2), D = path.join(__dirname, 'dist');
const T = { html: 'text/html', js: 'text/javascript', wasm: 'application/wasm', jpg: 'image/jpeg', webp: 'image/webp' };
(async () => {
  const s = http.createServer((q, r) => { const f = path.join(D, new URL(q.url, 'http://x').pathname); if (!fs.existsSync(f)) return r.writeHead(404).end(); r.writeHead(200, { 'Content-Type': T[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: +w, height: +h } });
  p.on('pageerror', e => { console.log('ERR', String(e).slice(0, 1500)); process.exit(1); }); p.on('console', m => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|swiftshader/i.test(m.text())) console.log(m.text().slice(0, 1800)); });
  await p.goto(`http://127.0.0.1:${s.address().port}/test.html`); await p.waitForFunction('window.READY', null, { timeout: 45000 }); fs.mkdirSync(out, { recursive: true });
  for (const { name, ...o } of JSON.parse(list)) { const d = await p.evaluate(o => ROOM.shot(o), o); fs.writeFileSync(`${out}/${name}.png`, Buffer.from(d.split(',')[1], 'base64')); console.log(name); }
  await b.close(); s.close();
})().catch(e => { console.log(String(e).slice(0, 1500)); process.exit(1); });
