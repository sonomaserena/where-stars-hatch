// The look-dev room: the PBR textile library on a doll, a box, a basket, a stump and a wall of pincushions, under the storybook
// light. A standalone page. The game doesn't import it, and it only borrows Mrs. Birdsong's own files to stand her beside it.
import * as pc from 'playcanvas';
import { MeshoptDecoder } from 'meshoptimizer/decoder';
import { TEXTILES, TEX_SNOW_OVERLAY, ALL_FILES, HAIR, HAIR_FILES, HAIR_DYES, SKIN_TONES, filesOf } from '../../game/src/look/textileRegistry.js';
import { COTTAGE } from './cottage-cloths.js'; Object.assign(TEXTILES, COTTAGE);      // on trial, in this room only
import { createFelt, LOOK } from '../../game/src/look/felt.js';
import { storybookRig } from '../../game/src/look/storybookRig.js';
import { nature } from './nature.js';
import { grove } from './trees-in-room.js';
import { PLANTS, TREES } from './trees.js';
import { nest, site, herSpot, SCOPE } from './nest-in-room.js';
import { cottage, STOOP, ALOFT } from './cottage-in-room.js';
import { planets } from './planets-in-room.js';
import { feltYarn, STUDIO as HERS } from '../../game/src/render/felt-yarn.js';
import { feltSkin } from '../../game/src/render/felt-skin.js';
import { woolTile } from '../../game/src/render/felt.js';
import { actor } from '../../game/src/render/acting.js';
import { pose as birdPose } from '../../game/src/core/acting.js';

const $ = id => document.getElementById(id), canvas = $('c'), TEST = window.__TEST, FOV = 28, V = (...a) => new pc.Vec3(...a), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const app = new pc.Application(canvas, { graphicsDeviceOptions: { antialias: true, alpha: false, preserveDrawingBuffer: !!TEST, powerPreference: 'high-performance' } });
app.setCanvasFillMode(pc.FILLMODE_FILL_WINDOW); app.setCanvasResolution(pc.RESOLUTION_AUTO); app.graphicsDevice.maxPixelRatio = Math.min(devicePixelRatio || 1, 2);
const camera = new pc.Entity('camera'); camera.addComponent('camera', { fov: FOV, nearClip: 0.1, farClip: 60 }); app.root.addChild(camera);
pc.meshoptInitialize({ decoder: MeshoptDecoder });
const rig = storybookRig(pc, app, camera), felt = createFelt(pc, app), near = f => new URL(f, location.href).href;
const load = (f, type, data) => new Promise((ok, no) => { const a = new pc.Asset(f, type, { url: near(f), filename: f.split('/').pop() }, data); a.on('load', () => ok(a.resource)); a.on('error', e => no(new Error(f + ': ' + e))); app.assets.add(a); app.assets.load(a); });
app.start(); app.autoRender = false;

const maps = {}, FIRST = ALL_FILES.filter(f => !HAIR_FILES.includes(f)); let got = 0;
const unpack = async f => { const t = await load('pbr/' + f, 'texture'); t.addressU = t.addressV = pc.ADDRESS_REPEAT; t.anisotropy = 4; maps[f] = t; };
const [dollFile, bookFile, face, knit] = await Promise.all([load('doll.glb', 'container'), load('recipe-book.glb', 'container'), load('doll-face.png', 'texture'), load('doll-knit.jpg', 'texture'), ...FIRST.map(async f => { await unpack(f); $('say').textContent = `Unpacking the cloth… ${++got} of ${FIRST.length}`; })]);
felt.snowMaps(maps[TEX_SNOW_OVERLAY.normal], maps[TEX_SNOW_OVERLAY.roughness]);
for (const t of [face, knit]) t.anisotropy = 4;
felt.wool(new pc.Texture(app.graphicsDevice, { name: 'matted wool', width: 1024, height: 1024, format: pc.PIXELFORMAT_RGBA8, mipmaps: true, addressU: pc.ADDRESS_REPEAT, addressV: pc.ADDRESS_REPEAT, anisotropy: 4, levels: [woolTile(1024)] }));      // the same tile Mrs. Birdsong's skin is made of
// For PlayCanvas's plain shader, which can't read the face as thread and blush: the same face as an ordinary picture, on the brown it was made for
let plainFace = null; const flatFace = () => plainFace ??= (() => {
  const n = 1024, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(face.getSource(), 0, 0, n, n); const p = g.getImageData(0, 0, n, n), d = p.data, skin = [99, 59, 47], dark = [16, 9, 9], light = [50, 33, 32];
  for (let i = 0; i < d.length; i += 4) { const [r, s, b] = [d[i] / 255, d[i + 1] / 255, d[i + 2] / 255]; for (let k = 0; k < 3; k++) { const cloth = skin[k] * (1 - r * [0, 0.26, 0.27][k]), thread = b > 0.87 ? 250 : dark[k] + (light[k] - dark[k]) * Math.min(1, b / 0.8); d[i + k] = cloth + (thread - cloth) * s; } }
  g.putImageData(p, 0, 0); const t = new pc.Texture(app.graphicsDevice, { width: n, height: n, format: pc.PIXELFORMAT_SRGBA8, mipmaps: true, anisotropy: 4 }); t.setSource(c); return t; })();
const make = (id, o) => felt.make(id, { maps, ...o });

