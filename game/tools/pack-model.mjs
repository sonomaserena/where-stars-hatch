// Packs a GLB for the phone (D-063): meshopt-compressed, quantized geometry and animation, with every bone,
// material name, extra and animation track kept, keyframes as authored and 16-bit rotations. Textures are left
// as they are. Edits the game would otherwise make to raw data at load must be baked in first:
// --walk-in-place zeroes the Walk clip's forward travel on Root, as doll.js walkInPlace does for a raw doll.
//
//   node tools/pack-model.mjs IN.glb OUT.glb [--walk-in-place]
//
// Prints the hashes and sizes. Then validate the result, render it beside the original in the same poses
// (research/asset-delivery/doll-trial) and record both hashes before the build uses it.
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const args = process.argv.slice(2), walk = args.includes('--walk-in-place');
const [input, output] = args.filter(a => !a.startsWith('--'));
if (!input || !output) throw new Error('Usage: node tools/pack-model.mjs IN.glb OUT.glb [--walk-in-place]');

const tmp = mkdtempSync(join(tmpdir(), 'pack-')), staged = join(tmp, 'staged.glb');
try {
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS), doc = await io.read(input);
  if (walk) {
    const clip = doc.getRoot().listAnimations().find(a => a.getName() === 'Walk');
    if (!clip) throw new Error('--walk-in-place: no Walk clip');
    let zeroed = 0;
    for (const ch of clip.listChannels()) {
      if (ch.getTargetNode()?.getName() !== 'Root' || ch.getTargetPath() !== 'translation') continue;
      const acc = ch.getSampler().getOutput(), arr = acc.getArray().slice();
      for (let i = 0; i < acc.getCount(); i++) { arr[i * 3 + 2] = 0; zeroed++; }
      acc.setArray(arr);
    }
    console.log('walk in place: zeroed', zeroed);
  }
  await io.write(staged, doc);
  const gltfpack = new URL('../node_modules/gltfpack/cli.js', import.meta.url).pathname;
  execFileSync(process.execPath, [gltfpack, '-i', staged, '-o', output, '-cc', '-kn', '-km', '-ke', '-ac', '-af', '0', '-ar', '16'], { stdio: 'inherit' });
} finally { rmSync(tmp, { recursive: true, force: true }); }

const sha = f => createHash('sha256').update(readFileSync(f)).digest('hex');
for (const f of [input, output]) {
  const b = readFileSync(f);
  console.log(f, b.length, 'bytes,', gzipSync(b, { level: 9 }).length, 'gzipped, SHA-256', sha(f));
}
