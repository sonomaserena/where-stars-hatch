import { Color, Mat4, SEMANTIC_BLENDINDICES, SEMANTIC_BLENDWEIGHT, StandardMaterial, Vec3 } from 'playcanvas';

const meshInstances = root => root.findComponents('render').flatMap(render => render.meshInstances);
const textureInfo = texture => texture && ({
  name: texture.name, size: [texture.width, texture.height], format: texture.format, srgb: texture.srgb,
  minFilter: texture.minFilter, magFilter: texture.magFilter, anisotropy: texture.anisotropy,
  mipmaps: texture.mipmaps, address: [texture.addressU, texture.addressV], flipY: texture.flipY,
});
const triangles = mesh => mesh.primitive[0].count / 3;

export function describeImport(container, root) {
  const nodes = [];
  root.forEach(node => nodes.push({ name: node.name, parent: node === root ? null : node.parent?.name }));
  const meshes = meshInstances(root);
  const skins = [...new Set(meshes.map(instance => instance.skinInstance).filter(Boolean))];
  return {
    nodes,
    renderAssets: container.renders.length,
    meshes: meshes.map(({ mesh, node, material, skinInstance }) => ({
      name: node.name, parent: node.parent?.name, material: material.name,
      vertices: mesh.vertexBuffer.numVertices, triangles: triangles(mesh), primitiveType: mesh.primitive[0].type,
      attributes: mesh.vertexBuffer.format.elements.map(({ name, numComponents, dataType, normalize }) =>
        ({ name, numComponents, dataType, normalize })),
      skin: skinInstance ? skins.indexOf(skinInstance) : null,
      morph: Boolean(mesh.morph),
    })),
    materials: container.materials.map(({ resource: m }) => ({
      name: m.name, type: m instanceof StandardMaterial ? 'StandardMaterial' : m.constructor.name,
      diffuseLinear: new Color().linear(m.diffuse).toArray([], 0, false),
      metalness: m.metalness, gloss: m.gloss, glossInvert: m.glossInvert, twoSided: m.twoSidedLighting,
      cull: m.cull, opaque: !m.transparent, bumpiness: m.bumpiness,
      glossMapChannel: m.glossMapChannel, metalnessMapChannel: m.metalnessMapChannel,
      uv: { color: m.diffuseMapUv, normal: m.normalMapUv, roughness: m.glossMapUv },
      tiling: { color: [m.diffuseMapTiling.x, m.diffuseMapTiling.y],
        normal: [m.normalMapTiling.x, m.normalMapTiling.y], roughness: [m.glossMapTiling.x, m.glossMapTiling.y] },
      textures: { color: textureInfo(m.diffuseMap), normal: textureInfo(m.normalMap),
        roughness: textureInfo(m.glossMap), metalness: textureInfo(m.metalnessMap), ao: textureInfo(m.aoMap) },
    })),
    textureAssets: container.textures.map(({ resource }) => textureInfo(resource)),
    skins: skins.map(skin => ({
      root: skin.rootBone.name, inverseBinds: skin.skin.inverseBindPose.length,
      joints: skin.bones.map((node, index) => ({
        name: node.name, expectedName: skin.skin.boneNames[index], parent: node.parent?.name,
      })),
    })),
    animations: container.animations.map(({ resource: track }) => ({
      name: track.name, duration: track.duration, curves: track.curves.length,
      channels: track.curves.reduce((sum, curve) => sum + curve.paths.length, 0),
    })),
  };
}

function skinInputs(instances) {
  return instances.filter(instance => instance.skinInstance).map(({ mesh, skinInstance }) => {
    const positions = [], indices = [], weights = [];
    mesh.getPositions(positions);
    mesh.getVertexStream(SEMANTIC_BLENDINDICES, indices);
    mesh.getVertexStream(SEMANTIC_BLENDWEIGHT, weights);
    return { skinInstance, positions, indices, weights };
  });
}

