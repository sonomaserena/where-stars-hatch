// Unpacks a character's skinned pieces for cloth.py. node open.mjs IN.glb OUT_FOLDER
import { createRequire } from 'node:module'; import fs from 'node:fs';
const T = createRequire(new URL('../../asset-foundry/felt-yarn-character/scripts/slim.mjs', import.meta.url)), get = n => import(T.resolve(n)), [IN, OUT] = process.argv.slice(2);
const { NodeIO } = await get('@gltf-transform/core'), { ALL_EXTENSIONS } = await get('@gltf-transform/extensions'), draco = T('draco3dgltf');
const root = (await new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'draco3d.decoder': await draco.createDecoderModule() }).read(IN)).getRoot(), index = [];
for (const n of root.listNodes()) if (n.getMesh() && n.getSkin()) for (const p of n.getMesh().listPrimitives()) {
  const k = index.length, put = (name, a) => fs.writeFileSync(`${OUT}/${k}.${name}`, Buffer.from(a.buffer, a.byteOffset, a.byteLength)); index.push({ k, name: n.getName() + '|' + p.getMaterial().getName() }); put('ix', Uint32Array.from(p.getIndices().getArray()));
  for (const s of p.listSemantics()) { const a = p.getAttribute(s), c = a.getElementSize(), o = new Float32Array(a.getCount() * c), e = []; for (let i = 0; i < a.getCount(); i++) { a.getElement(i, e); for (let j = 0; j < c; j++) o[i * c + j] = e[j]; } put(s, o); }
}
fs.writeFileSync(OUT + '/index.json', JSON.stringify(index));
