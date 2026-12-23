// The three things he handles on his test page: his dull pebble, a letter and a length of rail. The game has its own.
import { Entity, Mesh, MeshInstance, ShaderMaterial, SEMANTIC_POSITION, SEMANTIC_NORMAL, SEMANTIC_COLOR, CULLFACE_NONE } from 'playcanvas';
const VS = `attribute vec3 aPos;attribute vec3 aNor;attribute vec4 aCol;uniform mat4 matrix_model;uniform mat4 matrix_viewProjection;varying vec3 n;varying vec3 q;varying vec4 c;void main(){n=mat3(matrix_model)*aNor;q=aPos;c=aCol;gl_Position=matrix_viewProjection*matrix_model*vec4(aPos,1.);}`;
const FS = `uniform float uKind;varying vec3 n;varying vec3 q;varying vec4 c;float h(vec3 p){return fract(sin(dot(floor(p),vec3(12.9,78.2,37.7)))*43758.5);}
float ns(vec3 p){vec3 f=fract(p);f=f*f*(3.-2.*f);float a=0.;for(int i=0;i<8;i++){vec3 o=vec3(mod(float(i),2.),mod(floor(float(i)/2.),2.),floor(float(i)/4.));vec3 w=mix(1.-f,f,o);a+=h(p+o)*w.x*w.y*w.z;}return a;}
void main(){vec3 N=normalize(n);float l=.5+.5*dot(N,normalize(vec3(-.3,.86,.5)));float g=uKind<.5?(ns(q*9.)-.5)*.22+(ns(q*42.)-.5)*.20:uKind<1.5?(ns(q*26.)-.5)*.05:(ns(vec3(q.x*1.1,q.yz*16.))-.5)*.42+(ns(vec3(q.x*3.,q.yz*44.))-.5)*.18;vec3 o=c.rgb*(1.+g)*mix(vec3(.60,.50,.50),vec3(1.06,1.04,1.0),smoothstep(.1,.95,l));gl_FragColor=vec4(o,1.);}`;
function thing(app, kind, pos, nor, col, idx) {
  const mesh = new Mesh(app.graphicsDevice); mesh.setPositions(pos); mesh.setNormals(nor); mesh.setColors(col, 4); mesh.setIndices(idx); mesh.update();
  const m = new ShaderMaterial({ uniqueName: 'button-prop', vertexGLSL: VS, fragmentGLSL: FS, attributes: { aPos: SEMANTIC_POSITION, aNor: SEMANTIC_NORMAL, aCol: SEMANTIC_COLOR } }); m.cull = CULLFACE_NONE; m.setParameter('uKind', kind); m.update();
  const e = new Entity('prop'), mi = new MeshInstance(mesh, m); mi.cull = false; e.addComponent('render', { meshInstances: [mi], castShadows: false, receiveShadows: false }); app.root.addChild(e); e.enabled = false; return e;
}
const push = (o, p, n, c) => { o.pos.push(...p); o.nor.push(...n); o.col.push(...c, 1); return o.pos.length / 3 - 1; }, fresh = () => ({ pos: [], nor: [], col: [], idx: [] });
export function pebble(app) {
  const o = fresh(), R = [0.44, 0.17, 0.33], U = 36, V = 20; for (let i = 0; i <= V; i++) for (let j = 0; j <= U; j++) { const a = i / V * Math.PI, b = j / U * 2 * Math.PI, d = [Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)], w = 1 + 0.05 * Math.sin(b * 2 + 1) + 0.03 * Math.sin(b * 3 + a * 2); push(o, [d[0] * R[0] * w, d[1] * R[1] + 0.15, d[2] * R[2] * w], [d[0] / R[0], d[1] / R[1], d[2] / R[2]].map(x => x * 0.2), [0.56, 0.53, 0.50]); if (i < V && j < U) { const k = i * (U + 1) + j; o.idx.push(k, k + 1, k + U + 1, k + 1, k + U + 2, k + U + 1); } }
  return thing(app, 0, o.pos, o.nor, o.col, o.idx);
}
export function rail(app) {
  const o = fresh(), r = 0.17, L = 4, U = 24; for (let i = 0; i <= 1; i++) for (let j = 0; j <= U; j++) { const a = j / U * 2 * Math.PI; push(o, [(i * 2 - 1) * L, Math.sin(a) * r - r + 0.02, Math.cos(a) * r], [0, Math.sin(a), Math.cos(a)], [0.66, 0.43, 0.27]); if (!i && j < U) o.idx.push(j, j + 1, j + U + 1, j + 1, j + U + 2, j + U + 1); }
  return thing(app, 2, o.pos, o.nor, o.col, o.idx);
}
// cream paper with its flap folded down, stitched edges and a red wax seal; its top left corner is at 0
export function letter(app) {
  const o = fresh(), W = 0.86, H = 0.60, PAPER = [0.965, 0.895, 0.775], LINE = [0.78, 0.62, 0.46], WAX = [0.70, 0.17, 0.15];
  const quad = (a, b, c, d, n, col) => { const k = [a, b, c, d].map(p => push(o, p, n, col))[0]; o.idx.push(k, k + 1, k + 2, k, k + 2, k + 3); }, at = (x, y, z) => [x * W, -y * H, z];
  quad(at(0, 0, 0), at(1, 0, 0), at(1, 1, 0), at(0, 1, 0), [0, 0, 1], PAPER); quad(at(0, 0, -0.012), at(1, 0, -0.012), at(1, 1, -0.012), at(0, 1, -0.012), [0, 0, -1], PAPER.map(x => x * 0.96));
  const line = (x0, y0, x1, y1, w = 0.007, col = LINE, z = 0.004) => { const a = at(x0, y0, z), b = at(x1, y1, z), l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [-(b[1] - a[1]) / l * w, (b[0] - a[0]) / l * w]; quad([a[0] + u[0], a[1] + u[1], z], [b[0] + u[0], b[1] + u[1], z], [b[0] - u[0], b[1] - u[1], z], [a[0] - u[0], a[1] - u[1], z], [0, 0, 1], col); };
  const f = push(o, at(0.01, 0.01, 0.003), [0, 0.25, 1], PAPER.map(x => Math.min(1, x * 1.03))); push(o, at(0.99, 0.01, 0.003), [0, 0.25, 1], PAPER); push(o, at(0.5, 0.60, 0.007), [0, 0.25, 1], PAPER); o.idx.push(f, f + 1, f + 2);
  line(0.01, 0.01, 0.5, 0.60, 0.006, LINE, 0.009); line(0.99, 0.01, 0.5, 0.60, 0.006, LINE, 0.009); line(0.02, 0.98, 0.40, 0.52, 0.004); line(0.98, 0.98, 0.60, 0.52, 0.004);
  for (let i = 0; i < 15; i++) for (const y of [0.05, 0.95]) line(0.05 + i * 0.062, y, 0.082 + i * 0.062, y, 0.005, LINE, 0.011); for (let i = 0; i < 9; i++) for (const x of [0.035, 0.965]) line(x, 0.10 + i * 0.09, x, 0.145 + i * 0.09, 0.005, LINE, 0.011);
  const s = push(o, [0.5 * W, -0.57 * H, 0.035], [0, 0, 1], WAX); for (let i = 0; i <= 22; i++) { const a = i / 22 * 2 * Math.PI, r = 0.082 * (1 + 0.06 * Math.sin(a * 5)); push(o, [0.5 * W + Math.cos(a) * r, -0.57 * H + Math.sin(a) * r, 0.012], [Math.cos(a) * 0.8, Math.sin(a) * 0.8, 0.6], WAX.map(x => x * 0.82)); if (i) o.idx.push(s, s + i, s + i + 1); }
  return thing(app, 1, o.pos, o.nor, o.col, o.idx);
}
