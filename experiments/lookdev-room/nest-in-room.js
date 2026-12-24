// Draws the Nest from nest.js in the look-dev room: its bank and grass, its cloths, its light, and what each season and each
// moment changes. It's all made in code but the boulders, which are the Whispering Tree's stone. Nothing indoors is ever
// drawn: behind the curtain there is only a warm glow, and behind the linen, at most one shadow (D-101).
import * as N from './nest.js';
import { nature } from './nature.js';
import { RIG } from './lighting/storybookRig.js';
const BANDS = [-30, -8, -5, -3, -2, -1, 0, 1, 2, 3, 4, 5, 7, 12, 30, 60, 90];      // how high up the sky each stripe of the bowl is, closest together where the eye rests
const RAD = Math.PI / 180, mix = (a, b, t) => a + (b - a) * t, clamp = x => Math.min(1, Math.max(0, x)), ease = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, lin = h => [1, 3, 5].map(i => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2);
const S = N.SIZE, UP = S.step, seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const DAY = { sun: RIG.sun, intensity: RIG.intensity, sky: RIG.sky, ground: RIG.ground, fill: RIG.fill };      // the room's own daylight, with a bluer haze
// The light each moment is painted in. top and low are the sky overhead and at the horizon; fog is the haze that meets it
export const MOODS = {
  day: { ...DAY, fog: '#dde7e4', top: '#3d92f2', low: '#b4d9f8' }, frost: { ...DAY, fog: '#e2dbea', top: '#6fa6ea', low: '#dfe0f2' },
  dusk: { sun: '#ffc6a0', intensity: 0.85, sky: '#b7a2da', ground: '#c08a7c', fill: 0.56, fog: '#e7a084', top: '#43308c', low: '#f79a72' },
  rain: { sun: '#d5daea', intensity: 0.50, sky: '#c2cbe4', ground: '#aaa69c', fill: 0.78, fog: '#a4adc0', top: '#6f7b94', low: '#a9b2c4' },
  night: { sun: '#a9b6ee', intensity: 0.55, sky: '#98a3e2', ground: '#7c7690', fill: 0.64, fog: '#3c4476', top: '#1b2358', low: '#46508a' },
};
/** The ground: the bank round the house, rolling away. The feet of anything outside stand on this. */
export const site = (x, z) => N.bank(x, z) - 0.006 * Math.max(0, Math.hypot(x, z) - 4.5) ** 2 + 0.10 * ease(5, 9, Math.hypot(x, z)) * Math.sin(x * 0.5 + 1) * Math.cos(z * 0.4);

