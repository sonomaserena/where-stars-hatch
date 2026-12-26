// Contiguous runs preserve the original vertex data, triangle order and draw
// boundaries (notably the different prefixes used when the cottage opens).
export function boundsFor(positions, indices, triangles = 192) {
  const stride = 3 * triangles, boxes = [];
  for (let start = 0; start < indices.length; start += stride) {
    let x = Infinity, y = Infinity, z = Infinity, X = -Infinity, Y = -Infinity, Z = -Infinity;
    for (let i = start; i < Math.min(start + stride, indices.length); i++) {
      const j = indices[i] * 3, a = positions[j], b = positions[j+1], c = positions[j+2];
      x = Math.min(x,a); y = Math.min(y,b); z = Math.min(z,c);
      X = Math.max(X,a); Y = Math.max(Y,b); Z = Math.max(Z,c);
    }
    boxes.push({ start, x:(X+x)/2, y:(Y+y)/2, z:(Z+z)/2, a:(X-x)/2, b:(Y-y)/2, c:(Z-z)/2 });
  }
  return boxes;
}

// Only for the opaque planet in world coordinates. At one common point
// along every ray to the box, even the furthest corner must be inside
// the solid core. The entire box is then behind the ground.
export function behindPlanet(box, eye) {
  const x = box.x-eye.x, y = box.y-eye.y, z = box.z-eye.z;
  const d = x*x+y*y+z*z;
  if (!d) return false;
  const t = -(x*eye.x+y*eye.y+z*eye.z)/d;
  if (t <= 0 || t >= 1) return false;
  const a = Math.abs(eye.x+t*x)+t*box.a, b = Math.abs(eye.y+t*y)+t*box.b, c = Math.abs(eye.z+t*z)+t*box.c;
  return a*a+b*b+c*c < 14*14;
}

// Pull each frustum plane into the mesh's own coordinates once per camera.
// Padding covers rounding at grazing angles and shared triangle edges.
export function localPlanes(out, planes, m) {
  for (let i = 0; i < 24; i += 4) {
    const x = planes[i], y = planes[i+1], z = planes[i+2];
    for (let k = 0; k < 4; k++) out[i+k] = x*m[k*4]+y*m[k*4+1]+z*m[k*4+2];
    out[i+3] += planes[i+3] + 0.005;
  }
}
export function outside(box, planes) {
  for (let i = 0; i < 24; i += 4) {
    const x = planes[i], y = planes[i+1], z = planes[i+2];
    if (x*box.x + y*box.y + z*box.z + planes[i+3] + Math.abs(x)*box.a + Math.abs(y)*box.b + Math.abs(z)*box.c < 0) return true;
  }
  return false;
}

export function selectRanges(boxes, planes, eye, count, commands) {
  let from = -1, used = 0, drawn = 0;
  for (const box of boxes) {
    if (box.start >= count) break;
    if (!outside(box, planes) && !(eye && behindPlanet(box, eye))) {
      if (from < 0) from = box.start;
    } else if (from >= 0) {
      // On devices without multi-draw, bound extra calls by including
      // the remaining triangles once the command budget is exhausted.
      if (used + 1 >= commands.maxCount) break;
      commands.add(used++, box.start-from, 1, from);
      drawn += box.start-from;
      from = -1;
    }
  }
  if (from >= 0) { commands.add(used++, count-from, 1, from); drawn += count-from; }
  commands.update(used);
  return drawn / 3;
}

// Planes can change in place even when the camera hasn't moved (e.g. zoom).
// The revision tracks a changed grass selection or cottage index count.
export function sameView() {
  const last = new Float64Array(24);
  let previous = -1;
  return (planes, revision) => {
    let same = previous === revision;
    for (let i = 0; same && i < 24; i++) same = last[i] === planes[i];
    if (!same) { last.set(planes); previous = revision; }
    return same;
  };
}

// Only the game camera gets draw commands. Shadow cameras retain the
// original full geometry. Instanced, skinned and deforming meshes stay out.
export function clipRanges(mi, camera, boxes, planet = false) {
  const device = mi.mesh.device;
  if (!device.isWebGL2 && !device.gl) return;
  const commands = mi.setMultiDraw(camera.camera, device.extMultiDraw ? boxes.length : planet ? 12 : 3);
  const planes = new Float64Array(24), unchanged = sameView();
  mi.isVisibleFunc = cam => {
    if (!cam.frustum.containsAabb(mi.aabb)) return false;
    if (cam !== camera.camera.camera) return true;
    localPlanes(planes, cam.frustum.planeData, mi.node.getWorldTransform().data);
    // Local planes include the current mesh transform. Planet tests also
    // depend on the eye position, so always recompute those.
    if (!planet && unchanged(planes, mi.mesh.primitive[0].count)) return mi.drawnTriangles > 0;
    const eye = planet ? camera.getPosition() : null;
    const above = eye && eye.x*eye.x+eye.y*eye.y+eye.z*eye.z > 14.2**2;
    mi.drawnTriangles = selectRanges(boxes, planes, above ? eye : null, mi.mesh.primitive[0].count, commands);
    return mi.drawnTriangles > 0;
  };
}
