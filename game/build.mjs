// Builds the game two ways (D-034). By default, into ONE self-contained page, dist/index.html, for the private
// test page: on iPhone the private host cannot serve a page's separate files, so the game code and the doll
// travel inside it. With --host, into dist-host/ for the private Cloudflare deployment: the same page, with the
// code and each packed asset as its own file (named by its content, so a new build never serves a stale one),
// and no page-size ceiling. Add --players for a build that isn't for testing: it keeps the test room shut.
// The doll comes from assets/doll and must match its recorded SHA-256. Code and doll are gzip-compressed
// and base85-encoded (an alphabet with no '<', so the text can never close its script element); the
// doll's bytes are split into byte planes before gzip, which compresses its geometry better.
import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// The packed doll (D-063): h-doll-slim-half-light.glb with the Walk clip's forward travel baked out, packed by
// tools/pack-model.mjs. Its geometry is already compressed, so it skips the byte-plane shuffle.
const DOLL = { dir: new URL('../assets/doll/', import.meta.url).pathname, file: 'h-doll-slim-half-light-packed.glb', sha: 'b2e1a09db6d3a84800d3ed2f4e80418d1457624b0e2d72c5e6847a83b8fe59f9', shuffle: false };
// the sculpted hatchling (D-016), kept byte for byte as it arrived; the game paints its felt in code
// the birthplace list (tools/build-places.mjs, GeoNames CC BY 4.0), searched on the device
const PLACES = { dir: new URL('../assets/places/', import.meta.url).pathname, file: 'places.bin' };
// the four sculpted hatchling families (D-016, D-024), each checked against its recorded SHA-256
const HATCHLINGS = { dir: new URL('../assets/hatchlings/', import.meta.url).pathname, files: {
  bunny: '19f968f63713cacd2f221c602de6ed4bf1fa2533a814e20cede5710c720c1f6f', fox: 'ebbf0fbcca82a2f885ac5e77b81f80fe72ec3931386e6fb9b8ee036fd65e0c08',
  bear: '060b7bd81dfd4d87b7af1cd445ab7a36eef006d838f39419cd79709bccd94911', axolotl: '04d62cd0797609fe879ba19586d70253ad9054b35a58873c2855f2704cbd8a5d' } };
// the budlings made so far (D-036): built in Blender from each family's hatchling (assets/budlings/<family>/)
const BUDLINGS = { dir: new URL('../assets/budlings/', import.meta.url).pathname, files: {
  fox: '704fe1afa7044411d4e7225cdaa61a4aa7a5ac2653722f217c7f6a948bd42997', bunny: 'a491d8746e62bd8248a916880c3cfc8662ff8740cf36a45b16be1d1c19186cd3' } };
// recorded ambience (D-057, D-058): real field recordings prepared in the Sound Conservatory. Hosted build only:
// the private single page has no room left under its 16 MiB limit, and the game stays quiet without them.
const AUDIO = { dir: new URL('../assets/audio/', import.meta.url).pathname, files: {
  hearth: ['hearth-src036-v1.m4a', '0328cbe690c31e96a9ed9f91e57b7ccdc87a7a5700559f4ac7ec5462da3c5017'],
  clock: ['clock-src061-v2.m4a', '276bf07fd88746127b361831accc85d194b2dc02c0e609a4f236017f300e19c2'] } };
