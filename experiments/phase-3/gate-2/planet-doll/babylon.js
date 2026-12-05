import { Engine } from '@babylonjs/core/Engines/engine.js';
import { Scene } from '@babylonjs/core/scene.js';
import { Color3, Color4 } from '@babylonjs/core/Maths/math.color.js';
import { Vector3, Quaternion } from '@babylonjs/core/Maths/math.vector.js';
import { UniversalCamera } from '@babylonjs/core/Cameras/universalCamera.js';
import { HemisphericLight } from '@babylonjs/core/Lights/hemisphericLight.js';
import { DirectionalLight } from '@babylonjs/core/Lights/directionalLight.js';
import { ShadowGenerator } from '@babylonjs/core/Lights/Shadows/shadowGenerator.js';
import { ShadowGeneratorSceneComponent } from '@babylonjs/core/Lights/Shadows/shadowGeneratorSceneComponent.js';
import { Mesh } from '@babylonjs/core/Meshes/mesh.js';
import { VertexData } from '@babylonjs/core/Meshes/mesh.vertexData.js';
import { TransformNode } from '@babylonjs/core/Meshes/transformNode.js';
import { PBRMaterial } from '@babylonjs/core/Materials/PBR/pbrMaterial.js';
import { ImageProcessingConfiguration } from '@babylonjs/core/Materials/imageProcessingConfiguration.js';
import { SceneInstrumentation } from '@babylonjs/core/Instrumentation/sceneInstrumentation.js';
import { LoadAssetContainerAsync } from '@babylonjs/core/Loading/sceneLoader.js';
import '@babylonjs/core/Animations/animatable.js';
import '@babylonjs/loaders/glTF/2.0/index.js';
import { run } from './shared/app.js';
import { LIGHTS } from './shared/look.js';

const VERSION = Engine.Version;
// keep the shadow scene component in the bundle (esbuild drops bare side-effect imports here)
if (!ShadowGeneratorSceneComponent) throw new Error('Shadow component missing from the bundle');

