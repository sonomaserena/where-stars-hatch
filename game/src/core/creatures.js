// The sculpted hatchlings (D-016): their felt colours, faces and movement, with no engine in them.
//
// Each sculpt arrives as a bare rigged mesh with no colour. Before it is drawn, prepareCreature() paints
// the felt zones into the mesh's vertex colours and gives it a felt material (a new GLB, same geometry
// and rig), and finds where the eyes, cheeks, mouth and nose sit on the face, in the head bone's own
// space. Each frame, creaturePose() says how the bones turn: breathing, head and ear sway, tail, legs
// and sleep. The settings are Astral Bloom's SCULPT_FAMILY, tuned against these exact files.
import { softNormals, napLengths, roughness } from './nap.js';
import { prepareFelt, feltPose } from './felt.js';
import { prepareBunny, bunnyPose } from './felt-bunny.js';
import { prepareBear, bearPose } from './felt-bear.js';
import { prepareFox, foxPose } from './felt-fox.js';
import { prepareBudling, budlingPose, dye } from './budling-bear.js';
import { prepareAxolotl, axolotlBudlingPose } from './budling-axolotl.js';
import { v, hex, mix, basisQuat, quatMul } from './math.js';
import { MeshBuilder, LOCAL, ellipsoid, ball, tube } from './mesh.js';

// zones: colour regions, applied in order: coat = mix(coat, colour, mask * amount). A mask multiplies
// factors [axis, e0, e1] (smoothstep, or step when e0 == e1; axis x, y, z, 'ax' for |x|, '-y' and similar),
// ['ell', e0, e1, centre, radii, 'ax'?] (distance inside an ellipsoid, mirrored to both sides with 'ax'), ['dot', e0, e1, direction] (across a tilted plane)
// or ['n', e0, e1, direction, 'ax'?] (which way the felt faces, mirrored with 'ax': the bunny budling's ears are cupped, pink only inside).
// face: front-ray x, y for the eyes, cheeks, mouth and nose, and y for the brow (an air Moon's crescent); spots are
// [x, z, size] for rays from above onto the crown (an earth Moon's). bones: the rig's names (nub: where a short tail shrinks).
// (D-075: the art leads, the model follows. Match the approved sheet, never the other way round.)
export const FAMILIES = {
  bunny: { // CH-06, as the felt bunny Serena approved (D-079): felt-bunny.js dresses and moves her, render/felt.js draws her
    felt: 'bunny', file: 'hatchling-bunny-felt.glb', sha256: '19f968f63713cacd2f221c602de6ed4bf1fa2533a814e20cede5710c720c1f6f',
    height: 0.62,                     // metres from floor to ear tips in the game
    bounds: { floor: 0.004, top: 3.1021 },
    rides: 1.628,   // how much bigger her units are than the old models', for what they were made to hold (buds, an apple)
    coat: { base: '#fadfc3', inner: '#f6b6a0', belly: '#fdeace' },   // her own felts at their middle; the painted model has the rest
    tint: { base: ['A', 0.2], inner: ['B', 0.62], belly: ['B', 0.56] },   // (CH-06's colour pairs: a pale coat, then the other colour bright in the ears and down the front)
    zones: [
      { color: 'belly', amount: 1, mask: [['ax', 0.33, 0.27], ['z', -0.02, 0.10], ['y', 1.0, 0.9]] },
      { color: 'inner', amount: 1, mask: [['ell', 1.0, 0.8, [0.62, 2.50, -0.38], [0.34, 0.56, 0.34], 'ax']] },
    ],
    ornament: 'inner',                 // where each person's Venus ornament goes (earAnchors)
    bud: [0.24, 0.62, -0.9],            // where its left wing bud grows, on the upper back below the head (mirrored for the right)
    face: { eyes: [0.41, 1.515], cheeks: [0.66, 1.175], mouth: [0.08, 1.24], brow: 1.885 },
    bones: { felt: 'bunny', hops: true, nub: 'tail2', head: 'head', chest: 'chest', tail: ['tail1', 'tail2'], unit: 4.997,   // unit: her units in a metre
      ear: { d: [0.288, 0.929, -0.2323], u: [-0.796, 0.3671, 0.4813], n: [0.5324, 0.0463, 0.8452] },   // which way her left ear points, spreads and faces (from the model's extras)
      sway: { left: ['ear1.L', 'ear2.L', 'ear3.L', 'ear4.L'], right: ['ear1.R', 'ear2.R', 'ear3.R', 'ear4.R'] },
      legs: [['frontUpr.L', 1], ['frontUpr.R', 1], ['hindUpr.L', 1], ['hindUpr.R', 1]] },
  },
  fox: { // CH-04, as the felt fox Serena accepted (D-096): felt-fox.js dresses and moves him, render/felt.js draws him
    felt: 'fox', file: 'hatchling-fox-felt.glb', sha256: 'ebbf0fbcca82a2f885ac5e77b81f80fe72ec3931386e6fb9b8ee036fd65e0c08',
    height: 0.62, bounds: { floor: 0.004, top: 3.0669, under: -0.0869 },   // under: he's round beneath, a little below the ground, and the shader flattens it as he sits
    rides: 1.61,   // how much bigger his units are than the old models', for what they were made to hold (buds, an apple)
    coat: { base: '#f17826', inner: '#f3b37b', belly: '#facf9e' },   // his own felts at their middle; the painted model has the rest
    tint: { base: ['A', 0.16], inner: ['B', 0.22], belly: ['B', 0.45] },   // (measured from CH-04's colour pairs: his coat leans, his bib is plainly the second person's, and his mask, socks and tail tip stay his own)
    zones: [   // (the second felt's ragged edge is in the model: _CUT)
      { color: 'belly', amount: 1, mask: [['ax', 0.40, 0.32], ['z', 0.20, 0.30], ['y', 0.70, 0.76], ['-y', -1.18, -1.12]] },
      { color: 'inner', amount: 1, mask: [['ell', 1.0, 0.8, [0.64, 2.36, -0.05], [0.44, 0.70, 0.30], 'ax']] },
    ],
    ornament: 'inner',
    bud: [0.25, 0.9, -0.8],
    face: { eyes: [0.378, 1.672], cheeks: [0.6, 1.475], mouth: [0.08, 1.45], brow: 2.0 },
    bones: { felt: 'fox', hops: true, nub: 'tail1', head: 'head', chest: 'chest', tail: ['tail1', 'tail2', 'tail3', 'tail4', 'tail5', 'tail6'], unit: 4.94,   // hops: he keeps to the ground by himself. unit: his units in a metre
      sway: { left: ['ear1.L', 'ear2.L', 'ear3.L'], right: ['ear1.R', 'ear2.R', 'ear3.R'] },
      legs: [['frontUpr.L', 1], ['frontUpr.R', 1], ['hindUpr.L', 1], ['hindUpr.R', 1]] },
  },
  bear: { // CH-05, as the felt bear Serena accepted (D-095): felt-bear.js dresses and moves him, render/felt.js draws him
    felt: 'bear', file: 'hatchling-bear-felt.glb', sha256: '060b7bd81dfd4d87b7af1cd445ab7a36eef006d838f39419cd79709bccd94911',
    height: 0.62, bounds: { floor: 0.004, top: 2.8162, under: -0.1804 },   // under: his torso is round beneath, below the ground, and the shader flattens it as he sits
    rides: 1.479,   // how much bigger his units are than the old models', for what they were made to hold (buds, an apple)
    coat: { base: '#ee9846', inner: '#d8794b', belly: '#fcd8ac' },   // his own felts at their middle; the painted model has the rest
    tint: { base: ['A', 0.08], inner: ['B', 0.7], belly: ['B', 0.46] },   // (measured from CH-05's colour pairs: the coat only leans, so he's always a honey bear; the ears and front are a little clearer than drawn)
    zones: [   // (the cream's ragged edge is drawn: patchAt)
      { color: 'belly', amount: 1, mask: [['ax', 0.38, 0.30], ['z', 0, 0.10], ['y', 1.14, 1.0]] },
      { color: 'inner', amount: 1, mask: [['ell', 1.0, 0.8, [0.80, 2.24, -0.12], [0.36, 0.48, 0.34], 'ax']] },
    ],
    ornament: 'inner',
    bud: [0.25, 0.9, -0.8],
    face: { eyes: [0.398, 1.69], cheeks: [0.615, 1.48], mouth: [0.08, 1.40], brow: 2.01 },
    bones: { felt: 'bear', hops: true, nub: 'tail2', head: 'head', chest: 'chest', tail: ['tail1', 'tail2'], unit: 4.536,   // hops: he keeps to the ground by himself. unit: his units in a metre
      sway: { left: ['ear1.L', 'ear2.L'], right: ['ear1.R', 'ear2.R'] },
      legs: [['frontUpr.L', 1], ['frontUpr.R', 1], ['hindUpr.L', 1], ['hindUpr.R', 1]] },
  },
  axolotl: { // CH-07, as the felt axolotl Serena chose (D-075): felt.js dresses and moves her, render/felt.js draws her
    felt: true, file: 'hatchling-axolotl-felt.glb', sha256: '04d62cd0797609fe879ba19586d70253ad9054b35a58873c2855f2704cbd8a5d',
    height: 0.62, bounds: { floor: 0.004, top: 2.6135 },
    rides: 1.68,   // how much bigger her units are than the old models', for what they were made to hold (buds, an apple)
    coat: { base: '#eebbb3', frill: '#d47c84', belly: '#f3cdbc' },   // her own felts at their middle; the painted model has the rest
    tint: { base: ['A', 0.32], frill: ['B', 0.45], belly: ['B', 0.3] },
    zones: [
      { color: 'belly', amount: 0.9, mask: [['ax', 0.34, 0.16], ['z', 0.2, 0.42], ['y', 1.05, 0.9]] },
      { color: 'frill', amount: 1, mask: [['ell', 1.02, 1.1, [0, 1.56, 0.6], [1.08, 1.05, 0.86]], ['y', 1.0, 1.1]] },
    ],
    ornament: 'frill',
    bud: [0.24, 0.86, -0.3],
    face: { eyes: [0.475, 1.58], cheeks: [0.735, 1.295], mouth: [0.05, 1.425], spots: [[0.22, 0.62, 1], [-0.26, 0.42, 0.85], [0.10, 0.22, 0.75], [-0.10, 0.80, 0.8]], brow: 2.02 },
    bones: { felt: true, nub: 'tail2', head: 'head', chest: 'chest', tail: ['tail1', 'tail2', 'tail3', 'tail4'],
      sway: { left: ['frill1.L', 'frill2.L', 'frill3.L'], right: ['frill1.R', 'frill2.R', 'frill3.R'] },
      trail: ['L', 'R'].flatMap(s => [1, 2, 3].map(i => [`frill${i}.${s}`, `frill${i}Tip.${s}`])),   // each frill, root to tip
      legs: [['frontUpr.L', 1], ['frontUpr.R', -1], ['hindUpr.L', -1], ['hindUpr.R', 1]],
      steps: [['frontUpr.L', 1, 'frontPaw.L', 0.46, 0.12], ['frontUpr.R', -1, 'frontPaw.R', 0.46, 0.12], ['hindUpr.L', -1, 'hindFoot.L', 0.34, 0.1], ['hindUpr.R', 1, 'hindFoot.R', 0.34, 0.1]] },
  },
};
// what its ears are called, for the lines that mention them
export const EARS = { bunny: 'ears', fox: 'ears', bear: 'ears', axolotl: 'frills' };