// the residents made so far (D-082), with the felt grain and Google's Draco unpacker they share. Hosted build only, like
// the recordings: the single page has no room for them and keeps the stand-in doll.
const RESIDENTS = { dir: new URL('../assets/residents/', import.meta.url).pathname, files: {
  // Mrs. Birdsong's second body (D-103). Her first one's files stay in the folder and no longer ship
  'mrs-birdsong-r02': ['mrs-birdsong-r02.glb', '26ab26c61f0d30a17891e4ace76775b7b73b29d115df06de58617c0520fb387a'],
  'mrs-birdsong-r02-skin': ['mrs-birdsong-r02-skin.bin', '0cc26e7a0a9beb11dfa709bdf6d65764d74bc18b599f18cda610f7a54570eeed'],
  'mrs-birdsong-r02-hat-autumn': ['mrs-birdsong-r02-hat-autumn.bin', '9e6c789051e5ee881d18afd86e16902769e78c4438c4635433d7f6c5a5d3b492'],
  'mrs-birdsong-r02-hat-winter': ['mrs-birdsong-r02-hat-winter.bin', 'a906387347789e8071856a33ab40a17f35dcf921916483949c696cd90d365691'],
  'mrs-birdsong-r02-hat-spring': ['mrs-birdsong-r02-hat-spring.bin', 'e32f700bfd3ec0182d81ccea7fcdc3c2a5a5880264c86727a3a151548aef490c'],
  'mrs-birdsong-r02-hat-summer': ['mrs-birdsong-r02-hat-summer.bin', '121f8e81284123151c13f69b2ec9797533ea1e89a61beebedbccc98b4e068f9e'],
  'resident-angler': ['angler.glb', '9d37bb97df2bf8feb38391697006594e3ef67485dc992450434bbabb6ca10071'],
  'resident-angler-skin': ['angler-skin.bin', 'cac9addff6232903b8863cd794fb16a23e40526836f51d871e7e57e8bc524123'],
  'resident-angler-rod': ['angler-rod.glb', '35a3c106045503ce5d7598a4811b6939d76c92b71273fcc30b9947d17b6b9981'],
  'resident-button': ['button.glb', 'de7e0d14828e75b1cf91df06916e29f6b045174917d3e8def9ee407df2a91647'],
  'pond-frog': ['pond-frog.glb', '91045281f46572843709004ef3136c1fa119824a5839d8b2b2b8fdb7a10063e5'],
  'felt-grain': ['felt-grain.webp', '769f903c5153e9e4dbc722943b787fa8185a1df7e2e65d3cf22413b65a5fb483'],
  'draco-js': ['draco/draco_decoder_gltf.js', '9927d2886d34906aec5258d091a162f3d9f59ab7e84fd6a81961987bca3c363f'],
  'draco-wasm': ['draco/draco_decoder_gltf.wasm', '39b78cec9398af525d76f7eecf336ccf829891cec9524905e55fe686499834bf'] } };
// the bumps in the planet's ground (D-112): ambientCG's Moss002, CC0, as recorded in the folder's manifest.json. Hosted build only too
const GROUND = { dir: new URL('../assets/textures/pbr/', import.meta.url).pathname, files: { 'moss-ground': ['mat_moss_terrain_normal.jpg', '258be705dbb6720c047851099a8f03e65a9589d08069f8205486dd2b6911da82'] } };
// the trees and bushes, one file a season, and a visit asks for one (D-115). Baked by tools/bake-trees.mjs. Hosted build only too
const GROVE = { dir: new URL('../assets/trees/garden/', import.meta.url).pathname, files: { 'grove-spring': ['grove-spring.bin', '29e671d49508afc16be04bcce5936091e192af5bbd1c2983f707c5e733de1e6d'],
  'grove-summer': ['grove-summer.bin', '5cc86f1564074b0e748bab27b2b80290461c18731cfc0f3693b2483f16ce36dd'],
  'grove-autumn': ['grove-autumn.bin', 'd37ed7ba7542fd3c28f92668e2310d1d2f64f85748255bcb524ab4d10153cc0d'],
  'grove-winter': ['grove-winter.bin', '5ec27fcda978e63a2b410aca4a7a332c923db80c297accd928c615fa975c2f3d'] } };
const LIMIT = 16 * 1024 * 1024; // the private test page's limit
const FILE_LIMIT = 25 * 1024 * 1024; // Cloudflare's limit for one static file
const HOSTED = process.argv.includes('--host'), OUT = HOSTED ? 'dist-host' : 'dist';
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

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT + '/a', { recursive: true });
const manifest = { assets: {} };
const blocks = [];
const end = id => `<i id="${id}-end" hidden></i>`;
const r = await build({ entryPoints: ['src/app/main.js'], bundle: true, minify: true, format: 'esm', write: false,
  target: ['safari16'], legalComments: 'eof', define: { BUILD_ID: JSON.stringify(id), HOST: JSON.stringify(HOSTED ? 'web' : 'claude'),
  TEST_ROOM: JSON.stringify(!process.argv.includes('--players')) } });
