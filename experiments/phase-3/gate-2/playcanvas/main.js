import {
  Application, Asset, Color, Entity, GAMMA_SRGB, PROJECTION_ORTHOGRAPHIC, Quat, TONEMAP_NONE,
  Vec3, WebglGraphicsDevice, version,
} from 'playcanvas';
import { describeImport, makeProbe } from './probe.js';

const canvas = document.querySelector('canvas');
const byId = id => document.getElementById(id);
const fixture = byId('fixture');
const distance = byId('distance');
const lighting = byId('lighting');
const motion = byId('motion');
const status = byId('status');
const details = byId('details');
const measurements = byId('measurements');
const inspect = new URLSearchParams(location.search).has('inspect');
const timings = { moduleStartMs: performance.now(), resources: {}, imports: {}, lifecycle: [] };
const state = { fixture: 'knight', distance: 'gameplay', lighting: 'neutral', clip: 'rest' };
const now = () => Math.round(performance.now() * 100) / 100;
status.textContent = BUILD_ID + ' · Loading';

function transfer(entry) {
  return entry && {
    requestStartMs: entry.requestStart, responseStartMs: entry.responseStart, responseEndMs: entry.responseEnd,
    transferSize: entry.transferSize, encodedBodySize: entry.encodedBodySize, decodedBodySize: entry.decodedBodySize,
  };
}

async function download(file, asJSON = false) {
  const url = new URL(file, location.href).href;
  const fetchStartMs = now();
  const response = await fetch(url);
  if (!response.ok) throw new Error(file + ' HTTP ' + response.status);
  const body = asJSON ? await response.json() : await response.arrayBuffer();
  timings.resources[file] = { fetchStartMs, bodyReadyMs: now(),
    ...transfer(performance.getEntriesByName(url, 'resource').at(-1)) };
  return body;
}

function updateMeasurements(device) {
  const nav = performance.getEntriesByType('navigation')[0];
  timings.navigation = nav && { type: nav.type, startMs: nav.startTime, ...transfer(nav) };
  timings.bundle = transfer(performance.getEntriesByName(new URL('app.js', location.href).href, 'resource').at(-1));
  const viewport = { css: [innerWidth, innerHeight], visual: [visualViewport?.width, visualViewport?.height],
    dpr: devicePixelRatio, render: [device.width, device.height], webGL: 2 };
  const metric = (label, n) => n === undefined ? label + ' pending' : label + ' ' + Math.round(n) + ' ms';
  const resource = (label, r, end) => r && metric(label, end) + ' · ' + (r.transferSize ?? '?') + ' B';
  const assets = Object.entries(timings.resources).filter(([file]) => file.endsWith('.glb'));
  measurements.textContent = [
    'Viewport ' + viewport.css.join(' × ') + ' CSS, DPR ' + viewport.dpr,
    'Render ' + viewport.render.join(' × ') + ' · WebGL 2',
    'Offsets from navigation start except import durations.',
    resource('HTML response end', timings.navigation, timings.navigation?.responseEndMs),
    resource('JS response end', timings.bundle, timings.bundle?.responseEndMs),
    ...assets.map(([file, r]) => resource(file + ' body ready', r, r.bodyReadyMs)),
    ...Object.entries(timings.imports).map(([file, r]) => metric(file + ' import', r.durationMs)),
    metric('Engine ready', timings.engineReadyMs),
    metric('Scene ready', timings.sceneReadyMs),
    metric('Complete frame submitted', timings.firstFrameSubmittedMs),
    metric('Paint opportunity (proxy)', timings.firstPaintOpportunityMs),
    metric('Controls enabled', timings.controlsReadyMs),
    metric('First control handled', timings.firstInputMs),
    timings.lifecycle.length ? 'Last lifecycle event ' + timings.lifecycle.at(-1).event : null,
  ].filter(Boolean).join('\n');
  return viewport;
}

