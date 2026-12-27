// Small moving things built from simple shapes: the hatchling, the frog, the Angler's hat, rod,
// line and float, lantern halos and fireflies. Each is built round its own origin (+y up, +z forward)
// and placed by the game every frame. Engine-independent.
//
// The hatchling here is a placeholder: a bunny (the Air family, design 4) made of soft shapes, standing
// in until the art stage makes the real families. It is not a design for the creature.
import { v, hex, mix, quatAxis, quatMul } from './math.js';
import { MeshBuilder, LOCAL, lathe, ellipsoid, ball, tube, disc, box } from './mesh.js';
import { readGlb } from './creatures.js';

const C = {
  pearl: hex('#f7f1f2'), pearl2: hex('#eee3ea'), pink: hex('#f2a7bd'), blush: hex('#f19aa9'), eye: hex('#2d2535'), white: hex('#ffffff'),
  frog: hex('#7dab58'), frog2: hex('#94bf68'), throat: hex('#efe6a6'),
  straw: hex('#f1dcae'), straw2: hex('#e5c98f'), teal: hex('#3f9a98'), reed: hex('#b48a5c'), cork: hex('#e9e2cf'), red: hex('#c96872'),
  lantern: hex('#ffcf85'), firefly: hex('#e6f59a'),
};

export function hatchlingParts() {
  const body = new MeshBuilder();
  ellipsoid(body, LOCAL, [0, 0.155, 0], [0.15, 0.145, 0.16], C.pearl, 18);
  ellipsoid(body, LOCAL, [0, 0.335, 0.035], [0.137, 0.122, 0.127], C.pearl, 18);
  ellipsoid(body, LOCAL, [0, 0.305, 0.148], [0.052, 0.034, 0.03], C.white, 10);
  ball(body, LOCAL, 0, 0.322, 0.172, 0.013, C.pink, 8);
  for (const s of [-1, 1]) {
    ellipsoid(body, LOCAL, [s * 0.078, 0.302, 0.128], [0.03, 0.017, 0.012], C.blush, 10, [[0, 1, 0], s * 0.55]);
    ellipsoid(body, LOCAL, [s * 0.062, 0.03, 0.115], [0.045, 0.03, 0.062], C.pearl2, 10);
    ellipsoid(body, LOCAL, [s * 0.13, 0.15, 0.06], [0.035, 0.05, 0.04], C.pearl2, 8); // little arms
  }
  ball(body, LOCAL, 0, 0.14, -0.165, 0.058, C.white, 10);
  // eyes have their own node so they can close
  const eyes = new MeshBuilder();
  for (const s of [-1, 1]) {
    ellipsoid(eyes, LOCAL, [s * 0.052, 0, 0], [0.021, 0.029, 0.012], C.eye, 12);
    ball(eyes, LOCAL, s * 0.052 + 0.007, 0.01, 0.011, 0.0065, C.white, 6);
  }
  // one ear, pivoting at its root on top of the head
  const ear = new MeshBuilder();
  ellipsoid(ear, LOCAL, [0, 0.105, 0], [0.036, 0.11, 0.022], C.pearl, 12);
  ellipsoid(ear, LOCAL, [0, 0.105, 0.013], [0.021, 0.083, 0.014], C.pink, 10);
  return { body: body.finish(), eyes: eyes.finish(), ear: ear.finish(),
    eyesAt: [0, 0.352, 0.143], earAt: [0.058, 0.42, 0.01] };
}

export function frogParts() {
  const body = new MeshBuilder();
  ellipsoid(body, LOCAL, [0, 0.045, 0], [0.072, 0.042, 0.085], C.frog, 14);
  ellipsoid(body, LOCAL, [0, 0.06, 0.05], [0.06, 0.035, 0.05], C.frog2, 12);
  for (const s of [-1, 1]) {
    ball(body, LOCAL, s * 0.034, 0.088, 0.055, 0.021, C.frog2, 10);
    ball(body, LOCAL, s * 0.04, 0.094, 0.071, 0.0095, C.eye, 6);
    ellipsoid(body, LOCAL, [s * 0.07, 0.022, -0.03], [0.03, 0.02, 0.055], C.frog, 8);
    ellipsoid(body, LOCAL, [s * 0.045, 0.012, 0.075], [0.018, 0.012, 0.03], C.frog, 6);
  }
  const throat = new MeshBuilder();
  ellipsoid(throat, LOCAL, [0, 0, 0], [0.036, 0.024, 0.022], C.throat, 10);
  return { body: body.finish(), throat: throat.finish(), throatAt: [0, 0.032, 0.078] };
}

