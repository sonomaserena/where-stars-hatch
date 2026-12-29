// Draws the marmalade (core/marmalade.js): amber you can see the wool through where it's thin, with bits of peel in it and a wet
// shine that moves as they do. Felt and knitting take the light softly, so the shine is what says jam.
import { Entity, Mesh, MeshInstance, ShaderMaterial, Mat4, Vec3, SEMANTIC_POSITION, SEMANTIC_NORMAL, SEMANTIC_TEXCOORD0, SEMANTIC_BLENDINDICES, SEMANTIC_BLENDWEIGHT, BLEND_NORMAL, PRIMITIVE_TRIANGLES } from 'playcanvas';
import { EDGE, FACE, SLEEVE, onFace, onSleeve } from '../core/marmalade.js';

const n1 = x => x.toFixed(4);
// a strip of peel: a short curved line, a little thicker in the middle
const strips = list => `float peel(vec2 p){float o=0.;vec2 q;float t;\n${list.map(([x, y, a, l]) => `q=p-vec2(${n1(x)},${n1(y)});q=vec2(q.x*${n1(Math.cos(a))}+q.y*${n1(Math.sin(a))},q.y*${n1(Math.cos(a))}-q.x*${n1(Math.sin(a))});t=clamp(q.x/${n1(l)},-1.,1.);q-=vec2(t*${n1(l)},${n1(l * 0.35)}*(t*t-.4));o=max(o,smoothstep(.052,.030,length(q)));`).join('\n')}\nreturn o;}\n`;
const VARY = 'varying vec3 vJam;varying vec3 vN;varying vec3 vW;\n';
const FS = (AIR, list) => `uniform vec3 view_position;\n${VARY}${AIR}${strips(list)}
void main(){float f=vJam.x,g=f-${n1(EDGE)},e=max(fwidth(f),.004),body=smoothstep(-e,e,g),t=smoothstep(0.,.95,g);vec3 n=normalize(vN),v=normalize(view_position-vW),L=normalize(uLight);
 float nl=dot(n,L),k=peel(vJam.yz)*body;
 vec3 c=mix(vec3(.985,.560,.085),vec3(.850,.320,.020),t);c=mix(c,vec3(.660,.215,.020),(1.-smoothstep(.0,.16,g))*.55);c=mix(c,vec3(.690,.200,.012),k*.70);
 c*=mix(.70,.92,smoothstep(-.6,.8,nl));c+=vec3(.16,.075,.0)*t*smoothstep(.7,-.3,nl);      // light comes through it to the far side
 float rim=pow(1.-clamp(dot(n,v),0.,1.),3.);c=mix(c,vec3(1.,.76,.30),rim*.30);
 vec3 a=air(vW),r=reflect(-v,n);float s=pow(max(0.,dot(n,normalize(L+v))),70.)*.95+smoothstep(.62,.92,dot(r,normalize(uUp+v*.7)))*.14+pow(max(0.,dot(n,normalize(L+v))),10.)*.06+pow(max(0.,dot(n,normalize(v+normalize(uUp)*.95))),80.)*.55;
 c=c*a+vec3(1.,.95,.82)*s*mix(vec3(1.),a,.7)*body;
 vec3 damp=vec3(.80,.43,.13)*a;gl_FragColor=vec4(mix(damp,c,body),mix(smoothstep(.05,${n1(EDGE)},f)*.42,mix(.86,.97,t),body));if(gl_FragColor.a<.004)discard;}`;

