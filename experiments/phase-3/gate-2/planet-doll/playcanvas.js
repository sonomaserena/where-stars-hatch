import {
  Application, Asset, Color, Entity, Mesh, MeshInstance, StandardMaterial, Vec3, Quat,
  FILLMODE_FILL_WINDOW, RESOLUTION_AUTO, PRIMITIVE_TRIANGLES, TONEMAP_ACES, GAMMA_SRGB,
  SHADOW_PCF3_32F, version,
} from 'playcanvas';
import { run } from './shared/app.js';
import { LIGHTS } from './shared/look.js';
import { basisQuat, v } from './shared/planet.js';

const hexColor = (h, s = 1) => new Color(parseInt(h.slice(1, 3), 16) / 255 * s, parseInt(h.slice(3, 5), 16) / 255 * s, parseInt(h.slice(5, 7), 16) / 255 * s);

run(async canvas => {
  const app = new Application(canvas, { graphicsDeviceOptions: { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' } });
  app.graphicsDevice.maxPixelRatio = Math.min(devicePixelRatio || 1, 2);
  app.setCanvasFillMode(FILLMODE_FILL_WINDOW);
  app.setCanvasResolution(RESOLUTION_AUTO);
  addEventListener('resize', () => app.resizeCanvas());
  app.scene.ambientLight = hexColor(LIGHTS.ambientColor, LIGHTS.pcAmbient);

  const camera = new Entity('camera');
  camera.addComponent('camera', {
    clearColor: new Color(0, 0, 0, 0), fov: LIGHTS.fovDeg, nearClip: 0.05, farClip: 200,
    toneMapping: TONEMAP_ACES, gammaCorrection: GAMMA_SRGB,
  });
  app.scene.exposure = LIGHTS.exposure;
  app.root.addChild(camera);

  const sun = new Entity('sun');
  sun.addComponent('light', {
    type: 'directional', color: hexColor(LIGHTS.sunColor), intensity: LIGHTS.pcSun,
    castShadows: true, shadowResolution: 1024, shadowDistance: 8, numCascades: 1,
    shadowType: SHADOW_PCF3_32F, shadowBias: 0.2, normalOffsetBias: 0.05,
  });
  app.root.addChild(sun);

  const dollRoot = new Entity('doll');
  app.root.addChild(dollRoot);
  let doll = null;
  const q = new Quat();

  app.start();

  return {
    name: 'PlayCanvas', version,
    addStatic(m, kind) {
      const mesh = new Mesh(app.graphicsDevice);
      mesh.setPositions(m.positions); mesh.setNormals(m.normals); mesh.setColors(m.colors, 4); mesh.setIndices(m.indices);
      mesh.update(PRIMITIVE_TRIANGLES);
      const mat = new StandardMaterial();
      mat.useMetalness = true; mat.metalness = 0; mat.gloss = 0.08;
      mat.diffuse = new Color(1, 1, 1); mat.diffuseVertexColor = true; mat.vertexColorGamma = false;
      mat.update();
      const e = new Entity(kind);
      e.addComponent('render', { meshInstances: [new MeshInstance(mesh, mat)], castShadows: false, receiveShadows: true });
      app.root.addChild(e);
    },
    async loadDoll(bytes, copies = 0) {
      const url = URL.createObjectURL(new Blob([bytes], { type: 'model/gltf-binary' }));
      const asset = new Asset('doll', 'container', { url, filename: 'doll.glb' });
      app.assets.add(asset);
      await new Promise((resolve, reject) => { asset.ready(resolve); asset.on('error', reject); app.assets.load(asset); });
      URL.revokeObjectURL(url);
      // each doll is its own entity from the one loaded file: own skin and animation, shared mesh and materials
      const make = shadows => {
        const e = asset.resource.instantiateRenderEntity({ castShadows: shadows, receiveShadows: true });
        e.addComponent('anim', { activate: true });
        for (const a of asset.resource.animations) e.anim.assignAnimation(a.resource.name, a.resource);
        return e;
      };
      doll = make(true);
      dollRoot.addChild(doll);
      const durations = {};
      for (const a of asset.resource.animations) durations[a.resource.name] = a.resource.duration;
      // Busy planet: the copies receive shadows but cast none, as in Babylon.js
      const handles = Array.from({ length: copies }, (_, i) => {
        const holder = new Entity('doll-copy' + (i + 1)), e = make(false), rot = new Quat();
        holder.addChild(e); app.root.addChild(holder);
        return {
          play(name, rate = 1, phase = 0) {
            e.anim.speed = rate;
            e.anim.baseLayer.transition(name, 0.25);
            e.anim.baseLayer.activeStateCurrentTime = durations[name] * phase;
          },
          set(p, r) { holder.setPosition(p[0], p[1], p[2]); holder.setRotation(rot.set(r[0], r[1], r[2], r[3])); },
        };
      });
      return { clips: Object.keys(durations), durations, copies: handles };
    },
    play(name, rate = 1) {
      if (!doll?.anim) return;
      doll.anim.speed = rate;
      doll.anim.baseLayer.transition(name, 0.25);
    },
    setRate(rate) { if (doll?.anim) doll.anim.speed = rate; },
    setDoll(p, r) { dollRoot.setPosition(p[0], p[1], p[2]); dollRoot.setRotation(q.set(r[0], r[1], r[2], r[3])); },
    setCamera(p, t, up) { camera.setPosition(p[0], p[1], p[2]); camera.lookAt(new Vec3(t[0], t[1], t[2]), new Vec3(up[0], up[1], up[2])); },
    setSun(dir, focus) {
      // a directional light shines along its local -Y axis
      const up = v.mul(dir, -1), side = Math.abs(up[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
      const fwd = v.norm(v.cross(side, up));
      const r = basisQuat(up, fwd);
      sun.setRotation(new Quat(r[0], r[1], r[2], r[3]));
      sun.setPosition(focus[0], focus[1], focus[2]);
    },
    start(step) { app.on('update', dt => step(dt)); },
    stats() { return { drawCalls: app.stats?.drawCalls?.total, width: app.graphicsDevice.width, height: app.graphicsDevice.height }; },
  };
});
