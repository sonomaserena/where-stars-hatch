import { Engine } from '@babylonjs/core/Engines/engine.js';
import { Scene } from '@babylonjs/core/scene.js';
import { Camera } from '@babylonjs/core/Cameras/camera.js';
import { FreeCamera } from '@babylonjs/core/Cameras/freeCamera.js';
import { DirectionalLight } from '@babylonjs/core/Lights/directionalLight.js';
import { HemisphericLight } from '@babylonjs/core/Lights/hemisphericLight.js';
import { Color3, Color4 } from '@babylonjs/core/Maths/math.color.js';
import { Vector3 } from '@babylonjs/core/Maths/math.vector.js';
import { LoadAssetContainerAsync } from '@babylonjs/core/Loading/sceneLoader.js';
import '@babylonjs/loaders/glTF/2.0/glTFLoader.js';
import { describeImport, makeProbe } from './probe.js';

const byId = id => document.getElementById(id);
const canvas = document.querySelector('canvas');
const fixture = byId('fixture');
const distance = byId('distance');
const lighting = byId('lighting');
const motion = byId('motion');
const status = byId('status');
const details = byId('details');
const measurements = byId('measurements');
const inspect = new URLSearchParams(location.search).has('inspect');
const timings = { moduleStartMs: performance.now(), resources: {}, imports: {} };
const state = { fixture: 'knight', distance: 'gameplay', lighting: 'neutral', clip: 'rest' };
const round = n => Math.round(n * 100) / 100;
status.textContent = BUILD_ID + ' · Loading';

async function download(file, asJSON = false) {
  const url = new URL(file, location.href).href;
  const startMs = performance.now();
  const response = await fetch(url);
  if (!response.ok) throw new Error(file + ' HTTP ' + response.status);
  const body = asJSON ? await response.json() : new Uint8Array(await response.arrayBuffer());
  const entry = performance.getEntriesByName(url, 'resource').at(-1);
  timings.resources[file] = { fetchStartMs: round(startMs), bodyReadyMs: round(performance.now()),
    requestStartMs: entry?.requestStart, responseStartMs: entry?.responseStart, responseEndMs: entry?.responseEnd,
    transferSize: entry?.transferSize, encodedBodySize: entry?.encodedBodySize, decodedBodySize: entry?.decodedBodySize };
  return body;
}

function updateMeasurements(engine) {
  const nav = performance.getEntriesByType('navigation')[0];
  const bundle = performance.getEntriesByName(new URL('app.js', location.href).href, 'resource').at(-1);
  timings.navigation = nav && { startMs: nav.startTime, requestStartMs: nav.requestStart, responseStartMs: nav.responseStart,
    responseEndMs: nav.responseEnd, transferSize: nav.transferSize, encodedBodySize: nav.encodedBodySize };
  timings.bundle = bundle && { requestStartMs: bundle.requestStart, responseStartMs: bundle.responseStart,
    responseEndMs: bundle.responseEnd, transferSize: bundle.transferSize, encodedBodySize: bundle.encodedBodySize };
  const width = engine.getRenderWidth(), height = engine.getRenderHeight();
  const viewport = { css: [window.innerWidth, window.innerHeight],
    visual: [window.visualViewport?.width, window.visualViewport?.height],
    dpr: devicePixelRatio, render: [width, height], webGL: engine.webGLVersion };
  const metric = (label, n) => label + ' ' + Math.round(n) + ' ms';
  const assets = Object.entries(timings.resources).filter(([file]) => file.endsWith('.glb'));
  const bytes = assets.map(([file, r]) => file + ' transfer ' + (r.transferSize ?? '?') + ' B');
  const downloadEnds = assets.map(([file, r]) => metric(file + ' body ready', r.bodyReadyMs));
  const init = Object.entries(timings.imports).map(([file,r]) => metric(file + ' import', r.durationMs));
  measurements.textContent = [
    'Viewport ' + viewport.css.join(' × ') + ' CSS, DPR ' + viewport.dpr,
    'Render ' + viewport.render.join(' × ') + ' · WebGL ' + viewport.webGL,
    'All offsets from navigation start except import durations.',
    ...downloadEnds, ...bytes, ...init,
    metric('Engine ready', timings.engineReadyMs),
    metric('Scene ready', timings.sceneReadyMs),
    metric('Complete frame submitted', timings.firstFrameSubmittedMs),
    metric('Paint opportunity (proxy)', timings.firstPaintOpportunityMs),
    metric('Controls enabled', timings.controlsReadyMs),
    timings.firstInputMs === undefined ? 'First control pending' : metric('First control handled', timings.firstInputMs),
  ].join('\n');
  return viewport;
}

