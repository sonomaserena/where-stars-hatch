// Felt for the whole textile library: PlayCanvas's own StandardMaterial and sheen, with a few of its shader pieces swapped,
// so shadows, fog, lightmaps and skinning all still come from the engine. The one copy: the look-dev room draws with it, and the
// garden's lawn and trees (render/meadow.js, render/grove.js) take their numbers from it. The people's approved cloth is
// in render/felt-yarn.js and felt-skin.js, and nothing here touches it.
//
//   const felt = createFelt(pc, app);          round: true on the planet, where up is away from its middle
//    felt.snowMaps(normal, roughness);
//   const m = felt.make('MAT_KNIT_CHUNK', { maps, color: '#b79ac0' });
//   felt.applyTint(m, '#895537');  felt.set({ fuzz: 0.65, grain: 0.1, snow: 1, season: '#e8b27a', wet: 0 });
import { TEXTILES, filesOf } from './textileRegistry.js';
import { hemisphere } from './storybookRig.js';

// how big Mrs. Birdsong's fibres are: 0.64 / 0.42 of her tile to a scene unit, from render/felt-skin.js
const WOOL = 1.524;
export const LOOK = { fuzz: 0.65, fuzzPower: 2.6, fuzzTint: '#FFF4E0', wrap: 0.25, shadowTint: '#6B4433', shadowBlend: 0.18, grain: 0.10, sheenGloss: 0.2, even: 0.66, wetDark: 0.15, wetGloss: 0.18 };
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), lin = h => rgb(h).map(x => x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4), f = x => x.toFixed(4);