const codeBytes = Buffer.from(r.outputFiles[0].contents);
// each asset: inline as base85 text in the single page, or as its own gzip file beside the hosted page
function asset(key, bytes, meta, shuffled) {
  const z = gzipSync(shuffled ? shuffle(bytes) : bytes, { level: 9 });
  if (HOSTED) {
    if (z.length > FILE_LIMIT) throw new Error(key + ' is over the 25 MiB file limit: ' + z.length);
    const url = 'a/' + key + '.' + sha256(z).slice(0, 12) + '.gz.bin';
    writeFileSync(OUT + '/' + url, z);
    manifest.assets[key] = { url, gz: z.length, shuffled: shuffled ? 1 : 0, ...meta };
    return;
  }
  const attrs = Object.entries(meta).map(([k, v]) => ` data-${k}="${v}"`).join('');
  blocks.push(`<script type="text/plain" id="${key}"${attrs}${shuffled ? ' data-shuffled="1"' : ''} data-gz="${z.length}">${b85(z)}</script>` + end(key));
}
let codeBlock;
if (HOSTED) {
  manifest.code = 'game.' + sha256(codeBytes).slice(0, 12) + '.js';
  writeFileSync(OUT + '/' + manifest.code, codeBytes);
} else {
  const code = pack(codeBytes);
  codeBlock = `<script type="text/plain" id="code-game" data-gz="${code.length}">${code.text}</script>` + end('code-game');
}
const glb = readFileSync(DOLL.dir + DOLL.file), sum = sha256(glb);
if (sum !== DOLL.sha) throw new Error(DOLL.file + ' does not match the recorded file: ' + sum);
asset('doll', glb, { name: DOLL.file, bytes: glb.length, sha256: sum }, DOLL.shuffle);
for (const [family, sha] of Object.entries(HATCHLINGS.files)) {
  const file = 'hatchling-' + family + '-felt' + '.glb', bytes = readFileSync(HATCHLINGS.dir + file), got = sha256(bytes);
  if (got !== sha) throw new Error(file + ' does not match the recorded file: ' + got);
  asset('hatchling-' + family, bytes, { name: file, bytes: bytes.length, sha256: got }, true);
}
for (const [family, sha] of Object.entries(BUDLINGS.files)) {
  const file = 'budling-' + family + '.glb', bytes = readFileSync(BUDLINGS.dir + file), got = sha256(bytes);
  if (got !== sha) throw new Error(file + ' does not match the recorded file: ' + got);
  asset('budling-' + family, bytes, { name: file, bytes: bytes.length, sha256: got }, true);
}
const placesMeta = JSON.parse(readFileSync(PLACES.dir + 'places.json', 'utf8')), placesBytes = readFileSync(PLACES.dir + PLACES.file);
if (sha256(placesBytes) !== placesMeta.sha256) throw new Error('places.bin does not match places.json');
asset('places', placesBytes, { sha256: placesMeta.sha256, count: placesMeta.places }, false);
if (HOSTED) for (const [dir, key, [file, sha]] of [AUDIO, RESIDENTS, GROUND, GROVE].flatMap(s => Object.entries(s.files).map(([k, f]) => [s.dir, k, f]))) {
  const bytes = readFileSync(dir + file), got = sha256(bytes);
  if (got !== sha) throw new Error(file + ' does not match the recorded file: ' + got);
  asset(key, bytes, { name: file, bytes: bytes.length, sha256: got }, false);
}
if (HOSTED) codeBlock = `<script type="application/json" id="manifest">${JSON.stringify(manifest)}</script>`;
const page = readFileSync('index.html', 'utf8').replace('%B85%', () => B85).replace('<!--CODE-->', () => codeBlock).replace('<!--EMBED-->', () => blocks.join('\n'));
if (!HOSTED && Buffer.byteLength(page) > LIMIT) throw new Error('page is over the 16 MiB limit: ' + Buffer.byteLength(page));
writeFileSync(OUT + '/index.html', page);
console.log(id, HOSTED ? 'hosted' : 'single page', 'doll ' + sum.slice(0, 12), 'code ' + codeBytes.length + ' bytes', 'index.html ' + Buffer.byteLength(page) + ' bytes');
