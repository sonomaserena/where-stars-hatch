import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const base = '../../../../research/phase-3/03-assets/fixture-manifest.json';
const frozen = '1a3a9a92db4bc9c7dc23f1d50249072e2e56e32f';
const approvedManifest = 'cce0dc95c3154ba67e01e95ed2af56cf4d09bde8a3070c90c2e71d0de489096d';
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const specBytes = readFileSync(base);
if (sha256(specBytes) !== approvedManifest) throw new Error('Frozen manifest hash mismatch');
const spec = JSON.parse(specBytes);
const assets = [spec.assets['kaykit-knight'].original_runtime_glb, spec.assets['static-controls'].derived_glb];
const shared = '../shared';
for (const asset of assets) {
  const bytes = readFileSync(resolve(shared, asset.path));
  if (bytes.length !== asset.bytes || sha256(bytes) !== asset.sha256) throw new Error('Frozen asset mismatch: ' + asset.path);
}

const inputs = ['package.json', 'package-lock.json', 'index.html', 'build.mjs', 'main.js', 'probe.js', 'ASSET-NOTICES.txt'];
const digest = createHash('sha256');
for (const file of inputs) digest.update(file + '\0').update(readFileSync(file));
digest.update(approvedManifest).update(assets.map(asset => asset.sha256).join(''));
const source = digest.digest('hex');
const id = 'P3-03B-' + source.slice(0, 12);
rmSync('dist', { recursive: true, force: true });
mkdirSync('dist');
await build({
  entryPoints: ['main.js'], outfile: 'dist/app.js', bundle: true, minify: true,
  format: 'esm', legalComments: 'eof', target: ['safari15'],
  define: { BUILD_ID: JSON.stringify(id) },
});
const copied = {
  'index.html': 'index.html',
  'fixture-manifest.json': base,
  'Knight.glb': resolve(shared, assets[0].path),
  'controls.glb': resolve(shared, assets[1].path),
  'ASSET-NOTICES.txt': 'ASSET-NOTICES.txt',
  'KAYKIT-LICENSE.txt': '../shared/inputs/kaykit/LICENSE.txt',
  'BABYLON-LICENSE.txt': 'node_modules/@babylonjs/core/license.md',
  'BABYLON-NOTICE.txt': 'node_modules/@babylonjs/core/NOTICE.md',
  'BABYLON-LOADERS-LICENSE.txt': 'node_modules/@babylonjs/loaders/license.md',
  'ESBUILD-LICENSE.txt': 'node_modules/esbuild/LICENSE.md',
};
for (const [destination, origin] of Object.entries(copied)) copyFileSync(origin, 'dist/' + destination);
const files = readdirSync('dist').sort().map(file => {
  const bytes = readFileSync('dist/' + file);
  return { file, bytes: bytes.length, sha256: sha256(bytes) };
});
writeFileSync('dist/build.json', JSON.stringify({
  id, source, frozen, approvedManifest, inputs, engine: '@babylonjs/core@9.38.0',
  loader: '@babylonjs/loaders@9.38.0', bundler: 'esbuild@0.27.0',
  totals_exclude: 'build.json', payloadBytes: files.reduce((total, entry) => total + entry.bytes, 0), files,
}, null, 2) + '\n');
console.log(id);
