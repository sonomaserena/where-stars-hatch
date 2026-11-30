import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import { readFileSync, mkdirSync, rmSync, copyFileSync, writeFileSync } from 'node:fs';

const inputs = ['package.json', 'package-lock.json', '../babylon/scene.json',
  'index.html', 'geometry.mjs', 'main.js', 'build.mjs'];
const hash = createHash('sha256');
for (const file of inputs) {
  hash.update(file + '\0');
  hash.update(readFileSync(file));
}
const source = hash.digest('hex');
const buildId = 'P3-02B-' + source.slice(0, 12);
rmSync('dist', { recursive: true, force: true });
mkdirSync('dist');
await build({
  entryPoints: ['main.js'], outfile: 'dist/app.js', bundle: true, minify: true,
  legalComments: 'eof', target: ['safari15'], define: { BUILD_ID: JSON.stringify(buildId) }
});
copyFileSync('index.html', 'dist/index.html');
copyFileSync('node_modules/playcanvas/LICENSE', 'dist/PLAYCANVAS-LICENSE.txt');
writeFileSync('dist/THIRD-PARTY-NOTICES.txt',
  'PlayCanvas Engine 2.24.2 is distributed under MIT. See PLAYCANVAS-LICENSE.txt.\n' +
  'The package type declarations and esbuild are build dependencies and are excluded from the runtime.\n');
const metadata = { build: buildId, source, inputs, engine: 'playcanvas@2.24.2', bundler: 'esbuild@0.27.0' };
writeFileSync('dist/build.json', JSON.stringify(metadata, null, 2) + '\n');
console.log(JSON.stringify(metadata));