// ---------- the doll ----------
// Three ways to draw them, best first. After each the page looks to see whether they're really there (dollShows, below):
// 0 our own copy, with even cloth;  1 the game's own file, which is known to draw on Serena's iPhone, with Meshy's uneven
// layout;  2 that file with PlayCanvas's plain shader.
let doll, skin, locks = [], hairNow = 'MAT_YARN_BRAID', way = +new URLSearchParams(location.search).get('way') || 0;
// the wool on the hair. Only the surface changes, never the hair's shape
const wools = {}, wool = id => wools[way + id] || (wools[way + id] = make(id, { uv: way ? 0 : 1, stock: way > 0, vertexColor: !HAIR.includes(id), snow: 0 }));       // the model's own near-black would swallow the new wools, so those are dyed instead
const comb = id => { hairNow = id; for (const mi of locks) mi.material = wool(id); };
async function dress() {
  const file = way ? await load('game-doll.glb', 'container') : dollFile, o = { stock: way > 1, uv: way ? 0 : 1 }, worn = new Map(); locks = []; doll?.destroy(); doll = file.instantiateRenderEntity({ castShadows: true, receiveShadows: true }); app.root.addChild(doll);
  const cloth = { 'Deep skin': m => skin = make('MAT_FELT_BODY', { ...o, unit: way ? 2.34 : 1, paint: way > 1 ? { ...m, map: flatFace(), over: '#633b2f' } : { ...m, map: face, face: true } }), 'Coiled hair': () => wool(hairNow), 'rolled-collar': m => make('MAT_KNIT_CHUNK', { ...o, paint: m }), 'Knit sweater': m => make('MAT_KNIT_CHUNK', { ...o, paint: { ...m, map: knit } }), 'Corduroy trousers': m => make('MAT_FABRIC_WOVEN', { ...o, paint: m }) };
  for (const r of doll.findComponents('render')) for (const mi of r.meshInstances) { const old = mi.material, kind = Object.keys(cloth).find(k => old.name.includes(k)); if (!kind) throw new Error('No cloth for ' + old.name); if (!worn.has(old)) worn.set(old, cloth[kind]({ map: old.diffuseMap, tiling: old.diffuseMapTiling, offset: old.diffuseMapOffset })); mi.material = worn.get(old); if (kind === 'Coiled hair') { mi.node.isHair = true; locks.push(mi); } }
  doll.addComponent('anim', { activate: true, speed: still ? 0 : 1 }); doll.anim.assignAnimation('Idle', file.animations.find(a => a.resource.name === 'Idle').resource, undefined, 1, true);
}
await dress();
/** Dye the doll's skin. Her painted eyes, brows, smile and blush stay. */
// This light washes the red out of pale cloth, so light tones came out grey-beige. They're dyed a little warmer to come out the peach on CH-10
const warmed = hex => { const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)), t = Math.min(1, Math.max(0, (r - 185) / 38)); return '#' + [r, g * (1 - 0.075 * t), b * (1 - 0.105 * t)].map(x => Math.round(x).toString(16).padStart(2, '0')).join(''); };
export const setDollSkinTone = hex => felt.applyTint(skin, warmed(hex)); window.setDollSkinTone = setDollSkinTone;

