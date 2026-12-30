// Where you get dressed (2.17, D-163): the cottage that's already in the garden, seen from inside with its front on, with one window at dusk and
// two stars close together behind it. Everything here is laid over the house and comes away again. The house itself is look/cottageHouse.js, the
// camera is DRESSING in core/stage.js, and what happens when is app/nook.js.
import { BUFFER_STATIC, IndexBuffer, INDEXFORMAT_UINT16, INDEXFORMAT_UINT32 } from 'playcanvas';
import { DRESSING } from '../core/stage.js';
import { INDOORS } from '../look/storybookRig.js';

const RAD = Math.PI / 180, clamp = x => Math.min(1, Math.max(0, x)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const OUT = [Math.sin(DRESSING.toward * RAD), Math.cos(DRESSING.toward * RAD)], along = (x, z) => x * OUT[0] + z * OUT[1];

/** The triangles of a shape that stay, without whatever stands between the camera and you. A thing goes or stays whole: things are told apart by
 *  which of their points touch, and each goes by where its middle is. end: only the first so many points are looked at */
export function clearOfYou({ positions: P, indices: I }, end = I.length, near = DRESSING.near) {
  const n = P.length / 3, up = new Int32Array(n), root = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }, at = new Map();
  for (let i = 0; i < n; i++) up[i] = i;
  for (let i = 0; i < n; i++) { const key = `${Math.round(P[i * 3] * 300)},${Math.round(P[i * 3 + 1] * 300)},${Math.round(P[i * 3 + 2] * 300)}`, was = at.get(key); if (was === undefined) at.set(key, i); else up[root(i)] = root(was); }
  for (let i = 0; i < end; i += 3) { up[root(I[i])] = root(I[i + 1]); up[root(I[i + 1])] = root(I[i + 2]); }
  const lo = new Float32Array(n).fill(Infinity), hi = new Float32Array(n).fill(-Infinity);
  for (let i = 0; i < end; i++) { const v = I[i], r = root(v), w = along(P[v * 3], P[v * 3 + 2]); if (w < lo[r]) lo[r] = w; if (w > hi[r]) hi[r] = w; }
  const keep = []; for (let i = 0; i < end; i += 3) { const r = root(I[i]); if ((lo[r] + hi[r]) / 2 >= near) keep.push(I[i], I[i + 1], I[i + 2]); }
  return keep;
}

// the round window in its own measure: across (your left positive, looking out), up from the floor, and how far out from the middle of the house
const WINDOW = { at: 31 * RAD, high: 1.46, wide: 0.74 }, X = [Math.cos(WINDOW.at), -Math.sin(WINDOW.at)], Z = [Math.sin(WINDOW.at), Math.cos(WINDOW.at)];
const inWindow = (x, z) => [x * X[0] + z * X[1], x * Z[0] + z * Z[1]];
const LOFT = /^(deck|loft)$/, BAR = [176, 104, 50];
const HEARTH = [-0.6 * Math.sin(DRESSING.toward * Math.PI / 180), 2.2, -0.6 * Math.cos(DRESSING.toward * Math.PI / 180)];
export const PAIR = [[-0.205, 1.90, 0.058], [-0.325, 1.82, 0.050]];      // both in the one pane, up and to your right as you look out, as on FUR-018: across, up, how big

/** The window's own glass, cut out of the glass all the windows share. Null if it can't be found */
export function roundPane({ positions: P, indices: I }) {
  const idx = [], pos = [], seen = new Map();
  for (let i = 0; i < I.length; i += 3) {
    const tri = [I[i], I[i + 1], I[i + 2]]; if (!tri.every(v => { const [u, w] = inWindow(P[v * 3], P[v * 3 + 2]), y = P[v * 3 + 1]; return w > 3.4 && Math.hypot(u, y - WINDOW.high) < WINDOW.wide + 0.06; })) continue;
    for (const v of tri) { if (!seen.has(v)) { seen.set(v, pos.length / 3); pos.push(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]); } idx.push(seen.get(v)); }
  }
  return idx.length ? { pos, idx } : null;
}

