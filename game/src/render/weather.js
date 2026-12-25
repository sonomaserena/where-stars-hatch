// The rain and the snow (D-128): threads of rain, or little felt pats of snow, each falling straight down onto its own bit of the planet.
// They're kept to a ring round the player. One that lands, or is left behind as you walk, starts again somewhere else in the ring
import { v, rng, rotate, tangent } from '../core/math.js';
import { RADIUS } from '../core/world.js';

const WIDE = 8.5, KIND = { rain: { many: 1100, high: 5, fast: 5.5, size: [0.8, 1.3] }, snow: { many: 1000, high: 5.5, fast: 0.42, size: [0.009, 0.021] } };
// a thread: two thin strips crossed, so it shows from any side
function thread() { const w = 0.0035, h = 0.17, pos = [], idx = []; for (const [x, z] of [[w, 0], [0, w]]) { const f = pos.length / 3; pos.push(-x, 0, -z, x, 0, z, x, h, z, -x, h, -z); idx.push(f, f + 1, f + 2, f, f + 2, f + 3); } return [pos, idx]; }
function pat() {
  const pos = [], idx = []; for (let j = 0; j < 12; j++) { const y = j ? j === 11 ? -1 : j < 6 ? 0.447 : -0.447 : 1, a = (j - 1) % 5 * 1.2566 + (j > 5 ? 0.628 : 0), w = Math.sqrt(1 - y * y); pos.push(Math.cos(a) * w, y, Math.sin(a) * w); }
  for (let k = 0; k < 5; k++) { const a = 1 + k, b = 1 + (k + 1) % 5, c = 6 + k, e = 6 + (k + 1) % 5; idx.push(0, b, a, a, b, c, b, e, c, 11, c, e); } return [pos, idx];
}
export function weatherStudio(app, pc, layer) {
  const device = app.graphicsDevice; let made = null;
  function make(cold) {
    const K = cold ? KIND.snow : KIND.rain, [pos, idx] = cold ? pat() : thread(), mesh = new pc.Mesh(device); mesh.setPositions(pos); mesh.setIndices(idx); mesh.update();
    const mat = new pc.StandardMaterial(); Object.assign(mat, { useLighting: false, useSkybox: false, useFog: false, diffuse: new pc.Color(0, 0, 0), emissive: cold ? new pc.Color(0.97, 0.97, 1) : new pc.Color(0.85, 0.88, 1), opacity: cold ? 0.95 : 0.34, depthWrite: false, cull: pc.CULLFACE_NONE, blendType: pc.BLEND_NORMAL }); mat.update();
    const mi = new pc.MeshInstance(mesh, mat), room = new Float32Array(K.many * 16), buffer = new pc.VertexBuffer(device, pc.VertexFormat.getDefaultInstancingFormat(device), K.many, { usage: pc.BUFFER_DYNAMIC });
    mi.setInstancing(buffer); mi.instancingCount = 0; mi.cull = false; const e = new pc.Entity('weather'); e.addComponent('render', { meshInstances: [mi], castShadows: false, receiveShadows: false, layers: [layer.id] }); app.root.addChild(e);
    return { K, cold, e, mi, room, buffer, mat, r: rng(cold ? 11 : 9), drops: [] };
  }
  // somewhere in the ring round `n`
  function drop(M, d, n, h) {
    const { r, K } = M, f = rotate(tangent(Math.abs(n[1]) > 0.95 ? [0, 0, 1] : [0, 1, 0], n), n, r() * 6.283), a = Math.sqrt(r()) * WIDE / RADIUS;
    d.n = v.norm(v.add(v.mul(n, Math.cos(a)), v.mul(f, Math.sin(a)))); d.h = h; d.t = r() * 6.283; d.x = tangent(rotate(f, n, 1.57), d.n); d.k = K.size[0] + (K.size[1] - K.size[0]) * r(); d.fast = K.fast * (0.85 + 0.3 * r()); return d;
  }
  return {
    /** how much is falling, 0 to 1. n: where the player is. eye: where the camera is, and nothing falls right in front of it. still: motion turned down, so it hangs in the air */
    step(dt, { fall = 0, cold = false, n, eye, still = false, show = true }) {
      const on = fall > 0.01 && show; if (made) made.e.enabled = on; if (!on) return; if (!made || made.cold !== cold) { made?.e.destroy(); made = make(cold); }
      const M = made, { K, drops, room } = M, many = Math.round(K.many * fall), edge = Math.cos(WIDE * 1.04 / RADIUS); while (drops.length < K.many) drops.push(drop(M, {}, n, M.r() * K.high));
      for (let i = 0; i < many; i++) {
        const d = drops[i]; if (!still) d.h -= d.fast * dt; if (v.dot(d.n, n) < edge) drop(M, d, n, M.r() * K.high); else if (d.h < 0) drop(M, d, n, K.high + d.h % K.high);
        const [a, b, c] = d.n, [x, y, z] = d.x, o = i * 16, up = RADIUS + d.h, close = eye && (a * up - eye[0]) ** 2 + (b * up - eye[1]) ** 2 + (c * up - eye[2]) ** 2 < 2.2, k = close ? 0 : cold ? d.k : 1, tall = close ? 0 : d.k, away = cold ? 0.10 * Math.sin(d.h * 1.7 + d.t) : 0;      // snow wanders a little as it comes down
        room[o] = x * k; room[o + 1] = y * k; room[o + 2] = z * k; room[o + 4] = a * tall; room[o + 5] = b * tall; room[o + 6] = c * tall;
        room[o + 8] = (y * c - z * b) * k; room[o + 9] = (z * a - x * c) * k; room[o + 10] = (x * b - y * a) * k; room[o + 12] = a * up + x * away; room[o + 13] = b * up + y * away; room[o + 14] = c * up + z * away; room[o + 15] = 1;
      }
      M.buffer.setData(room.buffer); M.mi.instancingCount = many;
    },
  };
}