// ---------- the things around her ----------
function solid(name, mesh, material, at = [0, 0, 0], turn = [0, 0, 0], parent = app.root) { const e = new pc.Entity(name); e.addComponent('render', { meshInstances: [new pc.MeshInstance(mesh, material)], castShadows: true, receiveShadows: true }); e.setLocalPosition(...at); e.setLocalEulerAngles(...turn); parent.addChild(e); return e; }
// a shape turned on a wheel from [radius, height] points, measured in scene units so a cloth keeps its scale. wob makes it handmade
function turned(points, { around = 48, wob = () => 0, upright = false, hollows = false } = {}) {
  const pos = [], uv = [], idx = [], dark = [], widest = Math.max(...points.map(p => p[0])), laps = Math.max(1, Math.round(2 * Math.PI * widest)); let along = 0;
  points.forEach(([r, y], i) => { if (i) along += Math.hypot(r - points[i - 1][0], y - points[i - 1][1]); for (let k = 0; k <= around; k++) { const a = k / around * 2 * Math.PI, w = r + wob(a, y) * Math.min(1, r * 6); pos.push(Math.cos(a) * w, y, Math.sin(a) * w); uv.push(...(upright ? [along, k / around * laps] : [-k / around * laps, along])); if (hollows) { const s = 0.16, deep = (wob(a - s, y) + wob(a + s, y)) / 2 - wob(a, y), c = Math.round(255 * Math.min(1, Math.max(0.35, 1 - Math.max(0, deep) * 45))); dark.push(c, c, c, 255); } } });
  for (let i = 0; i < points.length - 1; i++) for (let k = 0; k < around; k++) { const a = i * (around + 1) + k, b = a + around + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const n = pc.calculateNormals(pos, idx); for (let i = 0; i < points.length; i++) { const a = i * (around + 1) * 3, b = a + around * 3; for (let k = 0; k < 3; k++) n[a + k] = n[b + k] = (n[a + k] + n[b + k]) / 2; }      // no seam where it closes
  const m = new pc.Mesh(app.graphicsDevice); m.setPositions(pos); m.setNormals(n); m.setUvs(0, uv); m.setUvs(1, uv); if (hollows) m.setColors32(dark); m.setIndices(idx); m.update(); return m;
}
const hill = (x, z) => 0.05 * Math.sin(x * 1.1 + 0.6) * Math.cos(z * 0.9) * Math.min(1, Math.hypot(x, z) / 2) - 0.012 * Math.max(0, Math.hypot(x, z) - 2) ** 2;
let ground; { const S = 72, R = 9, pos = [], uv = [], idx = []; for (let j = 0; j <= S; j++) for (let i = 0; i <= S; i++) { const x = (i / S - 0.5) * 2 * R, z = (j / S - 0.5) * 2 * R; pos.push(x, hill(x, z), z); uv.push(x * 0.12, -z * 0.12); } for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const a = j * (S + 1) + i, b = a + S + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const m = new pc.Mesh(app.graphicsDevice); m.setPositions(pos); m.setNormals(pc.calculateNormals(pos, idx)); m.setUvs(0, uv); m.setUvs(1, uv); m.setIndices(idx); m.update(); ground = solid('ground', m, make('MAT_MOSS_TERRAIN', { color: '#8c9159', unit: 1 / 0.12 })); ground.render.castShadows = false; }
const set = new pc.Entity('set'); app.root.addChild(set);
const grow = nature({ pc, app, make, hill }), stump = [-1.28, hill(-1.28, -0.35) - 0.01, -0.35], cut = grow.stump(set, stump);
for (const m of [[[-0.86, 0.10], 0.17, 0.075, 3], [[-1.72, 0.12], 0.13, 0.06, 9], [[0.60, -0.36], 0.11, 0.05, 17]]) grow.moss(set, ...m);
const field = new pc.Entity('meadow'); app.root.addChild(field); window.MEADOW = grow.meadow(field, [[0, 0, 0.42], [0.62, 0, 0.42], [-0.95, 0, 0.45], [-1.28, -0.35, 0.60], [0.98, -0.62, 0.40], [-0.86, 0.10, 0.17], [-1.72, 0.12, 0.13], [0.60, -0.36, 0.11]]);
const wicker = make('MAT_WICKER_REED', { color: '#c2935c' }); wicker.cull = pc.CULLFACE_NONE; wicker.twoSidedLighting = true; wicker.update();
const basket = [0.98, hill(0.98, -0.62) - 0.01, -0.62]; solid('basket', turned([[0.0, 0.01], [0.26, 0.0], [0.29, 0.04], [0.34, 0.2], [0.37, 0.38], [0.355, 0.385], [0.32, 0.2], [0.26, 0.08], [0, 0.07]]), wicker, basket, [0, 0, 0], set);
const rope = make('MAT_YARN_BRAID', { color: '#e3cfa6' }); { const ring = []; for (let i = 0; i <= 12; i++) { const a = i / 12 * 2 * Math.PI; ring.push([0.365 + Math.cos(a) * 0.032, 0.385 + Math.sin(a) * 0.032]); } solid('basket rim', turned(ring), rope, basket, [0, 0, 0], set); }
for (const [x, y, z, r, c] of [[-0.12, 0.33, 0.05, 0.15, '#c98a9c'], [0.13, 0.32, 0.08, 0.14, '#8fa3b8'], [0.02, 0.34, -0.14, 0.15, '#e0b567']]) { const p = []; for (let i = 0; i <= 16; i++) { const a = i / 16 * Math.PI; p.push([Math.sin(a) * r, -Math.cos(a) * r]); } solid('ball of yarn', turned(p, { around: 32 }), make('MAT_YARN_BRAID', { color: c, tile: 4.5 }), [basket[0] + x, basket[1] + y, basket[2] + z], [x * 300, 0, 60 + z * 200], set); }
function meshy(file, scale, dress, at, turn) { const e = file.instantiateRenderEntity({ castShadows: true, receiveShadows: true }); for (const r of e.findComponents('render')) for (const mi of r.meshInstances) mi.material = dress(mi.material.name); e.setLocalScale(scale, scale, scale); e.setLocalPosition(...at); e.setLocalEulerAngles(...turn); set.addChild(e); return e; }
const dyed = {}, once = (k, f) => dyed[k] || (dyed[k] = f());
// Mallow's recipe book, as on CH-22-mallow.png: honey cloth, cream pages and stitches, a rose ribbon
meshy(bookFile, 0.5, n => once(n, () => n.startsWith('Thread') ? make('MAT_YARN_BRAID', { color: { 'Thread-pink': '#d98b8f', 'Thread-green': '#8a8f5a', 'Thread-cream': '#f3e3c3' }[n] }) : make('MAT_FABRIC_WOVEN', { color: n === 'Book-2' ? '#cd9244' : n === 'Ribbon' ? '#cf7f80' : '#f1e4c8', fleck: n === 'Book-2' ? 0.55 : 0 })), [stump[0] + 0.06, stump[1] + cut + 0.062, stump[2] + 0.06], [-90, 24, 0]);

// ---------- the trees and bushes, one at a time, in the middle of the meadow ----------
const trees = grove({ pc, app, make, mesh: grow.mesh, put: grow.put, hill, load }), GROVE = [...TREES.map(id => [id, PLANTS[id].name]), ['bushes', 'Bushes']];
// ---------- the Nest, on a bank of its own ----------
const home = nest({ pc, app, make, load, sun: rig.sun });
// ---------- the player's cottage, on a lawn of its own ----------
const hearth = cottage({ pc, app, make, sun: rig.sun, load });
// ---------- the planets, on the sheet's own parchment, a long way behind everything ----------
const sky = planets({ pc, app, make, mesh: grow.mesh, put: grow.put }), PARCHMENT = '#fdeeda';

// ---------- pincushions, one for each cloth in the registry, three to a row. Add a cloth there and its ball appears here ----------
const cushions = new pc.Entity('pincushions'), HUE = { MAT_FELT_BODY: '#e2a367', MAT_KNIT_CHUNK: '#b99cc0', MAT_YARN_BRAID: '#b98d5c', MAT_FABRIC_WOVEN: '#7d8fb0', MAT_LEATHER_MATTE: '#8d5a3c', MAT_WOOD_PAINTED: '#8fae9f', MAT_WICKER_REED: '#c2935c', MAT_MOSS_TERRAIN: '#8f9a63', MAT_METAL_MUTED: '#c9a35c' }; cushions.setPosition(0, 0, -40); app.root.addChild(cushions); let pin;
{ const p = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI; p.push([Math.sin(a) * 0.36, -Math.cos(a) * 0.36]); } const ball = turned(p, { around: 72 }); pin = ids => Object.keys(TEXTILES).forEach((id, i) => ids.includes(id) && solid(id, ball, make(id, { color: HUE[id] || TEXTILES[id].color || '#cbb8a0', tile: TEXTILES[id].tile / 2.4 }), [(i % 3 - 1) * 0.84, 1.84 - Math.floor(i / 3) * 0.84, 0], [0, 0, 0], cushions)); pin(Object.keys(TEXTILES).filter(id => !HAIR.includes(id) && !COTTAGE[id])); }
// the hair wools, fetched the first time anybody asks for them, so a phone that never looks never carries them
let hairy = null; const fetchHair = () => hairy || (hairy = (async () => { $('say').textContent = 'Fetching the hair wools…'; $('say').hidden = false; await Promise.all(HAIR_FILES.map(unpack)); pin(HAIR); $('say').hidden = true; })().catch(e => { hairy = null; $('say').textContent = "The hair wools couldn't be fetched. Try again in a moment."; throw e; }));
// and the cottage's planks, fetched only when somebody opens Cloths or The Cottage
let stocked = null; const fetchCottage = () => stocked || (stocked = (async () => { $('say').textContent = "Fetching the cottage's planks…"; $('say').hidden = false; await Promise.all([hearth.ready(), ...Object.values(COTTAGE).flatMap(filesOf).map(unpack)]); pin(Object.keys(COTTAGE)); $('say').hidden = true; })().catch(e => { stocked = null; $('say').textContent = "The cottage's planks couldn't be fetched. Try again in a moment."; throw e; }));