// ---------- budlings (design 5, D-036, D-038) ----------
// A budling is its own model, built from its family's Budling sheet head and all
// (assets/budlings/<family>/scripts/build_budling.py), so its felt zones and face are its own numbers,
// in the model's own units (floor at y = 0). Anything not given is the hatchling's.
function budlingOf(family, rest) {
  const H = FAMILIES[family];
  return { ornament: H.ornament, ...rest, coat: { ...H.coat, ...rest.coat }, tint: { ...H.tint, ...rest.tint } };
}
// The fox budling's ears are deep cups tilted back as they rise: the cup's front is told from its back by a
// plane across the ear (EAR_FACE), and the ear from the head by being outside the crown (CROWN).
const EAR_FACE = [0, 0.315, 0.949], CROWN = ['ell', 1.0, 1.06, [0, 1.3, 0.15], [0.72, 0.43, 0.68]];
const EAR = [CROWN, ['ax', 0.1, 0.18], ['y', 1.42, 1.52]];
// The felt ones (2.12) are fetched, so only the hosted game has them: the single page has no room, and draws the Hatchling bigger instead.
export const BUDLINGS = {
  ...(typeof HOST === 'undefined' || HOST === 'web' ? { bear: { // CH-30, as Serena accepted him in the studio, January 1, 2027: budling-bear.js dresses and moves him, render/budling-bear.js is his cloth
    felt: 'budling-bear', file: 'budling-bear.glb', sha256: '463c864ba2c68dc51cffaabb9709d3bb6876798b95f80b8f01c2eeab9096d28a',
    height: 0.775, bounds: { floor: 0.004, top: 2.9748, under: -0.1091 },
    rides: 1.25,   // so an apple in his mouth is the size it was in the Hatchling's
    coat: FAMILIES.bear.coat, dye, ornament: 'inner', bud: [0.19, 1.115, -0.715],
    face: { eyes: [0.4043, 1.8872], cheeks: [0.6174, 1.6341], mouth: [0.08, 1.55], brow: 2.21 },
    bones: { ...FAMILIES.bear.bones, felt: 'budling-bear', unit: 3.833, planted: true },
  },
  axolotl: { // CH-32, as Serena accepted him in the studio, January 1, 2027: budling-axolotl.js dresses him, budling-axolotl-pose.js moves him, render/budling-axolotl.js is his cloth
    felt: 'budling-axolotl', file: 'budling-axolotl.glb', sha256: 'a5d978b1937c5c8f61f6e643bfd7a947094eb1b13ef86c7ba35a92529a9df6ce',
    height: 0.757, bounds: { floor: 0.004, top: 2.882 },   // (to his crown, not his frills. Nose to rump he's 1.35 times the hatchling, as CH-32's packet asks)
    rides: 1.517,   // so an apple in his mouth is the size it was in the Hatchling's
    coat: FAMILIES.axolotl.coat, tint: FAMILIES.axolotl.tint, ornament: 'frill', bud: null,
    face: { eyes: [0.54, 2.06], cheeks: [0.735, 1.8], mouth: [0.08, 1.85], brow: 2.41 },
    bones: { ...FAMILIES.axolotl.bones, felt: 'budling-axolotl', unit: 3.802, hops: true, planted: true },
  } } : {}),
  fox: budlingOf('fox', { // CH-34: cheek tufts, large ears with ember rims and cream insides, a full cream ruff, cocoa paws
    file: 'budling-fox.glb', sha256: '704fe1afa7044411d4e7225cdaa61a4aa7a5ac2653722f217c7f6a948bd42997',
    height: 0.775, bounds: { floor: 0.0006, top: 1.997 },   // (1.25 times the hatchling, floor to ear tips, as on CH-34's growth line)
    // CH-34's own palette: Apricot, Ember, Cream and Cocoa
    // (the rest is what the first fox hatchling wore, which this model was painted from)
    coat: { base: '#D99258', belly: '#F4DFC0', muzzle: '#F4DFC0', inner: '#F4DFC0', tip: '#FFF3DF', nose: '#604038', blush: '#E98C91', eye: '#3b2f4a', freckle: '#A95B49', rim: '#B86B39', paw: '#79513C' },
    tint: { base: ['A', 0.3], belly: ['B', 0.3], muzzle: ['B', 0.18], inner: ['B', 0.3], rim: ['A', 0.2] },
    zones: [
      // the ruff: from under the chin down the chest to a point between the front legs, layered as the felt is
      { color: 'belly', amount: 0.96, mask: [['ell', 1.0, 0.88, [0, 0.95, 0.42], [0.6, 0.62, 0.7]], ['z', 0.12, 0.28]] },
      { color: 'tip', amount: 0.95, mask: [['ell', 1.0, 0.86, [0, 1.0, -1.35], [0.5, 0.5, 0.45]]] },   // the end of the brush
      // the lower face: the muzzle and the cheeks under the eyes, out into the undersides of the tufts
      { color: 'muzzle', amount: 0.93, mask: [['-y', -1.25, -1.16], ['y', 0.86, 0.95], ['z', 0.3, 0.55], ['ax', 0.74, 0.6]] },
      { color: 'rim', amount: 1, mask: EAR },   // the whole ear, then its cup's front in cream, inside an ember band
      { color: 'inner', amount: 0.97, mask: [...EAR, ['dot', 0.57, 0.65, EAR_FACE], ['ell', 1.0, 0.8, [0.42, 1.72, 0], [0.165, 0.22, 10], 'ax']] },
      { color: 'nose', amount: 1, mask: [['ell', 1.0, 0.75, [0, 1.285, 1.0], [0.085, 0.055, 0.08]]] },
      { color: 'paw', amount: 0.92, mask: [['-y', -0.16, -0.09], ['z', -0.36, -0.28]] },   // all four feet, clear of the brush
    ],
    face: { eyes: [0.25, 1.3], cheeks: [0.44, 1.19], mouth: [0.036, 1.22], spots: [[0.1, 0.25, 1], [-0.12, 0.12, 0.9], [0.05, -0.02, 0.8], [-0.04, 0.38, 0.8]], brow: 1.53 },
    bud: [0.22, 0.82, -0.36],   // (high on the back either side of the spine, where CH-34's folded wings grow)
    bones: { nub: 'tail2', head: 'head', chest: 'chest', tail: ['tail1', 'tail2', 'tail3'], curl: 0.5, sway: { left: ['ear.R'], right: ['ear.L'] }, legs: [['leg.L', 1], ['leg.R', -1]] },
  }),
  bunny: budlingOf('bunny', { // CH-28: long lop ears cupped pink inside, a fuller pom-pom, two petal buds at the nape
    file: 'budling-bunny.glb', sha256: 'a491d8746e62bd8248a916880c3cfc8662ff8740cf36a45b16be1d1c19186cd3',
    height: 0.775, bounds: { floor: 0.0003, top: 1.934 },   // (1.25 times the hatchling, floor to the crown, as on CH-28's growth line)
    // the petal buds are the felt's own, as CH-28 draws them: lavender and peach, each leaning toward its person's colour
    // (the rest is what the first bunny hatchling wore, which this model was painted from)
    coat: { base: '#F2E7D5', belly: '#FFF5E7', inner: '#E9AAA9', tip: '#FFF8EE', nose: '#C77F85', blush: '#ED9BA2', eye: '#3b2f4a', freckle: '#B88076', budA: '#C9B3DC', budB: '#F3BF98' },
    tint: { base: ['A', 0.3], belly: ['B', 0.28], inner: ['B', 0.3], budA: ['A', 0.6], budB: ['B', 0.6] },
    zones: [
      { color: 'belly', amount: 0.6, mask: [['ell', 1.0, 0.7, [0, 0.55, 0.42], [0.36, 0.42, 0.4]]] },
      // the inside of each ear's cup: the felt that faces forward and in, on the hanging ear, clear of the head
      { color: 'inner', amount: 0.92, mask: [['n', 0.5, 0.75, [-0.9, 0, 0.44], 'ax'], ['ax', 0.52, 0.6], ['y', 0.5, 0.58], ['ell', 1.0, 1.05, [0, 1.45, 0.33], [0.6, 0.5, 0.62]]] },
      { color: 'tip', amount: 0.85, mask: [['-z', 0.58, 0.68], ['-y', -0.66, -0.56]] },   // the pom-pom, paler
      { color: 'budA', amount: 1, mask: [['ell', 1.0, 0.85, [0.3, 0.84, -0.25], [0.3, 0.2, 0.14]], ['-z', 0.17, 0.21], ['x', 0.03, 0.08]] },
      { color: 'budB', amount: 1, mask: [['ell', 1.0, 0.85, [-0.3, 0.84, -0.25], [0.3, 0.2, 0.14]], ['-z', 0.17, 0.21], ['-x', 0.03, 0.08]] },
    ],
    face: { eyes: [0.26, 1.46], eye: [1.08, 1.25], cheeks: [0.4, 1.25], mouth: [0.036, 1.255], nose: [0, 1.33], spots: [[0.1, 0.35, 1], [-0.12, 0.2, 0.9], [0.05, 0.05, 0.8], [-0.04, 0.5, 0.8]], brow: 1.63 },
    bud: null,
    bones: { nub: 'tail2', head: 'head', chest: 'chest', tail: ['tail1', 'tail2'], sway: { left: ['ear.R'], right: ['ear.L'] }, earIn: 0.2, legs: [['leg.L', 1], ['leg.R', -1]], buds: ['bud.L', 'bud.R'] },   // (the flaps meet the shoulders past 0.22 in, sooner as the head tilts)
  }),
};
// the model drawn for a family at a stage: its own, or the hatchling standing in for one not yet made
export const modelFor = (family, stage = 'hatchling') => (stage === 'budling' && BUDLINGS[family] ? { stage: 'budling', spec: BUDLINGS[family], key: 'budling-' + family } : { stage: 'hatchling', spec: FAMILIES[family], key: 'hatchling-' + family });

