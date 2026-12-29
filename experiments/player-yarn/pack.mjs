// The phone's copy of a style from hair.py, packed as slim.mjs packs a character. node pack.mjs IN.glb OUT.glb
import { createRequire } from 'node:module'; import fs from 'node:fs';
const T = createRequire(new URL('../../asset-foundry/felt-yarn-character/scripts/slim.mjs', import.meta.url)), get = n => import(T.resolve(n));
const { NodeIO } = await get('@gltf-transform/core'), { ALL_EXTENSIONS, EXTTextureWebP } = await get('@gltf-transform/extensions'), { draco } = await get('@gltf-transform/functions'), draco3d = T('draco3dgltf'), sharp = T('sharp'), [IN, OUT] = process.argv.slice(2);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'draco3d.encoder': await draco3d.createEncoderModule() }), doc = await io.read(IN); doc.createExtension(EXTTextureWebP).setRequired(true);
for (const t of doc.getRoot().listTextures()) t.setImage(await sharp(t.getImage()).webp({ quality: 86, alphaQuality: 40, effort: 6, smartSubsample: true }).toBuffer()).setMimeType('image/webp');
await doc.transform(draco({ method: 'edgebreaker', encodeSpeed: 0, decodeSpeed: 5, quantizationVolume: 'scene', quantizePosition: 13, quantizeNormal: 8, quantizeTexcoord: 12, quantizeColor: 8 }));
const g = await io.writeBinary(doc); fs.writeFileSync(OUT, g); console.log(OUT, g.length);
