// Shows the view from far away (D-122) as moving pictures (D-139). Everybody in it was photographed from the scene Serena approved, one
// piece at a time (tools/photograph-faraway.cjs), and they hang here the way a paper theatre does: the combed wool at the back, and each piece
// on a thread of its own in front. A picture lies over a shallow relief of whoever's in it, so when a planet turns a little it really turns.
// The garden isn't drawn while it's up, and its light, its cloths and its season are never touched.
import { VIEW, passing, eyeOpen, lateOf } from '../core/faraway.js';

const RAD = Math.PI / 180, K = 3.7 / VIEW.tall, AWAY = -80, BACK = 5.5, SKY = [-2.863, -4.294, 2.863, 4.294], s0 = 1 + BACK / (VIEW.tall / 2 / Math.tan(VIEW.fov * RAD / 2));
// where everybody hangs, in the painting's pixels: across, down, how big, how near
const at = (x, y, z = 0) => [(x - 384) / 262, (768 - y) / 262, z];
const BIG = { saturn: [232, 264, 118], jupiter: [214, 250, 124], uranus: [222, 256, 116], venus: [220, 256, 118], neptune: [220, 256, 116], mars: [222, 262, 112], pluto: [214, 254, 100], mercury: [214, 254, 104] }, SMALL = [[106, 545, 34], [677, 597, 39]], TURN = { saturn: [19, 0, -15] };
// the pair, by mood: the middle of the two in their own painting, that painting's pixels to a unit, how much smaller here, and where
const PAIR = { leaning: [[291, 826], 171, 0.345, [122, 728]], back: [[288, 772], 191, 0.315, [136, 742]], easy: [[285, 1281], 120, 0.385, [134, 726]], turns: [[280, 757], 160, 0.345, [128, 716]], asleep: [[277, 1197], 100, 0.93, [132, 742]] };
// back to front. Whoever's passing goes behind everybody, the chimney hides the foot of its own smoke, and an astronaut who's asleep
// has their rope round the back of the Moon
const ORDER = ['sky', 'sewn', 'tail', 'pass', 'smoke', 'home', 'small', 'near', 'rope', 'asleep', 'moon', 'washing', 'tether', 'astronaut', 'stars'];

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

