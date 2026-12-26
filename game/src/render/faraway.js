// Shows the view from far away (D-122) as moving pictures (D-139). Everybody in it was photographed from the scene Serena approved, one
// piece at a time (tools/photograph-faraway.cjs), and they hang here the way a paper theatre does: the combed wool at the back, and each piece
// on a thread of its own in front. A picture lies over a shallow relief of whoever's in it, so when a planet turns a little it really turns.
// The garden isn't drawn while it's up, and its light, its cloths and its season are never touched.
import { VIEW, WONDERS, wonderAt, lateOf } from '../core/faraway.js';

const RAD = Math.PI / 180, K = 3.7 / VIEW.tall, AWAY = -80, BACK = 5.5, SKY = [-2.863, -4.294, 2.863, 4.294], s0 = 1 + BACK / (VIEW.tall / 2 / Math.tan(VIEW.fov * RAD / 2));
// where everybody hangs, in the painting's pixels: across, down, how big, how near
const at = (x, y, z = 0) => [(x - 384) / 262, (768 - y) / 262, z];
const BIG = { saturn: [232, 264, 118], jupiter: [214, 250, 124], uranus: [222, 256, 116], venus: [220, 256, 118], neptune: [220, 256, 116], mars: [222, 262, 112], pluto: [214, 254, 100], mercury: [214, 254, 104] }, SMALL = [[106, 545, 34], [677, 597, 39]], TURN = { saturn: [19, 0, -15] };
// the pair, by mood: the middle of the two in their own painting, that painting's pixels to a unit, how much smaller here, and where
const PAIR = { leaning: [[291, 826], 171, 0.345, [122, 728]], back: [[288, 772], 191, 0.315, [136, 742]], easy: [[285, 1281], 120, 0.385, [134, 726]], turns: [[280, 757], 160, 0.345, [128, 716]], asleep: [[277, 1197], 100, 0.93, [132, 742]] };
// back to front. Whoever's passing goes behind everybody, the chimney hides the foot of its own smoke, and an astronaut who's asleep
// has their rope round the back of the Moon
const ORDER = ['sky', 'galaxy', 'puff', 'bead', 'sewn', 'small', 'event', 'ribbon', 'tail', 'pass', 'drop', 'smoke', 'home', 'near', 'rope', 'asleep', 'moon', 'washing', 'tether', 'astronaut', 'stars', 'front'];
const D = VIEW.tall / 2 / Math.tan(VIEW.fov * RAD / 2), OPEN = 7.5, TAU = Math.PI * 2;      // D: how far off the eye stands, so anything can hang nearer or further and still look the size and place it was given
const hung = (x, y, z) => [x * (D - z) / D, y * (D - z) / D, z], size = (r, z) => r * (D - z) / D, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = x => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); }, rnd = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
// where the astronaut goes in one round: seconds, across (of half the screen), up, and how far head over heels. The sock's away from 7 to 40
const ROUND = 48, WAY = [[0, 0.44, 0.98, 0], [9, 0.52, 0.80, 0], [21, 0.06, 1.12, 330], [25, 0.02, 1.16, 360], [38, 0.42, 1.30, 360], [48, 0.44, 0.98, 360]];
const along = t => { const u = t % ROUND; let i = 0; while (i < WAY.length - 2 && u > WAY[i + 1][0]) i++; const a = WAY[i], b = WAY[i + 1], k = ease((u - a[0]) / (b[0] - a[0])); return [1, 2, 3].map(j => a[j] + (b[j] - a[j]) * k); };
const HOME = { x: 0, y: -1.36, k: 0.80 };

const VERTEX = `attribute vec3 aPosition;
attribute vec2 aUv0;
uniform mat4 matrix_model;
uniform mat4 matrix_viewProjection;
varying vec2 vUv; varying vec3 vAt; void main(void) { vUv = aUv0; vAt = aPosition; gl_Position = matrix_viewProjection * matrix_model * vec4(aPosition, 1.0); }`;
// uDim: how far the wool is turned down on a sleepy night. uSun: where the light on the Moon comes from. Her dark side is a picture of its own,
// and the soft line between the two is farPack.js's moonlight(). Whatever stands on her is the same in both
const fragment = moon => `varying vec2 vUv; varying vec3 vAt;
uniform sampler2D uPic;
uniform vec3 uDim;
${moon ? `uniform sampler2D uDark;
uniform vec3 uSun;
` : ''}void main(void) { vec4 c = texture2D(uPic, vUv, -0.7);
${moon ? `vec4 d = texture2D(uDark, vUv, -0.7); vec3 p = vec3(vAt.xy, sqrt(max(0.0, 1.0 - dot(vAt.xy, vAt.xy)))); float k = smoothstep(-0.17, 0.21, dot(normalize(p), uSun)); c.rgb = pow(mix(pow(d.rgb, vec3(2.2)), pow(c.rgb, vec3(2.2)), k), vec3(1.0 / 2.2));
` : ''}gl_FragColor = vec4(c.rgb * uDim, c.a); }`;