async function start() {
  const payloads = Promise.all([download('fixture-manifest.json', true), download('Knight.glb'), download('controls.glb')]);
  timings.engineStartMs = round(performance.now());
  const engine = new Engine(canvas, true, { preserveDrawingBuffer: false, disableWebGL2Support: false }, false);
  if (engine.webGLVersion !== 2) throw new Error('WebGL2 unavailable');
  timings.engineReadyMs = round(performance.now());
  const scene = new Scene(engine);
  scene.useRightHandedSystem = true;
  scene.imageProcessingConfiguration.exposure = 1;
  scene.imageProcessingConfiguration.toneMappingEnabled = false;
  const camera = new FreeCamera('Matched orthographic camera', Vector3.Zero(), scene);
  camera.mode = Camera.ORTHOGRAPHIC_CAMERA;
  camera.minZ = 0.05;
  camera.maxZ = 30;
  const key = new DirectionalLight('Manifest key', Vector3.Down(), scene);
  const ambient = new HemisphericLight('Ambient approximation', Vector3.Up(), scene);
  ambient.specular = Color3.Black();

  const [spec, knightBytes, controlsBytes] = await payloads;
  async function importAsset(name, bytes) {
    const startMs = performance.now();
    const asset = await LoadAssetContainerAsync(bytes, scene, {
      name, pluginExtension: '.glb', pluginOptions: { gltf: { animationStartMode: 0 } },
    });
    timings.imports[name] = { startMs: round(startMs), endMs: round(performance.now()), durationMs: round(performance.now() - startMs) };
    return asset;
  }
  const knight = await importAsset('Knight.glb', knightBytes);
  const controls = await importAsset('controls.glb', controlsBytes);
  const inventory = { knight: describeImport(knight), static: describeImport(controls) };
  console.info('Native import inventory (before visibility)', JSON.stringify(inventory));
  knight.addAllToScene();
  controls.addAllToScene();
  const knightRoot = knight.rootNodes[0];
  const textileRoot = scene.getTransformNodeByName('TextileSwatch');
  const environmentRoot = scene.getTransformNodeByName('MiniatureEnvironment');
  const hidden = spec.assets['kaykit-knight'].hide_mesh_nodes;
  for (const name of hidden) scene.getMeshByName(name).setEnabled(false);
  const groups = new Map(knight.animationGroups.map(group => [group.name, group]));
  let active;

  function applyView() {
    const view = spec.camera_views[state.fixture + '_' + state.distance];
    knightRoot.setEnabled(state.fixture === 'knight');
    textileRoot.setEnabled(state.fixture === 'textile');
    environmentRoot.setEnabled(state.fixture === 'environment');
    camera.position.copyFromFloats(...view.eye_m);
    camera.setTarget(Vector3.FromArray(view.target_m));
    camera.orthoTop = view.orthographic_vertical_span_m / 2;
    camera.orthoBottom = -camera.orthoTop;
    camera.orthoRight = camera.orthoTop * engine.getRenderWidth() / engine.getRenderHeight();
    camera.orthoLeft = -camera.orthoRight;
    fixture.value = state.fixture;
    distance.textContent = state.distance === 'close' ? 'Close' : 'Gameplay';
    motion.disabled = timings.controlsReadyMs === undefined || state.fixture !== 'knight';
  }

  function resize() {
    engine.setSize(canvas.clientWidth, canvas.clientHeight);
    applyView();
  }

  function applyLighting() {
    const preset = spec.lighting[state.lighting];
    key.direction = Vector3.FromArray(preset.key_direction).normalize().negate();
    key.diffuse = new Color3(...preset.key_rgb);
    key.specular = new Color3(...preset.key_rgb);
    key.intensity = preset.key_intensity;
    ambient.diffuse = new Color3(...preset.ambient_rgb);
    ambient.groundColor = new Color3(...preset.ambient_rgb);
    ambient.intensity = preset.ambient_intensity;
    const color = Color3.FromHexString(preset.background_srgb_hex);
    scene.clearColor = new Color4(color.r, color.g, color.b, 1);
    lighting.textContent = state.lighting === 'neutral' ? 'Neutral' : 'Dusk';
  }

  function play(name, seconds) {
    active?.stop(true);
    const group = groups.get(name);
    if (!group) throw new Error('Missing animation: ' + name);
    state.clip = name;
    active = group;
    if (name !== 'T-Pose') motion.value = name;
    if (seconds !== undefined) {
      const fps = group.targetedAnimations[0].animation.framePerSecond;
      const frame = Math.max(group.from, Math.min(group.to, group.from + seconds * fps));
      group.start(false, 1);
      group.pause();
      group.goToFrame(frame);
      return { frame, seconds: (frame - group.from) / fps, fps };
    }
    if (name === 'Interact') {
      group.onAnimationGroupEndObservable.addOnce(() => {
        if (active === group) play('Idle');
      });
    }
    group.start(name !== 'Interact', 1);
  }

  function markInput(event) {
    if (event.isTrusted && timings.firstInputMs === undefined) timings.firstInputMs = round(performance.now());
    updateMeasurements(engine);
  }

  fixture.addEventListener('change', event => {
    state.fixture = fixture.value;
    applyView();
    markInput(event);
  });
  distance.addEventListener('click', event => {
    state.distance = state.distance === 'close' ? 'gameplay' : 'close';
    applyView();
    markInput(event);
  });
  lighting.addEventListener('click', event => {
    state.lighting = state.lighting === 'neutral' ? 'dusk' : 'neutral';
    applyLighting();
    markInput(event);
  });
  motion.addEventListener('change', event => {
    play(motion.value);
    markInput(event);
  });
  details.addEventListener('toggle', () => updateMeasurements(engine));
  window.addEventListener('resize', () => { resize(); updateMeasurements(engine); });

  resize();
  applyLighting();
  await scene.whenReadyAsync();
  timings.sceneReadyMs = round(performance.now());
  scene.render();
  timings.firstFrameSubmittedMs = round(performance.now());
  await new Promise(requestAnimationFrame);
  await new Promise(requestAnimationFrame);
  timings.firstPaintOpportunityMs = round(performance.now());
  timings.controlsReadyMs = round(performance.now());
  for (const control of [fixture, distance, lighting, motion]) control.disabled = false;
  status.textContent = BUILD_ID + ' · timings';
  updateMeasurements(engine);
  if (inspect) {
    window.p3Probe = makeProbe({ scene, canvas, knight, controls, key, ambient, engine, inventory, timings, state,
      play, applyView, applyLighting, viewport: () => updateMeasurements(engine) });
  } else {
    play('Idle');
  }
  engine.runRenderLoop(() => scene.render());
}

start().catch(error => {
  console.error(error);
  status.textContent = BUILD_ID + ' · load failed';
  measurements.textContent = String(error);
  details.open = true;
});
