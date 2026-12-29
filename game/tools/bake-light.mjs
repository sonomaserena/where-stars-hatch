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
const MODELS = ['player', 'player-bare', 'player-hair-afro', 'player-hair-puffs', 'player-hair-locs', 'player-hair-braids', 'player-hair-cornrows', 'player-hair-crop', 'player-hair-curls', 'player-hair-waves', 'player-hair-straight', 'angler', 'mrs-birdsong-r02', 'gardener', 'juniper'];
// how much of each cloth is kept, how far its surface may move as a share of its piece's size, and how much its roundness counts.
// A loc is one thick rope, and its end shows corners first, so locs are held much closer than hair in small loops.
// The fibres are what makes them wool, so they keep more of those too
const LOCS = { 'Hair yarn': { ratio: 0.2, error: 0.0025, turn: 0.6 }, 'Loose wool': { strands: 0.7 } };
// Hair that lies close to the head is looked at from close, with skin beside it, so its plaits and coils stay round.
// Straight strands lie in long clean lines, and any corner in one shows against the next.
const COMBED = { 'Hair yarn': { ratio: 0.5, error: 0.0012, turn: 0.6 }, 'Loose wool': { strands: 0.7 } };
// Long straight is one sheet pressed into strands (experiments/player-yarn/straight/shell.py), so most of its length is flat enough to lose points.
const SHELL = { 'Hair yarn': { ratio: 0.45, error: 0.002, turn: 0.35 }, 'Loose wool': { strands: 0.7 } };
const NEAR = { 'player-hair-waves': LOCS, 'player-hair-bob': COMBED, 'player-hair-straight': SHELL, 'player-hair-cornrows': { 'Hair yarn': { ratio: 0.4, error: 0.0032, turn: 0.6 } }, 'player-hair-crop': { 'Hair yarn': { ratio: 0.2, error: 0.006, turn: 0.6 } } };
const KEEP = [[/^Loose wool/, { strands: 0.3 }], [/^Fuzz\.2|^Fuzz\.\d Skin/, { none: true }], [/^Fuzz\.1/, { ratio: 0.3, error: 0.01 }],
  [/yarn$/, { ratio: 0.2, error: 0.005, turn: 0.5 }], [/^(Knit|Ribbing)$/, { ratio: 0.4, error: 0.003, turn: 0.6 }], [/^(Cloth|Shoe|Sage|Boot) felt$/, { ratio: 0.4, error: 0.002, turn: 1 }]];
// The three neighbours are all seams: one yarn turns into another halfway down a plait, and a rib is sewn to its knitting. Each cloth is thinned
// by itself, so the points along its edges are pinned, or a shared edge tears into nicks. Her wool and the fuzz on her buns show against the sky
const NEIGHBOURS = { 'mrs-birdsong-r02': { 'Fuzz.2 Honey yarn': { ratio: 0.3, error: 0.01 } }, gardener: {}, juniper: {} };
// Their curls are thin ropes and turn corners like bent pipe when they're held loosely. print: how much the picture on a cloth counts, or a
// moon on an apron picks up a speck of the stitch beside it
const CURL = { ratio: 0.3, error: 0.0025, turn: 0.5, print: 0.5 }, CLOTH = { ratio: 0.45, error: 0.0015, turn: 1, print: 2 };
const SCRAP = 12;
for (const n in NEIGHBOURS) Object.assign(NEIGHBOURS[n], { 'Loose wool': { strands: 0.5 }, 'Hair yarn': CURL, 'Second hair yarn': CURL, 'Honey yarn': CURL, 'Silver yarn': CURL, 'Cloth felt': CLOTH, 'Sage felt': CLOTH, 'Shoe felt': CLOTH, 'Boot felt': CLOTH, Knit: { ratio: 0.4, error: 0.003, turn: 0.6, print: 1 }, Ribbing: { ratio: 0.4, error: 0.003, turn: 0.6, print: 1 } });
// COMES_AND_GOES: pieces that are hidden most of the time. They cast their own shadow when they're out, or they'd cast one all day
const NO_SHADOW = /^Fuzz|^Loose wool|^Eye light|^Lash thread|^Skin felt/, COMES_AND_GOES = /^(Turned cuff|Mend)$/, SHADOW = { ratio: 0.05, error: 0.03 };