// the Angler's wide straw hat with its teal band, in the head bone's space
export function hatMesh() {
  const mb = new MeshBuilder();
  const straw = (t, s) => mix(C.straw, C.straw2, (s % 3 === 0 ? 0.6 : 0) + t * 0.2);
  lathe(mb, LOCAL, [[0.001, 0.0], [0.6, 0.0], [0.62, 0.012], [0.6, 0.025], [0.36, 0.03]], straw, 32);
  lathe(mb, LOCAL, [[0.36, 0.0], [0.355, 0.07], [0.35, 0.075]], C.teal, 32);
  lathe(mb, LOCAL, [[0.35, 0.07], [0.33, 0.2], [0.27, 0.27], [0.12, 0.3], [0.001, 0.305]], straw, 32);
  return mb.finish();
}
// a reed rod one metre long along +y, tapering to the tip
export function rodMesh() {
  const mb = new MeshBuilder();
  tube(mb, LOCAL, [[0, 0, 0], [0, 0.5, 0], [0, 1, 0]], t => 0.02 * (1 - t * 0.7), C.reed, 6);
  ellipsoid(mb, LOCAL, [0, 0.12, 0], [0.026, 0.1, 0.026], hex('#6b4f3a'), 8);
  return mb.finish();
}
// a fine line one metre long along +y (stretched between rod tip and float)
export function lineMesh() { const mb = new MeshBuilder(); tube(mb, LOCAL, [[0, 0, 0], [0, 1, 0]], 0.004, C.cork, 4); return mb.finish(); }
export function floatMesh() {
  const mb = new MeshBuilder();
  ball(mb, LOCAL, 0, 0.03, 0, 0.035, C.red, 10);
  ball(mb, LOCAL, 0, 0.065, 0, 0.022, C.cork, 8);
  return mb.finish();
}
// a soft round glow, facing +y; turned to face the camera each frame
export function haloMesh(colour = null) { const mb = new MeshBuilder(); disc(mb, LOCAL, [0, 0, 0], 1, colour ? hex(colour) : C.lantern, 28, 0, 0.5); return mb.finish(); }
export function fireflyMesh() { const mb = new MeshBuilder(); ball(mb, LOCAL, 0, 0, 0, 0.022, C.firefly, 8); return mb.finish(); }
// a ring of ripple on the water, facing +y
export function rippleMesh() {
  const mb = new MeshBuilder(), seg = 32, start = 0, n = [0, 1, 0], c = hex('#e8f3f0');
  for (let s = 0; s < seg; s++) {
    const a = s / seg * Math.PI * 2;
    mb.vertex([Math.cos(a) * 0.92, 0, Math.sin(a) * 0.92], n, c, 0);
    mb.vertex([Math.cos(a), 0, Math.sin(a)], n, c, 0.7);
  }
  for (let s = 0; s < seg; s++) { const a = start + s * 2, b = start + ((s + 1) % seg) * 2; mb.tri(a, b, a + 1); mb.tri(b, b + 1, a + 1); }
  return mb.finish();
}

// ---------- Mrs. Birdsong's things (stand-ins on the test doll until her own character exists) ----------
const B = { brass: hex('#c9a45c'), brass2: hex('#a8843f'), lens: hex('#dfe8ef'), honey: hex('#d9b98a'), silver: hex('#d8d2c8'),
  lavender: hex('#b9a9d8'), honeyYarn: hex('#e8bd77'), needle: hex('#8a6448'), paper: hex('#f4efe4'), cover: hex('#6b4f7a') };