// ---------- GLB in and out ----------
export function readGlb(bytes) {
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const jsonLen = dv.getUint32(12, true);
  const json = JSON.parse(new TextDecoder().decode(bytes.subarray(20, 20 + jsonLen)));
  const binStart = 20 + jsonLen, binLen = dv.getUint32(binStart, true);
  return { json, bin: bytes.slice(binStart + 8, binStart + 8 + binLen) };
}
export function writeGlb(json, bin) {
  const pad = (n, k = 4) => (k - n % k) % k;
  const text = new TextEncoder().encode(JSON.stringify(json));
  const jsonLen = text.length + pad(text.length), binLen = bin.length + pad(bin.length);
  const out = new Uint8Array(12 + 8 + jsonLen + 8 + binLen), dv = new DataView(out.buffer);
  dv.setUint32(0, 0x46546c67, true); dv.setUint32(4, 2, true); dv.setUint32(8, out.length, true);
  dv.setUint32(12, jsonLen, true); dv.setUint32(16, 0x4e4f534a, true);
  out.set(text, 20); out.fill(0x20, 20 + text.length, 20 + jsonLen);
  dv.setUint32(20 + jsonLen, binLen, true); dv.setUint32(24 + jsonLen, 0x004e4942, true);
  out.set(bin, 28 + jsonLen);
  return out;
}
const SIZES = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
function accessor({ json, bin }, i) {
  const a = json.accessors[i], bv = json.bufferViews[a.bufferView], n = SIZES[a.type];
  const off = (bv.byteOffset || 0) + (a.byteOffset || 0), buf = bin.buffer, base = bin.byteOffset + off;
  if (bv.byteStride && bv.byteStride !== n * 4) throw new Error('interleaved accessors are not supported');
  if (a.componentType === 5126) return new Float32Array(buf.slice(base, base + a.count * n * 4));
  if (a.componentType === 5125) return new Uint32Array(buf.slice(base, base + a.count * n * 4));
  if (a.componentType === 5123) return new Uint16Array(buf.slice(base, base + a.count * n * 2));
  if (a.componentType === 5121) return new Uint8Array(buf.slice(base, base + a.count * n));
  throw new Error('unexpected accessor type ' + a.componentType);
}

