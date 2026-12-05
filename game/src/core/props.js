// Small moving things built from simple shapes: the hatchling, the frog, the Angler's hat, rod,
// line and float, lantern halos and fireflies. Each is built round its own origin (+y up, +z forward)
// and placed by the game every frame. Engine-independent.
//
// The hatchling here is a placeholder: a bunny (the Air family, design 4) made of soft shapes, standing
// in until the art stage makes the real families. It is not a design for the creature.
import { hex, mix } from './math.js';
import { MeshBuilder, LOCAL, lathe, ellipsoid, ball, tube, disc } from './mesh.js';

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
export function haloMesh() { const mb = new MeshBuilder(); disc(mb, LOCAL, [0, 0, 0], 1, C.lantern, 28, 0, 0.5); return mb.finish(); }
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