run(async canvas => {
  const engine = new Engine(canvas, true, { preserveDrawingBuffer: false, stencil: true, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' }, false);
  const ratio = Math.min(devicePixelRatio || 1, 2);
  engine.setHardwareScalingLevel(1 / ratio);
  addEventListener('resize', () => engine.resize());
  const scene = new Scene(engine);
  scene.useRightHandedSystem = true;
  scene.clearColor = new Color4(0, 0, 0, 0); // transparent: the page's gradient sky shows through, identically in both engines
  scene.skipPointerMovePicking = true;
  const ip = scene.imageProcessingConfiguration;
  ip.toneMappingEnabled = true;
  ip.toneMappingType = ImageProcessingConfiguration.TONEMAPPING_ACES;
  ip.exposure = LIGHTS.exposure;

  const camera = new UniversalCamera('camera', new Vector3(0, 10, 10), scene);
  camera.fov = LIGHTS.fovDeg * Math.PI / 180;
  camera.minZ = 0.05; camera.maxZ = 200;
  camera.inputs.clear();

  const ambient = new HemisphericLight('ambient', new Vector3(0, 1, 0), scene);
  ambient.diffuse = Color3.FromHexString(LIGHTS.ambientColor);
  ambient.groundColor = Color3.FromHexString(LIGHTS.ambientColor);
  ambient.specular = Color3.Black();
  ambient.intensity = LIGHTS.ambient;
  const sun = new DirectionalLight('sun', new Vector3(0, -1, 0), scene);
  sun.diffuse = Color3.FromHexString(LIGHTS.sunColor);
  sun.intensity = LIGHTS.sun;
  sun.shadowMinZ = 0.1; sun.shadowMaxZ = 20;
  const shadows = new ShadowGenerator(1024, sun);
  shadows.usePercentageCloserFiltering = true;
  shadows.bias = 0.002; shadows.normalBias = 0.02;
  sun.autoUpdateExtends = true;

  const instr = new SceneInstrumentation(scene);
  instr.captureFrameTime = false;

  const statics = [];
  const dollRoot = new TransformNode('doll', scene);
  dollRoot.rotationQuaternion = Quaternion.Identity();
  let groups = {}, current = null;

  return {
    name: 'Babylon.js', version: VERSION,
    addStatic(m, kind) {
      const mesh = new Mesh(kind, scene);
      const vd = new VertexData();
      // Babylon in right-handed mode treats the opposite winding as front-facing, so the shared
      // counter-clockwise triangles are reversed here (same geometry, same normals).
      const idx = m.indices.slice(); for (let i = 0; i < idx.length; i += 3) { const s = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = s; }
      vd.positions = m.positions; vd.normals = m.normals; vd.colors = m.colors; vd.indices = idx;
      vd.applyToMesh(mesh);
      const mat = new PBRMaterial(kind + '-material', scene);
      mat.albedoColor = Color3.White(); mat.metallic = 0; mat.roughness = 0.92;
      mat.environmentIntensity = 0;
      mesh.material = mat; mesh.receiveShadows = true; mesh.isPickable = false;
      mesh.freezeWorldMatrix();
      statics.push(mesh);
    },
    async loadDoll(bytes, copies = 0) {
      const container = await LoadAssetContainerAsync(bytes, scene, { pluginExtension: '.glb', pluginOptions: { gltf: { animationStartMode: 0 } } });
      // Busy planet: the extra dolls are cloned from the same loaded file before it joins the scene.
      // Each clone has its own skeleton and animation groups and shares the geometry and materials.
      const extra = [];
      for (let i = 0; i < copies; i++) extra.push(container.instantiateModelsToScene(name => name + '-copy' + (i + 1), false));
      container.addAllToScene();
      const root = container.meshes.find(m => m.name === '__root__');
      root.parent = dollRoot;
      for (const m of container.meshes) { if (m.getTotalVertices() > 0) { shadows.addShadowCaster(m, false); m.receiveShadows = true; m.isPickable = false; m.alwaysSelectAsActiveMesh = true; } }
      const durations = {};
      for (const g of container.animationGroups) { g.stop(); groups[g.name] = g; durations[g.name] = g.to - g.from; g.enableBlending = true; g.blendingSpeed = 0.08; }
      for (const k in durations) durations[k] /= 60; // Babylon groups are in 60 fps frames
      const handles = extra.map((inst, i) => {
        const holder = new TransformNode('doll-copy' + (i + 1), scene);
        holder.rotationQuaternion = Quaternion.Identity();
        for (const n of inst.rootNodes) n.parent = holder;
        // The copies receive shadows but cast none, as in PlayCanvas. They use the engine's normal
        // culling, as PlayCanvas does, so neither engine draws a copy that is off screen.
        for (const m of holder.getChildMeshes()) { m.receiveShadows = true; m.isPickable = false; }
        const own = {};
        for (const g of inst.animationGroups) { g.stop(); own[g.name.replace(/-copy\d+$/, '')] = g; g.enableBlending = true; g.blendingSpeed = 0.08; }
        return {
          play(name, rate = 1, phase = 0) {
            const g = own[name]; if (!g) return;
            for (const other of Object.values(own)) if (other !== g && other.isPlaying) other.stop();
            g.start(true, rate, g.from, g.to, false);
            g.goToFrame(g.from + (g.to - g.from) * phase);
          },
          set(p, q) { holder.position.set(p[0], p[1], p[2]); holder.rotationQuaternion.set(q[0], q[1], q[2], q[3]); },
        };
      });
      return { clips: Object.keys(groups), durations, copies: handles };
    },
    play(name, rate = 1) {
      const g = groups[name]; if (!g) return;
      for (const other of Object.values(groups)) if (other !== g && other.isPlaying) other.stop();
      g.start(true, rate, g.from, g.to, false);
      current = g;
    },
    setRate(rate) { if (current) current.speedRatio = rate; },
    setDoll(p, q) { dollRoot.position.set(p[0], p[1], p[2]); dollRoot.rotationQuaternion.set(q[0], q[1], q[2], q[3]); },
    setCamera(p, t, up) {
      camera.position.set(p[0], p[1], p[2]);
      camera.upVector.set(up[0], up[1], up[2]);
      camera.setTarget(new Vector3(t[0], t[1], t[2]));
    },
    setSun(dir, focus) {
      sun.direction.set(dir[0], dir[1], dir[2]);
      sun.position.set(focus[0] - dir[0] * 8, focus[1] - dir[1] * 8, focus[2] - dir[2] * 8);
    },
    start(step) {
      let last = performance.now();
      engine.runRenderLoop(() => { const now = performance.now(); step((now - last) / 1000); last = now; scene.render(); });
    },
    stats() { return { drawCalls: instr.drawCallsCounter.current, width: engine.getRenderWidth(), height: engine.getRenderHeight() }; },
  };
});