// ---------- felt colours ----------
// The family's felt, pulled toward each person's colour (look.coat [A, B]) by the family's tint table.
// With no look (a garden from before the charts) the felt stays the family's own.
export function feltColours(spec, look = null) {
  const C = Object.fromEntries(Object.entries(spec.coat).map(([k, h]) => [k, hex(h)]));
  if (look?.coat) for (const [k, [who, amount]] of Object.entries(spec.tint || {})) C[k] = mix(C[k], hex(look.coat[who === 'A' ? 0 : 1]), amount);
  return C;
}
const sstep = (e0, e1, x) => { if (e0 === e1) return x >= e0 ? 1 : 0; const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };
export function maskAt(mask, q, nrm = null) {
  let m = 1;
  for (const f of mask) {
    if (f[0] === 'n') {   // which way the felt faces: ['n', e0, e1, direction, 'ax'?]
      if (!nrm) { m = 0; continue; }
      const [, e0, e1, d, side] = f, dx = side === 'ax' && q[0] < 0 ? -d[0] : d[0];
      m *= sstep(e0, e1, nrm[0] * dx + nrm[1] * d[1] + nrm[2] * d[2]);
      continue;
    }
    if (f[0] === 'ell') {   // distance inside an ellipsoid: ['ell', e0, e1, centre, radii], with 'ax' after for one on each side
      const [, e0, e1, c, r, side] = f, x = side === 'ax' ? Math.abs(q[0]) : q[0];
      m *= sstep(e0, e1, Math.hypot((x - c[0]) / r[0], (q[1] - c[1]) / r[1], (q[2] - c[2]) / r[2]));
      continue;
    }
    if (f[0] === 'dot') {   // across a tilted plane: ['dot', e0, e1, direction]
      const [, e0, e1, n] = f;
      m *= sstep(e0, e1, q[0] * n[0] + q[1] * n[1] + q[2] * n[2]);
      continue;
    }
    const [axis, e0, e1] = f;
    const k = axis === 'ax' ? Math.abs(q[0]) : axis[0] === '-' ? -q['xyz'.indexOf(axis[1])] : q['xyz'.indexOf(axis)];
    m *= sstep(e0, e1, k);
  }
  return m;
}
export function coatColours(positions, spec, C = feltColours(spec), normals = null) {
  const n = positions.length / 3, out = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) {
    const q = [positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2]], nrm = normals && [normals[i * 3], normals[i * 3 + 1], normals[i * 3 + 2]];
    let c = C.base;
    for (const z of spec.zones) c = mix(c, C[z.color], maskAt(z.mask, q, nrm) * z.amount);
    out[i * 4] = Math.round(c[0] * 255); out[i * 4 + 1] = Math.round(c[1] * 255); out[i * 4 + 2] = Math.round(c[2] * 255); out[i * 4 + 3] = 255;
  }
  return out;
}

// Where a Venus ornament sits (traits.js): the middle of each side's inner ear (the axolotl's frills),
// found from the felt zone itself, on the side that faces forward. It goes on the bone that moves that felt most, so it sways with the ear.
export function earAnchors(positions, normals, joints, weights, spec, indices = null) {
  const zone = spec.zones.find(z => z.color === spec.ornament), out = {};
  if (!zone) return out;
  const P = i => [positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2]], Nm = i => [normals[i * 3], normals[i * 3 + 1], normals[i * 3 + 2]];
  for (const side of [-1, 1]) {
    const ids = [];
    for (let i = 0; i < positions.length / 3; i++) if (positions[i * 3] * side > 0.05 && normals[i * 3 + 2] > 0.35 && maskAt(zone.mask, P(i)) > 0.7) ids.push(i);
    if (!ids.length) continue;
    const mid = v.mul(ids.reduce((a, i) => v.add(a, P(i)), [0, 0, 0]), 1 / ids.length);
    const facing = v.norm(ids.reduce((a, i) => v.add(a, Nm(i)), [0, 0, 0]));
    // look at the middle of that felt from the way it faces: the first surface met is the one you see
    const hit = indices && rayHit(positions, indices, v.add(mid, v.mul(facing, 0.6)), v.mul(facing, -1));
    const p = hit ? hit.p : mid;
    const at = ids.reduce((b, i) => (v.len(v.sub(P(i), p)) < v.len(v.sub(P(b), p)) ? i : b), ids[0]);
    let n = [0, 0, 0];
    for (const i of ids) if (v.len(v.sub(P(i), p)) < 0.06) n = v.add(n, Nm(i));
    let j = 0; for (let k = 1; k < 4; k++) if (weights[at * 4 + k] > weights[at * 4 + j]) j = k;
    out[side < 0 ? 'right' : 'left'] = { p: hit ? p : P(at), n: v.len(n) ? v.norm(n) : facing, joint: joints[at * 4 + j], count: ids.length };
  }
  return out;
}

// ---------- finding the face ----------
// the first point where a ray from o along d meets the mesh, with its face normal turned to meet the ray
export function rayHit(positions, indices, o, d) {
  let best = null;
  for (let t = 0; t < indices.length; t += 3) {
    const a = indices[t] * 3, b = indices[t + 1] * 3, c = indices[t + 2] * 3;
    const A = [positions[a], positions[a + 1], positions[a + 2]], B = [positions[b], positions[b + 1], positions[b + 2]], Cc = [positions[c], positions[c + 1], positions[c + 2]];
    const e1 = v.sub(B, A), e2 = v.sub(Cc, A), p = v.cross(d, e2), det = v.dot(e1, p);
    if (Math.abs(det) < 1e-9) continue;
    const s = v.sub(o, A), u = v.dot(s, p) / det; if (u < 0 || u > 1) continue;
    const qv = v.cross(s, e1), w = v.dot(d, qv) / det; if (w < 0 || u + w > 1) continue;
    const dist = v.dot(e2, qv) / det;
    if (dist > 0 && (!best || dist < best.dist)) {
      let n = v.norm(v.cross(e1, e2)); if (v.dot(n, d) > 0) n = v.mul(n, -1);
      best = { dist, p: v.add(o, v.mul(d, dist)), n };
    }
  }
  return best;
}
// from in front (z = +3, travelling -z), as the face is found
export const frontHit = (positions, indices, x, y) => rayHit(positions, indices, [x, y, 3], [0, 0, -1]);
const mat4Point = (m, p) => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]];
const mat4Dir = (m, d) => v.norm([m[0] * d[0] + m[4] * d[1] + m[8] * d[2], m[1] * d[0] + m[5] * d[1] + m[9] * d[2], m[2] * d[0] + m[6] * d[1] + m[10] * d[2]]);

