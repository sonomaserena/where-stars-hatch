// What a view really costs: every triangle and draw call sent to the graphics chip in one frame, the shadow's share apart.
// EACH=12 lists the twelve heaviest drawings as well.
//   node weigh.cjs '[{"view":"nest","moment":"house","season":"summer"}]'
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright'); const [list, out] = process.argv.slice(2), D = path.resolve(__dirname, process.env.DIST || 'dist');
const T = { html: 'text/html', js: 'text/javascript', wasm: 'application/wasm', jpg: 'image/jpeg', webp: 'image/webp' };
(async () => {
  const s = http.createServer((q, r) => { const f = path.join(D, new URL(q.url, 'http://x').pathname); if (!fs.existsSync(f)) return r.writeHead(404).end(); r.writeHead(200, { 'Content-Type': T[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: +(process.env.W || 780), height: +(process.env.H || 900) } });
  p.on('pageerror', e => { console.log('ERR', String(e).slice(0, 900)); process.exit(1); });
  await p.addInitScript(() => {
    const G = WebGL2RenderingContext.prototype, C = window.COST = { seen: [0, 0], shade: [0, 0], off: false, each: [] }; const mask = G.colorMask; let color = true;
    G.colorMask = function (...a) { color = a.some(Boolean); return mask.apply(this, a); };
    for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) { const was = G[k]; G[k] = function (...a) { if (!C.off) { const n = k.includes('Elements') ? a[1] : a[2], many = k.includes('Instanced') ? a[a.length - 1] : 1, tri = a[0] === 4 ? n / 3 : a[0] === 5 ? n - 2 : 0, to = color ? C.seen : C.shade; to[0] += tri * many; to[1]++; C.each.push([color ? 'drawn' : 'shadow', Math.round(tri), many]); } return was.apply(this, a); }; }
  });
  await p.goto(`http://127.0.0.1:${s.address().port}/test.html`); await p.waitForFunction('window.READY', null, { timeout: 45000 });
  for (const o of JSON.parse(list)) {
    const { name, ...v } = o; await p.evaluate(v => ROOM.shot(v), v); const { d, c, each } = await p.evaluate(async v => { COST.seen = [0, 0]; COST.shade = [0, 0]; COST.each = []; const d = await ROOM.shot(v); return { d, c: { drawn: COST.seen.map(x => Math.round(x / 3)), shadow: COST.shade.map(x => Math.round(x / 3)) }, each: COST.each.slice(0, COST.each.length / 3).sort((a, b) => b[1] * b[2] - a[1] * a[2]) }; }, v);
    if (out) { fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(`${out}/${name || 'x'}.png`, Buffer.from(d.split(',')[1], 'base64')); }
    console.log((name || JSON.stringify(v)).padEnd(26), JSON.stringify(c)); if (process.env.EACH) for (const [k, t, n] of each.slice(0, +process.env.EACH)) console.log('   ', k.padEnd(7), String(t * n).padStart(8), n > 1 ? `${n} × ${t}` : '');
  }
  await b.close(); s.close();
})().catch(e => { console.log(String(e).slice(0, 1500)); process.exit(1); });
