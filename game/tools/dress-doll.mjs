// Makes the player's doll ready for the cloth Serena approved in the look-dev room (D-111, D-126):
//   node tools/dress-doll.mjs        reads assets/doll/h-doll-slim-half-light-packed.glb, writes assets/doll/h-doll-dressed-r04.glb
// Body, bones and every clip are the packed doll's own, untouched. The trousers' waist, which was wider than the sweater over it and poked
// through, is taken in where the sweater covers it, and so is the body inside. What's new is a second set of cloth coordinates, the doll seen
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
const HOME = new URL('../../', import.meta.url).pathname, OUT = HOME + 'assets/doll/h-doll-dressed-r04.glb';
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
// from just under the hem up, drawn in toward the middle
function takeIn(P, s, t, much = 0.17, keep = () => 0, top = 9) {
  for (let i = 0; i < P.getCount(); i++) { const p = P.getElement(i, []).map((x, k) => x * s[k] + t[k]), h = Math.min(1, Math.max(0, (p[1] - 0.535) / 0.045)), k = 1 - much * h * h * (3 - 2 * h) * (1 - keep(i)) * Math.min(1, Math.max(0, (top - p[1]) / 0.12)); if (h) P.setElement(i, [(p[0] * k - t[0]) / s[0], (p[1] - t[1]) / s[1], (p[2] * k - t[2]) / s[2]]); }
}
// the legs, drawn in toward the middle of each trouser leg, from inside the turn-up to where the waist takes over
function slimLegs(P, s, t, cloth, much = 0.28) {
  const rows = {}; for (const [x, y, z] of cloth) { const r = rows[(x > 0 ? 'L' : 'R') + Math.round(y / 0.02)] ??= [9, -9, 9, -9]; r[0] = Math.min(r[0], x); r[1] = Math.max(r[1], x); r[2] = Math.min(r[2], z); r[3] = Math.max(r[3], z); }
  for (let i = 0; i < P.getCount(); i++) {
    const p = P.getElement(i, []).map((x, k) => x * s[k] + t[k]), r = rows[(p[0] > 0 ? 'L' : 'R') + Math.round(p[1] / 0.02)], h = Math.min(1, Math.max(0, (p[1] - 0.225) / 0.05)) * Math.min(1, Math.max(0, (0.58 - p[1]) / 0.06)); if (!r || !h) continue;
    if (p[0] < r[0] - 0.02 || p[0] > r[1] + 0.02) continue;      // a hand, hanging beside
    const k = much * h, cx = (r[0] + r[1]) / 2, cz = (r[2] + r[3]) / 2; P.setElement(i, [(p[0] + (cx - p[0]) * k - t[0]) / s[0], (p[1] - t[1]) / s[1], (p[2] + (cz - p[2]) * k - t[2]) / s[2]]);
  }
}
const denim = []; for (const n of root.listNodes()) for (const p of n.getMesh()?.listPrimitives() || []) if (/trousers \| corduroy/.test(p.getMaterial().getName())) { const P = p.getAttribute('POSITION'); for (let i = 0; i < P.getCount(); i++) denim.push(P.getElement(i, []).map((x, k) => x * n.getScale()[k] + n.getTranslation()[k])); }
let triangles = 0; for (const n of root.listNodes()) if (n.getMesh()) for (const p of n.getMesh().listPrimitives()) { triangles += lay(p, n.getScale()[0]); if (/trousers \| corduroy/.test(p.getMaterial().getName())) takeIn(p.getAttribute('POSITION'), n.getScale(), n.getTranslation());
  if (/skin/.test(p.getMaterial().getName())) { slimLegs(p.getAttribute('POSITION'), n.getScale(), n.getTranslation(), denim); const J = p.getAttribute('JOINTS_0'), W = p.getAttribute('WEIGHTS_0'), arm = n.getSkin().listJoints().map(b => /Arm|Forearm|Hand|Head/.test(b.getName())); takeIn(p.getAttribute('POSITION'), n.getScale(), n.getTranslation(), 0.30, i => { const w = W.getElement(i, []); return J.getElement(i, []).reduce((a, j, k) => a + (arm[j] ? w[k] : 0), 0); }, 0.95); } }
for (const m of root.listMaterials()) { m.setNormalTexture(null).setMetallicRoughnessTexture(null).setOcclusionTexture(null); if (/Knit sweater \| knit/.test(m.getName())) m.getBaseColorTexture().setImage(readFileSync(HOME + 'experiments/lookdev-room/paint/doll-knit.jpg')).setMimeType('image/jpeg'); }
for (const t of root.listTextures()) if (!t.listParents().some(p => p.propertyType === 'Material')) t.dispose();
for (const a of root.listAccessors()) if (!a.listParents().some(p => p.propertyType !== 'Root')) a.dispose();
for (const e of root.listExtensionsUsed()) if (e.extensionName === 'EXT_meshopt_compression') e.dispose();
doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE });
const bytes = await io.writeBinary(doc); writeFileSync(OUT, bytes);
console.log(triangles, 'triangles,', (bytes.length / 1e6).toFixed(2), 'MB, SHA-256', createHash('sha256').update(bytes).digest('hex'));