// small face pieces, each built round its own origin facing +z (out of the surface)
function piece(build) { const mb = new MeshBuilder(); build(mb); return mb.finish(); }
// (a budling's sheet can draw its eyes larger: face.eye [width, height]. seat: a hatchling's eyes lie against the
// curve of its cheek, so they are flatter, and wider by this much to look the same size from the front)
const EYE = { wide: 0.075, tall: 0.0915, deep: 0.034, seated: 0.024 };
function facePieces(C, [ew, eh] = [1, 1], seat = 0) {
  const eye = seat
    ? piece(mb => { ellipsoid(mb, LOCAL, [0, 0, 0], [EYE.wide * seat, EYE.tall, EYE.seated], C.eye, 14); ellipsoid(mb, LOCAL, [0.02, 0.035, 0.02], [0.022, 0.022, 0.013], [1, 1, 1], 8); })
    : piece(mb => { ellipsoid(mb, LOCAL, [0, 0, 0], [EYE.wide * ew, EYE.tall * eh, EYE.deep], C.eye, 14); ball(mb, LOCAL, 0.02 * ew, 0.035 * eh, 0.03, 0.022 * Math.min(ew, eh), [1, 1, 1], 8); });
  const blush = piece(mb => ellipsoid(mb, LOCAL, [0, 0, 0], [0.085, 0.053, 0.016], mix(C.blush, C.base, 0.25), 12));
  const mouth = piece(mb => { const pts = []; for (let i = 0; i <= 8; i++) { const a = Math.PI + i / 8 * Math.PI; pts.push([Math.cos(a) * 0.03, Math.sin(a) * 0.03, 0]); } tube(mb, LOCAL, pts, 0.009, C.eye, 5); });
  const nose = C.nose ? piece(mb => ellipsoid(mb, LOCAL, [0, 0, 0], [0.032, 0.022, 0.016], C.nose, 10)) : null;
  return { eye, blush, mouth, nose };
}
// The Moon markings (traits.js), each in the colour of the person whose Moon made it; a mark both Moons
// share comes through larger and deeper.
const GOLD = hex('#d9a441'), FRECKLES = [[-0.04, 0.075], [0, 0.058], [0.04, 0.08], [0.012, 0.1]];
function markPieces(C, m, size = 1) {
  const k = (m.both ? 1.2 : 1) * size, own = hex(m.colour);
  if (m.kind === 'blush') return piece(mb => ellipsoid(mb, LOCAL, [0, 0, 0], [0.085 * 1.35 * k, 0.053 * 1.35 * k, 0.017], mix(mix(C.blush, own, 0.35), C.eye, m.both ? 0.12 : 0.05), 14));
  if (m.kind === 'freckles') return piece(mb => ellipsoid(mb, LOCAL, [0, 0, 0], [0.012 * k, 0.012 * k, 0.006], mix(mix(C.freckle, own, 0.2), C.eye, m.both ? 0.4 : 0.25), 8));
  if (m.kind === 'spots') return piece(mb => ellipsoid(mb, LOCAL, [0, 0, 0], [0.075 * k, 0.065 * k, 0.01], mix(mix(own, C.base, 0.2), C.eye, m.both ? 0.3 : 0.2), 14));
  // a crescent, thickest in the middle, horns up: an embroidered moon in the person's colour, gilded
  return piece(mb => {
    const pts = [], tilt = -0.55;   // a waxing moon, leaning, as it's drawn in picture books
    for (let i = 0; i <= 16; i++) { const a = Math.PI * (1.02 + i / 16 * 0.96) + tilt, r = 0.07 * k; pts.push([Math.cos(a) * r, Math.sin(a) * r + 0.035 * k, 0]); }
    tube(mb, LOCAL, pts, t => (0.005 + Math.sin(t * Math.PI) * 0.016) * k, mix(own, GOLD, m.both ? 0.65 : 0.5), 7);
  });
}

// The Venus ornaments (traits.js): one inside each ear (the axolotl's frills), in the colour of the person
// whose Venus made it, its shape from that Venus's element. Embroidered: flat, a stitch or two proud of the felt.
const flat = (m, k = 0.45) => {
  for (let i = 0; i < m.positions.length; i += 3) {
    m.positions[i + 2] *= k;
    const n = [m.normals[i], m.normals[i + 1], m.normals[i + 2] / k], l = Math.hypot(...n) || 1;
    m.normals[i] = n[0] / l; m.normals[i + 1] = n[1] / l; m.normals[i + 2] = n[2] / l;
  }
  return m;
};
export const ORNAMENT_SHAPES = ['teardrop', 'sprig', 'scallops', 'waves'];
function ornamentPiece(C, o, size = 1) {
  const c = mix(hex(o.colour), C.eye, 0.38), k = size * 1.7, mb = new MeshBuilder();
  const lens = (from, to, w) => { const pts = []; for (let i = 0; i <= 10; i++) pts.push(v.add(from, v.mul(v.sub(to, from), i / 10))); tube(mb, LOCAL, pts, t => Math.max(0.002, Math.sin(Math.PI * t) * w * k), c, 6); };
  if (o.shape === 'teardrop') {   // fire: a drop with a round foot, pointing up
    const pts = []; for (let i = 0; i <= 14; i++) pts.push([0, (-0.032 + i / 14 * 0.07) * k, 0]);
    tube(mb, LOCAL, pts, t => Math.max(0.002, 0.024 * k * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.6)), 0.8)), c, 8);
  } else if (o.shape === 'sprig') {   // earth: a little stem with three leaves
    const stem = []; for (let i = 0; i <= 8; i++) { const t = i / 8; stem.push([Math.sin(t * 1.6) * 0.01 * k, (-0.035 + t * 0.07) * k, 0]); }
    tube(mb, LOCAL, stem, 0.0045 * k, c, 5);
    lens([0.004 * k, 0.035 * k, 0], [0.006 * k, 0.062 * k, 0], 0.011);
    lens([0.002 * k, -0.005 * k, 0], [-0.026 * k, 0.016 * k, 0], 0.01);
    lens([0.008 * k, 0.012 * k, 0], [0.032 * k, 0.032 * k, 0], 0.01);
  } else if (o.shape === 'scallops') {   // air: three little arcs, like the edge of a cloud
    for (let r = 0; r < 3; r++) {
      const pts = [], y0 = (-0.03 + r * 0.03) * k;
      for (let i = 0; i <= 10; i++) { const a = Math.PI + i / 10 * Math.PI; pts.push([Math.cos(a) * 0.022 * k, y0 + Math.sin(a) * 0.016 * k + 0.016 * k, 0]); }
      tube(mb, LOCAL, pts, 0.0055 * k, c, 5);
    }
  } else {   // water: two waves, one above the other
    for (let r = 0; r < 2; r++) {
      const pts = [], y0 = (-0.014 + r * 0.03) * k;
      for (let i = 0; i <= 16; i++) { const x = -0.03 + i / 16 * 0.06; pts.push([x * k, y0 + Math.sin(x / 0.06 * Math.PI * 3) * 0.008 * k, 0]); }
      tube(mb, LOCAL, pts, 0.0055 * k, c, 5);
    }
  }
  return flat(mb.finish());
}