export const NOISE = `float folkHash(highp vec3 p) { p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float folkNoise(highp vec3 p) { highp vec3 i = floor(p), u = fract(p); u = u * u * (3.0 - 2.0 * u);
  return mix(mix(mix(folkHash(i), folkHash(i + vec3(1,0,0)), u.x), mix(folkHash(i + vec3(0,1,0)), folkHash(i + vec3(1,1,0)), u.x), u.y),
             mix(mix(folkHash(i + vec3(0,0,1)), folkHash(i + vec3(1,0,1)), u.x), mix(folkHash(i + vec3(0,1,1)), folkHash(i + vec3(1,1,1)), u.x), u.y), u.z); }
`;
// Nothing here touches the step that bends a body. The first build did, and on Serena's iPhone everything with bones vanished
// (December 24, 2026). The grain finds its place from the cloth's own coordinates instead, so it still bends with it.
const PS_DECLARE = `
uniform float uFuzzStrength, uFuzzPower, uFuzzTake, uMicroGrainStrength, uGrainTake, uGrainTile;
uniform vec3 uFuzzTint, uShadowTint, uSeasonTint;
uniform float uSnowAmount, uSnowTake, uSeasonTake, uRainWetness, uWetTake, uCrevice, uMottle, uFleck;
uniform vec3 uPale; uniform sampler2D uSnowNormal, uSnowRoughness, uWool;
float dSnow = 0.0, dSheer = 1.0, dSewn = 0.0;
${NOISE}`;
// the last thing the front end works out, so colour, normal and gloss are all in hand
const SURFACE = `
void getEmission() {
  dEmission = vec3(0.0);
  // even: under this sun a cloth would come out much brighter than its dye. This brings it back, so in full light a swatch
  // looks like itself. And fuzz fades out on very dark cloth, or black hair turns grey
  dSheer = clamp(dot(litArgs_albedo, vec3(0.2126, 0.7152, 0.0722)) / 0.11, 0.12, 1.0); litArgs_albedo *= ${f(LOOK.even)};
  #ifdef LIT_SHEEN
    litArgs_sheen_specularity *= dSheer * ${f(LOOK.even)};
  #endif
  float facing = dot(litArgs_worldNormal, dViewDirW);                              // a deep weave at the edge can lean clean away from the eye, and sheen turns that into white sparks
  if (facing < 0.12) litArgs_worldNormal = normalize(litArgs_worldNormal + dViewDirW * (0.12 - facing));
  if (uMicroGrainStrength * uGrainTake > 0.0) {                                   // short fibres lying two ways, gone before they would shimmer
    highp vec3 q = vec3({STD_NORMAL_TEXTURE_UV} / uGrainTile, 0.37) * 95.0; float far = clamp(1.6 - length(fwidth(q)) * 1.1, 0.0, 1.0);
    float n = 0.0;
    if (far > 0.0) n = folkNoise(vec3(q.x + q.y * 0.6, (q.y - q.x) * 0.22, q.z)) + folkNoise(vec3((q.x + q.z) * 0.22, q.y + q.z * 0.5, q.z - q.x) * 1.7) - 1.0;
    n *= uMicroGrainStrength * uGrainTake * far; litArgs_albedo *= 1.0 + n * 1.6; litArgs_gloss = clamp(litArgs_gloss - n * 0.25, 0.01, 1.0);
  }
  if (uFleck > 0.0) {                                                             // heathered wool: darker and lighter threads of the same dye, matted together. Mrs. Birdsong's own fibres, in the colour itself
    vec2 q = {STD_NORMAL_TEXTURE_UV} / uGrainTile * ${f(WOOL)}; float h = (texture2D(uWool, q, 0.6).b - 0.5) * 0.80 + (texture2D(uWool, q * 2.7 + 0.13).b - 0.5) * 0.45;
    vec3 wool = h < 0.0 ? litArgs_albedo * mix(vec3(1.0), vec3(0.74, 0.40, 0.29), clamp(-h * 3.2, 0.0, 1.0) * uFleck) : mix(litArgs_albedo, uPale * ${f(LOOK.even)}, clamp(h * 2.2, 0.0, 1.0) * 0.34 * uFleck);
    litArgs_albedo = mix(wool, litArgs_albedo, dSewn);
  }
  if (uCrevice > 0.0) {                                                           // paint worn thin where the grain cuts in: darker, and browner than it is black
    float cut = smoothstep(0.0015, 0.03, 1.0 - dot(litArgs_worldNormal, dVertexNormalW)) * uCrevice; litArgs_albedo *= mix(vec3(1.0), vec3(0.50, 0.36, 0.26), cut);
  }
  if (uMottle > 0.0) {                                                            // slow drifts of warm and cool moss, as wide as a stride, and never the same twice
    float drift = folkNoise(vPositionW * 0.9) * 0.6 + folkNoise(vPositionW * 2.7 + 7.0) * 0.4;
    litArgs_albedo *= mix(vec3(1.0), mix(vec3(0.76, 0.93, 0.98), vec3(1.20, 1.07, 0.78), smoothstep(0.28, 0.72, drift)), uMottle);
  }
  litArgs_albedo = mix(litArgs_albedo, litArgs_albedo * uSeasonTint, uSeasonTake);
  float wet = uRainWetness * uWetTake; litArgs_albedo *= 1.0 - ${f(LOOK.wetDark)} * wet; litArgs_gloss = min(litArgs_gloss + ${f(LOOK.wetGloss)} * wet, 0.95);
  if (uSnowAmount * uSnowTake > 0.0) {                                            // settles on what faces up, with a wandering edge
    float up = dVertexNormalW.y * 0.7 + litArgs_worldNormal.y * 0.3;
    float line = mix(1.35, 0.42, uSnowAmount * uSnowTake);
    // Noise lies in [0,1], so the edge can move by at most 0.275.
    // Leave rounding room and keep implicit texture derivatives outside.
    if (up > line + 0.50) dSnow = 1.0;
    else if (up >= line - 0.28) {
      float edge = folkNoise(vPositionW * 5.0) * 0.6 + folkNoise(vPositionW * 17.0) * 0.4;
      dSnow = smoothstep(line, line + 0.22, up + (edge - 0.5) * 0.55);
    }
    vec2 at = vPositionW.xz * 1.3; vec3 bump = texture2D(uSnowNormal, at).xyz * 2.0 - 1.0;
    litArgs_albedo = mix(litArgs_albedo, vec3(0.80, 0.83, 0.90), dSnow);
    litArgs_worldNormal = normalize(mix(litArgs_worldNormal, normalize(dVertexNormalW + vec3(bump.x, 0.0, -bump.y) * 0.7), dSnow));
    litArgs_gloss = mix(litArgs_gloss, 1.0 - clamp(texture2D(uSnowRoughness, at).r * 1.15, 0.0, 1.0), dSnow);
  }
}`;
export const WRAPPED = `
float getLightDiffuse(vec3 worldNormal, vec3 viewDir, vec3 lightDirNorm) { return max((dot(worldNormal, -lightDirNorm) + ${f(LOOK.wrap)}) / ${f(1 + LOOK.wrap)}, 0.0); }`;
// shade leans warm without getting darker, then the loose fibres at the edge catch whatever light there is
const FINISH = `
vec3 folkFinish(vec3 color) {
  const vec3 L = vec3(0.2126, 0.7152, 0.0722); float light = dot(dDiffuseLight, L), shade = 1.0 - smoothstep(0.15, 1.1, light);
  color = mix(color, uShadowTint / dot(uShadowTint, L) * dot(color, L), ${f(LOOK.shadowBlend)} * shade * (1.0 - dSnow));
  float rim = pow(1.0 - clamp(dot(litArgs_worldNormal, dViewDirW), 0.0, 1.0), uFuzzPower);
  return color + uFuzzTint * dDiffuseLight * rim * uFuzzStrength * uFuzzTake * dSheer * (1.0 - dSnow) * 0.35;
}`;
// The doll's face (paint.py): red is blush, green is thread, blue is how light the thread is. Everywhere else the skin is
// the dye and nothing but the dye
const THREAD = [[0.150, 0.082, 0.058], [0.47, 0.31, 0.23], [0.985, 0.935, 0.885]], glsl = c => `vec3(${c.map(x => f(x ** 2.2)).join()})`;
const FACE = `
uniform vec3 material_diffuse; uniform float uThreadDeep;
void getAlbedo() {
  vec3 sewn = texture2DBias({STD_DIFFUSE_TEXTURE_NAME}, {STD_DIFFUSE_TEXTURE_UV}, {STD_TEXTURE_BIAS}).rgb;
  vec3 thread = mix(mix(${glsl(THREAD[0])}, ${glsl(THREAD[1])}, min(sewn.b / 0.8, 1.0)) * uThreadDeep, ${glsl(THREAD[2])}, smoothstep(0.82, 0.93, sewn.b));
  dSewn = smoothstep(0.08, 0.92, sewn.g); dAlbedo = mix(material_diffuse * mix(vec3(1.0), vec3(1.03, 0.52, 0.50), sewn.r), thread, dSewn);
}`;
// On the planet up is away from its middle. The room is flat, and there every piece stays exactly as Serena approved it
const ROUND = [
  ['up = dVertexNormalW.y * 0.7 + litArgs_worldNormal.y * 0.3;', 'up = dot(dVertexNormalW * 0.7 + litArgs_worldNormal * 0.3, normalize(vPositionW));'],
  ['vec2 at = vPositionW.xz * 1.3;', 'vec3 sky = normalize(vPositionW), east = normalize(cross(vec3(0.31, 0.17, 0.94), sky)), south = cross(east, sky); vec2 at = vec2(dot(vPositionW, vec3(0.8, 0.6, 0.0)), dot(vPositionW, vec3(0.0, 0.6, 0.8))) * 1.3;'],
  ['vec3(bump.x, 0.0, -bump.y) * 0.7', '(east * bump.x - south * bump.y) * 0.7'],
];
const swap = (text, a, b) => { if (!text.includes(a)) throw new Error('PlayCanvas changed a shader piece: ' + a); return text.replace(a, b); };

