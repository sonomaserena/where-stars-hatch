// Makes the light people the game carries (D-171) from the full ones in assets/residents, which stay as they are.
// Needs, once, in game/: npm i --no-save draco3dgltf @gltf-transform/functions@4
//   node tools/bake-light.mjs [name …]      writes assets/residents/light/NAME.glb, NAME-shade.bin and NAME-skin.bin
// Every point kept is where it was, with its own colour, wool, bones and shade. The face, eyes, brows and mouth keep every triangle.
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { draco, prune, compactPrimitive, unweldPrimitive } from '@gltf-transform/functions';
import draco3d from 'draco3dgltf';
import { MeshoptSimplifier as S } from 'meshoptimizer/simplifier';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, mkdtempSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { packShade, fingerprint } from '../src/core/shade.js';

const dir = new URL('../../assets/residents/', import.meta.url).pathname, out = dir + 'light/', weld = new URL('../../asset-foundry/felt-yarn-character/scripts/weld.py', import.meta.url).pathname;
const MODELS = ['player', 'player-bare', 'player-hair-afro', 'player-hair-puffs', 'player-hair-locs', 'player-hair-braids', 'angler'];
// how much of each cloth is kept, how far its surface may move as a share of its piece's size, and how much its roundness counts.
// A loc is one thick rope, and its end shows corners first, so locs are held much closer than hair in small loops.
// The fibres are what makes them wool, so they keep more of those too
const LOCS = { 'Hair yarn': { ratio: 0.2, error: 0.0025, turn: 0.6 }, 'Loose wool': { strands: 0.7 } };
const KEEP = [[/^Loose wool/, { strands: 0.3 }], [/^Fuzz\.2|^Fuzz\.\d Skin/, { none: true }], [/^Fuzz\.1/, { ratio: 0.3, error: 0.01 }],
  [/yarn$/, { ratio: 0.2, error: 0.005, turn: 0.5 }], [/^(Knit|Ribbing)$/, { ratio: 0.4, error: 0.003, turn: 0.6 }], [/^(Cloth|Shoe|Sage|Boot) felt$/, { ratio: 0.4, error: 0.002, turn: 1 }]];
const NO_SHADOW = /^Fuzz|^Loose wool|^Eye light|^Lash thread|^Skin felt/, SHADOW = { ratio: 0.05, error: 0.03 };

// the game's own unpacker reads every file, so points come in the order the game will have them
const box = mkdtempSync(tmpdir() + '/light-'); copyFileSync(dir + 'draco/draco_decoder_gltf.js', box + '/d.cjs');
const decoder = await createRequire(import.meta.url)(box + '/d.cjs')({ wasmBinary: readFileSync(dir + 'draco/draco_decoder_gltf.wasm') });
await S.ready; S.useExperimentalFeatures = true;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'draco3d.decoder': decoder, 'draco3d.encoder': await draco3d.createEncoderModule() });

function plain(a) { const n = a.getCount(), k = a.getElementSize(), o = new Float32Array(n * k), e = []; for (let i = 0; i < n; i++) { a.getElement(i, e); for (let j = 0; j < k; j++) o[i * k + j] = e[j]; } return o; }
const thin = (ix, pos, nor, { ratio, error, turn = 0.3 }) => {
  const want = Math.max(12, Math.floor(ix.length / 3 * ratio) * 3);
  return (nor ? S.simplifyWithAttributes(ix, pos, 3, nor, 3, [turn, turn, turn], null, want, error) : S.simplify(ix, pos, 3, want, error))[0];
};
// loose fibres are separate little pieces: keep whole ones, spread evenly, and never cut one short. gone: ones the game has always hidden
function someStrands(ix, pos, count, share, gone) {
  const up = Int32Array.from({ length: count }, (_, i) => i), root = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }, at = new Map();
  for (let i = 0; i < count; i++) { const k = pos[i * 3] + ',' + pos[i * 3 + 1] + ',' + pos[i * 3 + 2]; if (at.has(k)) up[root(i)] = root(at.get(k)); else at.set(k, i); }
  for (let i = 0; i < ix.length; i += 3) { up[root(ix[i + 1])] = root(ix[i]); up[root(ix[i + 2])] = root(ix[i]); }
  const n = new Map(), keep = []; for (let i = 0; i < ix.length; i += 3) { if (gone(ix[i])) continue; const r = root(ix[i]); if (!n.has(r)) n.set(r, n.size); if ((n.get(r) * 0.61803398875) % 1 < share) keep.push(ix[i], ix[i + 1], ix[i + 2]); }
  return Uint32Array.from(keep);
}
const tris = doc => doc.getRoot().listMeshes().reduce((s, m) => s + m.listPrimitives().reduce((t, p) => t + (p.getIndices() || p.getAttribute('POSITION')).getCount() / 3, 0), 0);

