// Makes the lighter triangle lists for people seen at walking distance (D-171). Nothing is remodelled: every list points at the
// model's own points, so the textures, bones, blink, dye and hair swing are the ones Serena approved.
//   node tools/bake-walking.mjs            writes assets/residents/walking/*.bin
//   node tools/bake-walking.mjs --check    fails if a file no longer matches its model
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptSimplifier as S } from 'meshoptimizer/simplifier';
import { MeshoptEncoder as E } from 'meshoptimizer/encoder';
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { packWalking, fingerprint } from '../src/core/walking.js';

const dir = new URL('../../assets/residents/', import.meta.url).pathname, out = dir + 'walking/';
export const MODELS = { player: 'player', 'player-bare': 'player-bare', 'player-hair-afro': 'player-hair-afro', 'player-hair-puffs': 'player-hair-puffs', 'player-hair-locs': 'player-hair-locs', 'player-hair-braids': 'player-hair-braids', angler: 'angler' };
// how much of each cloth is kept for walking, and the furthest any surface may move, as a share of its piece's size
const KEEP = [[/^Loose wool/, { strands: 0.3 }], [/^Fuzz\.2/, { none: true }], [/^Fuzz\.1/, { ratio: 0.3, error: 0.01 }],
  [/yarn$/, { ratio: 0.2, error: 0.008 }], [/^(Knit|Ribbing)$/, { ratio: 0.25, error: 0.008 }], [/^(Cloth|Shoe|Sage|Boot) felt$/, { ratio: 0.3, error: 0.004, turn: 1 }]];
const NO_SHADOW = /^Fuzz|^Loose wool|^Eye light|^Lash thread/, SHADOW = { ratio: 0.05, error: 0.03 };

const box = mkdtempSync(tmpdir() + '/draco-'); copyFileSync(dir + 'draco/draco_decoder_gltf.js', box + '/d.cjs');
const decoder = await createRequire(import.meta.url)(box + '/d.cjs')({ wasmBinary: readFileSync(dir + 'draco/draco_decoder_gltf.wasm') });
await S.ready; await E.ready; S.useExperimentalFeatures = true;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'draco3d.decoder': decoder });

function plain(a) { const n = a.getCount(), k = a.getElementSize(), o = new Float32Array(n * k), e = []; for (let i = 0; i < n; i++) { a.getElement(i, e); for (let j = 0; j < k; j++) o[i * k + j] = e[j]; } return o; }
// loose fibres are separate little pieces: keep whole ones, spread evenly, and never cut one short
function someStrands(ix, pos, count, share) {
  const up = Int32Array.from({ length: count }, (_, i) => i), root = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }, at = new Map();
  for (let i = 0; i < count; i++) { const k = pos[i * 3] + ',' + pos[i * 3 + 1] + ',' + pos[i * 3 + 2]; if (at.has(k)) up[root(i)] = root(at.get(k)); else at.set(k, i); }
  for (let i = 0; i < ix.length; i += 3) { up[root(ix[i + 1])] = root(ix[i]); up[root(ix[i + 2])] = root(ix[i]); }
  const n = new Map(), keep = []; for (let i = 0; i < ix.length; i += 3) { const r = root(ix[i]); if (!n.has(r)) n.set(r, n.size); if ((n.get(r) * 0.61803398875) % 1 < share) keep.push(ix[i], ix[i + 1], ix[i + 2]); }
  return { list: Uint32Array.from(keep), pieces: n.size };
}
const thin = (ix, pos, nor, { ratio, error, turn = 0.3 }) => {
  const want = Math.max(12, Math.floor(ix.length / 3 * ratio) * 3);
  return (nor ? S.simplifyWithAttributes(ix, pos, 3, nor, 3, [turn, turn, turn], null, want, error) : S.simplify(ix, pos, 3, want, error))[0];
};
// sorted for the phone's sake. The sorting also renumbers the points, so put the model's own numbers back
const order = ix => { const c = new Uint32Array(ix); if (!c.length) return c; const [remap] = E.reorderMesh(c, true, false), own = new Uint32Array(remap.length); remap.forEach((to, from) => { if (to !== 0xffffffff) own[to] = from; }); return c.map(i => own[i]); };

mkdirSync(out, { recursive: true });
for (const [name, file] of Object.entries(MODELS)) {
  const doc = await io.read(dir + file + '.glb'), parts = [], sum = { full: 0, walk: 0, shade: 0, was: 0 };
  doc.getRoot().listMeshes().forEach((mesh, m) => mesh.listPrimitives().forEach((p, i) => {
    const cloth = p.getMaterial()?.getName() || '', P = p.getAttribute('POSITION'), count = P.getCount(), pos = plain(P), nor = p.getAttribute('NORMAL') && plain(p.getAttribute('NORMAL')), ix = Uint32Array.from(p.getIndices().getArray());
    const rule = KEEP.find(([r]) => r.test(cloth))?.[1], still = p.listTargets().length;
    const walk = !rule || still ? null : rule.none ? new Uint32Array() : rule.strands ? someStrands(ix, pos, count, rule.strands).list : thin(ix, pos, nor, rule);
    const shade = NO_SHADOW.test(cloth) || still ? null : thin(ix, pos, null, SHADOW);
    sum.full += ix.length / 3; sum.walk += (walk || ix).length / 3; if (!NO_SHADOW.test(cloth)) { sum.was += ix.length / 3; sum.shade += (shade || ix).length / 3; }
    if (process.env.LOUD) console.log('  ', mesh.getName(), cloth, ix.length / 3, '→', walk ? walk.length / 3 : 'same', '· shade', shade ? shade.length / 3 : '–');
    if (walk || shade) parts.push({ mesh: m, part: i, count, walk: walk && order(walk), shade: shade && order(shade) });
  }));
  const bytes = packWalking(parts, fingerprint(readFileSync(dir + file + '.glb')));
  if (process.argv.includes('--check')) { if (Buffer.compare(Buffer.from(bytes), readFileSync(out + name + '.bin'))) { console.error(name + ' is out of date'); process.exitCode = 1; } }
  else writeFileSync(out + name + '.bin', bytes);
  console.log(name, sum, (bytes.length / 1024 | 0) + ' KB');
}
