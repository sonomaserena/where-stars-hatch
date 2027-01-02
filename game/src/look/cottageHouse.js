// Dresses and works the player's cottage (ARC-001) and its Starpost (PRP-023): every cloth it wears, its lamps, its smoke, and what opens. The
// look-dev room and the garden both draw the house with this, so it can't look one way here and another way there (D-134). Where the shapes
// come from is the caller's business: the room makes them on the spot (experiments/lookdev-room/cottage-shapes.js), and the garden opens
// them packed (cottagePack.js).
//
// It's in three groups that come apart, as on page 1's lift-off roof: `roof` lifts, `front` (the curved wall with the door and the two
// windows) goes away, and `base` stays. Seasonal growth hangs on whichever of the three it grows from.
import { windowPicture, outsidePicture } from './cottagePictures.js';

const RAD = Math.PI / 180, clamp = x => Math.min(1, Math.max(0, x)), mix = (a, b, t) => a + (b - a) * t, ease = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
export const THINGS = ['wood', 'wool', 'knit', 'woven', 'reed', 'iron', 'brass', 'glaze', 'glass', 'fire', 'lamp'];      // the cloths the furniture is sorted into, one drawing each
export const COTTAGE_CLOTHS = ['MAT_FELT_BODY', 'MAT_WOOD_PAINTED', 'MAT_WOOD_PLANKS', 'MAT_METAL_MUTED', 'MAT_WICKER_REED', 'MAT_PLASTER_CLAY', 'MAT_YARN_BRAID', 'MAT_KNIT_CHUNK', 'MAT_FABRIC_WOVEN'];

