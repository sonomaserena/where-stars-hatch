import {
  Application, Color, Entity, Mesh, MeshInstance, Picker, ShaderMaterial, Vec3,
  PROJECTION_ORTHOGRAPHIC, SEMANTIC_NORMAL, SEMANTIC_POSITION, WebglGraphicsDevice, version
} from 'playcanvas';
import { fixtureGeometry } from './geometry.mjs';
import spec from '../babylon/scene.json';

const canvas = document.querySelector('canvas');
const status = document.querySelector('#status');

function play() {
  const device = new WebglGraphicsDevice(canvas, { alpha: false, antialias: true });
  const app = new Application(canvas, { graphicsDevice: device });
  device.maxPixelRatio = 1;

  const camera = new Entity('fixed');
  camera.addComponent('camera', {
    projection: PROJECTION_ORTHOGRAPHIC,
    orthoHeight: spec.camera.verticalSpan / 2,
    clearColor: new Color().fromString(spec.background)
  });
  const reflectZ = ([x, y, z]) => new Vec3(x, y, -z);
  camera.setPosition(reflectZ(spec.camera.position));
  camera.lookAt(reflectZ(spec.camera.target));
  app.root.addChild(camera);

  // Match the reference's matte hemispheric diffuse response in the sRGB framebuffer.
  const shader = {
    uniqueName: 'FixtureHemisphere',
    attributes: { vertex_position: SEMANTIC_POSITION, vertex_normal: SEMANTIC_NORMAL },
    vertexGLSL: `
      attribute vec3 vertex_position;
      attribute vec3 vertex_normal;
      uniform mat4 matrix_model;
      uniform mat4 matrix_viewProjection;
      varying vec3 worldNormal;
      void main() {
        worldNormal = mat3(matrix_model) * vertex_normal;
        gl_Position = matrix_viewProjection * matrix_model * vec4(vertex_position, 1.0);
      }
    `,
    fragmentGLSL: `
      #ifdef PICK_PASS
      #include "pickPS"
      #endif
      varying vec3 worldNormal;
      uniform vec3 lightDirection;
      uniform vec3 baseColor;
      uniform float intensity;
      void main() {
        #ifdef PICK_PASS
        gl_FragColor = getPickOutput();
        #else
        float light = 0.5 + 0.5 * dot(normalize(worldNormal), lightDirection);
        gl_FragColor = vec4(baseColor * light * intensity, 1.0);
        #endif
      }
    `
  };
  const direction = reflectZ(spec.lighting.hemisphereDirection).normalize().toArray();
  function setColor(material, hex) {
    const { r, g, b } = new Color().fromString(hex);
    material.setParameter('baseColor', [r, g, b]);
  }

  const geometry = fixtureGeometry(spec);
  function addSurface(name, color) {
    const { positions, normals, indices } = geometry[name];
    const mesh = new Mesh(device);
    mesh.setPositions(positions);
    mesh.setNormals(normals);
    mesh.setIndices(indices);
    mesh.update();
    const material = new ShaderMaterial(shader);
    material.setParameter('lightDirection', direction);
    material.setParameter('intensity', spec.lighting.intensity);
    setColor(material, color);
    const entity = new Entity(name);
    const instance = new MeshInstance(mesh, material, entity);
    entity.addComponent('render', { meshInstances: [instance] });
    app.root.addChild(entity);
    return instance;
  }

  const egg = addSurface('egg', spec.egg.amber);
  const ground = addSurface('ground', spec.ground.color);
  ground.pick = false;
  const picker = new Picker(app, 1, 1);
  let count = 0;
  let color = spec.egg.amber;
  canvas.addEventListener('click', (event) => {
    if (count) return;
    const { left, top } = canvas.getBoundingClientRect();
    picker.resize(device.width, device.height);
    picker.prepare(camera.camera, app.scene);
    if (picker.getSelection(event.clientX - left, event.clientY - top).includes(egg)) {
      count = 1;
      color = spec.egg.blue;
      setColor(egg.material, color);
      document.querySelector('#count').textContent = '1';
    }
  });

  function resize() {
    device.resizeCanvas(canvas.clientWidth, canvas.clientHeight);
    document.querySelector('#dimensions').textContent =
      `Viewport ${innerWidth}×${innerHeight} · DPR ${devicePixelRatio} · render ${device.width}×${device.height}`;
  }
  addEventListener('resize', resize);
  resize();
  app.start();

  document.querySelector('#build').textContent = `${BUILD_ID} · PlayCanvas ${version}`;
  status.textContent = 'WebGL2 · tap ready';
  window.gate1Snapshot = () => ({
    build: BUILD_ID, engine: version, backend: device.deviceType, count, color,
    viewport: [innerWidth, innerHeight], dpr: devicePixelRatio,
    render: [device.width, device.height],
    meshes: Object.entries(geometry).map(([name, { positions, indices }]) => ({
      name, vertices: positions.length / 3, indices: indices.length
    })),
    gl: device.gl.getParameter(device.gl.VERSION)
  });
}
try {
  play();
} catch (error) {
  status.textContent = `BLOCKED: ${error.message}`;
  throw error;
}