// ---------- rain: two still sheets of threads that take turns falling ----------
const rain = new pc.Entity('rain'); { const pos = []; for (let i = 0; i < 260; i++) { const x = (Math.random() - 0.5) * 7, y = Math.random() * 5, z = (Math.random() - 0.5) * 6, l = 0.10 + Math.random() * 0.12; pos.push(x, y, z, x + 0.012, y + l, z); } const m = new pc.Mesh(app.graphicsDevice); m.setPositions(pos); m.update(pc.PRIMITIVE_LINES); const w = new pc.StandardMaterial(); w.useLighting = false; w.useSkybox = false; w.diffuse = pc.Color.BLACK; w.emissive = new pc.Color(0.85, 0.88, 1); w.opacity = 0.3; w.blendType = pc.BLEND_NORMAL; w.depthWrite = false; w.update(); for (const y of [0, 5]) { const e = solid('threads', m, w, [0, y, 0], [0, 0, 0], rain); e.render.castShadows = false; } rain.enabled = false; app.root.addChild(rain); }

// ---------- snow, falling as slowly as the rain falls fast: little pats of white felt, in two still sheets that take turns ----------
const flakes = new pc.Entity('snowfall'); { const pos = [], idx = [], r = Math.random; for (let i = 0; i < 260; i++) { const c = [(r() - 0.5) * 9, r() * 6, r() * 6 - 4.2], s = 0.009 + 0.011 * r() ** 2, f = pos.length / 3; for (let j = 0; j < 12; j++) { const y = j ? j === 11 ? -1 : j < 6 ? 0.447 : -0.447 : 1, a = (j - 1) % 5 * 1.2566 + (j > 5 ? 0.628 : 0), w = Math.sqrt(1 - y * y); pos.push(c[0] + Math.cos(a) * w * s, c[1] + y * s, c[2] + Math.sin(a) * w * s); } for (let k = 0; k < 5; k++) { const a = 1 + k, b = 1 + (k + 1) % 5, d = 6 + k, e = 6 + (k + 1) % 5; for (const t of [[0, b, a], [a, b, d], [b, e, d], [11, d, e]]) idx.push(...t.map(q => f + q)); } }
  const m = new pc.Mesh(app.graphicsDevice); m.setPositions(pos); m.setIndices(idx); m.update(); const w = new pc.StandardMaterial(); w.useLighting = false; w.useSkybox = false; w.diffuse = pc.Color.BLACK; w.emissive = new pc.Color(0.97, 0.97, 1); w.update(); for (const y of [0, 6]) { const e = solid('flakes', m, w, [0, y, 0], [0, 0, 0], flakes); e.render.castShadows = false; } flakes.enabled = false; app.root.addChild(flakes); }

// ---------- Mrs. Birdsong, from the game's own files, fetched only when she's asked for ----------
let bird = null, coming = null; const fy = feltYarn(pc), herLight = new pc.Entity('her light'); herLight.enabled = false; app.root.addChild(herLight);
herLight.addChild(fy.lamp('key', HERS.key, { castShadows: true, shadowType: pc.SHADOW_PCF5_32F, shadowResolution: 2048, shadowDistance: 11, numCascades: 1, shadowBias: 0.2, normalOffsetBias: 0.05, shadowIntensity: 0.32 })); herLight.addChild(fy.lamp('fill', HERS.fill)); herLight.addChild(fy.studioBackLight());
const invite = () => coming || (coming = (async () => {
  $('say').textContent = 'Fetching Mrs. Birdsong…'; $('say').hidden = false; fy.draco({ js: near('draco_decoder_gltf.js'), wasm: near('draco_decoder_gltf.wasm'), workers: 2 });
  const [file, grain, baked] = await Promise.all([load('mrs-birdsong-r02.glb', 'container'), load('felt-grain.webp', 'texture'), fetch(near('mrs-birdsong-r02-skin.bin')).then(r => r.arrayBuffer()).then(b => new Uint8Array(b))]); grain.addressU = grain.addressV = pc.ADDRESS_REPEAT; grain.anisotropy = 8;
  const e = fy.stand(file, { grain }).entity; e.setPosition(-0.95, 0, 0); app.root.addChild(e); e.addComponent('anim', { activate: true, speed: still ? 0 : 1 }); for (const n of ['Idle', 'Scope', 'Greeting']) e.anim.assignAnimation(n, file.animations.find(a => a.resource.name === n).resource, undefined, 1, true);
  const wool = feltSkin(app, e, { camera, baked, hats: [] }), acts = actor(e, pc); acts.wear(''); bird = { e, wool, acts, doing: 'Idle' }; $('say').hidden = true;
})().catch(e => { coming = null; $('say').textContent = "Mrs. Birdsong couldn't be fetched. Try again in a moment."; throw e; }));

