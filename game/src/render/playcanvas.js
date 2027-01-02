import { startWorker } from '../app/landscape.js';
import { wintry } from './angler-winter.js';
import { lightShade } from './shade.js';
import { preparePlayer, warmResident } from './prepare-player.js';
import { wearHair, dyeHair, swayHair } from './player-hair.js';
const DYES = { Color, Vec3, Quat, SEMANTIC_COLOR, SEMANTIC_BLENDINDICES, SEMANTIC_BLENDWEIGHT, TYPE_FLOAT32, TYPE_UINT16 };
import { boundsFor, clipRanges } from './ranges.js';
// Set up the PlayCanvas scene and connect its renderers to the core's plain data.
// Presentation modules can use the engine directly (D-168).
import {
  ADDRESS_REPEAT, Application, Asset, BoundingBox, BoundingSphere, Frustum, calculateNormals, RenderTarget, Color, Entity, Layer, Mesh, MeshInstance, StandardMaterial, Vec3, Quat, Mat4,
  FOG_LINEAR, FILLMODE_FILL_WINDOW, RESOLUTION_FIXED, PRIMITIVE_TRIANGLES, TONEMAP_ACES, GAMMA_SRGB,
  SHADOW_PCF3_32F, BLEND_ADDITIVEALPHA, BLEND_NORMAL, CULLFACE_NONE, DITHER_BAYER8, SHADERLANGUAGE_GLSL, ShaderChunks, VertexBuffer, VertexFormat, Texture, BUFFER_DYNAMIC, BUFFER_STATIC, CULLFACE_BACK, DETAILMODE_OVERLAY, Vec2, BlendState, FUNC_GREATER, SEMANTIC_POSITION, SEMANTIC_TEXCOORD1, ShaderMaterial, PIXELFORMAT_RGBA8, PIXELFORMAT_SRGBA8, ADDRESS_CLAMP_TO_EDGE, LIGHTFALLOFF_LINEAR, PRIMITIVE_LINES, ADDRESS_MIRRORED_REPEAT, BLEND_ADDITIVE, SHADOW_PCF5_32F, SHADOWUPDATE_NONE, SHADOWUPDATE_THISFRAME, TONEMAP_ACES2, BLENDEQUATION_ADD, BLENDMODE_SRC_ALPHA, BLENDMODE_ONE_MINUS_SRC_ALPHA, BLENDMODE_ONE, version, meshoptInitialize, dracoInitialize, SEMANTIC_COLOR, SEMANTIC_NORMAL, SEMANTIC_TEXCOORD0, RenderPassShaderQuad, ShaderUtils, PIXELFORMAT_DEPTH, FILTER_LINEAR, FILTER_NEAREST, SORTMODE_MANUAL, BLEND_PREMULTIPLIED , SEMANTIC_BLENDINDICES, SEMANTIC_BLENDWEIGHT, TYPE_FLOAT32, TYPE_UINT16 } from 'playcanvas';
import { textureTrial } from './texture-trial.js';
import { NAP, NAP_VERTEX, NAP_COAT, NAP_LAYER } from './nap.js';
import { feltStudio, VERT, air } from './felt.js';
import { sleeveJam, paintedJam } from './marmalade.js';
import { feltSkin, FIBRES } from './felt-skin.js';
import { feltYarn, BACK_LIGHT, roleOf } from './felt-yarn.js';
import { actor } from './acting.js';
import { meadowStudio } from './meadow.js';
import { groveStudio } from './grove.js';
import { clothStudio } from './cloth.js';
import { gardenerTools, TOOL_CLOTHS } from './gardener-tools.js';
import { weatherStudio } from './weather.js';
import { nestStudio, CLOTHS } from './nest.js';
import { cottageStudio, COTTAGE_CLOTHS } from './cottage.js';
import { nookScene } from './nook.js';
import { playerFace } from './player-face.js';
import { COTTAGE_FRAME } from '../core/world.js';
import { handPose } from '../core/you.js';
import { drawingSurface } from '../core/surface.js';
import { createMaking } from '../core/making.js';
import { honeyed, halos, mingle, INDOORS } from '../look/storybookRig.js';
import { underfoot } from './underfoot.js';
import { farawayStudio } from './faraway.js';
import { waymarkStudio, WAYMARK_CLOTHS } from './waymarks.js';
import { moonGardenStudio, MOON_GARDEN_CLOTHS } from './moon-garden.js';
import { lensStudio } from './lens.js';
import { spareStudio } from './spare.js';
import { MeshoptDecoder } from 'meshoptimizer/decoder';

// packed models (D-063) carry meshopt-compressed geometry; the decoder travels inside the game code
meshoptInitialize({ decoder: MeshoptDecoder });

export const FOV = 50;
const LIDS = 'Blink | both lids';
const SHADE = 0.62;      // how dark the shade on the land is: 0 is none, 1 is all the sun gone

