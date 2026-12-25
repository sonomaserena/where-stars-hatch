// The cloths of the sky (D-122): what the planets, the Moon, the astronaut, the two stars and the little handmade planet wear, as Serena
// approved them. The look-dev room and the game both dress them from here, so there's one of each. Three are drawn rather than fetched:
//   the twist of a strand, laid on the yarn braid's own numbers, because these strands are real tubes
//   satin: fine threads lying one way over small crinkles, on the woven cloth's own numbers, polished
//   pearl, for the heads of two pins
// make: felt.js's own, for a flat world (up is up), with the maps already in it
export const FETCHED = ['MAT_YARN_BRAID', 'MAT_FELT_BODY', 'MAT_FABRIC_WOVEN', 'MAT_METAL_MUTED', 'MAT_WOOD_PAINTED'];
// how each planet's pieces are dressed, and what its loose wool, its blush and its sewing are dyed
const WEAR = { thread: 'thread', cheeks: 'pat', bands: 'yarn', lace: 'lace', yarn: 'yarn', under: 'felt', ring: 'lace', waves: 'cool', mouth: 'pat', foam: 'cool', cord: 'cord', pins: 'brass', pearls: 'pearl', satin: 'satin', button: 'satin', heart: 'pat', lid: 'thread', lash: 'thread', eye: 'pat', shine: 'spark' };
const WOOL = { saturn: ['#fdb868', '#f8a549'], jupiter: ['#c3a0b8', '#c9a9bd'], uranus: ['#bdebd6', '#cdeedd'], neptune: ['#3a80c6', '#3f86cc'], mars: ['#e06a3e', '#e98a5c'], mercury: ['#c4b8af', '#cfc4bc'], pluto: ['#e0ae82', '#e6c09c'] };
const ROUGE = { jupiter: '#d9748f', mars: '#ec8a80', saturn: '#f58a7f', uranus: '#f7a3a6', neptune: '#ee8b93', mercury: '#eaa9a8', pluto: '#f09c92' };
const SEAM = { mars: '#ffdba6', venus: '#c79d58', mercury: '#ecdcc2', pluto: '#f1dcb8' };

/** A planet's shapes (planets.js) as pieces and lots, each with the cloth it wears. part: 'lid' is seen when an eye is shut, 'eye' when it's open */
export function outfit(id, p) {
  const pieces = [], lots = [], [near, far] = WOOL[id] || ['#ffffff', '#ffffff'], lot = (many, wears, dye = '', shape = 'fibre') => { if (many?.length) lots.push({ many, wears, dye, shape }); };
  for (const k in p) if (p[k].idx?.length) pieces.push({ name: k, o: p[k], wears: k === 'felt' ? id === 'neptune' ? 'cool' : 'felt' : WEAR[k], weld: ['yarn', 'thread', 'lace', 'bands', 'ring', 'waves', 'foam', 'cord', 'satin', 'button', 'pins', 'pearls', 'heart', 'lid', 'lash'].includes(k), shade: !['thread', 'cheeks', 'mouth', 'ring', 'lid', 'lash', 'eye', 'shine'].includes(k), part: k === 'lid' ? 'lid' : ['eye', 'shine', 'lash'].includes(k) ? 'eye' : '' });
  lot(p.fuzz, 'hair', near); lot(p.halo, 'hair', far); lot(p.froth, 'hair', '#fff8ee'); lot(p.tufts, 'tuft', '', 'clump'); lot(p.rosy, 'rosy', '', 'clump'); lot(p.pinks, 'pink', '', 'clump');
  lot(p.down, 'hair', '#f6e0bc'); lot(p.rouge, 'hair', ROUGE[id]); if (p.wool) { lot(p.wool.sky, 'hair', '#8fc0ea'); lot(p.wool.mid, 'hair', '#5b9bda'); } lot(p.seams, 'seam', SEAM[id], 'stitch'); lot(p.pats, 'seam', '#e98f86', 'stitch');
  return { pieces, lots };
}
// points in the same place share one normal, so a strand has no seam along it
export function weld(o) { const seen = new Map(), n = o.pos.length / 3; for (let i = 0; i < n; i++) { const k = [0, 1, 2].map(j => Math.round(o.pos[i * 3 + j] * 20000)).join(), s = seen.get(k); if (s) { for (let j = 0; j < 3; j++) s.v[j] += o.nor[i * 3 + j]; s.at.push(i); } else seen.set(k, { v: [0, 1, 2].map(j => o.nor[i * 3 + j]), at: [i] }); } for (const { v, at } of seen.values()) if (at.length > 1) { const l = Math.hypot(...v) || 1; for (const i of at) for (let j = 0; j < 3; j++) o.nor[i * 3 + j] = v[j] / l; } }

