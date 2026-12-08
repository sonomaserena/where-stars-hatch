// The sculpted hatchlings (D-016): their felt colours, faces and movement, with no engine in them.
//
// Each sculpt arrives as a bare rigged mesh with no colour. Before it is drawn, prepareCreature() paints
// the felt zones into the mesh's vertex colours and gives it a felt material (a new GLB, same geometry
// and rig), and finds where the eyes, cheeks, mouth and nose sit on the face, in the head bone's own
// space. Each frame, creaturePose() says how the bones turn: breathing, head and ear sway, tail, legs
// and sleep. The settings are Astral Bloom's SCULPT_FAMILY, tuned against these exact files.
import { v, hex, mix, basisQuat } from './math.js';
import { MeshBuilder, LOCAL, ellipsoid, ball, tube } from './mesh.js';

// zones: colour regions, applied in order: coat = mix(coat, colour, mask * amount). A mask multiplies
// factors [axis, e0, e1] (smoothstep, or step when e0 == e1; axis x, y, z, 'ax' for |x|, '-y' and similar).
// face: front-ray x, y for the eyes, cheeks, mouth and nose. bones: the rig's names.
export const FAMILIES = {
  bunny: { // CH-06: cream felt with pink inner ears; the middle ear joints sway, never the roots
    file: 'hatchling-bunny.glb', sha256: '808dada7949b8eac23003624af6620f1961ae4ff03f9904df5c481b691fd39da',
    height: 0.62,                     // metres from floor to ear tips in the game
    bounds: { floor: -0.952, top: 0.951 },
    coat: { base: '#F2E7D5', belly: '#FFF5E7', inner: '#E9AAA9', tip: '#FFF8EE', nose: '#C77F85', blush: '#ED9BA2', eye: '#3b2f4a' },
    zones: [
      { color: 'belly', amount: 0.93, mask: [['z', 0.18, 0.38], ['-y', 0.43, 0.54], ['x', -0.3, -0.15], ['-x', -0.3, -0.15]] },
      { color: 'inner', amount: 0.9, mask: [['ax', 0.27, 0.39], ['x', -0.68, -0.59], ['-x', -0.68, -0.59], ['y', 0.29, 0.47], ['z', -0.1, 0.035]] },
      { color: 'tip', amount: 1, mask: [['-z', 0.65, 0.76], ['-y', 0.5, 0.66]] },
    ],
    face: { eyes: [0.28, 0.045], cheeks: [0.43, -0.14], mouth: [0.038, -0.12], nose: [0, -0.03] },
    bones: { head: 'joint_24', chest: 'joint_07', tail: ['joint_06', 'joint_05'], sway: { left: ['joint_26'], right: ['joint_29'] },
      legs: [['joint_17', 1], ['joint_22', -1], ['joint_12', -1], ['joint_10', 1]] },
  },
};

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
  throw new Error('unexpected accessor type ' + a.componentType);
}

// ---------- felt colours ----------
const sstep = (e0, e1, x) => { if (e0 === e1) return x >= e0 ? 1 : 0; const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };
function maskAt(mask, q) {
  let m = 1;
  for (const [axis, e0, e1] of mask) {
    const k = axis === 'ax' ? Math.abs(q[0]) : axis[0] === '-' ? -q['xyz'.indexOf(axis[1])] : q['xyz'.indexOf(axis)];
    m *= sstep(e0, e1, k);
  }
  return m;
}
export function coatColours(positions, spec) {
  const C = Object.fromEntries(Object.entries(spec.coat).map(([k, h]) => [k, hex(h)]));
  const n = positions.length / 3, out = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) {
    const q = [positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2]];
    let c = C.base;
    for (const z of spec.zones) c = mix(c, C[z.color], maskAt(z.mask, q) * z.amount);
    out[i * 4] = Math.round(c[0] * 255); out[i * 4 + 1] = Math.round(c[1] * 255); out[i * 4 + 2] = Math.round(c[2] * 255); out[i * 4 + 3] = 255;
  }
  return out;
}

// ---------- finding the face ----------
// the first point where a ray from in front (z = +3, travelling -z) meets the mesh, with its face normal
export function frontHit(positions, indices, x, y) {
  const o = [x, y, 3], d = [0, 0, -1];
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
const mat4Point = (m, p) => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]];
const mat4Dir = (m, d) => v.norm([m[0] * d[0] + m[4] * d[1] + m[8] * d[2], m[1] * d[0] + m[5] * d[1] + m[9] * d[2], m[2] * d[0] + m[6] * d[1] + m[10] * d[2]]);

// small face pieces, each built round its own origin facing +z (out of the surface)
function piece(build) { const mb = new MeshBuilder(); build(mb); return mb.finish(); }
function facePieces(spec) {
  const C = Object.fromEntries(Object.entries(spec.coat).map(([k, h]) => [k, hex(h)]));
  const eye = piece(mb => { ellipsoid(mb, LOCAL, [0, 0, 0], [0.075, 0.0915, 0.034], C.eye, 14); ball(mb, LOCAL, 0.02, 0.035, 0.03, 0.022, [1, 1, 1], 8); });
  const blush = piece(mb => ellipsoid(mb, LOCAL, [0, 0, 0], [0.085, 0.053, 0.016], mix(C.blush, C.base, 0.25), 12));
  const mouth = piece(mb => { const pts = []; for (let i = 0; i <= 8; i++) { const a = Math.PI + i / 8 * Math.PI; pts.push([Math.cos(a) * 0.03, Math.sin(a) * 0.03, 0]); } tube(mb, LOCAL, pts, 0.009, C.eye, 5); });
  const nose = piece(mb => ellipsoid(mb, LOCAL, [0, 0, 0], [0.032, 0.022, 0.016], C.nose, 10));
  return { eye, blush, mouth, nose };
}

