// Felt and yarn for a character: the cloth, the warm shadows in the yarn, the back light and the blink.
// The numbers are Mrs. Birdsong's, accepted by Serena on December 22, 2026 ("looks amazing now — do not change
// any of her texture or lighting numbers"). game/test/felt-yarn.test.js fails if one moves.
// It takes PlayCanvas as an argument, so the game and the test page run this same file:
//
//   import * as pc from 'playcanvas';  import { feltYarn } from './felt-yarn.js';
//   const fy = feltYarn(pc);
//   fy.draco({ js, wasm });                             // once, before the first model
//   const her = fy.stand(asset.resource, { grain });    // dressed, with { entity, blink(0..1), tint(role, color) }
//   fy.backLight({ app, entity: her.entity, camera, lights: [sun] });   // in the game: a light only she can feel
//
// Models come from asset-foundry/felt-yarn-character. The copy of this file there must match (same test).

const freeze = o => { for (const v of Object.values(o)) if (v && typeof v === 'object') freeze(v); return Object.freeze(o); };
const CREAM = [1, 0.94, 0.84], LAVENDER = [0.96, 0.86, 1];

// glow: the colour of the light the wool scatters, and how bright. hollow: what a groove turns to, instead of grey
export const LOOK = freeze({
  skin:  { glow: CREAM, bright: 0.50 },
  hair:  { glow: CREAM, bright: 0.72, hollow: [0.56, 0.44, 0.34] },
  hair2: { glow: CREAM, bright: 0.50, hollow: [0.52, 0.46, 0.42] },
  knit:  { glow: LAVENDER, bright: 0.72, hollow: [0.48, 0.41, 0.45] },
  rib:   { glow: LAVENDER, bright: 0.62, hollow: [0.56, 0.48, 0.52] },
  cloth: { glow: CREAM, bright: 0.30 },
  shoe:  { glow: CREAM, bright: 0.26 },
  loose: { glow: CREAM, bright: 0.50 },
  thread: { glow: CREAM, bright: 0.30 },
});
export const FELT = freeze({ bumpiness: 1.8, aoIntensity: 1.5, sheenGloss: 0.35 });
export const YARN = freeze({ bumpiness: 0.68, aoIntensity: 0.7, sheenGloss: 0.43 });
export const MATTE = freeze({ gloss: 0.12, metalness: 0, fuzzGlow: 1.15, grainTiling: 5.32 });
export const GLASSES = freeze({ gloss: 0.4, metalness: 0.15, diffuse: [0.32, 0.23, 0.14] });
export const EYE = freeze({ gloss: 0.3 });
export const BACK_LIGHT = freeze({ color: [1, 0.88, 0.76], intensity: 0.75, from: [0.35, 0.85, -1.0] });
// the studio she was accepted in. The game has its own sun, so this is for test pages
export const STUDIO = freeze({ background: '#f7efe5', key: { color: [1, 0.91, 0.82], intensity: 0.85, from: [-0.55, 1.25, 0.85] }, fill: { color: [0.74, 0.84, 1], intensity: 0.30, from: [0.95, 0.30, 0.55] }, sky: [0.84, 0.75, 0.70] });

// material names in the models -> what they are. The first of each pair is the plain name, the second is Mrs. Birdsong's
const ROLE = { 'Skin felt': 'skin', 'Hair yarn': 'hair', 'Honey yarn': 'hair', 'Second hair yarn': 'hair2', 'Silver yarn': 'hair2', Knit: 'knit', Ribbing: 'rib', 'Cloth felt': 'cloth', 'Sage felt': 'cloth', 'Shoe felt': 'shoe', 'Boot felt': 'shoe', 'Loose wool': 'loose', Thread: 'thread' };
export const roleOf = name => ROLE[name.replace(/^Fuzz\.\d /, '')];

// Pale fuzz on a dark cloth goes ashy (design/doll-skin.md). Below this darkness the glow dims and takes the cloth's own
// colour. Everything on Mrs. Birdsong is lighter than that, so nothing of hers changes.
const DARK = 0.14, lum = c => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
export function glowFor(role, linear) {
  const { glow, bright } = LOOK[role], k = Math.min(1, Math.max(0.3, lum(linear) / DARK)); if (k === 1) return glow.map(x => x * bright);
  const top = Math.max(...linear, 1e-4); return glow.map((x, i) => x * bright * k * (k + (1 - k) * linear[i] / top));
}
// StandardMaterial can only shade a groove toward black. This shades it toward `hollow`
export const warmShade = hollow => `void occludeDiffuse(float ao) { dDiffuseLight *= mix(vec3(${hollow.map(x => x.toFixed(3)).join(', ')}), vec3(1.0), ao); }`;

const NO_SHADOW = new Set(['Loose wool', 'Eye light', 'Lash thread']);

