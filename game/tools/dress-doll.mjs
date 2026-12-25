// Makes the player's doll ready for the cloth Serena approved in the look-dev room (D-111, D-126):
//   node tools/dress-doll.mjs        reads assets/doll/h-doll-slim-half-light-packed.glb, writes assets/doll/h-doll-dressed-r03.glb
// Body, bones and every clip are the packed doll's own, untouched. What's new is a second set of cloth coordinates, the doll seen
// square-on from the nearest side in scene units, so a weave keeps one size everywhere: Meshy's own layout is cut into hundreds of scraps,
// which is where the blotches came from. It's the room's recipe (experiments/lookdev-room/models.mjs). The bumps are left out, since the
// library's cloths take their place, and so is the old sweater picture, for the smooth one from the room's paint.py.
// build.mjs holds the file's checksum.
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS, EXTMeshoptCompression } from '@gltf-transform/extensions';
import { MeshoptDecoder } from 'meshoptimizer/decoder';
import { MeshoptEncoder } from 'meshoptimizer/encoder';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready]);
const HOME = new URL('../../', import.meta.url).pathname, OUT = HOME + 'assets/doll/h-doll-dressed-r03.glb';
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const doc = await io.read(HOME + 'assets/doll/h-doll-slim-half-light-packed.glb'), root = doc.getRoot(), buffer = root.listBuffers()[0];

function lay(prim, scale) {
  const P = prim.getAttribute('POSITION'), N = prim.getAttribute('NORMAL'), I = prim.getIndices().getArray(), seen = new Map(), from = [], uv = [], index = [];
  for (let t = 0; t < I.length; t += 3) {
    const n = [0, 1, 2].map(k => N.getElement(I[t + k], [])).reduce((a, b) => a.map((x, i) => x + b[i]), [0, 0, 0]).map(Math.abs), axis = n[1] > n[0] && n[1] > n[2] ? 1 : n[0] > n[2] ? 0 : 2;
    for (let k = 0; k < 3; k++) {
      const i = I[t + k], id = i * 3 + axis; let at = seen.get(id);
      if (at === undefined) { seen.set(id, at = from.length); from.push(i); const p = P.getElement(i, []).map(x => x * scale); uv.push(axis === 0 ? p[2] : p[0], axis === 1 ? p[2] : -p[1]); }
      index.push(at);
    }
  }
  for (const s of prim.listSemantics()) {
    const a = prim.getAttribute(s), src = a.getArray(), w = a.getElementSize(), arr = new src.constructor(from.length * w); from.forEach((i, at) => { for (let k = 0; k < w; k++) arr[at * w + k] = src[i * w + k]; });
    prim.setAttribute(s, doc.createAccessor().setType(a.getType()).setNormalized(a.getNormalized()).setArray(arr).setBuffer(buffer));
  }
  // the blink, the smile and the seat are lists of how far each point moves, so they follow the points. Left short, a phone draws none of the body
  for (const t of prim.listTargets()) for (const s of t.listSemantics()) {
    const a = t.getAttribute(s), src = a.getArray(), w = a.getElementSize(), arr = new src.constructor(from.length * w); from.forEach((i, at) => { for (let k = 0; k < w; k++) arr[at * w + k] = src[i * w + k]; });
    t.setAttribute(s, doc.createAccessor().setType(a.getType()).setNormalized(a.getNormalized()).setArray(arr).setBuffer(buffer));
  }
  const add = (s, arr) => prim.setAttribute(s, doc.createAccessor().setType('VEC2').setArray(new Float32Array(arr)).setBuffer(buffer));
  if (!prim.getAttribute('TEXCOORD_0')) add('TEXCOORD_0', uv); add('TEXCOORD_1', uv);
  prim.setIndices(doc.createAccessor().setType('SCALAR').setArray(new (from.length < 65535 ? Uint16Array : Uint32Array)(index)).setBuffer(buffer)); return index.length / 3;
}
let triangles = 0; for (const n of root.listNodes()) if (n.getMesh()) for (const p of n.getMesh().listPrimitives()) triangles += lay(p, n.getScale()[0]);
for (const m of root.listMaterials()) { m.setNormalTexture(null).setMetallicRoughnessTexture(null).setOcclusionTexture(null); if (/Knit sweater \| knit/.test(m.getName())) m.getBaseColorTexture().setImage(readFileSync(HOME + 'experiments/lookdev-room/paint/doll-knit.jpg')).setMimeType('image/jpeg'); }
for (const t of root.listTextures()) if (!t.listParents().some(p => p.propertyType === 'Material')) t.dispose();
for (const a of root.listAccessors()) if (!a.listParents().some(p => p.propertyType !== 'Root')) a.dispose();
for (const e of root.listExtensionsUsed()) if (e.extensionName === 'EXT_meshopt_compression') e.dispose();
doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE });
const bytes = await io.writeBinary(doc); writeFileSync(OUT, bytes);
console.log(triangles, 'triangles,', (bytes.length / 1e6).toFixed(2), 'MB, SHA-256', createHash('sha256').update(bytes).digest('hex'));
