// Builds the private test page into dist/: two engine bundles, the menu page and the doll split
// into base64 text parts small enough for private hosting (the host serves text, not raw binary). The doll comes from private storage (H_GLB) and
// is never committed; its SHA-256 must match the frozen file.
import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, rmSync, writeFileSync, copyFileSync } from 'node:fs';

const DOLL = process.env.H_GLB || '/home/user/wsh-private-rebuild/h-doll-light.glb'; // made by light-doll.py (D-007)
const DOLL_SHA = '08640765996d3462f6846490160b2ece0e426124ce14df460d8d0489bfa1ace0'; // the light test copy
const PART = 18 * 1024 * 1024; // a multiple of 3, so each part encodes cleanly; the light doll fits in one
const sha256 = b => createHash('sha256').update(b).digest('hex');

const sources = ['package.json', 'package-lock.json', 'build.mjs', 'index.html', 'babylon.js', 'playcanvas.js', 'shared/app.js', 'shared/planet.js', 'shared/look.js'];
const digest = createHash('sha256');
for (const f of sources) digest.update(f + '\0').update(readFileSync(f));
const id = 'planet-' + digest.digest('hex').slice(0, 10);

rmSync('dist', { recursive: true, force: true });
mkdirSync('dist/model', { recursive: true });
for (const [entry, out] of [['babylon.js', 'babylon-app.js'], ['playcanvas.js', 'playcanvas-app.js']]) {
  await build({ entryPoints: [entry], outfile: 'dist/' + out, bundle: true, minify: true, format: 'esm',
    target: ['safari16'], legalComments: 'eof', define: { BUILD_ID: JSON.stringify(id) } });
}
copyFileSync('index.html', 'dist/index.html');

const doll = readFileSync(DOLL), full = sha256(doll);
if (full !== DOLL_SHA) throw new Error('Doll does not match the frozen file: ' + full);
const parts = [];
for (let i = 0, n = 1; i < doll.length; i += PART, n++) {
  const file = 'doll-' + n + '.txt', bytes = doll.subarray(i, i + PART);
  writeFileSync('dist/model/' + file, Buffer.from(bytes).toString('base64'));
  parts.push({ file, encoding: 'base64', bytes: bytes.length, sha256: sha256(bytes) });
}
writeFileSync('dist/model/manifest.json', JSON.stringify({ name: 'h-doll-light.glb', bytes: doll.length, sha256: full, parts }, null, 1));
console.log(id, full, parts.map(p => p.file + ' ' + p.bytes).join(', '));
