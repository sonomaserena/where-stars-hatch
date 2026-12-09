// Builds the game into ONE self-contained page, dist/index.html, for the private test page: on iPhone the
// private host cannot serve a page's separate files, so the game code and the doll travel inside it.
// The doll comes from assets/doll and must match its recorded SHA-256. Code and doll are gzip-compressed
// and base85-encoded (an alphabet with no '<', so the text can never close its script element); the
// doll's bytes are split into byte planes before gzip, which compresses its geometry better.
import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const DOLL = { dir: new URL('../assets/doll/', import.meta.url).pathname, file: 'h-doll-slim-half-light.glb', sha: 'f5411ee191bc6116589cf7b2eac1c015d2c85fb57e4c94e2b8b8f88effac6af2' };
// the sculpted hatchling (D-016), kept byte for byte as it arrived; the game paints its felt in code
// the birthplace list (tools/build-places.mjs, GeoNames CC BY 4.0), searched on the device
const PLACES = { dir: new URL('../assets/places/', import.meta.url).pathname, file: 'places.bin' };
// the four sculpted hatchling families (D-016, D-024), each checked against its recorded SHA-256
const HATCHLINGS = { dir: new URL('../assets/hatchlings/', import.meta.url).pathname, files: {
  bunny: '808dada7949b8eac23003624af6620f1961ae4ff03f9904df5c481b691fd39da', fox: '9dfa2054433dd27fefa92ceb7bf864305ed26fdbd8e6f6db8246ace9cb8c232d',
  bear: 'd8904835cb6f5a3454692834a8988732f3533f4f80b49f2b3be87bca77421277', axolotl: '806e15ff1bef078fdcf5d94919f72276d58b98bbfb7b59a29c727b4132da9662' } };
const LIMIT = 16 * 1024 * 1024; // the host's page limit
const sha256 = b => createHash('sha256').update(b).digest('hex');
export const B85 = [...Array(94)].map((_, i) => String.fromCharCode(33 + i)).filter(c => !'<>&"\'`\\'.includes(c)).slice(0, 85).join('');
function b85(bytes) {
  const n = Math.ceil(bytes.length / 4), padded = Buffer.alloc(n * 4); bytes.copy(padded);
  const out = Buffer.alloc(n * 5);
  for (let i = 0; i < n; i++) { let v = padded.readUInt32BE(i * 4); for (let k = 4; k >= 0; k--) { out[i * 5 + k] = B85.charCodeAt(v % 85); v = Math.floor(v / 85); } }
  return out.toString('latin1');
}
const pack = bytes => { const z = gzipSync(bytes, { level: 9 }); return { text: b85(z), length: z.length }; };
function shuffle(bytes) {
  const m = Math.floor(bytes.length / 4), out = Buffer.alloc(bytes.length);
  for (let i = 0; i < m; i++) for (let k = 0; k < 4; k++) out[k * m + i] = bytes[i * 4 + k];
  bytes.copy(out, m * 4, m * 4);
  return out;
}
const walkFiles = d => readdirSync(d).flatMap(f => { const p = join(d, f); return statSync(p).isDirectory() ? walkFiles(p) : [p]; });

// the build ID covers every source file, so a changed byte means a new ID
const sources = ['package.json', 'package-lock.json', 'build.mjs', 'index.html', ...walkFiles('src').sort(), '../assets/places/places.json'];
const digest = createHash('sha256');
for (const f of sources) digest.update(f + '\0').update(readFileSync(f));
const id = 'game-' + digest.digest('hex').slice(0, 10);

rmSync('dist', { recursive: true, force: true });
mkdirSync('dist', { recursive: true });
const blocks = [];
const end = id => `<i id="${id}-end" hidden></i>`;
const r = await build({ entryPoints: ['src/app/main.js'], bundle: true, minify: true, format: 'esm', write: false,
  target: ['safari16'], legalComments: 'eof', define: { BUILD_ID: JSON.stringify(id) } });
const code = pack(Buffer.from(r.outputFiles[0].contents));
const codeBlock = `<script type="text/plain" id="code-game" data-gz="${code.length}">${code.text}</script>` + end('code-game');
const glb = readFileSync(DOLL.dir + DOLL.file), sum = sha256(glb);
if (sum !== DOLL.sha) throw new Error(DOLL.file + ' does not match the recorded file: ' + sum);
const doll = pack(shuffle(glb));
blocks.push(`<script type="text/plain" id="doll" data-name="${DOLL.file}" data-bytes="${glb.length}" data-sha256="${sum}" data-gz="${doll.length}">${doll.text}</script>` + end('doll'));
for (const [family, sha] of Object.entries(HATCHLINGS.files)) {
  const file = 'hatchling-' + family + '.glb', bytes = readFileSync(HATCHLINGS.dir + file), got = sha256(bytes);
  if (got !== sha) throw new Error(file + ' does not match the recorded file: ' + got);
  const z = pack(shuffle(bytes));
  blocks.push(`<script type="text/plain" id="hatchling-${family}" data-name="${file}" data-bytes="${bytes.length}" data-sha256="${got}" data-gz="${z.length}">${z.text}</script>` + end('hatchling-' + family));
}
const placesMeta = JSON.parse(readFileSync(PLACES.dir + 'places.json', 'utf8')), placesBytes = readFileSync(PLACES.dir + PLACES.file);
if (sha256(placesBytes) !== placesMeta.sha256) throw new Error('places.bin does not match places.json');
const places = pack(placesBytes);
blocks.push(`<script type="text/plain" id="places" data-sha256="${placesMeta.sha256}" data-count="${placesMeta.places}" data-gz="${places.length}">${places.text}</script>` + end('places'));
const page = readFileSync('index.html', 'utf8').replace('%B85%', () => B85).replace('<!--CODE-->', () => codeBlock).replace('<!--EMBED-->', () => blocks.join('\n'));
if (Buffer.byteLength(page) > LIMIT) throw new Error('page is over the 16 MiB limit: ' + Buffer.byteLength(page));
writeFileSync('dist/index.html', page);
console.log(id, 'doll ' + sum.slice(0, 12), 'code ' + r.outputFiles[0].contents.length + ' bytes', 'index.html ' + Buffer.byteLength(page) + ' bytes');