export function nest({ pc, app, make, load }) {
  const device = app.graphicsDevice, root = new pc.Entity('the Nest'), house = new pc.Entity('house'); root.enabled = false; app.root.addChild(root); root.addChild(house); house.setLocalPosition(0, UP, 0);
  const grow = nature({ pc, app, make, hill: site }), { mesh, put } = grow, strands = [], seasons = {}, smoke = [], still = []; let built = false, now = {}, open = 0, tris = 0;
  const E = (name, parent = house, at = [0, 0, 0], turn = 0) => { const e = new pc.Entity(name); e.setLocalPosition(...at); e.setLocalEulerAngles(0, turn, 0); parent.addChild(e); return e; };
  const count = (m, many) => { tris += m.idx.length / 3 * (many ? many.length / 16 : 1); return mesh(m); }, both = m => { m.cull = pc.CULLFACE_NONE; m.update(); return m; };
  const picture = (n, paint, wrap) => { const c = document.createElement('canvas'); c.width = c.height = n; paint(c.getContext('2d'), n); const t = new pc.Texture(device, { width: n, height: n, format: pc.PIXELFORMAT_SRGBA8, mipmaps: true, anisotropy: 4, addressU: wrap ? pc.ADDRESS_REPEAT : pc.ADDRESS_CLAMP_TO_EDGE, addressV: wrap ? pc.ADDRESS_REPEAT : pc.ADDRESS_CLAMP_TO_EDGE }); t.setSource(c); return t; };
  // the wool's own specks, ochre and honey, like flecks of dyed fibre caught in the felt
  const specks = (g, n) => { const r = seeded(77); g.fillStyle = '#fff'; g.fillRect(0, 0, n, n); for (let i = 0; i < 210; i++) { const x = r() * n, y = r() * n, w = n * (0.003 + 0.010 * r() ** 2.5), k = 0.30 + 0.50 * r(); g.fillStyle = `rgba(${r() < 0.75 ? '240,176,84' : '226,146,72'},${k * 0.45})`; for (const [a, b] of [[0, 0], [n, 0], [-n, 0], [0, n], [0, -n]]) for (const q of [1.5, 1.1, 0.7]) { g.beginPath(); g.ellipse(x + a, y + b, w * q * (0.8 + 0.5 * r()), w * q, r() * 3, 0, 7); g.fill(); } } };
  // light of its own: the felt cloths can't glow, so these are plain
  const lamp = (map, k, extra = {}) => { const m = new pc.StandardMaterial(); m.diffuse = pc.Color.BLACK; m.useMetalness = true; m.metalness = 0; m.gloss = 0.1; m.emissive = new pc.Color(1, 1, 1); m.emissiveIntensity = k; m.emissiveMap = map; Object.assign(m, extra); m.update(); return m; };
  // yarn, close to: thousands of short fibres, some dark and some straw, all lying the way the plies run
  const wool = (g, n) => { const r = seeded(31); g.fillStyle = '#e2d6c8'; g.fillRect(0, 0, n, n); g.lineCap = 'round'; for (let i = 0; i < 9000; i++) { const x = r() * n, y = r() * n, l = n * (0.03 + 0.09 * r()), a = (45 + 26 * (r() - 0.5)) * RAD, k = r(); g.strokeStyle = k < 0.42 ? `rgba(120,82,56,${0.14 + 0.30 * r()})` : k < 0.86 ? `rgba(255,240,214,${0.2 + 0.4 * r()})` : `rgba(255,248,226,${0.2 + 0.5 * r()})`; g.lineWidth = n * (0.0010 + 0.0022 * r()); for (const [u, v] of [[0, 0], [n, 0], [-n, 0], [0, n], [0, -n]]) { if (x + u > n * 1.1 || x + u < -n * 0.1 || y + v > n * 1.1 || y + v < -n * 0.1) continue; g.beginPath(); g.moveTo(x + u, y + v); g.lineTo(x + u + Math.cos(a) * l, y + v + Math.sin(a) * l); g.stroke(); } } };
  // wood: long streaks and a few dark pores along the grain. stone: grit and lichen. gauze: a loose open weave
  const streaks = (g, n) => { const r = seeded(8); g.fillStyle = '#f0e6da'; g.fillRect(0, 0, n, n); for (let i = 0; i < 900; i++) { const y = r() * n, x = r() * n, l = n * (0.10 + 0.5 * r()), k = r(); g.fillStyle = k < 0.6 ? `rgba(96,52,22,${0.05 + 0.20 * r()})` : k < 0.9 ? `rgba(255,246,226,${0.1 + 0.25 * r()})` : `rgba(58,28,12,${0.25 + 0.3 * r()})`; const h = n * (k < 0.9 ? 0.002 + 0.007 * r() : 0.002), w = k < 0.9 ? l : l * 0.15; for (const u of [0, -n]) { g.beginPath(); g.ellipse(x + u + w / 2, y + h, w / 2, h, 0, 0, 7); g.fill(); } } };
  const grit = (g, n) => { const r = seeded(4); g.fillStyle = '#d9d3ca'; g.fillRect(0, 0, n, n); for (let i = 0; i < 5200; i++) { const x = r() * n, y = r() * n, w = n * (0.0015 + (r() < 0.05 ? 0.022 : 0.006) * r()), k = r(); g.fillStyle = k < 0.45 ? `rgba(92,80,70,${0.08 + 0.3 * r()})` : k < 0.92 ? `rgba(255,250,238,${0.1 + 0.4 * r()})` : `rgba(160,164,96,${0.1 + 0.3 * r()})`; g.beginPath(); g.ellipse(x, y, w * 1.4, w, r() * 3, 0, 7); g.fill(); } };
  const gauze = (g, n) => { const r = seeded(6); g.fillStyle = '#cdb698'; g.fillRect(0, 0, n, n); for (const down of [0, 1]) for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,248,234,${0.5 + 0.45 * r()})`; const at = (i + 0.2 * r()) / 40 * n, w = n / 40 * (0.45 + 0.25 * r()); down ? g.fillRect(at, 0, w, n) : g.fillRect(0, at, n, w); } };
  const paint = (p, k) => ({ paint: { map: p, tiling: new pc.Vec2(k, k) } });
  const V = { color: '#fdfdfd', vertexColor: true }, C = {};
  const sky = new pc.Entity('sky'), DOME = { pos: [], nor: [], uv: [], col: [], idx: [] }; let dome, stars;

  function build() {
    built = true; const wooden = picture(512, streaks, true);
    Object.assign(C, {
      yarn: (() => { const m = make('MAT_YARN_BRAID', { color: '#bd8a60', vertexColor: true, tile: 1.55, snow: 0.45, paint: { map: picture(1024, wool, true), tiling: new pc.Vec2(1.55, 1.55) } }); m.bumpiness = 1.25; m.update(); return m; })(), fibre: both(make('MAT_FELT_BODY', { color: '#cf9f6c', vertexColor: true, fleck: 0, snow: 0, fuzz: 0.8 })), strand: make('MAT_YARN_BRAID', { ...V, tile: 9, snow: 0 }),
      wall: make('MAT_FELT_BODY', { color: '#ffe5b8', vertexColor: true, tile: 2.4, fleck: 0.40, snow: 0, paint: { map: picture(1024, specks, true), tiling: new pc.Vec2(1, 1) } }), willow: make('MAT_WOOD_PAINTED', { ...V, tile: 2.4, capped: true, snow: 0.35, ...paint(wooden, 2.2) }), wicker: both(make('MAT_WICKER_REED', { color: '#8d5f36', vertexColor: true, snow: 0 })),
      wood: make('MAT_WOOD_PAINTED', { ...V, tile: 1.8, capped: true, snow: 0.5, ...paint(wooden, 1.3) }), door: make('MAT_WOOD_PAINTED', { ...V, tile: 2, capped: true, snow: 0 }), brass: make('MAT_METAL_MUTED', { ...V, tile: 2, snow: 0 }), tin: make('MAT_METAL_MUTED', { ...V, tile: 1.6, snow: 0.4 }),
      stone: make('MAT_PLASTER_CLAY', { ...V, tile: 1.4, capped: true, snow: 0.30, ...paint(picture(512, grit, true), 1.1) }), moss: make('MAT_MOSS_TERRAIN', { ...V, tile: 6, fuzz: 0.4, snow: 0.5 }), felt: both(make('MAT_FELT_BODY', { ...V, tile: 4, fuzz: 0.22, fleck: 0.3, capped: true, snow: 0.5 })), slipper: both(make('MAT_FELT_BODY', { ...V, tile: 4, fleck: 0.9, capped: true, snow: 0.62 })), boot: both(make('MAT_LEATHER_MATTE', { ...V, tile: 4, snow: 0 })),
      linen: both(make('MAT_FABRIC_WOVEN', { color: '#f6dcb8', vertexColor: true, tile: 5, snow: 0, ...paint(picture(512, gauze, true), 2.6) })), curtain: both(make('MAT_KNIT_CHUNK', { color: '#a985b4', vertexColor: true, tile: 3.4, snow: 0 })), snow: both(make('MAT_FELT_BODY', { ...V, tile: 9, fuzz: 0.30, fleck: 0, snow: 0 })),
    });
    // ---- the ground ----
    { const o = { pos: [], uv: [], idx: [] }, A = 144, R = [...Array(74)].map((_, j) => 1.45 + 2.9 * (j / 40) * (j > 40 ? 1 + ((j - 40) / 33) ** 2 * 3.6 : 1)); R.forEach((r, j) => { for (let i = 0; i <= A; i++) { const a = i / A * Math.PI * 2, x = Math.sin(a) * r, z = Math.cos(a) * r; o.pos.push(x, site(x, z), z); o.uv.push(x * 0.12, -z * 0.12); if (j && i < A) { const b = j * (A + 1) + i, c = b - A - 1; o.idx.push(c, b, c + 1, c + 1, b, b + 1); } } });
      const m = new pc.Mesh(device); m.setPositions(o.pos); m.setNormals(pc.calculateNormals(o.pos, o.idx)); m.setUvs(0, o.uv); m.setUvs(1, o.uv); m.setIndices(o.idx); m.update(); tris += o.idx.length / 3; put('bank', m, make('MAT_MOSS_TERRAIN', { color: '#93a046', unit: 1 / 0.12 }), root); }
    const feet = [[0, 0, 2.02]]; for (let i = -9; i <= 9; i++) for (const z of [2.2, 2.6, 3.0, 3.3, 3.5]) { const x = i * 0.22; if (N.onStep(x, z, 0.09)) feet.push([x, z, 0.17]); } for (const [x, z, s] of BOULDERS) feet.push([x, z, s * 0.42]);
    tris += grow.meadow(root, feet, { wide: 9, most: 1900, lush: (x, z) => 0.26 * ease(0.10, 0.6, N.bank(x, z)) + (z < -1.5 ? -0.05 : 0.13) }).grassTriangles;      // thinner round the back
    for (const m of [[[-2.05, 2.55], 0.22, 0.10, 3], [[1.95, 2.95], 0.20, 0.09, 9], [[0.9, 3.55], 0.17, 0.07, 17], [[-0.9, 3.62], 0.15, 0.06, 23]]) grow.moss(root, ...m);
    // ---- the house ----
    const add = (name, o, m, parent = house, opt) => put(name, count(o, opt?.many), m, parent, opt), front = (deg, r, y = 0) => E('front', house, [Math.sin(deg * RAD) * r, y, Math.cos(deg * RAD) * r], deg);
    add('wall', N.wall(), C.wall); { const r = N.roof(); add('roof', r.yarn, C.yarn); for (const k of ['fuzz', 'top']) C[k] = add('loose fibres', N.fibre(), C.fibre, house, { many: r[k], shade: false }); } add('her yarn', N.herYarn(), C.strand);
    { const w = N.weave(); add('weave', w.willow, C.willow); add('behind the weave', w.back, C.wicker); }
    const win = front(S.windowAt, 2.115, S.windowUp); add('window ring', N.windowRing(), C.wood, win); const pane = N.linen(), glass = [['linen', C.linen]]; { const fit = { emissiveMapTiling: new pc.Vec2(1 / 1.127, -1 / 0.98), emissiveMapOffset: new pc.Vec2(0.5, 0.5 + 1 / 0.98), cull: pc.CULLFACE_NONE }; for (const [n, shadow] of [['lit', false], ['reading', true]]) glass.push([n, lamp(picture(512, (g, k) => N.glowPicture(g, k, shadow)), 1.25, fit)]); } const pm = count(pane); C.panes = {}; for (const [n, m] of glass) C.panes[n] = put(n, pm, m, win, { at: [0, 0, -0.10], shade: false });
    const way = front(S.doorAt, 2.10); add('door frame', N.doorFrame(), C.wood, way); C.hinge = E('hinge', way, [-S.door[0] / 2, 0, -0.03]); add('door', N.doorLeaf(), C.door, C.hinge); add('knocker', N.knocker(), C.brass, C.hinge);
    C.inside = E('behind the door', way); C.drape = E('curtain', C.inside, [S.door[0] / 2, 0, -0.17]); add('curtain', N.curtain(), C.curtain, C.drape, { at: [-S.door[0] / 2, 0, 0] }); { const w = S.door[0] / 2 + 0.04, h = S.door[1] + 0.08, o = { pos: [-w, 0, 0, w, 0, 0, w, h, 0, -w, h, 0], nor: [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], uv: [0, 1, 1, 1, 1, 0, 0, 0], col: Array(16).fill(1), idx: [0, 1, 2, 0, 2, 3] }; put('warm light', mesh(o), lamp(picture(64, (g, n) => { const q = g.createLinearGradient(0, 0, 0, n); q.addColorStop(0, '#f0a746'); q.addColorStop(0.5, '#ffd98a'); q.addColorStop(1, '#e8963c'); g.fillStyle = q; g.fillRect(0, 0, n, n); }), 1.3), C.inside, { at: [0, 0, -0.32], shade: false }); }
    add("Button's door", N.buttonsDoor(), C.wood, front(S.holeAt, 2.135, S.holeUp)); add('stovepipe', N.pipe(), C.tin);
    { const s = N.doorstep(), r = seeded(9), many = []; add('doorstep', s.stone, C.stone, root); for (const [x, y, z, a, side] of s.spots) N.stand(many, [x, y - 0.012, z], [Math.cos(a) * (side ? 0.8 : 0.2), 1, Math.sin(a) * (side ? 0.8 : 0.2)], r() * 6.3, 0.060 + 0.055 * r()); C.edge = add('moss on the step', N.mossKnob(), C.moss, root, { many, shade: false }); }
    const pair = (name, o, m, list) => { const g = count(o), e = E(name, root); for (const [x, y, z, t] of list) put(name, g, m, E(name, e, [x, y, z], t)); return e; };
    pair('slippers', N.slipper(), C.slipper, [[-1.46, UP, 2.62, -20], [-0.80, UP, 2.64, 16]]); C.boots = pair('boots', N.boot(), C.boot, [[-0.37, UP, 2.62, 6], [-0.17, UP, 2.60, -10]]);
    C.chairs = pair('chairs', N.chair(), C.wood, [[-2.15, site(-2.15, 4.3), 4.3, 52], [2.35, site(2.35, 4.3), 4.3, -52]]);
    { const t = N.telescope(), e = C.scope = E('telescope', root, [SCOPE.x, site(SCOPE.x, SCOPE.z), SCOPE.z], SCOPE.turn); add('tripod', t.wood, C.wood, e); add('tube', t.brass, C.brass, e); }
    // ---- winter's own ----
    const w = C.winter = E('winter'); add('snow on the roof', N.roofSnow(), C.snow, w); add('snow on the weave', N.rimSnow(), C.snow, w); add('snow on the pipe', N.pipeSnow(), C.snow, w);
    // ---- light and smoke ----
    const flame = (name, parent, at, range) => { const l = new pc.Entity(name); l.addComponent('light', { type: 'omni', color: new pc.Color(1, 0.70, 0.34), intensity: 1, range, falloffMode: pc.LIGHTFALLOFF_LINEAR, castShadows: false }); l.setLocalPosition(...at); parent.addChild(l); return l; }; C.glow = flame('window light', win, [0, -0.1, 0.62], 2.5); C.spill = flame('door light', way, [-0.25, 1.0, 0.38], 2.0);
    const puff = picture(64, (g, n) => { const q = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); q.addColorStop(0, 'rgba(255,255,255,.55)'); q.addColorStop(0.5, 'rgba(255,255,255,.22)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, n, n); }), breath = C.breath = new pc.StandardMaterial(); Object.assign(breath, { useLighting: false, useFog: false, diffuse: pc.Color.BLACK, emissive: new pc.Color(0.8, 0.82, 0.92), opacityMap: puff, opacityMapChannel: 'a', opacity: 0.5, blendType: pc.BLEND_NORMAL, depthWrite: false, cull: pc.CULLFACE_NONE }); breath.update(); C.smoke = E('smoke');
    for (let i = 0; i < 22; i++) { const e = new pc.Entity('puff'); e.addComponent('render', { type: 'plane', material: breath, castShadows: false, receiveShadows: false }); C.smoke.addChild(e); smoke.push({ e, t: i / 22 }); }
    // ---- the sky: a painted bowl that goes wherever the eye goes ----
    BANDS.forEach((up, j) => { for (let i = 0; i <= 24; i++) { const v = up * RAD, a = i / 24 * Math.PI * 2; DOME.pos.push(Math.cos(v) * Math.sin(a) * 85, Math.sin(v) * 85, Math.cos(v) * Math.cos(a) * 85); DOME.uv.push(0, 0); if (j && i < 24) { const b = (j - 1) * 25 + i; DOME.idx.push(b, b + 1, b + 25, b + 1, b + 26, b + 25); } } }); DOME.nor = DOME.pos.map(x => -x / 85);
    const paintless = o => { const m = new pc.StandardMaterial(); Object.assign(m, { useLighting: false, useFog: false, diffuse: pc.Color.BLACK, emissive: new pc.Color(1, 1, 1), cull: pc.CULLFACE_NONE, depthWrite: false, ...o }); m.update(); return m; }; root.addChild(sky); C.air = paintless({ emissiveVertexColor: true, vertexColorGamma: false });
    { const r = seeded(15), o = { pos: [], nor: [], uv: [], col: [], idx: [] }; for (let i = 0; i < 1500; i++) { const v = mix(1, 80, r() ** 2.2) * RAD, a = r() * 6.283, d = [Math.cos(v) * Math.sin(a), Math.sin(v), Math.cos(v) * Math.cos(a)], s = 0.045 + 0.075 * r() ** 4, x = [Math.cos(a), 0, -Math.sin(a)], y = [-Math.sin(v) * Math.sin(a), Math.cos(v), -Math.sin(v) * Math.cos(a)], f = o.pos.length / 3; for (const [p, q] of [[-1, 0], [0, -1], [1, 0], [0, 1]]) { o.pos.push(...d.map((k, m) => k * 84 + (x[m] * p + y[m] * q) * s)); o.nor.push(0, 1, 0); o.uv.push(0, 0); o.col.push(1, 1, 1, 1); } o.idx.push(f, f + 1, f + 2, f, f + 2, f + 3); } stars = put('stars', mesh(o), paintless({ emissive: new pc.Color(1, 0.95, 0.82), blendType: pc.BLEND_ADDITIVE }), sky, { shade: false }); }
  }
  function air(m) { const top = lin(m.top), low = lin(m.low); DOME.col = []; for (const up of BANDS) { const k = ease(-3, 7, up); for (let i = 0; i <= 24; i++) DOME.col.push(...low.map((x, n) => mix(x, top[n], k)), 1); } dome?.destroy(); dome = put('air', mesh(DOME), C.air, sky, { shade: false }); dome.render.receiveShadows = false; }
  // each season's leaves and flowers, made the first time it comes round
  function dress(season) { for (const k in seasons) seasons[k].enabled = k === season; if (seasons[season]) return; const e = seasons[season] = E(season, root), d = N.dressing(season); for (const k in d.lots) if (d.lots[k].length) put(k, count(d.shapes[k], d.lots[k]), C.felt, e, { many: d.lots[k], shade: k.startsWith('ivy') }); }
  // Strands go in one at a time, in the order they're given, and nothing here takes one out: a roof with fewer is only an earlier day
  function wear(n) { for (let i = 0; i < N.STRANDS.length; i++) { if (i < n && !strands[i]) strands[i] = put('strand ' + (i + 1), count(N.strand(i)), C.strand, house); if (strands[i]) strands[i].enabled = i < n; } }
  let stones = null; const boulders = () => stones ||= load('stone.glb', 'container').then(f => { let cloth; for (const [x, z, s, t] of BOULDERS) { const e = f.instantiateRenderEntity({ castShadows: true, receiveShadows: true }); for (const r of e.findComponents('render')) for (const mi of r.meshInstances) mi.material = cloth ||= make('MAT_FELT_BODY', { color: '#dcf4e4', fleck: 0, fuzz: 0.4, capped: true, snow: 1, paint: { map: mi.material.diffuseMap } }); e.setLocalScale(s, s, s); e.setLocalPosition(x, site(x, z) - 0.03 * s, z); e.setLocalEulerAngles(0, t, 0); root.addChild(e); } }).catch(e => { stones = null; throw e; });
  return {
    states: N.STATES, most: N.STRANDS.length, ready: boulders, get tris() { return Math.round(tris); },
    mood: (moment, season) => MOODS[N.STATES[moment].mood === 'day' && season === 'winter' ? 'frost' : N.STATES[moment].mood],
    /** moment: one of STATES. strands: how many have been given. guests: she's outside, so her boots are on her feet */
    show(on, { moment = 'house', season = 'summer', tint = [1, 1, 1], strands: n = 1, guests = false } = {}) {
      root.enabled = on; if (!on) return; if (!built) build(); const s = N.STATES[moment], was = now; now = { moment, season };
      if (was.season !== season) { dress(season); grow.season(season, tint); } wear(n); C.winter.enabled = season === 'winter'; C.top.enabled = C.edge.enabled = season !== 'winter';
      for (const k in C.panes) C.panes[k].enabled = k === (!s.lit ? 'linen' : s.shadow ? 'reading' : 'lit'); C.glow.enabled = !!s.lit; C.glow.light.intensity = s.mood === 'night' ? 0.60 : 0.35; C.spill.enabled = !!s.open;
      C.smoke.enabled = !!s.smoke; C.breath.emissive = new pc.Color(...(s.mood === 'night' ? [0.42, 0.46, 0.66] : [0.72, 0.75, 0.84])); C.breath.update(); C.boots.enabled = !!s.boots && !guests; C.chairs.enabled = !!s.chairs; C.scope.enabled = !!s.scope;
      air(s.mood === 'day' ? MOODS[season === 'winter' ? 'frost' : 'day'] : MOODS[s.mood]); stars.enabled = s.mood === 'night' || s.mood === 'dusk';
    },
    step(dt, camera, snap, quiet) {
      if (!root.enabled) return; sky.setPosition(camera.getPosition()); const want = N.STATES[now.moment].open ? 1 : 0; open = snap || quiet ? want : open + Math.max(-dt * 0.8, Math.min(dt * 0.8, want - open)); C.hinge.setLocalEulerAngles(0, 97 * ease(0, 0.8, open), 0); C.inside.enabled = open > 0.01; C.drape.setLocalScale(mix(0.22, 1, ease(0.55, 1, open)), 1, 1);
      // smoke climbs slowly and wanders. With motion turned down it hangs still
      if (C.smoke.enabled) { const q = camera.getRotation(); for (const p of smoke) { if (!quiet && !snap) p.t = (p.t + dt / 11) % 1; const t = p.t, k = 0.15 + 0.34 * t, a = 7.5 * t; p.e.setLocalPosition(N.smokeFrom[0] + 0.17 * ease(0, 0.4, t) * Math.sin(a) + 0.22 * t * t, N.smokeFrom[1] - 0.06 + 1.35 * t, N.smokeFrom[2]); p.e.setLocalScale(k, k, k); p.e.setRotation(q); p.e.rotateLocal(90, 0, 0); p.e.render.meshInstances[0].setParameter('material_opacity', 0.52 * ease(0, 0.10, t) * (1 - ease(0.35, 1, t))); } }
    },
  };
}
// where the boulders lie: [x, z, size, turn]
const BOULDERS = [[-2.85, 2.35, 0.55, 20], [-2.15, 3.85, 0.56, 130], [2.75, 2.60, 0.52, 250], [2.75, 5.0, 0.46, 60], [0.15, 5.4, 0.36, 190], [-3.4, 3.9, 0.45, 300], [3.55, 3.9, 0.7, 10]];
/** The telescope, turned to the evening sky, and the spot she stands on, as far behind it as in the game. */
export const SCOPE = { x: -3.5, z: 5.0, turn: 62 };
export const herSpot = [SCOPE.x + Math.sin(SCOPE.turn * RAD) * 1.08, SCOPE.z + Math.cos(SCOPE.turn * RAD) * 1.08];