// dusk through the glass: indigo, with the last of the light and a soft line of bushes low down
function duskPicture(g, n) {
  const sky = g.createLinearGradient(0, 0, 0, n); for (const [k, c] of [[0, '#1d2152'], [0.45, '#33366f'], [0.72, '#66578f'], [0.88, '#a9778f'], [1, '#c98f86']]) sky.addColorStop(k, c); g.fillStyle = sky; g.fillRect(0, 0, n, n);
  let s = 11; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 34; i++) { const x = r() * n, y = n * (0.90 + 0.12 * r()), w = n * (0.05 + 0.07 * r()), q = g.createRadialGradient(x, y, 0, x, y, w); q.addColorStop(0, 'rgba(52,44,84,.55)'); q.addColorStop(1, 'rgba(52,44,84,0)'); g.fillStyle = q; g.fillRect(x - w, y - w, 2 * w, 2 * w); }
}
// a stitched star with rounded points, pale in the middle, and a little of its own light round it
function starPicture(g, n, colour) {
  const m = n / 2, halo = g.createRadialGradient(m, m, 0, m, m, m); halo.addColorStop(0, colour + 'b0'); halo.addColorStop(0.45, colour + '38'); halo.addColorStop(1, colour + '00'); g.fillStyle = halo; g.fillRect(0, 0, n, n);
  g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, d = n * (i % 2 ? 0.115 : 0.235); g.lineTo(m + Math.cos(a) * d, m + Math.sin(a) * d); } g.closePath();
  g.lineJoin = 'round'; g.lineWidth = n * 0.055; g.strokeStyle = colour; g.stroke(); const heart = g.createRadialGradient(m, m, 0, m, m, n * 0.24); heart.addColorStop(0, '#fff8e6'); heart.addColorStop(0.5, '#fff0cf'); heart.addColorStop(1, colour); g.fillStyle = heart; g.fill();
}

/** house: look/cottageHouse.js's, with its rooms in. layer: the rooms'. key: the light that comes in from the front. stars: the pair's two colours. felt: what lights the wool.
 *  Nothing shows until open(true). open(false) puts back everything it moved, and dispose() lets go of it */
