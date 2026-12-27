// Stands the Moon Garden in the grass beside the cottage (LM-01, D-144) and works it. Its shapes and cloths are look/moonGarden.js, and where it is and how
// the ground meets it is core/world.js. This decides how much of it to draw: only the pieces in the picture, the finer ones close by, a few little things
// left out from across the garden, and nothing at all over the horizon.
import { moonGardenKit, MOON_GARDEN_CLOTHS } from '../look/moonGarden.js';
import { SIZE, EMPTY } from '../core/moonGarden.js';
import { MOON_GARDEN, RADIUS } from '../core/world.js';
import { v, basisQuat } from '../core/math.js';

export { MOON_GARDEN_CLOTHS };
const SEASONS = ['spring', 'summer', 'autumn', 'winter'];
const MARGIN = 0.12, ACROSS = 12;      // metres: the camera can drift this far before the pieces are sorted again, and past this the smallest things aren't drawn
const FINE = 185;      // points on the screen to a metre: when a piece is drawn bigger than this, it wears its finer shape, as in the look-dev room

export function moonGardenStudio(app, camera, pc, cloth, { layer, shade }) {
  const device = app.graphicsDevice, kit = moonGardenKit(pc), F = MOON_GARDEN.frame, scale = MOON_GARDEN.scale, root = new pc.Entity('the Moon Garden'), q = basisQuat(F.u, F.f);
  root.setPosition(...F.o); root.setRotation(new pc.Quat(...q)); root.setLocalScale(scale, scale, scale); root.enabled = false; app.root.addChild(root);
  const drawn = [], groups = [], pending = new Set(), frustum = new pc.Frustum(), eye = new pc.Vec3(), sorted = new Float32Array(32).fill(NaN), inverse = new pc.Mat4(), view = new pc.Mat4(), box = new pc.BoundingBox(), matrix = new pc.Mat4();
  let model = null, near = 0, far = false, showing = true, time = 0, air = 0, winter = false, night = false, season = 1, dirty = true;
  let dyes, stages = EMPTY, sway = false; const ages = Array(12).fill(9), opening = Array(12).fill(false);

  // ---------- many of one shape ----------
  // Each kind of piece keeps one list of where every one of them is. What the camera can see is copied out of it, and the shadows are thrown by all of it
  function batch(mesh, mat, capacity, shadow = true, part = '') {
    const data = new Float32Array(capacity * 16), proxy = typeof shadow === 'object';
    const target = (shape, unseen, own) => {
      const e = new pc.Entity(part), mi = new pc.MeshInstance(shape, mat), buffer = own ? new Float32Array(data.length) : data, vb = new pc.VertexBuffer(device, pc.VertexFormat.getDefaultInstancingFormat(device), capacity, { usage: pc.BUFFER_DYNAMIC });
      mi.setInstancing(vb); mi.cull = false; mi.visible = false; e.addComponent('render', { meshInstances: [mi], castShadows: unseen, receiveShadows: !unseen, layers: [unseen ? shade.id : layer.id] }); root.addChild(e);
      if (!unseen) drawn.push(mi); return { e, mi, data: buffer, count: 0, upload(n, src = buffer) { mi.visible = n > 0; mi.instancingCount = n; if (n) vb.setData(src.buffer); } };
    };
    const picked = shadow !== 'only' && capacity > 1, base = shadow === 'only' ? null : target(mesh, false, picked), close = picked && mesh.detail ? target(mesh.detail, false, true) : null, caster = shadow ? target(proxy ? shadow : mesh, true, false) : null;
    const bounds = []; let n = 0, count = 0, on = true;
    // the ones in the picture. The nearest wear their finer shape
    const pick = () => {
      let a = 0, b = 0; const all = !(far && mesh.little);
      for (let i = 0; all && i < count; i++) { const s = bounds[i]; if (!frustum.containsSphere(s)) continue; const fine = close && eye.distance(s.center) < near + s.radius, to = fine ? close.data : base.data, at = 16 * (fine ? b++ : a++); for (let j = 0; j < 16; j++) to[at + j] = data[i * 16 + j]; }
      base.upload(a); close?.upload(b);
    };
    if (picked) groups.push(pick);
    const put = m => { data.set(m.data, 16 * n++); };
    put.show = to => { if (to === on) return; on = to; for (const t of [base, close, caster]) if (t) t.e.enabled = to; };
    put.flush = () => {
      count = n; n = 0; caster?.upload(count, data); if (!picked) return base?.upload(count, data);
      for (let i = 0; i < count; i++) { matrix.data.set(data.subarray(i * 16, i * 16 + 16)); box.setFromTransformedAabb(mesh.aabb, matrix); const s = bounds[i] ??= new pc.BoundingSphere(); s.center.copy(box.center); s.radius = box.halfExtents.length() + 0.035 + MARGIN / scale; }
      pending.add(pick);
    };
    return put;
  }

  // ---------- what the camera sees ----------
  // worked out in the garden's own metres, just before each picture is drawn, whoever's holding the camera
  app.on('prerender', () => {
    if (!model || !root.enabled || !camera.camera.layers.includes(layer.id)) return;
    const c = camera.camera, w = camera.getWorldTransform().data, p = c.projectionMatrix, moved = Math.hypot(w[12] - sorted[12], w[13] - sorted[13], w[14] - sorted[14]); let turned = 0; for (let i = 0; i < 12; i++) turned = Math.max(turned, Math.abs(w[i] - sorted[i])); let zoomed = 0; for (let i = 0; i < 16; i++) zoomed = Math.max(zoomed, Math.abs(p.data[i] - sorted[16 + i]));
    if (!(moved < 0.05 && turned < 0.006 && zoomed < 1e-4)) {
      sorted.set(w); sorted.set(p.data, 16); const world = root.getWorldTransform(); view.copy(camera.getWorldTransform()).invert(); frustum.setFromMat4(view.mul2(p, view).mul(world)); inverse.copy(world).invert(); inverse.transformPoint(camera.getPosition(), eye);
      const tall = device.canvas.clientHeight || device.height; near = Math.min(5, (c.horizontalFov ? tall * c.aspectRatio : tall) / (2 * Math.tan(c.fov * Math.PI / 360)) / FINE) / scale; const d = eye.length() * scale; far = d > ACROSS * (far ? 0.95 : 1.05);
      for (const g of groups) pending.add(g);
    }
    for (const g of pending) g(); pending.clear();
  });

  const at = i => { if (!(Number.isInteger(i) && i >= 0 && i < 12)) throw new Error('there are twelve plots, 0 to 11'); return i; };
  return {
    /** recipes: how the cottage made its sage, wood, stone and rose. Made a piece at a time, with a breath between */
    async open(recipes, when) {
      season = Math.max(0, SEASONS.indexOf(when)); winter = when === 'winter'; const breath = () => new Promise(r => requestAnimationFrame(() => setTimeout(r, 0)));
      const dye = kit.dyer(device, cloth.make, recipes); await breath();
      const making = kit.moonGarden({ surface: kit.shaper(device), dye, batch, applyTint: cloth.applyTint }); let made; while (!(made = making.next()).done) await breath();
      made.value.dress(season, night); model = made.value; dirty = true;
    },
    // ---------- for whoever makes the planting (build plan 6.4) ----------
    /** What's in each plot, 0 to 5: moonGarden.js's STAGES, counting from 1. */
    grow(row, colours) { dyes = colours; if (row.length !== 12 || row.some(s => !Number.isInteger(s) || s < 0 || s > 5)) throw new Error('a garden is twelve plots, each 0 to 5'); stages = [...row]; opening.fill(false); ages.fill(9); dirty = true; },
    get stages() { return [...stages]; },
    /** A little air through the flowers, on or off. */
    sway(on) { sway = !!on; },
    /** One plot's bud opens, and stays in bloom. */
    openBud(i, stage = 4) { stages = stages.map((s, k) => (k === at(i) ? stage : s)); opening[i] = true; ages[i] = 0; dirty = true; },
    /** One plot is planted, and its soil settles. */
    settle(i) { stages = stages.map((s, k) => (k === at(i) ? 1 : s)); opening[i] = false; ages[i] = 0; dirty = true; },
    /** late: whether it's night. quiet: motion turned down, so everything keeps still and is already where it was going */
    step(dt, { late = false, quiet = false } = {}) {
      if (!model) return; const c = camera.getPosition(), here = [c.x, c.y, c.z], high = v.len(here), sight = Math.acos(Math.min(1, RADIUS / Math.max(RADIUS, high))) + Math.acos(RADIUS / (RADIUS + SIZE.crest * scale + 0.2)) + (SIZE.outer * scale + 0.2) / RADIUS;
      showing = Math.acos(Math.max(-1, Math.min(1, v.dot(v.norm(here), MOON_GARDEN.n)))) < sight; if (root.enabled !== showing) root.enabled = showing;
      if (late !== night) { night = late; model.dress(season, night); }
      let moving = false; for (let i = 0; i < 12; i++) if (ages[i] < 1.7) { ages[i] = quiet ? 9 : ages[i] + dt; moving = true; if (opening[i] && ages[i] >= 1.65) { opening[i] = false; ages[i] = 9; } }
      const want = sway && !quiet ? 1 : 0, was = air; air = quiet ? 0 : air + Math.max(-dt, Math.min(dt, want - air)); if (!quiet) time += dt;
      if (!showing) { dirty ||= moving || was !== air; return; }
      if (dirty || moving || was !== air || air > 0 && stages.some(s => s > 1) && v.len(v.sub(here, F.o)) < ACROSS) { dirty = false; model.grow(stages, time, ages, opening, air, dyes); }
    },
    get ready() { return !!model; }, get winter() { return winter; },
    /** What the last picture drew of it, without its shadows. */
    get triangles() { return showing && model ? Math.round(drawn.reduce((n, mi) => n + (mi.visible && mi.node.enabled ? mi.mesh.primitive[0].count / 3 * mi.instancingCount : 0), 0)) : 0; },
    get calls() { return showing && model ? drawn.filter(mi => mi.visible && mi.node.enabled).length : 0; },
  };
}
