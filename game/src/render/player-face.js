// The player's freckles, beauty mark and brows (CH-10's bottom row, 2.17). The dots are small stitches laid on the face she already has, in the
// thread her smile is sewn with. The brows are the model's own: a style moves their points where they lie, and everything they do in a feeling
// (acting.js) and every dye (player-hair.js) goes on working on top. A garden without a look never comes here, and its face is as it always was.
import { BoundingBox, Entity, Mat4, Mesh, MeshInstance, SEMANTIC_POSITION, TYPE_FLOAT32, Vec3 } from 'playcanvas';
import { unpack } from './felt-skin.js';

// How each differs from the brow she was made with. arch: how much of its curve is left. thick, long: against hers. flat: how much of "flat" it can still take, since a straight brow has little to lose
export const STYLES = {
  arched: { arch: 1.15, thick: 0.80, long: 0.98, flat: 1 },
  straight: { arch: 0.12, thick: 0.80, long: 0.98, flat: 0.15 },
  thick: { arch: 0.75, thick: 1.42, long: 1.12, flat: 0.75 },
  rounded: { arch: 0.96, thick: 1.14, long: 0.95, flat: 0.9, taper: 0.24 },
  angled: { arch: 1.38, thick: 1, long: 1.04, flat: 0.8, corner: 0.24 },
  tapered: { arch: 0.82, thick: 0.58, long: 1.04, flat: 0.75, taper: 0.42 },
};
const EYE = [0.166, 0.271];      // where the eyes sit on the head, to measure from
// [out from the middle of the face past the eye, down from the eye, how big], read off the sheet. The two cheeks aren't alike. [your right, your left]
const FRECKLES = [[[0.104, 0.088, 7.0], [0.078, 0.110, 8.4], [0.064, 0.146, 6.2], [0.040, 0.094, 7.6], [0.032, 0.132, 8.0], [-0.002, 0.106, 6.6], [0.008, 0.156, 6.0], [-0.046, 0.090, 6.4], [-0.082, 0.076, 5.4]],
  [[0.006, 0.088, 7.4], [0.046, 0.092, 6.4], [0.066, 0.136, 8.2], [0.030, 0.124, 7.0], [0.092, 0.114, 8.0], [0.098, 0.150, 6.0], [-0.040, 0.078, 6.6], [0.052, 0.162, 5.8], [-0.080, 0.090, 5.2]]];
// The original under-eye placement and scatter stay in the same places. Leave room for any mark in every pattern.
const MARKS = { underEye: [0.092, 0.074, 11.5], cheek: [0.130, 0.126, 11], mouth: [-0.049, 0.157, 11.5] };
const BRIDGE = [[-78, 211, 6], [-62, 233, 7], [-48, 211, 6], [-36, 247, 6],
  [-22, 226, 8], [-9, 202, 6], [1, 241, 7], [14, 218, 6], [35, 252, 7],
  [43, 205, 6], [63, 224, 7], [82, 206, 6]];
export const freckleTone = tone => [0.55, 0.35, 0.30].map((k, i) => tone[i] * k), markTone = tone => [0.25, 0.16, 0.14].map((k, i) => tone[i] * k);
/** Every dot, as [across, up, how big, which way it lies], on the head's own measure. Across is positive on your left */
export function dots(kind) {
  if (kind === 'none') return [];
  if (Object.hasOwn(MARKS, kind)) {
    const [x, y, r] = MARKS[kind];
    return [[EYE[0] + x, EYE[1] - y, r / 1000, 0.4]];
  }
  const cheeks = FRECKLES.flatMap((list, side) => {
    const spots = kind === 'dusting' ? list.slice(0, 5) : kind === 'bridge' ? list.slice(5, 7) : list;
    return spots.map(([x, y, r], i) => [(side ? 1 : -1) * (EYE[0] + x), EYE[1] - y, r / (kind === 'dusting' ? 1280 : 1000), i * 2.4 + side]);
  });
  if (kind === 'dense') for (const sign of [-1, 1]) {
    for (const [x, y, r] of [[288, 174, 6], [241, 94, 6], [190, 86, 7], [146, 132, 6], [105, 163, 7], [183, 162, 5]])
      cheeks.push([sign * x / 1000, (y + sign * 4) / 1000, r / 1000, x]);
  }
  if (kind === 'bridge' || kind === 'dense') BRIDGE.forEach(([x, y, r], i) => {
    if (kind === 'bridge' || i % 3 === 1) cheeks.push([x / 1000, y / 1000, r / 1000, i * 2.4]);
  });
  return cheeks;
}