export function skyCloths({ pc, app, make }) {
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
    const V = { color: '#fdfdfd', vertexColor: true, snow: 0 }, ply = twist(), one = new pc.Vec2(1, 1);
    const yarn = o => make('MAT_YARN_BRAID', { ...V, tile: 1, unit: 6, ...o, paint: { map: o.white ? ply.pale : ply.dye, tiling: one } });
    const lay = o => { const m = yarn(o); m.normalMap = ply.bump; m.bumpiness = 0.9; m.aoMap = null; m.update(); return m; };
    const weave = silk(), satin = make('MAT_FABRIC_WOVEN', { ...V, tile: 4.5 / Math.PI, fuzz: 0.1, grain: 0, paint: { map: weave.dye, tiling: new pc.Vec2(4.5 / Math.PI, 4.5 / Math.PI) } }); satin.normalMap = weave.bump; satin.bumpiness = 0.75; satin.aoMap = null; satin.glossMap = null; satin.glossInvert = false; satin.gloss = 0.50; satin.specularityFactor = 1; satin.sheen = new pc.Color(0.42, 0.27, 0.08); satin.sheenGloss = 0.45; satin.update();
    const pearl = make('MAT_FELT_BODY', { ...V, fuzz: 0, grain: 0, fleck: 0 }); pearl.bumpiness = 0; pearl.glossMap = null; pearl.glossInvert = false; pearl.gloss = 0.82; pearl.useSheen = true; pearl.sheen = new pc.Color(0.25, 0.18, 0.2); pearl.update();
    const hair = (color, o = {}) => both(make('MAT_FELT_BODY', { ...V, color, fleck: 0, fuzz: 0.5, grain: 0, ...o }));
    const cloths = { yarn: lay({}), lace: lay({ fuzz: 1, white: true }), thread: lay({ fuzz: 0.25 }), felt: make('MAT_FELT_BODY', { ...V, tile: 3, fleck: 0.35 }), cool: make('MAT_FELT_BODY', { ...V, tile: 3, fleck: 0.10 }), pat: both(make('MAT_FELT_BODY', { ...V, tile: 5, fleck: 0.3 })), cord: make('MAT_FABRIC_WOVEN', { ...V, tile: 7, fuzz: 0.8 }), brass: make('MAT_METAL_MUTED', { ...V, tile: 2 }), satin, pearl, hair, pink: make('MAT_FELT_BODY', { ...V, color: '#f6a3a4', tile: 3, fleck: 0, fuzz: 0.7 }), rosy: make('MAT_FELT_BODY', { ...V, color: '#d5c3b4', tile: 3, fleck: 0, fuzz: 0.7 }), tuft: make('MAT_FELT_BODY', { ...V, color: '#a9e0c6', tile: 3, fleck: 0, fuzz: 0.7 }), seam: color => make('MAT_YARN_BRAID', { ...V, color, tile: 1, fuzz: 0.5 }) };
    const plain = o => { const m = new pc.StandardMaterial(); m.diffuseVertexColor = true; m.vertexColorGamma = false; m.useMetalness = true; m.metalness = 0; Object.assign(m, o); m.update(); return m; };
    Object.assign(cloths, { white: make('MAT_FELT_BODY', { ...V, tile: 3, fleck: 0.04, fuzz: 1 }), wood: make('MAT_WOOD_PAINTED', { ...V, tile: 2.4, capped: true }), glass: plain({ gloss: 0.93 }), lens: plain({ gloss: 0.90, emissiveVertexColor: true, emissive: new pc.Color(0.30, 0.28, 0.34) }), spark: plain({ gloss: 0.5, emissive: new pc.Color(0.8, 0.8, 0.8) }), glow: plain({ gloss: 0.2, diffuse: new pc.Color(0.45, 0.42, 0.36), emissiveVertexColor: true, emissive: new pc.Color(1, 0.90, 0.72), emissiveIntensity: 0.72 }), lamp: plain({ gloss: 0.2, emissiveVertexColor: true, emissive: new pc.Color(1, 0.86, 0.60), emissiveIntensity: 0.55 }), dark: plain({ gloss: 0.45, diffuse: new pc.Color(0.055, 0.055, 0.14) }), halo: plain({ diffuse: new pc.Color(0, 0, 0), specularityFactor: 0, useLighting: false, emissiveVertexColor: true, emissive: new pc.Color(1, 1, 1), blendType: pc.BLEND_ADDITIVE, depthWrite: false, cull: pc.CULLFACE_NONE }) });
    cloths.of = (wears, dye) => dye ? cloths[wears](dye) : cloths[wears]; return cloths;
}
