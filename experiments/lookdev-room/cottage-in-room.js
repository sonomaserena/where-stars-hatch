// Draws the player's cottage from cottage.js in the look-dev room: its lawn, its cloths, its light, and what each season and each
// state changes. Nothing here is packed for the garden yet. That comes after Serena has passed it on her phone.
//
// It's in three groups that come apart, as on page 1's lift-off roof: `roof` lifts, `front` (the curved wall with the door and the two
// windows) goes away, and `base` stays. Seasonal growth hangs on whichever of the three it grows from.
import * as C from './cottage.js';
import * as In from './cottage-inside.js';
import * as Th from './cottage-things.js';
import { MOODS } from './nest-in-room.js';
import { nature } from './nature.js';

const RAD = Math.PI / 180, mix = (a, b, t) => a + (b - a) * t, clamp = x => Math.min(1, Math.max(0, x)), ease = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, lin = h => [1, 3, 5].map(i => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2), seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const UP = C.SIZE.step, BANDS = [-30, -8, -4, -2, -1, 0, 1, 2, 3, 5, 8, 14, 30, 60, 90];      // the sky's stripes, closest together where the eye rests
// page 3's twilight is a soft lavender, much lighter than the Nest's dusk
const TWILIGHT = { sun: '#d9b4d6', intensity: 0.62, sky: '#a99ad6', ground: '#a88a94', fill: 0.66, fog: '#b79fc0', top: '#6a5aa6', low: '#cfa9c4' };
const moodOf = (state, season) => C.STATES[state].mood === 'dusk' ? TWILIGHT : MOODS[season === 'winter' ? 'frost' : 'day'];
/** The ground: level round the house and down the path, then rolling away. */
export const lawn = (x, z) => { const r = Math.hypot(x, z); return -0.005 * Math.max(0, r - 7) ** 2 + 0.12 * ease(6, 10, r) * Math.sin(x * 0.45 + 1) * Math.cos(z * 0.38); };
/** Where the two of them stand to be measured: the doll by the door, Mrs. Birdsong on the lower step. */
export const STOOP = { doll: [-0.62, UP, 4.12, 6], guest: [0.42, UP - 0.20, 4.80, -4] };
/** And in the loft, at the rail, where ARC-001-interior-r01 stands her. */
export const ALOFT = [-0.55, UP + In.LOFT.deck, In.LOFT.edge - 0.42, 4];
/** Which way the Starpost faces, and how far its door and its flag go. */
export const MAIL = { turn: -16, door: 110, flag: -90 };

