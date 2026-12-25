// Draws the Nest in the garden (D-101, D-105, D-126): the house Serena approved in the look-dev room, from the same packed file and in the same
// cloths. The numbers here are the room's (experiments/lookdev-room/nest-in-room.js), so change both or neither. Where it stands and how
// the ground meets it is core/world.js, and what each moment shows is core/nest.js. Nothing indoors is ever drawn: behind the curtain
// there's only a warm glow, and behind the linen, at most one shadow.
import { openNest, weightAt } from '../look/nestPack.js';
import { NEST, HILL, RADIUS, dist, groundFrame } from '../core/world.js';
import { MOMENTS, STEP, BOULDERS, ARMCHAIRS, ground, roomGround } from '../core/nest.js';
import { v, basisQuat } from '../core/math.js';

const RAD = Math.PI / 180, TAU = Math.PI * 2, mix = (a, b, t) => a + (b - a) * t, ease = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const DOOR = { at: 14, wide: 0.95, high: 1.8 }, WINDOW = { at: -27, up: 1.22 }, SMOKE = [1.30, 4.46, -0.62], TOP = 4.5;
export const CLOTHS = ['MAT_YARN_BRAID', 'MAT_FELT_BODY', 'MAT_WOOD_PAINTED', 'MAT_WICKER_REED', 'MAT_METAL_MUTED', 'MAT_PLASTER_CLAY', 'MAT_MOSS_TERRAIN', 'MAT_FABRIC_WOVEN', 'MAT_KNIT_CHUNK'];