/** The front of the face, to lay things on: how far out it is at a spot, and which way it faces. From the baked skin, measured on the head bone. */
export function faceOf(bytes) {
  const { bones, pos, idx } = unpack(bytes), { ibp, back } = bones.find(b => b.name === 'Head'), m = new Mat4().mul2(new Mat4().set(ibp), new Mat4().set(back)), v = new Vec3(), P = new Float32Array(pos.length), tris = [];
  for (let i = 0; i < pos.length; i += 3) { m.transformPoint(v.set(pos[i], pos[i + 1], pos[i + 2]), v); P[i] = v.x; P[i + 1] = v.y; P[i + 2] = v.z; }
  for (let i = 0; i < idx.length; i += 3) { const t = [idx[i] * 3, idx[i + 1] * 3, idx[i + 2] * 3]; if (t.every(k => P[k + 2] > 0.1 && P[k + 1] > 0 && P[k + 1] < 0.62 && Math.abs(P[k]) < 0.4)) tris.push(t); }
  return (x, y) => {
    let best = null;
    for (const [a, b, c] of tris) {
      const ax = P[a], ay = P[a + 1], bx = P[b] - ax, by = P[b + 1] - ay, cx = P[c] - ax, cy = P[c + 1] - ay, d = bx * cy - cx * by; if (Math.abs(d) < 1e-12) continue;
      const u = ((x - ax) * cy - cx * (y - ay)) / d, w = (bx * (y - ay) - (x - ax) * by) / d; if (u < -1e-4 || w < -1e-4 || u + w > 1.0001) continue;
      const z = P[a + 2] + u * (P[b + 2] - P[a + 2]) + w * (P[c + 2] - P[a + 2]); if (best && best.z >= z) continue;
      const bz = P[b + 2] - P[a + 2], cz = P[c + 2] - P[a + 2], n = [by * cz - bz * cy, bz * cx - bx * cz, d], l = Math.hypot(...n) * Math.sign(d); best = { z, n: n.map(q => q / l) };
    }
    return best;
  };
}
/** One mesh of small raised stitches, each lying on the face under it. */
export function stitches(list, face) {
  const pos = [], nor = [], idx = [], AROUND = 10;
  for (const [x, y, r, turn] of list) {
    const at = face(x, y); if (!at) throw new Error('A stitch has no face under it.');
    const base = pos.length / 3, ca = Math.cos(turn), sa = Math.sin(turn), up = 0.5 * r;
    pos.push(x + at.n[0] * up, y + at.n[1] * up, at.z + at.n[2] * up); nor.push(...at.n);
    for (const [ring, lift] of [[0.62, 0.36], [1, -0.12]]) for (let i = 0; i < AROUND; i++) {
      const a = i / AROUND * 2 * Math.PI, u = Math.cos(a) * r * 1.16 * ring, w = Math.sin(a) * r * 0.86 * ring, px = x + u * ca - w * sa, py = y + u * sa + w * ca, on = face(px, py) || at, side = [(px - x) / r, (py - y) / r, 0].map((q, k) => on.n[k] * (1.1 - ring * 0.6) + q * ring * 0.7), l = Math.hypot(...side);
      pos.push(px + on.n[0] * lift * r, py + on.n[1] * lift * r, on.z + on.n[2] * lift * r); nor.push(...side.map(q => q / l));
    }
    for (let i = 0; i < AROUND; i++) { const j = (i + 1) % AROUND, a = base + 1 + i, b = base + 1 + j, c = a + AROUND, d = b + AROUND; idx.push(base, a, b, a, c, d, a, d, b); }
  }
  return { pos, nor, idx };
}
/** Where the middle of a brow runs, from its points on the head: its ends, and how high it is at any x between them */
export function browLine(points) {
  let lo = Infinity, hi = -Infinity; for (const [x] of points) { lo = Math.min(lo, x); hi = Math.max(hi, x); }
  // a gentle curve fitted through all of them, y = a + bt + ct², t from -1 to 1
  const S = [0, 0, 0, 0, 0], T = [0, 0, 0], mid = (lo + hi) / 2, half = (hi - lo) / 2; for (const [x, y] of points) { const t = (x - mid) / half; let q = 1; for (let i = 0; i < 5; i++) { S[i] += q; if (i < 3) T[i] += q * y; q *= t; } }
  const M = [[S[0], S[1], S[2], T[0]], [S[1], S[2], S[3], T[1]], [S[2], S[3], S[4], T[2]]]; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if (i !== j) { const k = M[j][i] / M[i][i]; for (let c = 0; c < 4; c++) M[j][c] -= k * M[i][c]; }
  const [a, b, c] = M.map((r, i) => r[3] / r[i]); return { mid, half, a, b, c, y: t => a + b * t + c * t * t };
}
/** A point of a brow, on the head, moved to a style. The curve goes about the brow's average height, so none of them climbs or sinks */
export function restyle([x, y, z], line, { arch, thick, long, taper = 0, corner }, face) {
  const t = (x - line.mid) / line.half, X = line.mid + (x - line.mid) * long, middle = line.a + line.c / 3;
  // Measure outward on both sides. Two straight slopes meet just outside the centre of the angled brow.
  const out = t * Math.sign(line.mid);
  const rise = corner ? -line.c * (0.5 - Math.abs(out - corner) / (out < corner ? 1 + corner : 1 - corner)) : line.y(t) - middle;
  const Y = middle + rise * arch + (y - line.y(t)) * thick * (1 - taper * out), was = face(x, y), now = face(X, Y);
  return [X, Y, was && now ? now.z + (z - was.z) * Math.max(1, thick ** 0.6) : z];
}