// A new GLB with the felt painted in and a felt material, plus the face pieces placed in the head bone's space.
export function prepareCreature(bytes, family = 'bunny') {
  const spec = FAMILIES[family], g = readGlb(bytes), { json } = g;
  const prim = json.meshes[0].primitives[0];
  const positions = accessor(g, prim.attributes.POSITION), indices = accessor(g, prim.indices);
  // vertex colours, appended to the binary chunk
  const colours = coatColours(positions, spec);
  const start = g.bin.length + ((4 - g.bin.length % 4) % 4), bin = new Uint8Array(start + colours.length);
  bin.set(g.bin); bin.set(colours, start);
  json.bufferViews.push({ buffer: 0, byteOffset: start, byteLength: colours.length, target: 34962 });
  json.accessors.push({ bufferView: json.bufferViews.length - 1, componentType: 5121, normalized: true, count: positions.length / 3, type: 'VEC4' });
  prim.attributes.COLOR_0 = json.accessors.length - 1;
  json.materials = [...(json.materials || []), { name: 'Felt coat', pbrMetallicRoughness: { baseColorFactor: [1, 1, 1, 1], metallicFactor: 0, roughnessFactor: 0.92 } }];
  prim.material = json.materials.length - 1;
  json.buffers[0].byteLength = bin.length;

  // where the face sits: hit points in mesh space, then into the head bone's space at bind
  const skin = json.skins[0], ibm = accessor(g, skin.inverseBindMatrices);
  const headIndex = skin.joints.findIndex(j => json.nodes[j].name === spec.bones.head);
  if (headIndex < 0) throw new Error('the head bone ' + spec.bones.head + ' is missing');
  const inv = ibm.subarray(headIndex * 16, headIndex * 16 + 16), F = spec.face, P = facePieces(spec);
  const pins = [];
  const pin = (name, mesh, x, y, lift) => {
    const h = frontHit(positions, indices, x, y); if (!h) return;
    const p = mat4Point(inv, v.add(h.p, v.mul(h.n, lift))), n = mat4Dir(inv, h.n);
    const up0 = mat4Dir(inv, [0, 1, 0]), up = v.norm(v.sub(up0, v.mul(n, v.dot(up0, n))));
    pins.push({ name, mesh, bone: spec.bones.head, p, r: basisQuat(up, n) });
  };
  for (const s of [-1, 1]) {
    pin(s < 0 ? 'eyeL' : 'eyeR', P.eye, s * F.eyes[0], F.eyes[1], 0.018);
    pin('blush', P.blush, s * F.cheeks[0], F.cheeks[1], 0.006);
    pin('mouth', P.mouth, s * F.mouth[0], F.mouth[1], 0.008);
  }
  pin('nose', P.nose, F.nose[0], F.nose[1], 0.006);
  const scale = spec.height / (spec.bounds.top - spec.bounds.floor);
  return { glb: writeGlb(json, bin), pins, scale, floor: -spec.bounds.floor * scale, bones: spec.bones };
}

// ---------- movement ----------
// s: { t, moving, asleep, eyes (0 closed .. 1 open), ears [left, right] flick, wiggle (0..1), reduced }
// returns turns per bone as [x, y, z] (applied after the bone's rest turn, x then y then z), the chest's
// breathing scale and the eyes' height scale.
export function creaturePose(bones, s) {
  const t = s.t, still = !!s.reduced, wig = still ? 0 : s.wiggle || 0, sleep = !!s.asleep, moving = !!s.moving;
  const turns = {};
  const br = Math.sin(t * (sleep ? 1.3 : 2.1)) * (still ? 0.008 : sleep ? 0.03 : 0.02);
  turns[bones.head] = [sleep ? 0.22 : 0, still ? 0 : Math.sin(t * 0.7) * 0.06 + Math.sin(t * 14) * 0.14 * wig, still ? 0 : Math.sin(t * 0.9) * 0.05 + Math.sin(t * 11) * 0.1 * wig];
  bones.tail.forEach((b, i) => { turns[b] = [sleep ? 0.05 : 0, still ? 0 : Math.sin(t * (moving ? 6 : 2.4) - i * 0.7) * (moving ? 0.22 : 0.12) * (1 + wig * 2), 0]; });
  const sway = [...bones.sway.left.map(b => [b, -1, 0]), ...bones.sway.right.map(b => [b, 1, 1])];
  sway.forEach(([b, side, k], i) => { turns[b] = [0, 0, side * ((sleep ? -0.18 : 0) + (still ? 0 : Math.sin(t * 2.2 + i) * 0.07 + wig * 0.25 * Math.sin(t * 16 + i)) + (s.ears?.[k] || 0) * 0.35)]; });
  bones.legs.forEach(([b, k]) => { turns[b] = [moving && !still ? Math.sin(t * 8) * 0.35 * k : 0, 0, 0]; });
  return { turns, chest: [1 + br * 0.6, 1 + br, 1 + br * 0.6], eyes: 1.0 * Math.max(0.14, sleep ? 0.14 : s.eyes ?? 1) };
}
