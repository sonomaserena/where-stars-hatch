// People drawn lighter at walking distance (D-171). A second list of triangles over the model's own points stands in for the full one, so the
// cloth, dye, bones and blink stay exactly as they are. Up close, and for Look Closer, the full model is back.
import { Entity, IndexBuffer, Mesh, MeshInstance, INDEXFORMAT_UINT16, INDEXFORMAT_UINT32, BUFFER_STATIC, PRIMITIVE_TRIANGLES, PROJECTION_ORTHOGRAPHIC } from 'playcanvas';
import { openWalking } from '../core/walking.js';

function listed(full, ix) {
  const gd = full.device, wide = ix.BYTES_PER_ELEMENT === 4, m = new Mesh(gd);
  m.vertexBuffer = full.vertexBuffer; m.indexBuffer[0] = new IndexBuffer(gd, wide ? INDEXFORMAT_UINT32 : INDEXFORMAT_UINT16, ix.length, BUFFER_STATIC, ix.slice().buffer);
  m.primitive[0] = { type: PRIMITIVE_TRIANGLES, base: 0, baseVertex: 0, count: ix.length, indexed: true };
  m.aabb = full.aabb; m.skin = full.skin;
  if (full.skin && !full.boneAabb) full._initBoneAabbs(null);
  m.boneAabb = full.boneAabb; m.boneUsed = full.boneUsed; m.incRefCount(); return m;      // ours to let go of, not the engine's
}

/** entity: a dressed model. resource: the container it came from. Null if the lists were made for another model */
export function walkingCopy(entity, resource, bytes) {
  const parts = openWalking(bytes), at = new Map(); if (!parts) return null;
  for (const p of parts) { const mesh = resource.renders[p.mesh]?.resource?.meshes?.[p.part]; if (mesh?.vertexBuffer?.numVertices !== p.count) return null; at.set(mesh, p); }
  const made = [], pieces = [], holders = []; let on = false;
  for (const r of entity.findComponents('render')) {
    const shadows = [];
    for (const mi of r.meshInstances) {
      const p = at.get(mi.mesh); if (!p || !mi.visible) continue;
      const full = mi.mesh, walk = p.walk?.length ? listed(full, p.walk) : null; if (walk) made.push(walk); full.incRefCount();
      let shade = null;
      if (p.shade && mi.castShadows) {
        const mesh = listed(full, p.shade); made.push(mesh);
        shade = new MeshInstance(mesh, mi.material, mi.node); shade.skinInstance = mi.skinInstance; shade.visible = false; shade.shadeOnly = true;
        shade.isVisibleFunc = cam => cam.projection === PROJECTION_ORTHOGRAPHIC && cam.frustum.containsAabb(shade.aabb);      // the sun sees it, a camera never does
        shadows.push(shade);
      }
      pieces.push({ r, mi, full, walk, none: p.walk?.length === 0, shade });
    }
    if (!shadows.length) continue;
    const e = new Entity('walking shade'); holders.push(e); entity.addChild(e);
    e.addComponent('render', { meshInstances: shadows, castShadows: true, receiveShadows: false, layers: r.layers });
  }
  function use(next) {
    if (next === on) return; on = next;
    for (const { r, mi, full, walk, none, shade } of pieces) {
      if (walk) mi.mesh = on ? walk : full; if (none) mi.visible = !on;
      if (shade) { shade.visible = on; mi.castShadows = !on && r.castShadows; }
    }
  }
  return { use, get on() { return on; },
    destroy() { use(false); for (const { full, shade } of pieces) { full.decRefCount(); if (shade) shade._skinInstance = null; } for (const e of holders) e.destroy(); for (const m of made) { m.vertexBuffer = null; m.destroy(); } } };
}