/** doll.applyFace(look, tone, bytes): puts a look's brows, freckles and beauty mark on, at once. bytes: the baked skin, needed only the first time. */
export function playerFace(app, body, skin, acts) {
  let face = null, pieces = null, brows = null, style = null; const head = body.findByName('Head');
  function begin(bytes) {
    face = faceOf(bytes);
    // Build only the selections worn, and reuse them when switching back or undoing.
    pieces = new Map();
    const toHead = new Mat4().copy(head.getWorldTransform()).invert(), v = new Vec3(); brows = [];
    for (const side of ['L', 'R']) {
      const found = ['Brow.', 'Brow thread.'].map(n => body.findByName(n + side)); if (found.some(e => !e?.render)) throw new Error('A brow is missing.');
      let line = null;
      for (const e of found) for (const mi of e.render.meshInstances) {
        const has = mi.morphInstance?.morph.targets.map(t => t.name) || []; if (['up', 'down', 'worry', 'flat'].some(k => !has.includes(k))) throw new Error('A brow has lost one of its moves.');
        const vb = mi.mesh.vertexBuffer, el = vb.format.elements.find(x => x.name === SEMANTIC_POSITION); if (el.dataType !== TYPE_FLOAT32) throw new Error('A brow is packed in a way that can’t be moved.');
        const to = new Mat4().mul2(toHead, e.getWorldTransform()), from = to.clone().invert(), step = el.stride / 4, first = el.offset / 4, all = new Float32Array(vb.lock()), made = Array.from({ length: vb.numVertices }, (_, i) => { to.transformPoint(v.set(all[i * step + first], all[i * step + first + 1], all[i * step + first + 2]), v); return [v.x, v.y, v.z]; }); vb.unlock();
        line ||= browLine(made); const looks = {};
        brows.push(name => { const pts = looks[name] ||= made.map(p => { const q = restyle(p, line, STYLES[name], face); from.transformPoint(v.set(q[0], q[1], q[2]), v); return [v.x, v.y, v.z]; }), into = new Float32Array(vb.lock()); pts.forEach((p, i) => into.set(p, i * step + first)); vb.unlock(); });
      }
    }
  }
  function show(kind, label, colour) {
    if (kind === 'none') return;
    if (!pieces.has(kind)) {
      const { pos, nor, idx } = stitches(dots(kind), face), mesh = new Mesh(app.graphicsDevice);
      mesh.setPositions(pos); mesh.setNormals(nor); mesh.setIndices(idx); mesh.update();
      mesh.aabb = new BoundingBox(new Vec3(0, 0.2, 0.2), new Vec3(0.5, 0.5, 0.5));
      const m = skin.thread('face-' + kind, [1, 1, 1], 0, 0, 1, 0.012), e = new Entity(label);
      e.addComponent('render', { meshInstances: [new MeshInstance(mesh, m)], castShadows: false, receiveShadows: false, layers: body.findByName('Smile').render.layers.slice() });
      head.addChild(e); pieces.set(kind, { e, m });
    }
    const { e, m } = pieces.get(kind);
    m.setParameter('uTone', colour); e.enabled = true;
  }
  return ({ brow, freckles, beautyMark }, tone, bytes) => {
    if (!Object.hasOwn(STYLES, brow)) throw new Error('Unknown brows.');
    if (!pieces) begin(bytes);
    for (const [key, { e }] of pieces) if (key !== freckles && key !== beautyMark) e.enabled = false;
    show(freckles, 'Freckles', freckleTone(tone));
    show(beautyMark, 'Beauty mark', markTone(tone));
    if (style !== brow) { style = brow; for (const f of brows) f(brow); if (acts) acts.brows.flat = STYLES[brow].flat; }
  };
}
