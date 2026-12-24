// Makes the room's working copies of the models. The originals in assets/ are only read.
// Each point gets a second set of texture coordinates (uv1): the model seen square-on from its nearest side, in scene
// units, so a tiled cloth keeps one scale everywhere. Meshy's own layout (uv0) is cut into hundreds of scraps and is
// kept only for the painted colours, which is where the doll's eyes, smile and blush are.
//   node models.mjs OUT_DIR
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
const root = new URL('../../', import.meta.url).pathname, need = createRequire(root + 'game/package.json'), get = async n => import(need.resolve(n));
const { NodeIO, Document } = await get('@gltf-transform/core'), { ALL_EXTENSIONS } = await get('@gltf-transform/extensions'), { MeshoptDecoder } = await get('meshoptimizer/decoder');
const { MeshoptSimplifier: Simple } = await get('meshoptimizer/simplifier'); await Promise.all([MeshoptDecoder.ready, Simple.ready]);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder }), out = process.argv[2];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); };

// soft where the surface is round, crisp past about 45 degrees. The Meshy parts arrive with no normals at all
function normals(pos, tri) {
  const face = [], around = new Map(), key = i => pos[i].map(x => Math.round(x * 2e4)).join();
  for (let t = 0; t < tri.length; t += 3) { const [a, b, c] = [0, 1, 2].map(k => pos[tri[t + k]]), n = cross(sub(b, a), sub(c, a)); face.push(n); for (let k = 0; k < 3; k++) { const id = key(tri[t + k]); (around.get(id) || around.set(id, []).get(id)).push(t / 3); } }
  const dir = face.map(unit);
  return tri.map((i, c) => { const me = dir[c / 3 | 0], s = [0, 0, 0]; for (const f of around.get(key(i))) if (dir[f][0] * me[0] + dir[f][1] * me[1] + dir[f][2] * me[2] > 0.7) for (let k = 0; k < 3; k++) s[k] += face[f][k]; return unit(s); });
}
function boxed(doc, prim, scale) {
  const buffer = doc.getRoot().listBuffers()[0], P = prim.getAttribute('POSITION'), I = prim.getIndices(), tri = I ? [...I.getArray()] : [...Array(P.getCount()).keys()], pos = [...Array(P.getCount())].map((_, i) => P.getElement(i, []));
  const N = prim.getAttribute('NORMAL'), corner = N ? null : normals(pos, tri), seen = new Map(), from = [], uv = [], nor = [], index = [];
  for (let t = 0; t < tri.length; t += 3) {
    const ns = [0, 1, 2].map(k => N ? N.getElement(tri[t + k], []) : corner[t + k]), n = ns.reduce((a, b) => a.map((x, i) => x + b[i]), [0, 0, 0]).map(Math.abs), axis = n[1] > n[0] && n[1] > n[2] ? 1 : n[0] > n[2] ? 0 : 2;
    for (let k = 0; k < 3; k++) {
      const i = tri[t + k], id = i + '/' + axis + (N ? '' : '/' + ns[k].map(x => x.toFixed(2)).join()); let v = seen.get(id);
      if (v === undefined) { seen.set(id, v = from.length); from.push(i); const p = pos[i].map(x => x * scale); uv.push(axis === 0 ? p[2] : p[0], axis === 1 ? p[2] : -p[1]); if (!N) nor.push(...ns[k]); }
      index.push(v);
    }
  }
  for (const s of prim.listSemantics()) {
    if (/^TEXCOORD_[1-9]|TANGENT/.test(s)) { prim.setAttribute(s, null); continue; }
    const a = prim.getAttribute(s), src = a.getArray(), w = a.getElementSize(), arr = new src.constructor(from.length * w); from.forEach((i, v) => { for (let k = 0; k < w; k++) arr[v * w + k] = src[i * w + k]; });
    prim.setAttribute(s, doc.createAccessor().setType(a.getType()).setNormalized(a.getNormalized()).setArray(arr).setBuffer(buffer));
  }
  const add = (s, type, arr) => prim.setAttribute(s, doc.createAccessor().setType(type).setArray(new Float32Array(arr)).setBuffer(buffer));
  if (!N) add('NORMAL', 'VEC3', nor);
  if (!prim.getAttribute('TEXCOORD_0')) add('TEXCOORD_0', 'VEC2', uv); add('TEXCOORD_1', 'VEC2', uv);
  prim.setIndices(doc.createAccessor().setType('SCALAR').setArray(new (from.length < 65535 ? Uint16Array : Uint32Array)(index)).setBuffer(buffer)); return index.length / 3;
}
async function save(doc, name) {
  const r = doc.getRoot(); for (const e of r.listExtensionsUsed()) if (e.extensionName === 'EXT_meshopt_compression') e.dispose();
  for (const t of r.listTextures()) if (!t.listParents().some(p => p.propertyType === 'Material')) t.dispose();
  for (const a of r.listAccessors()) if (!a.listParents().some(p => p.propertyType !== 'Root')) a.dispose();
  const b = await io.writeBinary(doc); writeFileSync(`${out}/${name}.glb`, b); console.log(name, (b.length / 1e6).toFixed(1) + ' MB');
}

