// Makes the phone version. node slim.mjs mrs-birdsong_textured.glb mrs-birdsong_mobile.glb
// Needs: npm i @gltf-transform/core@4 @gltf-transform/extensions@4 @gltf-transform/functions@4 draco3dgltf sharp
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS, EXTTextureWebP } from '@gltf-transform/extensions'; import { draco, prune, dedup, compactPrimitive, unweldPrimitive } from '@gltf-transform/functions';
import draco3d from 'draco3dgltf'; import sharp from 'sharp'; import fs from 'node:fs';
const [IN, OUT] = process.argv.slice(2), io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'draco3d.encoder': await draco3d.createEncoderModule(), 'draco3d.decoder': await draco3d.createDecoderModule() });
const doc = await io.read(IN), root = doc.getRoot(); doc.createExtension(EXTTextureWebP).setRequired(true);
// each picture at the size it earns. Her head is what people pinch in on, so its colour keeps more than the rest
const SIZE = { 'Head colour': [2048, 74], 'Body colour': [1024, 82], 'Head normal': [1024, 84], 'Body normal': [1024, 84], 'Head occlusion': [512, 80], 'Body occlusion': [512, 80], 'Fuzz yarn': [512, 60], 'Fuzz felt': [512, 60] };
for (const t of root.listTextures()) { const [s, q] = SIZE[t.getName()]; let im = sharp(t.getImage()).resize(s, s, { kernel: 'lanczos3' }); const b = await im.webp({ quality: q, alphaQuality: 70, effort: 6, smartSubsample: true }).toBuffer(); console.log(t.getName(), s, (b.length / 1024 | 0) + ' KB'); t.setImage(b).setMimeType('image/webp'); }
for (const m of root.listMeshes()) for (const p of m.listPrimitives()) { if (!m.getName().startsWith('Fuzz')) p.setAttribute('TEXCOORD_1', null); if (!p.listTargets().length) compactPrimitive(p); }   // each cloth keeps only its own points
await doc.transform(prune({ keepAttributes: true }), dedup({ keepUniqueNames: true }), draco({ method: 'edgebreaker', encodeSpeed: 0, decodeSpeed: 5, quantizationVolume: 'scene', quantizePosition: 13, quantizeNormal: 8, quantizeTexcoord: 12, quantizeColor: 8, quantizeGeneric: 12 }));
// PlayCanvas drops blend shapes from Draco pieces, so the ones that blink stay plain. Draco skips anything without an index
for (const m of root.listMeshes()) for (const p of m.listPrimitives()) if (p.listTargets().length) unweldPrimitive(p);
const g = await io.writeBinary(doc); fs.writeFileSync(OUT, g); console.log('WROTE', OUT, (g.length / 1e6).toFixed(2), 'MB');