export function cottage({ pc, app, make, sun, load }) {
  const plain = { shade: false }, device = app.graphicsDevice, root = new pc.Entity('the cottage'); root.enabled = false; app.root.addChild(root);
  const grow = nature({ pc, app, make, hill: lawn }), { mesh, put } = grow, G = {}, seasons = {}, smoke = []; let built = false, now = {}, open = 0, lift = 0, mail = { flag: 0, door: 0 }, ajar = 0, peek = 0, clock = 0, sculpt = null, fetched = null;
  // a layer the camera never draws and the sun does, so the roof and wall cast their shadow from something plain
  const shade = new pc.Layer({ name: 'the cottage’s shadow' }); app.scene.layers.push(shade); sun.light.layers = [...sun.light.layers, shade.id];
  const E = (name, parent = root, at = [0, 0, 0]) => { const e = new pc.Entity(name); e.setLocalPosition(...at); parent.addChild(e); return e; };
  const picture = (w, h, paint, wrap) => { const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h); const mode = wrap ? pc.ADDRESS_REPEAT : pc.ADDRESS_CLAMP_TO_EDGE, t = new pc.Texture(device, { width: w, height: h, format: pc.PIXELFORMAT_SRGBA8, mipmaps: true, anisotropy: 4, addressU: mode, addressV: mode }); t.setSource(c); return t; };
  // loose dyed fibres caught in the felt. Drawn so the picture has no edge
  const fibres = (dyes, many, long) => (g, n) => { const r = seeded(77); g.fillStyle = '#fff'; g.fillRect(0, 0, n, n); g.lineCap = 'round'; for (let i = 0; i < many; i++) { const x = r() * n, y = r() * n, a = r() * 7, l = n * long * (0.4 + r()), bend = (r() - 0.5) * l; g.strokeStyle = `rgba(${dyes[Math.floor(r() * dyes.length)]},${0.10 + 0.32 * r()})`; g.lineWidth = n * (0.0012 + 0.0022 * r()); for (const u of [-n, 0, n]) for (const v of [-n, 0, n]) { g.beginPath(); g.moveTo(x + u, y + v); g.quadraticCurveTo(x + u + Math.cos(a) * l / 2 - Math.sin(a) * bend, y + v + Math.sin(a) * l / 2 + Math.cos(a) * bend, x + u + Math.cos(a) * l, y + v + Math.sin(a) * l); g.stroke(); } } };
  // carded wool: soft clouds of colour, then short dabs of dyed fibre, all lying about anyhow. The stones are nearly all dab
  const heather = (dyes, many, long, strong, clouds) => (g, n) => { const r = seeded(31); g.fillStyle = '#fff'; g.fillRect(0, 0, n, n); const round = f => { for (const u of [-n, 0, n]) for (const v of [-n, 0, n]) f(u, v); }, pick = () => dyes[Math.floor(r() * dyes.length)];
    for (let i = 0; i < 60; i++) { const x = r() * n, y = r() * n, w = n * (0.04 + 0.08 * r()), d = pick(); round((u, v) => { const q = g.createRadialGradient(x + u, y + v, 0, x + u, y + v, w); q.addColorStop(0, `rgba(${d},${clouds})`); q.addColorStop(1, `rgba(${d},0)`); g.fillStyle = q; g.fillRect(x + u - w, y + v - w, 2 * w, 2 * w); }); }
    g.lineCap = 'round'; for (let i = 0; i < many; i++) { const x = r() * n, y = r() * n, a = r() * 7, l = n * long * (0.3 + r()), bend = (r() - 0.5) * l * 1.2; g.strokeStyle = `rgba(${pick()},${strong * (0.35 + 0.65 * r())})`; g.lineWidth = n * (0.0014 + 0.0040 * r() ** 2); round((u, v) => { if (x + u < -l || x + u > n + l || y + v < -l || y + v > n + l) return; g.beginPath(); g.moveTo(x + u, y + v); g.quadraticCurveTo(x + u + Math.cos(a) * l / 2 - Math.sin(a) * bend, y + v + Math.sin(a) * l / 2 + Math.cos(a) * bend, x + u + Math.cos(a) * l, y + v + Math.sin(a) * l); g.stroke(); }); } };
  const streaks = (g, n) => { const r = seeded(8); g.fillStyle = '#f0e6da'; g.fillRect(0, 0, n, n); for (let i = 0; i < 700; i++) { const y = r() * n, x = r() * n, l = n * (0.10 + 0.5 * r()), k = r(), h = n * (0.002 + 0.006 * r()); g.fillStyle = k < 0.6 ? `rgba(96,52,22,${0.05 + 0.18 * r()})` : `rgba(255,246,226,${0.1 + 0.25 * r()})`; for (const u of [0, -n]) { g.beginPath(); g.ellipse(x + u + l / 2, y + h, l / 2, h, 0, 0, 7); g.fill(); } } };
  const paint = (p, k) => ({ paint: { map: p, tiling: new pc.Vec2(k, k) } }), V = { color: '#fdfdfd', vertexColor: true }, both = m => { m.cull = pc.CULLFACE_NONE; m.update(); return m; };
  const lamp = (map, k) => { const m = new pc.StandardMaterial(); Object.assign(m, { diffuse: pc.Color.BLACK, useMetalness: true, metalness: 0, gloss: 0.1, emissive: new pc.Color(1, 1, 1), emissiveIntensity: k, emissiveMap: map, cull: pc.CULLFACE_NONE }); m.update(); return m; };
  const flame = (name, parent, at, range) => { const l = E(name, parent, at); l.addComponent('light', { type: 'omni', color: new pc.Color(1, 0.70, 0.34), intensity: 1, range, falloffMode: pc.LIGHTFALLOFF_LINEAR, castShadows: false }); return l; };
  const sky = new pc.Entity('sky'), DOME = { pos: [], nor: [], uv: [], col: [], idx: [] }; let dome, stars;

  function materials() {
    const wooden = picture(512, 512, streaks, true);
    const M = {
      rose: make('MAT_FELT_BODY', { ...V, tile: 2.2, fuzz: 0.28, grain: 1.6, fleck: 1.1, capped: true, snow: 1, ...paint(picture(1024, 1024, heather(['255,186,150', '255,222,190', '132,38,56', '150,50,60', '244,140,104', '255,170,160'], 2600, 0.030, 0.42, 0.16), true), 1.0) }),
      wall: make('MAT_FELT_BODY', { color: '#ffe3ba', vertexColor: true, tile: 2.4, grain: 1.8, fuzz: 1.25, fleck: 0.8, snow: 0, ...paint(picture(1024, 1024, heather(['238,168,84', '214,140,84', '255,248,232', '226,160,112', '196,128,86'], 3600, 0.024, 0.42, 0.045), true), 0.9) }),
      room: make('MAT_FELT_BODY', { ...V, color: '#ffeccb', tile: 2.4, grain: 1.5, fuzz: 0.9, fleck: 0.5, snow: 0, ...paint(picture(512, 512, heather(['238,198,142', '255,250,236', '226,190,146', '214,184,146', '246,218,172'], 1500, 0.040, 0.40, 0.05), true), 0.9) }),      // the same felt, paler: the walls as the rooms see them
      stone: make('MAT_FELT_BODY', { ...V, tile: 2.6, fuzz: 0.45, grain: 2.2, fleck: 1.0, capped: true, snow: 0.55, ...paint(picture(1024, 1024, heather(['226,140,72', '255,206,136', '118,80,52', '96,62,42', '255,232,204', '188,108,72', '160,116,76'], 4600, 0.020, 0.50, 0.17), true), 1.25) }),
      wood: make('MAT_WOOD_PAINTED', { ...V, tile: 1.8, capped: true, snow: 0.45, ...paint(wooden, 1.3) }), sage: make('MAT_WOOD_PAINTED', { ...V, tile: 1.8, capped: true, snow: 0.30, ...paint(wooden, 1.1) }),
      door: make('MAT_WOOD_PLANKS', { color: '#a99bc9', vertexColor: true, tile: 0.625 }), floor: make('MAT_WOOD_PLANKS', { color: '#eba64f', vertexColor: true, tile: 0.62 }),
      brass: (() => { const m = make('MAT_METAL_MUTED', { ...V, tile: 2, snow: 0 }); m.metalness = 0.18; m.update(); return m; })(), reed: make('MAT_WICKER_REED', { ...V, tile: 3.2, capped: true, snow: 0.3 }), clay: make('MAT_PLASTER_CLAY', { ...V, tile: 1.6, capped: true, snow: 0.3 }), felt: both(make('MAT_FELT_BODY', { ...V, tile: 4, fuzz: 0.22, fleck: 0.3, capped: true, snow: 0.6 })), thread: make('MAT_YARN_BRAID', { ...V, tile: 9, snow: 0.6 }), snow: both(make('MAT_FELT_BODY', { ...V, tile: 6, fuzz: 0.30, fleck: 0, snow: 0 })),
    };
    for (const [m, k] of [[M.rose, 2.4], [M.stone, 3.6], [M.wall, 2.8], [M.room, 2.0]]) { m.bumpiness *= k; m.update(); }      // seen from the path, felt this big needs a deeper nap
    return M;
  }
  function build() {
    built = true;
    const M = materials();
    G.base = E('base', root, [0, UP, 0]); G.front = E('front', root, [0, UP, 0]); G.roof = E('roof', root, [0, UP, 0]);
    const unseen = (part, parent, cut = x => x) => { const e = E('shadow of the ' + part, parent), m = cut(C.shade(part)); e.addComponent('render', { meshInstances: [new pc.MeshInstance(mesh(m), both(new pc.StandardMaterial()))], castShadows: true, receiveShadows: false, layers: [shade.id] }); return e; };
    // ---- the lawn ----
    { const o = { pos: [], uv: [], idx: [] }, A = 96, R = [...Array(46)].map((_, j) => 3.4 + 4.6 * (j / 24) * (j > 24 ? 1 + ((j - 24) / 21) ** 2 * 2.2 : 1)); R.forEach((r, j) => { for (let i = 0; i <= A; i++) { const a = i / A * Math.PI * 2, x = Math.sin(a) * r, z = Math.cos(a) * r; o.pos.push(x, lawn(x, z), z); o.uv.push(x * 0.12, -z * 0.12); if (j && i < A) { const b = j * (A + 1) + i, c = b - A - 1; o.idx.push(c, b, c + 1, c + 1, b, b + 1); } } });
      const m = new pc.Mesh(device); m.setPositions(o.pos); m.setNormals(pc.calculateNormals(o.pos, o.idx)); m.setUvs(0, o.uv); m.setUvs(1, o.uv); m.setIndices(o.idx); m.update(); put('lawn', m, make('MAT_MOSS_TERRAIN', { color: '#93a046', unit: 1 / 0.12 }), root, plain); }
    const feet = [[0, 0, 4.12]]; for (let i = -4; i <= 4; i++) feet.push([i * 0.46, 4.5, 0.62]); for (const [x, z, w] of C.FLAGS) feet.push([x, z, w * 0.94]); feet.push([C.POST[0], C.POST[2], 0.12]);
    grow.meadow(root, feet, { light: true, wide: 11.5, most: 1450, lush: (x, z) => 0.10 + 0.16 * ease(5.4, 4.2, Math.hypot(x, z)) - 0.25 * ease(1.5, 0.6, Math.abs(x - 0.1)) * ease(4.8, 5.4, z) });
    // ---- base: floor, plinth, steps, the back wall and what stands about ----
    put('floor', mesh(C.floor()), M.floor, G.base, plain); { const f = C.footing(), a = MAIL.turn * RAD, c = Math.cos(a), n = Math.sin(a), spin = (v, at) => { for (let i = 0; i < v.length; i += 3) { const x = v[i], z = v[i + 2]; v[i] = x * c + z * n + at[0]; v[i + 1] += at[1]; v[i + 2] = z * c - x * n + at[2]; } }; spin(f.pos, C.POST); spin(f.nor, [0, 0, 0]); G.stones = C.merge(C.plinth(), f); } put('plinth', mesh(G.stones), M.stone, G.base, plain); G.walls = [true, false].flatMap(on => [put('back wall', mesh(C.wall(C.SIZE.arc - 0.2, 360.2 - C.SIZE.arc, on, 'out')), M.wall, G.base, plain), put('front wall', mesh(C.wall(-C.SIZE.arc, C.SIZE.arc, on, 'out')), M.wall, G.front, plain)].map(e => [on, e])); put('back windows', mesh(C.backWood()), M.wood, G.base, plain); unseen('back', G.base);
    put('mat', mesh(C.mat()), M.reed, G.base, plain); put('pot', mesh(C.pot()), M.clay, G.base); G.star = put('the pot’s star', mesh(C.potStar()), M.brass, G.base, plain); post(M);
    // ---- front: the arc that comes away ----
    unseen('front', G.front); put('door stones', mesh(C.surround()), M.stone, G.front); put('front woodwork', mesh(C.frontWood()), M.wood, G.front); put('shutters', mesh(C.shutters()), M.sage, G.front); put('front metal', mesh(C.frontMetal()), M.brass, G.front); G.box = E('window box', G.front); put('window box', mesh(C.box()), M.wood, G.box, plain);
    G.hinge = E('hinge', G.front, C.JOINTS.hinge); put('door', mesh(C.doorLeaf()), M.door, G.hinge, plain); put('door brass', mesh(C.doorBrass()), M.brass, G.hinge, plain);
    // ---- roof: everything that lifts ----
    { const r = { ...C.rose() }, w = C.merge(C.rafters(), C.skylights(true)); r.felt = C.hollow(C.aboveCeiling(r.felt)); r.sew = C.unpicked(r.sew); G.whole = [put('shingles', mesh(r.felt), M.rose, G.roof, plain), put('stitches', mesh(C.stitch()), M.thread, G.roof, { many: r.sew, shade: false }), put('rafters', mesh(w), M.wood, G.roof, plain), unseen('roof', G.roof)];
      { const far = put('stitches, from further off', mesh(C.stitch(true)), M.thread, G.roof, { many: r.sew, shade: false }); G.sewn = [[G.whole[1], false], [far, true]]; }
      G.cut = () => G.parted ||= [put('shingles, cut away', mesh(C.cutaway(r.felt)), M.rose, G.roof, plain), put('stitches, cut away', mesh(C.stitch()), M.thread, G.roof, { many: C.cutStitches(r.sew), shade: false }), put('rafters, cut away', mesh(C.merge(C.cutaway(w, 0.45), C.cutEdge())), M.wood, G.roof, plain), unseen('roof', G.roof, m => C.cutaway(m))]; } put('dormer cheeks', mesh(C.hollow(C.aboveCeiling(C.cheeks()))), M.wall, G.roof, plain); put('chimney', mesh(C.aboveCeiling(C.chimney())), M.stone, G.roof, plain); put('flashing', mesh(C.aboveCeiling(C.flashing())), M.brass, G.roof, plain); G.drifts = put('snow on the chimney', mesh(C.drifts()), M.snow, G.roof, plain);
    // ---- the windows, by day and by lamplight ----
    const day = lamp(picture(1536, 1024, (g, w, h) => C.windowPicture(g, w, h, false)), 0.92), lit = lamp(picture(1536, 1024, (g, w, h) => C.windowPicture(g, w, h, true)), 1.15), panes = [['front windows', C.panes(['companion', 'arched']), G.front], ['back panes', C.panes(['stained', 'kitchen', 'washroom']), G.base], ['dormer panes', C.panes(['-151', '152']), G.roof]].map(([n, m, p]) => put(n, mesh(m), day, p, plain)); G.panes = on => { for (const e of panes) e.render.meshInstances[0].material = on ? lit : day; }; put('lantern light', mesh(C.lanternGlass()), lit, G.front, plain);
    indoors(M, picture);
    G.felt = M.felt;
    // ---- light and smoke ----
    G.glow = flame('window light', G.front, [Math.sin(C.SIZE.roundAt * RAD) * 4.35, 1.45, Math.cos(C.SIZE.roundAt * RAD) * 4.35], 2.6); G.lantern = flame('lantern', G.front, [C.lanternAt[0], C.lanternAt[1], C.lanternAt[2] + 0.05], 2.4); G.glint = flame('lantern light on the Starpost', G.post, [-0.75, 1.0, 1.15], 2.3); G.hearth = flame('light indoors', G.base, [-0.2, 2.0, 1.2], 6.5);
    const puff = picture(64, 64, (g, n) => { const q = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); q.addColorStop(0, 'rgba(255,255,255,.55)'); q.addColorStop(0.5, 'rgba(255,255,255,.22)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, n, n); }), breath = new pc.StandardMaterial(); Object.assign(breath, { useLighting: false, useFog: false, diffuse: pc.Color.BLACK, emissive: new pc.Color(0.80, 0.74, 0.86), opacityMap: puff, opacityMapChannel: 'a', opacity: 0.5, blendType: pc.BLEND_NORMAL, depthWrite: false, cull: pc.CULLFACE_NONE }); breath.update(); G.smoke = E('smoke', G.roof);
    for (let i = 0; i < 9; i++) { const e = E('puff', G.smoke); e.addComponent('render', { type: 'plane', material: breath, castShadows: false, receiveShadows: false }); smoke.push({ e, t: i / 9 }); }
    // ---- the sky: a painted bowl that goes wherever the eye goes ----
    BANDS.forEach((up, j) => { for (let i = 0; i <= 24; i++) { const v = up * RAD, a = i / 24 * Math.PI * 2; DOME.pos.push(Math.cos(v) * Math.sin(a) * 85, Math.sin(v) * 85, Math.cos(v) * Math.cos(a) * 85); DOME.uv.push(0, 0); if (j && i < 24) { const b = (j - 1) * 25 + i; DOME.idx.push(b, b + 1, b + 25, b + 1, b + 26, b + 25); } } }); DOME.nor = DOME.pos.map(x => -x / 85);
    const paintless = o => { const m = new pc.StandardMaterial(); Object.assign(m, { useLighting: false, useFog: false, diffuse: pc.Color.BLACK, emissive: new pc.Color(1, 1, 1), cull: pc.CULLFACE_NONE, depthWrite: false, ...o }); m.update(); return m; }; root.addChild(sky); G.air = paintless({ emissiveVertexColor: true, vertexColorGamma: false });
    { const r = seeded(15), o = { pos: [], nor: [], uv: [], col: [], idx: [] }; for (let i = 0; i < 420; i++) { const v = mix(8, 80, r() ** 1.6) * RAD, a = r() * 6.283, d = [Math.cos(v) * Math.sin(a), Math.sin(v), Math.cos(v) * Math.cos(a)], s = 0.045 + 0.075 * r() ** 4, x = [Math.cos(a), 0, -Math.sin(a)], y = [-Math.sin(v) * Math.sin(a), Math.cos(v), -Math.sin(v) * Math.cos(a)], f = o.pos.length / 3; for (const [p, q] of [[-1, 0], [0, -1], [1, 0], [0, 1]]) { o.pos.push(...d.map((k, m) => k * 84 + (x[m] * p + y[m] * q) * s)); o.nor.push(0, 1, 0); o.uv.push(0, 0); o.col.push(1, 1, 1, 1); } o.idx.push(f, f + 1, f + 2, f, f + 2, f + 3); } stars = put('stars', mesh(o), paintless({ emissive: new pc.Color(0.8, 0.76, 0.66), blendType: pc.BLEND_ADDITIVE }), sky, plain); }
  }
  // the Starpost: Meshy's sculpt, in the pieces that move, in the library's painted wood, brass and felt
  function post(M) {
    const e = G.post = E('Starpost', G.base, C.POST); e.setLocalEulerAngles(0, MAIL.turn, 0); const p = { paint: { map: sculpt.picture } }, W = { ...p, tile: 3.4, capped: true, snow: 0.8 }, wood = make('MAT_WOOD_PAINTED', { color: '#fdfdfd', ...W }), brass = make('MAT_METAL_MUTED', { color: '#fdfdfd', ...p, tile: 3, snow: 0 }), flag = both(make('MAT_FELT_BODY', { color: '#fdfdfd', ...p, tile: 6, fuzz: 0.5, snow: 0 })); brass.metalness = 0.30; brass.update();
    const piece = (name, m, parent, cast) => { const g = new pc.Entity(name); g.addComponent('render', { meshInstances: [new pc.MeshInstance(sculpt.pieces[name], m)], castShadows: cast, receiveShadows: true }); parent.addChild(g); return g; };
    G.mailDoor = E('mailbox door', e, sculpt.at.door); G.flag = E('mailbox flag', e, sculpt.at.pole); piece('box', wood, e, true); piece('door', wood, G.mailDoor, false); piece('star', brass, G.mailDoor, false); piece('pole', brass, G.flag, false); piece('pennant', flag, G.flag, true); put('moss and felt edge', mesh(C.mailFelt()), M.felt, e, plain);
    const paper = mesh(C.letter()); G.letter = put('letter in the slot', paper, M.felt, G.mailDoor, plain); G.letter.setLocalPosition(-0.144, 0.292, 0.026); G.letter.setLocalEulerAngles(-62, 0, 4); G.found = put('letter inside', paper, M.felt, e, plain); G.found.setLocalPosition(0.01, 0.386, 0.06); G.found.setLocalEulerAngles(-88, 0, 20);
  }
  // ARC-001's bare rooms. Drawn only while the house is open one way or another, so shut up it costs what it did
  function indoors(M, picture) {
    const e = G.indoors = E('indoors', G.base), up = G.ceiling = E('ceiling', G.roof); put('loft boards and hatch', mesh(C.merge(In.deck(), Th.hatch())), M.floor, e, plain); { const stays = C.merge(In.loft(), In.stair(), In.lintel(), In.trim(false)), all = C.merge(stays, In.trim(true)); G.part = [[put('loft, stair and trim', mesh(all), M.wood, e, plain), stays.idx.length, all.idx.length]]; } put('hearth', mesh(In.hearth()), M.stone, e, plain); both(M.wall); { const stays = C.merge(In.plaster(), C.wall(C.SIZE.arc, 360 - C.SIZE.arc, false, 'in')), all = C.merge(stays, C.wall(-C.SIZE.arc - 0.4, C.SIZE.arc + 0.4, false, 'in')); G.part.push([put('walls, from inside', mesh(all), both(M.room), e, plain), stays.idx.length, all.idx.length]); } 
    const h = In.WASH_HINGE; G.wash = E('washroom door', e, h.at); G.wash.setLocalEulerAngles(0, 0, 0); G.washTurn = Math.atan2(h.z[0], h.z[2]) / RAD; put('washroom door', mesh(In.washDoor()), M.wood, G.wash, plain); const c = In.NOOK_HINGE; G.nook = E('cupboard door', e, c.at); G.nookTurn = Math.atan2(c.z[0], c.z[2]) / RAD; put('cupboard door', mesh(In.nookDoor()), M.wood, G.nook, plain); put('cupboard mirror', mesh(In.nookMirror()), M.brass, G.nook, plain); put('medallion and hook', mesh(C.merge(In.medallion(), In.hook())), M.wood, up, plain);
    const [day, dusk] = [false, true].map(q => lamp(picture(1024, 1024, (g, w, h) => In.outsidePicture(g, w, h, q)), q ? 0.75 : 0.95)), back = In.lookingOut(['stained', 'kitchen', 'washroom']), panes = C.merge(back, In.lookingOut(['companion', 'arched'])), glass = [put('glass, from inside', mesh(panes), day, e, plain), put('dormer light, from inside', mesh(C.skylights(false)), day, up, plain)]; G.part.push([glass[0], back.idx.length, panes.idx.length]); G.glass = on => { for (const p of glass) p.render.meshInstances[0].material = on ? dusk : day; };
    furnish(M, picture, e, up);
    for (const part of [e, up]) for (const r of part.findComponents('render')) for (const mi of r.meshInstances) mi.setParameter('uSnowTake', 0);      // it doesn't snow indoors
  }
  // everything in the rooms, one drawing to a cloth. The locked library throughout: nothing here has a picture of its own
  function furnish(M, picture, e, up) {
    const glow = (k, lit = 0.25) => { const m = new pc.StandardMaterial(); Object.assign(m, { diffuse: new pc.Color(lit, lit, lit), useMetalness: true, metalness: 0, gloss: 0.15, emissive: new pc.Color(1, 1, 1), emissiveIntensity: k, emissiveVertexColor: true, vertexColorGamma: false, cull: pc.CULLFACE_NONE }); m.update(); return m; }, metal = (o, metalness, rough) => { const m = make('MAT_METAL_MUTED', { ...V, tile: 3, snow: 0, ...o }); m.metalness = metalness; m.gloss = rough / 0.469; m.update(); return m; };      // the map's own average is 0.469
    const glaze = make('MAT_PLASTER_CLAY', { ...V, tile: 3, capped: true, snow: 0 }); glaze.bumpiness = 0.1; glaze.gloss = 0.29 / 0.79; glaze.update();
    const sea = new pc.StandardMaterial(); Object.assign(sea, { diffuse: new pc.Color(1, 1, 1), diffuseVertexColor: true, vertexColorGamma: false, useMetalness: true, metalness: 0, gloss: 0.85, opacity: 0.34, blendType: pc.BLEND_NORMAL, depthWrite: false, cull: pc.CULLFACE_NONE }); sea.update();
    const timber = make('MAT_WOOD_PAINTED', { ...V, tile: 2.2, capped: true, snow: 0 }); timber.bumpiness *= 1.7; timber.update();
    const W = { wood: timber, wool: both(make('MAT_FELT_BODY', { ...V, tile: 5, fuzz: 0.35, grain: 1.2, fleck: 0.6, capped: true, snow: 0 })), knit: both(make('MAT_KNIT_CHUNK', { ...V, tile: 5, capped: true, snow: 0 })), woven: both(make('MAT_FABRIC_WOVEN', { ...V, tile: 9, capped: true, snow: 0 })), reed: both(make('MAT_WICKER_REED', { ...V, tile: 6, capped: true, snow: 0 })), iron: metal({}, 0.25, 0.72), brass: M.brass, glaze: both(glaze), glass: sea, fire: G.ember = glow(1, 0), lamp: G.lamplit = glow(0.5) };
    const { lots, runs } = Th.furnish(), base = C.merge(In.metal(), C.potStar()); { const n = lots.brass.pos.length / 3; lots.brass = C.merge(base, lots.brass); runs.brass = runs.brass.map(k => k + base.idx.length); }
    G.things = Th.CLOTHS.map(k => [put('furniture in ' + k, mesh(lots[k]), W[k], e, plain), runs[k]]);
    put('the two moons', mesh(Th.moons()), W.lamp, up, plain);
    G.fish = put('the fish', mesh(Th.single('fish', 'wool')), W.wool, e, plain); G.swing = E('pendulum', e, Th.SWING.at); G.swing.setLocalEulerAngles(0, Math.atan2(Th.SWING.z[0], Th.SWING.z[2]) / RAD, 0); G.bob = put('pendulum', mesh(Th.single('pendulum', 'brass')), M.brass, G.swing, plain);
    // what stands on a floor darkens it a little underneath
    { const soft = picture(128, 128, (g, n) => { const d = g.createImageData(n, n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const f = v => Math.max(0, Math.abs(v / (n - 1) * 2 - 1) - 0.40) / 0.60, k = Math.hypot(f(x), f(y)), i = (y * n + x) * 4; d.data[i + 3] = 255 * ease(1, 0, k); } g.putImageData(d, 0, 0); }), dark = new pc.StandardMaterial(), o = { pos: [], nor: [], uv: [], col: [], idx: [] }; Object.assign(dark, { useLighting: false, diffuse: pc.Color.BLACK, emissive: new pc.Color(0.16, 0.075, 0.04), opacityMap: soft, opacityMapChannel: 'a', opacity: 0.42, blendType: pc.BLEND_NORMAL, depthWrite: false }); dark.update();
      for (const [x, y, z, a, b, F] of Th.footprints()) { const n = o.pos.length / 3; for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const s = u * (a + 0.10), t = v * (b + 0.10); o.pos.push(x + F[2] * s + F[0] * t, y, z - F[0] * s + F[2] * t); o.nor.push(0, 1, 0); o.uv.push((u + 1) / 2, (v + 1) / 2); o.col.push(1, 1, 1, 1); } o.idx.push(n, n + 2, n + 1, n, n + 3, n + 2); } G.under = put('shade underneath', mesh(o), dark, e, plain); G.under.render.receiveShadows = false; }
    { const s = E('shadow of the furniture', e); s.addComponent('render', { meshInstances: [new pc.MeshInstance(mesh(Th.blocks()), both(new pc.StandardMaterial()))], castShadows: true, receiveShadows: false, layers: [shade.id] }); G.blocks = s; }
    G.fire = flame('the fire', e, Th.GLOWS.fire, 3.2); G.fire.light.color = new pc.Color(1, 0.50, 0.20); G.reading = flame('the lamp', e, Th.GLOWS.lamp, 2.6); G.upstairs = flame('the moons', e, Th.GLOWS.loft, 2.8);
  }
  function air(m) { const top = lin(m.top), low = lin(m.low); DOME.col = []; for (const up of BANDS) { const k = ease(-3, 34, up); for (let i = 0; i <= 24; i++) DOME.col.push(...low.map((x, n) => mix(x, top[n], k)), 1); } dome?.destroy(); dome = put('air', mesh(DOME), G.air, sky, { shade: false }); dome.render.receiveShadows = false; }
  // each season's growth, made the first time it comes round, hung on the part it belongs to
  function dress(season, cut) {
    for (const k in seasons) for (const e of seasons[k]) e.enabled = k === season; const lot = seasons[season] ||= Object.entries(C.dressing(season)).filter(([, m]) => m.idx.length).map(([k, m]) => Object.assign(put(season + ' on the ' + k, mesh(m), G.felt, k === 'front' ? G.box : G[k], { shade: false }), { shape: k === 'roof' && m }));
    if (cut && !lot.some(e => e.parted)) { const w = lot.find(e => e.shape); if (w) lot.push(Object.assign(put(season + ' on the roof', mesh(C.cutaway(w.shape)), G.felt, G.roof, { shade: false }), { parted: true })); }
  }
  // A separate instance for LM-01, using this room's paints, windows and Starpost.
  // The packed exterior has one detail level and no interior or duplicate lawn.
  function backdrop(pack) {
    const cloths = materials(), surface = E('cottage exterior', root, [0, UP, 0]);
    const meshOf = d => {
      const m = new pc.Mesh(device);
      m.setPositions(d.positions); m.setNormals(d.normals); m.setColors32(d.colors);
      m.setUvs(0,d.uvs); m.setUvs(1,d.uvs); m.setIndices(d.indices); m.update();
      return m;
    };
    const part = (name, material, parent = surface, options = plain) =>
      put(name,meshOf(pack.shape(pack.head.parts[name])),material,parent,options);
    for (const [key,names] of Object.entries({
      stone:['stones','chimney'],wall:['back','front','cheeks'],
      wood:['rafters','backWindows','box'],reed:['mat'],rose:['shingles'],brass:['potStar','flashing']
    })) for (const name of names) part(name,cloths[key]);
    for (const [name,key] of Object.entries({surround:'stone',frontWood:'wood',shutters:'sage',frontMetal:'brass',pot:'clay'}))
      part(name,cloths[key],surface,{shade:true});
    for (const name of ['shadeBack','shadeFront','shadeRoof']) {
      const e=part(name,both(new pc.StandardMaterial()),surface,{shade:true});
      e.render.layers=[shade.id];
    }
    const hinge=E('hinge',surface,C.JOINTS.hinge);
    part('door',cloths.door,hinge); part('doorBrass',cloths.brass,hinge);
    part('stitch',cloths.thread,surface,{many:pack.spots(pack.head.many.stitches),shade:false});
    const snow=part('drifts',cloths.snow);
    G.base=surface; post(cloths);
    G.letter.enabled=G.found.enabled=false;
    G.flag.setLocalEulerAngles(MAIL.flag,0,0);
    part('footing',cloths.stone,G.post);
    const panes=[false,true].map(lit=>lamp(picture(1536,1024,(g,w,h)=>C.windowPicture(g,w,h,lit)),lit?1.15:.92));
    const glass=['panesFront','panesBack','panesRoof'].map(k=>part(k,panes[0]));
    part('lanternGlass',panes[1]);
    const glow=flame('window light',surface,[Math.sin(C.SIZE.roundAt*RAD)*4.35,1.45,Math.cos(C.SIZE.roundAt*RAD)*4.35],2.6);
    const lantern=flame('lantern',surface,[C.lanternAt[0],C.lanternAt[1],C.lanternAt[2]+.05],2.4);
    const glint=flame('lantern light on the Starpost',G.post,[-.75,1,1.15],2.3);
    root.enabled=true;
    return {root,cloths,show(season,dusk){
      snow.enabled=season==='winter';
      for(const pane of glass)pane.render.meshInstances[0].material=panes[Number(dusk)];
      glow.light.intensity=dusk?.8:.45; lantern.light.intensity=dusk?2.8:2.6;
      glint.enabled=dusk;glint.light.intensity=2.2;
      seasons[season] ||= Object.values(pack.head.growth[season]).map(lots=>
        put(season,meshOf(pack.join(lots)),cloths.felt,surface,plain));
      for(const [key,group] of Object.entries(seasons))for(const e of group)e.enabled=key===season;
    }};
  }
  return {
    backdrop, states: C.STATES, joints: C.JOINTS,
    get tris() { let n = 0; if (root.enabled) for (const r of root.findComponents('render')) if (r.enabled && r.entity.enabled && !r.layers.includes(shade.id)) for (const mi of r.meshInstances) if (mi.visible) n += mi.mesh.primitive[0].count / 3 * (mi.instancingCount || 1); return Math.round(n); },
    mood: moodOf,
    /** Fetches the mailbox, once, before anything is drawn. */
    ready: () => fetched ||= Promise.all([load('starpost.glb', 'container'), load('starpost.jpg', 'texture')]).then(([file, t]) => { t.anisotropy = 4; const from = file.instantiateRenderEntity(), pieces = {}, at = {}; for (const r of from.findComponents('render')) { pieces[r.entity.name] = r.meshInstances[0].mesh; const p = r.entity.getLocalPosition(); at[r.entity.name] = [p.x, p.y, p.z]; } sculpt = { file, from, pieces, at, picture: t }; }).catch(e => { fetched = null; throw e; }),
    /** state: one of STATES. lifted: the roof is up. opened: the front wall is away. bare: nothing grows on the roof, to see its line.
     *  waiting: there's a letter, so the flag is up. mailbox: its door is open. washroom, cupboard: so are those */
    show(on, { state = 'day', season = 'summer', tint = [1, 1, 1], lifted = false, opened = false, bare = false, waiting = false, mailbox = false, washroom = false, cupboard = false } = {}) {
      root.enabled = on; if (!on) return; if (!built) build(); const s = C.STATES[state], was = now; now = { state, season, lifted, opened, waiting, mailbox, washroom, cupboard }; const cut = opened && !lifted; dress(season, cut); if (was.season !== season) grow.season(season, tint); for (const e of G.whole) e.enabled = !cut; if (cut || G.parted) for (const e of G.cut()) e.enabled = cut;
      const dusk = s.mood === 'dusk'; for (const e of seasons[season]) if (e.name.endsWith(' on the roof')) e.enabled = !bare && !!e.parted === cut; for (const [on, e] of G.walls) e.enabled = on !== !!lifted; G.drifts.enabled = season === 'winter'; G.front.enabled = !opened; G.panes(dusk); G.glass(dusk); G.indoors.enabled = G.ceiling.enabled = !!s.open || lifted || opened; G.letter.enabled = waiting && !mailbox; G.found.enabled = waiting && mailbox; G.glow.enabled = true; G.glow.light.intensity = dusk ? 0.8 : 0.45; G.lantern.enabled = !opened; G.lantern.light.intensity = dusk ? 2.8 : 2.6; G.glint.enabled = dusk; G.glint.light.intensity = 2.2; G.hearth.enabled = !!s.open || lifted || opened; G.hearth.light.intensity = lifted ? 1.5 : 1.15; G.hearth.setLocalPosition(-0.2, lifted ? 3.6 : 2.0, 1.2); G.smoke.enabled = !!s.smoke;
      // only the door open: just what a caller sees. The front wall away: all but what hangs on it. The roof up: everything
      { const run = !opened && !lifted ? 0 : opened ? 1 : 2; for (const [e, some, all] of G.part) e.render.meshInstances[0].mesh.primitive[0].count = opened ? some : all; G.star.enabled = !G.indoors.enabled; for (const [e, far] of G.sewn) e.enabled = far === lifted && !cut; for (const [e, n] of G.things) { e.render.meshInstances[0].mesh.primitive[0].count = n[run]; e.enabled = n[run] > 0; } G.fish.enabled = run === 2; G.swing.enabled = G.under.enabled = G.reading.enabled = G.upstairs.enabled = run > 0; G.fire.light.intensity = dusk ? 1.6 : 0.9; G.reading.light.intensity = dusk ? 1.3 : 0.12; G.upstairs.light.intensity = dusk ? 0.9 : 0.1; G.ember.emissiveIntensity = dusk ? 1.15 : 0.9; G.ember.update(); G.lamplit.emissiveIntensity = dusk ? 1.15 : 0.62; G.lamplit.emissive = dusk ? new pc.Color(1, 0.66, 0.34) : new pc.Color(1, 1, 1); G.lamplit.update(); }
      air(moodOf(state, season)); stars.enabled = dusk;
    },
    step(dt, camera, snap, quiet) {
      if (!root.enabled) return; sky.setPosition(camera.getPosition()); const go = (x, want, k) => snap || quiet ? want : x + Math.max(-dt * k, Math.min(dt * k, want - x)); open = go(open, C.STATES[now.state].open ? 1 : 0, 0.8); lift = go(lift, now.lifted ? 1 : 0, 0.7); mail.flag = go(mail.flag, now.waiting ? 0 : 1, 1.4); mail.door = go(mail.door, now.mailbox ? 1 : 0, 1.1); ajar = go(ajar, now.washroom ? 1 : 0, 0.8); peek = go(peek, now.cupboard ? 1 : 0, 1.0); G.nook.setLocalEulerAngles(0, G.nookTurn + In.NOOK_HINGE.swing * ease(0, 1, peek), 0); G.flag.setLocalEulerAngles(MAIL.flag * ease(0, 1, mail.flag), 0, 0); G.mailDoor.setLocalEulerAngles(0, MAIL.door * ease(0, 1, mail.door), 0); G.wash.setLocalEulerAngles(0, G.washTurn + In.WASH_HINGE.swing * ease(0, 1, ajar), 0);
      G.hinge.setLocalEulerAngles(0, C.JOINTS.swing * ease(0, 1, open), 0); G.roof.setLocalPosition(0, UP + C.JOINTS.roofLift * ease(0, 1, lift), 0);
      // the clock ticks and the fish goes round. Both keep still when motion is turned down
      if (G.indoors.enabled) { if (!quiet && !snap) clock += dt; G.bob.setLocalEulerAngles(0, 0, 5 * Math.sin(clock * Math.PI)); if (G.fish.enabled) { const a = clock * 0.55, { o, r } = Th.FISH; G.fish.setLocalPosition(o[0] + Math.cos(a) * r, o[1] + 0.012 * Math.sin(clock * 0.9), o[2] - Math.sin(a) * r); G.fish.setLocalEulerAngles(0, a / RAD + 90, 0); } }
      // smoke climbs slowly and wanders. With motion turned down it hangs still
      if (G.smoke.enabled) { const q = camera.getRotation(), [x, y, z] = C.smokeFrom; for (const p of smoke) { if (!quiet && !snap) p.t = (p.t + dt / 12) % 1; const t = p.t, k = 0.30 + 0.62 * t, a = 6.5 * t; p.e.setLocalPosition(x + 0.24 * ease(0, 0.4, t) * Math.sin(a) + 0.35 * t * t, y - 0.05 + 1.7 * t, z); p.e.setLocalScale(k, k, k); p.e.setRotation(q); p.e.rotateLocal(90, 0, 0); p.e.render.meshInstances[0].setParameter('material_opacity', 0.60 * ease(0, 0.10, t) * (1 - ease(0.35, 1, t))); } }
    },
  };
}