// Evaluate imported weights against the native animated joint transforms and inverse binds.
function bounds(skinned) {
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  const position = new Vec3(), transformed = new Vec3(), blended = new Vec3();
  for (const { skinInstance, positions, indices, weights } of skinned) {
    const matrices = skinInstance.bones.map((joint, index) =>
      new Mat4().mulAffine2(joint.getWorldTransform(), skinInstance.skin.inverseBindPose[index]));
    for (let vertex = 0; vertex < positions.length / 3; vertex++) {
      position.fromArray(positions, vertex * 3);
      blended.set(0, 0, 0);
      for (let component = 0; component < 4; component++) {
        const i = vertex * 4 + component;
        if (weights[i] === 0) continue;
        matrices[indices[i]].transformPoint(position, transformed);
        blended.add(transformed.mulScalar(weights[i]));
      }
      blended.toArray().forEach((value, axis) => {
        min[axis] = Math.min(min[axis], value);
        max[axis] = Math.max(max[axis], value);
      });
    }
  }
  return { min, max };
}

export function makeProbe({ app, canvas, device, knightRoot, controls, key, camera, inventory, timings,
  state, version, play, applyView, applyLighting, viewport, activeAnimations }) {
  const instances = meshInstances(app.root);
  const skinned = skinInputs(meshInstances(knightRoot));
  const surfaces = controls.materials.map(asset => asset.resource)
    .filter(m => m.name === 'NaturalKnittedFleece' || m.name === 'MossTintedKnittedFleece');

  function pose() {
    app.root.syncHierarchy();
    const joints = Object.fromEntries(['root', 'hips', 'hand.l', 'hand.r', 'foot.l', 'foot.r'].map(name =>
      [name, knightRoot.findByName(name).getPosition().toArray()]));
    const cape = knightRoot.findByName('Knight_Cape');
    return { ...bounds(skinned), joints, cape: { parent: cape.parent?.name, local: cape.getLocalPosition().toArray(),
      world: cape.getPosition().toArray() } };
  }

  function snapshot() {
    const displayed = instances.filter(instance => instance.node.enabled && instance.visible);
    const cam = camera.camera;
    const keyLight = key.light;
    const color = (value, scale = 1) => new Color().linear(value).mulScalar(scale).toArray([], 0, false);
    return {
      state: { ...state }, version, inventory, timings, viewport: viewport(),
      displayed: { meshes: displayed.length, triangles: displayed.reduce((n, instance) => n + triangles(instance.mesh), 0) },
      camera: { position: camera.getPosition().toArray(), forward: camera.forward.toArray(),
        span: cam.orthoHeight * 2, near: cam.nearClip, far: cam.farClip, aspect: cam.aspectRatio, clear: cam.clearColor.toString() },
      lighting: { keyDirection: key.up.clone().mulScalar(-1).toArray(),
        keySrgb: keyLight.color.toArray([], 0, false), keyIntensity: keyLight.intensity,
        keyLinear: color(keyLight.color, keyLight.intensity ** 2.2), ambientLinear: color(app.scene.ambientLight),
        exposure: app.scene.exposure, toneMapping: cam.toneMapping, gamma: cam.gammaCorrection },
      nativeCaps: { maxAnisotropy: device.maxAnisotropy, antialias: device.gl.getContextAttributes().antialias },
      activeAnimations: activeAnimations(),
    };
  }

  function capture() {
    app.render();
    return canvas.toDataURL('image/png').split(',')[1];
  }

  function diagnostic(kind) {
    if (surfaces.length !== 2 || surfaces.some(m => m.aoMap)) throw new Error('Unexpected textile material bindings');
    const original = surfaces.map(m => ({ m, normal: m.normalMap, packed: m.glossMap, gloss: m.gloss }));
    try {
      for (const { m } of original) {
        if (kind === 'normal-off') m.normalMap = null;
        else if (kind === 'roughness-075') {
          m.glossMap = null;
          m.gloss = 0.75;
        } else throw new Error('Unknown diagnostic: ' + kind);
        m.update();
      }
      return capture();
    } finally {
      for (const { m, normal, packed, gloss } of original) {
        m.normalMap = normal;
        m.glossMap = packed;
        m.gloss = gloss;
        m.update();
      }
    }
  }

  return {
    snapshot, capture, diagnostic, pose,
    view(fixture, distance, lighting) {
      Object.assign(state, { fixture, distance, lighting });
      applyView();
      applyLighting();
    },
    sample(name, time) {
      const actual = play(name, time);
      app.render();
      return { ...actual, ...pose() };
    },
    play,
  };
}
