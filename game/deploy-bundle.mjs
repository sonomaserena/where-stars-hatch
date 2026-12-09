// Deploy dist-host/ when new files can't be uploaded as static assets (D-034, December 9, 2026).
//
// In the cloud sessions the network proxy puts the Cloudflare token on every request to api.cloudflare.com,
// including the one where wrangler sends its short-lived upload ticket for new static files, so Cloudflare
// refuses that upload (401) and a plain `wrangler deploy` stops before anything changes. This writes
// dist-deploy/: the files Cloudflare already holds stay static assets (no upload needed), and the new ones
// travel inside the Worker as modules, served by a thin wrapper round the unchanged gate (worker/gate.js).
// Secrets, GATE_KEY included, are kept by wrangler as on any deploy.
//
//   node deploy-bundle.mjs <file in dist-host to embed> ...
//   CLOUDFLARE_API_TOKEN=proxy-injected CLOUDFLARE_ACCOUNT_ID=… npx wrangler@4.172.1 deploy --config dist-deploy/wrangler.jsonc
//
// Embed index.html, the game's code file and any packed asset that is new this round; leave out the rest.
// The Worker is capped at 3 MB compressed on the free plan. Where plain `wrangler deploy` works, use it.
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { gzipSync } from 'node:zlib';

const SRC = 'dist-host', OUT = 'dist-deploy', embed = process.argv.slice(2).map(p => p.replace(/^dist-host\//, ''));
if (!embed.includes('index.html')) throw new Error('embed index.html: the page changes every build');
rmSync(OUT, { recursive: true, force: true }); mkdirSync(join(OUT, 'assets'), { recursive: true }); mkdirSync(join(OUT, 'embed'));
const walk = d => readdirSync(d).flatMap(n => statSync(join(d, n)).isDirectory() ? walk(join(d, n)) : [join(d, n)]);
let packed = 0;
const lines = [], table = [];
for (const file of walk(SRC)) {
  const rel = relative(SRC, file);
  if (!embed.includes(rel)) { mkdirSync(dirname(join(OUT, 'assets', rel)), { recursive: true }); cpSync(file, join(OUT, 'assets', rel)); continue; }
  const bytes = readFileSync(file), text = /\.(html|js)$/.test(rel), name = 'f' + table.length;
  const mod = 'embed/' + rel.replace(/\//g, '__') + (text ? '.txt' : '');   // .txt: a text module; .bin: a data module
  writeFileSync(join(OUT, mod), bytes); packed += gzipSync(bytes).length;
  lines.push(`import ${name} from './${mod}';`);
  const type = rel.endsWith('.html') ? 'text/html; charset=utf-8' : rel.endsWith('.js') ? 'text/javascript; charset=utf-8' : 'application/octet-stream';
  const cache = rel === 'index.html' ? 'no-cache' : 'public, max-age=31536000, immutable';   // the rest are named by their contents
  for (const path of rel === 'index.html' ? ['/', '/index.html'] : ['/' + rel]) table.push(`  ${JSON.stringify(path)}: [${name}, ${JSON.stringify(type)}, ${JSON.stringify(cache)}],`);
}
const missing = embed.filter(e => !walk(SRC).some(f => relative(SRC, f) === e));
if (missing.length) throw new Error('not in dist-host: ' + missing.join(', '));
writeFileSync(join(OUT, 'worker.js'), `// written by deploy-bundle.mjs: the gate, unchanged, with this round's new files served from inside the Worker
import gate from '../worker/gate.js';
${lines.join('\n')}
const FILES = {
${table.join('\n')}
};
export default {
  fetch(request, env, ctx) {
    const ASSETS = { fetch(req) {
      const f = FILES[new URL(req.url).pathname];
      return f ? new Response(f[0], { headers: { 'Content-Type': f[1], 'Cache-Control': f[2] } }) : env.ASSETS.fetch(req);
    } };
    return gate.fetch(request, { ...env, ASSETS }, ctx);   // the key or its cookie is checked first, as always
  },
};
`);
const base = JSON.parse(readFileSync('wrangler.jsonc', 'utf8').replace(/^\s*\/\/.*$/gm, ''));
writeFileSync(join(OUT, 'wrangler.jsonc'), JSON.stringify({ ...base, main: 'worker.js', assets: { ...base.assets, directory: './assets' },
  rules: [{ type: 'Text', globs: ['**/*.txt'], fallthrough: true }, { type: 'Data', globs: ['**/*.bin'], fallthrough: true }] }, null, 2) + '\n');
console.log(`${OUT}: ${table.length} paths from ${lines.length} embedded files, about ${(packed / 1048576).toFixed(2)} MB compressed (the Worker allows 3 MB)`);