export function feltYarn(pc) {
  const color = a => new pc.Color(a[0], a[1], a[2]);
  function dress(entity, { grain = null, looks = {} } = {}) {
    const seen = new Set();
    for (const render of entity.findComponents('render')) for (const mi of render.meshInstances) {
      const m = mi.material, fuzz = m.name.startsWith('Fuzz');
      if (fuzz || NO_SHADOW.has(m.name)) mi.castShadows = false;
      if (!(m instanceof pc.StandardMaterial) || seen.has(m)) continue; seen.add(m);
      m.glossInvert = false; m.sheenGlossInvert = false;            // a .glb stores roughness, the opposite of gloss
      m.useMetalness = true; m.metalness = MATTE.metalness; m.metalnessMap = null; m.glossMap = null; m.gloss = MATTE.gloss;
      if (m.name === 'Brass') { m.gloss = GLASSES.gloss; m.metalness = GLASSES.metalness; m.diffuse = color(GLASSES.diffuse); m.update(); continue; }
      if (m.name === 'Eye felt') { m.gloss = EYE.gloss; m.update(); continue; }
      const role = roleOf(m.name); if (!role) { m.update(); continue; }
      const own = looks[role] || {}, hollow = own.hollow || LOOK[role].hollow, glow = own.glow || glowFor(role, m.diffuseVertexColor ? [1, 1, 1] : [m.diffuse.r ** 2.2, m.diffuse.g ** 2.2, m.diffuse.b ** 2.2]);
      m.useSheen = true; m.sheen = color(glow.map(x => x * (fuzz ? MATTE.fuzzGlow : 1)));
      const set = hollow ? YARN : FELT; m.bumpiness = set.bumpiness; m.aoIntensity = set.aoIntensity; m.sheenGloss = set.sheenGloss;
      if (hollow && !fuzz) { m.getShaderChunks(pc.SHADERLANGUAGE_GLSL).set('aoDiffuseOccPS', warmShade(hollow)); m.shaderChunksVersion = '2.24'; }
      // CH-11 r02, and the straight pair waiting for approval (2.18). Apply the baked depth to direct light too, only on these locks.
      if (m.name === 'Hair yarn' && ['Hair curls', 'Hair waves', 'Hair bob', 'Hair straight'].includes(render.entity?.name)) {
        m.aoIntensity = 1;
        m.occludeDirect = true;
        m.getShaderChunks(pc.SHADERLANGUAGE_GLSL).set('aoDiffuseOccPS',
          'void occludeDiffuse(float ao) { dDiffuseLight *= mix(vec3(.115,.061,.038),vec3(1.0),smoothstep(.0,.79,ao)); }');
      }
      if (role === 'loose') m.twoSidedLighting = false;             // a fibre is lit like the cloth it lies on, whichever way it has curled
      if (fuzz) { m.opacityVertexColor = true; m.cull = pc.CULLFACE_BACK; m.alphaToCoverage = true; }        // smooth where strict alpha hashing looks like sand
      else if (m.normalMap && grain) { m.diffuseDetailMap = grain; m.diffuseDetailMapUv = 0; m.diffuseDetailMapTiling = new pc.Vec2(MATTE.grainTiling, MATTE.grainTiling); m.diffuseDetailMode = pc.DETAILMODE_OVERLAY; }   // finer than the maps can hold, for Look Closer
      m.update();
    }
    return seen;
  }
  // every blend shape called `blink`: eyes, glints and lashes together. 0 is open, 1 is shut
  function blinker(entity) {
    const lids = entity.findComponents('render').flatMap(r => r.meshInstances).filter(mi => mi.morphInstance);
    return w => { for (const l of lids) l.morphInstance.setWeight('blink', w); };
  }
  function lamp(name, { color: c, intensity, from }, more = {}) {
    const e = new pc.Entity(name); e.addComponent('light', { type: 'directional', color: color(c), intensity, castShadows: false, ...more });
    e.setPosition(from[0], from[1], from[2]); e.lookAt(0, 0, 0); e.rotateLocal(90, 0, 0); return e;               // a directional light shines down its own -y
  }
  return {
    dress, blinker, lamp,
    // for a studio with nobody else in it
    studioBackLight: () => lamp('back', BACK_LIGHT),
    // for the game: it turns with her and touches nothing else. PlayCanvas 2.24 ignores a light's private mask, so she gets
    // a layer of her own, which the world's lights and the camera join. Returns the layer: anything that swaps the camera's
    // layers (the stage, the cottage room) must keep layer.id in its list, or she vanishes
    backLight({ app, entity, camera, lights = [], strength = 1 }) {
      const layer = new pc.Layer({ name: `folk ${entity.name}` }), world = app.scene.layers.getLayerByName('World');
      app.scene.layers.insertOpaque(layer, app.scene.layers.getOpaqueIndex(world) + 1); app.scene.layers.insertTransparent(layer, app.scene.layers.getTransparentIndex(world) + 1);
      camera.camera.layers = [...camera.camera.layers, layer.id]; for (const l of lights) l.light.layers = [...l.light.layers, layer.id];
      for (const r of entity.findComponents('render')) r.layers = [layer.id];
      const light = lamp('back', { ...BACK_LIGHT, intensity: BACK_LIGHT.intensity * strength }, { layers: [layer.id] }); entity.addChild(light); return { layer, light };
    },
    // the unpacker for the small models. Two addresses, which can be blob: ones in a single-page build
    draco({ js, wasm, workers = 1 }) { pc.dracoInitialize({ jsUrl: js, wasmUrl: wasm, numWorkers: workers }); },
    // resource: a loaded .glb container
    stand(resource, { grain, looks, shadows = true } = {}) {
      const entity = resource.instantiateRenderEntity({ castShadows: shadows, receiveShadows: true }), cloth = dress(entity, { grain, looks });
      return {
        entity, cloth, blink: blinker(entity),
        // dye one cloth another colour: the maps hold only light and dark, so the colour is a number
        tint(role, linear) { for (const m of cloth) if (roleOf(m.name) === role && !m.name.startsWith('Fuzz') && m.diffuseMap) { m.diffuse = color(linear.map(x => x ** (1 / 2.2))); m.sheen = color(glowFor(role, linear)); m.update(); } },
      };
    },
  };
}
