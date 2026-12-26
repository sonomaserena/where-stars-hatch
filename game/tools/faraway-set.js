// The set the pictures of the view from far away are taken on (D-122, D-139): the scene Serena approved in the look-dev room, hung from
// tools/bake-faraway.mjs's shapes, in the same cloths and the same light. The game drew this itself until D-139. Now it only shows the
// pictures (src/render/faraway.js), and tools/photograph-faraway.cjs is the only thing that hangs this.
import { openFar } from '../src/look/farPack.js';
import { skyCloths, FETCHED } from '../src/look/skyCloths.js';
import { hemisphere, RIG } from '../src/look/storybookRig.js';
import { VIEW, passing, eyeOpen } from '../src/core/faraway.js';

const RAD = Math.PI / 180, K = 3.7 / VIEW.tall, AWAY = -80, BACK = 5.5, SKY = [-2.863, -4.294, 2.863, 4.294], TILES = 1, s0 = 1 + BACK / (VIEW.tall / 2 / Math.tan(VIEW.fov * RAD / 2));      // K: the room hangs every scene to the same height, so its shadows are the same here
const DAY = { sun: '#ffe4cc', intensity: 1.30, sky: '#ffe6ea', ground: '#f0b2aa', fill: 0.60 }, LATE = { sun: '#ffeede', intensity: 0.72, sky: '#d6cdee', ground: '#a98fae', fill: 0.50 };      // moments.js's own
// where everybody hangs, in the painting's pixels: across, down, how big, how near
const at = (x, y, z = 0) => [(x - 384) / 262, (768 - y) / 262, z];
const BIG = { saturn: [232, 264, 118], jupiter: [214, 250, 124], uranus: [222, 256, 116], venus: [220, 256, 118], neptune: [220, 256, 116], mars: [222, 262, 112], pluto: [214, 254, 100], mercury: [214, 254, 104] }, SMALL = [[106, 545, 34], [677, 597, 39]], TURN = { saturn: [19, 0, -15] };
// the pair, by mood: the middle of the two in their own painting, that painting's pixels to a unit, how much smaller here, and where
const PAIR = { leaning: [[291, 826], 171, 0.345, [122, 728]], back: [[288, 772], 191, 0.315, [136, 742]], easy: [[285, 1281], 120, 0.385, [134, 726]], turns: [[280, 757], 160, 0.345, [128, 716]], asleep: [[277, 1197], 100, 0.93, [132, 742]] };
const ACROSS = [[287, 137, 440, 92], [277, 1618, 592, 1406]];