// A new GLB with the felt painted in and a felt material, plus the face pieces placed in the head bone's space.
// look (traits.js profileOf): { coat: [A, B] colours, markings: [{ kind, colour, both }], tail: 'short' | 'curl' | 'sweep',
// venus: [A's, B's] { shape, colour } };
// without it the hatchling wears its family's own felt and plain face.
// stage: which model the bytes are (modelFor): a budling's own, or the hatchling's
const PREPARE = { bunny: prepareBunny, bear: prepareBear, fox: prepareFox, ...(typeof HOST === 'undefined' || HOST === 'web' ? { 'budling-bear': prepareBudling, 'budling-axolotl': prepareAxolotl } : {}) };   // (the axolotl hatchling's are felt.js's)
export function prepareCreature(bytes, family = 'bunny', look = null, stage = 'hatchling') {
  const model = modelFor(family, stage), spec = model.spec;
  if (spec.felt) return (PREPARE[spec.felt] || prepareFelt)(bytes, spec, look, model.stage);
  const g = readGlb(bytes), { json } = g;
  const prim = json.meshes[0].primitives[0];
  const positions = accessor(g, prim.attributes.POSITION), indices = accessor(g, prim.indices);
  const C = feltColours(spec, look);
  // vertex colours, appended to the binary chunk. Their fourth channel is how long the felt's fibres are there
  // (nap.js), filled in at the end, once the face and marks have their places. The sculpt's own normals choose
  // the colours and seat the face; the coat is lit by softened ones, added after the colours.
  const sculpted = prim.attributes.NORMAL !== undefined ? accessor(g, prim.attributes.NORMAL) : null;
  const colours = coatColours(positions, spec, C, sculpted), soft3 = sculpted && softNormals(positions, sculpted, indices);
  const start = g.bin.length + ((4 - g.bin.length % 4) % 4), bin = new Uint8Array(start + colours.length + (soft3 ? soft3.byteLength : 0));
  bin.set(g.bin);
  json.bufferViews.push({ buffer: 0, byteOffset: start, byteLength: colours.length, target: 34962 });
  json.accessors.push({ bufferView: json.bufferViews.length - 1, componentType: 5121, normalized: true, count: positions.length / 3, type: 'VEC4' });
  prim.attributes.COLOR_0 = json.accessors.length - 1;
  const earNormals = prim.attributes.NORMAL;
  if (soft3) {
    bin.set(new Uint8Array(soft3.buffer), start + colours.length);
    json.bufferViews.push({ buffer: 0, byteOffset: start + colours.length, byteLength: soft3.byteLength, target: 34962 });
    json.accessors.push({ bufferView: json.bufferViews.length - 1, componentType: 5126, count: positions.length / 3, type: 'VEC3' });
    prim.attributes.NORMAL = json.accessors.length - 1;
  }
  json.materials = [...(json.materials || []), { name: 'Felt coat', pbrMetallicRoughness: { baseColorFactor: [1, 1, 1, 1], metallicFactor: 0, roughnessFactor: 0.92 } }];
  prim.material = json.materials.length - 1;
  json.buffers[0].byteLength = bin.length;
  // the tail's length is set in the rig itself: a short tail shrinks from its nub, a sweeping one grows from its root
  const tail = look?.tail || 'plain';
  const grow = (name, k) => { const n = json.nodes.find(x => x.name === name); if (n) n.scale = (n.scale || [1, 1, 1]).map(x => x * k); };
  if (tail === 'short') grow(spec.bones.nub, 0.62);
  if (tail === 'sweep') grow(spec.bones.tail[0], family === 'axolotl' ? 1.12 : 1.22);

  // where the face sits: hit points in mesh space, then into the head bone's space at bind
  const skin = json.skins[0], ibm = accessor(g, skin.inverseBindMatrices);
  const headIndex = skin.joints.findIndex(j => json.nodes[j].name === spec.bones.head);
  if (headIndex < 0) throw new Error('the head bone ' + spec.bones.head + ' is missing');
  const inv = ibm.subarray(headIndex * 16, headIndex * 16 + 16), F = spec.face, P = facePieces(C, F.eye, F.seat);
  const pins = [], clear = [];
  const place = (name, mesh, h, lift, up = [0, 1, 0], bone = spec.bones.head, m = inv) => {
    if (!h) return;
    const p = mat4Point(m, v.add(h.p, v.mul(h.n, lift))), n = mat4Dir(m, h.n);
    const up0 = mat4Dir(m, up), u = v.norm(v.sub(up0, v.mul(n, v.dot(up0, n))));
    pins.push({ name, mesh, bone, p, r: basisQuat(u, n) });
    let r = 0; for (let i = 0; i < mesh.positions.length; i += 3) r = Math.max(r, Math.hypot(mesh.positions[i], mesh.positions[i + 1]));
    clear.push({ p: h.p, r });   // no fibres over it
  };
  const pin = (name, mesh, x, y, lift) => place(name, mesh, frontHit(positions, indices, x, y), lift);
  // the markings sit on the felt's overall curve, not on a stitched seam's groove: the normal is averaged
  // over a little cross of rays round the point
  const soft = (o, d, a, b) => {
    const h = rayHit(positions, indices, o, d); if (!h) return null;
    let n = [0, 0, 0];
    for (const [i, j] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = rayHit(positions, indices, v.add(o, v.add(v.mul(a, i * 0.04), v.mul(b, j * 0.04))), d); if (q) n = v.add(n, q.n); }
    return { p: h.p, n: v.norm(n) };
  };
  const softPin = (name, mesh, x, y, lift) => place(name, mesh, soft([x, y, 3], [0, 0, -1], [1, 0, 0], [0, 1, 0]), lift);
  // a hatchling's eyes (face.seat) lie against all the felt they cover, not one spot of it: a ring of points round
  // each eye gives its tilt, the two sides are made to match, and the felt's bulge inside the ring sets how far
  // out it sits. One spot could fall in the sculpted socket, and the eye's outer edge then stood off the face
  // (founder, December 22, 2026).
  const ring = s => {
    const h = Array.from({ length: 12 }, (_, i) => { const a = i / 6 * Math.PI; return frontHit(positions, indices, s * (F.eyes[0] + Math.cos(a) * EYE.wide * 0.88), F.eyes[1] + Math.sin(a) * EYE.tall * 0.88)?.p; }).filter(Boolean);
    const c = v.mul(h.reduce(v.add, [0, 0, 0]), 1 / h.length);
    const n = v.norm(h.reduce((sum, p, i) => v.add(sum, v.cross(v.sub(p, c), v.sub(h[(i + 1) % h.length], c))), [0, 0, 0]));
    return { c, n: n[2] < 0 ? v.mul(n, -1) : n };
  };
  const pinEye = (s, name) => {
    if (!F.seat) return pin(name, P.eye, s * F.eyes[0], F.eyes[1], 0.018);
    const { c, n: a } = ring(s), b = ring(-s).n, n = v.norm([a[0] - b[0], a[1] + b[1], a[2] + b[2]]);
    const bulge = v.dot(v.sub(frontHit(positions, indices, s * F.eyes[0], F.eyes[1]).p, c), n);
    place(name, P.eye, { p: c, n }, Math.max(0.002, bulge + 0.018 - EYE.seated));
  };
  const marks = look?.markings || [], mark = kind => marks.find(m => m.kind === kind);
  const blush = mark('blush') ? markPieces(C, mark('blush')) : P.blush;
  for (const s of [-1, 1]) {
    pinEye(s, s < 0 ? 'eyeL' : 'eyeR');
    pin('blush', blush, s * F.cheeks[0], F.cheeks[1], 0.006);
    pin('mouth', P.mouth, s * F.mouth[0], F.mouth[1], 0.008);
  }
  if (F.nose) pin('nose', P.nose, F.nose[0], F.nose[1], 0.006);   // the fox and bear have theirs painted in the felt
  if (mark('freckles')) {   // a little scatter across the top of each cheek, toward the nose
    const f = markPieces(C, mark('freckles'));
    for (const s of [-1, 1]) for (const [dx, dy] of FRECKLES) softPin('freckle', f, s * (F.cheeks[0] * 0.8 + dx), F.cheeks[1] + dy, 0.008);
  }
  if (mark('spots')) {   // on the crown, found from above; a ray that meets an ear first leaves that spot out
    const crown = rayHit(positions, indices, [0, 3, F.spots[0][1]], [0, -1, 0]);
    for (const [x, z, k] of F.spots) {
      const h = soft([x, 3, z], [0, -1, 0], [1, 0, 0], [0, 0, 1]);
      if (h && crown && h.p[1] < crown.p[1] + 0.03 && h.n[1] > 0.45) place('spot', markPieces(C, mark('spots'), k), h, 0.004, [0, 0, 1]);
    }
  }
  if (mark('crescent')) softPin('crescent', markPieces(C, mark('crescent')), 0, F.brow, 0.012);
  if (look?.venus) {   // A's on its left ear, B's on its right; each rides the bone that carries that felt
    const A = prim.attributes, ears = earAnchors(positions, accessor(g, earNormals), accessor(g, A.JOINTS_0), accessor(g, A.WEIGHTS_0), spec, indices);
    look.venus.forEach((o, i) => {
      const e = ears[i === 0 ? 'left' : 'right']; if (!e || !o) return;
      place('venus', ornamentPiece(C, o, spec.ornamentSize || 1), e, 0.009, [0, 1, 0], json.nodes[skin.joints[e.joint]].name, ibm.subarray(e.joint * 16, e.joint * 16 + 16));
    });
  }
  // the budling's two wing buds (design 5): A's on its left, B's on its right, found on the upper back from
  // behind and a little above, and riding the chest; and where it holds something it carries, at its mouth
  const chestIndex = skin.joints.findIndex(j => json.nodes[j].name === spec.bones.chest);
  const chestInv = chestIndex < 0 ? inv : ibm.subarray(chestIndex * 16, chestIndex * 16 + 16), chestBone = chestIndex < 0 ? spec.bones.head : spec.bones.chest;
  const buds = !spec.bud ? [] : [1, -1].map(side => {   // (a budling whose buds are its own felt, the bunny's, has none to add)
    const at = [spec.bud[0] * side, spec.bud[1], spec.bud[2]], d = v.norm([0, -0.45, 1]);
    // the root sits on the felt where a ray from behind and above meets it, lifted a hair off it; the bud
    // itself is posed against the body, facing back and upright (budRest swings it out), so tufted felt
    // never tips it
    const h = soft(v.sub(at, v.mul(d, 0.6)), d, [1, 0, 0], v.norm(v.cross(d, [1, 0, 0]))) || { p: at, n: v.norm([side * 0.3, 0.4, -1]) };
    const p = mat4Point(chestInv, v.add(h.p, v.mul(h.n, 0.03))), n = mat4Dir(chestInv, [0, 0, -1]), u = mat4Dir(chestInv, [0, 1, 0]);
    return { side: side > 0 ? 'A' : 'B', bone: chestBone, p, r: basisQuat(u, n) };
  });
  const mouth = frontHit(positions, indices, 0, F.mouth[1] - 0.05);
  const hold = mouth && { bone: spec.bones.head, p: mat4Point(inv, v.add(mouth.p, [0, -0.02, 0.1])) };
  bin.set(napLengths(positions, colours, clear, sculpted && model.stage === 'hatchling' && roughness(positions, sculpted, indices)), start);
  const scale = spec.height / (spec.bounds.top - spec.bounds.floor);
  return { glb: writeGlb(json, bin), pins, buds, hold, scale, floor: -spec.bounds.floor * scale, bones: spec.bones, tail, colours: C, stage: model.stage,
    face: { bone: spec.bones.head, eye: F.eyes, mouth: F.mouth[1], nose: F.nose?.[1] ?? F.mouth[1] + 0.07 } };   // where the marmalade goes round (marmalade.js)
}

