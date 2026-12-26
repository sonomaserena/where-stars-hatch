// Works out the Gardener's felt skin and saves it, so a phone doesn't have to. Run after experiments/felt-gardener/finish.sh and the room's build.sh:
//   node experiments/lookdev-room/gardener/skin.mjs        from the repository root. Then build once more. Needs playwright.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'), dist = path.resolve('experiments/lookdev-room/dist'), kinds = { '.html': 'text/html', '.js': 'text/javascript', '.wasm': 'application/wasm' };
const server = http.createServer((q, a) => fs.readFile(path.join(dist, new URL(q.url, 'http://x').pathname), (e, b) => { a.writeHead(e ? 404 : 200, { 'content-type': kinds[path.extname(q.url)] || 'application/octet-stream' }); a.end(b); })); await new Promise(ok => server.listen(0, '127.0.0.1', ok));
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 500, height: 500 } });
await p.goto(`http://127.0.0.1:${server.address().port}/gardener/bake.html`); await p.waitForFunction('window.READY', null, { timeout: 60000 });
const got = await p.evaluate(() => { let s = ''; for (let i = 0; i < BAKED.length; i += 8192) s += String.fromCharCode(...BAKED.subarray(i, i + 8192)); return btoa(s); });
fs.writeFileSync('experiments/felt-gardener/gardener-skin.bin', Buffer.from(got, 'base64')); console.log('gardener-skin.bin', Buffer.from(got, 'base64').length); await b.close(); server.close();
