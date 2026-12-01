import { Vector3 } from '@babylonjs/core/Maths/math.vector.js';

const geometry = mesh => mesh.getTotalVertices() > 0;
const textureInfo = t => t && ({
  name: t.name, size: [t.getSize().width, t.getSize().height],
  gammaSpace: t.gammaSpace, samplingMode: t.samplingMode, anisotropy: t.anisotropicFilteringLevel,
  noMipmap: t.noMipmap, wrap: [t.wrapU, t.wrapV],
});

function meshInfo(mesh) {
  return {
    name: mesh.name, parent: mesh.parent?.name, material: mesh.material?.name,
    vertices: mesh.getTotalVertices(), triangles: mesh.getTotalIndices() / 3,
    subMeshes: mesh.subMeshes?.length, attributes: mesh.getVerticesDataKinds(),
    skin: mesh.skeleton?.name, influencers: mesh.skeleton ? mesh.numBoneInfluencers : null,
  };
}

export function describeImport(container) {
  return {
    meshes: container.meshes.filter(geometry).map(meshInfo),
    syntheticMeshNodes: container.meshes.filter(mesh => !geometry(mesh)).map(mesh => mesh.name),
    transformNodes: container.transformNodes.map(node => ({ name: node.name, parent: node.parent?.name })),
    materials: container.materials.map(m => ({
      name: m.name, type: m.getClassName(), albedo: m.albedoColor?.asArray(), metallic: m.metallic, roughness: m.roughness,
      culling: m.backFaceCulling, normalScale: m.bumpTexture?.level, aoConnected: Boolean(m.ambientTexture || m.useAmbientOcclusionFromMetallicTextureRed),
      roughnessFromGreen: m.useRoughnessFromMetallicTextureGreen, metalFromBlue: m.useMetallnessFromMetallicTextureBlue,
      invertNormalXY: [m.invertNormalMapX, m.invertNormalMapY], physicalLightFalloff: m.usePhysicalLightFalloff,
      textures: { color: textureInfo(m.albedoTexture), normal: textureInfo(m.bumpTexture),
        metallicRoughness: textureInfo(m.metallicTexture) },
    })),
    skins: container.skeletons.map(s => ({ name: s.name, bones: s.bones.map(b => ({
      name: b.name, parent: b.getParent()?.name, transform: b.getTransformNode()?.name,
    })) })),
    animations: container.animationGroups.map(g => ({
      name: g.name, channels: g.targetedAnimations.length, from: g.from, to: g.to,
      fps: g.targetedAnimations[0]?.animation.framePerSecond,
    })),
  };
}

export function makeProbe({ scene, canvas, knight, controls, key, ambient, engine, inventory, timings, state,
  play, applyView, applyLighting, viewport }) {
  const surfaces = controls.materials.filter(m => m.name === 'NaturalKnittedFleece' || m.name === 'MossTintedKnittedFleece');

  function pose() {
    const skinned = knight.meshes.filter(m => m.skeleton);
    const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
    for (const mesh of skinned) {
      const local = mesh.getPositionData(true, false);
      const matrix = mesh.computeWorldMatrix(true);
      for (let i = 0; i < local.length; i += 3) {
        const point = Vector3.TransformCoordinates(Vector3.FromArray(local, i), matrix).asArray();
        for (let axis = 0; axis < 3; axis++) {
          min[axis] = Math.min(min[axis], point[axis]);
          max[axis] = Math.max(max[axis], point[axis]);
        }
      }
    }
    const joints = Object.fromEntries(['root', 'hips', 'hand.l', 'hand.r', 'foot.l', 'foot.r'].map(name => {
      const node = scene.getTransformNodeByName(name);
      node.computeWorldMatrix(true);
      return [name, node.getAbsolutePosition().asArray()];
    }));
    const cape = scene.getMeshByName('Knight_Cape');
    cape.computeWorldMatrix(true);
    return { min, max, joints, cape: { parent: cape.parent?.name, local: cape.position.asArray(),
      world: cape.getAbsolutePosition().asArray() } };
  }

  function snapshot() {
    const meshes = [...knight.meshes, ...controls.meshes].filter(m => geometry(m) && m.isEnabled());
    const camera = scene.activeCamera;
    return { state: { ...state }, inventory, timings, viewport: viewport(),
      displayed: { meshes: meshes.length, triangles: meshes.reduce((n, m) => n + m.getTotalIndices() / 3, 0) },
      camera: { position: camera.position.asArray(), target: camera.getTarget().asArray(),
        span: camera.orthoTop - camera.orthoBottom, near: camera.minZ, far: camera.maxZ },
      lighting: { keyDirection: key.direction.asArray(), keyDiffuse: key.diffuse.asArray(), keyIntensity: key.intensity,
        ambientDiffuse: ambient.diffuse.asArray(), ambientGround: ambient.groundColor.asArray(), ambientIntensity: ambient.intensity,
        exposure: scene.imageProcessingConfiguration.exposure, toneMapping: scene.imageProcessingConfiguration.toneMappingEnabled },
      nativeCaps: { textureLOD: engine.getCaps().textureLOD, maxAnisotropy: engine.getCaps().maxAnisotropy },
      activeAnimations: knight.animationGroups.filter(g => g.isStarted).map(g => ({
        name: g.name, frame: g.animatables[0]?.masterFrame, loop: g.loopAnimation, speed: g.speedRatio,
      })),
    };
  }

  async function capture() {
    await scene.whenReadyAsync();
    scene.render();
    return canvas.toDataURL('image/png').split(',')[1];
  }

  async function diagnostic(kind) {
    const original = surfaces.map(m => ({ m, normal: m.bumpTexture, packed: m.metallicTexture, roughness: m.roughness }));
    try {
      for (const { m } of original) {
        if (kind === 'normal-off') m.bumpTexture = null;
        else if (kind === 'roughness-075') {
          m.metallicTexture = null;
          m.roughness = 0.75;
        } else throw new Error('Unknown diagnostic: ' + kind);
      }
      return await capture();
    } finally {
      for (const { m, normal, packed, roughness } of original) {
        m.bumpTexture = normal;
        m.metallicTexture = packed;
        m.roughness = roughness;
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
      scene.render();
      return { ...actual, ...pose() };
    },
    play,
  };
}