// ---------- movement ----------
// s: { t, moving, asleep, eyes (0 closed .. 1 open), ears [left, right] flick, wiggle (0..1), reduced,
//      tail ('curl' bends it up along its length, 'sweep' swings it wider), trail (what makeTrail returns) }
// returns turns per bone as [x, y, z] (applied after the bone's rest turn, x then y then z), the chest's
// breathing scale and the eyes' height scale.
import { targetPose } from './expressions.mjs';
const POSE = { bunny: bunnyPose, bear: bearPose, fox: foxPose, ...(typeof HOST === 'undefined' || HOST === 'web' ? { 'budling-bear': budlingPose, 'budling-axolotl': axolotlBudlingPose } : {}) };
export function creaturePose(bones, s) {
  if (bones.felt) return (POSE[bones.felt] || feltPose)(bones, s);
  const t = s.t, still = !!s.reduced, wig = still ? 0 : s.wiggle || 0, sleep = !!s.asleep, moving = !!s.moving;
  const face = targetPose('companion', s.expression || 'delighted', s.expression ? (s.intensity ?? 1) : (sleep ? 0 : s.delight || 0));
  const turns = {};
  const br = Math.sin(t * (sleep ? 1.3 : 2.1)) * (still ? 0.008 : sleep ? 0.03 : 0.02);
  turns[bones.head] = [sleep ? 0.22 : 0, still ? 0 : Math.sin(t * 0.7) * 0.06 + Math.sin(t * 14) * 0.14 * wig, still ? 0 : Math.sin(t * 0.9) * 0.05 + Math.sin(t * 11) * 0.1 * wig];
  turns[bones.head][2] += face.tilt * 0.22;
  const curl = s.tail === 'curl' ? 0.32 * (bones.curl ?? 1) : 0, swing = s.tail === 'sweep' ? 1.7 : 1;   // (bones.curl: less, for a tail that already rises)
  bones.tail.forEach((b, i) => { turns[b] = [(i < 4 ? curl * (i + 1) * 0.5 : 0) + (sleep ? 0.05 : 0), still ? 0 : Math.sin(t * (moving ? 6 : 2.4) - i * 0.7) * (moving ? 0.22 : 0.12) * (1 + wig * 2) * swing, 0]; });
  const sway = [...bones.sway.left.map(b => [b, -1, 0]), ...bones.sway.right.map(b => [b, 1, 1])];
  // (positive is outward. bones.earIn caps how far in an ear that hangs beside the body may come. When the head
  // tilts toward that ear's shoulder the flap drops as well as turns, so each unit of tilt costs about two of swing)
  sway.forEach(([b, side, k], i) => {
    const out = face.lift * 0.07 + (sleep ? -0.18 : 0) + (still ? 0 : Math.sin(t * 2.2 + i) * 0.07 + wig * 0.25 * Math.sin(t * 16 + i)) + (s.ears?.[k] || 0) * 0.35;
    turns[b] = [0, 0, side * (bones.earIn === undefined ? out : Math.max(2.2 * Math.max(0, -side * turns[bones.head][2]) - bones.earIn, out))];
  });
  // the frills trail a turn (makeTrail): each swings back from its root about the body's up, and bends further
  // along its length, so its tip lags most. (The rig's rest turns are all square to the model, so local Y is up.)
  const tr = still ? null : s.trail;
  if (tr && bones.trail) for (const [root, ...rest] of bones.trail) {
    (turns[root] ??= [0, 0, 0])[1] += tr.root;
    for (const b of rest) (turns[b] ??= [0, 0, 0])[1] += (tr.tip - tr.root) / rest.length;
  }
  // every family's tail follows the body round a moment late, its base first
  if (tr?.tail) { const [base, ...rest] = bones.tail; turns[base][1] += tr.tail; for (const b of rest) turns[b][1] += (tr.tailTip - tr.tail) / rest.length; }
  bones.legs.forEach(([b, k]) => { turns[b] = [moving && !still ? Math.sin(t * 8) * 0.35 * k : 0, 0, 0]; });
  // buds that are the felt's own (the bunny's petals) lift a little with each breath, and flutter when it's happy
  (bones.buds || []).forEach((b, i) => { turns[b] = [0, 0, (i ? -1 : 1) * (still ? 0 : br * 1.5 + wig * 0.22 * (0.5 + 0.5 * Math.sin(t * 30 + i)))]; });
  return { turns, mouthWidth: 1 + face.smile * 0.15, chest: [1 + br * 0.6, 1 + br, 1 + br * 0.6], eyes: face.lid * Math.max(0.14, sleep ? 0.14 : Math.min(s.eyes ?? 1, tr?.eyes ?? 1)) };
}

