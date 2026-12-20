// Prints what a Moonbell GLB actually holds: meshes, attributes, morph targets, skin, clips, materials, extensions.
// Uses the game's pinned glTF-Transform (game/node_modules), so run `npm ci` in game/ first.
//
//   node assets/moonbell/inspect_glb.mjs FILE.glb [FILE2.glb ...]   (add --json for machine-readable output)
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

const require = createRequire(new URL('../../game/package.json', import.meta.url));
const { NodeIO } = require('@gltf-transform/core');
const { ALL_EXTENSIONS } = require('@gltf-transform/extensions');
const { MeshoptDecoder } = require('meshoptimizer');

const args = process.argv.slice(2), json = args.includes('--json');
await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
const out = [];
for (const file of args.filter(a => !a.startsWith('--'))) {
  const bytes = readFileSync(file), doc = await io.readBinary(new Uint8Array(bytes)), r = doc.getRoot();
  const meshes = r.listMeshes().map(m => m.listPrimitives().map(p => ({
    mesh: m.getName(), material: p.getMaterial()?.getName(), vertices: p.getAttribute('POSITION').getCount(),
    triangles: p.getIndices() ? p.getIndices().getCount() / 3 : p.getAttribute('POSITION').getCount() / 3,
    attributes: p.listSemantics(), morphTargets: p.listTargets().length,
  }))).flat();
  const clips = r.listAnimations().map(a => {
    const paths = {};
    for (const c of a.listChannels()) paths[c.getTargetPath()] = (paths[c.getTargetPath()] || 0) + 1;
    const dur = Math.max(...a.listSamplers().map(s => s.getInput().getMax([])[0]));
    return { name: a.getName(), channels: paths, seconds: +dur.toFixed(3) };
  });
  const materials = r.listMaterials().map(m => ({ name: m.getName(), emissive: m.getEmissiveFactor().map(x => +x.toFixed(4)),
    roughness: +m.getRoughnessFactor().toFixed(3), extensions: m.listExtensions().map(e => e.extensionName) }));
  const rec = {
    file, bytes: bytes.length, gzipped: gzipSync(bytes, { level: 9 }).length, sha256: createHash('sha256').update(bytes).digest('hex'),
    triangles: meshes.reduce((s, m) => s + m.triangles, 0), meshes, clips, materials,
    joints: r.listSkins().map(s => s.listJoints().map(j => j.getName())), extensionsUsed: r.listExtensionsUsed().map(e => e.extensionName),
  };
  out.push(rec);
  if (!json) {
    console.log(`${file}\n  ${rec.bytes} bytes, ${rec.gzipped} gzipped, SHA-256 ${rec.sha256}\n  ${rec.triangles} triangles`);
    for (const m of meshes) console.log(`  mesh ${m.mesh} (${m.material}) ${m.vertices} verts ${m.triangles} tris [${m.attributes}] morphs ${m.morphTargets}`);
    for (const c of clips) console.log(`  clip ${c.name} ${c.seconds}s ${JSON.stringify(c.channels)}`);
    for (const m of materials) console.log(`  material ${m.name} emissive ${m.emissive} roughness ${m.roughness} ${m.extensions}`);
    console.log(`  joints ${rec.joints.map(j => j.length)}: ${rec.joints.flat().join(' ')}\n  extensions ${rec.extensionsUsed}`);
  }
}
if (json) console.log(JSON.stringify(out, null, 1));
