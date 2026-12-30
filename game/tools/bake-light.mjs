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
const MODELS = ['player', 'player-bare', 'player-hair-buns', 'player-hair-afro', 'player-hair-puffs', 'player-hair-locs', 'player-hair-braids', 'player-hair-cornrows', 'player-hair-crop', 'player-hair-fade', 'player-hair-shaved', 'player-hair-curls', 'player-hair-waves', 'player-hair-straight', 'player-hair-bob', 'player-outfit-star-sweater', 'player-outfit-blue-jumpsuit', 'player-outfit-green-overalls', 'player-outfit-embroidered-cardigan', 'player-outfit-golden-pinafore', 'player-outfit-star-hoodie', 'angler', 'mrs-birdsong-r02', 'gardener', 'juniper'];
// how much of each cloth is kept, how far its surface may move as a share of its piece's size, and how much its roundness counts.
// The fibres are what makes them wool, so they keep more of those too
// Straight hair is sheets pressed into strands (experiments/player-yarn/straight/shell.py), so most of its length is flat enough to lose points.
const SHELL = { 'Hair yarn': { ratio: 0.45, error: 0.002, turn: 0.35 }, 'Loose wool': { strands: 1 } };
// Clipped wool (hairs a millimetre long, on the scalp) is already as light as it goes, and its points hold how it thins, so every triangle stays
const AS_IS = { ratio: 1, error: 0 }, NAP = { 'Fuzz.1 Hair yarn': AS_IS };
// A change of clothes is held to what her own cost (build plan 2.19). Its stitches are in the shape and its yarn is printed to match, so the print counts too. Its fuzz is already light
const OUTFIT = { Knit: { ratio: 0.45, error: 0.004, turn: 0.35, print: 0.3 }, Ribbing: { ratio: 0.38, error: 0.005, turn: 0.35, print: 0.3 }, 'Cloth felt': { ratio: 0.52, error: 0.011, turn: 0.18, print: 0.3, fold: 1, ...JSON.parse(process.env.X || '{}') }, 'Fuzz.1 Knit': AS_IS, 'Loose wool': { strands: 0.45 } };
// Smooth felt has far fewer points to begin with, so little goes. The fold rule holds its knees, hips, elbows and the seam between the legs
const DENIM = { 'Cloth felt': { ratio: 0.7, error: 0.0022, turn: 0.3, print: 0.3, fold: 1 }, Thread: AS_IS, Brass: AS_IS, 'Loose wool': { strands: 0.45 } };
const NEAR = { 'player-outfit-embroidered-cardigan': { ...DENIM, Knit: { ...OUTFIT.Knit, fold: 1 }, Wood: AS_IS }, 'player-outfit-golden-pinafore': { ...DENIM, Wood: AS_IS }, 'player-outfit-star-hoodie': { ...DENIM, Ribbing: OUTFIT.Ribbing }, 'player-outfit-star-sweater': OUTFIT, 'player-outfit-blue-jumpsuit': DENIM, 'player-outfit-green-overalls': { ...DENIM, Wood: AS_IS }, 'player-hair-bob': SHELL, 'player-hair-straight': SHELL, 'player-hair-fade': NAP, 'player-hair-shaved': { ...NAP, 'Hair yarn': AS_IS, 'Loose wool': { strands: 1 } } };
// Curls, coils, plaits and locs (thinCurls, below). error, turn: the curls you see. glimpse: seen by less than this share of the outside, so only down
// a gap, and roughed out by up to rough. gone: thrown away. The fuzz keeps the strands that show, and most of it where it softens a hairline. bend: how far a short hair may straighten
const packed = (error, strands, turn = 0.5, bend = 0, rough = 0.014) => ({ 'Hair yarn': { ratio: 0.02, error, turn, glimpse: 0.15, rough, gone: 0.001 }, 'Loose wool': { strands, buried: 0.03, bend }, Thread: { ratio: 0.02, error: 0.006, turn: 0.3, glimpse: 0.15, rough: 0.01, gone: 0.004 } });
const PACKED = Object.fromEntries(Object.entries({ afro: [0.006, 0.3], puffs: [0.006, 0.3], crop: [0.006, 0.8, 0.5, 0.002], fade: [0.006, 0.8, 0.5, 0.002], cornrows: [0.0045, 0.8, 0.5, 0.002], braids: [0.007, 0.3], curls: [0.006, 1, 0.5, 0, 0.007], waves: [0.0035, 1, 0.5, 0, 0.005], locs: [0.0025, 0.7, 0.6, 0.0006] }).map(([s, r]) => ['player-hair-' + s, packed(...r)]));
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
const thin = (ix, pos, nor, { ratio, error, turn = 0.3, print = 0, fold = 0, flags }, pins = null, uv = null, sway = null) => {
  const want = Math.min(ix.length, Math.max(12, Math.floor(ix.length / 3 * ratio) * 3));
  if (!nor) return S.simplify(ix, pos, 3, want, error, flags)[0];
  if (!print) return S.simplifyWithAttributes(ix, pos, 3, nor, 3, [turn, turn, turn], pins, want, error)[0];
  if (fold && sway) {      // keeps a row of points wherever one bone hands over to the next, so a knee still folds
    const n = pos.length / 3, { joints: J, weights: W } = sway, use = [...new Set(J.filter((_, i) => W[i] > 0))].sort((a, b) => a - b), k = 5 + use.length, all = new Float32Array(n * k);
    for (let i = 0; i < n; i++) { all.set([nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2], uv[i * 2], uv[i * 2 + 1]], i * k); for (let q = i * 4; q < i * 4 + 4; q++) if (W[q] > 0) all[i * k + 5 + use.indexOf(J[q])] += W[q]; }
    return S.simplifyWithAttributes(ix, pos, 3, all, k, [turn, turn, turn, print, print, ...use.map(() => fold)], pins, want, error)[0];
  }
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
// the same, for a packed style: whole fibres that show above the curls, and a share of them
function whole(ix, pos, see, { strands, buried }) {
  const root = pieces(ix, pos), best = new Map();
  for (let i = 0; i < ix.length; i += 3) best.set(root(ix[i]), Math.max(best.get(root(ix[i])) || 0, see[i / 3]));
  const kept = new Set(); let k = 0; for (const [r, s] of best) if (s > buried && (k++ * 0.61803398875) % 1 < strands) kept.add(r);
  return only(ix, i => kept.has(root(ix[i * 3])));
}
const tris = doc => doc.getRoot().listMeshes().reduce((s, m) => s + m.listPrimitives().reduce((t, p) => t + (p.getIndices() || p.getAttribute('POSITION')).getCount() / 3, 0), 0);