mkdirSync(out, { recursive: true });
for (const name of process.argv.length > 2 ? process.argv.slice(2) : MODELS) {
  const source = readFileSync(dir + name + '.glb'), doc = await io.readBinary(new Uint8Array(source)), root = doc.getRoot(), full = tris(doc);
  // the baked skin says which old fibres lay on it, five points to a fibre. They go here for good, so its copy lists none
  let bald = new Uint8Array(0); const baked = dir + name + '-skin.bin';
  if (existsSync(baked)) {
    const b = readFileSync(baked), n = b.readUInt32LE(0), h = JSON.parse(b.subarray(4, 4 + n)), [at, len] = h.parts.bald; bald = b.subarray(4 + n + at, 4 + n + at + len);
    if (Object.values(h.parts).some(([a]) => a > at)) throw new Error('the fibre list is no longer last in ' + baked);
    h.parts.bald = [at, 0]; let j = JSON.stringify(h); j += ' '.repeat((4 - j.length % 4) % 4); const size = Buffer.alloc(4); size.writeUInt32LE(j.length); writeFileSync(out + name + '-skin.bin', Buffer.concat([size, Buffer.from(j), b.subarray(4 + n, 4 + n + at)]));
  }
  const report = {};
  for (const mesh of root.listMeshes()) {
    for (const p of mesh.listPrimitives()) {
      const cloth = p.getMaterial()?.getName() || '', rule = name.endsWith('locs') && LOCS[cloth] || KEEP.find(([r]) => r.test(cloth))?.[1]; if (!rule || p.listTargets().length) continue;
      if (rule.none) { p.dispose(); continue; }
      const P = p.getAttribute('POSITION'), pos = plain(P), ix = Uint32Array.from(p.getIndices().getArray());
      const list = rule.strands ? someStrands(ix, pos, P.getCount(), rule.strands, i => { const r = Math.floor(i / 5); return bald[r >> 3] >> (r & 7) & 1; }) : thin(ix, pos, plain(p.getAttribute('NORMAL')), rule);
      report[cloth] = (report[cloth] || 0) + list.length / 3;
      p.setIndices(doc.createAccessor().setType('SCALAR').setArray(list).setBuffer(root.listBuffers()[0])); compactPrimitive(p);
    }
    if (!mesh.listPrimitives().length) { for (const n of root.listNodes()) if (n.getMesh() === mesh) n.dispose(); mesh.dispose(); }
  }
  root.getAsset().extras = { from: name + '.glb', fingerprint: fingerprint(source) };
  await doc.transform(prune({ keepAttributes: true, keepLeaves: true, keepExtras: true }), draco({ method: 'edgebreaker', encodeSpeed: 0, decodeSpeed: 5, quantizationVolume: 'scene', quantizePosition: 14, quantizeNormal: 9, quantizeTexcoord: 12, quantizeColor: 8, quantizeGeneric: 12 }));
  for (const m of root.listMeshes()) for (const p of m.listPrimitives()) if (p.listTargets().length) unweldPrimitive(p);      // PlayCanvas drops blend shapes from Draco pieces, so these stay plain
  writeFileSync(box + '/a.glb', await io.writeBinary(doc)); execFileSync('python3', [weld, box + '/a.glb', out + name + '.glb']);
  const file = readFileSync(out + name + '.glb'), done = await io.readBinary(new Uint8Array(file)), parts = [];
  done.getRoot().listMeshes().forEach((mesh, m) => mesh.listPrimitives().forEach((p, i) => {
    if (NO_SHADOW.test(p.getMaterial()?.getName() || '') || p.listTargets().length) return;
    const P = p.getAttribute('POSITION'); parts.push({ mesh: m, part: i, count: P.getCount(), shade: thin(Uint32Array.from(p.getIndices().getArray()), plain(P), null, SHADOW) });
  }));
  const shade = packShade(parts, fingerprint(file)); writeFileSync(out + name + '-shade.bin', shade);
  console.log(name, 'triangles', full, '→', tris(done), 'shadow', parts.reduce((s, p) => s + p.shade.length / 3, 0), 'file', (source.length / 1e6).toFixed(2), '→', (file.length / 1e6).toFixed(2), 'MB', JSON.stringify(report));
}