// the telescope's brass tube, 1.33 m along +y with its eyepiece at the -y end, turned about its middle
export function telescopeMesh() {
  const mb = new MeshBuilder();
  lathe(mb, LOCAL, [[0.001, -0.72], [0.035, -0.72], [0.035, -0.62], [0.085, -0.6], [0.1, 0.55], [0.125, 0.58], [0.125, 0.68], [0.11, 0.68], [0.001, 0.66]], (t, s) => mix(B.brass, B.brass2, s % 6 === 0 ? 0.6 : 0), 20);
  lathe(mb, LOCAL, [[0.1, -0.1], [0.11, -0.1], [0.11, 0.0], [0.1, 0.0]], B.brass2, 20);
  ellipsoid(mb, LOCAL, [0, 0.672, 0], [0.1, 0.01, 0.1], B.lens, 14);
  // the finder scope alongside
  lathe(mb, LOCAL, [[0.001, -0.2], [0.025, -0.2], [0.028, 0.22], [0.001, 0.22]], B.brass2, 10, [0.13, 0, 0]);
  return mb.finish();
}
// round brass-rimmed glasses, in the head bone's space (fitted against the doll in the page)
export function glassesMesh() {
  const mb = new MeshBuilder(), ring = (cx) => {
    const seg = 20, start = mb.count;
    for (let s = 0; s <= seg; s++) {
      const a = s / seg * Math.PI * 2;
      for (const r of [0.085, 0.104]) mb.vertex([cx + Math.cos(a) * r, Math.sin(a) * r, 0], [0, 0, 1], B.brass);
    }
    for (let s = 0; s < seg; s++) { const a = start + s * 2; mb.tri(a, a + 2, a + 1); mb.tri(a + 1, a + 2, a + 3); }
  };
  ring(-0.13); ring(0.13);
  tube(mb, LOCAL, [[-0.03, 0.02, 0], [0, 0.035, 0.01], [0.03, 0.02, 0]], 0.009, B.brass, 4);
  return mb.finish();
}
// the seasonal hat (Volume I, A): rose felt with a flower, honey straw with a green bow, mulberry beret,
// slate-blue pompom
export function birdsongHat(season) {
  const mb = new MeshBuilder();
  if (season === 'winter') {
    lathe(mb, LOCAL, [[0.46, -0.02], [0.47, 0.08], [0.45, 0.12]], hex('#8fa2bf'), 28);
    lathe(mb, LOCAL, [[0.45, 0.1], [0.44, 0.24], [0.38, 0.38], [0.24, 0.48], [0.001, 0.52]], hex('#7186a8'), 28);
    ball(mb, LOCAL, 0, 0.6, 0, 0.13, hex('#eef0f4'), 14);
  } else if (season === 'autumn') {
    lathe(mb, LOCAL, [[0.42, 0.0], [0.5, 0.08], [0.48, 0.16], [0.3, 0.24], [0.001, 0.26]], hex('#8a3f63'), 28, [0.06, 0, 0]);
    ball(mb, LOCAL, 0.06, 0.27, 0, 0.04, hex('#8a3f63'), 8);
  } else if (season === 'summer') {
    lathe(mb, LOCAL, [[0.001, 0.0], [0.62, 0.0], [0.6, 0.025], [0.4, 0.03], [0.38, 0.22], [0.2, 0.3], [0.001, 0.31]], hex('#e8c98a'), 28);
    lathe(mb, LOCAL, [[0.392, 0.03], [0.39, 0.1], [0.385, 0.1]], hex('#6e9a5e'), 28);
  } else {
    lathe(mb, LOCAL, [[0.001, 0.0], [0.56, 0.0], [0.55, 0.03], [0.38, 0.04], [0.37, 0.2], [0.25, 0.3], [0.001, 0.32]], hex('#d98c9c'), 28);
    for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; ellipsoid(mb, LOCAL, [0.39 + Math.cos(a) * 0.05, 0.14 + Math.sin(a) * 0.05, 0.05], [0.04, 0.04, 0.015], hex('#fff3df'), 8); }
  }
  return mb.finish();
}
// two yarn buns of honey hair going silver
export function bunsMesh() {
  const mb = new MeshBuilder();
  for (const s of [-1, 1]) { ball(mb, LOCAL, s * 0.2, 0, 0, 0.13, mix(B.honey, B.silver, 0.45), 14); ball(mb, LOCAL, s * 0.23, 0.05, -0.05, 0.06, B.silver, 8); }
  return mb.finish();
}
// a piece of two-colour knitting on two needles, held flat
export function knittingMesh() {
  const mb = new MeshBuilder();
  for (let i = 0; i < 6; i++) box(mb, LOCAL, [0, 0, -0.07 + i * 0.028], [0.11, 0.012, 0.014], i % 2 ? B.lavender : B.honeyYarn);
  for (const s of [-1, 1]) tube(mb, LOCAL, [[-0.17, 0.015, 0.1 + s * 0.01], [0.17, 0.015, 0.1 - s * 0.01]], 0.006, B.needle, 4);
  return mb.finish();
}
// a small mystery novel, open
export function bookMesh() {
  const mb = new MeshBuilder();
  for (const s of [-1, 1]) {
    box(mb, LOCAL, [s * 0.065, 0, 0], [0.065, 0.006, 0.09], B.cover);
    box(mb, LOCAL, [s * 0.062, 0.012, 0], [0.058, 0.008, 0.085], B.paper);
  }
  return mb.finish();
}