// ---------- the small pictures drawn here: each a loose hand's idea of a surface ----------
// the wool's own specks, ochre and honey, like flecks of dyed fibre caught in the felt
const specks = (g, n) => { const r = seeded(77); g.fillStyle = '#fff'; g.fillRect(0, 0, n, n); for (let i = 0; i < 210; i++) { const x = r() * n, y = r() * n, w = n * (0.003 + 0.010 * r() ** 2.5), k = 0.30 + 0.50 * r(); g.fillStyle = `rgba(${r() < 0.75 ? '240,176,84' : '226,146,72'},${k * 0.45})`; for (const [a, b] of [[0, 0], [n, 0], [-n, 0], [0, n], [0, -n]]) for (const q of [1.5, 1.1, 0.7]) { g.beginPath(); g.ellipse(x + a, y + b, w * q * (0.8 + 0.5 * r()), w * q, r() * 3, 0, 7); g.fill(); } } };
// yarn, close to: thousands of short fibres, some dark and some straw, all lying the way the plies run
const wool = (g, n) => { const r = seeded(31); g.fillStyle = '#e2d6c8'; g.fillRect(0, 0, n, n); g.lineCap = 'round'; for (let i = 0; i < 9000; i++) { const x = r() * n, y = r() * n, l = n * (0.03 + 0.09 * r()), a = (45 + 26 * (r() - 0.5)) * RAD, k = r(); g.strokeStyle = k < 0.42 ? `rgba(120,82,56,${0.14 + 0.30 * r()})` : k < 0.86 ? `rgba(255,240,214,${0.2 + 0.4 * r()})` : `rgba(255,248,226,${0.2 + 0.5 * r()})`; g.lineWidth = n * (0.0010 + 0.0022 * r()); for (const [u, w] of [[0, 0], [n, 0], [-n, 0], [0, n], [0, -n]]) { if (x + u > n * 1.1 || x + u < -n * 0.1 || y + w > n * 1.1 || y + w < -n * 0.1) continue; g.beginPath(); g.moveTo(x + u, y + w); g.lineTo(x + u + Math.cos(a) * l, y + w + Math.sin(a) * l); g.stroke(); } } };
// wood: long streaks and a few dark pores along the grain. stone: grit and lichen. gauze: a loose open weave
const streaks = (g, n) => { const r = seeded(8); g.fillStyle = '#f0e6da'; g.fillRect(0, 0, n, n); for (let i = 0; i < 900; i++) { const y = r() * n, x = r() * n, l = n * (0.10 + 0.5 * r()), k = r(); g.fillStyle = k < 0.6 ? `rgba(96,52,22,${0.05 + 0.20 * r()})` : k < 0.9 ? `rgba(255,246,226,${0.1 + 0.25 * r()})` : `rgba(58,28,12,${0.25 + 0.3 * r()})`; const h = n * (k < 0.9 ? 0.002 + 0.007 * r() : 0.002), w = k < 0.9 ? l : l * 0.15; for (const u of [0, -n]) { g.beginPath(); g.ellipse(x + u + w / 2, y + h, w / 2, h, 0, 0, 7); g.fill(); } } };
const grit = (g, n) => { const r = seeded(4); g.fillStyle = '#d9d3ca'; g.fillRect(0, 0, n, n); for (let i = 0; i < 5200; i++) { const x = r() * n, y = r() * n, w = n * (0.0015 + (r() < 0.05 ? 0.022 : 0.006) * r()), k = r(); g.fillStyle = k < 0.45 ? `rgba(92,80,70,${0.08 + 0.3 * r()})` : k < 0.92 ? `rgba(255,250,238,${0.1 + 0.4 * r()})` : `rgba(160,164,96,${0.1 + 0.3 * r()})`; g.beginPath(); g.ellipse(x, y, w * 1.4, w, r() * 3, 0, 7); g.fill(); } };
const gauze = (g, n) => { const r = seeded(6); g.fillStyle = '#cdb698'; g.fillRect(0, 0, n, n); for (const down of [0, 1]) for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,248,234,${0.5 + 0.45 * r()})`; const at = (i + 0.2 * r()) / 40 * n, w = n / 40 * (0.45 + 0.25 * r()); down ? g.fillRect(at, 0, w, n) : g.fillRect(0, at, n, w); } };
/** The lit linen: honey light and, only when she's in on her own, one soft shadow with two buns and a book. The room's picture, line for line. */
function glowPicture(g, n, shadow) {
  const c = n / 2, q = g.createRadialGradient(c, c * 1.05, 0, c, c, c); q.addColorStop(0, '#ffe9a6'); q.addColorStop(0.55, '#fbca66'); q.addColorStop(1, '#c97c28'); g.fillStyle = q; g.fillRect(0, 0, n, n);
  if (shadow) { const small = document.createElement('canvas'), k = small.width = small.height = 96, s = small.getContext('2d'), o = (x, y, rx, ry, t = 0) => { s.beginPath(); s.ellipse(x * k, y * k, rx * k, ry * k, t, 0, TAU); s.fill(); }; s.fillStyle = 'rgb(122,66,24)'; o(0.47, 0.50, 0.125, 0.128, 0.2); o(0.345, 0.415, 0.078, 0.070, -0.4); o(0.575, 0.375, 0.078, 0.070, 0.5); o(0.44, 0.83, 0.205, 0.225); o(0.50, 0.65, 0.07, 0.07); s.beginPath(); [[0.52, 0.80], [0.555, 0.655], [0.67, 0.725], [0.80, 0.625], [0.80, 0.775], [0.67, 0.865]].forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x * k, y * k)); s.closePath(); s.fill(); g.imageSmoothingQuality = 'high'; g.globalAlpha = 0.72; g.drawImage(small, 0, 0, n, n); g.globalAlpha = 1; }
  for (let x = 0; x < n; x++) { const u = (x / n - 0.5) * 0.98, f = Math.sin(u * 36 + 0.8 * Math.sin(u * 9)) * 0.5 + 0.5; g.fillStyle = `rgba(120,62,12,${(0.26 * (1 - f)).toFixed(3)})`; g.fillRect(x, 0, 1, n); } g.fillStyle = 'rgba(130,74,20,.10)'; for (let k = 0; k < n; k += 4) { g.fillRect(k, 0, 1, n); g.fillRect(0, k, n, 1); }
}

const FORK = [0.055, 1.36, 0.31];      // where the telescope's tube is held, in its own metres
// cloth: render/cloth.js. layer: the one the house is drawn in, with the land's sun on it. shade: the layer that throws shadows and is never drawn.
// air: the everyday layer, where smoke and rain go so they pass in front of people as well
export function nestStudio(app, camera, pc, cloth, { layer, shade, air }) {
  const device = app.graphicsDevice, make = cloth.make, root = new pc.Entity('the Nest'), house = new pc.Entity('house'), F = NEST.frame, q = basisQuat(F.u, F.f), turn = new pc.Quat(q[0], q[1], q[2], q[3]);
  root.setPosition(...F.o); root.setRotation(turn); app.root.addChild(root); root.addChild(house); house.setLocalPosition(0, STEP, 0);
  const tiers = [], chairs = [], wanted = [], smoke = [], ends = [], C = {}, middle = v.add(F.o, v.mul(F.u, 1.9)); let pack, season = 'summer', now = null, level = 3, seen = true, strands = 0, open = 0, sheets = null, lastGlow = -1, wet = null, showing = true;
  const E = (name, parent = house, at = [0, 0, 0], deg = 0) => { const e = new pc.Entity(name); e.setLocalPosition(...at); e.setLocalEulerAngles(0, deg, 0); parent.addChild(e); return e; };
  const meshOf = d => { const m = new pc.Mesh(device); m.setPositions(d.positions); m.setNormals(d.normals); m.setUvs(0, d.uvs); m.setUvs(1, d.uvs); m.setColors32(d.colors); m.setIndices(d.indices); m.update(); return m; };
  const draw = (mi, parent, on = layer, casts = false) => { const e = new pc.Entity(); e.addComponent('render', { meshInstances: [mi], castShadows: casts, receiveShadows: !casts, layers: [on.id] }); parent.addChild(e); return e; };
  // One piece of the house in its four weights. A weight is made the first time it's wanted, one piece a frame, and the nearest one that's
  // ready is drawn until then
  function piece(get, material, parent = house, { shadow = get, cast = 2, seen = true } = {}) {
    const e = E('piece', parent), lods = [], t = { e, lods, want: level,
      set(far) { t.want = far; if (lods[far] === undefined && !wanted.some(([p, k]) => p === t && k === far)) wanted.push([t, far]); t.show(); },
      build(far) { if (lods[far] !== undefined) return; const d = get(far); lods[far] = d ? draw(new pc.MeshInstance(meshOf(d), material), e) : null; t.show(); },
      show() { const k = lods[t.want] !== undefined ? t.want : [t.want + 1, t.want + 2, t.want + 3, t.want - 1, t.want - 2, t.want - 3].find(i => lods[i] !== undefined); lods.forEach((o, i) => { if (o) o.enabled = i === k; }); t.onshow?.(k); } };
    if (cast !== false) { const d = shadow(cast); if (d) draw(new pc.MeshInstance(meshOf(d), material), e, shade, true); }
    if (seen) { t.build(level); tiers.push(t); } return t;
  }
  const part = (name, material, parent, o) => piece(far => pack.part(name, far), material, parent, o), plain = { cast: false }, both = m => { m.cull = pc.CULLFACE_NONE; m.update(); return m; };
  const picture = (n, paint, wrap) => { const c = document.createElement('canvas'); c.width = c.height = n; paint(c.getContext('2d'), n); const edge = wrap ? pc.ADDRESS_REPEAT : pc.ADDRESS_CLAMP_TO_EDGE, t = new pc.Texture(device, { width: n, height: n, format: pc.PIXELFORMAT_SRGBA8, mipmaps: true, anisotropy: 4, addressU: edge, addressV: edge }); t.setSource(c); return t; };
  // light of its own: the felt cloths can't glow, so these are plain. A little less green than in the room, because the garden turns amber to lemon
  const lamp = (map, k, extra = {}) => { const m = new pc.StandardMaterial(); m.diffuse = new pc.Color(0, 0, 0); m.useMetalness = true; m.metalness = 0; m.gloss = 0.1; m.emissive = new pc.Color(1, 0.93, 0.93); m.emissiveIntensity = k; m.emissiveMap = map; Object.assign(m, extra); m.update(); return m; };
  const airy = o => { const m = new pc.StandardMaterial(); Object.assign(m, { useLighting: false, useSkybox: false, useFog: false, diffuse: new pc.Color(0, 0, 0), depthWrite: false, cull: pc.CULLFACE_NONE, blendType: pc.BLEND_NORMAL, ...o }); m.blendState = new pc.BlendState(true, pc.BLENDEQUATION_ADD, pc.BLENDMODE_SRC_ALPHA, pc.BLENDMODE_ONE_MINUS_SRC_ALPHA, pc.BLENDEQUATION_ADD, pc.BLENDMODE_ONE, pc.BLENDMODE_ONE_MINUS_SRC_ALPHA); m.update(); return m; };
  const front = (deg, r, y = 0) => E('front', house, [Math.sin(deg * RAD) * r, y, Math.cos(deg * RAD) * r], deg);
  const paint = (map, k) => ({ paint: { map, tiling: new pc.Vec2(k, k) } }), V = { color: '#fdfdfd', vertexColor: true };

  // The packed flowers and leaves were stood on the room's bank. Here they move to the ground under them, and stay off her lamp, her telescope and the way to the door
  const things = ['lamp', 'telescope', 'herSpot', 'chair'].map(k => NEST.local(HILL.at(...HILL[k])));
  const floor = (x, z) => ground(x, z, Math.sqrt(RADIUS * RADIUS - x * x - z * z) - v.dot(F.o, F.u));
  function settle(x, y, z) {
    const r = Math.hypot(x, z); if (r < 2.35 || y > roomGround(x, z) + 0.3) return 0;
    if (things.some(([a, b]) => Math.hypot(a - x, b - z) < 0.5) || z > 2.4 && Math.abs(x - 0.4) < 0.7) return null;
    return floor(x, z) - roomGround(x, z);
  }

  // built in steps, with a breath between them, so a phone isn't held up in the middle of somebody's walk
  async function build(bytes, stone, brass) {
    pack = openNest(bytes); const breath = () => new Promise(r => setTimeout(r, 0)), P = {};
    for (const [k, n, f] of [['wood', 512, streaks], ['yarn', 1024, wool], ['wall', 1024, specks], ['stone', 512, grit], ['linen', 512, gauze]]) { P[k] = picture(n, f, true); await breath(); }
    Object.assign(C, {
      yarn: make('MAT_YARN_BRAID', { color: '#bd8a60', vertexColor: true, tile: 1.55, snow: 0.45, ...paint(P.yarn, 1.55) }), fibre: both(make('MAT_FELT_BODY', { color: '#cf9f6c', vertexColor: true, fleck: 0, snow: 0, fuzz: 0.8 })), strand: make('MAT_YARN_BRAID', { ...V, tile: 9, snow: 0 }),
      wall: make('MAT_FELT_BODY', { color: '#ffe5b8', vertexColor: true, tile: 2.4, fleck: 0.40, snow: 0, ...paint(P.wall, 1) }), willow: make('MAT_WOOD_PAINTED', { ...V, tile: 2.4, capped: true, snow: 0.35, ...paint(P.wood, 2.2) }), wicker: both(make('MAT_WICKER_REED', { color: '#8d5f36', vertexColor: true, snow: 0 })),
      wood: make('MAT_WOOD_PAINTED', { ...V, tile: 1.8, capped: true, snow: 0.5, ...paint(P.wood, 1.3) }), door: make('MAT_WOOD_PAINTED', { ...V, tile: 2, capped: true, snow: 0 }), brass: make('MAT_METAL_MUTED', { ...V, tile: 2, snow: 0 }), tin: make('MAT_METAL_MUTED', { ...V, tile: 1.6, snow: 0.4 }),
      stone: make('MAT_PLASTER_CLAY', { ...V, tile: 1.4, capped: true, snow: 0.30, ...paint(P.stone, 1.1) }), moss: make('MAT_MOSS_TERRAIN', { ...V, tile: 6, fuzz: 0.4, snow: 0.5 }), felt: both(make('MAT_FELT_BODY', { ...V, tile: 4, fuzz: 0.22, fleck: 0.3, capped: true, snow: 0.5 })), slipper: make('MAT_FELT_BODY', { ...V, tile: 4, fleck: 0.9, capped: true, snow: 0.62 }), boot: make('MAT_FELT_BODY', { ...V, tile: 6, fleck: 0.6, snow: 0 }),
      linen: both(make('MAT_FABRIC_WOVEN', { color: '#f6dcb8', vertexColor: true, tile: 5, snow: 0, ...paint(P.linen, 2.6) })), curtain: both(make('MAT_KNIT_CHUNK', { color: '#a985b4', vertexColor: true, tile: 3.4, snow: 0 })), snow: both(make('MAT_FELT_BODY', { ...V, tile: 9, fuzz: 0.30, fleck: 0, snow: 0 })),
    }); C.yarn.bumpiness = 1.25; C.yarn.update();
    part('shade', C.wall, house, { seen: false }); await breath();
    for (const [name, m] of [['yarn', C.yarn], ['wall', C.wall], ['willow', C.willow], ['wicker', C.wicker], ['wood', C.wood], ['tin', C.tin], ['hers', C.strand], ['slipper', C.slipper], ['slipperWool', C.felt]]) part(name, m, house, plain);
    part('stone', C.stone, root, plain); if (season !== 'winter') { piece(far => pack.edge(far), C.moss, root, plain); await breath(); piece(far => pack.dressing(season, far, '', settle), C.felt, root, { shadow: far => pack.dressing(season, far, 'ivy') }); }
    else part('snow', C.snow, house);
    await breath();
    // loose fibres on the roof: the ones on top go under the snow
    { const e = E('loose fibres'), lods = [], t = { set(far) { t.want = far; if (lods[far] === undefined && !wanted.some(([p, k]) => p === t && k === far)) wanted.push([t, far]); t.show(); }, show() { lods.forEach((o, i) => { if (o) o.enabled = i === t.want; }); },
      build(far) { if (lods[far] !== undefined) return; const f = pack.fibres(far); if (!f) { lods[far] = null; return; } const mi = new pc.MeshInstance(meshOf(f.shape), C.fibre), n = season === 'winter' ? f.under : f.spots.length / 16; mi.setInstancing(new pc.VertexBuffer(device, pc.VertexFormat.getDefaultInstancingFormat(device), n, { data: new Float32Array(f.spots.slice(0, n * 16)).buffer })); mi.cull = false; lods[far] = draw(mi, e); t.show(); } }; tiers.push(t); t.set(level); }
    // the round window: plain linen, the glow, and the glow with her shadow
    const win = front(WINDOW.at, 2.115, WINDOW.up), pane = E('pane', win, [0, 0, -0.10]), fit = { emissiveMapTiling: new pc.Vec2(1 / 1.127, -1 / 0.98), emissiveMapOffset: new pc.Vec2(0.5, 0.5 + 1 / 0.98), cull: pc.CULLFACE_NONE };
    C.panes = { linen: part('linen', C.linen, pane, plain), lit: part('linen', lamp(picture(512, (g, k) => glowPicture(g, k, false)), 1.25, fit), pane, plain), reading: part('linen', lamp(picture(512, (g, k) => glowPicture(g, k, true)), 1.25, fit), pane, plain) };
    const way = front(DOOR.at, 2.10); C.hinge = E('hinge', way, [-DOOR.wide / 2, 0, -0.03]); part('door', C.door, C.hinge); part('brass', C.brass, C.hinge, plain);
    C.inside = E('behind the door', way); C.drape = E('curtain', C.inside, [DOOR.wide / 2, 0, -0.17]); part('curtain', C.curtain, E('hung', C.drape, [-DOOR.wide / 2, 0, 0]), plain);
    { const w = DOOR.wide / 2 + 0.04, h = DOOR.high + 0.08, m = new pc.Mesh(device); m.setPositions([-w, 0, 0, w, 0, 0, w, h, 0, -w, h, 0]); m.setNormals([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1]); m.setUvs(0, [0, 1, 1, 1, 1, 0, 0, 0]); m.setIndices([0, 1, 2, 0, 2, 3]); m.update(); draw(new pc.MeshInstance(m, lamp(picture(64, (g, n) => { const l = g.createLinearGradient(0, 0, 0, n); l.addColorStop(0, '#f0a746'); l.addColorStop(0.5, '#ffd98a'); l.addColorStop(1, '#e8963c'); g.fillStyle = l; g.fillRect(0, 0, n, n); }), 1.3)), C.inside).setLocalPosition(0, 0, -0.32); }
    await breath();
    // the stones: one shape, drawn once for all of them
    { const url = URL.createObjectURL(new Blob([stone], { type: 'model/gltf-binary' })), asset = new pc.Asset('boulder', 'container', { url, filename: 'boulder.glb' }); app.assets.add(asset); await new Promise((ok, no) => { asset.ready(ok); asset.on('error', no); app.assets.load(asset); }); URL.revokeObjectURL(url);
      const one = asset.resource.instantiateRenderEntity(), mi = one.findComponents('render')[0].meshInstances[0], own = mi.node.getWorldTransform().clone(), M = new pc.Mat4(), Q = new pc.Quat(), many = []; for (const [x, z, k, t] of BOULDERS) { Q.setFromEulerAngles(0, t, 0); M.setTRS(new pc.Vec3(x, floor(x, z) - 0.03 * k, z), Q, new pc.Vec3(k, k, k)); many.push(...M.mul(own).data); }
      const all = () => { const m = new pc.MeshInstance(mi.mesh, make('MAT_FELT_BODY', { color: '#dcf4e4', fleck: 0, fuzz: 0.4, capped: true, snow: 1, paint: { map: mi.material.diffuseMap } })); m.setInstancing(new pc.VertexBuffer(device, pc.VertexFormat.getDefaultInstancingFormat(device), BOULDERS.length, { data: new Float32Array(many).buffer })); m.cull = false; return m; }; draw(all(), root); draw(all(), root, shade, true); one.destroy(); }
    // her armchairs, out on the hill. They have a weight of their own and stay when the house is over the horizon
    for (const [id, back, [x, y, z]] of ARMCHAIRS) { const at = groundFrame(HILL.frame, HILL[id][0], HILL[id][1] + back), q = basisQuat(at.u, v.mul(at.f, -1)), e = new pc.Entity(id); app.root.addChild(e); e.setPosition(...at.o); e.setRotation(q[0], q[1], q[2], q[3]); e.setLocalScale(x, y, z); const t = part('chair', C.wood, e); tiers.splice(tiers.indexOf(t), 1); chairs.push({ e, ts: [t], at: v.add(at.o, v.mul(at.u, 0.4)), n: at.u, level: 3 }); await breath(); }
    // her telescope, painted from her own sheet. Its tube tips about the fork as she turns the knob
    { const at = groundFrame(HILL.frame, ...HILL.telescope), q = basisQuat(at.u, at.f), e = new pc.Entity('telescope'), img = await createImageBitmap(new Blob([brass], { type: 'image/jpeg' })), map = new pc.Texture(device, { width: img.width, height: img.height, format: pc.PIXELFORMAT_SRGBA8, mipmaps: true, anisotropy: 4 }); map.setSource(img);
      app.root.addChild(e); e.setPosition(...at.o); e.setRotation(q[0], q[1], q[2], q[3]); C.tip = E('tube', e, FORK); const metal = make('MAT_METAL_MUTED', { color: '#fdfdfd', tile: 2, snow: 0, paint: { map } }); metal.metalness = 0.12; metal.diffuse = new pc.Color(1.32, 1.35, 1.45); metal.update();   // the garden has nothing for brass to mirror, so real metal goes brown. The gold is in the painting
      const wood = make('MAT_WOOD_PAINTED', { color: '#fdfdfd', tile: 1.8, capped: true, snow: 0.5, paint: { map } }); wood.diffuse = new pc.Color(1.18, 1.19, 1.28); wood.update();
      const ts = [part('scopeWood', wood, e), part('scopeBrass', metal, e), part('scopeTube', metal, E('held', C.tip, FORK.map(x => -x)))];
      for (const t of ts) tiers.splice(tiers.indexOf(t), 1); chairs.push({ e, ts, at: v.add(at.o, v.mul(at.u, 1)), n: at.u, level: 3 }); await breath(); }
    C.boots = E('boots'); part('boot', C.boot, C.boots); part('bootStitches', C.strand, C.boots, plain); part('bootWool', C.felt, C.boots, plain);
    // Strands go in one at a time, in the order they're given, and nothing here takes one out. It's one piece with every strand in it, and only the first few are drawn
    C.strands = piece(far => { const d = pack.strands(far); ends[far] = d.ends; return d; }, C.strand, house, plain); C.strands.onshow = far => { const mi = C.strands.lods[far]?.render.meshInstances[0]; if (mi) mi.mesh.primitive[0].count = strands ? ends[far][strands - 1] : 0; C.strands.e.enabled = strands > 0; };
    const flame = (parent, at, range) => { const l = new pc.Entity('light'); l.addComponent('light', { type: 'omni', color: new pc.Color(1, 0.70, 0.34), intensity: 0.35, range, falloffMode: pc.LIGHTFALLOFF_LINEAR, castShadows: false, layers: [layer.id] }); l.setLocalPosition(...at); parent.addChild(l); return l; }; C.glow = flame(win, [0, -0.1, 0.62], 2.5); C.spill = flame(way, [-0.25, 1.0, 0.38], 2.0);
    C.breath = airy({ emissive: new pc.Color(0.8, 0.82, 0.92), opacity: 0.5, opacityMapChannel: 'a', opacityMap: picture(64, (g, n) => { const l = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); l.addColorStop(0, 'rgba(255,255,255,.55)'); l.addColorStop(0.5, 'rgba(255,255,255,.22)'); l.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = l; g.fillRect(0, 0, n, n); }) }); C.smoke = E('smoke');
    for (let i = 0; i < 22; i++) { const e = new pc.Entity('puff'); e.addComponent('render', { type: 'plane', material: C.breath, castShadows: false, receiveShadows: false, layers: [air.id] }); C.smoke.addChild(e); smoke.push({ e, t: i / 22 }); }
  }
  // rain in threads, or snow in little pats, over the top of the hill: two still sheets that take turns falling
  function weather() {
    const cold = season === 'winter', r = seeded(9), pos = [], idx = [], N = cold ? 1100 : 1300, high = cold ? 6 : 5, box = () => [(r() - 0.5) * 17, r() * high, r() * 13 - 4];
    for (let i = 0; i < N; i++) { const [x, y, z] = box(); if (!cold) { const l = 0.10 + r() * 0.12; pos.push(x, y, z, x + 0.012, y + l, z); continue; } const s = 0.009 + 0.011 * r() ** 2, f = pos.length / 3; for (let j = 0; j < 12; j++) { const up = j ? j === 11 ? -1 : j < 6 ? 0.447 : -0.447 : 1, a = (j - 1) % 5 * 1.2566 + (j > 5 ? 0.628 : 0), w = Math.sqrt(1 - up * up); pos.push(x + Math.cos(a) * w * s, y + up * s, z + Math.sin(a) * w * s); } for (let k = 0; k < 5; k++) { const a = 1 + k, b = 1 + (k + 1) % 5, c = 6 + k, e = 6 + (k + 1) % 5; for (const t of [[0, b, a], [a, b, c], [b, e, c], [11, c, e]]) idx.push(...t.map(q => f + q)); } }
    const m = new pc.Mesh(device); m.setPositions(pos); if (cold) m.setIndices(idx); m.update(cold ? pc.PRIMITIVE_TRIANGLES : pc.PRIMITIVE_LINES); const mat = airy({ emissive: cold ? new pc.Color(0.97, 0.97, 1) : new pc.Color(0.85, 0.88, 1), opacity: cold ? 0.95 : 0.3 }), e = E('weather', root, [0, -0.6, 0]);
    sheets = { e, high, rate: cold ? 0.34 : 5.5, two: [0, high].map(y => { const s = draw(new pc.MeshInstance(m, mat), e, air); s.render.receiveShadows = false; s.setLocalPosition(0, y, 0); return s; }) };
  }
  function set(name, n, quiet) {
    const s = MOMENTS[name] || MOMENTS.out, key = name + n; if (key === now) return; const first = now === null; now = key; strands = n; C.state = s; C.strands.show(); if (first || quiet) open = s.open ? 1 : 0;
    for (const k in C.panes) C.panes[k].e.enabled = k === (!s.lit ? 'linen' : s.shadow ? 'reading' : 'lit'); C.glow.enabled = !!s.lit; C.spill.enabled = !!s.open; C.smoke.enabled = !!s.smoke; C.boots.enabled = !!s.boots;
    if (s.weather && !sheets) weather(); if (sheets) sheets.e.enabled = !!s.weather; const damp = s.weather && season !== 'winter' ? 1 : 0; if (damp !== wet) { wet = damp; cloth.wet(damp); }
  }
  let made = false;
  return {
    /** bytes, stone and brass: nest.bin, boulder.glb and telescope.jpg, in assets/nest/garden. The cloths have to be here already (CLOTHS) */
    async open(bytes, stone, brass, when) { season = when; await build(bytes, stone, brass); made = true; }, get ready() { return made && !wanted.length; },
    /** moment: one of core/nest.js's MOMENTS. strands: how many have been given. glow: how bright the garden's lamps are, which says how late it is */
    step(dt, { moment = 'out', strands: n = 0, glow = 0.25, tilt = 0, quiet = false }) {
      if (!made) return; set(moment, n, quiet); C.tip.setLocalEulerAngles(-tilt / RAD, tilt * 2 / RAD, 0);
      const c = camera.getPosition(), eye = [c.x, c.y, c.z], far = v.len(v.sub(eye, middle)), high = v.len(eye), down = Math.acos(Math.min(1, RADIUS / Math.max(RADIUS, high))), under = down + Math.acos(RADIUS / (RADIUS + TOP + 0.2)) + 0.36, cam = camera.camera, fov = cam.horizontalFov ? 2 / RAD * Math.atan(Math.tan(cam.fov * RAD / 2) / cam.aspectRatio) : cam.fov;      // over the horizon, nothing of it is drawn
      for (const c of chairs) { const see = dist(v.norm(eye), c.n) < (down + 0.62) * RADIUS; if (c.e.enabled !== see) c.e.enabled = see; const k = see ? weightAt(v.len(v.sub(eye, c.at)), fov, c.level) : c.level; if (k !== c.level) { c.level = k; for (const t of c.ts) t.set(k); } }
      if (wanted.length) { const [t, k] = wanted.shift(); t.build(k); }
      const inSight = dist(v.norm(eye), NEST.n) < under * RADIUS; if (inSight !== showing) { showing = inSight; root.enabled = inSight; } if (!inSight) return;
      const next = weightAt(far, fov, level); if (next !== level) { level = next; wanted.splice(0, wanted.length, ...wanted.filter(([t]) => chairs.some(c => c.ts.includes(t)))); for (const t of tiers) t.set(level); }
      const s = C.state, late = ease(0.6, 1.15, glow); if (Math.abs(late - lastGlow) > 0.01) { lastGlow = late; C.glow.light.intensity = mix(0.35, 0.60, late); C.breath.emissive = new pc.Color(mix(0.72, 0.42, late), mix(0.75, 0.46, late), mix(0.84, 0.66, late)); C.breath.update(); }
      const want = s.open ? 1 : 0; open = quiet ? want : open + Math.max(-dt * 0.8, Math.min(dt * 0.8, want - open)); C.hinge.setLocalEulerAngles(0, 97 * ease(0, 0.8, open), 0); C.inside.enabled = open > 0.01; C.drape.setLocalScale(mix(0.22, 1, ease(0.55, 1, open)), 1, 1);
      if (sheets?.e.enabled && !quiet) for (const [i, e] of sheets.two.entries()) { let y = e.getLocalPosition().y - dt * sheets.rate; if (y < -sheets.high) y += sheets.high * 2; e.setLocalPosition(sheets.rate < 1 ? Math.sin(y * 1.1 + i) * 0.12 : 0, y, 0); }
      // smoke climbs slowly and wanders. With motion turned down it hangs still
      if (C.smoke.enabled) { const r = camera.getRotation(); for (const p of smoke) { if (!quiet) p.t = (p.t + dt / 11) % 1; const t = p.t, k = 0.15 + 0.34 * t, a = 7.5 * t; p.e.setLocalPosition(SMOKE[0] + 0.17 * ease(0, 0.4, t) * Math.sin(a) + 0.22 * t * t, SMOKE[1] - 0.06 + 1.35 * t, SMOKE[2]); p.e.setLocalScale(k, k, k); p.e.setRotation(r); p.e.rotateLocal(90, 0, 0); p.e.render.meshInstances[0].setParameter('material_opacity', 0.52 * ease(0, 0.10, t) * (1 - ease(0.35, 1, t))); } }
    },
    get level() { return level; },
    get triangles() { let n = 0; if (made && root.enabled) for (const r of root.findComponents('render')) if (r.enabled && r.entity.enabled && !r.layers.includes(shade.id)) for (const mi of r.meshInstances) if (mi.visible) n += mi.mesh.primitive[0].count / 3 * (mi.instancingCount || 1); return Math.round(n); },
  };
}
