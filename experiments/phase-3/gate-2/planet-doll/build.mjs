// Builds the private test page into dist/: two engine bundles, the menu page and the dolls,
// all packed into ONE self-contained page: on iPhone the private host cannot serve a page's separate files.
// The dolls come from the repository's assets/doll folder; each SHA-256 must match the recorded file.
//
// Issue #7 (slimming): the page carries two dolls, the current one and the half-weight candidate. To fit
// the host's 16 MiB page limit their texture images, which are byte-identical, travel once and are put
// back into each doll in the browser, and the remaining geometry is byte-shuffled before gzip (it then
// compresses about 12% smaller). Everything is base85-encoded (5 characters per 4 bytes) instead of
// base64 (4 per 3), with an alphabet that has no '<', so the text can never close its script element.
// The browser checks each reassembled doll's SHA-256 against the recorded file.
import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

const DOLL_DIR = new URL('../../../../assets/doll/', import.meta.url).pathname;
const DOLLS = [
  { key: 'now', file: 'h-doll-jog-light.glb', sha: '160df0303c09aae9e3d39cb296f4d92ec20b574a77d0c5af50ef1d566ad5f010' },      // the doll as now (light copy of h-doll-jog.glb)
  { key: 'slim', file: 'h-doll-slim-half-light.glb', sha: 'f5411ee191bc6116589cf7b2eac1c015d2c85fb57e4c94e2b8b8f88effac6af2' }, // issue #7 half-weight candidate
];
const sha256 = b => createHash('sha256').update(b).digest('hex');
// base85: printable ASCII without < > & " ' ` \ (the first 85 that remain)
export const B85 = [...Array(94)].map((_, i) => String.fromCharCode(33 + i)).filter(c => !'<>&"\'`\\'.includes(c)).slice(0, 85).join('');
function b85(bytes) {
  const n = Math.ceil(bytes.length / 4), padded = Buffer.alloc(n * 4); bytes.copy ? bytes.copy(padded) : padded.set(bytes);
  const out = Buffer.alloc(n * 5);
  for (let i = 0; i < n; i++) {
    let v = padded.readUInt32BE(i * 4);
    for (let k = 4; k >= 0; k--) { out[i * 5 + k] = B85.charCodeAt(v % 85); v = Math.floor(v / 85); }
  }
  return out.toString('latin1');
}
const pack = bytes => { const z = gzipSync(bytes, { level: 9 }); return { text: b85(z), length: z.length }; };
function shuffle(bytes) { // byte planes: all first bytes of each 4-byte word, then all second bytes, ...
  const m = Math.floor(bytes.length / 4), out = Buffer.alloc(bytes.length);
  for (let i = 0; i < m; i++) for (let k = 0; k < 4; k++) out[k * m + i] = bytes[i * 4 + k];
  bytes.copy(out, m * 4, m * 4);
  return out;
}
function imageRegions(glb) { // [offset, length] of every texture image inside the file
  const jlen = glb.readUInt32LE(12), j = JSON.parse(glb.subarray(20, 20 + jlen).toString()), bin = 28 + jlen;
  return j.images.map(im => { const v = j.bufferViews[im.bufferView]; return [bin + (v.byteOffset || 0), v.byteLength]; }).sort((a, b) => a[0] - b[0]);
}

const sources = ['package.json', 'package-lock.json', 'build.mjs', 'index.html', 'babylon.js', 'playcanvas.js', 'shared/app.js', 'shared/planet.js', 'shared/look.js'];
const digest = createHash('sha256');
for (const f of sources) digest.update(f + '\0').update(readFileSync(f));
const id = 'planet-' + digest.digest('hex').slice(0, 10);

rmSync('dist', { recursive: true, force: true });
mkdirSync('dist', { recursive: true });
const blocks = [];
for (const [entry, name] of [['babylon.js', 'babylon'], ['playcanvas.js', 'playcanvas']]) {
  const r = await build({ entryPoints: [entry], bundle: true, minify: true, format: 'esm', write: false,
    target: ['safari16'], legalComments: 'eof', define: { BUILD_ID: JSON.stringify(id) } });
  const p = pack(Buffer.from(r.outputFiles[0].contents));
  blocks.push(`<script type="text/plain" id="code-${name}" data-gz="${p.length}">${p.text}</script>`);
}
let textures = null;
for (const d of DOLLS) {
  const glb = readFileSync(DOLL_DIR + d.file), full = sha256(glb);
  if (full !== d.sha) throw new Error(d.file + ' does not match the recorded file: ' + full);
  const regions = imageRegions(glb), parts = [], imgs = [];
  let at = 0;
  for (const [o, l] of regions) { parts.push(glb.subarray(at, o)); imgs.push(glb.subarray(o, o + l)); at = o + l; }
  parts.push(glb.subarray(at));
  const img = Buffer.concat(imgs);
  if (!textures) {
    textures = img;
    const p = pack(img);
    blocks.push(`<script type="text/plain" id="textures" data-bytes="${img.length}" data-gz="${p.length}">${p.text}</script>`);
  } else if (!img.equals(textures)) throw new Error(d.file + ': its textures differ from the first doll\'s');
  const p = pack(shuffle(Buffer.concat(parts)));
  blocks.push(`<script type="text/plain" id="doll-${d.key}" data-name="${d.file}" data-bytes="${glb.length}" data-sha256="${full}" data-images='${JSON.stringify(regions)}' data-gz="${p.length}">${p.text}</script>`);
}
// function replacements: the packed text contains '$', which a replacement string would interpret
const page = readFileSync('index.html', 'utf8').replace('%B85%', () => B85).replace('<!--EMBED-->', () => blocks.join('\n'));
if (Buffer.byteLength(page) > 16 * 1024 * 1024) throw new Error('page is over the 16 MiB limit: ' + Buffer.byteLength(page));
writeFileSync('dist/index.html', page);
console.log(id, DOLLS.map(d => d.key + ' ' + d.sha.slice(0, 12)).join(', '), 'index.html ' + Buffer.byteLength(page) + ' bytes');