// flat: up is up, as in the room, but beside a garden whose own light has to stay as it is
export function createFelt(pc, app, { round = false, flat = false } = {}) {
  const device = app.graphicsDevice, stock = pc.ShaderChunks.get(device, pc.SHADERLANGUAGE_GLSL), made = new Set();
  const world = (name, value) => device.scope.resolve(name).setValue(value);
  const pieces = {
    litUserDeclarationPS: PS_DECLARE, emissivePS: round ? ROUND.reduce((t, [a, b]) => swap(t, a, b), SURFACE) : SURFACE, ...(round || flat ? { ambientPS: hemisphere(round) } : {}), lightDiffuseLambertPS: WRAPPED,
    combinePS: swap(stock.get('combinePS'), 'vec3 combineColor', FINISH + '\nvec3 combineColor').replace(/return ret;/, 'return folkFinish(ret);'),
    glossPS: swap(stock.get('glossPS'), 'dGlossiness = 1.0 - dGlossiness;', 'dGlossiness = clamp(1.0 - dGlossiness, 0.01, 1.0);'),
  };
  // Raised strands back to full light, and the grooves as much darker as they had been lighter
  const flipped = from => swap(stock.get('aoPS'), 'dAo *= aoBase;', `dAo *= clamp(1.0 - (aoBase - ${f(from)}), 0.0, 1.0);`);

  // melt: a cloth that can thin away to nothing in a fine stipple, by its own `uMelt` (1 whole, 0 gone). Only the cottage's roof wears it, and
  // only from indoors, because a phone draws anything with holes in it slower
  const melting = pieces.emissivePS.replace('void getEmission() {', `uniform float uMelt;
void getEmission() {
  if (uMelt < 1.0) { vec2 at = mod(floor(gl_FragCoord.xy), 4.0), half2 = mod(at, 2.0), top = floor(at / 2.0); float a = mod(half2.x * 2.0 + half2.y * 3.0, 4.0), b = mod(top.x * 2.0 + top.y * 3.0, 4.0); if ((a * 4.0 + b + 0.5) / 16.0 > uMelt) discard; }`);

  // stock: PlayCanvas's own shader with only the maps, for a phone that can't draw ours
  function make(id, { maps, color = '#ffffff', uv = 1, unit = 1, tile, stock: plain = false, paint = null, vertexColor = false, hollows = false, fuzz = 1, grain = 1, snow = 1, fleck, capped = false, melt = false } = {}) {
    const t = TEXTILES[id], m = new pc.StandardMaterial(), [normal, rough, ao] = filesOf(t).map(n => maps[n]), tiles = (tile || t.tile) * (uv === 0 && paint?.tiling ? paint.tiling.x : 1), tiling = () => new pc.Vec2(tiles, tiles);
    m.name = id; m.useMetalness = true; m.metalness = t.metalness || 0;
    m.normalMap = normal; m.normalMapUv = uv; m.normalMapTiling = tiling(); m.bumpiness = t.bump;
    m.glossMap = rough; m.glossMapUv = uv; m.glossMapTiling = tiling(); m.glossMapChannel = 'r'; m.glossInvert = true; m.gloss = t.roughness / t.mean;
    if (ao) { m.aoMap = ao; m.aoMapUv = uv; m.aoMapTiling = tiling(); m.aoMapChannel = 'r'; m.aoIntensity = t.ao; if (t.direct) m.occludeDirect = true; }
    if (t.sheen) { m.useSheen = true; m.sheenGloss = LOOK.sheenGloss; }
    if (paint) { m.diffuseMap = paint.map; m.diffuseMapUv = 0; if (paint.tiling) m.diffuseMapTiling = paint.tiling; if (paint.offset) m.diffuseMapOffset = paint.offset; }
    if (hollows) { m.aoVertexColor = true; m.aoVertexColorChannel = 'r'; m.aoIntensity = 1; m.occludeDirect = true; }       // the model brings its own grooves, dark in its vertex colours
    if (vertexColor) { m.diffuseVertexColor = true; m.vertexColorGamma = false; }
    const own = plain ? new Map() : m.getShaderChunks(pc.SHADERLANGUAGE_GLSL); for (const k in pieces) own.set(k, melt && k === 'emissivePS' ? melting : pieces[k]); if (melt) m.setParameter('uMelt', 1);
    if (t.aoFlip) own.set('aoPS', flipped(t.aoFlip));
    if (paint?.face) own.set('diffusePS', FACE);
    if (!plain) m.shaderChunksVersion = '2.24';
    if (uv === 0 && paint?.tiling) unit *= paint.tiling.x;             // the game's file keeps its layout shrunk to a corner, so a scene unit is that much smaller in it
    const set = { uGrainTile: tiles / unit, uFuzzPower: LOOK.fuzzPower, uFuzzTake: t.sheen ? 0.4 + 0.6 * t.sheen / 0.8 : 0, uGrainTake: t.sheen >= 0.35 ? grain : 0, uSnowTake: (t.snow || (capped ? 1 : 0)) * snow, uSeasonTake: t.season || 0, uWetTake: t.wet || 0, uCrevice: t.crevice || 0, uMottle: t.mottle || 0, uFleck: fleck ?? t.fleck ?? 0 };
    set.uFuzzTake *= fuzz; for (const k in set) m.setParameter(k, set[k]);
    m.folk = t; m.stock = plain; m.stockOver = plain && paint?.over; made.add(m); applyTint(m, color); return m;
  }
  // Dye a cloth. Its fuzz follows, 15% lighter and a little warmer than the cloth itself, never plain cream. That's what
  // keeps deep tones rich instead of chalky. Undyed cloth gets the cream.
  function applyTint(m, hex) {
    const c = rgb(hex), white = Math.min(...c) > 0.985, up = c.map((x, i) => Math.min(1, x + (1 - x) * 0.15 + [0.03, 0.01, -0.02][i])), l = lin('#' + (white ? rgb(LOOK.fuzzTint) : up).map(x => Math.round(Math.max(0, x) * 255).toString(16).padStart(2, '0')).join(''));
    const under = m.stockOver ? rgb(m.stockOver) : [1, 1, 1], even = m.stock ? LOOK.even ** (1 / 2.2) : 1;       // the plain shader multiplies by the paint underneath, so that's divided out first
    m.diffuse = new pc.Color(...c.map((x, i) => x / under[i] * even)); m.setParameter('uFuzzTint', l);
    const L = 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2], deep = Math.min(1, L / 0.70), k = 0.72 * Math.min(1, Math.max(0.1, L * 1.25)) * deep;      // hers too: on deep skin a fibre is a lighter thread of the same dye, never cream, and the sewing is darker
    m.setParameter('uPale', c.map((x, i) => Math.min(1, x * (1.30 - k * 0.3) * (1 - k) + [1, 0.941, 0.871][i] * k) ** 2.2)); m.setParameter('uThreadDeep', 0.45 + 0.55 * deep);
    if (m.useSheen) m.sheen = new pc.Color(...(white ? rgb(LOOK.fuzzTint) : up).map(x => x * (m.folk.sheen ** (1 / 2.2)) * 0.6));
    m.update();
  }
  function set(o) {
    if ('fuzz' in o) world('uFuzzStrength', o.fuzz); if ('grain' in o) world('uMicroGrainStrength', o.grain);
    if ('snow' in o) world('uSnowAmount', o.snow); if ('wet' in o) world('uRainWetness', o.wet); if ('season' in o) world('uSeasonTint', o.season);
  }
  world('uShadowTint', lin(LOOK.shadowTint)); set({ fuzz: LOOK.fuzz, grain: LOOK.grain, snow: 0, wet: 0, season: [1, 1, 1] });
  return { make, applyTint, set, made, snowMaps(n, r) { world('uSnowNormal', n); world('uSnowRoughness', r); }, wool(t) { world('uWool', t); } };
}