export function createRenderer(canvas, { lost } = {}) {
  const app = new Application(canvas, { graphicsDeviceOptions: { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' } });
  const trial = textureTrial(app, HOST === 'web');
  let grainReady, decoderStarted = false, held = false, exclusive=null;
  app.maxDeltaTime = 0.25;
  // New shaders are made off to one side where the browser can, so the walk doesn't stop for them (D-135). Whatever needs one shows when it's
  // ready, a few frames later. Not before the first picture, which should have everything in it
  const device = app.graphicsDevice, making = createMaking(), useShader = device.setShader.bind(device); let aside = false;
  // Give incoming hair the same blocking first draw as the player at startup.
  const foreground = new WeakSet();
  device.setShader = shader => {
    const background = aside && !exclusive && !foreground.has(shader);
    if (shader.ready || shader.failed) making.done(shader);
    else if (background) making.add(shader);
    useShader(shader, background);
  };
  const straight = fn => { const was = aside; aside = false; try { fn(); } finally { aside = was; } };
  // second copies of what the graphics chip already holds go, once it has them (D-152)
  const spare = lost ? spareStudio(app, BUFFER_STATIC, lost) : null;
  const allMade = () => making.all(s => s.ready || s.failed || s.impl?.isLinked(device));
  const surface = drawingSurface();
  function resize(k) {
    const w = innerWidth, h = innerHeight;
    if (!w || !h) return;
    const ratio = surface.size(w, h, devicePixelRatio, navigator.maxTouchPoints > 0, k, Math.min(screen.width, screen.height));
    device.maxPixelRatio = ratio;
    // PlayCanvas sets width first. Shrink height before widening on rotation
    // so the intermediate buffer never has two long sides.
    const height = Math.floor(h * ratio);
    if (Math.floor(w * ratio) > canvas.width && height < canvas.height) canvas.height = height;
    app.setCanvasResolution(RESOLUTION_FIXED, w, h);
    app.resizeCanvas();
  }
  app.setCanvasFillMode(FILLMODE_FILL_WINDOW);
  resize();
  addEventListener('resize', () => resize());

  const camera = new Entity('camera');
  camera.addComponent('camera', { clearColor: new Color(0, 0, 0, 0), fov: FOV, nearClip: 0.05, farClip: 200, toneMapping: TONEMAP_ACES, gammaCorrection: GAMMA_SRGB });
  app.root.addChild(camera);
  const sun = new Entity('sun');
  sun.addComponent('light', { type: 'directional', color: new Color(1, 0.95, 0.88), intensity: 1.1, castShadows: true, shadowResolution: 1024,
    shadowDistance: 8, numCascades: 1, shadowType: SHADOW_PCF3_32F, shadowBias: 0.2, normalOffsetBias: 0.05 });
  app.root.addChild(sun);

  // ---------- materials ----------
  const glowMats = [];
  function material(kind) {
    const m = new StandardMaterial();
    m.useMetalness = true; m.metalness = 0;
    if (kind === 'lit' || kind === 'prop' || kind === 'felt') {
      m.gloss = 0.08; m.diffuse = new Color(1, 1, 1); m.diffuseVertexColor = true; m.vertexColorGamma = false;
      if (kind !== 'lit') m.cull = CULLFACE_NONE;
      // felt: the same soft sheen as the hatchlings' coats
      if (kind === 'felt') { m.gloss = 0.12; m.useSheen = true; m.sheen = new Color(0.32, 0.3, 0.28); m.sheenGloss = 0.35; }
    } else if (kind === 'ghost') {
      // the greybox overlay (D-061): lit, see-through by vertex alpha, never hiding what is behind it
      m.gloss = 0.1; m.diffuse = new Color(1, 1, 1); m.diffuseVertexColor = true; m.vertexColorGamma = false;
      m.opacityVertexColor = true; m.opacityVertexColorChannel = 'a'; m.blendType = BLEND_NORMAL; m.depthWrite = false; m.cull = CULLFACE_NONE;
    } else if (kind === 'water') {
      m.gloss = 0.55; m.diffuse = new Color(1, 1, 1); m.diffuseVertexColor = true; m.vertexColorGamma = false;
    } else if (kind === 'glow' || kind === 'firefly') {
      m.diffuse = new Color(0, 0, 0); m.emissive = new Color(1, 1, 1); m.emissiveVertexColor = true; m.vertexColorGamma = false;
      m.useLighting = false; m.useSkybox = false; m.emissiveIntensity = 1;
      if (kind === 'glow') glowMats.push(m);
    } else if (kind === 'halo' || kind === 'ripple') {
      m.diffuse = new Color(0, 0, 0); m.emissive = new Color(1, 1, 1); m.emissiveVertexColor = true; m.vertexColorGamma = false;
      m.useLighting = false; m.useSkybox = false; m.opacityVertexColor = true; m.opacityVertexColorChannel = 'a';
      m.blendType = kind === 'halo' ? BLEND_ADDITIVEALPHA : BLEND_NORMAL; m.depthWrite = false; m.cull = CULLFACE_NONE;
    }
    m.update();
    return m;
  }
  function meshOf(d) {
    const mesh = new Mesh(app.graphicsDevice);
    mesh.setPositions(d.positions); mesh.setNormals(d.normals); mesh.setColors(d.colors, 4); mesh.setIndices(d.indices);
    mesh.update(PRIMITIVE_TRIANGLES);
    return mesh;
  }
  const q = new Quat(), shadowKinds = { prop: true, felt: true };
  function wrap(e, mat) {
    return {
      entity: e, material: mat,
      set(p, r, s) { if (p) e.setPosition(p[0], p[1], p[2]); if (r) e.setRotation(q.set(r[0], r[1], r[2], r[3])); if (s) e.setLocalScale(s[0], s[1], s[2]); },
      local(p, r, s) { if (p) e.setLocalPosition(p[0], p[1], p[2]); if (r) e.setLocalRotation(q.set(r[0], r[1], r[2], r[3])); if (s) e.setLocalScale(s[0], s[1], s[2]); },
      show(b) { if (e.enabled !== b) e.enabled = b; },
      brightness(k) { if (mat) { if (mat.blendType === BLEND_NORMAL && mat.opacityVertexColor) mat.opacity = k; else mat.emissiveIntensity = k; mat.update(); } },
    };
  }

  // The nap (nap.js): the coat's loose fibres, as thin layers over the same mesh and skeleton. Drawn from the
  // skin outward, after the solid coat, and fewer of them the further off the companion is.
  function napParts(m, parts) {
    for (const [name, code] of Object.entries({ ...NAP_VERTEX, ...parts })) m.getShaderChunks(SHADERLANGUAGE_GLSL).set(name, code);
    m.shaderChunksVersion = '2.8';
    for (const k of ['length', 'fine', 'tangle', 'tip', 'root', 'thick', 'mist']) m.setParameter('nap_' + k, NAP[k]);
  }
  function growNap(e) {
    const layers = [];
    for (const r of e.findComponents('render')) {
      const grown = r.meshInstances.flatMap(coat => {
        const m = coat.material.clone();
        m.blendType = BLEND_NORMAL; m.depthWrite = false; napParts(m, NAP_LAYER); m.update();
        return Array.from({ length: NAP.most }, (_, i) => {
          const mi = new MeshInstance(coat.mesh, m, coat.node);
          mi.calculateSortDistance = (d, eye, ahead) => { const c = d.aabb.center; return (c.x - eye.x) * ahead.x + (c.y - eye.y) * ahead.y + (c.z - eye.z) * ahead.z - i * 1e-4; };
          layers.push([mi, i]); return mi;
        });
      });
      const own = new Entity('nap');
      e.addChild(own);
      // the same root bone, so the engine moves it with the coat's own skeleton, even after it is hidden and shown again
      own.addComponent('render', { meshInstances: grown, rootBone: r.rootBone, castShadows: false, receiveShadows: true });
    }
    let shown = -1;
    const show = n => {
      if (n === shown) return; shown = n;
      for (const [mi, i] of layers) { mi.visible = i < n; if (i < n) mi.setParameter('nap_k', (i + 1) / n); }
    };
    show(NAP.most);
    return {
      // p: where it is; tall: how big one of the model's units is in the world
      at(p, tall) {
        const c = camera.getPosition(), far = Math.hypot(c.x - p[0], c.y - p[1], c.z - p[2]) / (tall * 1.9) * Math.tan(camera.camera.fov * Math.PI / 360) / Math.tan(FOV * Math.PI / 360);      // a narrower lens brings it nearer
        const step = k => NAP.layers.find(([d]) => far < d * k)?.[1] ?? 0;
        if (step(1.06) !== shown && step(0.94) !== shown) show(step(1));   // a little give, so it never flickers at an edge
      },
    };
  }

  // Look Closer's stage (D-031): its own layer, which only the camera in stage mode draws, with its own
  // warm key light and a soft fill. The world stays where it is, unseen, while the stage is up.
  const stageLayer = new Layer({ name: 'Stage' });
  honeyed({ ShaderChunks, SHADERLANGUAGE_GLSL }, app.graphicsDevice);      // before anything is drawn
  app.scene.layers.push(stageLayer);
  // The land (the ground, what grows on it, and the scenery) has a layer and a sun of its own, the same as the other sun but with the
  // trees' shade in it. People and little ones keep the light they were approved in, wherever they stand.
  const land = new Layer({ name: 'Land' }), shade = new Layer({ name: 'tree shade' }), landSun = new Entity('land sun'), home = new Layer({ name: 'the Nest' }); app.scene.layers.insert(home, 0); app.scene.layers.insert(land, 0); app.scene.layers.push(shade); const eaves = new Layer({ name: 'the cottage’s shade' }); app.scene.layers.push(eaves); camera.camera.layers = [land.id, home.id, ...camera.camera.layers];      // the Nest has a layer to itself so its window lights nothing else, which would slow all the grass
  landSun.addComponent('light', { type: 'directional', color: new Color(1, 0.95, 0.88), intensity: 1.1, castShadows: true, shadowResolution: 2048, shadowDistance: 14, shadowIntensity: SHADE, numCascades: 1, shadowType: SHADOW_PCF3_32F, shadowBias: 0.2, normalOffsetBias: 0.05, layers: [land.id, home.id, shade.id, eaves.id] }); app.root.addChild(landSun);
  // whatever throws a shadow in another layer throws it on the land too: a layer nobody draws, that lends the land's sun the other's list
  const alsoShades = other => { const echo = new Layer({ name: other.name + ', on the land' }); Object.defineProperty(echo, 'shadowCasters', { get: () => other.shadowCasters }); app.scene.layers.push(echo); landSun.light.layers = [...landSun.light.layers, echo.id]; };
  alsoShades(app.scene.layers.getLayerByName('World'));
  const AIR = { start: 8.5, end: 62 }; Object.assign(app.scene.fog, { type: FOG_LINEAR, start: AIR.start, end: 9999 }); let shadeUnder = null;
  const worldLayers = camera.camera.layers.slice();
  // key and fill are bright enough that a coat shows its own colours: any dimmer and peach felt reads as
  // terracotta (founder, December 22, 2026). Night is a little lower and cooler.
  const STAGE_LIGHT = {
    day: { key: 0.75, fill: 0.6, ambient: [0.8, 0.78, 0.76] },
    night: { key: 0.68, fill: 0.55, ambient: [0.6, 0.61, 0.72] },
  };
  const stageKey = new Entity('stageKey'), stageFill = new Entity('stageFill');
  stageKey.addComponent('light', { type: 'directional', color: new Color(1, 0.94, 0.86), intensity: STAGE_LIGHT.day.key, castShadows: true, shadowResolution: 1024,
    shadowDistance: 4, numCascades: 1, shadowType: SHADOW_PCF3_32F, shadowBias: 0.2, normalOffsetBias: 0.05, layers: [stageLayer.id] });
  stageFill.addComponent('light', { type: 'directional', color: new Color(0.92, 0.93, 1), intensity: STAGE_LIGHT.day.fill, castShadows: false, layers: [stageLayer.id] });
  stageKey.setEulerAngles(48.7, -45, 0);      // felt.js's STAGE_KEY, for knitting, straw and the rug stageFill.setEulerAngles(-20, 200, 0);
  stageKey.enabled = stageFill.enabled = false;
  app.root.addChild(stageKey); app.root.addChild(stageFill);
  const onStage = e => { for (const r of e.findComponents('render')) if (!r.layers.includes(stageLayer.id)) r.layers = [...r.layers, stageLayer.id]; };

  // Inside the cottage (D-134): a layer for what's seen in there (the house itself, you, the little one and the ground it stands on), with a sun
  // of its own that's turned down. While you're in, the camera draws only this, and the garden isn't drawn at all.
  const roomLayer = new Layer({ name: 'Room' }), roomKey = new Entity('roomKey'); app.scene.layers.push(roomLayer);
  roomKey.addComponent('light', { type: 'directional', color: new Color(1, 0.95, 0.88), intensity: 0.7, castShadows: true, shadowResolution: 1024, shadowIntensity: 0.62,
    shadowDistance: 24, numCascades: 1, shadowType: SHADOW_PCF3_32F, shadowBias: 0.2, normalOffsetBias: 0.05, layers: [roomLayer.id, eaves.id] });
  // its shadows are of the house and whoever's in it, and nothing else. They used to take in every tree in the garden (Serena's phone, December 25, 2026)
  { const [x, y, z] = COTTAGE_FRAME.o.map((q, i) => q + 2.4 * COTTAGE_FRAME.u[i]); roomKey.light.shadowBounds = new BoundingBox(new Vec3(x, y, z), new Vec3(4.5, 4.5, 4.5)); }
  roomKey.setEulerAngles(46, -34, 0); roomKey.enabled = false; app.root.addChild(roomKey);
  let dollSteps=0, submissions=0, unrelated=0;
  if (HOST==='web') app.scene.on('prerender:layer',(_,layer)=>{
    submissions++;
    if (exclusive && layer!==stageLayer) unrelated++;
  });
  let stamp = null, base = worldLayers, staged = false;   // what the camera draws when Look Closer's stage is down

  const felt = feltStudio(app, camera), lens = lensStudio({ RenderPassShaderQuad, ShaderUtils, RenderTarget, Texture, SEMANTIC_POSITION, PIXELFORMAT_RGBA8, PIXELFORMAT_DEPTH, FILTER_LINEAR, FILTER_NEAREST, ADDRESS_CLAMP_TO_EDGE }, app, camera, straight), level = new Vec2(), corner = new Vec3(), bone = new Mat4();
  const growing = { BLEND_NORMAL, StandardMaterial, Color, Entity, Mesh, MeshInstance, ShaderChunks, VertexBuffer, VertexFormat, Texture, Quat, SHADERLANGUAGE_GLSL, CULLFACE_NONE, BUFFER_DYNAMIC, PRIMITIVE_TRIANGLES, DITHER_BAYER8 };
  const meadow = meadowStudio(app, camera, growing, land), grove = groveStudio(app, camera, growing, land, shade);

  // the approved cloths and the storybook light (cloth.js), and the house made of them (nest.js), once somebody hands over their files
  const fine = { SEMANTIC_TEXCOORD1, SORTMODE_MANUAL, BLEND_PREMULTIPLIED, ADDRESS_MIRRORED_REPEAT, BLEND_ADDITIVE, GAMMA_SRGB, Layer, SHADOW_PCF5_32F, SHADOWUPDATE_NONE, SHADOWUPDATE_THISFRAME, TONEMAP_ACES2, ADDRESS_REPEAT, ADDRESS_CLAMP_TO_EDGE, Asset, BLEND_NORMAL, BLENDEQUATION_ADD, BLENDMODE_ONE, BLENDMODE_ONE_MINUS_SRC_ALPHA, BLENDMODE_SRC_ALPHA, BlendState, Color, CULLFACE_NONE, Entity, LIGHTFALLOFF_LINEAR, Mat4, Mesh, MeshInstance, PIXELFORMAT_RGBA8, PIXELFORMAT_SRGBA8, PRIMITIVE_LINES, PRIMITIVE_TRIANGLES, Quat, SEMANTIC_COLOR, SEMANTIC_NORMAL, SEMANTIC_POSITION, SEMANTIC_TEXCOORD0, SHADERLANGUAGE_GLSL, ShaderChunks, ShaderMaterial, StandardMaterial, Texture, Vec2, Vec3, VertexBuffer, VertexFormat, BoundingBox, BoundingSphere, Frustum, calculateNormals, BUFFER_DYNAMIC };
  let cloth = null, nest = null, house = null, faraway = null; const cloths = fetchFile => cloth ||= clothStudio(app, camera, fine, sun, fetchFile, trial.picture);

  const JAM = { VERT, AIR: air({ dim: '1.,1.,1.', bright: '1.,1.,1.', under: '1.,1.,1.', crease: '1.,1.,1.', rim: '1.,1.,1.', edge: '0.' }) };      // jam takes the garden's light but isn't felt
  // a figure on the doll's bones: where it stands, which clip it plays, what it holds
  function puppet(holder, e, durations) {
    let current = '', rot = new Quat(), jam;
    const boneCache = {}, tq = new Quat(), hq = new Quat(), hv = new Vec3(), hips = {}; let lidded = null, far = false;
    return {
      clips: Object.keys(durations), durations,
      play(name, rate = 1, phase = null, fade = 0.25) {
        e.anim.speed = rate;
        if (current !== name) { e.anim.baseLayer.transition(name, fade); current = name; }
        if (phase != null) e.anim.baseLayer.activeStateCurrentTime = durations[name] * phase;
      },
      rate(r) { e.anim.speed = r; },
      // after the clip has posed the bones, turn some of them toward a held pose: bone -> local quaternion,
      // blended by k (0 leaves the clip alone, 1 is the held pose)
      hold(pose, k) {
        for (const name in pose) {
          const b = boneCache[name] ??= e.findByName(name); if (!b) continue;
          const t = pose[name]; tq.set(t[0], t[1], t[2], t[3]);
          b.setLocalRotation(k >= 1 ? tq : hq.slerp(b.getLocalRotation(), tq, k));
        }
      },
      // a whole movement of their own over the clip's (carry-clips.js): every joint, open hands, and their hips moved to where it has them
      settle(f, k) {
        if (!far) { far = true; for (const r of e.findComponents('render')) for (const mi of r.meshInstances) mi.cull = false; }      // bent over, arms and hair reach past where the model thinks it ends
        this.hold(f.bones, k); for (const s of ['.L', '.R']) for (const [b, q] of Object.entries(handPose(s, 0))) if (!f.bones[b]) this.hold({ [b]: q }, k);
        for (const [n, to] of [['Root', [0, 0, 0]], ['Pelvis', f.hips]]) {
          const b = boneCache[n] ??= e.findByName(n), p = b.getLocalPosition(), own = hips[n]?.put === `${p.x},${p.y},${p.z}` ? hips[n].was : [p.x, p.y, p.z];      // a clip that leaves them be hasn't moved them since last time
          b.setLocalPosition(...own.map((x, i) => x + (to[i] - x) * k)); const q = b.getLocalPosition(); hips[n] = { was: own, put: `${q.x},${q.y},${q.z}` };
        }
      },
      // turn a bone from wherever the clip has put it: axis [x, y, z], degrees, how much
      bend(name, axis, deg, k = 1) { const b = boneCache[name] ??= e.findByName(name); if (b && k) b.setLocalRotation(b.getLocalRotation().clone().mul(tq.setFromAxisAngle(hv.set(...axis), deg * k))); },
      // close the eyes, 0 to 1, over whatever the clip has them doing
      lids(k) { lidded ??= e.findComponents('render').flatMap(r => r.meshInstances).map(mi => mi.morphInstance).filter(Boolean); for (const m of lidded) m.setWeight(LIDS, k); },
      get state() { return { clip: e.anim.baseLayer.activeState, time: e.anim.baseLayer.activeStateCurrentTime, current, enabled: holder.enabled }; },
      set(p, r) { holder.setPosition(p[0], p[1], p[2]); holder.setRotation(rot.set(r[0], r[1], r[2], r[3])); },
      size(k) { holder.setLocalScale(k, k, k); },
      // hang a node on a bone, with a local offset in the bone's space
      attach(bone, node, p = [0, 0, 0], r = [0, 0, 0, 1]) {
        const b = e.findByName(bone); if (!b) return false;
        b.addChild(node.entity); node.local(p, r, [1, 1, 1]); return true;
      },
      // give this copy its own colour on the materials whose names contain `match`
      tint(match, rgb) {
        for (const r of e.findComponents('render')) for (const mi of r.meshInstances) {
          if (!mi.material.name.includes(match)) continue;
          const m = mi.material.clone(); m.diffuse = new Color(rgb[0], rgb[1], rgb[2]); m.update(); mi.material = m;
        }
      },
      shadows(cast) { for (const r of e.findComponents('render')) r.castShadows = cast; },
      // a resident out of sight is switched off, which also stops its skinning and animation
      show(on) { if (holder.enabled !== on) holder.enabled = on; },
      /** Marmalade on their sleeve, made the first time it's wanted and laid on whatever they're wearing */
      get jamEnabled() { return !!jam?.enabled; },
      marmalade(on) { if (on) jam ??= sleeveJam(app, felt, holder, JAM); if (jam && jam.enabled !== on) jam.enabled = on; },
      newSleeve() { if (jam) jam.destroy(); jam = null; },      // laid again on whatever they've changed into
      entity: holder,
    };
  }

  // the residents in felt and yarn (felt-yarn.js). Each has a layer of their own for the light behind them
  const wool = feltYarn({ StandardMaterial, Color, Vec2, Entity, Layer, SHADERLANGUAGE_GLSL, CULLFACE_BACK, DETAILMODE_OVERLAY, dracoInitialize }), residents = [];
  // The garden's light round a resident. Their cloth was made for a softly lit studio, where the sky alone is nearly twice as
  // bright as here, so a second, shadowless light only they can feel opens the shaded side: pale by day and low, as if
  // off the ground, and lamp-warm after dark.
  // It stands on the viewer's other side from the sun or moon. Change this when someone looks off outdoors, never felt-yarn.js.
  const SOFT = { day: { color: [1, 0.92, 0.85], intensity: 0.5, height: -0.35 }, night: { color: [1, 0.84, 0.68], intensity: 0.75, height: 0.35 } };
  function lightResidents(dir, intensity, glow) {
    if (!residents.length) return;
    const night = Math.max(0, Math.min(1, (glow - 0.6) / 0.5)), m = (a, b) => a + (b - a) * night, D = SOFT.day, N = SOFT.night;
    const ahead = camera.forward, right = camera.right, up = camera.up, side = dir[0] * right.x + dir[1] * right.y + dir[2] * right.z < 0 ? -1 : 1;   // where the sun isn't
    const y = norm(['x', 'y', 'z'].map(k => -ahead[k] * 0.8 + up[k] * m(D.height, N.height) + right[k] * 0.6 * side)), x = norm(cross(y, [ahead.y, ahead.z, ahead.x])), turn = quatFromBasis(x, y, cross(x, y));
    for (const r of residents) {
      r.back.light.intensity = BACK_LIGHT.intensity * Math.min(1, intensity / 1.1);   // as bright as late afternoon allows, and softer after dark
      r.soft.light.color = new Color(...D.color.map((c, i) => m(c, N.color[i]))); r.soft.light.intensity = m(D.intensity, N.intensity); r.soft.setRotation(turn);
    }
  }
  // The canvas is see-through, with the sky behind it, and soft fibres write a soft alpha: the sky would shine through her
  // sweater in pale scratches. So wherever anything solid was drawn, make the picture solid: one sheet at the far end of the
  // view that touches only alpha, and only where something stands in front of it.
  function solidify(layer) {
    const m = new ShaderMaterial({ uniqueName: 'solidify', attributes: { aPosition: SEMANTIC_POSITION },
      vertexGLSL: 'attribute vec3 aPosition; void main(void) { gl_Position = vec4(aPosition.xy, 1.0, 1.0); }', fragmentGLSL: 'void main(void) { gl_FragColor = vec4(1.0); }' });
    m.redWrite = m.greenWrite = m.blueWrite = m.depthWrite = false; m.depthFunc = FUNC_GREATER; m.cull = CULLFACE_NONE; m.blendType = BLEND_NORMAL; m.blendState = new BlendState(false, 0, 1, 0, 0, 1, 0, false, false, false, true); m.update();
    const sheet = new Mesh(app.graphicsDevice); sheet.setPositions([-1, -1, 0, 3, -1, 0, -1, 3, 0]); sheet.setIndices([0, 1, 2]); sheet.update(PRIMITIVE_TRIANGLES);
    const mi = new MeshInstance(sheet, m), e = new Entity('solidify'); mi.cull = false; mi.unmeasured = true;
    e.addComponent('render', { meshInstances: [mi], castShadows: false, receiveShadows: false, layers: [layer.id] }); return e;
  }
  function group(mi) {
    const name = mi.material.name;
    if (name === 'ground') return 'ground';
    if (name === 'grove' || name === 'grove, stepping aside') return 'trees';
    if (mi.instancingCount && ['tall', 'middle', 'short', 'moss', 'moss2', 'daisy'].includes(name)) return 'grass';
    if (mi.node.name.startsWith('things-')) return 'furniture';
    for (let n = mi.node; n; n = n.parent) if (n === house?.house?.root) return 'shell';
    return 'other';
  }
  // Camera submissions only, excluding other layers and separate shadow casters.
  function counts() {
    const totals = {};
    for (const layer of [land, roomLayer]) if (camera.camera.layers.includes(layer.id)) {
      const { opaque, transparent } = layer.getCulledInstances(camera.camera.camera);
      for (const mi of [...opaque, ...transparent]) {
        const key = group(mi);
        totals[key] = (totals[key] || 0) + (mi.drawnTriangles ?? mi.mesh.primitive[0].count / 3) * (mi.instancingCount || 1);
      }
    }
    return totals;
  }
  const blobOf = (bytes, type) => URL.createObjectURL(new Blob([bytes], { type }));

  app.start();

  return {
    afterPicture: HOST === 'web' ? draw => {
      app.on('postrender', draw);
      return () => app.off('postrender', draw);
    } : null,
    name: 'PlayCanvas', version, wide: FOV, get fov() { return camera.camera.fov; }, lens,
    addStatic(d, kind) {
      const mat = material(kind), e = new Entity(kind);
      const mi = new MeshInstance(meshOf(d), mat);
      if (kind === 'lit' && d.indices.length > 9000) clipRanges(mi, camera, boundsFor(d.positions, d.indices), true);
      e.addComponent('render', { meshInstances: [mi], castShadows: false, receiveShadows: kind !== 'glow', ...(kind === 'lit' && { layers: [land.id] }) });
      app.root.addChild(e);
    },
    // the ground and what grows on it (meadow.js). mossOn: its bumps, a picture that can come after the garden has opened
    meadow,
    async mossOn(bytes) {
      const url = blobOf(bytes, 'image/jpeg'), asset = new Asset('moss', 'texture', { url, filename: 'moss.jpg' }); app.assets.add(asset);
      await new Promise((resolve, reject) => { asset.ready(resolve); asset.on('error', reject); app.assets.load(asset); }); URL.revokeObjectURL(url);
      const t = asset.resource; t.addressU = t.addressV = ADDRESS_REPEAT; t.anisotropy = 4; meadow.bumps(t);
    },
    // the trees and bushes from their approved sheets (grove.js), once their file is here. halo: the soft round glow round a lantern
    plantGrove(pack, halo) { grove.plant(pack, () => ({ mesh: meshOf(halo), material: material('halo') })); return grove; },
    async buildNest([bytes, stone, brass], season, fetchFile) { const C = cloths(fetchFile); await C.need(CLOTHS); C.season(season); const N = nestStudio(app, camera, fine, C, { layer: home, shade, air: app.scene.layers.getLayerByName('World') }); await N.open(bytes, stone, brass, season); return nest = N; },
    // the cottage and its Starpost (ARC-001, D-134): the outside now, and the rooms when somebody hands over their file
    async buildCottage(files, season, fetchFile, emblem) { const C = cloths(fetchFile); await C.need(COTTAGE_CLOTHS); C.season(season); const H = cottageStudio(app, camera, fine, C, { layer: home, shade: eaves, room: roomLayer, air: app.scene.layers.getLayerByName('World') }); await H.open(files, season, emblem); return house = H; },
    // the signposts and ribbons (D-130)
    async buildWaymarks(season, fetchFile) { const C = cloths(fetchFile); await C.need(WAYMARK_CLOTHS); C.season(season); return waymarkStudio(app, camera, fine, C, season, { layer: home, shade }); },
    // the Moon Garden (LM-01, D-144), once the cottage is up, because it's cut from the same cloths
    async buildMoonGarden(season, fetchFile) { const C = cloths(fetchFile); await C.need(MOON_GARDEN_CLOTHS); C.season(season); const M = moonGardenStudio(app, camera, fine, C, { layer: home, shade }); await M.open(Object.fromEntries(['sage', 'wood', 'stone', 'rose'].map(k => [k, house.house.recipe(k)])), season); return M; },
    // the Gardener's trowel, can and seed tray (CH-17)
    async gardenerTools(bytes, season, fetchFile) { const C = cloths(fetchFile); await C.need(TOOL_CLOTHS); C.season(season); return gardenerTools(app, fine, C, bytes, { layer: home, shade }); },
    // the view from far away (D-122), made the first time somebody looks
    faraway: () => faraway ||= farawayStudio(app, camera, fine),
    // for tools/: whatever's needed to hang a set of its own
    workshop: (fetchFile, fn) => fn({ app, camera, pc: { ...fine, Mat4 }, cloth: cloths(fetchFile) }),
    // rain and snow, round the player (D-128)
    weather: weatherStudio(app, growing, app.scene.layers.getLayerByName('World')),
    // plain stand-in trees, one mesh each, sharing a stippled material; fade(i, k) sets one tree's visibility (D-017)
    addTrees(list, at = [], hedge = null) {
      const mat = material('lit');
      mat.opacityDither = DITHER_BAYER8; mat.update();
      // each tree hangs from a pivot at the foot of its trunk, so a shaken tree can sway (D-023)
      const mis = [], pivots = [], q = new Quat(), bushes = hedge && new Entity('bushes'); if (bushes) { bushes.addComponent('render', { meshInstances: [new MeshInstance(meshOf(hedge), material('lit'))], castShadows: false, receiveShadows: true, layers: [land.id] }); app.root.addChild(bushes); }
      list.forEach((d, i) => {
        const p = at[i] || [0, 0, 0], pivot = new Entity('tree'), e = new Entity('treeMesh'), mi = new MeshInstance(meshOf(d), mat);
        e.addComponent('render', { meshInstances: [mi], castShadows: false, receiveShadows: true, layers: [land.id] });
        pivot.setPosition(p[0], p[1], p[2]); e.setLocalPosition(-p[0], -p[1], -p[2]);
        pivot.addChild(e); app.root.addChild(pivot); mis.push(mi); pivots.push(pivot);
      });
      return {
        fade(i, k) { mis[i].setParameter('material_opacity', k); },
        turn(i, r) { pivots[i]?.setRotation(q.set(r[0], r[1], r[2], r[3])); },
        remove() { for (const p of pivots) p.destroy(); bushes?.destroy(); },
      };
    },
    // a movable mesh (or an empty group when d is null), optionally inside a parent node
    /** Nothing to see: a place to hang on a bone and ask after */ marker: () => new Entity(),
    node(d, kind = 'prop', parent = null) {
      const e = new Entity('node');
      let mat = null;
      if (d) {
        mat = material(kind);
        e.addComponent('render', { meshInstances: [new MeshInstance(meshOf(d), mat)], castShadows: !!shadowKinds[kind], receiveShadows: kind === 'prop' });
      }
      (parent ? parent.entity : app.root).addChild(e);
      return wrap(e, mat);
    },
    // a mesh whose vertices the core changes (the egg's petals): update() uploads the new arrays
    morph(d, kind = 'felt') {
      const mesh = meshOf(d), mat = material(kind), e = new Entity('morph');
      e.addComponent('render', { meshInstances: [new MeshInstance(mesh, mat)], castShadows: !!shadowKinds[kind], receiveShadows: true });
      app.root.addChild(e);
      const w = wrap(e, mat);
      w.update = ({ moved, lit }) => {
        if (moved) { mesh.setPositions(d.positions); mesh.setNormals(d.normals); }
        if (lit) mesh.setColors(d.colors, 4);
        if (moved || lit) mesh.update(PRIMITIVE_TRIANGLES);
      };
      w.destroy = () => { e.destroy(); mesh.destroy(); };
      return w;
    },
    textureReport: trial.report,
    // a resident made by asset-foundry/felt-yarn-character. The numbers for their cloth stay in felt-yarn.js. armsIn: degrees
    // their arms come in from the doll's own, except while a clip needs them (`free`). lap: how the arms are held, sitting.
    // poses: how they're held for a gesture (core/props.js). tone: their skin, from "skin" in their character file. looks: any
    // cloth of theirs that catches the light its own way, from the same file. rose: where their cheeks are, if their blush can deepen. once: clips that play through and stop. dye: a cloth's colour, nudged for the garden's light. fur: how much wool their skin grows, against the usual. calm: whether motion is reduced, for hair that swings. sits: they
    // never leave their seat, so the game does all the sliding along it
    async loadResident({ model, grain, js, wasm, skin: baked, hat, hair }, { name, tone, hairDye = null, rose = null, looks, armsIn = 0, free = [], baseTone, lap = null, poses = {}, once = ['Sit', 'Greeting'], sits = false, strides = [], dye = {}, fur = 1, calm = () => false, wardrobe = null, winter = null }) {
      if (!decoderStarted) {
        wool.draco({ js: blobOf(js, 'text/javascript'), wasm: blobOf(wasm, 'application/wasm') });
        decoderStarted = true;
      }
      const release = asset => { asset.unload(); app.assets.remove(asset); };
      const loadAsset = async (type, bytes, mime, filename) => {
        const url = blobOf(bytes, mime);
        try {
          const asset = new Asset(filename, type, { url, filename }, {}, type === 'container' ? trial.container(bytes) : {});
          app.assets.add(asset);
          try {
            await new Promise((resolve, reject) => { asset.ready(resolve); asset.once('error', reject); app.assets.load(asset); });
            return asset;
          } catch (error) { release(asset); throw error; }
          finally { asset.options = {}; }
        } finally { URL.revokeObjectURL(url); }
      };
      const load = async (...args) => (await loadAsset(...args)).resource;
      const [resource, weave] = await Promise.all([load('container', model, 'model/gltf-binary', name + '.glb'), grainReady ||= load('texture', grain, 'image/webp', 'felt-grain.webp').catch(e => { grainReady = null; throw e; })]);
      weave.addressU = weave.addressV = ADDRESS_REPEAT; weave.anisotropy = 8;
      const holder = new Entity(name), who = wool.stand(resource, { grain: weave, looks }), e = who.entity, durations = {}; e.name = name;
      for (const m of who.cloth) if (dye[m.name]) { const d = m.diffuse, k = dye[m.name]; m.diffuse = new Color(d.r * k[0], d.g * k[1], d.b * k[2]); m.update(); }
      const hairFrom = bytes => loadAsset('container', bytes, 'model/gltf-binary', name + ' hair.glb'); let worn = hair && await hairFrom(hair), on = worn && wearHair(wool, e, worn.resource), swing = on && swayHair(DYES, e, on), passed = 0;      // the player's, chosen apart from their body
      if (hairDye) dyeHair(DYES, e, hairDye);
      e.addComponent('anim', { activate: true });
      for (const a of resource.animations) { durations[a.resource.name] = a.resource.duration; e.anim.assignAnimation(a.resource.name, a.resource, undefined, 1, !once.includes(a.resource.name)); }
      holder.addChild(e); app.root.addChild(holder);
      // their skin and sewn face, in the hatchlings' wool (D-089): lit as the hatchlings are, from wherever they stand
      const skin = feltSkin(app, e, { tone, camera, fibres: Math.round(FIBRES * fur), baked, hats: hat ? [hat] : [], rose });
      let cold = null;      // the Angler's winter things, if it's winter and they fit
      if (HOST === 'web' && winter) { let things; try { things = await loadAsset('container', winter, 'model/gltf-binary', name + ' winter.glb'); cold = wintry(app, e, things.resource, { wool, grain: weave, skin, material, durations }); } catch (error) { console.error(error); if (things) release(things); } }
      const waiting = () => exclusive && !exclusive.cast.has(holder);      // a little activity is on, and they're not in it
      if (hair) app.on('update', dt => { if (!waiting()) passed += dt; });
      app.on('prerender', () => { if (waiting() || !holder.enabled) return; dollSteps++; swing?.(passed, calm(), doll.meets?.()); passed = 0; const light = felt.at(e.getPosition()); skin.light(light); skin.step(); cold?.place(); doll.outfit?.()?.patch?.step(light); });
      const { layer, light } = wool.backLight({ app, entity: e, camera, lights: [sun] }); alsoShades(layer);
      worldLayers.push(layer.id); camera.camera.layers = staged ? [stageLayer.id] : base; const soft = new Entity('soft'); soft.addComponent('light', { type: 'directional', castShadows: false, layers: [layer.id] }); holder.addChild(soft); residents.push({ back: light, soft, name, layer, holder }); holder.addChild(solidify(layer));   // she may arrive while they're indoors
      let shades = [];      // light shapes for their shadow (D-171), once somebody hands them over
      const arm = { L: e.findByName('UpperArm.L'), R: e.findByName('UpperArm.R') }, turn = new Quat(); let ease = 1, shut = 0, blinkAt = 2, lapK = null, busy = 0;
      const doll = puppet(holder, e, durations), acts = actor(e, { Quat, Vec3 });
      const fore = [e.findByName('Forearm.L'), e.findByName('Forearm.R')];
      // once a frame, after the clip: arms where the sheet rests them or round what's in her lap, small working
      // movements when she's knitting, and a blink every few seconds. lively: false when motion is reduced
      doll.live = (dt, { lively = true, knitting = false, act = null } = {}) => {
        if (!holder.enabled) { lapK = null; return; }
        if (strides.includes(doll.state.current)) { const r = e.findByName('Root'), at = r.getLocalPosition(); r.setLocalPosition(at.x, at.y, 0); }      // the game moves them along, not the clip
        if (sits) { const r = e.findByName('Root'), at = r.getLocalPosition(); r.setLocalPosition(0, at.y, at.z); }
        const fresh = lapK == null, now = acts?.now || {}, away = Math.max(now.point || 0, now.fix || 0, now.knob || 0);
        const down = lap && doll.state.current === 'Sit' ? 1 : 0; lapK = lapK == null ? down : lapK + Math.max(-dt * 2.5, Math.min(dt * 1.6, down - lapK));
        if (lapK > 0) doll.hold(lap, lapK * lapK * (3 - 2 * lapK));
        if (lapK === 1 && knitting && lively && !away) { busy += dt; const on = Math.min(1, Math.max(0, Math.sin(busy * 0.45) * 3 + 1.6)); fore.forEach((b, i) => b.setLocalRotation(b.getLocalRotation().mul(turn.setFromAxisAngle(Vec3.RIGHT, on * 3.2 * Math.sin(busy * 7 + i * Math.PI))))); }
        if (now.fix) doll.hold(poses.mend, now.fix); if (now.knob) { doll.hold(poses.knob, now.knob); if (now.knob === 1 && lively) { busy += dt; const h = e.findByName('Hand.L'); h.setLocalRotation(h.getLocalRotation().mul(turn.setFromAxisAngle(Vec3.UP, 9 * Math.sin(busy * 0.9)))); } }   // a hair at a time
        if (now.point) doll.hold(poses.point, now.point);
        const to = free.includes(doll.state.current) ? 0 : 1; ease += Math.max(-dt * 3, Math.min(dt * 3, to - ease)); const k = (1 - away) * armsIn * ease * ease * (3 - 2 * ease);
        for (const [b, s] of [[arm.L, -1], [arm.R, 1]]) if (b && k) b.setLocalRotation(turn.setFromAxisAngle(Vec3.BACK, s * k).mul(b.getLocalRotation()));
        if (lively && (blinkAt -= dt) < 0) { shut = 1; blinkAt = 2.4 + Math.random() * 3.2; }
        shut = Math.max(0, shut - dt / 0.24); const lid = Math.sin(Math.PI * shut) ** 2;
        if (acts && act) { acts.move(act, dt, lid, fresh || !lively); if (rose) skin.blush(acts.now.rose || 0); } else who.blink(lid);
      };
      doll.retint = skin.retint; let dyed = hairDye; doll.dyeHair = c => dyeHair(DYES, e, dyed = c);
      if (HOST === 'web' && cold) doll.lapLine = on => { if (cold.line.enabled !== on) cold.line.enabled = on; };
      if (HOST === 'web' && wardrobe) { let put; doll.root = e; doll.applyFace = (look, tone, bytes) => (put ||= playerFace(app, e, skin, acts))(look, tone, bytes); }
      const cast = doll.shadows; doll.shadows = want => { cast(want); for (const l of shades) l.settle(); };
      /** own, style, clothes: the shapes for the body, for a style of hair made on its own and for a change of clothes. False if one was made for another model, and nothing changes */
      doll.shadeWith = (own, style, clothes) => {
        for (const l of shades) l.destroy();
        const all = [lightShade(e, resource, own), on && style ? lightShade(on, worn.resource, style) : null, clothes ? lightShade(doll.outfit().group, doll.outfit().asset.resource, clothes) : null].filter(Boolean), fits = all.length === (on ? 2 : 1) + (doll.outfit?.() ? 1 : 0);
        if (!fits) for (const l of all) l.destroy();
        shades = fits ? all : []; return fits;
      };
      // one style off and another on, for the Test room. The one that came off is let go of
      // Made ready out of sight, then put on with wear(), or let go of with drop(). wear() says false if another was asked for since
      let hairAsked = 0;
      doll.readyHair = async (bytes, colour) => {
        const turn = ++hairAsked, next = await hairFrom(bytes);
        let replacement, motion;
        try {
          const layers = on.findComponents('render')[0].layers;
          replacement = wearHair(wool, e, next.resource);
          motion = swayHair(DYES, e, replacement);
          for (const r of replacement.findComponents('render')) r.layers = layers;
          dyeHair(DYES, replacement, colour);
          // Keep the old style and shadow until yarn, fibres and accessories
          // have all passed through the active camera together.
          if (!await preparePlayer(app, replacement, replacement, foreground)) throw Error('Could not draw the new hairstyle.');
        } catch (error) { replacement?.destroy(); release(next); throw error; }
        const drop = () => { replacement.destroy(); release(next); };
        return { drop, wear() {
          if (turn !== hairAsked) { drop(); return false; }
          for (const l of shades) l.destroy();
          shades = []; doll.shaded = '';
          on.destroy();
          release(worn);
          worn = next; on = replacement; swing = motion; dyeHair(DYES, replacement, dyed);
          return true;
        } };
      };
      doll.changeHair = async (bytes, colour) => (await doll.readyHair(bytes, colour)).wear();
      // a change of clothes (player-outfit.js), for the player alone
      wardrobe?.(doll, e, { wool, tone, baseTone,
        supplement: (group, live, baked, tone, fibres = 8800) => feltSkin(app, group, { camera, live, baked, tone, fibres }), grain: weave, release, open: bytes => loadAsset('container', bytes, 'model/gltf-binary', name + ' outfit.glb'), ready: group => preparePlayer(app, group, group, foreground),
        changed() { for (const l of shades) l.destroy(); shades = []; doll.shaded = ''; doll.newSleeve(); } });
      doll.preparePlayer = () => preparePlayer(app, holder, e);
      // prepared as soon as they arrive, out of sight or not, and two pieces a frame, so the phone isn't doing all of them at
      // once in the middle of your walk up to them. Until every piece is ready nothing of them shows: a hat and glasses used to hang
      // in the air waiting for the rest of her
      let warming = false; doll.whole = () => !warming; const show = doll.show; doll.show = on => show(on || warming);
      // (four seconds at the most, and then they come on whatever's missing)
      doll.warm = () => {
        if (exclusive) return exclusive.after.push(doll.warm);
        const left = e.findComponents('render').flatMap(r => r.meshInstances).filter(mi => mi.visible), ink = [...new Set(left.map(mi => mi.material))].map(m => [m, m.redWrite, m.greenWrite, m.blueWrite, m.alphaWrite, m.depthWrite]);
        const inked = on => { for (const [m, r, g, b, a, d] of ink) { m.redWrite = on && r; m.greenWrite = on && g; m.blueWrite = on && b; m.alphaWrite = on && a; m.depthWrite = on && d; } }; inked(false);
        warming = true; doll.show(true);
        warmResident(app, camera.camera.camera, left, allMade, () => { inked(true); warming = false; },()=>!!exclusive);
      };
      // a spot measured from her head bone, and which way her face is turned: where Button stands
      const crownAt = new Vec3(); doll.crown = p => { const h = e.findByName('Head').getWorldTransform(), q = h.transformPoint(crownAt.set(p[0], p[1], p[2])), d = h.transformVector(new Vec3(0, 0, 1)); return { pos: [q.x, q.y, q.z], ahead: [d.x, d.y, d.z] }; };
      doll.bone = (name, p = [0, 0, 0]) => { const b = e.findByName(name), at = b.getWorldTransform().transformPoint(new Vec3(p[0], p[1], p[2])), r = b.getRotation(); return { pos: [at.x, at.y, at.z], quat: [r.x, r.y, r.z, r.w] }; };
      doll.now = acts?.now || {}; doll.wear = season => { const knitted = acts?.wear(season), felt = skin.wear(season); return knitted || felt; };
      return doll;
    },
    // a sculpted hatchling from a prepared GLB (felt already painted in): the game turns its bones each frame
    async loadCreature(bytes, fit) {
      if (fit.felt) {
        const parts = fit.felt(), kind = parts.kind || 'axolotl';
        const send = !parts.cloth && kind !== 'frog' && typeof FIBRES_WORKER !== 'undefined' && startWorker(FIBRES_WORKER, 8000);
        // Paint the seeded canvas on the original browser context while the
        // worker makes geometry. Custom cloths keep their own generators.
        const pending = send && send(parts);
        if (pending) await felt.prepareTile(kind);
        const fibres = pending ? await pending : null;
        fit.onFibres?.(!!fibres);
        return felt.build({ ...fit, felt: () => parts }, fibres);
      }
      const url = URL.createObjectURL(new Blob([bytes], { type: 'model/gltf-binary' }));
      const asset = new Asset('creature', 'container', { url, filename: 'creature.glb' });
      app.assets.add(asset);
      await new Promise((resolve, reject) => { asset.ready(resolve); asset.on('error', reject); app.assets.load(asset); });
      URL.revokeObjectURL(url);
      const holder = new Entity('creature'), inner = new Entity('fit'), e = asset.resource.instantiateRenderEntity({ castShadows: true, receiveShadows: true });
      inner.setLocalScale(fit.scale, fit.scale, fit.scale); inner.setLocalPosition(0, fit.floor, 0);
      inner.addChild(e); holder.addChild(inner); app.root.addChild(holder);
      for (const r of e.findComponents('render')) for (const mi of r.meshInstances) {
        // PlayCanvas reads a GLB's gloss as roughness (glossInvert). Without turning that off, 0.12 is nearly polished.
        const m = mi.material; m.glossInvert = false; m.gloss = 0.12; m.useSheen = true; m.sheen = new Color(0.32, 0.3, 0.28); m.sheenGloss = 0.35;
        napParts(m, NAP_COAT); m.setParameter('nap_k', 0); m.update();
      }
      holder.once('destroy', () => { asset.unload(); app.assets.remove(asset); });
      const nap = growNap(e); let jam;
      const bones = {}, rest = {}, restScale = {};
      e.forEach(n => { if (n.name) { bones[n.name] = n; rest[n.name] = n.getLocalRotation().clone(); restScale[n.name] = n.getLocalScale().clone(); } });
      const rot = new Quat(), q = new Quat(), qx = new Quat(), qy = new Quat(), qz = new Quat();
      return {
        set(p, r, s = [1, 1, 1]) { nap.at(p, fit.scale * s[1]); holder.setPosition(p[0], p[1], p[2]); holder.setRotation(rot.set(r[0], r[1], r[2], r[3])); holder.setLocalScale(s[0], s[1], s[2]); },
        attach(bone, node, p = [0, 0, 0], r = [0, 0, 0, 1]) { const b = bones[bone]; if (!b) return false; b.addChild(node.entity); node.local(p, r, [1, 1, 1]); return true; },
        // turns: bone -> [x, y, z] radians after the rest turn; chest: [bone, scale]
        pose(turns, chest) {
          for (const name in turns) {
            const b = bones[name]; if (!b) continue; const [x, y, z] = turns[name];
            qx.setFromAxisAngle(Vec3.RIGHT, x * 57.29578); qy.setFromAxisAngle(Vec3.UP, y * 57.29578); qz.setFromAxisAngle(Vec3.BACK, z * 57.29578);
            q.copy(rest[name]).mul(qx).mul(qy).mul(qz); b.setLocalRotation(q);
          }
          if (chest && bones[chest[0]]) { const k = chest[1], s0 = restScale[chest[0]]; bones[chest[0]].setLocalScale(s0.x * k[0], s0.y * k[1], s0.z * k[2]); }
        },
        show(on) { holder.enabled = on; },
        get jamEnabled() { return !!jam?.enabled; },
        marmalade(on) { if (on) jam ??= paintedJam(app, felt, holder, fit.face, JAM); if (jam && jam.enabled !== on) jam.enabled = on; },
        entity: holder,
      };
    },
    // fov: the lens, 50 unless somebody says. shift: how far off the middle of the screen the picture's own middle sits, without bending it
    setCamera(p, t, up, fov = FOV, shift = null) { const c = camera.camera; if (c.fov !== fov) c.fov = fov; if (shift || level.x || level.y) c.projectionOffset = level.set(shift ? -shift[0] : 0, shift ? -shift[1] : 0); camera.setPosition(p[0], p[1], p[2]); camera.lookAt(new Vec3(t[0], t[1], t[2]), new Vec3(up[0], up[1], up[2])); if (!exclusive && base === worldLayers) { meadow.look(); grove.look(); } },      // indoors, which grass and trees are in view is nobody's business (D-140)
    /** A little of the sky between you and what's far off (D-138), so it falls back and what's near you stands out. sky: the colour low down. k: 0 none */
    air(sky, k) { const g = app.scene.fog; if (sky) g.color.fromString(sky); g.end = k > 0.02 ? AIR.start + (AIR.end - AIR.start) / k : 9999; },
    /** The shade under the doll's feet, wherever they are. show: false when they're lying down */
    under(doll, show) { (shadeUnder ||= underfoot(app, fine, [app.scene.layers.getLayerByName('World').id, roomLayer.id]))(doll.entity, show); },
    // the key light (sun or moon), the ambient light and how brightly lanterns and windows glow
    setLight({ dir, focus, color, intensity, ambient, ambientIntensity, glow, lamps }) {
      felt.light({ dir, color, intensity, ambient, ambientIntensity, glow, lamps }); grove.light({ ...meadow.light({ color }), glow, bounce: [0, 1, 2].map(k => color[k] * intensity * 0.14 + ambient[k] * ambientIntensity * 0.5) });
      sun.light.color = landSun.light.color = new Color(color[0] ** (1 / 2.2), color[1] ** (1 / 2.2), color[2] ** (1 / 2.2));
      sun.light.intensity = landSun.light.intensity = intensity;
      lightResidents(dir, intensity, glow); cloth?.light(glow);
      app.scene.ambientLight = new Color(ambient[0] ** (1 / 2.2) * ambientIntensity, ambient[1] ** (1 / 2.2) * ambientIntensity, ambient[2] ** (1 / 2.2) * ambientIntensity);
      const up = [-dir[0], -dir[1], -dir[2]], side = Math.abs(up[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
      const f = norm(cross(side, up)), r = cross(up, f);
      sun.setRotation(quatFromBasis(r, up, f));
      sun.setPosition(focus[0], focus[1], focus[2]); landSun.setRotation(sun.getRotation()); landSun.setPosition(sun.getPosition());
      for (const m of glowMats) if (Math.abs(m.emissiveIntensity - glow) > 0.01) { m.emissiveIntensity = glow; m.update(); }
    },
    // stage mode: draw only the stage layer, lit by its own lights and a soft ambient
    stage: {
      ...(HOST === 'web' ? {
        whenFree(fn) { if (exclusive) exclusive.after.push(fn); else fn(); },
        borrow(handles, defer) {
          if (exclusive || staged) throw Error('Stage occupied');
          const allowed = new Set([camera,stageKey,stageFill,...handles.map(h=>h.entity)]);
          const ambient=app.scene.ambientLight.clone(), lens=camera.camera, fov=lens.fov, shift=level.clone();
          const after=[], hidden=new Map(), saved=[];
          function filter(node) {
            if (allowed.has(node)) return;
            if (!hidden.has(node)) hidden.set(node,node.enabled);
            node.enabled=false;
          }
          function arrivals() {
            for (const {holder,back} of residents) { filter(holder); filter(back); }
          }
          defer(()=>{
            exclusive=null;
            app.off('prerender',arrivals);
            this.show(false);
            app.scene.ambientLight=ambient;
            lens.fov=fov; lens.projectionOffset=level.copy(shift);
            for (const [node,p,q,s,on] of saved) {
              node.setLocalPosition(p); node.setLocalRotation(q); node.setLocalScale(s); node.enabled=on;
            }
            for (const [node,on] of hidden) node.enabled=on;
            for (const resume of after) queueMicrotask(resume);
          });
          exclusive={after,cast:allowed};
          for (const node of allowed) node.forEach(n=>saved.push([n,n.getLocalPosition().clone(),n.getLocalRotation().clone(),n.getLocalScale().clone(),n.enabled]));
          for (const node of app.root.children) {
            if (node.light || node.findComponent?.('anim') || node.findComponents?.('render')?.some(r=>r.layers.includes(stageLayer.id))) filter(node);
          }
          arrivals(); app.on('prerender',arrivals);
          for (const handle of handles) {
            for (const r of handle.entity.findComponents('render')) {
              if (r.layers.includes(stageLayer.id)) continue;
              const layers=r.layers.slice(),cast=r.castShadows;
              defer(()=>{r.layers=layers;r.castShadows=cast;});
              r.layers=[stageLayer.id];
            }
          }
        },
        work() {
          return {dollSteps,submissions,unrelated, layers:camera.camera.layers.length, shadows:app.stats.drawCalls.shadow,
            shadowUpdates:app.stats.frame.shadowMapUpdates, roots:app.root.children.length};
        }
      } : {}),

      add(node) { for (const r of node.entity.findComponents('render')) r.layers = [stageLayer.id]; },   // on the stage only
      include(handle) { onStage(handle.entity); },                                                        // in the world and on the stage
      show(on, light = 'day') {
        felt.stage(on, light); staged = on;
        camera.camera.layers = on ? [stageLayer.id] : base;
        stageKey.enabled = stageFill.enabled = on; sun.enabled = landSun.enabled = !on && base === worldLayers;
        roomKey.enabled = !on && base !== worldLayers;
        if (!on) return;
        const L = STAGE_LIGHT[light];
        stageKey.light.intensity = L.key; stageFill.light.intensity = L.fill;
        app.scene.ambientLight = new Color(L.ambient[0], L.ambient[1], L.ambient[2]);
      },
    },
    // inside the cottage. include(entity): seen in there as well as outside. show(on): the camera goes in or out. light(evening): 0 by day, 1 at dusk
    room: {
      include(entity) { for (const c of [...entity.findComponents('render'), ...entity.findComponents('light').filter(l => l.type !== 'directional')]) if (!c.layers.includes(roomLayer.id)) c.layers = [...c.layers, roomLayer.id]; },
      show(on) { base = on ? [roomLayer.id] : worldLayers; if (!staged) camera.camera.layers = base; roomKey.enabled = on && !staged; sun.enabled = landSun.enabled = !on && !staged; },
      /** Draws the rooms once where nobody can see, a postage stamp of them, so everything they need is on its way before the door opens */
      rehearse(shape, set) {
        if (exclusive) return;
        const was = { layers: camera.camera.layers, base, target: camera.camera.renderTarget, pos: camera.getPosition().clone(), rot: camera.getRotation().clone(), ambient: app.scene.ambientLight.clone() };
        stamp ||= (t => new RenderTarget({ colorBuffer: t, depth: true }))(new Texture(device, { width: 32, height: 32, format: PIXELFORMAT_RGBA8, mipmaps: false }));
        this.show(true); camera.camera.renderTarget = stamp; camera.setPosition(...shape.pos); camera.lookAt(new Vec3(...shape.target), new Vec3(...shape.up)); set(true); app.render();
        set(false); this.show(false); camera.camera.renderTarget = was.target; camera.setPosition(was.pos); camera.setRotation(was.rot); app.scene.ambientLight = was.ambient;
      },
      light(evening) {
        const L = mingle(INDOORS.day, INDOORS.evening, evening), e = roomKey.forward, amb = [0.60 - 0.08 * evening, 0.53 - 0.10 * evening, 0.49 - 0.06 * evening]; roomKey.light.color = new Color(...L.sun); roomKey.light.intensity = L.intensity; cloth?.indoors(evening, house?.lamps[0]);
        felt.light({ dir: [e.x, e.y, e.z], color: L.sun.map(x => x ** 2.2), intensity: 0.95 - 0.2 * evening, ambient: [0.92, 0.82, 0.78], ambientIntensity: 0.5, glow: 0.3 + 0.7 * evening, lamps: house ? house.lamps : [] }); app.scene.ambientLight = new Color(...amb);
      },
    },
    get house() { return house; },
    /** Getting dressed's own pieces, over the cottage that's already there (2.17) */
    nook: HOST === 'web' ? stars => nookScene(app, fine, { house: house.house, layer: roomLayer, key: roomKey, stars, felt }) : null,
    halos: list => halos(fine, app, list, [app.scene.layers.getLayerByName('World').id]),
    playback(rate) { const previous = app.timeScale; app.timeScale = rate; return previous; },
    start(step) {
      // the trees stand still, so the shade under them is drawn every other frame
      let turn = 0; app.on('update', dt => { if (landSun.enabled) landSun.light.shadowUpdateMode = held || turn++ & 1 ? SHADOWUPDATE_NONE : SHADOWUPDATE_THISFRAME; step(dt); });
    },
    /** For the timed test: leaves one thing out of the garden so its cost shows, and hands back a way to put it back. Nothing's made again, only skipped */
    counts,
    gardenPeople() {
      return residents.map(({ name, layer, holder }) => {
        const { opaque, transparent } = layer.getCulledInstances(camera.camera.camera);
        const drawn = holder.enabled && camera.camera.layers.includes(layer.id)
          ? [...opaque, ...transparent].filter(mi => mi.node.name !== 'solidify') : [];
        const triangles = drawn.reduce((sum, mi) => sum + mi.mesh.primitive[0].count / 3 * (mi.instancingCount || 1), 0);
        return { name, triangles, enabled: holder.enabled };
      });
    },
    recentBuilds: since => [grove, nest].map(studio => studio?.recentBuild?.(since)).filter(Boolean),
    without(what) {
      const cam = camera.camera, was = cam.layers.slice(), mode = sun.light.shadowUpdateMode, roomMode = roomKey.light.shadowUpdateMode, undo = [];
      const person = residents.find(r => r.name === what);
      const gone = person ? [person.layer.id] : { land: [land.id], houses: [home.id], people: was.filter(id => id !== land.id && id !== home.id) }[what];
      if (what === 'tree shade') held = true;
      else if (what === 'doll shade') sun.light.shadowUpdateMode = SHADOWUPDATE_NONE;
      else if (what === 'room shade') roomKey.light.shadowUpdateMode = SHADOWUPDATE_NONE;
      else if (gone) cam.layers = was.filter(id => !gone.includes(id));
      else if (what) {
        const layers = ['hair', 'coat fibres', 'knit fuzz'].includes(what) ? residents.map(r => r.layer) : [was.includes(roomLayer.id) ? roomLayer : land];
        const matches = mi => {
          if (what === 'hair') return roleOf(mi.material.name || '')?.startsWith('hair');
          if (what === 'coat fibres') return mi.material.name === 'Loose wool';
          if (what === 'knit fuzz') return /^Fuzz\.\d (Knit|Ribbing)$/.test(mi.material.name);
          if (what === 'shingles') return mi.node.name === 'shinglesCut';
          if (what === 'roof') return house?.house && mi.node.isDescendantOf(house.house.parts.roof);
          return group(mi) === what;
        };
        for (const layer of layers) for (const mi of layer.meshInstances) if (matches(mi)) {
          const { cull, isVisibleFunc } = mi;
          mi.cull = true;
          mi.isVisibleFunc = c => c === cam.camera ? false : (!cull || (isVisibleFunc ? isVisibleFunc(c) : c.frustum.containsAabb(mi.aabb)));
          undo.push(() => { mi.cull = cull; mi.isVisibleFunc = isVisibleFunc; });
        }
      }
      return () => {
        for (const restore of undo) restore();
        held = false; sun.light.shadowUpdateMode = mode; roomKey.light.shadowUpdateMode = roomMode;
        if (gone) cam.layers = was;
      };
    },
    /** How finely to draw, 1 the finest this phone was given (core/pace.js) */
    fine: resize,
    sharpen(dt, playing) {
      if (!surface.tick(dt, playing)) return false;
      resize();
      return true;
    },
    /** From now on, make shaders off to one side */
    aside() { aside = true; }, get made() { return allMade(); },
    // draw what the camera sees now, at once, and keep the middle square of it as a small JPEG on a
    // backdrop (the canvas is see-through where the sky is). The frame on screen is drawn again before
    // the page shows it, so nothing flickers.
    snapshot(size, backdrop) {
      const wake = lens.rest(); app.render(); wake();
      const c = app.graphicsDevice.canvas, s = Math.min(c.width, c.height), out = document.createElement('canvas');
      out.width = out.height = size;
      const g = out.getContext('2d'); backdrop(g, size);
      g.drawImage(c, (c.width - s) / 2, (c.height - s) / 2, s, s, 0, 0, size, size);
      return out.toDataURL('image/jpeg', 0.84);
    },
    /** The screen's own picture, drawn onto g with its x, y in the corner. For when the lens can't be used */
    copy(g, x = 0, y = 0) { const wake = lens.rest(); app.render(); wake(); g.drawImage(device.canvas, -x, -y); },
    get limit() { return Math.min(device.maxTextureSize, device.maxRenderBufferSize || device.maxTextureSize); },
    /** Where somebody is, as [height, distance from their middle] for the corners of everything they're made of. floor: where they're standing */
    outline(handle, floor) {
      const out = handle.outline?.(floor) || [], put = (box, m) => { for (let i = 0; i < 8; i++) { const c = box.center, h = box.halfExtents; corner.set(c.x + (i & 1 ? h.x : -h.x), c.y + (i & 2 ? h.y : -h.y), c.z + (i & 4 ? h.z : -h.z)); m.transformPoint(corner, corner); out.push([corner.y - floor[1], Math.hypot(corner.x - floor[0], corner.z - floor[2])]); } };
      for (const r of handle.entity.findComponents('render')) { if (!r.enabled || !r.entity.enabled) continue; for (const mi of r.meshInstances) {
        if (mi.reach) { put(mi.reach.box, mi.reach.place()); continue; } if (mi.unmeasured) continue; const S = mi.skinInstance; if (!S) { put(mi.mesh.aabb, mi.node.getWorldTransform()); continue; }
        if (!mi.mesh.boneAabb) mi.mesh._initBoneAabbs(mi.morphInstance?.morph._targets || null); mi.mesh.boneAabb.forEach((box, i) => { if (mi.mesh.boneUsed[i] && S.bones?.[i]) { put(box, bone.mul2(S.bones[i].getWorldTransform(), S.skin.inverseBindPose[i])); } });
      } }
      return out;
    },
    /** For checks: what each layer's shadows are made of, heaviest first */
    casters() { return app.scene.layers.layerList.filter(l => l.shadowCasters?.length).map(l => { const by = {}; let all = 0; for (const m of l.shadowCasters) { let n = m.node, name = ''; while (n && !name) { name = (n.name || '').replace(/\d+$/, ''); if (/^(Untitled|render|)$/.test(name)) name = ''; n = n.parent; } const k = m.mesh.primitive[0].count / 3 * (m.instancingCount || 1); by[name] = (by[name] || 0) + k; all += k; } return [l.name, l.shadowCasters.length, Math.round(all), Object.entries(by).sort((x, y) => y[1] - x[1]).slice(0, 12).map(([k, v]) => k + ' ' + Math.round(v)).join(', ')]; }); },
    /** What's been let go of so far, in bytes, and how many shapes were asked for again */
    get spare() { return spare?.let_go; },
    /** What the pictures and the shapes take up, in bytes, by PlayCanvas's own count. Not what Safari itself is using */
    memory() { const m = device._vram; return { pictures: m.tex, shapes: m.vb + m.ib + m.ub }; },
    stats() { return { drawCalls: app.stats?.drawCalls?.total, width: app.graphicsDevice.width, height: app.graphicsDevice.height }; },
    get aspect() { return app.graphicsDevice.width / Math.max(1, app.graphicsDevice.height); },
  };
}

const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); };
function quatFromBasis(r, u, f) {
  const m00 = r[0], m01 = u[0], m02 = f[0], m10 = r[1], m11 = u[1], m12 = f[1], m20 = r[2], m21 = u[2], m22 = f[2], tr = m00 + m11 + m22;
  let x, y, z, w;
  if (tr > 0) { const s = 0.5 / Math.sqrt(tr + 1); w = 0.25 / s; x = (m21 - m12) * s; y = (m02 - m20) * s; z = (m10 - m01) * s; }
  else if (m00 > m11 && m00 > m22) { const s = 2 * Math.sqrt(1 + m00 - m11 - m22); w = (m21 - m12) / s; x = 0.25 * s; y = (m01 + m10) / s; z = (m02 + m20) / s; }
  else if (m11 > m22) { const s = 2 * Math.sqrt(1 + m11 - m00 - m22); w = (m02 - m20) / s; x = (m01 + m10) / s; y = 0.25 * s; z = (m12 + m21) / s; }
  else { const s = 2 * Math.sqrt(1 + m22 - m00 - m11); w = (m10 - m01) / s; x = (m02 + m20) / s; y = (m12 + m21) / s; z = 0.25 * s; }
  return new Quat(x, y, z, w);
}
