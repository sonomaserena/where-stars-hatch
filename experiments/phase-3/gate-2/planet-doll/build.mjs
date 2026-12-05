// Builds the private test page into dist/: two engine bundles, the menu page and the doll split
// all packed into ONE self-contained page: on iPhone the private host cannot serve a page's separate files. The doll comes from the repository's
// assets/doll folder (or H_GLB); its SHA-256 must match the recorded light copy.
import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

const DOLL = process.env.H_GLB || new URL('../../../../assets/doll/h-doll-jog-light.glb', import.meta.url).pathname; // the P3-04B jog candidate, made light by light-doll.py (D-007)
const DOLL_SHA = '160df0303c09aae9e3d39cb296f4d92ec20b574a77d0c5af50ef1d566ad5f010'; // light copy of h-doll-jog.glb
const sha256 = b => createHash('sha256').update(b).digest('hex');

const sources = ['package.json', 'package-lock.json', 'build.mjs', 'index.html', 'babylon.js', 'playcanvas.js', 'shared/app.js', 'shared/planet.js', 'shared/look.js'];
const digest = createHash('sha256');
for (const f of sources) digest.update(f + '\0').update(readFileSync(f));
const id = 'planet-' + digest.digest('hex').slice(0, 10);

rmSync('dist', { recursive: true, force: true });
mkdirSync('dist', { recursive: true });
const pack = bytes => gzipSync(bytes, { level: 9 }).toString('base64');
const blocks = [];
for (const [entry, name] of [['babylon.js', 'babylon'], ['playcanvas.js', 'playcanvas']]) {
  const r = await build({ entryPoints: [entry], bundle: true, minify: true, format: 'esm', write: false,
    target: ['safari16'], legalComments: 'eof', define: { BUILD_ID: JSON.stringify(id) } });
  blocks.push(`<script type="text/plain" id="code-${name}">${pack(r.outputFiles[0].contents)}</script>`);
}
const doll = readFileSync(DOLL), full = sha256(doll);
if (full !== DOLL_SHA) throw new Error('Doll does not match the frozen file: ' + full);
blocks.push(`<script type="text/plain" id="doll" data-name="h-doll-jog-light.glb" data-bytes="${doll.length}" data-sha256="${full}">${pack(doll)}</script>`);
const page = readFileSync('index.html', 'utf8').replace('<!--EMBED-->', blocks.join('\n'));
if (Buffer.byteLength(page) > 16 * 1024 * 1024) throw new Error('page is over the 16 MiB limit: ' + Buffer.byteLength(page));
writeFileSync('dist/index.html', page);
console.log(id, full, 'index.html ' + Buffer.byteLength(page) + ' bytes');