// PACKED hair. Most of a tight curl faces the scalp or its neighbours. openness.py says how much of the outside each triangle can see: what nobody
// can see goes, what's only glimpsed down a gap is roughed out, and the curls you do see are thinned gently
function swings(node, p) {       // which hanging lock each point follows, -1 for the crown
  if (!node?.getSkin()) return null; const of = node.getSkin().listJoints().map(j => +(/^Sway (\d+)/.exec(j.getName())?.[1] ?? -1)), J = plain(p.getAttribute('JOINTS_0')), W = plain(p.getAttribute('WEIGHTS_0'));
  return Int32Array.from({ length: J.length / 4 }, (_, i) => { let b = 0; for (let q = 1; q < 4; q++) if (W[i * 4 + q] > W[i * 4 + b]) b = q; return of[J[i * 4 + b]]; });
}
let skull = null;
async function openness(look, wall, both = false) {
  if (!skull) { const r = (await io.readBinary(new Uint8Array(readFileSync(out + 'player-bare.glb')))).getRoot(), at = r.listNodes().find(n => n.getName() === 'Head' && !n.getMesh()).getWorldTranslation(), p = r.listMeshes().find(m => m.getName() === 'Head').listPrimitives()[0]; skull = { pos: plain(p.getAttribute('POSITION')).map((x, i) => x - at[i % 3]), ix: Uint32Array.from(p.getIndices().getArray()) }; }
  const put = (n, { ix, pos, sway }) => { writeFileSync(`${box}/${n}.v`, Float32Array.from(pos)); writeFileSync(`${box}/${n}.f`, ix); writeFileSync(`${box}/${n}.g`, Int32Array.from({ length: ix.length / 3 }, (_, i) => sway ? sway[ix[i * 3]] : 0)); };
  put('look', look); put('wall', wall); put('head', skull); execFileSync('python3', [new URL('openness.py', import.meta.url).pathname, box, ...(both ? ['both'] : [])]);
  const b = readFileSync(box + '/open.bin'); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
}
// which separate piece a point belongs to
function pieces(ix, pos) {
  const n = pos.length / 3, up = Int32Array.from({ length: n }, (_, i) => i), root = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }, at = new Map();
  for (let i = 0; i < n; i++) { const k = pos[i * 3] + ',' + pos[i * 3 + 1] + ',' + pos[i * 3 + 2]; if (at.has(k)) up[root(i)] = root(at.get(k)); else at.set(k, i); }
  for (let i = 0; i < ix.length; i += 3) { up[root(ix[i + 1])] = root(ix[i]); up[root(ix[i + 2])] = root(ix[i]); }
  return root;
}
const only = (ix, ok) => { const o = []; for (let i = 0; i < ix.length; i += 3) if (ok(i / 3)) o.push(ix[i], ix[i + 1], ix[i + 2]); return Uint32Array.from(o); };
// The soft cap under the curls, in triangles far bigger than theirs. There's no scalp below it, so wherever a gap goes right through, it's all there is
function lining(ix, pos) {
  const of = pieces(ix, pos), at = i => [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]], size = Float32Array.from({ length: ix.length / 3 }, (_, i) => { const [a, b, c] = [0, 1, 2].map(k => at(ix[i * 3 + k])), u = b.map((x, k) => x - a[k]), w = c.map((x, k) => x - a[k]); return Math.hypot(u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]); });
  const mid = a => Float32Array.from(a).sort()[a.length >> 1], each = new Map(); size.forEach((s, i) => { const r = of(ix[i * 3]); if (!each.has(r)) each.set(r, []); each.get(r).push(s); });
  const usual = mid(size), big = new Set([...each].filter(([, s]) => s.length > 400 && mid(s) > usual * 3).map(([r]) => r)); return i => big.has(of(ix[i * 3]));
}
async function thinPacked(all, pos, nor, sway, rule) {
  const cap = lining(all, pos), under = thin(only(all, cap), pos, nor, { ratio: 0.2, error: 0.005, turn: 0.5 }), curls = await thinCurls(only(all, i => !cap(i)), pos, nor, sway, rule); return Uint32Array.from([...curls, ...under]);
}
async function thinCurls(ix, pos, nor, sway, rule) {
  const see = await openness({ ix, pos, sway }, { ix, pos, sway }), key = i => pos[i * 3] + ',' + pos[i * 3 + 1] + ',' + pos[i * 3 + 2], held = new Set(); let deep = 0, left = 0;
  for (let i = 0; i < ix.length; i++) if (see[i / 3 | 0] >= rule.glimpse) held.add(key(ix[i]));
  for (const s of see) if (s > rule.gone) { left++; if (s < rule.glimpse) deep++; }
  const pins = Uint8Array.from({ length: pos.length / 3 }, (_, i) => held.has(key(i)) ? 1 : 0), rough = thin(only(ix, i => see[i] > rule.gone), pos, nor, { ratio: 1 - deep / left * 0.9, error: rule.rough, turn: 0.1 }, pins);
  const fine = thin(rough, pos, nor, { ...rule, ratio: rule.ratio * ix.length / rough.length }), after = await openness({ ix: fine, pos, sway }, { ix: fine, pos, sway });
  return only(fine, i => after[i] > rule.gone);
}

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
  const report = {}, own = NEIGHBOURS[name]; let walls = null;
  for (const mesh of root.listMeshes()) {
    for (const p of mesh.listPrimitives()) {
      const cloth = p.getMaterial()?.getName() || '', rule = PACKED[name]?.[cloth] || NEAR[name]?.[cloth] || own?.[cloth] || KEEP.find(([r]) => r.test(cloth))?.[1]; if (name === 'player-hair-buns' || !rule || p.listTargets().length || cloth === 'Loose wool' && mesh.getName() !== cloth && !name.includes('-hair-')) continue;      // the wool on her cuff is short of fibres already, and the list of old ones isn't about it
      if (rule.none) { p.dispose(); continue; }
      const P = p.getAttribute('POSITION'), pos = plain(P), ix = Uint32Array.from(p.getIndices().getArray());
      const sewn = own && !/^Fuzz|^Loose/.test(cloth), nor = plain(p.getAttribute('NORMAL')), G = sewn && p.getAttribute('JOINTS_0') ? gussets(ix, pos, nor, plain(p.getAttribute('JOINTS_0')), plain(p.getAttribute('WEIGHTS_0'))) : null, pins = sewn ? pinned(ix, pos) : null;
      if (G) { for (const i of G.list) pins[i] = 1; for (let i = 0; i < pins.length; i++) if (G.moved[i * 3] !== pos[i * 3] || G.moved[i * 3 + 1] !== pos[i * 3 + 1] || G.moved[i * 3 + 2] !== pos[i * 3 + 2]) pins[i] = 1; }
      const curls = PACKED[name]?.[cloth], locks = PACKED[name] ? swings(root.listNodes().find(n => n.getMesh() === mesh), p) : null;
      let list = curls ? curls.strands ? ix : await thinPacked(ix, pos, nor, locks, curls) : rule.strands ? someStrands(ix, pos, P.getCount(), rule.strands, i => { const r = Math.floor(i / 5); return bald[r >> 3] >> (r & 7) & 1; }) : thin(ix, pos, nor, rule, pins, rule.print ? plain(p.getAttribute('TEXCOORD_0')) : null, rule.fold ? { joints: plain(p.getAttribute('JOINTS_0')), weights: plain(p.getAttribute('WEIGHTS_0')) } : null);
      if (curls?.strands) { const see = await openness({ ix: list, pos, sway: locks }, walls, true); list = whole(list, pos, see, curls); if (curls.bend) list = thin(list, pos, nor, { ratio: 0.3, error: curls.bend, turn: 0.02 }); } else if (curls && cloth === 'Hair yarn') walls = { ix: list, pos, sway: locks };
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