const WOOL = `varying vec2 vUv; varying vec3 vAt; uniform sampler2D uPic; uniform vec3 uDim; uniform float uTime;
void main(void) { vec2 d = vec2(0.075, -0.022); float p = fract(uTime / 30.0), q = fract(p + 0.5); vec4 a = texture2D(uPic, vUv - d * (p - 0.5), -0.7), b = texture2D(uPic, vUv - d * (q - 0.5), -0.7); gl_FragColor = vec4(mix(a, b, abs(p * 2.0 - 1.0)).rgb * uDim, 1.0); }`;
const LOOSE_V = `attribute vec3 aPosition; attribute vec2 aUv0; attribute vec2 aUv1; uniform mat4 matrix_model; uniform mat4 matrix_viewProjection; varying vec2 vUv; varying vec2 vB; void main(void) { vUv = aUv0; vB = aUv1; gl_Position = matrix_viewProjection * matrix_model * vec4(aPosition, 1.0); }`;
const LOOSE_F = `varying vec2 vUv; varying vec2 vB; uniform sampler2D uPic; uniform float uTime; uniform float uLate; void main(void) { float s = 0.5 + 0.5 * sin(uTime * vB.y + vB.x * 40.0); float a = vB.y > 0.0 ? 0.30 + 0.70 * s * s : vB.x; gl_FragColor = texture2D(uPic, vUv, -0.6) * a * vec4(vec3(uLate), 1.0); }`;
export function farawayStudio(app, camera, pc) {
  const device = app.graphicsDevice, layer = new pc.Layer({ name: 'far away', transparentSortMode: pc.SORTMODE_MANUAL }), root = new pc.Entity('far away'), eye = new pc.Entity('far camera');
  app.scene.layers.push(layer); app.root.addChild(root); root.setLocalPosition(0, 0, AWAY); root.setLocalScale(K, K, K); root.enabled = false;
  eye.addComponent('camera', { fov: VIEW.fov, nearClip: 0.2, farClip: 60, clearColor: new pc.Color(0.09, 0.07, 0.19, 1), layers: [layer.id] }); eye.enabled = false; app.root.addChild(eye);
  let scene = null, up = false, s_far = D;
  const E = (parent, p = [0, 0, 0], s = 1, r = [0, 0, 0]) => { const e = new pc.Entity(); e.setLocalPosition(...p); e.setLocalEulerAngles(...r); e.setLocalScale(s, s, s); parent.addChild(e); return e; }, breath = () => new Promise(r => setTimeout(r, 0));
  // a picture on the graphics chip, its colour already multiplied by how solid it is, so its soft edges stay clean at any size
  // The switch that does the multiplying is put straight back, or the garden's next upload trips over it when somebody looks up while it's still loading
  const picture = (s, bytes, mirrored = false, whole = false) => s.pics.get(bytes) || (s.pics.set(bytes, (async () => {
    const pic = await createImageBitmap(new Blob([bytes], { type: 'image/webp' })), c = document.createElement('canvas'), small = !whole && device.height < 2000 ? 0.5 : 1, g = c.getContext('2d');      // twice the painting's size is for a tall, fine screen. A smaller one can't show it
    c.width = Math.round(pic.width * small); c.height = Math.round(pic.height * small); g.imageSmoothingQuality = 'high'; g.drawImage(pic, 0, 0, c.width, c.height); pic.close?.(); if (s.dropped) throw new Error('dropped');
    const wrap = mirrored ? pc.ADDRESS_MIRRORED_REPEAT : pc.ADDRESS_CLAMP_TO_EDGE, t = new pc.Texture(device, { width: c.width, height: c.height, format: pc.PIXELFORMAT_RGBA8, mipmaps: true, addressU: wrap, addressV: wrap, premultiplyAlpha: true }); t.setSource(c); device.setUnpackPremultiplyAlpha(false); s.textures.push(t); c.width = c.height = 0; return t;
  })()), s.pics.get(bytes));
  function paint(s, pic, dim = [1, 1, 1], dark = null, sun = null) {
    const m = new pc.ShaderMaterial({ uniqueName: 'far-' + (dark ? 'moon' : 'piece'), vertexGLSL: VERTEX, fragmentGLSL: fragment(!!dark), attributes: { aPosition: pc.SEMANTIC_POSITION, aUv0: pc.SEMANTIC_TEXCOORD0 } });
    m.blendType = pc.BLEND_PREMULTIPLIED; m.depthTest = m.depthWrite = false; m.cull = pc.CULLFACE_NONE; m.setParameter('uPic', pic); m.setParameter('uDim', dim); if (dark) { m.setParameter('uDark', dark); m.setParameter('uSun', sun); } m.update(); s.paints.push(m); return m;
  }
  function lay(s, parent, P, U, I, m, place, B = null) { const q = new pc.Mesh(device); q.setPositions(P); q.setUvs(0, U); if (B) q.setUvs(1, B); q.setIndices(I); q.update(); const mi = new pc.MeshInstance(q, m), e = new pc.Entity(); mi.cull = false; mi.drawOrder = ORDER.indexOf(place); e.addComponent('render', { meshInstances: [mi], castShadows: false, receiveShadows: false, layers: [layer.id] }); parent.addChild(e); s.triangles += I.length / 3; return { e, q, P }; }
  // a handful of loose pictures cut from one sheet, set down afresh every frame. twinkle: they stay put and glitter by themselves
  function loose(s, parent, n, tex, place, spots, sheet, twinkle = false) {
    const m = new pc.ShaderMaterial({ uniqueName: 'far-loose', vertexGLSL: LOOSE_V, fragmentGLSL: LOOSE_F, attributes: { aPosition: pc.SEMANTIC_POSITION, aUv0: pc.SEMANTIC_TEXCOORD0, aUv1: pc.SEMANTIC_TEXCOORD1 } });
    m.blendType = pc.BLEND_PREMULTIPLIED; m.depthTest = m.depthWrite = false; m.cull = pc.CULLFACE_NONE; m.setParameter('uPic', tex); m.setParameter('uTime', 0); m.setParameter('uLate', s.plan.asleep ? 0.62 : 1); m.update(); s.paints.push(m); if (twinkle) s.timed.push(m);
    const P = new Float32Array(n * 12), U = new Float32Array(n * 8), B = new Float32Array(n * 8), I = []; for (let i = 0; i < n; i++) { const o = i * 4; I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); }
    const l = lay(s, parent, P, U, I, m, place, B); let at = 0;
    return { m, clear() { at = 0; }, put(name, x, y, z, w, turn = 0, a = 1, b = 0) { if (at >= n) return; const [u, v, pw, ph] = spots[name], W = size(w, z) / 2, H = W * ph / pw, c = Math.cos(turn), q = Math.sin(turn), [X, Y, Z] = hung(x, y, z); for (let k = 0; k < 4; k++) { const sx = k & 1 ? W : -W, sy = k & 2 ? -H : H, o = at * 4 + k; P[o * 3] = X + sx * c - sy * q; P[o * 3 + 1] = Y + sx * q + sy * c; P[o * 3 + 2] = Z; U[o * 2] = (u + (k & 1 ? pw : 0)) / sheet[0]; U[o * 2 + 1] = (v + (k & 2 ? ph : 0)) / sheet[1]; B[o * 2] = a; B[o * 2 + 1] = b; } at++; },
      set() { for (let i = at * 12; i < P.length; i++) P[i] = 0; l.q.setPositions(P); l.q.setUvs(0, U); l.q.setUvs(1, B); l.q.update(pc.PRIMITIVE_TRIANGLES, false); } };
  }
  // the astronaut's yarn: a ribbon as wide as the yarn, along whatever curve it's lying in
  function yarn(s, parent, tex) { const N = 56, P = new Float32Array(N * 6), U = [], B = [], I = []; for (let i = 0; i < N; i++) { U.push(i / (N - 1) * 5, 0, i / (N - 1) * 5, 1); B.push(1, 0, 1, 0); if (i) { const o = i * 2; I.push(o - 2, o - 1, o, o - 1, o + 1, o); } }
    const m = new pc.ShaderMaterial({ uniqueName: 'far-loose', vertexGLSL: LOOSE_V, fragmentGLSL: LOOSE_F, attributes: { aPosition: pc.SEMANTIC_POSITION, aUv0: pc.SEMANTIC_TEXCOORD0, aUv1: pc.SEMANTIC_TEXCOORD1 } }); m.blendType = pc.BLEND_PREMULTIPLIED; m.depthTest = m.depthWrite = false; m.cull = pc.CULLFACE_NONE; m.setParameter('uPic', tex); m.setParameter('uTime', 0); m.setParameter('uLate', s.plan.asleep ? 0.62 : 1); m.update(); s.paints.push(m); const l = lay(s, parent, P, U, I, m, 'tether', B);
    return curve => { const W = 0.021; for (let i = 0; i < N; i++) { const u = i / (N - 1), a = curve(Math.max(0, u - 0.01)), b = curve(Math.min(1, u + 0.01)), p = curve(u), dx = b[0] - a[0], dy = b[1] - a[1], q = Math.hypot(dx, dy) || 1; P.set([p[0] - dy / q * W, p[1] + dx / q * W, p[2], p[0] + dy / q * W, p[1] - dx / q * W, p[2]], i * 6); } l.q.setPositions(P); l.q.update(pc.PRIMITIVE_TRIANGLES, false); }; }
  /** One picture over its relief. */
  function piece(s, parent, name, m, place) {
    const d = s.list.pics[name], P = Float32Array.from(d.at, v => v / 1000), U = [], I = [];
    if (d.many) { for (let i = 0; i < d.uv.length; i += 2) U.push(d.uv[i], d.uv[i + 1]); for (let i = 0; i < d.many; i++) { const o = i * 4; I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); } }
    else { const [w, h] = d.grid; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { U.push(i / (w - 1), j / (h - 1)); if (i && j) { const o = j * w + i; I.push(o, o - 1, o - w, o - 1, o - w - 1, o - w); } } }
    return { ...lay(s, parent, P, U, I, m, place), grid: d.grid, m };
  }
  // one file, hung: its groups, each on whatever carries it
  async function hang(s, name, holder, place, how = {}) {
    const made = []; for (const g of s.list.files[name + s.late]) {
      const h = E(g.on >= 0 ? made[g.on].h : holder, how.loose ? [0, 0, 0] : g.at, g.size || 1, g.turn || [0, 0, 0]), q = { h, ...g, beat: how.beat || 0 }; made.push(q); s.groups.push(q); if (!g.pic) continue;
      const spot = Array.isArray(place) ? place[made.length - 1] : g.puffing ? 'smoke' : place, dark = how.sun && made.length === 1; q.shown = piece(s, h, g.pic, paint(s, await picture(s, s.files['pic-' + g.pic], false, name.startsWith('home')), undefined, dark ? await picture(s, s.files['pic-' + g.pic + '-dark']) : null, how.sun), spot);
      if (g.pic === 'rope-late') { const { lo, hi, span } = ends(q); piece(s, E(h, [-0.09 * (hi[0] - lo[0]), span[1] * 0.88, 0]), g.pic, q.shown.m, spot); }      // another length on top, or on a tall phone the Moon's hung from nothing
      if (how.opens) { q.eye = piece(s, h, g.pic + '-open', paint(s, await picture(s, s.files['pic-' + g.pic + '-open'])), spot); q.eye.e.enabled = false; } await breath(); if (s.dropped) throw new Error('dropped'); }
    return made;
  }
  /** Where everybody is just now, for a screen this wide, and what the loose things are up to. */
  function stage(s, t, ev, still) {
    const hw = s.hw, L = s.L, put = (e, x, y, z, k) => { e.setLocalPosition(...hung(x, y, z)); const q = size(k, z); e.setLocalScale(q, q, q); }; for (const m of s.timed) m.setParameter('uTime', still ? 3 : t); for (const l of Object.values(L)) l.clear(); s.tum?.clear();
    const awake = ev?.kind === 'wake' ? ease(ev.s / 1.5) * ease((8 - ev.s) / 1.5) : 0; s.woke = awake;
    s.home.setLocalPosition(HOME.x + 0.034 * HOME.k, HOME.y + 1.0382 * HOME.k + 0.035 * Math.sin(t * 0.42), 0);
    const R = Math.min(0.64, hw * 0.38) * (s.plan.big === 'saturn' ? 0.86 : 1), nx = -hw + R * (s.plan.big === 'saturn' ? 1.25 : 0.94); put(s.nearH, nx + 0.03 * Math.sin(t * 0.2), 1.66 + 0.05 * Math.sin(t * 0.36), 1.2, R); { const w = t * TAU / 24, k = 1 + 0.016 * Math.sin(t * 1.0), h = s.near.h; h.setLocalScale(k, k, k); const T = TURN[s.plan.big] || [0, 0, 0]; h.setLocalEulerAngles(T[0] + 3 * Math.sin(w * 0.7), T[1] + 9 * Math.sin(w) * (1 - awake) + 10 * awake, T[2] + 8 * Math.sin(w + 0.9) * (1 - awake) - 7 * awake); }
    s.small.forEach(({ h, id, g }, i) => { const a = t * TAU / (i ? 84 : 104), k = (i ? 0.125 : 0.115) * (id === 'saturn' ? 0.86 : 1), [x, y] = i ? [hw * (0.82 + 0.07 * Math.sin(a)), -0.55 + 0.40 * Math.cos(a)] : [hw * (0.02 + 0.34 * Math.sin(a + 0.4)), 2.42 + 0.14 * Math.cos(a + 0.4)]; put(h, x, y, -4, k); const T = TURN[id] || [0, 0, 0]; g.h.setLocalEulerAngles(T[0], T[1] + 9 * Math.sin(t * 0.3 + i), T[2] + 10 * Math.sin(t * 0.24 + i * 2)); });
    // the Moon, and whoever's on the end of the yarn
    if (s.plan.asleep) { const k = 0.62 * 100 / 262, m = [hw * 0.66, 1.80 + 0.03 * Math.sin(t * 0.4)]; s.moonH.setLocalScale(k, k, k); s.moonH.setLocalPosition(m[0] - 1.24 * k, m[1] - 1.74 * k, 0); }
    else { const mk = 0.86, mz = -0.6, mc = [hw * 0.68, 1.98 + 0.045 * Math.sin(t * 0.31)], q = size(mk, mz), M = hung(mc[0], mc[1], mz); s.moonH.setLocalScale(q, q, q); s.moonH.setLocalPosition(M[0] - 1.0038 * q, M[1] - 1.9389 * q, mz);
    const [ax, ay, roll] = along(t), w = t * 0.55, X = hw * ax + 0.05 * Math.sin(w), Y = ay + 0.06 * Math.sin(w * 1.3 + 1), turn = ((roll + 9 * Math.sin(t * 0.5)) % 360 + 360) % 360, fr = turn / 15, i0 = Math.floor(fr) % 24, i1 = (i0 + 1) % 24, k = fr - Math.floor(fr), az = 0.5, big = 1.02, a0 = 11.7 * RAD; s.tum.put(i0, X, Y, az, big, a0 * k, Math.min(1, 2 * (1 - k))); s.tum.put(i1, X, Y, az, big, -a0 * (1 - k), Math.min(1, 2 * k)); s.tum.set();
    const rr = turn * RAD, A = hung(mc[0] - 0.15, mc[1] + 0.34, mz), Bx = 0.10, By = -0.01, B = hung(X + Bx * Math.cos(rr) - By * Math.sin(rr), Y + Bx * Math.sin(rr) + By * Math.cos(rr), az), gap = Math.hypot(A[0] - B[0], A[1] - B[1]), slack = Math.sqrt(Math.max(0.05, 2.5 ** 2 - gap ** 2)) * 0.62;
    s.rope(u => { const v = 1 - u, b = [A[0] - 0.55 - slack * 0.55, A[1] + 0.10 + slack * 0.28], c = [B[0] + 0.10 + slack * 0.30, B[1] - 0.05 - slack * 0.30], f = Math.sin(Math.PI * u) * 0.045; return [v ** 3 * A[0] + 3 * v * v * u * b[0] + 3 * v * u * u * c[0] + u ** 3 * B[0] + f * Math.sin(t * 0.9 + u * 9), v ** 3 * A[1] + 3 * v * v * u * b[1] + 3 * v * u * u * c[1] + u ** 3 * B[1] + f * Math.cos(t * 0.75 + u * 8), A[2] + (B[2] - A[2]) * u]; });
    { const r = t % ROUND, go = ease((r - 7) / 14), from = [mc[0] + 0.12, mc[1] + 0.28], to = [hw * 0.02 - 0.42, 1.30], held = ease((r - 23) / 2), back = ease((r - 37) / 5); if (r > 7 && r < 42) { let x = from[0] + (to[0] - from[0]) * go, y = from[1] + (to[1] - from[1]) * go + 0.22 * Math.sin(go * Math.PI); x += (X - 0.36 - x) * held; y += (Y + 0.10 - y) * held; x += (from[0] - x) * back; y += (from[1] - y) * back; L.sock.put('sock', x, y, az, 0.155, 0.4 * Math.sin(t * 0.9) + (1 - held) * go * 5, ease((r - 7) / 1) * ease((42 - r) / 1.2)); } L.sock.set(); } }
    // the pair
    if (s.pair) { const [mx, my, u, f] = s.pair, k = f * u / 262 * 1.30, x = -hw * 0.66, y = 0.30; s.pairH.setLocalScale(k, k, k); s.pairH.setLocalPosition(x - (mx - 288) / u * k, y - (864 - my) / u * k, 0.7); }
    if (s.across) s.across.at = [hw * 0.74, -1.78, 0.1];      // gazing across the whole sky, and clear of the buttons
    // galaxy, wool puffs, the pom-poms going by, and wisps in front of it all
    { const z = -5, [x, y] = [-hw * 0.70, -1.72], k = size(1.05, z); s.gal.setLocalPosition(...hung(x, y, z)); s.gal.setLocalScale(k, k * 0.80, k); s.gal.setLocalEulerAngles(0, 0, -t * 1.5); }
    for (let i = 0; i < 6; i++) { const d = rnd(i + 40), x = ((rnd(i + 3) + t / 260) % 1 * 2.6 - 1.3) * hw * 1.1; L.puff.put(['puff-0', 'puff-1'][i % 2], x, [2.3, 1.25, 0.15, -0.7, -1.7, -2.5][i] + 0.1 * Math.sin(t * 0.2 + i), -4.7, 1.0 + 0.6 * d, 0.2 * Math.sin(t * 0.1 + i * 2), (0.34 + 0.24 * Math.sin(t * 0.33 + i * 1.7)) * Math.min(1, (1.3 - Math.abs(x / hw / 1.1)) * 4)); } L.puff.set();
    const POM = ['pom-0', 'button-0', 'pom-1', 'pom-2', 'button-1', 'pom-3', 'button-2']; for (let i = 0; i < 16; i++) { const u = ((i + rnd(i) * 0.7) / 16 + t / 80) % 1, j = rnd(i + 9) - 0.5, y = 1.05 - 1.75 * u + 0.16 * Math.sin(u * 5) + j * 0.40 + 0.04 * Math.sin(t * 0.7 + i); L.ribbon.put(POM[i % 7], (-1.25 + 2.5 * u) * hw, y, -2.6 + j * 1.6, 0.095 + 0.105 * rnd(i + 21), t * (0.25 + 0.4 * rnd(i + 5)) * (i % 2 ? 1 : -1) + i); } L.ribbon.set();
    for (let i = 0; i < 2; i++) { const u = (t / 52 + i * 0.5) % 1; L.front.put('wisp-' + i, (-1.9 + 3.8 * u) * hw, [0.65, -2.05][i] + 0.2 * Math.sin(u * 6), 2.6, 2.1, 0.28, 0.42 * Math.sin(Math.PI * u) * ease((t - 6) / 4)); } L.front.set();
    // little shooting stars, and the wonder of the moment
    const E1 = L.event; { const n = Math.floor(t / 8.5), v = (t / 8.5 - n) * 8.5 - 2, k = v / 0.95; if (t > 6 && k > 0 && k < 1) { const x = hw * (rnd(n * 3.3) * 1.5 - 0.9), y = 1.3 + 1.4 * rnd(n * 1.9), g = -0.35 - 0.35 * rnd(n), dir = rnd(n * 5.1) > 0.5 ? 1 : -1; E1.put('streak', x + dir * 1.1 * k, y + g * 1.1 * k, -4.4, 0.62, dir > 0 ? Math.atan(g) : Math.PI - Math.atan(g), Math.sin(Math.PI * k) * 0.95); } }
    const fall = (v, seed, w0) => { const dir = seed % 2 ? -1 : 1, up = 2.55 - 0.5 * rnd(seed), path = u => { const x = (-1.15 + 2.35 * u) * hw * dir; return [x, up + 0.30 * Math.sin(u * 2.6) - 1.55 * u * u]; }, N = 19, head = v / 3.6; for (let i = 0; i < N; i++) { const u = (i + 0.5) / N; if (head < u) break; const gone = clamp((v - 4.4 - i * 0.17) / 1.6); if (gone >= 1) continue; const [x, y] = path(u), [x2, y2] = path(u + 0.01), drop = gone * gone * 0.5; E1.put('stitch', x + 0.05 * Math.sin(gone * 6 + i), y - drop, -2, 0.19 * w0, Math.atan2(y2 - y, x2 - x) + gone * 2.2 * (i % 2 ? 1 : -1), 1 - gone); } if (head < 1.02) { const [x, y] = path(head); E1.put('glow', x, y, -2, 1.0 * w0, 0, 0.7); E1.put('star', x, y, -2, 0.34 * w0, -v * 2.2 * dir); } };
    if (ev?.kind === 'star') fall(ev.s, ev.i, 1); if (ev?.kind === 'shower') for (let i = 0; i < 3; i++) if (ev.s > i * 1.5) fall(ev.s - i * 1.5, i * 2, 0.8);
    if (ev?.kind === 'thread') { const Q = [[-0.16, 0.86], [-0.02, 1.52], [0.24, 1.22], [0.38, 1.80], [0.06, 2.20], [-0.02, 1.52]].map(([a, b]) => [a * hw, b]), v = ev.s, legs = Q.length - 1; for (let i = 0; i < legs; i++) { const [a, b] = [Q[i], Q[i + 1]], len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(len / 0.17), g = Math.atan2(b[1] - a[1], b[0] - a[0]); for (let j = 0; j < n; j++) { const u = (j + 0.5) / n, on = clamp((v - 0.8 - (i + u) * 1.05) * 5), off = clamp((v - 9.4 - (i + u) * 0.45) * 3); if (on && off < 1) E1.put('stitch', a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - off * 0.06, -2.4, 0.155, g + off * 0.8, on * (1 - off)); } } for (let i = 0; i < legs; i++) { const on = clamp((v - 0.3 - i * 1.05) * 1.6) * clamp((13 - v) * 1.2), k = 1 + 0.12 * Math.sin(t * 2.4 + i); E1.put('glow', ...Q[i], -2.4, 0.5 * k, 0, on * 0.7); E1.put('star', ...Q[i], -2.4, 0.21 * k, 0.2 * Math.sin(t + i), on); } }
    E1.set();
    if (s.pass) { const k = s.plan.passing === 'comet' ? 40 / 262 : 50 / 262; s.pass.setLocalPosition(...hung(s.plan.passing === 'comet' ? -0.1 : 0.05, s.plan.passing === 'comet' ? 1.35 : 0.98, -1.5)); s.pass.setLocalScale(size(k, -1.5), size(k, -1.5), size(k, -1.5)); if (ev?.kind === 'post' && ev.s > 7.2) { const v = ev.s - 7.2, u = v / 7.8; L.drop.put('parcel', hw * 0.10 + 0.34 * u + 0.10 * Math.sin(v * 1.5), 1.05 - 1.35 * u, -1.2, 0.34, 0.16 * Math.sin(v * 1.5 + 0.6), ease(v / 0.5)); } } L.drop.set();
  }
  function drop() { const s = scene; scene = null; if (!up) camera.enabled = true; if (!s) return; s.dropped = true; s.e.destroy(); for (const t of s.textures) t.destroy(); for (const m of s.paints) m.destroy(); }

  // what's soft bends as well as sways: the smoke curls more the higher it's got, the comet's hair ripples away from its head, and the tether
  // hangs loose between the Moon and whoever's holding the end. to: how far that end has moved
  function bend(q, how) { const { P, q: mesh } = q.shown, out = q.bent ||= new Float32Array(P.length); for (let i = 0; i < P.length; i += 3) how(out, i, P[i], P[i + 1], P[i + 2]); mesh.setPositions(out); mesh.update(pc.PRIMITIVE_TRIANGLES, false); }
  const ends = q => q.ends ||= (() => { const { P } = q.shown; let lo = [1e9, 1e9], hi = [-1e9, -1e9]; for (let i = 0; i < P.length; i += 3) for (const k of [0, 1]) { lo[k] = Math.min(lo[k], P[i + k]); hi[k] = Math.max(hi[k], P[i + k]); } return { lo, hi, span: [hi[0] - lo[0], hi[1] - lo[1]] }; })();

  return {
    get up() { return up; }, get triangles() { return scene ? Math.round(scene.triangles) : 0; }, get camera() { return eye; }, get plan() { return scene?.plan; }, /** The small wonder that's happening now, so it can be heard as well as seen. */ get wonder() { return scene?.wonder || null; },
    /** Hang tonight's sky. files: what filesFor() asked for, by name. moon: [how much is lit, waxing]. */
    async hang(plan, season, moon, files) {
      drop(); camera.enabled = false;      // the clouds have shut, so the garden can rest while this is hung
      const s = scene = { e: new pc.Entity('tonight'), groups: [], textures: [], paints: [], pics: new Map(), timed: [], triangles: 0, t: 0, plan, files, late: lateOf(plan), list: JSON.parse(new TextDecoder().decode(files['far-pieces'])) }; root.addChild(s.e);
      const wool = await picture(s, files[plan.sky], true), sky = s.sky = E(s.e, [0, 0, -BACK], s0), [x0, y0, x1, y1] = SKY, X = u => x0 + (x1 - x0) * u, Y = v => y0 + (y1 - y0) * v;
      const wm = new pc.ShaderMaterial({ uniqueName: 'far-wool', vertexGLSL: VERTEX, fragmentGLSL: WOOL, attributes: { aPosition: pc.SEMANTIC_POSITION, aUv0: pc.SEMANTIC_TEXCOORD0 } }); wm.depthTest = wm.depthWrite = false; wm.cull = pc.CULLFACE_NONE; wm.setParameter('uPic', wool); wm.setParameter('uTime', 0); wm.setParameter('uDim', plan.asleep ? [0.37, 0.355, 0.543] : [0.93, 0.92, 0.98]); wm.update(); s.paints.push(wm); s.timed.push(wm);
      lay(s, sky, [X(-1), Y(-1), 0, X(2), Y(-1), 0, X(2), Y(2), 0, X(-1), Y(2), 0], [-1, 2, 2, 2, 2, -1, -1, -1], [0, 1, 2, 0, 2, 3], wm, 'sky'); await hang(s, 'sewn', E(sky, [0, 0, 0.12]), 'sewn', { loose: true });
      // everything new: what's loose is cut from a basket of sewn things
      const bask = await picture(s, files['far-basket'], false, true), tum = plan.asleep ? null : await picture(s, files['far-tumble'], false, true), S = JSON.parse(new TextDecoder().decode(files['far-spots'])); s.gal = E(s.e); { const g = loose(s, s.gal, 1, await picture(s, files['far-galaxy'], false, true), 'galaxy', { g: [0, 0, 1, 1] }, [1, 1]); g.put('g', 0, 0, 0, 1); g.set(); s.galM = g; }
      const mk = (n, place) => loose(s, s.e, n, bask, place, S.spots, S.size); s.L = { puff: mk(6, 'puff'), event: mk(90, 'event'), ribbon: mk(22, 'ribbon'), drop: mk(3, 'drop'), front: mk(4, 'front'), sock: mk(1, 'astronaut') };
      if (tum) s.tum = loose(s, s.e, 2, tum, 'astronaut', Object.fromEntries(Array.from({ length: 24 }, (_, i) => [i, [i % 6 * 300, Math.floor(i / 6) * 300, 300, 300]])), [1800, 1200]);
      s.beads = loose(s, s.e, 420, bask, 'bead', S.spots, S.size, true); { const kinds = Object.keys(S.spots).filter(k => /^(bead|sequin|cross)/.test(k)); for (let i = 0; i < 420; i++) { const z = -5.2 + 2.2 * rnd(i * 3.1), k = kinds[Math.floor(rnd(i * 7.7) * kinds.length)], big = rnd(i * 5.3) ** 5; s.beads.put(k, (rnd(i) * 2 - 1) * 3.6, (rnd(i + 0.5) * 2 - 1) * 3.5, z, (0.075 + 0.13 * big), rnd(i * 2.2) * 3, rnd(i * 9.1), 0.5 + 1.7 * rnd(i * 4.4)); } s.beads.set(); }
      s.home = E(s.e); await hang(s, 'home-' + season, s.home, 'home'); s.home.setLocalScale(HOME.k, HOME.k, HOME.k);
      s.nearH = E(s.e); s.near = (await hang(s, plan.big, s.nearH, 'near', { beat: 0.4, opens: plan.opens }))[0]; s.near.doze = 2;
      s.small = []; for (const [i, id] of plan.small.entries()) { const h = E(s.e), q = await hang(s, id, h, 'small', { beat: 2.3 + i * 1.9, opens: plan.opens }); q[0].doze = 2; s.small.push({ h, id, g: q[0] }); }
      const f = Math.acos(Math.min(1, Math.max(0, 1 - moon[0])) * 2 - 1) * (moon[1] ? 1 : -1), sun = [Math.sin(f), 0, -Math.cos(f)]; s.moonH = E(s.e); await hang(s, 'moon', s.moonH, ['moon', 'washing', 'rope'], { sun }); if (plan.asleep) await hang(s, 'astronaut', s.moonH, 'asleep'); else
        s.rope = yarn(s, s.e, await (async () => { const t = await picture(s, files['far-yarn'], false, true); t.addressU = pc.ADDRESS_REPEAT; return t; })());
      const P = PAIR[plan.mood]; s.pairH = E(s.e); if (P) { const [[mx, my], u] = P; s.pair = [mx, my, u, P[2]]; } const two = await hang(s, 'stars' + (plan.asleep ? '' : '-' + plan.mood), s.pairH, 'stars'); if (!P) s.across = two[1];
      if (plan.passing !== 'nothing') { s.pass = E(s.e); await hang(s, plan.passing, s.pass, ['pass', 'tail']); }
      this.live(0, true); return s.triangles;
    },
    drop, jump(t) { if (scene) scene.t = t; },      // for pictures: straight to that many seconds in
    show(on) { if (on === up) return; up = on; root.enabled = eye.enabled = on; camera.enabled = !on; },
    /** far: how far off to stand. The wool is stretched on a wide screen, so its edges never show. */
    look(far) {
      s_far = far; const s = scene; if (!s) return; const asp = device.width / Math.max(1, device.height), t = s.still ? 1e4 : s.t, k = ease((t - 0.4) / OPEN), hw = far * Math.tan(VIEW.fov * RAD / 2) * asp; s.hw = clamp(hw, 1.2, 2.7);
      // it begins beside the lit window, and draws back
      const win = [HOME.x + 0.19 * HOME.k, HOME.y + 0.99 * HOME.k], dist = Math.exp(Math.log(far / 3.3) * (1 - k) + Math.log(far) * k), w = s.still ? 0 : ease((t - 3) / 9), sx = 0.62 * w * Math.sin((t - 3) * TAU / 34), sy = 0.20 * w * Math.sin((t - 3) * TAU / 47), m = 1 - (dist - far / 3.3) / (far - far / 3.3);
      const cx = win[0] * m + sx, cy = win[1] * m + sy, half = (dist + BACK) * Math.tan(VIEW.fov * RAD / 2) + 0.9, q = Math.max(s0, half * asp / SKY[2], half / SKY[3]); s.sky.setLocalScale(q, q, q);
      eye.setPosition(cx * K, cy * K, dist * K + AWAY); eye.setLocalEulerAngles(0, Math.atan2(sx, far) / RAD * 1, -Math.atan2(sy, far) / RAD * 0); eye.setLocalEulerAngles(-Math.atan2(sy, far) / RAD, Math.atan2(sx, far) / RAD, 0);
    },
    /** What's on the screen right now with no buttons over it, as a JPEG. It has to be copied in the same breath as it's drawn. */
    picture: () => new Promise((done, no) => app.once('frameend', () => { try { const from = device.canvas, c = document.createElement('canvas'); c.width = from.width; c.height = from.height; c.getContext('2d').drawImage(from, 0, 0); c.toBlob(b => b ? done(b) : no(new Error('no picture')), 'image/jpeg', 0.92); } catch (err) { no(err); } })),
    /** What moves: everything breathes, bobs or sways in its own time. still: faces and company stay, and the drifting stops. */
    live(dt, still) {
      const s = scene; if (!s) return; s.still = still; const t = s.t += still ? 0 : dt * (s.plan.asleep ? 0.5 : 1), ev = s.wonder = still ? null : wonderAt(t, s.plan), p = ev && ev.kind === s.plan.passing ? ev.s / WONDERS[ev.kind] * 2 - 1 : null; if (s.pass) s.pass.enabled = p !== null;
      this.look(s_far); stage(s, t, ev, still);
      for (const g of s.groups) { const a = g.at, T = g.turn || [0, 0, 0], b = g.sway || 0, z = g.size || 1, h = g.h;
        if (g.doze === 1) { const w = t + g.beat, k = 1 + 0.010 * Math.sin(w * 1.15); h.setLocalScale(k, k, k); h.setLocalEulerAngles(T[0], T[1] + 2.2 * Math.sin(w * 0.35), T[2] + 1.1 * Math.sin(w * 0.45)); }
        if (g.bob !== undefined) { h.setLocalPosition(a[0], a[1] + 0.12 * (0.5 + b * 0.5) * z * Math.sin(t * 0.8 + g.bob), a[2]); h.setLocalPosition(a[0] + (s.plan.mood === 'leaning' ? Math.sign(-a[0]) * 0.10 * z * Math.max(0, Math.sin(t * 0.8)) ** 3 : 0), h.getLocalPosition().y, a[2]); h.setLocalEulerAngles(T[0], T[1] + 9 * Math.sin(t * 0.5 + g.bob), T[2] + 8 * Math.sin(t * 0.62 + g.bob)); }
        if (g.breathe) { const k = z * (1 + 0.006 * Math.sin(t)); h.setLocalScale(k, k, k); h.setLocalEulerAngles(T[0], 1.6 * Math.sin(t * 0.35), 0.8 * Math.sin(t * 0.42)); } if (g.breathe) h.setLocalEulerAngles(T[0], T[1] + 5 * Math.sin(t * 0.3) - 13 * (s.woke || 0), 3.5 * Math.sin(t * 0.37)); if (g.swing) h.setLocalEulerAngles(g.swing * 2.2 * Math.sin(t * 1.3), 0, 3 * Math.sin(t * 0.8));
        if (g.idle) h.setLocalEulerAngles(T[0], T[1] + 5 * Math.sin(t * 0.21), T[2] + 2.6 * Math.sin(t * 0.33)); if (g.puffing) h.setLocalEulerAngles(0, 6 * Math.sin(t * 0.33), -2.5 * Math.sin(t * 0.55));
        if (g.rush && p !== null) { h.setLocalPosition(a[0] - 0.90 * 24 * p, a[1] + 0.42 * 24 * p + 0.10 * Math.sin(t * 2.2), a[2]); h.setLocalEulerAngles(0, 0, (g.wag ? 1.1 : 2.5) * Math.sin(t * 2.2 + (g.wag ? 0.8 : 0))); }
        if (g.fly && p !== null) { h.setLocalPosition(a[0] + 0.80 * 13 * p, a[1] + 0.60 * 13 * p + 0.03 * Math.sin(t * 1.6), a[2]); h.setLocalEulerAngles(T[0], T[1], T[2] + 1.2 * Math.sin(t * 1.1)); }
        if (still || !g.shown) continue;
        if (g.puffing) { const { lo, span } = ends(g); bend(g, (o, i, x, y, zz) => { const k = Math.max(0, (y - lo[1]) / span[1]), c = lo[0] + span[0] / 2, f = 1 + 0.05 * k * Math.sin(t * 0.9 - k * 5); o[i] = c + (x - c) * f + span[0] * 0.13 * k ** 1.5 * Math.sin(t * 0.8 - k * 3.2); o[i + 1] = y + span[1] * 0.018 * k * Math.sin(t * 0.63); o[i + 2] = zz; }); }
        if (g.wag && p !== null) { const l = g.long ||= Math.max(...Array.from({ length: g.shown.P.length / 3 }, (_, i) => Math.hypot(g.shown.P[i * 3], g.shown.P[i * 3 + 1]))); bend(g, (o, i, x, y, zz) => { const r = Math.hypot(x, y) || 1, k = r / l, w = l * 0.035 * k * Math.sin(t * 2.1 - k * 6); o[i] = x - y / r * w; o[i + 1] = y + x / r * w; o[i + 2] = zz; }); }
      }
      const near = s.near.shown.e, awake = still ? s.plan.opens : ev?.kind === 'wake' && ev.s > 0.6 && ev.s < 7; for (const [i, g] of [s.near, ...s.small.map(x => x.g)].entries()) { const o = awake && (i === 0 || ev?.all); if (g.eye && g.open !== o) { g.open = o; g.eye.e.enabled = o; g.shown.e.enabled = !o; } }
    },
  };
}