export function nookScene(app, pc, { house, layer, key, stars: colours, felt }) {
  const device = app.graphicsDevice, root = new pc.Entity('getting dressed'), pictures = [], materials = [], clear = [], pair = new pc.Entity('the pair'); house.parts.indoors.addChild(root); root.enabled = false; root.addChild(pair);
  const canvas = (n, paint, ...more) => { const c = document.createElement('canvas'); c.width = c.height = n; paint(c.getContext('2d'), n, ...more); const t = new pc.Texture(device, { width: n, height: n, format: pc.PIXELFORMAT_SRGBA8, mipmaps: true, addressU: pc.ADDRESS_CLAMP_TO_EDGE, addressV: pc.ADDRESS_CLAMP_TO_EDGE }); t.setSource(c); pictures.push(t); return t; };
  const lit = (map, blend) => { const m = new pc.StandardMaterial(); Object.assign(m, { useLighting: false, useFog: false, useTonemap: false, diffuse: pc.Color.BLACK, emissive: pc.Color.WHITE, emissiveMap: map, cull: pc.CULLFACE_NONE }); if (blend) Object.assign(m, { opacityMap: map, opacityMapChannel: 'a', blendType: pc.BLEND_NORMAL, depthWrite: false }); m.update(); materials.push(m); return m; };
  const add = (name, parent, pos, uv, idx, m) => { const mesh = new pc.Mesh(device); mesh.setPositions(pos); mesh.setNormals(pos.map((_, i) => i % 3 === 2 ? 1 : 0)); mesh.setUvs(0, uv); mesh.setIndices(idx); mesh.update(); const e = new pc.Entity(name), mi = new pc.MeshInstance(mesh, m); e.addComponent('render', { meshInstances: [mi], castShadows: false, receiveShadows: false, layers: [layer.id] }); parent.addChild(e); return mi; };

  const bars = house.cloths.wood.clone(); bars.cull = pc.CULLFACE_NONE; bars.twoSidedLighting = true; bars.update(); materials.push(bars);
  // the glass, a hair nearer than the one that's there, so its own bars and frame still lie over it
  const shapes = house.shapes, all = shapes.part('glass', 0), pane = all && roundPane({ positions: all.positions || all.pos, indices: all.indices || all.idx }); if (!pane) throw new Error('The round window has no glass.');
  const nearer = (x, y, z, d) => [x - Z[0] * d, y, z - Z[1] * d], pos = [], uv = [];
  for (let i = 0; i < pane.pos.length; i += 3) { const [x, y, z] = pane.pos.slice(i, i + 3); pos.push(...nearer(x, y, z, 0.004)); uv.push(0.5 - inWindow(x, z)[0] / 1.5, 0.5 - (y - WINDOW.high) / 1.5); }
  add('dusk', root, pos, uv, pane.idx, lit(canvas(256, duskPicture)));
  // how far out the glass is at a spot: the nearest of it to you, or the nearest corner where the frame has hidden its edge
  const flat = []; for (let i = 0; i < pane.pos.length; i += 3) { const [u, w] = inWindow(pane.pos[i], pane.pos[i + 2]); flat.push([u, pane.pos[i + 1], w]); }
  const depth = (u, y) => {
    let best = Infinity; for (let i = 0; i < pane.idx.length; i += 3) { const [a, b, c] = [0, 1, 2].map(k => flat[pane.idx[i + k]]), d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]); if (Math.abs(d) < 1e-9) continue; const s = ((u - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (y - a[1])) / d, t = ((b[0] - a[0]) * (y - a[1]) - (u - a[0]) * (b[1] - a[1])) / d; if (s >= -1e-3 && t >= -1e-3 && s + t <= 1.002) best = Math.min(best, a[2] + s * (b[2] - a[2]) + t * (c[2] - a[2])); }
    return best < Infinity ? best : flat.reduce((n, p) => { const e = Math.hypot(p[0] - u, p[1] - y); return e < n[0] ? [e, p[2]] : n; }, [Infinity, 0])[1];
  };
  PAIR.forEach(([u, y, size], i) => {
    const w = depth(u, y) - 0.017, s = size * 2.1, corner = (a, b) => [(u + a * s) * X[0] + w * Z[0], y + b * s, (u + a * s) * X[1] + w * Z[1]];
    const mi = add('star ' + (i + 1), pair, [...corner(-1, -1), ...corner(1, -1), ...corner(1, 1), ...corner(-1, 1)], [1, 1, 0, 1, 0, 0, 1, 0], [0, 1, 2, 0, 2, 3], lit(canvas(128, starPicture, colours[i]), true)); mi.drawOrder = 10 + i;
  });

  // its bars, four panes to the window as on FUR-018, in the cottage's own painted wood. The stars are behind them
  for (const upright of [true, false]) {
    const P = [], N = [], C = [], T = [], I = [], M = 14, half = 0.70, fat = 0.021, mesh = new pc.Mesh(device);
    for (let i = 0; i <= M; i++) { const along = (i / M * 2 - 1) * half; for (let k = 0; k <= 6; k++) { const a = (k / 6 - 0.5) * Math.PI, off = Math.sin(a) * fat, deep = Math.cos(a), u = upright ? off : along, y = WINDOW.high + (upright ? along : off), w = depth(upright ? 0 : along, upright ? y : WINDOW.high) - 0.018 - deep * (upright ? 0.020 : 0.017);
      P.push(u * X[0] + w * Z[0], y, u * X[1] + w * Z[1]); const s = Math.sin(a); N.push((upright ? s * X[0] : 0) - deep * Z[0], upright ? 0 : s, (upright ? s * X[1] : 0) - deep * Z[1]); T.push(along * 0.35, k * 0.012 + (upright ? 0.3 : 0.6)); C.push(...BAR, 255); if (i < M && k < 6) { const q = i * 7 + k; I.push(q, q + 1, q + 7, q + 1, q + 8, q + 7); } } }
    mesh.setPositions(P); mesh.setNormals(N); mesh.setUvs(0, T); mesh.setUvs(1, T); mesh.setColors32(C); mesh.setIndices(I); mesh.update(); const e = new pc.Entity('window bar'), mi = new pc.MeshInstance(mesh, bars); e.addComponent('render', { meshInstances: [mi], castShadows: false, receiveShadows: true, layers: [layer.id] }); mi.setParameter('uSnowTake', 0); root.addChild(e);
  }

  // the furniture without what's in the way: the same points, drawn with a shorter list
  const upstairs = ({ positions: P, indices: I }) => { const keep = []; for (let i = 0; i < I.length; i += 3) if (P[I[i] * 3 + 1] < 1 || along(P[I[i] * 3], P[I[i] * 3 + 2]) >= DRESSING.near) keep.push(I[i], I[i + 1], I[i + 2]); return keep; };      // the loft goes, and the floor and the stairs stay
  for (const t of [...house.parts.things, house.parts.under, ...house.pieces.filter(t => LOFT.test(t.name))]) {
    const src = shapes.part(t.name, 0); if (!src) continue; const P = src.positions || src.pos, I = src.indices || src.idx, keep = (LOFT.test(t.name) ? upstairs : clearOfYou)({ positions: P, indices: I }); if (keep.length === I.length) continue;
    t.build(0); t.each((mi, o) => { if (mi.mesh.primitive[0] && !clear.some(c => c.t === t)) {
      const m = new pc.Mesh(device), wide = P.length / 3 > 65535, List = wide ? Uint32Array : Uint16Array; m.vertexBuffer = mi.mesh.vertexBuffer; if (keep.length) m.indexBuffer[0] = new IndexBuffer(device, wide ? INDEXFORMAT_UINT32 : INDEXFORMAT_UINT16, keep.length, BUFFER_STATIC, new List(keep).buffer);
      m.primitive[0] = { type: pc.PRIMITIVE_TRIANGLES, base: 0, baseVertex: 0, count: keep.length, indexed: true }; m.aabb = mi.mesh.aabb;
      const e = new pc.Entity(t.name + ', clear of you'), copy = new pc.MeshInstance(m, mi.material); copy.setParameter('uSnowTake', 0); if (!keep.length) copy.visible = false; e.addComponent('render', { meshInstances: [copy], castShadows: false, receiveShadows: t !== house.parts.under, layers: [layer.id] }); root.addChild(e); clear.push({ t, mesh: m });
    } });
  }
  const hearth = house.parts.hearth;
  const shades = house.pieces.filter(t => /^shade|^blocks$/.test(t.name)), others = () => [...clear.map(c => c.t), ...shades]; let was = null, turned = null;
  return {
    /** the furniture put away and brought back. Asked again every frame, because the house decides for itself what it draws when its own hour changes */
    open(on) {
      if (on === !!was) return; root.enabled = on;
      if (on) { was = others().map(t => [t, t.enabled]); for (const [t] of was) t.enabled = false; turned = [key.getLocalEulerAngles().clone(), key.light.shadowIntensity, hearth.getLocalPosition().clone(), hearth.light.intensity, hearth.light.castShadows]; key.setLocalEulerAngles(58, 180 + DRESSING.toward + 24, 0); key.light.shadowIntensity = 0.34; }
      else { for (const [t, yes] of was) t.enabled = yes; key.setLocalEulerAngles(turned[0]); key.light.shadowIntensity = turned[1]; hearth.setLocalPosition(turned[2]); hearth.light.intensity = turned[3]; hearth.light.castShadows = turned[4]; was = null; }
      house.parts.glow.enabled = !on;
    },
    /** the two of them, or the same window without */
    pair(on) { pair.enabled = on; }, get lit() { return pair.enabled; },
    /** the light comes from over the camera's shoulder in here, or your face would be in the dark. After R.room.light */
    light(lamps) {
      const d = key.up, L = INDOORS.day; key.light.intensity = 0.8; key.light.color = new pc.Color(1, 0.96, 0.92);      // close to plain, so the colours you pick are the colours you get
      // the hearth's own light hangs a step from the rug, and dyes your clothes orange from there. In here it's behind the camera, and lower
      hearth.setLocalPosition(...HEARTH); hearth.light.intensity = 0.42; hearth.light.castShadows = false;
      felt.light({ dir: [-d.x, -d.y, -d.z], color: L.sun.match(/\w\w/g).map(h => (parseInt(h, 16) / 255) ** 2.2), intensity: 0.72, ambient: [0.92, 0.82, 0.76], ambientIntensity: 0.46, glow: 0.8, lamps });
    },
    dispose() { this.open(false); for (const c of clear) c.mesh.vertexBuffer = null; root.destroy(); for (const m of materials) m.destroy(); for (const t of pictures) t.destroy(); },
  };
}