// shapes: { spec, part(name, far), many(name), weights(name) }. A part is a list of points, with `ends` where only the first so many are drawn at times. spec: hinges and lamps
// sculpt: the mailbox as the engine reads it, { pieces, at, picture }. post: where it stands, if not where the shapes say. shade: the layer that throws shadows and is never drawn
// layers: which layers to draw in, if not the everyday one. air: the layer smoke goes in. tint: takes green out of the lamplight, for the garden, which turns amber to lemon
export function cottageHouse({ pc, app, make, shapes, sculpt, parent, shade, layers = null, air = null, tint = [1, 1, 1], clip = null, post: stand = null }) {
  // every cloth is remembered with how it was made, so the roof's can be made again as ones that thin away
  const dyed = new Map(), fades = new Map(), sew = make; make = (id, o) => { const m = sew(id, o); dyed.set(m, [id, o]); return m; };
  const device = app.graphicsDevice, S = shapes.spec, root = new pc.Entity('the cottage'), G = {}, seasons = {}, smoke = [], pieces = [], wanted = []; parent.addChild(root);
  let now = {}, level = 0, open = 0, lift = 0, mail = { flag: 0, door: 0 }, ajar = 0, peek = 0, clock = 0, rooms = false, built = false, faded = 1, thin = null;
  const E = (name, parent = root, at = [0, 0, 0]) => { const e = new pc.Entity(name); e.setLocalPosition(...at); parent.addChild(e); return e; };
  const meshOf = d => {
    const m = new pc.Mesh(device), packed = !!d.positions; m.setPositions(d.positions || d.pos); m.setNormals(d.normals || d.nor || pc.calculateNormals(d.pos, d.idx)); m.setUvs(0, d.uvs || d.uv); m.setUvs(1, d.uvs || d.uv);
    m.setColors32(packed ? d.colors : d.col.map((x, i) => i % 4 === 3 ? 255 : Math.round(255 * clamp(x)))); m.setIndices(d.indices || d.idx); m.update(); m.ends = d.ends; return m;
  };
  // One piece of the house. It has up to four weights, for near and far, each made the first time it's wanted, one a frame. Until then the
  // nearest one that's ready is drawn. use(k): draw only the first so many of it, as `ends` counts them. A piece with no such name isn't made
  function put(name, material, parent, { many = null, cast = false, on = layers } = {}) {
    const e = E(name, parent), lods = [], top = (shapes.weights?.(name) ?? 1) - 1, t = { e, name, material, parent, want: 0, part: null,
      build(far) { if (lods[far] !== undefined) return; const d = shapes.part(name, far); if (!d) { lods[far] = null; return t.show(); } const mi = new pc.MeshInstance(meshOf(d), material); if (clip && !many && !cast && d.indices?.length >= 9000) clip(mi, d);
        if (t.snowless) mi.setParameter('uSnowTake', 0);
        if (many) { const l = shapes.many(many), n = l.length / 16; mi.setInstancing(new pc.VertexBuffer(device, pc.VertexFormat.getDefaultInstancingFormat(device), n, { data: new Float32Array(l).buffer })); mi.cull = false; }
        const o = new pc.Entity(name); o.addComponent('render', { meshInstances: [mi], castShadows: cast, receiveShadows: true, ...(on && { layers: on }) }); e.addChild(o); lods[far] = { o, mi }; if (t.swap) mi.material = t.swap; t.cut(); t.show(); },
      aim(far) { far = Math.min(far, top); t.want = far; if (lods[far] === undefined && !wanted.some(([p, k]) => p === t && k === far)) wanted.push([t, far]); t.show(); },
      show() { const k = lods[t.want] !== undefined ? t.want : [1, 2, 3, -1, -2, -3].map(d => t.want + d).find(i => lods[i] !== undefined); lods.forEach((l, i) => { if (l) l.o.enabled = i === k; }); },
      cut() { if (t.part !== null) for (const l of lods) if (l) { const n = l.mi.mesh.ends[t.part]; l.mi.mesh.primitive[0].count = n; l.mi.visible = n > 0; } }, use(k) { t.part = k; t.cut(); },
      redye() { lods.forEach((l, far) => { if (l) { l.mi.mesh.setColors32(shapes.part(name, far).colors); l.mi.mesh.update(pc.PRIMITIVE_TRIANGLES, false); } }); },
      wear(m) { t.swap = m; for (const l of lods) if (l) l.mi.material = m; }, each(f) { for (const l of lods) if (l) f(l.mi, l.o); }, set enabled(x) { e.enabled = x; }, get enabled() { return e.enabled; } };
    t.want = Math.min(level, top); t.build(t.want); pieces.push(t); return t;
  }
  const picture = (w, h, paint, wrap) => { const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h); const mode = wrap ? pc.ADDRESS_REPEAT : pc.ADDRESS_CLAMP_TO_EDGE, t = new pc.Texture(device, { width: w, height: h, format: pc.PIXELFORMAT_SRGBA8, mipmaps: true, anisotropy: 4, addressU: mode, addressV: mode }); t.setSource(c); return t; };
  // loose dyed fibres caught in the felt. Drawn so the picture has no edge
  const fibres = (dyes, many, long) => (g, n) => { const r = seeded(77); g.fillStyle = '#fff'; g.fillRect(0, 0, n, n); g.lineCap = 'round'; for (let i = 0; i < many; i++) { const x = r() * n, y = r() * n, a = r() * 7, l = n * long * (0.4 + r()), bend = (r() - 0.5) * l; g.strokeStyle = `rgba(${dyes[Math.floor(r() * dyes.length)]},${0.10 + 0.32 * r()})`; g.lineWidth = n * (0.0012 + 0.0022 * r()); for (const u of [-n, 0, n]) for (const v of [-n, 0, n]) { g.beginPath(); g.moveTo(x + u, y + v); g.quadraticCurveTo(x + u + Math.cos(a) * l / 2 - Math.sin(a) * bend, y + v + Math.sin(a) * l / 2 + Math.cos(a) * bend, x + u + Math.cos(a) * l, y + v + Math.sin(a) * l); g.stroke(); } } };
  // carded wool: soft clouds of colour, then short dabs of dyed fibre, all lying about anyhow. The stones are nearly all dab
  const heather = (dyes, many, long, strong, clouds) => (g, n) => { const r = seeded(31); g.fillStyle = '#fff'; g.fillRect(0, 0, n, n); const round = f => { for (const u of [-n, 0, n]) for (const v of [-n, 0, n]) f(u, v); }, pick = () => dyes[Math.floor(r() * dyes.length)];
    for (let i = 0; i < 60; i++) { const x = r() * n, y = r() * n, w = n * (0.04 + 0.08 * r()), d = pick(); round((u, v) => { const q = g.createRadialGradient(x + u, y + v, 0, x + u, y + v, w); q.addColorStop(0, `rgba(${d},${clouds})`); q.addColorStop(1, `rgba(${d},0)`); g.fillStyle = q; g.fillRect(x + u - w, y + v - w, 2 * w, 2 * w); }); }
    g.lineCap = 'round'; for (let i = 0; i < many; i++) { const x = r() * n, y = r() * n, a = r() * 7, l = n * long * (0.3 + r()), bend = (r() - 0.5) * l * 1.2; g.strokeStyle = `rgba(${pick()},${strong * (0.35 + 0.65 * r())})`; g.lineWidth = n * (0.0014 + 0.0040 * r() ** 2); round((u, v) => { if (x + u < -l || x + u > n + l || y + v < -l || y + v > n + l) return; g.beginPath(); g.moveTo(x + u, y + v); g.quadraticCurveTo(x + u + Math.cos(a) * l / 2 - Math.sin(a) * bend, y + v + Math.sin(a) * l / 2 + Math.cos(a) * bend, x + u + Math.cos(a) * l, y + v + Math.sin(a) * l); g.stroke(); }); } };
  const streaks = (g, n) => { const r = seeded(8); g.fillStyle = '#f0e6da'; g.fillRect(0, 0, n, n); for (let i = 0; i < 700; i++) { const y = r() * n, x = r() * n, l = n * (0.10 + 0.5 * r()), k = r(), h = n * (0.002 + 0.006 * r()); g.fillStyle = k < 0.6 ? `rgba(96,52,22,${0.05 + 0.18 * r()})` : `rgba(255,246,226,${0.1 + 0.25 * r()})`; for (const u of [0, -n]) { g.beginPath(); g.ellipse(x + u + l / 2, y + h, l / 2, h, 0, 0, 7); g.fill(); } } };
  const paint = (p, k) => ({ paint: { map: p, tiling: new pc.Vec2(k, k) } }), V = { color: '#fdfdfd', vertexColor: true }, both = m => { m.cull = pc.CULLFACE_NONE; m.update(); return m; };
  const lamp = (map, k) => { const m = new pc.StandardMaterial(); Object.assign(m, { diffuse: pc.Color.BLACK, useMetalness: true, metalness: 0, gloss: 0.1, emissive: new pc.Color(...tint), emissiveIntensity: k, emissiveMap: map, cull: pc.CULLFACE_NONE }); m.update(); return m; };
  const flame = (name, parent, at, range) => { const l = E(name, parent, at); l.addComponent('light', { type: 'omni', color: new pc.Color(1, 0.70, 0.34), intensity: 1, range, falloffMode: pc.LIGHTFALLOFF_LINEAR, castShadows: false, ...(layers && { layers }) }); return l; };
  const plain = new pc.StandardMaterial(); both(plain); const unseen = (name, parent) => put(name, plain, parent, { cast: true, on: [shade.id] }), cloths = {};
  const day = () => lamp(picture(1536, 1024, (g, w, h) => windowPicture(g, w, h, false)), 0.92), lit = () => lamp(picture(1536, 1024, (g, w, h) => windowPicture(g, w, h, true)), 1.15);

  /** Makes the outside, a little at a time: each step of this is one short piece of work, so a phone can take a breath between them. */
  function* build() {
    G.base = E('base', root, [0, S.up, 0]); G.front = E('front', root, [0, S.up, 0]); G.roof = E('roof', root, [0, S.up, 0]);
    const wooden = picture(512, 512, streaks, true); yield;
    const M = Object.assign(cloths, {
      rose: make('MAT_FELT_BODY', { ...V, tile: 2.2, fuzz: 0.28, grain: 1.6, fleck: 1.1, capped: true, snow: 1, ...paint(picture(1024, 1024, heather(['255,186,150', '255,222,190', '132,38,56', '150,50,60', '244,140,104', '255,170,160'], 2600, 0.030, 0.42, 0.16), true), 1.0) }),
      wall: make('MAT_FELT_BODY', { color: '#ffe3ba', vertexColor: true, tile: 2.4, grain: 1.8, fuzz: 1.25, fleck: 0.8, snow: 0, ...paint(picture(1024, 1024, heather(['238,168,84', '214,140,84', '255,248,232', '226,160,112', '196,128,86'], 3600, 0.024, 0.42, 0.045), true), 0.9) }),
      room: make('MAT_FELT_BODY', { ...V, color: '#ffeccb', tile: 2.4, grain: 1.5, fuzz: 0.9, fleck: 0.5, snow: 0, ...paint(picture(512, 512, heather(['238,198,142', '255,250,236', '226,190,146', '214,184,146', '246,218,172'], 1500, 0.040, 0.40, 0.05), true), 0.9) }),      // the same felt, paler: the walls as the rooms see them
      stone: make('MAT_FELT_BODY', { ...V, tile: 2.6, fuzz: 0.45, grain: 2.2, fleck: 1.0, capped: true, snow: 0.55, ...paint(picture(1024, 1024, heather(['226,140,72', '255,206,136', '118,80,52', '96,62,42', '255,232,204', '188,108,72', '160,116,76'], 4600, 0.020, 0.50, 0.17), true), 1.25) }),
      wood: make('MAT_WOOD_PAINTED', { ...V, tile: 1.8, capped: true, snow: 0.45, ...paint(wooden, 1.3) }), sage: make('MAT_WOOD_PAINTED', { ...V, tile: 1.8, capped: true, snow: 0.30, ...paint(wooden, 1.1) }),
      door: make('MAT_WOOD_PLANKS', { color: '#a99bc9', vertexColor: true, tile: 0.625 }), floor: make('MAT_WOOD_PLANKS', { color: '#eba64f', vertexColor: true, tile: 0.62 }),
      brass: (() => { const m = make('MAT_METAL_MUTED', { ...V, tile: 2, snow: 0 }); m.metalness = 0.18; m.update(); return m; })(), reed: make('MAT_WICKER_REED', { ...V, tile: 3.2, capped: true, snow: 0.3 }), clay: make('MAT_PLASTER_CLAY', { ...V, tile: 1.6, capped: true, snow: 0.3 }), felt: both(make('MAT_FELT_BODY', { ...V, tile: 4, fuzz: 0.22, fleck: 0.3, capped: true, snow: 0.6 })), thread: make('MAT_YARN_BRAID', { ...V, tile: 9, snow: 0.6 }), snow: both(make('MAT_FELT_BODY', { ...V, tile: 6, fuzz: 0.30, fleck: 0, snow: 0 })),
    });
    for (const [m, k] of [[M.rose, 2.4], [M.stone, 3.6], [M.wall, 2.8], [M.room, 2.0]]) { m.bumpiness *= k; m.update(); }      // seen from the path, felt this big needs a deeper nap
    yield; unseen('shadeBack', G.base); unseen('shadeFront', G.front); G.casts = [unseen('shadeRoof', G.roof)]; yield;
    G.floor = put('floor', M.floor, G.base); put('stones', M.stone, G.base); yield; G.walls = [[true, put('back', M.wall, G.base)], [true, put('front', M.wall, G.front)]]; yield; put('backWindows', M.wood, G.base); put('mat', M.reed, G.base); put('pot', M.clay, G.base, { cast: true }); G.star = put('potStar', M.brass, G.base); post(M); yield;
    // ---- front: the arc that comes away ----
    put('surround', M.stone, G.front, { cast: true }); put('frontWood', M.wood, G.front, { cast: true }); put('shutters', M.sage, G.front, { cast: true }); put('frontMetal', M.brass, G.front, { cast: true }); G.box = E('window box', G.front); put('box', M.wood, G.box); yield;
    G.hinge = E('hinge', G.front, S.joints.hinge); put('door', M.door, G.hinge); put('doorBrass', M.brass, G.hinge); yield;
    // ---- roof: everything that lifts ----
    G.whole = [put('shingles', M.rose, G.roof)]; yield; G.sewn = [[put('stitch', M.thread, G.roof, { many: 'stitches' }), false]]; G.whole.push(G.sewn[0][0], put('rafters', M.wood, G.roof)); yield;
    put('cheeks', M.wall, G.roof); put('chimney', M.stone, G.roof); put('flashing', M.brass, G.roof); G.drifts = put('drifts', M.snow, G.roof); yield;
    // ---- the windows, by day and by lamplight ----
    G.day = day(); yield; G.lit = lit(); const panes = [put('panesFront', G.day, G.front), put('panesBack', G.day, G.base), put('panesRoof', G.day, G.roof)]; G.panes = on => { for (const p of panes) p.wear(on ? G.lit : G.day); }; put('lanternGlass', G.lit, G.front); yield;
    // ---- light and smoke ----
    G.glow = flame('window light', G.front, [Math.sin(S.roundAt * RAD) * 4.35, 1.45, Math.cos(S.roundAt * RAD) * 4.35], 2.6); G.lantern = flame('lantern', G.front, [S.lantern[0], S.lantern[1], S.lantern[2] + 0.05], 2.4); G.glint = flame('lantern light on the Starpost', G.post, [-0.75, 1.0, 1.15], 2.3);
    const puff = picture(64, 64, (g, n) => { const q = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); q.addColorStop(0, 'rgba(255,255,255,.55)'); q.addColorStop(0.5, 'rgba(255,255,255,.22)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, n, n); }), breath = G.breath = new pc.StandardMaterial(); Object.assign(breath, { useLighting: false, useFog: false, diffuse: pc.Color.BLACK, emissive: new pc.Color(0.80, 0.74, 0.86), opacityMap: puff, opacityMapChannel: 'a', opacity: 0.5, blendType: pc.BLEND_NORMAL, depthWrite: false, cull: pc.CULLFACE_NONE }); breath.update(); G.smoke = E('smoke', G.roof);
    for (let i = 0; i < 9; i++) { const e = E('puff', G.smoke); e.addComponent('render', { type: 'plane', material: breath, castShadows: false, receiveShadows: false, ...(air && { layers: [air.id] }) }); smoke.push({ e, t: i / 9 }); }
    built = true;
  }
  // the pieces only some views ask for: the wall without its shadow of the eaves, for when the roof is up, and the roof with its front cut back
  const bared = () => { if (G.walls.length === 2) G.walls.push([false, put('backTop', cloths.wall, G.base)], [false, put('frontTop', cloths.wall, G.front)]); if (G.sewn.length === 1) G.sewn.push([put('stitchFar', cloths.thread, G.roof, { many: 'stitches' }), true]); };
  const cut = () => G.parted ||= [put('shinglesCut', cloths.rose, G.roof), put('stitchCut', cloths.thread, G.roof, { many: 'stitchesCut' }), put('raftersCut', cloths.wood, G.roof)];
  // the Starpost: Meshy's sculpt, in the pieces that move, in the library's painted wood, brass and felt
  function post(M) {
    const e = G.post = E('Starpost', G.base, S.post); e.setLocalEulerAngles(0, S.mail.turn, 0); if (stand) { e.setLocalPosition(...stand.at); e.setLocalRotation(new pc.Quat(...stand.turn)); }
    const p = { paint: { map: sculpt.picture } }, W = { ...p, tile: 3.4, capped: true, snow: 0.8 }, wood = make('MAT_WOOD_PAINTED', { color: '#fdfdfd', ...W }), brass = make('MAT_METAL_MUTED', { color: '#fdfdfd', ...p, tile: 3, snow: 0 }), flag = both(make('MAT_FELT_BODY', { color: '#fdfdfd', ...p, tile: 6, fuzz: 0.5, snow: 0 })); brass.metalness = 0.30; brass.update();
    const piece = (name, m, parent, cast) => { const g = new pc.Entity(name); g.addComponent('render', { meshInstances: [new pc.MeshInstance(sculpt.pieces[name], m)], castShadows: cast, receiveShadows: true, ...(layers && { layers }) }); parent.addChild(g); return g; };
    G.mailDoor = E('mailbox door', e, sculpt.at.door); G.flag = E('mailbox flag', e, sculpt.at.pole); piece('box', wood, e, true); piece('door', wood, G.mailDoor, false); piece('star', brass, G.mailDoor, false); piece('pole', brass, G.flag, false); piece('pennant', flag, G.flag, true); put('footing', M.stone, e); put('mailFelt', M.felt, e);
    G.letter = put('letter', M.felt, G.mailDoor); G.letter.e.setLocalPosition(-0.144, 0.292, 0.026); G.letter.e.setLocalEulerAngles(-62, 0, 4); G.found = put('letter', M.felt, e); G.found.e.setLocalPosition(0.01, 0.386, 0.06); G.found.e.setLocalEulerAngles(-88, 0, 20);
  }
  /** ARC-001's rooms, a little at a time like the outside. Drawn only while the house is open one way or another, so shut up it costs what it did. */
  function* indoors() {
    const M = cloths, first = pieces.length, e = G.indoors = E('indoors', G.base), up = G.ceiling = E('ceiling', G.roof); e.enabled = up.enabled = false;
    put('deck', M.floor, e); G.part = [put('loft', M.wood, e)]; yield; put('hearth', M.stone, e); both(M.wall); G.part.push(put('plaster', both(M.room), e)); yield;
    const h = S.wash; G.wash = E('washroom door', e, h.at); G.washTurn = Math.atan2(h.z[0], h.z[2]) / RAD; put('washDoor', M.wood, G.wash); const c = S.nook; G.nook = E('cupboard door', e, c.at); G.nookTurn = Math.atan2(c.z[0], c.z[2]) / RAD; put('nookDoor', M.wood, G.nook); put('nookMirror', M.brass, G.nook); put('medallion', M.wood, up); yield;
    const windowLight = q => lamp(picture(1024, 1024, (g, w, h) => outsidePicture(g, w, h, q)), q ? 0.75 : 0.95);
    const bright = windowLight(false); yield;
    const dusk = windowLight(true); yield;
    const glass = [put('glass', bright, e), put('skylight', bright, up)]; G.part.push(glass[0]); G.glass = on => { for (const p of glass) p.wear(on ? dusk : bright); }; yield;
    // everything in the rooms, one drawing to a cloth. The locked library throughout: nothing here has a picture of its own
    const glow = (k, lit = 0.25) => { const m = new pc.StandardMaterial(); Object.assign(m, { diffuse: new pc.Color(lit, lit, lit), useMetalness: true, metalness: 0, gloss: 0.15, emissive: new pc.Color(1, 1, 1), emissiveIntensity: k, emissiveVertexColor: true, vertexColorGamma: false, cull: pc.CULLFACE_NONE }); m.update(); return m; }, metal = (o, metalness, rough) => { const m = make('MAT_METAL_MUTED', { ...V, tile: 3, snow: 0, ...o }); m.metalness = metalness; m.gloss = rough / 0.469; m.update(); return m; };      // the map's own average is 0.469
    const glaze = make('MAT_PLASTER_CLAY', { ...V, tile: 3, capped: true, snow: 0 }); glaze.bumpiness = 0.1; glaze.gloss = 0.29 / 0.79; glaze.update();
    const sea = new pc.StandardMaterial(); Object.assign(sea, { diffuse: new pc.Color(1, 1, 1), diffuseVertexColor: true, vertexColorGamma: false, useMetalness: true, metalness: 0, gloss: 0.85, opacity: 0.34, blendType: pc.BLEND_NORMAL, depthWrite: false, cull: pc.CULLFACE_NONE }); sea.update();
    const timber = make('MAT_WOOD_PAINTED', { ...V, tile: 2.2, capped: true, snow: 0 }); timber.bumpiness *= 1.7; timber.update();
    const W = { wood: timber, wool: both(make('MAT_FELT_BODY', { ...V, tile: 5, fuzz: 0.35, grain: 1.2, fleck: 0.6, capped: true, snow: 0 })), knit: both(make('MAT_KNIT_CHUNK', { ...V, tile: 5, capped: true, snow: 0 })), woven: both(make('MAT_FABRIC_WOVEN', { ...V, tile: 9, capped: true, snow: 0 })), reed: both(make('MAT_WICKER_REED', { ...V, tile: 6, capped: true, snow: 0 })), iron: metal({}, 0.25, 0.72), brass: M.brass, glaze: both(glaze), glass: sea, fire: G.ember = glow(1, 0), lamp: G.lamplit = glow(0.5) };
    G.things = []; for (const k of THINGS) { G.things.push(put('things-' + k, W[k], e)); yield; }
    put('moons', W.lamp, up); G.fish = put('fish', W.wool, e); G.swing = E('pendulum', e, S.swing.at); G.swing.setLocalEulerAngles(0, Math.atan2(S.swing.z[0], S.swing.z[2]) / RAD, 0); G.bob = put('pendulum', M.brass, G.swing); yield;
    if (S.bed) { G.over = E('over the sleeper', e, S.bed.at); G.over.setLocalEulerAngles(0, Math.atan2(S.bed.z[0], S.bed.z[2]) / RAD, 0); put('tuck', W.wool, G.over); G.over.enabled = false; }
    // what stands on a floor darkens it a little underneath
    { const soft = picture(128, 128, (g, n) => { const d = g.createImageData(n, n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const f = v => Math.max(0, Math.abs(v / (n - 1) * 2 - 1) - 0.40) / 0.60, k = Math.hypot(f(x), f(y)), i = (y * n + x) * 4; d.data[i + 3] = 255 * ease(1, 0, k); } g.putImageData(d, 0, 0); }), dark = new pc.StandardMaterial(); Object.assign(dark, { useLighting: false, diffuse: pc.Color.BLACK, emissive: new pc.Color(0.16, 0.075, 0.04), opacityMap: soft, opacityMapChannel: 'a', opacity: 0.42, blendType: pc.BLEND_NORMAL, depthWrite: false }); dark.update(); G.under = put('under', dark, e); G.under.each((mi, o) => { o.render.receiveShadows = false; }); }
    unseen('blocks', e);
    G.hearth = flame('light indoors', G.base, [-0.2, 2.0, 1.2], 6.5); G.fire = flame('the fire', e, S.glows.fire, 3.2); G.fire.light.color = new pc.Color(1, 0.50, 0.20); G.reading = flame('the lamp', e, S.glows.lamp, 2.6); G.upstairs = flame('the moons', e, S.glows.loft, 2.8);
    for (const t of pieces.slice(first)) { t.snowless = true; t.each(mi => mi.setParameter('uSnowTake', 0)); }      // it doesn't snow indoors
    rooms = true; if (now.state) dressed(now);
  }
  // the roof's pieces in cloths that thin away. Whatever joins the roof later is changed too
  function thinned() {
    for (const t of pieces) { if (t.thinned || t.parent !== G.roof && t.parent !== G.ceiling || !dyed.has(t.material)) continue; let m = thin.get(t.material); if (!m) { const [id, o] = dyed.get(t.material); m = sew(id, { ...o, melt: true }); for (const k of ['bumpiness', 'metalness', 'gloss', 'cull']) m[k] = t.material[k]; m.update(); m.setParameter('uMelt', faded); thin.set(t.material, m); } t.thinned = true; t.wear(m); }
  }
  // each season's growth, made the first time it comes round, hung on the part it belongs to
  function grown(season, parted) {
    for (const k in seasons) for (const [, t] of seasons[k]) t.enabled = k === season; const lot = seasons[season] ||= (S.growth[season] || []).map(k => [k, put(season + '-' + k, cloths.felt, k === 'front' ? G.box : G[k])]);
    if (parted && !lot.some(([k]) => k === 'parted') && lot.some(([k]) => k === 'roof')) lot.push(['parted', put(season + '-roofCut', cloths.felt, G.roof)]);
  }
  function dressed({ state, season, lifted, opened, bare, waiting, mailbox, roofless, within }) {
    const s = S.states[state], parted = opened && !lifted, dusk = s.mood === 'dusk', inside = rooms && (!!s.open || lifted || opened || !!within); if (lifted || roofless) bared(); if (parted) { cut(); if (G.casts.length < 2) G.casts.push(unseen('shadeRoofCut', G.roof)); } grown(season, parted); for (const t of G.whole) t.enabled = !parted; for (const t of G.parted || []) t.enabled = parted; G.casts.forEach((t, i) => { t.enabled = !!i === parted && !roofless; }); G.roof.enabled = !roofless && faded > 0.01;
    for (const [k, t] of seasons[season]) if (k === 'roof' || k === 'parted') t.enabled = !bare && (k === 'parted') === parted; for (const [on, t] of G.walls) t.enabled = on !== !!(lifted || roofless); G.drifts.enabled = season === 'winter'; G.front.enabled = !opened; G.panes(dusk); G.letter.enabled = waiting && !mailbox; G.found.enabled = waiting && mailbox; G.glow.enabled = true; G.glow.light.intensity = dusk ? 0.8 : 0.45; G.lantern.enabled = !opened; G.lantern.light.intensity = dusk ? 2.8 : 2.6; G.glint.enabled = dusk; G.glint.light.intensity = 2.2; G.smoke.enabled = !!s.smoke; G.star.enabled = !inside; for (const [t, far] of G.sewn) t.enabled = far === !!lifted && !parted;
    if (!rooms) return; G.indoors.enabled = G.ceiling.enabled = inside; G.glass(dusk); G.hearth.enabled = inside; G.hearth.light.intensity = lifted ? 1.5 : 1.15; G.hearth.setLocalPosition(-0.2, lifted ? 3.6 : 2.0, 1.2);
    // only the door open: just what a caller sees. The front wall away: all but what hangs on it. The roof up: everything
    const run = opened ? 1 : lifted || within ? 2 : 0; for (const t of G.part) t.use(opened ? 0 : 1); for (const t of G.things) t.use(run); G.fish.enabled = run === 2; G.swing.enabled = G.under.enabled = G.reading.enabled = G.upstairs.enabled = run > 0; G.fire.light.intensity = dusk ? 1.6 : 0.9; G.reading.light.intensity = dusk ? 1.3 : 0.12; G.upstairs.light.intensity = dusk ? 0.9 : 0.1; G.ember.emissiveIntensity = dusk ? 1.15 : 0.9; G.ember.update(); G.lamplit.emissiveIntensity = dusk ? 1.15 : 0.62; G.lamplit.emissive = dusk ? new pc.Color(1, 0.66, 0.34) : new pc.Color(1, 1, 1); G.lamplit.update();
  }
  return {
    /** How one of its cloths was made, as [cloth, choices], for somebody else to make another like it */
    recipe: name => dyed.get(cloths[name]),
    root, parts: G, pieces, shapes, cloths, build, indoors, get ready() { return built && !wanted.length; }, get furnished() { return rooms; },
    get tris() { let n = 0; if (root.enabled) for (const r of root.findComponents('render')) if (r.enabled && r.entity.enabled && !r.layers.includes(shade.id)) for (const mi of r.meshInstances) if (mi.visible) n += mi.mesh.primitive[0].count / 3 * (mi.instancingCount || 1); return Math.round(n); },
    /** state: one of the spec's `states`. lifted: the roof is up. opened: the front wall is away. bare: nothing grows on the roof, to see its line.
     *  waiting: there's a letter, so the flag is up. mailbox: its door is open. washroom, cupboard: so are those. ajar: the front door is, whatever the state says. roofless: the roof isn't there at all. within: all of it shut, and the camera inside */
    show({ state = 'day', season = 'summer', lifted = false, opened = false, bare = false, waiting = false, mailbox = false, washroom = false, cupboard = false, ajar = false, roofless = false, within = false } = {}) { now = { state, season, lifted, opened, bare, waiting, mailbox, washroom, cupboard, ajar, roofless, within }; dressed(now); if (thin) thinned(); },
    /** the same piece in the colours its shapes have now */
    redye(name) { for (const t of pieces) if (t.name === name) t.redye(); },
    /** how much detail to draw: 0 close by, 3 far off */
    weight(k) { if (k !== level) { level = k; wanted.length = 0; for (const t of pieces) t.aim(k); } }, get level() { return level; },
    /** null outdoors, 1 whole, 0 gone. Only a partial roof needs the shader with discard. */
    fade(k) {
      const next = k ?? 1;
      if (next === faded && G.roof.enabled === (next > 0.01 && !now.roofless)) return;
      faded = next;
      if (faded > 0.01 && faded < 1) {
        // Reuse these cloths across zooms and visits. The felt library retains every material made.
        thin = fades;
        thinned();
        for (const m of thin.values()) m.setParameter('uMelt', faded);
      } else if (thin) {
        for (const t of pieces) if (t.thinned) { t.thinned = false; t.wear(t.material); }
        thin = null;
      }
      G.roof.enabled = faded > 0.01 && !now.roofless; for (const n of ['panesRoof', 'skylight', 'moons']) for (const t of pieces) if (t.name === n) t.e.enabled = faded > 0.5;
    },
    step(dt, camera, snap, quiet) {
      if (!root.enabled || !built) return; if (wanted.length) { const [t, k] = wanted.shift(); t.build(k); }
      const go = (x, want, k) => snap || quiet ? want : x + Math.max(-dt * k, Math.min(dt * k, want - x)); open = go(open, S.states[now.state].open || now.ajar ? 1 : 0, 0.8); lift = go(lift, now.lifted ? 1 : 0, 0.7); mail.flag = go(mail.flag, now.waiting ? 0 : 1, 1.4); mail.door = go(mail.door, now.mailbox ? 1 : 0, 1.1); ajar = go(ajar, now.washroom ? 1 : 0, 0.8); peek = go(peek, now.cupboard ? 1 : 0, 1.0); G.flag.setLocalEulerAngles(S.mail.flag * ease(0, 1, mail.flag), 0, 0); G.mailDoor.setLocalEulerAngles(0, S.mail.door * ease(0, 1, mail.door), 0);
      G.hinge.setLocalEulerAngles(0, S.joints.swing * ease(0, 1, open), 0); G.roof.setLocalPosition(0, S.up + S.joints.roofLift * ease(0, 1, lift), 0);
      // the clock ticks and the fish goes round. Both keep still when motion is turned down
      if (rooms && G.indoors.enabled) { G.nook.setLocalEulerAngles(0, G.nookTurn + S.nook.swing * ease(0, 1, peek), 0); G.wash.setLocalEulerAngles(0, G.washTurn + S.wash.swing * ease(0, 1, ajar), 0); if (!quiet && !snap) clock += dt; G.bob.e.setLocalEulerAngles(0, 0, 5 * Math.sin(clock * Math.PI)); if (G.fish.enabled) { const a = clock * 0.55, { o, r } = S.fish; G.fish.e.setLocalPosition(o[0] + Math.cos(a) * r, o[1] + 0.012 * Math.sin(clock * 0.9), o[2] - Math.sin(a) * r); G.fish.e.setLocalEulerAngles(0, a / RAD + 90, 0); } }
      // smoke climbs slowly and wanders. With motion turned down it hangs still
      if (G.smoke.enabled) { const q = camera.getRotation(), [x, y, z] = S.smoke; for (const p of smoke) { if (!quiet && !snap) p.t = (p.t + dt / 12) % 1; const t = p.t, k = 0.30 + 0.62 * t, a = 6.5 * t; p.e.setLocalPosition(x + 0.24 * ease(0, 0.4, t) * Math.sin(a) + 0.35 * t * t, y - 0.05 + 1.7 * t, z); p.e.setLocalScale(k, k, k); p.e.setRotation(q); p.e.rotateLocal(90, 0, 0); p.e.render.meshInstances[0].setParameter('material_opacity', 0.60 * ease(0, 0.10, t) * (1 - ease(0.35, 1, t))); } }
    },
    /** Somebody in bed: how far the quilt's over them, 0 to 1, and how far through a breath they are, -1 to 1 */
    tuck(k, breath = 0) { if (!G.over) return; const on = k > 0.01; if (G.over.enabled !== on) G.over.enabled = on; if (on) { const s = k * (1.08 + 0.012 * breath);      // full enough to clear the hem of a thick jumper
      G.over.setLocalScale(1, s, 1); G.over.setLocalPosition(S.bed.at[0], S.bed.at[1] + 0.40 * (1 - s) + 0.004, S.bed.at[2]); } },
    get opened() { return open; },
  };
}