export function farawayStudio(app, camera, pc) {
  const device = app.graphicsDevice, layer = new pc.Layer({ name: 'far away', transparentSortMode: pc.SORTMODE_MANUAL }), root = new pc.Entity('far away'), eye = new pc.Entity('far camera');
  app.scene.layers.push(layer); app.root.addChild(root); root.setLocalPosition(0, 0, AWAY); root.setLocalScale(K, K, K); root.enabled = false;
  eye.addComponent('camera', { fov: VIEW.fov, nearClip: 0.2, farClip: 60, clearColor: new pc.Color(0.09, 0.07, 0.19, 1), layers: [layer.id] }); eye.enabled = false; app.root.addChild(eye);
  let scene = null, up = false;
  const E = (parent, p = [0, 0, 0], s = 1, r = [0, 0, 0]) => { const e = new pc.Entity(); e.setLocalPosition(...p); e.setLocalEulerAngles(...r); e.setLocalScale(s, s, s); parent.addChild(e); return e; }, breath = () => new Promise(r => setTimeout(r, 0));
  // a picture on the graphics chip, its colour already multiplied by how solid it is, so its soft edges stay clean at any size
  // The switch that does the multiplying is put straight back, or the garden's next upload trips over it when somebody looks up while it's still loading
  const picture = (s, bytes, mirrored = false) => s.pics.get(bytes) || (s.pics.set(bytes, (async () => {
    const pic = await createImageBitmap(new Blob([bytes], { type: 'image/webp' })), c = document.createElement('canvas'), small = device.height < 2000 ? 0.5 : 1, g = c.getContext('2d');      // twice the painting's size is for a tall, fine screen. A smaller one can't show it
    c.width = Math.round(pic.width * small); c.height = Math.round(pic.height * small); g.imageSmoothingQuality = 'high'; g.drawImage(pic, 0, 0, c.width, c.height); pic.close?.(); if (s.dropped) throw new Error('dropped');
    const wrap = mirrored ? pc.ADDRESS_MIRRORED_REPEAT : pc.ADDRESS_CLAMP_TO_EDGE, t = new pc.Texture(device, { width: c.width, height: c.height, format: pc.PIXELFORMAT_RGBA8, mipmaps: true, addressU: wrap, addressV: wrap, premultiplyAlpha: true }); t.setSource(c); device.setUnpackPremultiplyAlpha(false); s.textures.push(t); c.width = c.height = 0; return t;
  })()), s.pics.get(bytes));
  function paint(s, pic, dim = [1, 1, 1], dark = null, sun = null) {
    const m = new pc.ShaderMaterial({ uniqueName: 'far-' + (dark ? 'moon' : 'piece'), vertexGLSL: VERTEX, fragmentGLSL: fragment(!!dark), attributes: { aPosition: pc.SEMANTIC_POSITION, aUv0: pc.SEMANTIC_TEXCOORD0 } });
    m.blendType = pc.BLEND_PREMULTIPLIED; m.depthTest = m.depthWrite = false; m.cull = pc.CULLFACE_NONE; m.setParameter('uPic', pic); m.setParameter('uDim', dim); if (dark) { m.setParameter('uDark', dark); m.setParameter('uSun', sun); } m.update(); s.paints.push(m); return m;
  }
  function lay(s, parent, P, U, I, m, place) { const q = new pc.Mesh(device); q.setPositions(P); q.setUvs(0, U); q.setIndices(I); q.update(); const mi = new pc.MeshInstance(q, m), e = new pc.Entity(); mi.cull = false; mi.drawOrder = ORDER.indexOf(place); e.addComponent('render', { meshInstances: [mi], castShadows: false, receiveShadows: false, layers: [layer.id] }); parent.addChild(e); s.triangles += I.length / 3; return { e, q, P }; }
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
      const spot = Array.isArray(place) ? place[made.length - 1] : g.puffing ? 'smoke' : place, dark = how.sun && made.length === 1; q.shown = piece(s, h, g.pic, paint(s, await picture(s, s.files['pic-' + g.pic]), undefined, dark ? await picture(s, s.files['pic-' + g.pic + '-dark']) : null, how.sun), spot);
      if (g.pic === 'rope-late') { const { lo, hi, span } = ends(q); piece(s, E(h, [-0.09 * (hi[0] - lo[0]), span[1] * 0.88, 0]), g.pic, q.shown.m, spot); }      // another length on top, or on a tall phone the Moon's hung from nothing
      if (how.opens) { q.eye = piece(s, h, g.pic + '-open', paint(s, await picture(s, s.files['pic-' + g.pic + '-open'])), spot); q.eye.e.enabled = false; } await breath(); if (s.dropped) throw new Error('dropped'); }
    return made;
  }
  function drop() { const s = scene; scene = null; if (!up) camera.enabled = true; if (!s) return; s.dropped = true; s.e.destroy(); for (const t of s.textures) t.destroy(); for (const m of s.paints) m.destroy(); }

  // what's soft bends as well as sways: the smoke curls more the higher it's got, the comet's hair ripples away from its head, and the tether
  // hangs loose between the Moon and whoever's holding the end. to: how far that end has moved
  function bend(q, how) { const { P, q: mesh } = q.shown, out = q.bent ||= new Float32Array(P.length); for (let i = 0; i < P.length; i += 3) how(out, i, P[i], P[i + 1], P[i + 2]); mesh.setPositions(out); mesh.update(pc.PRIMITIVE_TRIANGLES, false); }
  const ends = q => q.ends ||= (() => { const { P } = q.shown; let lo = [1e9, 1e9], hi = [-1e9, -1e9]; for (let i = 0; i < P.length; i += 3) for (const k of [0, 1]) { lo[k] = Math.min(lo[k], P[i + k]); hi[k] = Math.max(hi[k], P[i + k]); } return { lo, hi, span: [hi[0] - lo[0], hi[1] - lo[1]] }; })();

  return {
    get up() { return up; }, get triangles() { return scene ? Math.round(scene.triangles) : 0; }, get camera() { return eye; }, get plan() { return scene?.plan; },
    /** Hang tonight's sky. files: what filesFor() asked for, by name. moon: [how much is lit, waxing]. */
    async hang(plan, season, moon, files) {
      drop(); camera.enabled = false;      // the clouds have shut, so the garden can rest while this is hung
      const s = scene = { e: new pc.Entity('tonight'), groups: [], textures: [], paints: [], pics: new Map(), triangles: 0, t: 0, plan, files, late: lateOf(plan), list: JSON.parse(new TextDecoder().decode(files['far-pieces'])) }; root.addChild(s.e);
      const wool = await picture(s, files[plan.sky], true), sky = s.sky = E(s.e, [0, 0, -BACK], s0), [x0, y0, x1, y1] = SKY, X = u => x0 + (x1 - x0) * u, Y = v => y0 + (y1 - y0) * v;
      lay(s, sky, [X(-1), Y(-1), 0, X(2), Y(-1), 0, X(2), Y(2), 0, X(-1), Y(2), 0], [-1, 2, 2, 2, 2, -1, -1, -1], [0, 1, 2, 0, 2, 3], paint(s, wool, plan.asleep ? [0.37, 0.355, 0.543] : [1, 1, 1]), 'sky'); await hang(s, 'sewn', E(sky, [0, 0, 0.12]), 'sewn', { loose: true });
      await hang(s, 'home-' + season, E(s.e), 'home'); const [bx, by, br] = BIG[plan.big];
      s.near = (await hang(s, plan.big, E(s.e, at(bx, by), br / 262, TURN[plan.big]), 'near', { beat: 0.4, opens: plan.opens }))[0]; s.near.doze = 1;
      for (const [i, id] of plan.small.entries()) { const [x, y, r] = plan.asleep && i ? [702, 660, 35] : SMALL[i], q = await hang(s, id, E(s.e, at(x, y), r * (id === 'saturn' ? 0.86 : 1) / 262, TURN[id]), 'small', { beat: 2.3 + i * 1.9 }); q[0].doze = 1; }
      const f = Math.acos(Math.min(1, Math.max(0, 1 - moon[0])) * 2 - 1) * (moon[1] ? 1 : -1), sun = [Math.sin(f), 0, -Math.cos(f)], k = 0.64, m = at(652, 246), o = plan.asleep ? E(s.e, [m[0] - 124 * k / 262, m[1] - 174 * k / 262, 0], k * 100 / 262) : E(s.e);
      await hang(s, 'moon', o, ['moon', 'washing', 'rope'], { sun }); s.them = await hang(s, 'astronaut', o, plan.asleep ? 'asleep' : ['astronaut', 'tether']);
      const P = PAIR[plan.mood]; if (P) { const [[mx, my], u, k, [x, y]] = P, size = k * u / 262, p = at(x, y); await hang(s, 'stars' + (plan.asleep ? '' : '-' + plan.mood), E(s.e, [p[0] - (mx - 288) / u * size, p[1] - (864 - my) / u * size, 0.1], size), 'stars'); }
      else await hang(s, 'stars-' + plan.mood, E(s.e), 'stars');      // gazing across the whole sky
      if (plan.passing !== 'nothing') { const [x, y, r] = plan.passing === 'comet' ? [318, 455, 30] : [572, 628, 40]; s.pass = E(s.e, at(x, y, -1.5), r / 262); await hang(s, plan.passing, s.pass, ['pass', 'tail']); }
      this.live(0, true); return s.triangles;
    },
    drop, jump(t) { if (scene) scene.t = t; },      // for pictures: straight to that many seconds in
    show(on) { if (on === up) return; up = on; root.enabled = eye.enabled = on; camera.enabled = !on; },
    /** far: how far off to stand. The wool is stretched on a wide screen, so its edges never show. */
    look(far) {
      if (scene?.sky) { const half = (far + BACK) * Math.tan(VIEW.fov * RAD / 2), k = Math.max(s0, (half * device.width / Math.max(1, device.height) + 0.1) / SKY[2], (half + 0.1) / SKY[3]); scene.sky.setLocalScale(k, k, k); }
      eye.setPosition(0, 0, far * K + AWAY);
    },
    /** What's on the screen right now with no buttons over it, as a JPEG. It has to be copied in the same breath as it's drawn. */
    picture: () => new Promise((done, no) => app.once('frameend', () => { try { const from = device.canvas, c = document.createElement('canvas'); c.width = from.width; c.height = from.height; c.getContext('2d').drawImage(from, 0, 0); c.toBlob(b => b ? done(b) : no(new Error('no picture')), 'image/jpeg', 0.92); } catch (err) { no(err); } })),
    /** What moves: everything breathes, bobs or sways in its own time. still: faces and company stay, and the drifting stops. */
    live(dt, still) {
      const s = scene; if (!s) return; const t = s.t += still ? 0 : dt, p = still ? 0 : passing(t); if (s.pass) s.pass.enabled = p !== null;
      for (const g of s.groups) { const a = g.at, T = g.turn || [0, 0, 0], b = g.sway || 0, z = g.size || 1, h = g.h;
        if (g.doze === 1) { const w = t + g.beat, k = 1 + 0.010 * Math.sin(w * 1.15); h.setLocalScale(k, k, k); h.setLocalEulerAngles(T[0], T[1] + 2.2 * Math.sin(w * 0.35), T[2] + 1.1 * Math.sin(w * 0.45)); }
        if (g.bob !== undefined) { h.setLocalPosition(a[0], a[1] + 0.028 * b * z * Math.sin(t * 0.9 + g.bob), a[2]); h.setLocalEulerAngles(T[0], T[1] + 2 * b * Math.sin(t * 0.5 + g.bob), T[2] + 2 * b * Math.sin(t * 0.7 + g.bob)); }
        if (g.breathe) { const k = z * (1 + 0.006 * Math.sin(t)); h.setLocalScale(k, k, k); h.setLocalEulerAngles(T[0], 1.6 * Math.sin(t * 0.35), 0.8 * Math.sin(t * 0.42)); } if (g.swing) h.setLocalEulerAngles(g.swing * Math.sin(t * 1.3), 0, 0);
        if (g.idle) h.setLocalEulerAngles(T[0], T[1] + 1.6 * Math.sin(t * 0.22), T[2] + 0.5 * Math.sin(t * 0.31)); if (g.puffing) h.setLocalEulerAngles(0, 6 * Math.sin(t * 0.33), -2.5 * Math.sin(t * 0.55));
        if (g.rush && p !== null) { h.setLocalPosition(a[0] - 0.90 * 24 * p, a[1] + 0.42 * 24 * p + 0.10 * Math.sin(t * 2.2), a[2]); h.setLocalEulerAngles(0, 0, (g.wag ? 1.1 : 2.5) * Math.sin(t * 2.2 + (g.wag ? 0.8 : 0))); }
        if (g.fly && p !== null) { h.setLocalPosition(a[0] + 0.80 * 13 * p, a[1] + 0.60 * 13 * p + 0.03 * Math.sin(t * 1.6), a[2]); h.setLocalEulerAngles(T[0], T[1], T[2] + 1.2 * Math.sin(t * 1.1)); }
        if (still || !g.shown) continue;
        if (g.puffing) { const { lo, span } = ends(g); bend(g, (o, i, x, y, zz) => { const k = Math.max(0, (y - lo[1]) / span[1]), c = lo[0] + span[0] / 2, f = 1 + 0.05 * k * Math.sin(t * 0.9 - k * 5); o[i] = c + (x - c) * f + span[0] * 0.13 * k ** 1.5 * Math.sin(t * 0.8 - k * 3.2); o[i + 1] = y + span[1] * 0.018 * k * Math.sin(t * 0.63); o[i + 2] = zz; }); }
        if (g.wag && p !== null) { const l = g.long ||= Math.max(...Array.from({ length: g.shown.P.length / 3 }, (_, i) => Math.hypot(g.shown.P[i * 3], g.shown.P[i * 3 + 1]))); bend(g, (o, i, x, y, zz) => { const r = Math.hypot(x, y) || 1, k = r / l, w = l * 0.035 * k * Math.sin(t * 2.1 - k * 6); o[i] = x - y / r * w; o[i + 1] = y + x / r * w; o[i + 2] = zz; }); }
      }
      // the tether: its lower end goes where the astronaut goes, and it swings a little on the way
      const line = !still && !s.plan.asleep && s.them[1]; if (line) { const g = s.them[0], n = g.h.getLocalPosition(), dy = n.y - g.at[1], { lo, span } = ends(line); bend(line, (o, i, x, y, zz) => { const k = Math.min(1, Math.max(0, 1 - (y - lo[1]) / span[1])), w = Math.sin(Math.PI * k); o[i] = x + 0.016 * w * Math.sin(t * 0.7 + k * 3); o[i + 1] = y + dy * k * k + 0.010 * w * Math.sin(t * 0.9 + k * 2); o[i + 2] = zz; }); }
      const open = s.plan.opens && (still || eyeOpen(t)); if (s.near?.eye && s.near.open !== open) { s.near.open = open; s.near.eye.e.enabled = open; s.near.shown.e.enabled = !open; }
    },
  };
}
