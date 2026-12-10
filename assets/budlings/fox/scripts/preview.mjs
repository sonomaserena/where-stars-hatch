// A companion as the game would draw it, for a still render: the felt painted by the game's own
// prepareCreature(), with its face pieces (eyes, blush, mouth, markings) and, for a budling, its two wing
// buds, baked into the GLB at rest as extra coloured meshes. Render it with turntable.py --paint.
//
//   node preview.mjs <model.glb> <family> <hatchling|budling> <out.glb> [--game=<game dir>] [--buds=#hex]
//
// --game points at a game checkout (default: this repository's), so an older model can be drawn with the
// code it was made for. Without a look, the companion wears its family's own felt.
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const args = process.argv.slice(2), opt = k => args.find(a => a.startsWith('--' + k + '='))?.split('=')[1];
const [model, family, stage, out] = args.filter(a => !a.startsWith('--'));
const game = resolve(opt('game') || resolve(dirname(fileURLToPath(import.meta.url)), '../../../../game'));
const { prepareCreature, readGlb, writeGlb } = await import(pathToFileURL(resolve(game, 'src/core/creatures.js')));
const props = await import(pathToFileURL(resolve(game, 'src/core/props.js')));
const { quatMul } = await import(pathToFileURL(resolve(game, 'src/core/math.js')));

const prep = prepareCreature(new Uint8Array(readFileSync(model)), family, null, stage);
const g = readGlb(prep.glb), json = g.json, chunks = [g.bin];
let size = g.bin.length;
const push = (arr, target) => {
  const pad = (4 - size % 4) % 4; if (pad) { chunks.push(new Uint8Array(pad)); size += pad; }
  const bytes = new Uint8Array(arr.buffer, arr.byteOffset, arr.byteLength).slice();
  json.bufferViews.push({ buffer: 0, byteOffset: size, byteLength: bytes.length, ...(target ? { target } : {}) });
  chunks.push(bytes); size += bytes.length; return json.bufferViews.length - 1;
};
const accessor = (arr, type, ctype, target, mm) => {
  const k = { SCALAR: 1, VEC3: 3, VEC4: 4 }[type], acc = { bufferView: push(arr, target), componentType: ctype, count: arr.length / k, type };
  if (mm) { acc.min = [0, 1, 2].map(i => Math.min(...arr.filter((_, j) => j % 3 === i))); acc.max = [0, 1, 2].map(i => Math.max(...arr.filter((_, j) => j % 3 === i))); }
  json.accessors.push(acc); return json.accessors.length - 1;
};
// a bone's rest position: its inverse bind matrix is a plain shift (the rigs have no rest turns)
const skin = json.skins[0], ibmAcc = json.accessors[skin.inverseBindMatrices], ibmView = json.bufferViews[ibmAcc.bufferView];
const ibm = new Float32Array(g.bin.buffer.slice(g.bin.byteOffset + (ibmView.byteOffset || 0), g.bin.byteOffset + (ibmView.byteOffset || 0) + ibmAcc.count * 64));
const boneAt = name => { const j = skin.joints.findIndex(i => json.nodes[i].name === name); return [-ibm[j * 16 + 12], -ibm[j * 16 + 13], -ibm[j * 16 + 14]]; };
const rotate = ([x, y, z, w], [a, b, c]) => {   // q * v * q^-1
  const ix = w * a + y * c - z * b, iy = w * b + z * a - x * c, iz = w * c + x * b - y * a, iw = -x * a - y * b - z * c;
  return [ix * w + iw * -x + iy * -z - iz * -y, iy * w + iw * -y + iz * -x - ix * -z, iz * w + iw * -z + ix * -y - iy * -x];
};
const mat = { name: 'Felt pieces', pbrMetallicRoughness: { baseColorFactor: [1, 1, 1, 1], metallicFactor: 0, roughnessFactor: 0.7 } };
json.materials.push(mat); const matIndex = json.materials.length - 1;
const bake = (name, mesh, bone, p, r) => {
  const at = boneAt(bone), n = mesh.positions.length / 3, P = new Float32Array(n * 3), N = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const q = rotate(r, [mesh.positions[i * 3], mesh.positions[i * 3 + 1], mesh.positions[i * 3 + 2]]), m = rotate(r, [mesh.normals[i * 3], mesh.normals[i * 3 + 1], mesh.normals[i * 3 + 2]]);
    for (let k = 0; k < 3; k++) { P[i * 3 + k] = q[k] + p[k] + at[k]; N[i * 3 + k] = m[k]; }
  }
  const attributes = { POSITION: accessor(P, 'VEC3', 5126, 34962, true), NORMAL: accessor(N, 'VEC3', 5126, 34962), COLOR_0: accessor(new Float32Array(mesh.colors), 'VEC4', 5126, 34962) };
  json.meshes.push({ name, primitives: [{ attributes, indices: accessor(new Uint32Array(mesh.indices), 'SCALAR', 5125, 34963), material: matIndex }] });
  json.nodes.push({ name, mesh: json.meshes.length - 1 }); json.scenes[0].nodes.push(json.nodes.length - 1);
};
for (const pin of prep.pins) bake(pin.name, pin.mesh, pin.bone, pin.p, pin.r);
// (at rest, as the game draws them; an older game without budRest leaned them as its main.js did)
const LEAN = { 1: quatMul(quatAxisOf([0, 0, 1], 0.45), quatAxisOf([1, 0, 0], 0.5)), '-1': quatMul(quatAxisOf([0, 0, 1], -0.45), quatAxisOf([1, 0, 0], 0.5)) };
function quatAxisOf(a, t) { const s = Math.sin(t / 2); return [a[0] * s, a[1] * s, a[2] * s, Math.cos(t / 2)]; }
if (stage === 'budling') prep.buds.forEach((d, i) => {
  const side = i ? -1 : 1, colour = (opt('buds') || '#efc98f').split(',')[i] || (opt('buds') || '#efc98f');
  bake('bud ' + d.side, props.budMesh(colour, side), d.bone, d.p, quatMul(d.r, props.budRest ? props.budRest(side) : LEAN[side]));
});
const bin = new Uint8Array(size); let o = 0; for (const c of chunks) { bin.set(c, o); o += c.length; }
json.buffers[0].byteLength = bin.length;
writeFileSync(out, writeGlb(json, bin));
console.log('PREVIEW', out, { pins: prep.pins.length, buds: stage === 'budling' ? prep.buds.length : 0 });
