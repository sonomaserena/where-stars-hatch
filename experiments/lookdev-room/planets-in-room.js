// Puts the cloths on the planets from planets.js and hangs them in the look-dev room. Built the first time anybody asks.
// Everything they wear is already in the spice drawer. Three things are only tried on here, and nothing shared was changed:
//   the twist of a strand, drawn below and laid on the yarn braid's own numbers, because these strands are real tubes
//   satin, drawn below: fine threads lying one way over small crinkles, on the woven cloth's own numbers, polished
//   pearl, for the heads of two pins
import { PLANETS, fibre, clump, stitch } from './planets.js';
import { COMPANY, grain } from './company.js';

export function planets({ pc, app, make, mesh, put }) {
  const root = new pc.Entity('planets'), kept = {}; root.setLocalPosition(0, 0, AWAY); root.enabled = false; app.root.addChild(root); let cloths = null, small = null;
  const picture = (n, draw, srgb) => { const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), d = g.createImageData(n, n); draw(d.data, n); g.putImageData(d, 0, 0); const t = new pc.Texture(app.graphicsDevice, { width: n, height: n, format: srgb ? pc.PIXELFORMAT_SRGBA8 : pc.PIXELFORMAT_RGBA8, mipmaps: true, anisotropy: 4, addressU: pc.ADDRESS_REPEAT, addressV: pc.ADDRESS_REPEAT }); t.setSource(c); return t; };
  // Three plies laid round each other. One tile is one whole turn along the strand (across) and once round it (down)
  function twist() {
    const n = 256, H = new Float32Array(n * n), r = (x, y) => { const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return s - Math.floor(s); };
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const q = (x / n * 3 + y / n * 3) % 1, h = Math.sqrt(Math.max(0, 1 - (q * 2 - 1) ** 2)), lie = (x / n * 6 - y / n * 18 + 24), fine = Math.sin(lie * Math.PI * 2) * 0.05 + 0.05 * (r(Math.floor(lie * 4) % 96, 3) - 0.5); H[y * n + x] = h * (0.92 + fine) + 0.03 * (r(x, y) - 0.5); }
    const at = (x, y) => H[((y + n) % n) * n + (x + n) % n];
    return { bump: picture(n, d => { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const a = (at(x - 1, y) - at(x + 1, y)) * 9, b = (at(x, y + 1) - at(x, y - 1)) * -9, l = Math.hypot(a, b, 1), i = (y * n + x) * 4; d[i] = (a / l * 0.5 + 0.5) * 255; d[i + 1] = (-b / l * 0.5 + 0.5) * 255; d[i + 2] = (1 / l * 0.5 + 0.5) * 255; d[i + 3] = 255; } }),
      pale: picture(n, d => { for (let k = 0; k < n * n; k++) { const v = 255 * Math.min(1, 0.84 + 0.18 * H[k]); d[k * 4] = v; d[k * 4 + 1] = v * 0.99; d[k * 4 + 2] = v * 0.97; d[k * 4 + 3] = 255; } }, true),
      dye: picture(n, d => { for (let k = 0; k < n * n; k++) { const v = 255 * Math.min(1, 0.66 + 0.40 * H[k]); d[k * 4] = v; d[k * 4 + 1] = v * 0.985; d[k * 4 + 2] = v * 0.97; d[k * 4 + 3] = 255; } }, true) };
  }
  // Satin: fine threads all lying one way, over the small crinkles a stuffed cloth has. It repeats every tile
  function silk() {
    const n = 512, H = new Float32Array(n * n), T = 2 * Math.PI / n, r = (x, y) => { const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return s - Math.floor(s); };
    const soft = (k, seed) => { const g = (i, j) => r((i + k) % k + seed, (j + k) % k + seed * 3), e = t => t * t * (3 - 2 * t); return (x, y) => { const a = x / n * k, b = y / n * k, i = Math.floor(a), j = Math.floor(b), u = e(a - i), v = e(b - j); return (g(i, j) * (1 - u) + g(i + 1, j) * u) * (1 - v) + (g(i, j + 1) * (1 - u) + g(i + 1, j + 1) * u) * v; }; }, A = soft(5, 2), B = soft(11, 7), C = soft(23, 5);
    const S = new Float32Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const crease = A(x, y), small = B(x, y), run = Math.floor((x + 9 * Math.sin(y * T * 2) + n) % n / 26), slub = r(y, run); S[y * n + x] = slub; H[y * n + x] = 9.0 * crease + 3.4 * small + 0.9 * C(x, y) + 0.13 * slub + 0.10 * Math.sin(y * T * 128); }
    const at = (x, y) => H[((y + n) % n) * n + (x + n) % n];
    return { bump: picture(n, d => { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const a = (at(x - 1, y) - at(x + 1, y)) * 1.3, b = (at(x, y - 1) - at(x, y + 1)) * 1.3, l = Math.hypot(a, b, 1), i = (y * n + x) * 4; d[i] = (a / l * 0.5 + 0.5) * 255; d[i + 1] = (b / l * 0.5 + 0.5) * 255; d[i + 2] = (1 / l * 0.5 + 0.5) * 255; d[i + 3] = 255; } }),
      dye: picture(n, d => { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const k = y * n + x, v = 0.93 + 0.045 * S[k] + 0.09 * (A(x, y) - 0.5) + 0.05 * (B(x, y) - 0.5); d[k * 4] = 255 * Math.min(1, v + 0.03); d[k * 4 + 1] = 255 * v; d[k * 4 + 2] = 255 * (v - 0.07); d[k * 4 + 3] = 255; } }, true) };
  }
  const both = m => { m.cull = pc.CULLFACE_NONE; m.update(); return m; };
  function sew() {
    if (cloths) return cloths; const V = { color: '#fdfdfd', vertexColor: true, snow: 0 }, ply = twist(), one = new pc.Vec2(1, 1);
    const yarn = o => make('MAT_YARN_BRAID', { ...V, tile: 1, unit: 6, ...o, paint: { map: o.white ? ply.pale : ply.dye, tiling: one } });
    const lay = o => { const m = yarn(o); m.normalMap = ply.bump; m.bumpiness = 0.9; m.aoMap = null; m.update(); return m; };
    const weave = silk(), satin = make('MAT_FABRIC_WOVEN', { ...V, tile: 4.5 / Math.PI, fuzz: 0.1, grain: 0, paint: { map: weave.dye, tiling: new pc.Vec2(4.5 / Math.PI, 4.5 / Math.PI) } }); satin.normalMap = weave.bump; satin.bumpiness = 0.75; satin.aoMap = null; satin.glossMap = null; satin.glossInvert = false; satin.gloss = 0.50; satin.specularityFactor = 1; satin.sheen = new pc.Color(0.42, 0.27, 0.08); satin.sheenGloss = 0.45; satin.update();
    const pearl = make('MAT_FELT_BODY', { ...V, fuzz: 0, grain: 0, fleck: 0 }); pearl.bumpiness = 0; pearl.glossMap = null; pearl.glossInvert = false; pearl.gloss = 0.82; pearl.useSheen = true; pearl.sheen = new pc.Color(0.25, 0.18, 0.2); pearl.update();
    const hair = (color, o = {}) => both(make('MAT_FELT_BODY', { ...V, color, fleck: 0, fuzz: 0.5, grain: 0, ...o }));
    return cloths = { yarn: lay({}), lace: lay({ fuzz: 1, white: true }), thread: lay({ fuzz: 0.25 }), felt: make('MAT_FELT_BODY', { ...V, tile: 3, fleck: 0.35 }), cool: make('MAT_FELT_BODY', { ...V, tile: 3, fleck: 0.10 }), pat: both(make('MAT_FELT_BODY', { ...V, tile: 5, fleck: 0.3 })), cord: make('MAT_FABRIC_WOVEN', { ...V, tile: 7, fuzz: 0.8 }), brass: make('MAT_METAL_MUTED', { ...V, tile: 2 }), satin, pearl, hair, pink: make('MAT_FELT_BODY', { ...V, color: '#f6a3a4', tile: 3, fleck: 0, fuzz: 0.7 }), rosy: make('MAT_FELT_BODY', { ...V, color: '#d5c3b4', tile: 3, fleck: 0, fuzz: 0.7 }), tuft: make('MAT_FELT_BODY', { ...V, color: '#a9e0c6', tile: 3, fleck: 0, fuzz: 0.7 }), seam: color => make('MAT_YARN_BRAID', { ...V, color, tile: 1, fuzz: 0.5 }) };
  }
  // which cloth each piece wears, and what each planet's loose wool is dyed
  const WEAR = { thread: 'thread', cheeks: 'pat', bands: 'yarn', lace: 'lace', yarn: 'yarn', under: 'felt', ring: 'lace', waves: 'cool', mouth: 'pat', foam: 'cool', cord: 'cord', pins: 'brass', pearls: 'pearl', satin: 'satin', button: 'satin', heart: 'pat' };
  const WOOL = { saturn: ['#fdb868', '#f8a549'], jupiter: ['#c3a0b8', '#c9a9bd'], uranus: ['#bdebd6', '#cdeedd'], neptune: ['#3a80c6', '#3f86cc'], mars: ['#e06a3e', '#e98a5c'], mercury: ['#c4b8af', '#cfc4bc'], pluto: ['#e0ae82', '#e6c09c'] }, ROUGE = { jupiter: '#d9748f', mars: '#ec8a80', saturn: '#f58a7f', uranus: '#f7a3a6', neptune: '#ee8b93', mercury: '#eaa9a8', pluto: '#f09c92' };
  const SEAM = { mars: '#ffdba6', venus: '#c79d58', mercury: '#ecdcc2', pluto: '#f1dcb8' };
  function hang(id) {
    if (kept[id]) return kept[id]; const C = sew(), P = PLANETS[id], p = P.grow(), e = new pc.Entity(id), body = new pc.Entity(id + ' asleep'); e.addChild(body); root.addChild(e); body.setLocalEulerAngles(...P.hang); small ||= { fibre: mesh(fibre()), clump: mesh(clump()), stitch: mesh(stitch()) }; let tris = 0;
    const lot = (name, many, shape, cloth) => { if (!many?.length) return; put(name, small[shape], cloth, body, { many, shade: false }); tris += many.length / 16 * small[shape].primitive[0].count / 3; };
    for (const k in p) if (p[k].idx?.length) { const cloth = k === 'felt' ? id === 'neptune' ? 'cool' : 'felt' : WEAR[k], o = p[k]; if (!o.nor.length) o.nor = pc.calculateNormals(o.pos, o.idx); if (['yarn', 'thread', 'lace', 'bands', 'ring', 'waves', 'foam', 'cord', 'satin', 'button', 'pins', 'pearls', 'heart'].includes(k)) weld(o); put(k, mesh(o), C[cloth], body, { shade: !['thread', 'cheeks', 'mouth', 'ring'].includes(k) }); tris += o.idx.length / 3; }
    lot('fuzz', p.fuzz, 'fibre', C.hair((WOOL[id] || ['#ffffff'])[0])); lot('halo', p.halo, 'fibre', C.hair((WOOL[id] || [0, '#ffffff'])[1])); lot('froth', p.froth, 'fibre', C.hair('#fff8ee')); lot('tufts', p.tufts, 'clump', C.tuft); lot('rosy tufts', p.rosy, 'clump', C.rosy); lot('pink tufts', p.pinks, 'clump', C.pink);
    lot('down', p.down, 'fibre', C.hair('#f6e0bc')); lot('rouge', p.rouge, 'fibre', C.hair(ROUGE[id])); if (p.wool) { lot('sky wool', p.wool.sky, 'fibre', C.hair('#8fc0ea')); lot('mid wool', p.wool.mid, 'fibre', C.hair('#5b9bda')); } if (p.seams) lot('seams', p.seams, 'stitch', C.seam(SEAM[id])); lot('pats', p.pats, 'stitch', C.seam('#e98f86'));
    return kept[id] = { e, body, tris: Math.round(tris), at: [0, 0], size: P.size, beat: Object.keys(PLANETS).indexOf(id) * 1.7 };
  }
  // The Moon, the astronaut and the stars come in groups, so the washing can swing and each star can bob by itself
  function also() {
    if (cloths.white) return cloths; const V = { color: '#fdfdfd', vertexColor: true, snow: 0 }, plain = o => { const m = new pc.StandardMaterial(); m.diffuseVertexColor = true; m.vertexColorGamma = false; m.useMetalness = true; m.metalness = 0; Object.assign(m, o); m.update(); return m; };
    return Object.assign(cloths, { white: make('MAT_FELT_BODY', { ...V, tile: 3, fleck: 0.04, fuzz: 1 }), wood: make('MAT_WOOD_PAINTED', { ...V, tile: 2.4, capped: true }), glass: plain({ gloss: 0.93 }), spark: plain({ gloss: 0.5, emissive: new pc.Color(0.8, 0.8, 0.8) }), glow: plain({ gloss: 0.2, diffuse: new pc.Color(0.45, 0.42, 0.36), emissiveVertexColor: true, emissive: new pc.Color(1, 0.90, 0.72), emissiveIntensity: 0.72 }) });
  }
  function hangCompany(id) {
    if (kept[id]) return kept[id]; sew(); const C = also(), P = COMPANY[id], e = new pc.Entity(id), body = new pc.Entity(id + ' adrift'), groups = []; e.addChild(body); root.addChild(e); small ||= { fibre: mesh(fibre()), clump: mesh(clump()), stitch: mesh(stitch()) }; small.grain ||= mesh(grain()); let tris = 0;
    P.grow().forEach((g, i) => { const h = new pc.Entity(id + ' ' + i); h.setLocalPosition(...g.at); body.addChild(h); groups.push({ h, ...g });
      for (const { wears, o, shade } of g.pieces) { if (!o.nor.length) o.nor = pc.calculateNormals(o.pos, o.idx); weld(o); put(wears, mesh(o), C[wears], h, { shade }); tris += o.idx.length / 3; }
      for (const { shape, dye, many, wears } of g.lots) if (many.length) { put(shape, small[shape], C[wears](dye), h, { many, shade: shape === 'grain' }); tris += many.length / 16 * small[shape].primitive[0].count / 3; } });
    return kept[id] = { e, body, groups, tris: Math.round(tris), size: P.size, hang: P.hang, beat: Object.keys(COMPANY).indexOf(id) * 1.3 + 0.6 };
  }
  // points in the same place share one normal, so a strand has no seam along it
  function weld(o) { const seen = new Map(), n = o.pos.length / 3; for (let i = 0; i < n; i++) { const k = [0, 1, 2].map(j => Math.round(o.pos[i * 3 + j] * 20000)).join(), s = seen.get(k); if (s) { for (let j = 0; j < 3; j++) s.v[j] += o.nor[i * 3 + j]; s.at.push(i); } else seen.set(k, { v: [0, 1, 2].map(j => o.nor[i * 3 + j]), at: [i] }); } for (const { v, at } of seen.values()) if (at.length > 1) { const l = Math.hypot(...v) || 1; for (const i of at) for (let j = 0; j < 3; j++) o.nor[i * 3 + j] = v[j] / l; } }
  // everybody: two to a row, as a tall phone would have them. One: just them, filling the picture
  const ids = Object.keys(PLANETS), TWO = 2.25, others = Object.keys(COMPANY), UP = { stars: [-1.62, 5.30, 0], moon: [-0.02, 5.02, 0], astronaut: [1.86, 5.55, 0] };
  const show = id => { root.enabled = !!id; if (!id) return; for (const k of ids) { const on = id === 'all' || k === id; if (on) hang(k); if (!kept[k]) continue; kept[k].e.enabled = on; const i = ids.indexOf(k), s = id === 'all' ? kept[k].size : 1; kept[k].e.setLocalScale(s, s, s); kept[k].e.setLocalPosition(...(id === 'all' ? [(i % 2 - 0.5) * TWO + (k === 'saturn' ? -0.04 : 0), [3.02, 0.98, -1.08, -2.78][Math.floor(i / 2)], 0] : [0, 0, 0])); }
    for (const k of others) { const on = id === 'all' || k === id; if (on) hangCompany(k); if (!kept[k]) continue; const s = id === 'all' ? kept[k].size : 1; kept[k].e.enabled = on; kept[k].e.setLocalScale(s, s, s); kept[k].e.setLocalPosition(...(id === 'all' ? UP[k] : [0, 0, 0])); } };
  const view = id => COMPANY[id] ? { yaw: 0, pitch: 0, z: AWAY, ...COMPANY[id].view } : ({ yaw: 0, pitch: 0, y: id === 'all' ? 1.35 : id === 'jupiter' ? -0.10 : id === 'mars' || id === 'neptune' ? 0.12 : 0, x: id === 'jupiter' ? 0.12 : id === 'all' ? 0.08 : 0, z: AWAY, ...(id === 'all' ? { tall: 11.4, wide: 5.1 } : { tall: 3.1, wide: id === 'saturn' ? 3.7 : 2.9 }) });
  // asleep: a slow breath, and a little sway on the string
  // the others: the Moon breathes, the washing swings a little, the astronaut drifts on their line, the stars bob by turns
  const drift = q => { const t = clock + q.beat, b = Math.sin(t * 1.0), moon = kept.moon === q, h = q.hang; if (kept.astronaut === q) { q.body.setLocalPosition(0.05 * Math.sin(t * 0.31), 0.06 * Math.sin(t * 0.47), 0); q.body.setLocalEulerAngles(0, 1.5 * Math.sin(t * 0.27), 1.6 * Math.sin(t * 0.36)); } else q.body.setLocalEulerAngles(h[0], 1.6 * Math.sin(t * 0.35), moon ? 0.8 * Math.sin(t * 0.42) : 0); if (moon) { const s = 1 + 0.006 * b; q.body.setLocalScale(s, s, s); }
    for (const g of q.groups) { if (g.swing) g.h.setLocalEulerAngles(g.swing * Math.sin(t * 1.3), 0, 0); if (g.bob !== undefined) { g.h.setLocalPosition(g.at[0], g.at[1] + 0.022 * Math.sin(t * 0.9 + g.bob), g.at[2]); g.h.setLocalEulerAngles(0, 3 * Math.sin(t * 0.5 + g.bob), 2 * Math.sin(t * 0.7 + g.bob)); } } };
  let clock = 0; const step = (dt, still) => { if (!root.enabled) return; if (!still) clock += dt; for (const k in kept) { const q = kept[k]; if (q.groups) { drift(q); continue; } const b = Math.sin(clock * 1.15 + q.beat), s = 1 + 0.010 * b; q.body.setLocalScale(s, s * (1 + 0.004 * b), s); const h = PLANETS[k].hang; q.body.setLocalEulerAngles(h[0], h[1] + 2.2 * Math.sin(clock * 0.35 + q.beat), h[2] + 1.1 * Math.sin(clock * 0.45 + q.beat)); } };
  return { show, view, step, names: { all: 'All of them', ...Object.fromEntries(ids.map(k => [k, PLANETS[k].name])), ...Object.fromEntries(others.map(k => [k, COMPANY[k].name])) }, get tris() { return Object.fromEntries(Object.entries(kept).map(([k, q]) => [k, q.tris])); } };
}
const AWAY = -80;
// A soft window on the left, as the sheet is lit. The night sky in the game will bring its own
export const WINDOW = { sun: '#fff1da', intensity: 1.30, sky: '#fbf3ea', ground: '#e9c9a8', fill: 0.60, fog: '#fdeeda' };