// ---------- the state of the room ----------
const ROWS = Math.ceil(Object.keys(TEXTILES).length / 3), SEASONS = { spring: { season: [1.02, 1.16, 0.82], snow: 0 }, summer: { season: [1, 1, 1], snow: 0 }, autumn: { season: [1.55, 0.92, 0.50], snow: 0 }, winter: { season: [0.90, 0.96, 1.0], snow: 0.85 } };
const VIEWS = { doll: { yaw: 14, pitch: 5, y: 0.92, tall: 2.25, wide: 1.6 }, things: { yaw: 8, pitch: 12, y: 0.62, tall: 2.3, wide: 3.5 }, cloths: { yaw: 0, pitch: 0, y: 2.26 - ROWS * 0.42, tall: ROWS * 0.84 + 0.38, wide: 2.75 }, birdsong: { yaw: 0, pitch: 4, y: 0.96, tall: 2.3, wide: 3.0, x: -0.2 }, nest: { yaw: -4, pitch: 5, y: 2.08, tall: 5.8, wide: 6.0, x: 0 }, cottage: { yaw: 0, pitch: -4.5, y: 2.70, tall: 8.1, wide: 10.0, x: 0 } };
// at the telescope the eye stands farther round, so she's in front and her dark house is behind her
const nestView = () => state.moment === 'out' ? { ...VIEWS.nest, yaw: -7, x: -1.0, y: 2.05, tall: 5.8, wide: 6.9 } : state.moment === 'asked' ? { ...VIEWS.nest, y: 1.62, tall: 6.5, wide: 6.2 } : VIEWS.nest;      // far enough back for the telescope, or for both chairs
// with the roof up there's more to see, and from a little higher
const cottageView = () => state.lifted ? { ...VIEWS.cottage, pitch: 29, y: 4.2, tall: 13.4 } : state.opened ? { ...VIEWS.cottage, pitch: 7, y: 2.6 } : VIEWS.cottage, onStoop = () => state.view === 'cottage' && state.stoop, inLoft = () => state.view === 'cottage' && state.aloft && !state.stoop;
const abroad = () => state.view === 'nest' && (state.beside || ['out', 'open'].includes(state.moment));
const looking = () => state.view === 'sky' && sky.guest(state.planet);      // Mrs. Birdsong's own moment in the sky
const treeView = () => { const h = trees.high(state.plant), b = state.plant === 'bushes'; return b ? { yaw: 0, pitch: 7, y: 0.72, tall: 1.9, wide: 3.7 } : { yaw: 0, pitch: 4, y: h * 0.50, tall: h * 1.26, wide: h * ({ mitten: 1.72, nightcap: 2.04 }[state.plant] || 1.44) }; };
const state = { view: 'things', plant: 'cloudblossom', planet: 'all', phase: 'tonight', tone: '#e2a367', season: 'summer', hair: hairNow, dye: HAIR_DYES[1][1], evening: false, lamps: true, hers: false, moment: 'house', strands: 1, beside: false, hour: 'day', stoop: false, bare: false, lifted: false, opened: false, aloft: false, waiting: false, mailbox: false, washroom: false, cupboard: false, fuzz: LOOK.fuzz, grain: LOOK.grain }, eye = { yaw: 0, pitch: 0, zoom: 1, x: 0, y: 1, tall: 2, wide: 2, z: 0 }, to = { ...eye };
function look() { Object.assign(to, { zoom: 1, x: 0, z: state.view === 'cloths' ? -40 : 0 }, state.view === 'trees' ? treeView() : state.view === 'nest' ? nestView() : state.view === 'cottage' ? cottageView() : state.view === 'sky' ? sky.view(state.planet) : VIEWS[state.view]); if (state.view === 'cloths' || eye.z !== to.z) Object.assign(eye, to); }
function apply() {
  const b = state.view === 'birdsong', wood = state.view === 'trees', hut = state.view === 'nest', den = state.view === 'cottage', away = hut || den, cold = state.season === 'winter', light = hut ? home.mood(state.moment, state.season) : den ? hearth.mood(state.hour, state.season) : state.view === 'sky' ? sky.light(state.planet) : null, dim = away ? 0 : state.evening ? 1 : 0;
  home.show(hut, { moment: state.moment, season: state.season, tint: SEASONS[state.season].season, strands: state.strands, guests: abroad() }); window.NEST = hut ? home.tris : 0; hearth.show(den, { state: state.hour, season: state.season, tint: SEASONS[state.season].season, lifted: state.lifted, opened: state.opened, bare: state.bare, waiting: state.waiting, mailbox: state.mailbox, washroom: state.washroom, cupboard: state.cupboard }); window.COTTAGE = den ? hearth.tris : 0; const above = state.view === 'sky'; sky.show(above ? state.planet : null, state.phase, state.season); window.PLANETS = sky.tris; window.TREE = trees.show(wood ? state.plant : null, state.season); rig.sun.light.shadowDistance = wood ? 11 + trees.high(state.plant) * 3.2 : 11; setDollSkinTone(state.tone); if (HAIR.includes(hairNow)) felt.applyTint(wool(hairNow), state.dye); grow.season(state.season, SEASONS[state.season].season); felt.set({ ...SEASONS[state.season], wet: (hut ? state.moment === 'rain' : state.evening && !den) && !cold ? 1 : 0, fuzz: state.fuzz, grain: state.grain });
  const hers = state.hers && b; rig.mood(light ? 1 : dim, cold, light); trees.glow(state.lamps, state.evening ? 1 : 0); flakes.enabled = cold && !hers && state.view !== 'cloths' && !above; for (const e of [rain, flakes]) { e.setLocalScale(...(den ? [2.6, 1.9, 2.2] : hut ? [1.9, 1.5, 1.7] : [1, 1, 1])); e.setLocalPosition(0, 0, den ? 5 : hut ? 2.2 : 0); } rig.sun.enabled = !hers; herLight.enabled = hers; rain.enabled = (hut ? state.moment === 'rain' : state.evening && !den) && !hers && !flakes.enabled && state.view !== 'cloths' && !above; camera.camera.toneMapping = hers ? pc.TONEMAP_ACES : pc.TONEMAP_ACES2; app.scene.exposure = hers ? 1 : 1.05; app.scene.fog.type = hers || above || state.view === 'cloths' ? pc.FOG_NONE : pc.FOG_LINEAR;
  if (hers) { const s = HERS.sky.map(x => x ** 2.2); for (const n of ['uSkyLight', 'uGroundLight']) app.graphicsDevice.scope.resolve(n).setValue(s); camera.camera.clearColor = new pc.Color().fromString(HERS.background); }
  if (above && !hers) camera.camera.clearColor = new pc.Color().fromString(sky.dark(state.planet) || PARCHMENT);
  set.enabled = !b && !wood && !away; ground.enabled = !away; field.enabled = state.view !== 'cloths' && !away; cushions.enabled = state.view === 'cloths'; { const h = wood && trees.high(state.plant), at = !wood ? [b ? 0.62 : 0, 0] : h < 1.5 ? [0.72, -0.75] : [h * ({ willow: 0.60, whispering: 0.60, cloudblossom: 0.60, mitten: 0.70, nightcap: 0.90 }[state.plant] || 0.52), h * 0.14]; doll.setPosition(at[0], wood ? hill(...at) : 0, at[1]); }
  // the two of them at the Nest: side by side on the step to be measured, or one at the curtain and one on the grass
  { const open = state.moment === 'open', out = state.moment === 'out', yours = hut && (state.beside || open); doll.enabled = !away || yours || onStoop() || inLoft(); doll.setEulerAngles(0, yours && !state.beside ? 200 : onStoop() ? STOOP.doll[3] : inLoft() ? ALOFT[3] : 0, 0); if (inLoft()) doll.setPosition(...ALOFT.slice(0, 3)); if (onStoop()) doll.setPosition(...STOOP.doll.slice(0, 3)); if (yours) state.beside ? doll.setPosition(-0.27, 0.15, 2.72) : doll.setPosition(1.42, site(1.42, 3.75), 3.75);
    if (bird) { const spy = looking(), at = spy ? [...spy.at, spy.turn] : onStoop() ? STOOP.guest : !abroad() ? [-0.95, 0, 0, 0] : state.beside ? [1.36, 0.15, 2.66, 0] : out ? [herSpot[0], site(...herSpot), herSpot[1], SCOPE.turn + 180] : [0.10, 0.15, 2.52, 28], doing = spy ? 'Scope' : hut && !state.beside ? out ? 'Scope' : open ? 'Greeting' : 'Idle' : 'Idle'; bird.e.setPosition(at[0], at[1], at[2]); bird.e.setEulerAngles(0, at[3], 0); if (bird.doing !== doing) { bird.e.anim.baseLayer.play(doing); bird.doing = doing; } } }
  if (bird) { bird.wool.light({ sky: hers ? [1, 1, 1] : rig.against(light ? 1 : dim, light) }); bird.e.enabled = b || abroad() || onStoop() || !!looking(); }
}
// the cottage is painted from the path, at a grown-up's eye height. So the eye stays there on every screen, and the lens does the rest
const FAR = 13;
function frame() {
  const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight, bar = TEST ? 0 : Math.min(0.55, $('hud').offsetHeight / h), tall = Math.max(eye.tall / (1 - bar), eye.wide * h / w), den = state.view === 'cottage', far = state.view === 'nest' || den, fov = den ? 2 * Math.atan(tall / 2 / FAR / eye.zoom) * 180 / Math.PI : far ? 19 : FOV, d = den ? FAR : tall / 2 / Math.tan(fov / 2 * Math.PI / 180) / eye.zoom, a = eye.yaw * Math.PI / 180, p = eye.pitch * Math.PI / 180, y = eye.y - bar * 0.5 * tall / eye.zoom;
  // the Nest is seen from farther off through a longer glass, as it's painted, so its door doesn't loom
  camera.camera.fov = fov; camera.camera.farClip = far ? 150 : 60; if (far) rig.sun.light.shadowDistance = d + (state.view === 'nest' ? 7 : 9);
  app.scene.fog.start = d + 3; app.scene.fog.end = d + 24;                       // a tall phone stands farther back, and the haze has to stand back with it
  camera.setPosition(eye.x + Math.sin(a) * Math.cos(p) * d, (den ? eye.y : y) + Math.sin(p) * d, eye.z + Math.cos(a) * Math.cos(p) * d); camera.lookAt(eye.x, y, eye.z);
}
function step(dt, snap) { if (rain.enabled && !still) { for (const e of rain.children) { const q = e.getLocalPosition(); let y = q.y - dt * 5.5; if (y < -5) y += 10; e.setLocalPosition(0, y, 0); } } if (flakes.enabled && !still) for (const e of flakes.children) { let y = e.getLocalPosition().y - dt * 0.34; if (y < -6) y += 12; e.setLocalPosition(Math.sin(y * 1.1) * 0.12, y, 0); } sky.step(snap ? 0 : dt, still, camera); trees.face(camera); home.step(dt, camera, snap, still); hearth.step(dt, camera, snap, still); if (bird?.e.enabled) { bird.acts.move(birdPose(looking() ? { face: 'glad' } : undefined, { lively: !snap, atScope: !!looking() }), dt, 0, snap); bird.wool.step(); } }
// what a tree is made of comes the first time that tree is asked for
const grown = async (id, season) => { if (state.view !== 'sky' && !sky.seasoned(id)) return; $('say').textContent = 'Planting your trees…'; $('say').hidden = !sky.seasoned(id); try { await sky.ready(id, season, near); $('say').hidden = true; } catch (e) { $('say').hidden = false; $('say').textContent = "Your trees couldn't be fetched. Try again in a moment."; throw e; } };
const plant = async id => { if (trees.has(id)) return; $('say').textContent = 'Planting…'; $('say').hidden = false; try { await trees.ready(id); $('say').hidden = true; } catch (e) { $('say').textContent = "That tree couldn't be fetched. Try again in a moment."; throw e; } };
if (TEST) canvas.style.opacity = '1';
look(); Object.assign(eye, to); apply();
// Is the doll really on the screen? Two small pictures, with the body and without, and count what changed
async function dollShows() {
  const pad = document.createElement('canvas'), W = pad.width = 90, H = pad.height = 160, c = pad.getContext('2d', { willReadFrequently: true }), body = doll.findComponents('render').filter(r => r.meshInstances.some(m => !m.node.isHair));
  const snap = async on => { for (const r of body) r.enabled = on; let out; for (let i = 0; i < 2; i++) { app.renderNextFrame = true; await new Promise(r => { app.once('update', frame); app.once('frameend', () => { c.drawImage(canvas, 0, 0, W, H); out = c.getImageData(0, 0, W, H).data; r(); }); }); } return out; };
  const was = { ...eye }; Object.assign(eye, VIEWS.doll); const a = await snap(true), b = await snap(false); for (const r of body) r.enabled = true; Object.assign(eye, was);
  let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 40) n++; return n / (W * H) > 0.05;
}
while (!(await dollShows()) && way < 2) { way++; await dress(); apply(); }
$('way').textContent = way ? `This phone needed drawing method ${way + 1} for the doll.` : ''; $('way').hidden = !way; $('say').hidden = true;