async function start() {
  const payloads = Promise.all([download('fixture-manifest.json', true), download('Knight.glb'), download('controls.glb')]);
  // Observe fetch errors even if WebGL initialization fails before the await.
  payloads.catch(() => {});
  timings.engineStartMs = now();
  const device = new WebglGraphicsDevice(canvas, { alpha: false, antialias: true, preserveDrawingBuffer: false });
  if (!device.isWebGL2) throw new Error('WebGL2 unavailable');
  const app = new Application(canvas, { graphicsDevice: device, devtools: false });
  device.maxPixelRatio = 1;
  app.autoRender = !inspect;
  app.scene.physicalUnits = false;
  app.scene.exposure = 1;
  timings.engineReadyMs = now();
  const camera = new Entity('Matched orthographic camera', app);
  camera.addComponent('camera', {
    projection: PROJECTION_ORTHOGRAPHIC, nearClip: 0.05, farClip: 30,
    gammaCorrection: GAMMA_SRGB, toneMapping: TONEMAP_NONE,
  });
  app.root.addChild(camera);
  const key = new Entity('Manifest key', app);
  key.addComponent('light', { type: 'directional', castShadows: false });
  app.root.addChild(key);

  const [spec, knightBytes, controlsBytes] = await payloads;
  async function importContainer(name, contents) {
    const startMs = now();
    const asset = new Asset(name, 'container', { url: new URL(name, location.href).href, contents });
    const container = await new Promise((resolve, reject) => {
      asset.once('load', () => resolve(asset.resource));
      asset.once('error', error => reject(new Error(name + ': ' + error)));
      app.assets.add(asset);
      app.assets.load(asset);
    });
    const endMs = now();
    timings.imports[name] = { startMs, endMs, durationMs: endMs - startMs };
    return container;
  }

  const knight = await importContainer('Knight.glb', knightBytes);
  const controls = await importContainer('controls.glb', controlsBytes);
  const knightRoot = knight.instantiateRenderEntity({ castShadows: false });
  const controlsRoot = controls.instantiateRenderEntity({ castShadows: false });
  app.root.addChild(knightRoot);
  app.root.addChild(controlsRoot);
  const textileRoot = controlsRoot.findByName('TextileSwatch');
  const environmentRoot = controlsRoot.findByName('MiniatureEnvironment');
  const inventory = { knight: describeImport(knight, knightRoot), static: describeImport(controls, controlsRoot) };
  console.info('Native import inventory (before visibility)', JSON.stringify(inventory));
  for (const name of spec.assets['kaykit-knight'].hide_mesh_nodes) knightRoot.findByName(name).enabled = false;

  const tracks = new Map(knight.animations.map(({ resource }) => [resource.name, resource]));
  knightRoot.addComponent('anim', { activate: false, speed: 1 });
  const anim = knightRoot.anim;
  for (const { name } of spec.assets['kaykit-knight'].animation_reference.clips) {
    const track = tracks.get(name);
    if (!track) throw new Error('Missing animation ' + name);
    anim.addAnimationState(name, track, 1, name === 'Idle' || name === 'Walking_A');
  }
  const layer = anim.baseLayer;

  function applyView() {
    const view = spec.camera_views[state.fixture + '_' + state.distance];
    knightRoot.enabled = state.fixture === 'knight';
    textileRoot.enabled = state.fixture === 'textile';
    environmentRoot.enabled = state.fixture === 'environment';
    camera.setPosition(...view.eye_m);
    camera.lookAt(new Vec3(...view.target_m));
    camera.camera.orthoHeight = view.orthographic_vertical_span_m / 2;
    fixture.value = state.fixture;
    distance.textContent = state.distance === 'close' ? 'Close' : 'Gameplay';
    motion.disabled = timings.controlsReadyMs === undefined || state.fixture !== 'knight';
  }

  function resize() {
    device.resizeCanvas(canvas.clientWidth, canvas.clientHeight);
    applyView();
    updateMeasurements(device);
  }

  function applyLighting() {
    const preset = spec.lighting[state.lighting];
    const toLight = new Vec3(...preset.key_direction).normalize();
    // A native directional light emits along local -Y. Its sub-unity intensity is raised to 2.2.
    key.setRotation(new Quat().setFromDirections(Vec3.UP, toLight));
    key.light.color = new Color(preset.key_rgb).gamma();
    key.light.intensity = preset.key_intensity ** (1 / 2.2);
    app.scene.ambientLight = new Color(preset.ambient_rgb).mulScalar(preset.ambient_intensity).gamma();
    camera.camera.clearColor = new Color().fromString(preset.background_srgb_hex);
    lighting.textContent = state.lighting === 'neutral' ? 'Neutral' : 'Dusk';
  }

  let looping = false;
  let sampling = false;
  function play(name, seconds) {
    const track = tracks.get(name);
    if (!track) throw new Error('Missing animation ' + name);
    state.clip = name;
    if (name !== 'T-Pose') motion.value = name;
    sampling = seconds !== undefined;
    looping = !sampling && (name === 'Idle' || name === 'Walking_A');
    layer.assignAnimation(name, track, 1, looping);
    layer.play(name);
    anim.playing = true;
    if (sampling) {
      layer.pause();
      layer.activeStateCurrentTime = Math.max(0, Math.min(track.duration, seconds));
      return { seconds: layer.activeStateCurrentTime, duration: track.duration, loop: looping };
    }
  }

  app.on('update', () => {
    if (!sampling && state.clip === 'Interact' && layer.activeStateProgress >= 1) play('Idle');
  });

  function markInput(event) {
    if (event.isTrusted && timings.firstInputMs === undefined) timings.firstInputMs = now();
    updateMeasurements(device);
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
  details.addEventListener('toggle', () => updateMeasurements(device));
  window.addEventListener('resize', resize);
  function recordLifecycle(event) {
    timings.lifecycle.push({ event, ms: now() });
    updateMeasurements(device);
  }
  document.addEventListener('visibilitychange', () => recordLifecycle(document.visibilityState));
  canvas.addEventListener('webglcontextlost', () => recordLifecycle('context lost'));
  canvas.addEventListener('webglcontextrestored', () => recordLifecycle('context restored'));

  resize();
  applyLighting();
  timings.sceneReadyMs = now();
  app.render();
  timings.firstFrameSubmittedMs = now();
  await new Promise(requestAnimationFrame);
  await new Promise(requestAnimationFrame);
  timings.firstPaintOpportunityMs = now();
  timings.controlsReadyMs = now();
  for (const control of [fixture, distance, lighting, motion]) control.disabled = false;
  status.textContent = BUILD_ID + ' · timings';
  updateMeasurements(device);

  if (inspect) {
    window.p3Probe = makeProbe({
      app, canvas, device, knightRoot, controls, key, camera, inventory, timings, state, version, play,
      applyView, applyLighting, viewport: () => updateMeasurements(device),
      activeAnimations: () => state.clip === 'rest' ? [] : [{
        name: layer.activeState, stateSeconds: layer.activeStateCurrentTime, progress: layer.activeStateProgress,
        loop: looping, speed: anim.speed, playing: layer.playing,
      }],
    });
  } else {
    play('Idle');
  }
  app.start();
}

start().catch(error => {
  console.error(error);
  status.textContent = BUILD_ID + ' · load failed';
  measurements.textContent = String(error);
  details.open = true;
});
