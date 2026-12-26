// The soft shade where the doll meets the ground (D-138): one round each foot and a fainter one under all of them, so they've some weight whatever
// the sun is doing. LIFT: clear of the stepping stones. Everybody made of felt brings their own (felt.js). A foot that lifts takes its shade with it, and sitting or lying down has none.
const LIFT = 0.045, SIZE = 0.78, DARK = [0.13, 0.07, 0.15];
export function underfoot(app, pc, layers) {
  const m = new pc.ShaderMaterial({ uniqueName: 'shade underfoot', attributes: { aPosition: pc.SEMANTIC_POSITION },
    vertexGLSL: `attribute vec3 aPosition; uniform mat4 matrix_viewProjection; uniform mat4 matrix_model; varying vec2 vAt; void main() { vAt = aPosition.xz; gl_Position = matrix_viewProjection * matrix_model * vec4(aPosition, 1.0); }`,
    fragmentGLSL: `varying vec2 vAt; uniform vec3 uLeft, uRight; float soft(float d) { d = clamp(1.0 - d, 0.0, 1.0); return d * d * (3.0 - 2.0 * d); }
void main() { float a = soft(length((vAt - uLeft.xy) / vec2(0.31, 0.36))) * uLeft.z, b = soft(length((vAt - uRight.xy) / vec2(0.31, 0.36))) * uRight.z, all = soft(length(vAt - (uLeft.xy + uRight.xy) * 0.5) / 0.76) * min(1.0, uLeft.z + uRight.z);
  gl_FragColor = vec4(${DARK.map(x => x.toFixed(3)).join(', ')}, 1.0 - (1.0 - a * 0.72) * (1.0 - b * 0.72) * (1.0 - all * 0.42)); }` });
  m.blendType = pc.BLEND_NORMAL; m.depthWrite = false; m.cull = pc.CULLFACE_NONE; m.depthBias = -2; m.slopeDepthBias = -2;
  const mesh = new pc.Mesh(app.graphicsDevice); mesh.setPositions([-SIZE, 0, -SIZE, SIZE, 0, -SIZE, SIZE, 0, SIZE, -SIZE, 0, SIZE]); mesh.setIndices([0, 2, 1, 0, 3, 2]); mesh.update();
  const e = new pc.Entity('shade underfoot'), mi = new pc.MeshInstance(mesh, m); e.addComponent('render', { meshInstances: [mi], castShadows: false, receiveShadows: false, layers }); app.root.addChild(e);
  const inv = new pc.Mat4(), p = new pc.Vec3(), up = new pc.Vec3(); let feet = null;
  /** body: the doll. Called once a frame, when they've been placed */
  return (body, show = true) => {
    feet ||= ['Foot.L', 'Foot.R'].map(n => body.findByName(n)); if (!feet[0] || !feet[1]) return; e.enabled = show && body.enabled; if (!e.enabled) return;
    const at = body.getPosition(), q = body.getRotation(); q.transformVector(pc.Vec3.UP, up); e.setPosition(at.x + up.x * LIFT, at.y + up.y * LIFT, at.z + up.z * LIFT); e.setRotation(q); inv.copy(e.getWorldTransform()).invert();
    feet.forEach((f, i) => { inv.transformPoint(f.getPosition(), p); const high = Math.max(0, p.y - 0.12); m.setParameter(i ? 'uRight' : 'uLeft', [p.x, p.z + 0.05, Math.max(0, 1 - high / 0.22)]); });
  };
}