// ---------- the orchard (D-023) ----------
// an apple round its own centre: red, a short stem and one leaf
// carrying something precious: the right hand held out in front, the apple resting on it, as if showing it
// off (the orchard's apple, D-023). Local bone turns for the test doll, solved from its rest skeleton by
// two-bone IK; its short arms and thick sweater rule out cupping it in both hands.
export const CARRY = {
  bones: { 'UpperArm.R': [-0.7398, 0.2589, 0.5013, -0.3666], 'Forearm.R': [-0.3628, 0.0495, 0.1531, 0.9178] },
  apple: { bone: 'Hand.R', at: [-0.078, 0.023, -0.054], scale: 0.6 },
};
export function appleMesh(colour = '#cf6f78') {
  const mb = new MeshBuilder();
  ball(mb, LOCAL, 0, 0, 0, 0.1, hex(colour), 12);
  lathe(mb, LOCAL, [[0.011, 0.08], [0.008, 0.15]], hex('#8a6448'), 5);
  ellipsoid(mb, LOCAL, [0.035, 0.13, 0], [0.04, 0.008, 0.02], hex('#6e9a5e'), 6);
  return mb.finish();
}
/** Juniper's forked twig, from its little file. It has no normals of its own, so they're worked out here. */
export function twigMesh(bytes) {
  const { json, bin } = readGlb(bytes), p = json.meshes[0].primitives[0], take = (i, T, n) => { const a = json.accessors[i], o = bin.byteOffset + (json.bufferViews[a.bufferView].byteOffset || 0); return new T(bin.buffer.slice(o, o + a.count * n * T.BYTES_PER_ELEMENT)); };
  const positions = take(p.attributes.POSITION, Float32Array, 3), dyes = take(p.attributes.COLOR_0, Uint8Array, 4), indices = take(p.indices, json.accessors[p.indices].componentType === 5125 ? Uint32Array : Uint16Array, 1), normals = new Float32Array(positions.length), at = i => [positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2]];
  for (let i = 0; i < indices.length; i += 3) { const [a, b, c] = [0, 1, 2].map(k => at(indices[i + k])), n = v.cross(v.sub(b, a), v.sub(c, a)); for (let k = 0; k < 3; k++) for (let j = 0; j < 3; j++) normals[indices[i + k] * 3 + j] += n[j]; }
  for (let i = 0; i < normals.length; i += 3) { const l = Math.hypot(normals[i], normals[i + 1], normals[i + 2]) || 1; for (let j = 0; j < 3; j++) normals[i + j] /= l; }
  return { positions, normals, colors: Float32Array.from(dyes, c => c / 255), indices };
}
// one of the two brass buttons sewn on Juniper's straps, flat on the ground and face up
export function strapButtonMesh() {
  const mb = new MeshBuilder(); lathe(mb, LOCAL, [[0.0295, 0], [0.0285, 0.004], [0.025, 0.0085], [0.021, 0.0075], [0.014, 0.0088], [0.001, 0.0105]], hex('#b9914a'), 20); return mb.finish();
}
// Button's pebble, as big as he is wide apart in the feet: dull, with one pale fleck on its side. s: his own size
// Button's pebble, dull side up. Its middle is 0.15 above the ground it lies on
export function pebbleMesh(s) {
  const mb = new MeshBuilder(); ellipsoid(mb, LOCAL, [0, 0.15 * s, 0], [0.44 * s, 0.17 * s, 0.33 * s], hex('#8f8a83'), 16);
  ellipsoid(mb, LOCAL, [0.13 * s, 0.013 * s, -0.10 * s], [0.15 * s, 0.035 * s, 0.10 * s], hex('#f6ecd2'), 10); return mb.finish();   // the pale fleck, underneath
}
// something a shaken tree lets go of: a blossom petal or a leaf, flat in its own xz plane
export function flakeMesh(colour, size = 0.035) {
  const mb = new MeshBuilder();
  ellipsoid(mb, LOCAL, [0, 0, 0], [size, size * 0.18, size * 0.7], hex(colour), 8);
  return mb.finish();
}