const doll = await io.read(root + 'assets/doll/h-doll-slim-half-light-packed.glb');
for (const a of doll.getRoot().listAnimations()) if (a.getName() !== 'Idle') { for (const c of [...a.listChannels(), ...a.listSamplers()]) c.dispose(); a.dispose(); }
for (const m of doll.getRoot().listMaterials()) m.setNormalTexture(null).setMetallicRoughnessTexture(null).setOcclusionTexture(null);     // the library's maps take their place
for (const n of doll.getRoot().listNodes()) if (n.getMesh()) for (const p of n.getMesh().listPrimitives()) boxed(doll, p, n.getScale()[0]);
await save(doll, 'doll');
for (const [name, file, scale] of [['recipe-book', 'assets/mallow/props/CH-22-recipe-book-r01.glb', 0.5]]) {
  const d = await io.read(root + file); for (const n of d.getRoot().listNodes()) if (n.getMesh()) { for (const p of n.getMesh().listPrimitives()) { boxed(d, p, scale); p.setMaterial(d.createMaterial(n.getName())); } }
  await save(d, name);
}
// the same shape with fewer points: only where the outline, the shading and the painted colours stay put without them
function lighten(doc, prim, triangles) {
  const get = s => prim.getAttribute(s).getArray(), P = Float32Array.from(get('POSITION')), n = P.length / 3, N = get('NORMAL'), U = get('TEXCOORD_0'), At = new Float32Array(n * 5); for (let i = 0; i < n; i++) At.set([N[i * 3], N[i * 3 + 1], N[i * 3 + 2], U[i * 2], U[i * 2 + 1]], i * 5);
  const [idx] = Simple.simplifyWithAttributes(Uint32Array.from(prim.getIndices().getArray()), P, 3, At, 5, [0.05, 0.05, 0.05, 0.5, 0.5], null, triangles * 3, 1, ['Permissive']), to = new Map(); for (const i of idx) if (!to.has(i)) to.set(i, to.size);
  for (const s of prim.listSemantics()) { const a = prim.getAttribute(s), src = a.getArray(), w = a.getElementSize(), arr = new src.constructor(to.size * w); for (const [i, v] of to) for (let k = 0; k < w; k++) arr[v * w + k] = src[i * w + k]; a.setArray(arr); } prim.getIndices().setArray(Uint16Array.from(idx, i => to.get(i)));
}
// what stands under the trees and hangs in them, with their own painted colours
for (const [name, file, light] of [['lantern', 'assets/lantern/PRP-008-lantern-r01.glb'], ['stone', 'assets/stone/NAT-001-stone-r01.glb'], ['mushrooms', 'assets/mushrooms/BOT-025-mushrooms-r01.glb'], ['boulder', 'assets/stone/NAT-001-stone-r01.glb', 1500]]) {
  const d = await io.read(root + file); for (const n of d.getRoot().listNodes()) if (n.getMesh()) for (const p of n.getMesh().listPrimitives()) { boxed(d, p, 0.3); if (light) lighten(d, p, light); } await save(d, name);
}
