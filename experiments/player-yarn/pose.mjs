// The player's body, posed at any moment of any clip, in plain arrays: for sway.mjs. No drawing, no browser.
import { createRequire } from 'node:module';
const T = createRequire(new URL('../../asset-foundry/felt-yarn-character/scripts/slim.mjs', import.meta.url)), get = n => import(T.resolve(n));
const { NodeIO } = await get('@gltf-transform/core'), { ALL_EXTENSIONS } = await get('@gltf-transform/extensions'), draco3d = T('draco3dgltf');
export const mul = (a, b) => { const o = new Float64Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };
export const at = (m, x, y, z) => [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]];
export const turn = (m, x, y, z) => [m[0] * x + m[4] * y + m[8] * z, m[1] * x + m[5] * y + m[9] * z, m[2] * x + m[6] * y + m[10] * z];
/** Undoes a turn and a move (bones here are never stretched). */
export const undo = m => { const o = [m[0], m[4], m[8], 0, m[1], m[5], m[9], 0, m[2], m[6], m[10], 0, 0, 0, 0, 1], t = turn(o, m[12], m[13], m[14]); o[12] = -t[0]; o[13] = -t[1]; o[14] = -t[2]; return o; };
export const from = (t, [x, y, z, w]) => [1 - 2 * (y * y + z * z), 2 * (x * y + z * w), 2 * (x * z - y * w), 0, 2 * (x * y - z * w), 1 - 2 * (x * x + z * z), 2 * (y * z + x * w), 0, 2 * (x * z + y * w), 2 * (y * z - x * w), 1 - 2 * (x * x + y * y), 0, ...t, 1];
export async function open(file) {
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'draco3d.decoder': await draco3d.createDecoderModule() }), root = (await io.read(file)).getRoot();
  const skin = root.listSkins()[0], joints = skin?.listJoints() || [], bind = joints.map((_, i) => skin.getInverseBindMatrices().getElement(i, []));
  const parts = root.listMeshes().flatMap(m => m.listPrimitives().map(p => { const g = n => p.getAttribute(n)?.getArray(), n = p.getAttribute('POSITION').getCount(), w = p.getAttribute('WEIGHTS_0'); return { mesh: m.getName(), name: p.getMaterial().getName(), n, pos: g('POSITION'), nor: g('NORMAL'), jnt: g('JOINTS_0'), wgt: w && Float32Array.from({ length: n * 4 }, (_, i) => w.getElement(i >> 2, [])[i & 3]), idx: p.getIndices().getArray() }; }));
  const clips = Object.fromEntries(root.listAnimations().map(a => [a.getName(), a.listChannels().map(c => { const s = c.getSampler(); return { node: c.getTargetNode(), path: c.getTargetPath(), t: s.getInput().getArray(), out: s.getOutput() }; })]));
  const length = k => Math.max(...clips[k].map(c => c.t[c.t.length - 1]));
  /** Where every bone is, by name, at a moment of a clip. */
  function pose(clip, time) {
    const now = new Map(); for (const { node, path, t, out } of clips[clip] || []) {
      let i = 0; while (i < t.length - 2 && t[i + 1] < time) i++; const k = Math.min(1, Math.max(0, (time - t[i]) / (t[i + 1] - t[i] || 1))), a = out.getElement(i, []), b = out.getElement(Math.min(i + 1, t.length - 1), []), s = path === 'rotation' && a.reduce((q, x, j) => q + x * b[j], 0) < 0 ? -1 : 1;
      let v = a.map((x, j) => x * (1 - k) + s * b[j] * k); if (path === 'rotation') { const l = Math.hypot(...v); v = v.map(x => x / l); } (now.get(node) || now.set(node, {}).get(node))[path] = v;
    }
    const seen = new Map(), world = n => { if (!seen.has(n)) { const p = n.getParentNode?.(), q = now.get(n) || {}, m = from(q.translation || n.getTranslation(), q.rotation || n.getRotation()); seen.set(n, p ? mul(world(p), m) : m); } return seen.get(n); };
    return Object.fromEntries(joints.map(j => [j.getName(), world(j)]));
  }
  const names = joints.map(j => j.getName());
  /** One part's points and normals, carried by bones. */
  function carry(p, bones, step = 1) {
    const M = names.map((n, i) => mul(bones[n], bind[i])), P = [], N = [];
    for (let i = 0; i < p.n; i += step) { const a = [0, 0, 0], b = [0, 0, 0]; for (let k = 0; k < 4; k++) { const w = p.wgt[i * 4 + k]; if (!w) continue; const m = M[p.jnt[i * 4 + k]], u = at(m, p.pos[i * 3], p.pos[i * 3 + 1], p.pos[i * 3 + 2]), v = turn(m, p.nor[i * 3], p.nor[i * 3 + 1], p.nor[i * 3 + 2]); for (let q = 0; q < 3; q++) { a[q] += w * u[q]; b[q] += w * v[q]; } } const l = Math.hypot(...b) || 1; P.push(a); N.push(b.map(x => x / l)); }
    return { P, N };
  }
  return { parts, clips, length, pose, carry, names };
}