// Look Closer's stage (D-031): a round felt rug with a paler middle and a blanket stitch round its edge
export function rugMesh() {
  const mb = new MeshBuilder(), rose = hex('#c98fa6'), pale = hex('#e8c0cb'), thread = hex('#fff4e6');
  lathe(mb, LOCAL, [[0.001, 0], [0.55, 0], [0.565, 0.016], [0.55, 0.032], [0.001, 0.032]], rose, 56);
  lathe(mb, LOCAL, [[0.001, 0.031], [0.43, 0.031], [0.44, 0.037], [0.43, 0.042], [0.001, 0.042]], pale, 56);
  for (let i = 0; i < 44; i++) {
    const a = i / 44 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), fr = { o: [c * 0.5, 0.034, s * 0.5], r: [-s, 0, c], u: [0, 1, 0], f: [c, 0, s] };
    box(mb, fr, [0, 0, 0], [0.006, 0.004, 0.028], thread);
  }
  return mb.finish();
}

// The ring under whoever the camera has hold of (D-089): running stitch in thick gold wool, as if somebody had sewn round their feet. One metre
// across the middle of it from side to side is two of its own units, so it's set to the size of whoever's standing in it
export function holdRingMesh(stitches = 18) {
  const mb = new MeshBuilder(), gold = hex('#f3c667'), pale = hex('#ffe7b0');
  for (let i = 0; i < stitches; i++) {
    const a = i / stitches * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), fr = { o: [c, 0, s], r: [-s, 0, c], u: [0, 1, 0], f: [c, 0, s] };
    ellipsoid(mb, fr, [0, 0.03, 0], [0.115, 0.05, 0.05], i % 2 ? gold : mix(gold, pale, 0.45), 10);
  }
  return mb.finish();
}

