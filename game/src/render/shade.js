// A person's shadow, cast by a short list of triangles over the model's own points (D-171). It bends with the same bones, and nobody ever
// sees the shape itself, only the shadow.
import { Entity, IndexBuffer, Mesh, MeshInstance, INDEXFORMAT_UINT16, INDEXFORMAT_UINT32, BUFFER_STATIC, PRIMITIVE_TRIANGLES, PROJECTION_ORTHOGRAPHIC } from 'playcanvas';
import { openShade } from '../core/shade.js';

function listed(full, ix) {
  const gd = full.device, wide = ix.BYTES_PER_ELEMENT === 4, m = new Mesh(gd);
  m.vertexBuffer = full.vertexBuffer; m.indexBuffer[0] = new IndexBuffer(gd, wide ? INDEXFORMAT_UINT32 : INDEXFORMAT_UINT16, ix.length, BUFFER_STATIC, ix.slice().buffer);
  m.primitive[0] = { type: PRIMITIVE_TRIANGLES, base: 0, baseVertex: 0, count: ix.length, indexed: true };
  m.aabb = full.aabb; m.skin = full.skin;
  if (full.skin && !full.boneAabb) full._initBoneAabbs(null);
  m.boneAabb = full.boneAabb; m.boneUsed = full.boneUsed; m.incRefCount(); return m;      // ours to let go of, not the engine's
}

/** entity: a dressed model. resource: the container it came from. Null if the lists were made for another model, and then it casts its own shadow */
export function lightShade(entity, resource, bytes) {
  const parts = openShade(bytes), at = new Map(); if (!parts) return null;
  for (const p of parts) { const mesh = resource.renders[p.mesh]?.resource?.meshes?.[p.part]; if (mesh?.vertexBuffer?.numVertices !== p.count) return null; at.set(mesh, p); }
  const pieces = [], holders = [];
  for (const r of entity.findComponents('render')) {
    const mine = [];
    for (const mi of r.meshInstances) {
      const p = at.get(mi.mesh); if (!p || !mi.visible || !mi.castShadows) continue;
      const mesh = listed(mi.mesh, p.shade), shade = new MeshInstance(mesh, mi.material, mi.node); shade.skinInstance = mi.skinInstance; shade.shadeOnly = true;
      shade.isVisibleFunc = cam => cam.projection === PROJECTION_ORTHOGRAPHIC && cam.frustum.containsAabb(shade.aabb);      // the sun sees it, a camera never does
      mine.push(shade); pieces.push({ r, mi, mesh, shade });
    }
    if (!mine.length) continue;
    const e = new Entity('light shade'); holders.push(e); entity.addChild(e);
    e.addComponent('render', { meshInstances: mine, castShadows: true, receiveShadows: false, layers: r.layers });
  }
  const own = on => { for (const { r, mi } of pieces) mi.castShadows = on && r.castShadows; };      // the full pieces' own shadows
  own(false);
  return { settle: () => own(false),
    destroy() { own(true); for (const { shade } of pieces) shade._skinInstance = null; for (const e of holders) e.destroy(); for (const { mesh } of pieces) { mesh.vertexBuffer = null; mesh.destroy(); } } };
}
