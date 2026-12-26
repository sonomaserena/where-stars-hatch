// The Gardener's trowel, copper can and seed tray (CH-17), in the garden's own cloths, and the water. Their shapes and dyes are
// experiments/felt-gardener/props.py's, already the right size. Where each one is comes from core/gardener.js.
import { readGlb } from '../core/creatures.js';
import { hex } from '../core/math.js';

export const TOOL_CLOTHS = ['MAT_WOOD_PAINTED', 'MAT_METAL_MUTED', 'MAT_FELT_BODY'];
const KINDS = { 5126: Float32Array, 5125: Uint32Array, 5123: Uint16Array, 5121: Uint8Array }, SIZES = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }, DROPS = 26, FALL = 0.42;
// which tool each piece belongs to, and what it's made of
const PIECES = { 'Trowel blade': ['Trowel', 'metal'], 'Trowel handle': ['Trowel', 'wood'], Can: ['Can', 'metal'], Tray: ['Tray', 'felt'] };
// a dye as seen, in the light the shader works in. A byte at a time, because they're stored that way
const LINEAR = Uint8Array.from({ length: 256 }, (_, i) => Math.round(hex('#' + i.toString(16).padStart(2, '0').repeat(3))[0] * 255));
export function toolMeshes(bytes) {
  const { json, bin } = readGlb(bytes), take = i => { const a = json.accessors[i], T = KINDS[a.componentType], o = bin.byteOffset + (json.bufferViews[a.bufferView].byteOffset || 0) + (a.byteOffset || 0); return new T(bin.buffer.slice(o, o + a.count * SIZES[a.type] * T.BYTES_PER_ELEMENT)); };
  return Object.fromEntries(json.meshes.map(m => { const p = m.primitives[0], c = take(p.attributes.COLOR_0); return [m.name, { positions: take(p.attributes.POSITION), normals: take(p.attributes.NORMAL), uvs: take(p.attributes.TEXCOORD_1), colors: c.map((x, i) => i % 4 === 3 ? 255 : LINEAR[x]), indices: take(p.indices) }]; }));
}
/** The hole the water comes out of: the far end of the can's spout, in the can's own metres, and the way it points. */
export function spoutOf({ positions: p }) {
  let mid = [0, 0, 0], n = p.length / 3, best = 0, far = -1; for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) mid[k] += p[i * 3 + k] / n;
  for (let i = 0; i < n; i++) { const d = Math.hypot(p[i * 3] - mid[0], p[i * 3 + 2] - mid[2]); if (d > far) { far = d; best = i; } }
  const tip = [p[best * 3], p[best * 3 + 1], p[best * 3 + 2]], end = [0, 0, 0]; let c = 0; for (let i = 0; i < n; i++) if (Math.hypot(p[i * 3] - tip[0], p[i * 3 + 1] - tip[1], p[i * 3 + 2] - tip[2]) < 0.035) { c++; for (let k = 0; k < 3; k++) end[k] += p[i * 3 + k]; }
  return { at: end.map(x => x / c), out: (d => { const l = Math.hypot(...d); return d.map(x => x / l); })([tip[0] - mid[0], 0, tip[2] - mid[2]]) };
}
export function gardenerTools(app, pc, cloth, bytes, { layer, shade }) {
  const M = toolMeshes(bytes), V = { color: '#fdfdfd', vertexColor: true, snow: 0 }, C = { metal: cloth.make('MAT_METAL_MUTED', { ...V, tile: 5 }), wood: cloth.make('MAT_WOOD_PAINTED', { ...V, tile: 5 }), felt: cloth.make('MAT_FELT_BODY', { ...V, tile: 6, fuzz: 0.25, fleck: 0.2 }) };
  const holders = {}, meshOf = d => { const m = new pc.Mesh(app.graphicsDevice); m.setPositions(d.positions); m.setNormals(d.normals); m.setUvs(0, d.uvs); m.setUvs(1, d.uvs); m.setColors32(d.colors); m.setIndices(d.indices); m.update(); return m; };
  for (const [name, [tool, stuff]] of Object.entries(PIECES)) {
    const h = holders[tool] ||= new pc.Entity(tool), mesh = meshOf(M[name]); if (!h.parent) app.root.addChild(h);
    for (const [on, cast] of [[layer, false], [shade, true]]) { const e = new pc.Entity(); e.addComponent('render', { meshInstances: [new pc.MeshInstance(mesh, C[stuff])], castShadows: cast, receiveShadows: !cast, layers: [on.id] }); h.addChild(e); }
  }
  const water = new pc.StandardMaterial(); water.diffuse = new pc.Color(0.55, 0.72, 0.80); water.emissive = new pc.Color(0.10, 0.15, 0.18); water.opacity = 0.75; water.blendType = pc.BLEND_NORMAL; water.gloss = 0.8; water.update();
  const drops = Array.from({ length: DROPS }, (_, i) => { const e = new pc.Entity('drop'); e.addComponent('render', { type: 'sphere', material: water, castShadows: false, receiveShadows: false, layers: [layer.id] }); e.enabled = false; app.root.addChild(e); return { e, k: i / DROPS, from: null, by: null }; });
  const spout = spoutOf(M.Can), tip = new pc.Vec3(), way = new pc.Vec3(), up = new pc.Vec3();
  return {
    show(on) { for (const k in holders) holders[k].enabled = on; if (!on) for (const d of drops) { d.e.enabled = false; d.from = null; } },
    set(name, { pos: p, quat: q }) { holders[name].setPosition(p[0], p[1], p[2]); holders[name].setRotation(q[0], q[1], q[2], q[3]); },
    /** Water, while the can's tipped far enough for some to come out. u: which way is up in the garden. deep: how far below the spout the soil is. */
    pour(dt, u, { wet = true } = {}) {
      const w = holders.Can.getWorldTransform(); w.transformPoint(tip.set(...spout.at), tip); w.transformVector(way.set(...spout.out), way).normalize(); up.set(u[0], u[1], u[2]);
      const lean = -way.dot(up), on = wet && lean > 0.17; this.tilt = lean;
      drops.forEach((d, i) => {
        d.k += dt / FALL; if (d.k >= 1) { d.k %= 1; const s = Math.sin(i * 12.9 + performance.now() * 0.01) * 0.5, c = Math.cos(i * 7.7 + performance.now() * 0.013) * 0.5; d.from = on ? tip.clone() : null; d.by = way.clone().mulScalar(0.55 + 0.12 * s).add(new pc.Vec3().cross(way, up).mulScalar(0.16 * c)); }
        d.e.enabled = !!d.from; if (!d.from) return;
        const t = d.k * FALL, at = d.from.clone().add(d.by.clone().mulScalar(t)).sub(up.clone().mulScalar(4.9 * t * t)), size = 0.011 + 0.005 * Math.sin(i * 3.1); d.e.setPosition(at); d.e.setLocalScale(size, size * 1.5, size);
      });
    },
  };
}