// Follow-through (founder, December 21, 2026): when the body turns, the frills trail behind and the tips trail
// furthest; when the turn stops they spring back, overshoot a little and settle, root first and tips last. This
// is the motion of the axolotl paddle study and of Muse's rig sheet (design/animation-references). The body's
// turning speed drives a soft spring at the root of each frill, and the root drives a softer one at the tip.
// makeTrail() keeps that spring, the tail's and the turn's blink from frame to frame; creaturePose({ trail }) uses them.
// gain: radians of lag per radian a second of turn; max: the most a root swings back; root, tip: [stiffness
// (radians a second), damping]; reach: how much further than the root the tip leans in a steady turn;
// jump: a change of facing in one frame bigger than this is a new view or place, not a turn.
export const TRAIL = { gain: 0.07, max: 0.35, root: [10, 0.5], tip: [7, 0.3], reach: 1.6, jump: 0.6 };
// The rest of a turn, for every family (founder, December 22, 2026), from the readable axolotl clip
// (design/animation-references): it blinks as it starts to look round, and its tail comes round just after it
// stops. The tail is a slower, calmer spring than the frills (gain, max, base, tip and reach as in TRAIL).
export const TAIL_TRAIL = { gain: 0.13, max: 0.42, base: [6.5, 0.7], tip: [8, 0.6], reach: 1.35 };
// from: how far it has to turn (radians) and how fast (radians a second) before it counts as looking round;
// calm: slower than this, the turn is over; again: seconds before a turn may bring another blink;
// shut, hold, open: when the eyes are closed, when they start to open and when they are open, in seconds
export const TURN_BLINK = { from: 0.4, speed: 0.9, calm: 0.35, again: 3, shut: 0.07, hold: 0.16, open: 0.3, lid: 0.12 };
// how far quaternion b is turned from a about a's own up (local Y), in -pi..pi
export function yawBetween(a, b) {
  const r = quatMul([-a[0], -a[1], -a[2], a[3]], b);
  let ang = 2 * Math.atan2(r[1], r[3]);
  if (ang > Math.PI) ang -= 2 * Math.PI; else if (ang < -Math.PI) ang += 2 * Math.PI;
  return ang;
}
export function makeTrail() {
  let last = null, rate = 0, r = 0, rv = 0, t = 0, tv = 0;
  let b = 0, bv = 0, e = 0, ev = 0, turned = 0, looked = false, since = Infinity;   // the tail's base and end; this turn so far; seconds since its blink
  const out = { root: 0, tip: 0, tail: 0, tailTip: 0, eyes: 1 }, clamp = (x, m) => Math.max(-m, Math.min(m, x));
  return {
    // q: the body's facing this frame (x y z w); dt: seconds since the last; still: reduced motion or out of sight
    step(q, dt, still) {
      const prev = last; last = q.slice();
      if (still) { rate = r = rv = t = tv = b = bv = e = ev = turned = 0; looked = false; since = Infinity; return Object.assign(out, { root: 0, tip: 0, tail: 0, tailTip: 0, eyes: 1 }); }
      if (!prev || !(dt > 0)) return out;
      const h0 = Math.min(dt, 0.1), d = yawBetween(prev, q);
      rate += ((Math.abs(d) > TRAIL.jump ? 0 : d / h0) - rate) * Math.min(1, dt * 20);   // smooths frame-to-frame jitter
      const goal = clamp(-TRAIL.gain * rate, TRAIL.max), [wr, zr] = TRAIL.root, [wt, zt] = TRAIL.tip;
      const L = TAIL_TRAIL, tailGoal = clamp(-L.gain * rate, L.max), [wb, zb] = L.base, [we, ze] = L.tip;
      for (let left = h0; left > 1e-9; left -= 1 / 120) {   // small steps, so a slow frame can't throw the spring
        const h = Math.min(left, 1 / 120);
        rv += (wr * wr * (goal - r) - 2 * zr * wr * rv) * h; r += rv * h;
        tv += (wt * wt * (TRAIL.reach * r - t) - 2 * zt * wt * tv) * h; t += tv * h;
        bv += (wb * wb * (tailGoal - b) - 2 * zb * wb * bv) * h; b += bv * h;
        ev += (we * we * (L.reach * b - e) - 2 * ze * we * ev) * h; e += ev * h;
      }
      // one blink as a turn gets going, and no more until it has stopped and looked round again
      const K = TURN_BLINK, speed = Math.abs(rate); since += h0;
      if (speed < K.calm) { turned = 0; looked = false; }
      else if (speed > K.speed) turned += Math.abs(rate) * h0;
      if (!looked && turned > K.from) { looked = true; if (since > K.again) since = 0; }
      const lid = since < K.hold ? 1 - Math.min(1, since / K.shut) : Math.min(1, (since - K.hold) / (K.open - K.hold));
      out.root = r; out.tip = t; out.tail = b; out.tailTip = e; out.eyes = K.lid + (1 - K.lid) * lid; return out;
    },
  };
}