/** On a felt companion, in the studio's own hands (render/felt.js): it follows the head, and the chin when the mouth opens. */
export function feltJam(P, { shape, draw, material, VERT, skin, AIR, chin = '' }) {
  const n = P.bones.length, head = P.bones.findIndex(b => b.name === 'head'), nose = P.bones.findIndex(b => b.name === 'nose'), c = P.coat, count = c.zone.length;
  const own = i => { let w = 0, all = 0; for (let k = 0; k < 4; k++) { const j = c.jnt[i * 4 + k], h = c.wgt[i * 4 + k]; all += h; if (j === head || j === nose) w += h; } return w > all * 0.5; }, mine = Uint8Array.from({ length: count }, (_, i) => own(i));
  const idx = []; for (let t = 0; t < c.idx.length; t += 3) if (mine[c.idx[t]] && mine[c.idx[t + 1]] && mine[c.idx[t + 2]]) idx.push(c.idx[t], c.idx[t + 1], c.idx[t + 2]);
  const J = onFace(c.pos, idx, faceOf(P)), m = shape([['aPos', J.pos, 3], ['aNor', J.nor, 3], ['aJam', J.jam, 3]], J.pos.length / 3, J.idx);
  const VS = `attribute vec3 aPos;attribute vec3 aNor;attribute vec3 aJam;\n${VERT}${VARY}${skin}${chin || 'vec3 chin(vec3 p){return p;}\n'}
void main(){vJam=aJam;mat4 B=uB[${head}];vN=mat3(matrix_model)*mat3(B)*aNor;vec4 w=matrix_model*vec4(rest((B*vec4(chin(aPos),1.)).xyz),1.);vW=w.xyz;gl_Position=matrix_viewProjection*w;}`;
  return draw('marmalade', m.mesh, material('marmalade', VS, FS(AIR, FACE.peel), m.at, { blend: true }), undefined, -0.03);      // over the loose wool and under the drawn face
}
/** Where a felt companion's face is, from what its model carries */
export function faceOf(P) {
  const eye = P.X.eyeAt || P.X.eyes[0].p, M = P.X.mouth; let k = 0; M.uv.forEach((q, i) => { if (Math.hypot(...q) < Math.hypot(...M.uv[k])) k = i; });
  return { eye: [Math.abs(eye[0]), eye[1]], mouth: M.p[k][1] - 0.03, nose: P.X.nose ? P.X.nose[1] : M.p[k][1] + 0.12 };
}