// the game's own unpacker reads every file, so points come in the order the game will have them
const box = mkdtempSync(tmpdir() + '/light-'); copyFileSync(dir + 'draco/draco_decoder_gltf.js', box + '/d.cjs');
const decoder = await createRequire(import.meta.url)(box + '/d.cjs')({ wasmBinary: readFileSync(dir + 'draco/draco_decoder_gltf.wasm') });
await S.ready; S.useExperimentalFeatures = true;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'draco3d.decoder': decoder, 'draco3d.encoder': await draco3d.createEncoderModule() });

function plain(a) { const n = a.getCount(), k = a.getElementSize(), o = new Float32Array(n * k), e = []; for (let i = 0; i < n; i++) { a.getElement(i, e); for (let j = 0; j < k; j++) o[i * k + j] = e[j]; } return o; }
const thin = (ix, pos, nor, { ratio, error, turn = 0.3, print = 0, flags }, pins = null, uv = null) => {
  const want = Math.max(12, Math.floor(ix.length / 3 * ratio) * 3);
  if (!nor) return S.simplify(ix, pos, 3, want, error, flags)[0];
  if (!print) return S.simplifyWithAttributes(ix, pos, 3, nor, 3, [turn, turn, turn], pins, want, error)[0];
  const both = new Float32Array(pos.length / 3 * 5); for (let i = 0; i < pos.length / 3; i++) both.set([nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2], uv[i * 2], uv[i * 2 + 1]], i * 5);
  return S.simplifyWithAttributes(ix, pos, 3, both, 5, [turn, turn, turn, print, print], pins, want, error)[0];
};
// 1 for each point that has to stay: on an open edge, where one cloth meets the next or a hem hangs over a boot, or in a scrap of the picture
// no bigger than a stitch, which would smear over its neighbours
function pinned(ix, pos) {
  const n = pos.length / 3, at = new Map(), of = Int32Array.from({ length: n }, (_, i) => { const k = pos[i * 3] + ',' + pos[i * 3 + 1] + ',' + pos[i * 3 + 2]; if (!at.has(k)) at.set(k, i); return at.get(k); });
  const uses = new Map(), held = new Set(), up = Int32Array.from({ length: n }, (_, i) => i), root = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }, size = new Map();
  for (let i = 0; i < ix.length; i += 3) { up[root(ix[i + 1])] = root(ix[i]); up[root(ix[i + 2])] = root(ix[i]); for (let j = 0; j < 3; j++) { const a = of[ix[i + j]], b = of[ix[i + (j + 1) % 3]], k = Math.min(a, b) * n + Math.max(a, b); uses.set(k, (uses.get(k) || 0) + 1); } }
  for (const [k, c] of uses) if (c === 1) { held.add(Math.floor(k / n)); held.add(k % n); }
  for (let i = 0; i < ix.length; i += 3) { const r = root(ix[i]); size.set(r, (size.get(r) || 0) + 1); }
  for (const i of ix) if (size.get(root(i)) <= SCRAP) held.add(of[i]);
  return Uint8Array.from(of, i => held.has(i) ? 1 : 0);
}
// A gusset is a triangle with two corners in one place that follow different bones. It's flat until they move, then it fills the gap, so her boot let
// daylight through without its two. Thinning and Draco both throw flat ones away, so these are put back with one corner a third of a millimetre out
function gussets(ix, pos, nor, J, W) {
  const place = i => pos[i * 3] + ',' + pos[i * 3 + 1] + ',' + pos[i * 3 + 2], hold = i => { const h = {}; for (let q = 0; q < 4; q++) h[J[i * 4 + q]] = (h[J[i * 4 + q]] || 0) + W[i * 4 + q]; return h; };
  const apart = (a, b) => { const x = hold(a), y = hold(b); return Object.keys({ ...x, ...y }).reduce((s, k) => s + Math.abs((x[k] || 0) - (y[k] || 0)), 0) / 2; }, list = [], move = new Map();
  for (let i = 0; i < ix.length; i += 3) { const t = [ix[i], ix[i + 1], ix[i + 2]]; let live = false; for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) if (place(t[a]) === place(t[b]) && apart(t[a], t[b]) > 0.02) { live = true; if (!move.has(t[a])) move.set(t[b], 0.0003); } if (live) list.push(...t); }
  const moved = Float32Array.from(pos); for (const [b, far] of move) for (let i = 0; i < pos.length / 3; i++) if (place(i) === place(b) && apart(i, b) < 0.001) for (let q = 0; q < 3; q++) moved[i * 3 + q] = pos[i * 3 + q] + nor[b * 3 + q] * far;
  return { list, moved };
}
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
  const report = {}, own = NEIGHBOURS[name];
  for (const mesh of root.listMeshes()) {
    for (const p of mesh.listPrimitives()) {
      const cloth = p.getMaterial()?.getName() || '', rule = name.endsWith('locs') && LOCS[cloth] || NEAR[name]?.[cloth] || own?.[cloth] || KEEP.find(([r]) => r.test(cloth))?.[1]; if (!rule || p.listTargets().length || cloth === 'Loose wool' && mesh.getName() !== cloth) continue;      // the wool on her cuff is short of fibres already, and the list of old ones isn't about it
      if (rule.none) { p.dispose(); continue; }
      const P = p.getAttribute('POSITION'), pos = plain(P), ix = Uint32Array.from(p.getIndices().getArray());
      const sewn = own && !/^Fuzz|^Loose/.test(cloth), nor = plain(p.getAttribute('NORMAL')), G = sewn && p.getAttribute('JOINTS_0') ? gussets(ix, pos, nor, plain(p.getAttribute('JOINTS_0')), plain(p.getAttribute('WEIGHTS_0'))) : null, pins = sewn ? pinned(ix, pos) : null;
      if (G) { for (const i of G.list) pins[i] = 1; for (let i = 0; i < pins.length; i++) if (G.moved[i * 3] !== pos[i * 3] || G.moved[i * 3 + 1] !== pos[i * 3 + 1] || G.moved[i * 3 + 2] !== pos[i * 3 + 2]) pins[i] = 1; }
      let list = rule.strands ? someStrands(ix, pos, P.getCount(), rule.strands, i => { const r = Math.floor(i / 5); return bald[r >> 3] >> (r & 7) & 1; }) : thin(ix, pos, nor, rule, pins, rule.print ? plain(p.getAttribute('TEXCOORD_0')) : null);
      if (G?.list.length) { list = Uint32Array.from([...list, ...G.list]); p.setAttribute('POSITION', P.clone().setArray(G.moved).setNormalized(false)); }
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
    if (NO_SHADOW.test(p.getMaterial()?.getName() || '') || COMES_AND_GOES.test(mesh.getName()) || p.listTargets().length) return;
    const P = p.getAttribute('POSITION'); parts.push({ mesh: m, part: i, count: P.getCount(), shade: thin(Uint32Array.from(p.getIndices().getArray()), plain(P), null, own ? { ...SHADOW, flags: ['Prune'] } : SHADOW) });
  }));
  const shade = packShade(parts, fingerprint(file)); writeFileSync(out + name + '-shade.bin', shade);
  console.log(name, 'triangles', full, '→', tris(done), 'shadow', parts.reduce((s, p) => s + p.shade.length / 3, 0), 'file', (source.length / 1e6).toFixed(2), '→', (file.length / 1e6).toFixed(2), 'MB', JSON.stringify(report));
}