export function farawayStudio(app, camera, pc, cloth) {
  const device = app.graphicsDevice, scope = n => device.scope.resolve(n), layer = new pc.Layer({ name: 'far away' }), root = new pc.Entity('far away'), eye = new pc.Entity('far camera'), sun = new pc.Entity('far sun');
  app.scene.layers.push(layer); app.root.addChild(root); root.setLocalPosition(0, 0, AWAY); root.setLocalScale(K, K, K); root.enabled = false;
  eye.addComponent('camera', { fov: VIEW.fov, nearClip: 0.2, farClip: 60, clearColor: new pc.Color(0.09, 0.07, 0.19, 1), layers: [layer.id], toneMapping: pc.TONEMAP_ACES2, gammaCorrection: pc.GAMMA_SRGB }); eye.enabled = false; app.root.addChild(eye);
  sun.addComponent('light', { type: 'directional', castShadows: true, shadowType: pc.SHADOW_PCF5_32F, shadowResolution: 2048, shadowDistance: 11, numCascades: 1, shadowBias: 0.15, normalOffsetBias: 0.04, shadowIntensity: 0.78, layers: [layer.id] }); sun.setEulerAngles(48, -38, 0); sun.enabled = false; app.root.addChild(sun);
  let cloths = null, C = null, scene = null, up = false, before = null, turn = 0; const dyed = {};
  // the packed colours are as a screen shows them, and the light from above and below is this view's own
  function ours(m) { m.vertexColorGamma = true; m.useFog = false; m.useSkybox = false; if (!m.folk) { m.getShaderChunks(pc.SHADERLANGUAGE_GLSL).set('ambientPS', hemisphere()); m.shaderChunksVersion = '2.24'; } m.update(); return m; }
  const wear = (wears, dye) => dye ? dyed[wears + dye] ||= ours(C.of(wears, dye)) : C[wears];
  const meshOf = d => { const m = new pc.Mesh(device); m.setPositions(d.positions); m.setNormals(d.normals); m.setUvs(0, d.uvs); m.setUvs(1, d.uvs); m.setColors32(d.colors); m.setIndices(d.indices); m.update(); return m; };
  const E = (parent, p = [0, 0, 0], s = 1, r = [0, 0, 0]) => { const e = new pc.Entity(); e.setLocalPosition(...p); e.setLocalEulerAngles(...r); e.setLocalScale(s, s, s); parent.addChild(e); return e; };
  function draw(mi, parent, shade, lit = true) { const e = new pc.Entity(); e.addComponent('render', { meshInstances: [mi], castShadows: shade, receiveShadows: lit, layers: [layer.id] }); parent.addChild(e); return e; }
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), glow = (h, k) => rgb(h).map(x => x ** 2.2 * k), breath = () => new Promise(r => setTimeout(r, 0));

  // one file, hung: its groups, each on whatever carries it
  async function hang(s, bytes, holder, how = {}) {
    const pack = openFar(bytes), small = {}, groups = pack.groups(how), made = [];
    for (const g of groups) { const h = E(g.on >= 0 ? made[g.on].h : holder, how.loose ? [0, 0, 0] : g.at, g.size || 1, g.turn || [0, 0, 0]), q = { h, ...g, beat: how.beat || 0, lids: [], eyes: [] }; q.file = Object.keys(s.files).find(k => s.files[k] === bytes); q.index = made.length; made.push(q); s.groups.push(q);
      for (const p of g.pieces) { const e = draw(new pc.MeshInstance(meshOf(p.mesh()), wear(p.wears)), h, !!p.shade); if (p.part === 'lid') q.lids.push(e); if (p.part === 'eye') { q.eyes.push(e); e.enabled = false; } s.triangles += e.render.meshInstances[0].mesh.primitive[0].count / 3; }
      for (const l of g.lots) { const n = l.spots.length / 16, mi = new pc.MeshInstance(small[l.kind] ||= meshOf(pack.small(l.kind)), wear(l.wears, l.dye)), vb = new pc.VertexBuffer(device, pc.VertexFormat.getDefaultInstancingFormat(device), n, { data: l.spots.buffer }); mi.setInstancing(vb); mi.cull = false; s.buffers.push(vb); draw(mi, h, l.kind === 'grain'); s.triangles += n * small[l.kind].primitive[0].count / 3; }
      await breath(); if (s.dropped) throw new Error('dropped'); }
    return made;
  }
  // the combed wool. It carries its own light, as painted, so nothing is lost in the dark
  async function spread(s, bytes, late) {
    const pic = await createImageBitmap(new Blob([bytes], { type: 'image/webp' })), c = document.createElement('canvas'); c.width = pic.width; c.height = pic.height; c.getContext('2d').drawImage(pic, 0, 0); pic.close?.();
    const t = new pc.Texture(device, { width: c.width, height: c.height, format: pc.PIXELFORMAT_SRGBA8, mipmaps: true, anisotropy: 4, addressU: pc.ADDRESS_MIRRORED_REPEAT, addressV: pc.ADDRESS_MIRRORED_REPEAT }); t.setSource(c); s.picture = t;
    const m = s.wool = new pc.StandardMaterial(); Object.assign(m, { diffuse: new pc.Color(0, 0, 0), specular: new pc.Color(0, 0, 0), useLighting: false, useSkybox: false, useFog: false, useTonemap: false, emissive: late ? new pc.Color(0.42, 0.45, 0.56) : new pc.Color(1, 1, 1), emissiveMap: t }); m.update();
    const h = E(s.e, [0, 0, -BACK], s0), [x0, y0, x1, y1] = SKY, u0 = -TILES, u1 = 1 + TILES, X = u => x0 + (x1 - x0) * u, Y = v => y0 + (y1 - y0) * v, q = new pc.Mesh(device);
    q.setPositions([X(u0), Y(u0), 0, X(u1), Y(u0), 0, X(u1), Y(u1), 0, X(u0), Y(u1), 0]); q.setNormals([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1]); q.setUvs(0, [u0, 1 - u0, u1, 1 - u0, u1, 1 - u1, u0, 1 - u1]); q.setIndices([0, 1, 2, 0, 2, 3]); q.update(); draw(new pc.MeshInstance(q, m), h, false, false); return h;
  }
  function drop() { const s = scene; scene = null; if (!s) return; s.dropped = true; s.e.destroy(); for (const b of s.buffers) b.destroy(); s.picture?.destroy(); s.wool?.destroy(); }

  return {
    get up() { return up; }, get triangles() { return scene ? Math.round(scene.triangles) : 0; }, get camera() { return eye; }, get plan() { return scene?.plan; }, get scene() { return scene; }, sun, layer,
    /** Hang tonight's sky. files: what filesFor() asked for, by name. moon: [how much is lit, waxing]. */
    async hang(plan, season, moon, files) {
      drop(); const s = scene = { e: new pc.Entity('tonight'), groups: [], buffers: [], triangles: 0, t: 0, plan, files }; root.addChild(s.e);
      await cloth.need(FETCHED); if (!C) { cloths = cloth.flat(); C = skyCloths({ pc, app, make: cloths }); for (const m of Object.values(C)) if (m instanceof pc.StandardMaterial) ours(m); } if (s.dropped) throw new Error('dropped');
      const late = plan.asleep, sky = s.sky = await spread(s, files[plan.sky], late); await hang(s, files['far-sewn'], E(sky, [0, 0, 0.12]), { loose: true }); if (late) for (const q of s.groups) q.h.enabled = true;
      await hang(s, files['far-home-' + season], E(s.e), { night: late });
      const near = await hang(s, files['far-' + plan.big], E(s.e, at(BIG[plan.big][0], BIG[plan.big][1]), BIG[plan.big][2] / 262, TURN[plan.big]), { beat: 0.4 }); s.near = near[0]; s.near.doze = 1;
      for (const [i, id] of plan.small.entries()) { const [x, y, r] = late && i ? [702, 660, 35] : SMALL[i], q = await hang(s, files['far-' + id], E(s.e, at(x, y), r * (id === 'saturn' ? 0.86 : 1) / 262, TURN[id]), { beat: 2.3 + i * 1.9, every: 4 }); q[0].doze = 1; }
      if (late) { const k = 0.64, o = E(s.e, [at(652, 246)[0] - (412 - 288) / 100 * k * 100 / 262, at(652, 246)[1] - (864 - 690) / 100 * k * 100 / 262, 0], k * 100 / 262); await hang(s, files['far-moon-asleep'], o, { phase: moon }); await hang(s, files['far-astronaut-asleep'], o, { every: 2 }); }
      else { await hang(s, files['far-moon'], E(s.e), { phase: moon }); await hang(s, files['far-astronaut'], E(s.e)); }
      { const two = files['far-stars-' + plan.mood], P = PAIR[plan.mood]; if (P) { const [[mx, my], u, k, [x, y]] = P, size = k * u / 262, cy = 864, p = at(x, y); await hang(s, two, E(s.e, [p[0] - (mx - 288) / u * size, p[1] - (cy - my) / u * size, 0.1], size), { every: 2 }); }
        else { const o = E(s.e), q = await hang(s, two, o, { every: 2 }); q.forEach((g, i) => { const [, , x, y] = ACROSS[i]; g.at = at(x, y, 0.1); g.size *= 0.52 * 108 / 262; g.h.setLocalPosition(...g.at); g.h.setLocalScale(g.size, g.size, g.size); }); } }
      if (plan.passing === 'comet') { s.pass = E(s.e, at(318, 455, -1.5), 30 / 262); const q = await hang(s, files['far-comet'], s.pass); for (const g of q) { g.at = [0, 0, 0]; } }
      if (plan.passing === 'post') { s.pass = E(s.e, at(572, 628, -1.5), 40 / 262); const q = await hang(s, files['far-post'], s.pass); for (const g of q) { g.at = [0, 0, 0]; } }
      this.live(0, true); return s.triangles;
    },
    drop, jump(t) { if (scene) scene.t = t; },      // for pictures: straight to that many seconds in
    show(on) {
      if (on === up) return; up = on; root.enabled = eye.enabled = sun.enabled = on; camera.enabled = !on;
      if (on) {
        const L = scene?.plan.asleep ? LATE : DAY; before = { exposure: app.scene.exposure }; app.scene.exposure = RIG.exposure; sun.light.color = new pc.Color(...rgb(L.sun)); sun.light.intensity = L.intensity; scope('uSkyLight').setValue(glow(L.sky, L.fill)); scope('uGroundLight').setValue(glow(L.ground, L.fill)); cloth.plain(true); turn = 0;
      } else { app.scene.exposure = before.exposure; cloth.plain(false); before = null; }
    },
    /** far: how far off to stand. The wool is stretched on a wide screen, so its edges never show. */
    look(far) {
      if (scene?.sky) { const half = (far + BACK) * Math.tan(VIEW.fov * RAD / 2), k = Math.max(s0, (half * app.graphicsDevice.width / Math.max(1, app.graphicsDevice.height) + 0.1) / SKY[2], (half + 0.1) / SKY[3]); scene.sky.setLocalScale(k, k, k); }
      eye.setPosition(0, 0, far * K + AWAY); sun.light.shadowDistance = far * K + 2.6;
    },
    /** What's on the screen right now with no buttons over it, as a JPEG. It has to be copied in the same breath as it's drawn. */
    picture: () => new Promise((done, no) => app.once('frameend', () => { try { const from = device.canvas, c = document.createElement('canvas'); c.width = from.width; c.height = from.height; c.getContext('2d').drawImage(from, 0, 0); c.toBlob(b => b ? done(b) : no(new Error('no picture')), 'image/jpeg', 0.92); } catch (err) { no(err); } })),
    /** What moves, as in the room: everything breathes, bobs or sways in its own time. still: faces and company stay, and the drifting stops. */
    live(dt, still) {
      const s = scene; if (!s) return; const t = s.t += still ? 0 : dt;
      const p = still ? 0 : passing(t); if (s.pass) s.pass.enabled = p !== null;
      for (const g of s.groups) { const a = g.at, T = g.turn || [0, 0, 0], b = g.sway || 0, z = g.size || 1, h = g.h;
        if (g.doze === 1) { const w = t + g.beat, k = 1 + 0.010 * Math.sin(w * 1.15); h.setLocalScale(k, k, k); h.setLocalEulerAngles(T[0], T[1] + 2.2 * Math.sin(w * 0.35), T[2] + 1.1 * Math.sin(w * 0.45)); }
        if (g.bob !== undefined) { h.setLocalPosition(a[0], a[1] + 0.028 * b * z * Math.sin(t * 0.9 + g.bob), a[2]); h.setLocalEulerAngles(T[0], T[1] + 2 * b * Math.sin(t * 0.5 + g.bob), T[2] + 2 * b * Math.sin(t * 0.7 + g.bob)); }
        if (g.breathe) { const k = z * (1 + 0.006 * Math.sin(t)); h.setLocalScale(k, k, k); h.setLocalEulerAngles(T[0], 1.6 * Math.sin(t * 0.35), 0.8 * Math.sin(t * 0.42)); } if (g.swing) h.setLocalEulerAngles(g.swing * Math.sin(t * 1.3), 0, 0);
        if (g.idle) h.setLocalEulerAngles(T[0], T[1] + 1.6 * Math.sin(t * 0.22), T[2] + 0.5 * Math.sin(t * 0.31)); if (g.puffing) h.setLocalEulerAngles(0, 6 * Math.sin(t * 0.33), -2.5 * Math.sin(t * 0.55));
        if (g.rush && p !== null) { h.setLocalPosition(a[0] - 0.90 * 24 * p, a[1] + 0.42 * 24 * p + 0.10 * Math.sin(t * 2.2), a[2]); h.setLocalEulerAngles(0, 0, (g.wag ? 1.1 : 2.5) * Math.sin(t * 2.2 + (g.wag ? 0.8 : 0))); }
        if (g.fly && p !== null) { h.setLocalPosition(a[0] + 0.80 * 13 * p, a[1] + 0.60 * 13 * p + 0.03 * Math.sin(t * 1.6), a[2]); h.setLocalEulerAngles(T[0], T[1], T[2] + 1.2 * Math.sin(t * 1.1)); } }
      const open = s.plan.opens && (still || eyeOpen(t)); if (s.near && s.near.open !== open) { s.near.open = open; for (const e of s.near.eyes) e.enabled = open; for (const e of s.near.lids) e.enabled = !open; }
      // nothing here moves fast, so its shadows are drawn afresh one frame in three
      sun.light.shadowUpdateMode = turn++ % 3 ? pc.SHADOWUPDATE_NONE : pc.SHADOWUPDATE_THISFRAME;
    },
  };
}