// The felt or knitting that goes with one bone, as the model was made, and that bone's place in it. null: they aren't put together yet, so
// ask again. false: they've nothing there
function worn(root, name, share = 0.5) {
  const pos = [], idx = [], done = new Set(); let bone = null, bind = null, wrist = null, ready = false;
  for (const r of root.findComponents('render')) for (const mi of r.meshInstances) {
    const S = mi.skinInstance; if (!S || mi.shadeOnly || mi.undressed) continue; ready = true; if (done.has(mi.mesh)) continue; done.add(mi.mesh); const B = S.skin.inverseBindPose, j = S.bones.findIndex(b => b.name === name); if (j < 0) continue;
    const read = sem => { const a = []; mi.mesh.getVertexStream(sem, a); const el = mi.mesh.vertexBuffer.format.elements.find(e => e.name === sem); return { a, n: el.numComponents }; };
    const p = read(SEMANTIC_POSITION), J = read(SEMANTIC_BLENDINDICES), W = read(SEMANTIC_BLENDWEIGHT), count = mi.mesh.vertexBuffer.numVertices, tri = []; mi.mesh.getIndices(tri);
    // each mesh is packed to its own scale, so all of them are read in the bone's space
    const m = B[j], q = new Vec3(), at = new Int32Array(count).fill(-1);
    for (let i = 0; i < count; i++) { let w = 0, all = 0; for (let k = 0; k < J.n; k++) { const h = W.a[i * W.n + k]; all += h; if (J.a[i * J.n + k] === j) w += h; } if (!(w > all * share)) continue; m.transformPoint(q.set(p.a[i * p.n], p.a[i * p.n + 1], p.a[i * p.n + 2]), q); at[i] = pos.length / 3; pos.push(q.x, q.y, q.z); }
    for (let t = 0; t < tri.length; t += 3) if (at[tri[t]] >= 0 && at[tri[t + 1]] >= 0 && at[tri[t + 2]] >= 0) idx.push(at[tri[t]], at[tri[t + 1]], at[tri[t + 2]]);
    if (!bone) { bone = S.bones[j]; bind = B[j]; wrist = i => { const h = S.bones.findIndex(b => b.name === i); return h < 0 ? null : new Mat4().mul2(bind, new Mat4().copy(B[h]).invert()).getTranslation(); }; }
  }
  return bone && idx.length ? { pos: new Float32Array(pos), idx, bone, bind, wrist } : ready ? false : null;
}
const VS = VERT => `attribute vec3 aPos;attribute vec3 aNor;attribute vec3 aJam;\n${VERT}${VARY}void main(){vJam=aJam;vN=mat3(matrix_model)*aNor;vec4 w=matrix_model*vec4(aPos,1.);vW=w.xyz;gl_Position=matrix_viewProjection*w;}`;
// J hangs from the bone. felt.at gives the garden's light wherever they are, as it does for a person's felt skin
function hang(app, felt, holder, bone, J, kind, { VERT, AIR }) {
  const mesh = new Mesh(app.graphicsDevice); mesh.setPositions(J.pos); mesh.setNormals(J.nor); mesh.setVertexStream(SEMANTIC_TEXCOORD0, J.jam, 3); mesh.setIndices(J.idx); mesh.update(PRIMITIVE_TRIANGLES);
  const m = new ShaderMaterial({ uniqueName: 'marmalade-' + kind, vertexGLSL: VS(VERT), fragmentGLSL: FS(AIR, kind === 'face' ? FACE.peel : SLEEVE.peel), attributes: { aPos: SEMANTIC_POSITION, aNor: SEMANTIC_NORMAL, aJam: SEMANTIC_TEXCOORD0 } });
  m.blendType = BLEND_NORMAL; m.depthWrite = false;
  const light = () => { const L = felt.at(e.getPosition()), up = holder.up, d = L.dir[0] * up.x + L.dir[1] * up.y + L.dir[2] * up.z; let s = [L.dir[0] - up.x * d, L.dir[1] - up.y * d, L.dir[2] - up.z * d]; const l = Math.hypot(...s) || 1; s = s.map(x => x / l * 0.51);
    m.setParameter('uUp', [up.x, up.y, up.z]); m.setParameter('uLight', L.held || [up.x * 0.86 + s[0], up.y * 0.86 + s[1], up.z * 0.86 + s[2]]); m.setParameter('uSky', L.sky); m.setParameter('uLamp', L.lamp); };
  const e = new Entity('marmalade'), mi = new MeshInstance(mesh, m); mi.cull = false; mi.unmeasured = true;
  e.addComponent('render', { meshInstances: [mi], castShadows: false, receiveShadows: false, layers: [...holder.findComponents('render').find(r => r.meshInstances.some(x => x.skinInstance)).layers] });
  bone.addChild(e); light(); const step = () => { if (e.enabled && holder.enabled) light(); }; app.on('prerender', step); e.once('destroy', () => app.off('prerender', step)); m.update(); return e;
}
/** On a person's left sleeve, whichever body they have */
export function sleeveJam(app, felt, holder, cloth) {
  const w = worn(holder, 'Forearm.L', 0.3); if (!w) return w; const hand = w.wrist('Hand.L'); if (!hand) return false;
  const out = w.bind.transformVector(new Vec3(0, 0.75, 0.65)), J = onSleeve(w.pos, w.idx, { from: [0, 0, 0], to: [hand.x, hand.y, hand.z], out: [out.x, out.y, out.z] });      // the arm's top and front, held out as it was modelled
  return J && J.idx.length ? hang(app, felt, holder, w.bone, J, 'sleeve', cloth) : false;
}
/** On a companion whose felt is painted on its model (the fox and bunny Budlings) */
export function paintedJam(app, felt, holder, face, cloth) {
  const w = worn(holder, face.bone); if (!w) return w; const m = w.bind, back = new Mat4().copy(m).invert(), q = new Vec3();
  const turned = (a, f) => { const o = new Float32Array(a.length); for (let i = 0; i < a.length; i += 3) { f(q.set(a[i], a[i + 1], a[i + 2])); o[i] = q.x; o[i + 1] = q.y; o[i + 2] = q.z; } return o; };
  const J = onFace(turned(w.pos, v => back.transformPoint(v, v)), w.idx, face); J.pos = turned(J.pos, v => m.transformPoint(v, v)); J.nor = turned(J.nor, v => m.transformVector(v, v).normalize());
  return J.idx.length ? hang(app, felt, holder, w.bone, J, 'face', cloth) : false;
}