if (TEST) window.ROOM = { state, async shot(o = {}) {
  const { yaw, pitch, zoom, y, x, ...rest } = o; Object.assign(state, rest); if (state.view === 'birdsong' || abroad() || onStoop() || looking()) await invite(); if (state.view === 'cottage') await fetchCottage(); if (state.view === 'nest') await home.ready(); if (state.view === 'trees') await plant(state.plant); if (state.view === 'sky') await sky.ready(state.planet, state.season, near); if (state.view === 'cloths' || state.hair !== hairNow) await fetchHair(); if (state.view === 'cloths') await fetchCottage(); comb(state.hair); look(); Object.assign(to, JSON.parse(JSON.stringify({ yaw, pitch, zoom, y, x }))); Object.assign(eye, to); apply(); doll.anim.speed = 0;
  for (let i = 0; i < 3; i++) { app.renderNextFrame = true; await new Promise(r => { app.once('update', () => { step(0.016, true); frame(); }); app.once('frameend', r); }); } return canvas.toDataURL('image/png'); } };
else {
  app.autoRender = true; const touches = new Map(), clamp = (x, a, b) => Math.min(b, Math.max(a, x)); let gap = 0;
  canvas.addEventListener('pointerdown', e => { touches.set(e.pointerId, [e.clientX, e.clientY]); canvas.setPointerCapture(e.pointerId); gap = 0; });
  canvas.addEventListener('pointermove', e => { const p = touches.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; touches.set(e.pointerId, [e.clientX, e.clientY]);
    if (touches.size === 2) { const [a, b] = [...touches.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) to.zoom = clamp(to.zoom * d / gap, 0.7, 6); gap = d; } else { to.yaw -= dx * 0.45; to.pitch = clamp(to.pitch + dy * 0.3, state.view === 'cottage' ? -7 : -4, 70); } });
  for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, e => { touches.delete(e.pointerId); gap = 0; });
  canvas.addEventListener('wheel', e => { e.preventDefault(); to.zoom = clamp(to.zoom * Math.exp(-e.deltaY * 0.0012), 0.7, 6); }, { passive: false });
  $('tones').innerHTML = SKIN_TONES.map(([n, h]) => `<button class="tone" data-tone="${h}" aria-label="${n}" style="background:${h}"></button>`).join('');
  $('plants').innerHTML = GROVE.map(([id, n]) => `<button data-plant="${id}">${n}</button>`).join('');
  $('worlds').innerHTML = Object.entries(sky.names).map(([id, n]) => `<button data-planet="${id}">${n}</button>`).join('');
  $('heavens').innerHTML = Object.entries(sky.moments).map(([id, n]) => `<button data-planet="${id}">${n}</button>`).join(''); $('phases').innerHTML = Object.entries(sky.phases).map(([id, n]) => `<button data-phase="${id}">${n}</button>`).join('');
  $('hairs').innerHTML = ['MAT_YARN_BRAID', ...HAIR].map(id => `<button data-hair="${id}">${TEXTILES[id].hair || 'Yarn, as before'}</button>`).join('');
  $('dyes').innerHTML = HAIR_DYES.map(([n, h]) => `<button data-dye="${h}">${n}</button>`).join('');
  $('hours').innerHTML = Object.entries(hearth.states).map(([id, m]) => `<button data-hour="${id}">${m.name}</button>`).join('');
  $('moments').innerHTML = Object.entries(home.states).map(([id, m]) => `<button data-moment="${id}">${m.name}</button>`).join('');
  // a tree is half its seasons, so in the trees' view they come out of the drawer
  let treesSeen = false;      // the first tree she sees is the cloudblossom, in bloom
  const mark = () => { $('dyes').hidden = !HAIR.includes(state.hair); const hut = state.view === 'nest', ours = state.view === 'sky' && !!sky.seasoned(state.planet), den = state.view === 'cottage', afield = hut || den || ours || state.view === 'trees'; $('plants').hidden = state.view !== 'trees'; $('worlds').hidden = $('heavens').hidden = state.view !== 'sky'; $('phases').hidden = state.view !== 'sky' || state.planet !== 'phases'; $('nest').hidden = !hut; $('cottage').hidden = !den; for (const k of ['stoop', 'bare', 'lifted', 'opened', 'aloft', 'waiting', 'mailbox', 'washroom', 'cupboard']) $(k).setAttribute('aria-pressed', state[k]); $('evening').hidden = hut || den || ours; if (afield) { (ours ? $('heavens') : $('plants')).after($('seasons')); $('seasons').append($('evening'), $('lamps')); } else if ($('seasons').parentElement !== $('panel')) { $('hers').before($('evening')); $('hers').after($('lamps')); $('hers').parentElement.before($('seasons')); } $('lamps').hidden = state.view !== 'trees'; for (const k of ['view', 'plant', 'planet', 'phase', 'tone', 'season', 'hair', 'dye', 'moment', 'hour']) document.querySelectorAll(`[data-${k}]`).forEach(b => b.setAttribute('aria-pressed', b.dataset[k] === state[k])); $('evening').setAttribute('aria-pressed', state.evening); document.querySelector('[data-moment=rain]').textContent = state.season === 'winter' ? 'Reading in the snow' : home.states.rain.name; $('beside').setAttribute('aria-pressed', state.beside); $('strandNew').setAttribute('aria-pressed', state.strands === 1); $('strandAll').setAttribute('aria-pressed', state.strands === home.most); $('strandAdd').disabled = state.strands === home.most; $('evening').textContent = state.season === 'winter' ? 'Snowy Evening' : 'Rain / Cozy Evening'; $('lamps').setAttribute('aria-pressed', state.lamps); $('hers').setAttribute('aria-pressed', state.hers); $('hers').hidden = state.view !== 'birdsong'; $('toneName').textContent = SKIN_TONES.find(t => t[1] === state.tone)[0]; };
  async function select(b) {
    if (b.id === 'drawer') { const open = $('panel').hidden; $('panel').hidden = !open; b.setAttribute('aria-expanded', open); b.textContent = open ? 'Close' : 'Adjust'; return; }
    if (HAIR.includes(b.dataset.hair) || b.dataset.view === 'cloths') try { await fetchHair(); if (b.dataset.view === 'cloths') await fetchCottage(); } catch { return; } if (b.dataset.hair) comb(state.hair = b.dataset.hair); if (b.dataset.view === 'trees' || b.dataset.plant) try { await plant(b.dataset.plant || state.plant); } catch { return; }
    if (b.dataset.view === 'nest') try { await home.ready(); } catch { $('say').textContent = "The Nest couldn't be fetched. Try again in a moment."; $('say').hidden = false; return; }
    if (b.dataset.view === 'cottage') try { await fetchCottage(); } catch { return; } if (b.id === 'stoop' || b.dataset.view === 'cottage' && state.stoop) try { await invite(); } catch { return; }
    if (state.view === 'nest' && (['out', 'open'].includes(b.dataset.moment) || b.id === 'beside')) try { await invite(); } catch { return; }
    // A sky is combed by hand, on the spot, and that takes a moment. Say so, and let the words be seen before the work begins
    // The little planet comes in the season it was painted in, and then in any other
    if (sky.guest(b.dataset.planet) || b.dataset.view === 'sky' && sky.guest(state.planet)) try { await invite(); } catch { return; }
    const world = b.dataset.planet || (b.dataset.view === 'sky' || b.dataset.season && state.view === 'sky' ? state.planet : null), its = world && sky.seasoned(world), when = b.dataset.season || (b.dataset.planet && its) || state.season; if (its) { try { await grown(world, when); } catch { return; } state.season = when; }
    const combing = sky.moments[b.dataset.planet] || b.dataset.phase || its; if (combing) { $('say').textContent = 'Combing the wool…'; $('say').hidden = false; await new Promise(ok => requestAnimationFrame(() => setTimeout(ok, 30))); }
    if (b.dataset.moment) { state.moment = b.dataset.moment; if (b.dataset.moment === 'out') state.beside = false; look(); } if (b.id === 'beside') { state.beside = !state.beside; if (state.beside && state.moment === 'out') { state.moment = 'house'; look(); } } if (b.id.startsWith('strand')) state.strands = b.id === 'strandNew' ? 1 : b.id === 'strandAll' ? home.most : Math.min(home.most, state.strands + 1);
    if (b.dataset.view) { if (b.dataset.view === 'birdsong' || b.dataset.view === 'nest' && (state.beside || ['out', 'open'].includes(state.moment))) try { await invite(); } catch { return; } if (b.dataset.view === 'trees' && !treesSeen) { treesSeen = true; state.season = 'spring'; } state.view = b.dataset.view; look(); } if (b.dataset.plant) { state.plant = b.dataset.plant; look(); } if (b.dataset.planet) { state.planet = b.dataset.planet; look(); } for (const k of ['tone', 'season', 'dye', 'phase', 'hour']) if (b.dataset[k]) state[k] = b.dataset[k]; for (const k of ['evening', 'lamps', 'hers', 'stoop', 'bare', 'lifted', 'opened', 'aloft', 'waiting', 'mailbox', 'washroom', 'cupboard']) if (b.id === k) state[k] = !state[k]; if (b.id === 'aloft' && state.aloft) { state.stoop = false; if (!state.lifted && !state.opened) { state.lifted = true; look(); } } if (b.id === 'stoop' && state.stoop) state.aloft = false; if (['washroom', 'cupboard'].includes(b.id) && state[b.id] && !state.lifted && !state.opened) { state.opened = true; look(); } if (['lifted', 'opened'].includes(b.id)) look(); if (b.id === 'face' && state.view === 'trees') Object.assign(to, { zoom: 2.6, y: trees.high(state.plant) * (state.plant === 'bushes' ? 0.45 : 0.72) }); else if (b.id === 'face' && state.view === 'nest') Object.assign(to, { zoom: 2.3, y: 1.45, x: 0.05 }); else if (b.id === 'face' && state.view === 'cottage') Object.assign(to, { zoom: 2.4, y: 1.75, x: 0, pitch: 0 }); else if (b.id === 'face') Object.assign(to, { zoom: 2.9, y: 1.32, yaw: 0, pitch: 2, x: state.view === 'birdsong' ? 0.62 : 0 }); if (b.id === 'reset') { look(); Object.assign(state, { fuzz: LOOK.fuzz, grain: LOOK.grain }); for (const k of ['fuzz', 'grain']) { $(k).value = LOOK[k]; $(k + 'V').textContent = LOOK[k].toFixed(2); } } try { apply(); } finally { if (combing) $('say').hidden = true; } mark(); }
  document.addEventListener('click', e => {
    const button = e.target.closest('button');
    if (button) select(button);
  });
  for (const k of ['fuzz', 'grain']) { $(k).value = LOOK[k]; $(k + 'V').textContent = LOOK[k].toFixed(2); $(k).addEventListener('input', () => { state[k] = +$(k).value; $(k + 'V').textContent = state[k].toFixed(2); felt.set({ [k]: state[k] }); }); }
  mark();
  await select({ id: '', dataset: { view: window.initialView } });
  if (state.view !== window.initialView) throw new Error('Stage unavailable');
  canvas.style.opacity = '1';
  document.getElementById("hud").hidden = false;
  Object.assign(eye, to);
  app.on('update', dt => { dt = Math.min(dt, 0.05); const k = 1 - Math.exp(-dt * 10); for (const n in eye) eye[n] += (to[n] - eye[n]) * k; step(dt, false); frame(); });
}
addEventListener('resize', () => app.resizeCanvas()); window.WAY = way; window.READY = true;