// ---------- growing up (design 5) ----------
// A wing bud (design 5; CH-34's "wing buds, folded"): a small folded wing of four almond feathers fanned
// from the shoulder blade, each in the person's colour softened toward cream felt, with a deeper edge and
// a gold stitched vein. Built in the frame its attachment gives it: x across the back, y up along it, z out
// of the felt; side 1 is the companion's left (+x in the world, which is -x here, seen from behind).
// budRest() then stands it off the back, so the feathers clear the felt.
const BUD_FEATHERS = [[1.9, 0.72, 0.135], [1.72, 0.66, 0.13], [1.54, 0.56, 0.12], [1.36, 0.46, 0.11]];   // [angle from straight down toward the outside, length, half-width]
const BUD_THICK = 0.3;   // (a feather's thickness, as a share of its width)
export function budMesh(colour, side = 1) {
  const mb = new MeshBuilder(), c = mix(hex(colour), hex('#F4DFC0'), 0.4), edge = mix(hex(colour), hex('#3b2f4a'), 0.28), tip = mix(c, hex('#ffffff'), 0.25);
  const gold = mix(hex('#d9a441'), c, 0.15), out = -side;
  BUD_FEATHERS.forEach(([a, L, w], k) => {
    const u = [out * Math.sin(a), -Math.cos(a), 0], f = [0, 0, 1], fr = { o: [0, 0, 0.014 * (BUD_FEATHERS.length - 1 - k)], u, f, r: v.cross(u, f) };   // (the top feather lies over the rest)
    const prof = [[0.001, 0], [w * 0.55, L * 0.1], [w * 0.88, L * 0.26], [w, L * 0.44], [w * 0.88, L * 0.62], [w * 0.55, L * 0.82], [w * 0.2, L * 0.95], [0.001, L]];
    lathe(mb, fr, prof, t => mix(c, tip, t * 0.6), 12, [0, 0, 0], null, [1, 1, BUD_THICK]);
    // the edge: a deeper thread round the feather's rim
    const rim = [...prof.map(([r, h]) => [r, h, 0]), ...prof.slice(0, -1).reverse().map(([r, h]) => [-r, h, 0])];
    tube(mb, fr, rim.map(([x, y, z]) => [x * 1.01, y, z]), 0.008, edge, 4);
    // the vein: a gold stitch from the root most of the way out, curling at its end
    const at = h => { const i = prof.findIndex(([, y]) => y >= h); return prof[Math.max(1, i)][0] * BUD_THICK + 0.005; };
    const vein = []; for (let i = 0; i <= 10; i++) { const h = L * (0.12 + i / 10 * 0.6); vein.push([Math.sin(i / 10 * Math.PI) * w * 0.12, h, at(h)]); }
    for (let i = 1; i <= 8; i++) { const t = i / 8 * Math.PI * 1.4, h = L * 0.72 - Math.sin(t) * w * 0.28, x = (1 - Math.cos(t)) * w * 0.28; vein.push([x, h, at(h)]); }
    tube(mb, fr, vein, 0.0055, gold, 4);
  });
  return mb.finish();
}
// how a bud sits at rest: swung about the up-and-down line of the back so the folded wing points back and
// out, an almond of stacked feathers from the side and a fan from behind, as on CH-34, then tipped a little
// off the felt. lift (0 to 0.15) opens it outward, for a happy flutter; measured clear of the felt
// across the whole range and every pose (research/budlings/fox-budling-revision.md, round 2)
export function budRest(side = 1, lift = 0) {
  return quatMul(quatAxis([0, 1, 0], side * (0.8 - lift)), quatAxis([1, 0, 0], -0.18));
}
// its round felt cushion by the door: plump, with a piped edge, a button in the middle and the pair's
// two stars stitched on top
export function cushionMesh(colours = ['#e8bd77', '#a99bc9']) {
  const mb = new MeshBuilder(), felt = hex('#c9a8cf'), pipe = hex('#f4e6d6');
  lathe(mb, LOCAL, [[0.001, 0], [0.26, 0], [0.295, 0.03], [0.3, 0.05], [0.285, 0.08], [0.22, 0.1], [0.08, 0.105], [0.001, 0.098]], felt, 32);
  lathe(mb, LOCAL, [[0.296, 0.042], [0.31, 0.05], [0.296, 0.058]], pipe, 32);
  ball(mb, LOCAL, 0, 0.1, 0, 0.022, pipe, 8);
  colours.forEach((col, i) => ellipsoid(mb, LOCAL, [i ? 0.1 : -0.1, 0.104, i ? -0.06 : 0.08], [0.035, 0.008, 0.035], hex(col), 8));
  return mb.finish();
}
// a little knitted blanket, tucked round it up to the chin: cream, with a stripe in each person's colour.
// Open at the top, so its head stays out; the game raises it from the cushion as it is tucked in.
export function blanketMesh(colours = ['#e8bd77', '#a99bc9']) {
  const mb = new MeshBuilder(), cream = hex('#f6ecdc'), [a, b] = colours.map(hex), r = h => 0.315 - (h / 0.27) ** 1.6 * 0.1;
  const bands = [[0, 0.06, cream], [0.06, 0.095, a], [0.095, 0.15, cream], [0.15, 0.185, b], [0.185, 0.25, cream]];
  for (const [h0, h1, c] of bands) lathe(mb, LOCAL, [[r(h0), h0], [r((h0 + h1) / 2), (h0 + h1) / 2], [r(h1), h1]], c, 28);
  lathe(mb, LOCAL, [[r(0.25), 0.25], [r(0.27) + 0.012, 0.268], [r(0.27) - 0.01, 0.27], [r(0.25) - 0.03, 0.245], [r(0.1) - 0.035, 0.1], [r(0) - 0.04, 0.005]], cream, 28);
  return mb.finish();
}
