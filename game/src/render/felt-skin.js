// A person's skin and sewn face, made the way the hatchlings are (D-089): long loose wool lying every which way, a soft
// fringe where the head meets the sky, eyes of brown thread, a smile of twisted yarn. Serena, December 22, 2026, of the
// felt axolotl: "It has the perfect amount of the hand crafted Celestial Folkcraft look."
//
// It goes on over a resident dressed by felt-yarn.js and changes only skin, eyes, lashes, smile and glasses. The shape of
// the face, the hair, the knitting and the light on them stay as they are. Like the hatchlings' felt it's painted as it is
// seen, then dimmed and tinted by the garden's light, so the camera's filmic colour doesn't touch it.
import { Entity, Mesh, MeshInstance, ShaderMaterial, VertexBuffer, VertexFormat, IndexBuffer, BoundingBox, Texture, Mat4, Vec3,
  SEMANTIC_POSITION, SEMANTIC_NORMAL, SEMANTIC_COLOR, SEMANTIC_TEXCOORD0, SEMANTIC_BLENDINDICES, SEMANTIC_BLENDWEIGHT, SEMANTIC_ATTR1, SEMANTIC_ATTR2, SEMANTIC_ATTR3, SEMANTIC_ATTR4, SEMANTIC_ATTR5, SEMANTIC_ATTR6, SEMANTIC_ATTR7,
  TYPE_FLOAT32, TYPE_INT8, TYPE_UINT8, INDEXFORMAT_UINT16, BUFFER_STATIC, PRIMITIVE_TRIANGLES, PIXELFORMAT_RGBA8, ADDRESS_REPEAT, FILTER_LINEAR, FILTER_LINEAR_MIPMAP_LINEAR, BLEND_NORMAL, CULLFACE_NONE } from 'playcanvas';
import { woolTile, VERT, air } from './felt.js';

export const K = 0.42;            // her head against the axolotl's: the wool keeps the same size on both
export const FIBRES = 15000;
// After dark the skin dims a little further than a hatchling's does, to sit with their knitting, and keeps most of its own
// warmth: a person is lit by lamps (SOFT, in playcanvas.js), and skin must never go grey (design/doll-skin.md)
export const DUSK = { dim: 1.35, warm: 0.75 }, LAMPLIT = [1.05, 0.99, 0.95];
export const TONE = [0.945, 0.708, 0.545];   // Mrs. Birdsong's skin as it's seen in full daylight
const CREAM = [255, 240, 222], clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lum = c => 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2];
const AIR = air({ dim: '.86,.755,.70', bright: '1.03,1.03,1.03', under: '.94,.875,.83', crease: '.62,.40,.35', rim: '1.,.91,.83', edge: '.30' });
const bones = n => `uniform mat4 uB[${n}];\nmat4 skin(vec4 j,vec4 w){return uB[int(j.x+.5)]*w.x+uB[int(j.y+.5)]*w.y+uB[int(j.z+.5)]*w.z+uB[int(j.w+.5)]*w.w;}\n`;

// matted wool over the skin, as the axolotl's coat. uPale: what a fibre in the light turns to, from the skin's own colour
const FELT = `uniform sampler2D uTex;\nuniform vec3 uPale;
vec3 felt(vec3 c,vec3 at,vec3 n,out vec3 nn){vec3 b=pow(abs(n),vec3(4.));b/=b.x+b.y+b.z;vec3 q=at*${(0.64 / K).toFixed(3)};
 vec3 tx=texture2D(uTex,q.zy).xyz,ty=texture2D(uTex,q.xz+.37).xyz,tz=texture2D(uTex,q.xy+.71).xyz;
 vec3 g=(vec3(0.,tx.y-.5,tx.x-.5)*b.x+vec3(ty.x-.5,0.,ty.y-.5)*b.y+vec3(tz.x-.5,tz.y-.5,0.)*b.z)*2.;
 vec3 q2=q*2.7+.13;float h2=(texture2D(uTex,q2.zy).z*b.x+texture2D(uTex,q2.xz).z*b.y+texture2D(uTex,q2.xy).z*b.z)-.5;
 vec3 q3=q*.42+.51;vec3 lx=texture2D(uTex,q3.zy,2.5).xyz,ly=texture2D(uTex,q3.xz,2.5).xyz,lz=texture2D(uTex,q3.xy,2.5).xyz;
 g+=(vec3(0.,lx.y-.5,lx.x-.5)*b.x+vec3(ly.x-.5,0.,ly.y-.5)*b.y+vec3(lz.x-.5,lz.y-.5,0.)*b.z)*6.;
 float h=((tx.z*b.x+ty.z*b.y+tz.z*b.z)-.5)*.95+h2*.30+((lx.z*b.x+ly.z*b.y+lz.z*b.z)-.5)*.55;
 nn=normalize(n+(g-n*dot(g,n))*.62);
 return h<0.?mix(c,c*vec3(.87,.66,.57),clamp(-h*3.2,0.,1.)*1.03):mix(c,mix(c,uPale,.62),clamp(h*2.6,0.,1.)*.61);}\n`;
const COAT_VS = n => `attribute vec3 aPos;attribute vec3 aNor;attribute vec4 aCol;attribute vec4 aJ;attribute vec4 aW;
varying vec3 vP;varying vec3 vN;varying vec3 vW;varying vec4 vC;varying vec3 m0;varying vec3 m1;varying vec3 m2;\n${VERT}${bones(n)}
void main(){vP=aPos;vN=aNor;vC=aCol;mat4 S=skin(aJ,aW);mat3 M=mat3(matrix_model)*mat3(S);m0=M[0];m1=M[1];m2=M[2];vec4 w=matrix_model*(S*vec4(aPos,1.));vW=w.xyz;gl_Position=matrix_viewProjection*w;}`;
const COAT_FS = `uniform vec3 view_position;\nvarying vec3 vP;varying vec3 vN;varying vec3 vW;varying vec4 vC;varying vec3 m0;varying vec3 m1;varying vec3 m2;\n${AIR}${FELT}
void main(){vec3 nn;vec3 c=felt(vC.rgb,vP,normalize(vN),nn);gl_FragColor=vec4(air(vW)*lit(c,normalize(mat3(m0,m1,m2)*nn),vC.a,normalize(view_position-vW)),1.);}`;
// one loose fibre: the hatchlings', at her size
const WOOL_VS = n => `attribute vec3 aPos;attribute vec3 iP;attribute vec4 iN;attribute vec4 iT;attribute vec4 iC;attribute vec4 iS;attribute vec4 iJ;attribute vec4 iW;
uniform float uPx;uniform float uWide;uniform float uSize;uniform vec3 uPale;varying vec4 vC;\n${VERT}${AIR}${bones(n)}
void main(){float t=aPos.x;vec3 N=normalize(iN.xyz),T=normalize(iT.xyz-N*dot(iT.xyz,N)),Bn=cross(N,T);float L=iS.x*1.135,lift=iS.y,ph=iS.w,a=iS.z*t*1.2;vec3 D=T*cos(a)+Bn*sin(a);
 vec3 p=iP+D*L*t*(1.-.18*t)+N*(lift*L*sin(t*2.4)+.0013)+Bn*sin(t*7.+ph)*L*.09+N*sin(t*9.+ph*2.)*L*.035*lift;vec3 q=D+Bn*cos(t*7.+ph)*.5;
 mat4 S=skin(iJ,iW);mat3 M=mat3(matrix_model)*mat3(S);vec4 w=matrix_model*(S*vec4(p,1.));vec3 v=normalize(view_position-w.xyz),side=normalize(cross(normalize(M*q),v)+1e-5);
 float wd=(iT.w*.0052+.0022)*uWide*uSize,mn=uPx*.55,al=min(1.,wd/mn);wd=max(wd,mn);w.xyz+=side*aPos.y*wd*.5*(1.-.55*t*t);
 vec3 c=lit(iC.rgb,normalize(M*normalize(N+D*.15)),mix(iN.w,1.,.65*t),v);float face=dot(normalize(M*N),v);
 c=mix(c,uPale,smoothstep(.45,-.1,face)*.40*smoothstep(.45,.95,iN.w));
 vC=vec4(c*air(w.xyz),al*(.20+.42*fract(ph*3.7))*smoothstep(0.,.08,t)*smoothstep(1.,.72,t)*mix(.45,1.,smoothstep(.0,.35,face))*smoothstep(-.4,.0,face));
 gl_Position=matrix_viewProjection*w;}`;
const WOOL_FS = `varying vec4 vC;void main(){gl_FragColor=vC;}`;

// the pieces that change shape (eyes, lids, smile): the engine bends them, and vL is where a point was before it moved
const PIECE_VS = `uniform vec3 view_position;\nuniform float uNear;\n#ifdef DYED\nattribute vec4 vertex_color;\n#endif\nvarying vec4 vD;\n#include "transformCoreVS"\n#include "normalCoreVS"\nuniform float uFine;\nvarying vec3 vL;varying vec3 vN;varying vec3 vW;varying vec3 vO;
void main(){mat4 M=getModelMatrix();vec3 n=getLocalNormal(vertex_normal),p=getLocalPosition(vertex_position.xyz)-normalize(n+vec3(1e-6))*uFine;vL=vertex_position.xyz;vO=vertex_normal;vec4 w=M*vec4(p,1.);vW=w.xyz;vN=normalize(getNormalMatrix(M)*n);
#ifdef DYED
vD=vertex_color;
#else
vD=vec4(1.);
#endif
 vec4 nr=matrix_viewProjection*vec4(w.xyz+normalize(view_position-w.xyz)*uNear,1.);gl_Position=matrix_viewProjection*w;gl_Position.z=nr.z/nr.w*gl_Position.w;}`;   // uNear: drawn a hair nearer than it is, so wool never pokes through
const PIECE = `uniform sampler2D uTex;\nuniform vec3 view_position;\nvarying vec3 vL;varying vec3 vN;varying vec3 vW;varying vec3 vO;varying vec4 vD;\n${AIR}`;
// brown thread running out from a low middle, darker at the rim, with a soft uneven edge: the axolotl's eye
const EYE_FS = `${PIECE}uniform vec2 uR;uniform float uDeep;
void main(){vec2 p=vL.xy/uR;float r=length(p);vec2 d=p-vec2(-.05,-.22);float an=atan(d.y,d.x),th=.5+.5*sin(an*46.+texture2D(uTex,p*.3).z*9.);
 float w=texture2D(uTex,p*.16+.2).z,w2=texture2D(uTex,vec2(p.x*.5,p.y*.09)+.6).z;
 vec3 c=mix(vec3(.150,.082,.058),vec3(.44,.295,.22),clamp(.42+(w-.5)*3.0+(th-.5)*.34+(w2-.5)*1.1,0.,1.));
 c=mix(c,vec3(.135,.070,.055),smoothstep(.78,.98,r)*.75);c*=mix(.80,1.20,smoothstep(-.9,.9,p.y));
 c=mix(c,vec3(.52,.33,.25),smoothstep(.35,.95,-p.y-.15*abs(p.x))*.30);
 gl_FragColor=vec4(c*uDeep*air(vW),1.);}`;
const GLINT_FS = `${PIECE}void main(){vec3 c=mix(vec3(.90,.80,.76),vec3(.995,.945,.90),texture2D(uTex,vL.xy*9.).z);gl_FragColor=vec4(c*air(vW),1.);}`;
// yarn twisted along its length. uAlong: which way it runs
const YARN_FS = `${PIECE}uniform vec3 uTone;uniform float uTwist;uniform float uFlat;
void main(){float s=.5+.5*sin((vL.x-vL.y*.8)*uTwist+vO.y*1.6),f=texture2D(uTex,vL.xy*7.).z-.5;vec3 c=uTone*mix(.74,1.22,s)*(1.+f*.5);vec3 n=normalize(vN),v=normalize(view_position-vW);gl_FragColor=vec4(air(vW)*mix(lit(c,n,1.,v),c*mix(.82,1.12,smoothstep(-.8,.9,dot(n,uUp))),uFlat),1.);}`;
// her open mouth: the same colours, felted
const MOUTH_FS = `${PIECE}void main(){vec3 c=mix(pow(vD.rgb,vec3(1./2.2)),vec3(.50,.19,.17),.35);c*=1.+(texture2D(uTex,vL.xy*8.).z-.5)*.7;gl_FragColor=vec4(air(vW)*c,1.);}`;
// a finger or a fist, in the same wool as the rest of her
const HAND_FS = `${PIECE}${FELT.replace('uniform sampler2D uTex;\n', '')}uniform vec3 uTone;void main(){vec3 nn;vec3 o=normalize(vO),c=felt(uTone,vL,o,nn);c*=1.+dot(nn-o,vec3(.35,.8,.5))*.45;gl_FragColor=vec4(air(vW)*lit(c,normalize(vN),1.,normalize(view_position-vW)),1.);}`;

// A blush that can deepen: the same skin, dyed rosier round the cheeks by uRose. Only for someone who has `rose` (where their
// cheeks are: x, y, and how wide and tall), so everyone else's skin is drawn exactly as it was
export const rosy = (glsl, from, to, colour, at, nor, [x, y, w, h], then = '') => {
  const out = glsl.replace(from, `${to}${colour}=mix(${colour},vec3(.80,.27,.17),uRose*.45*step(0.,${nor}.z)*exp(-.9*(pow((abs(${at}.x)-${x.toFixed(3)})/${w.toFixed(3)},2.)+pow((${at}.y-${y.toFixed(3)})/${h.toFixed(3)},2.))));${then}`).replace('void main()', 'uniform float uRose;\nvoid main()');
  if (!out.includes('uRose*')) throw Error('The skin has changed, so the blush can’t find its place'); return out;
};

// The seeded woolTile is identical for both residents. One copy per graphics device.
const tiles = new WeakMap();
// tone: how her skin is seen in full daylight, 0..1, from her sheet
// The shader moves both skin and wool. A blended point stays inside the union's
// enclosing box when each influencing bone carries a copy of that point.
export function skinBounds(skin, wool) {
  const boxes = [], p = new Vec3(), posed = new BoundingBox(), result = new BoundingBox(), matrix = new Mat4();
  function include(pos, joints, weights, count) {
    for (let i = 0; i < count; i++) {
      p.set(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]);
      for (let j = i * 4; j < i * 4 + 4; j++) if (weights[j]) {
        const k = joints[j], b = boxes[k] ||= { lo: p.clone(), hi: p.clone(), box: new BoundingBox() };
        b.lo.min(p); b.hi.max(p);
      }
    }
  }
  include(skin.pos, skin.jnt, skin.wgt, skin.pos.length / 3);
  include(wool.root, wool.bone, wool.hold, wool.count);
  boxes.forEach(({ lo, hi, box }) => {
    box.setMinMax(lo, hi);
    box.halfExtents.addScalar(0.2); // longest stray incl. bend and lift is under 0.16 model units
  });
  return (world, bones, px, size) => {
    let first = true;
    boxes.forEach(({ box }, i) => {
      matrix.mul2(world, bones[i]);
      posed.setFromTransformedAabb(box, matrix);
      if (first) result.copy(posed); else result.add(posed);
      first = false;
    });
    result.halfExtents.addScalar(px + 0.04 * size); // also cover the shader's screen-space width
    return result;
  };
}

function threadColours(tone) {
  const L = lum(tone), deep = Math.min(1, L / 0.70);   // below 1 only for skin a good deal deeper than Mrs. Birdsong's: no cream in its fibres, and darker thread in its face
  const pale = tone.map((x, i) => { const k = 0.72 * clamp(L * 1.25, 0.1, 1) * deep; return Math.min(1, x * (1.30 - k * 0.3) * (1 - k) + CREAM[i] / 255 * k); });   // on deep skin a fibre is a lighter thread of the same dye, never grey
  return { pale, deep };
}

export function feltSkin(app, entity, { tone = TONE, camera, fibres = FIBRES, baked = null, live = null, hats = [], rose = null } = {}) {
  const gd = app.graphicsDevice, A = [SEMANTIC_POSITION, SEMANTIC_ATTR1, SEMANTIC_ATTR2, SEMANTIC_ATTR3, SEMANTIC_ATTR4, SEMANTIC_ATTR5, SEMANTIC_ATTR6, SEMANTIC_ATTR7], S = 1024, mats = [];
  const tile = tiles.get(gd) || new Texture(gd, { name: 'wool-skin', width: S, height: S, format: PIXELFORMAT_RGBA8, mipmaps: true, addressU: ADDRESS_REPEAT, addressV: ADDRESS_REPEAT, minFilter: FILTER_LINEAR_MIPMAP_LINEAR, magFilter: FILTER_LINEAR, anisotropy: 4, levels: [woolTile(S)] });
  tiles.set(gd, tile);
  const { pale, deep } = threadColours(tone);
  const cloth = (name, vertexGLSL, fragmentGLSL, attributes, o = {}) => { const m = new ShaderMaterial({ uniqueName: 'felt-skin-' + name, vertexGLSL, fragmentGLSL, attributes }); if (o.blend) { m.blendType = BLEND_NORMAL; m.depthWrite = false; m.cull = CULLFACE_NONE; } if (o.both) m.cull = CULLFACE_NONE; m.setParameter('uTex', tile); m.setParameter('uPale', pale); m.update(); mats.push(m); return m; };
  const set = (k, x) => { for (const m of mats) m.setParameter(k, x); };

  const renders = live ? [] : entity.findComponents('render'), all = renders.flatMap(r => r.meshInstances.map(mi => ({ r, mi, name: mi.material.name })));
  const skin = baked ? unpack(baked) : measureSkin(entity, tone), { pos: F, nor: G, col: seen, jnt: J8, wgt: W8, idx, flat } = skin, n = F.length / 3;
  const world = new Mat4(), inv = new Mat4(), tmp = new Mat4(); inv.copy(entity.getWorldTransform()).invert();
  const old = all.filter(x => x.name === 'Skin felt' && x.mi.skinInstance), sk0 = live || old[0].mi.skinInstance;
  const used = skin.bones.map(({ name, ibp, back }) => ({ node: sk0.bones.find(b => b.name === name), ibp: new Mat4().set(ibp), back: new Mat4().set(back) }));
  // a pompom hangs from a small bone of its own at the hat's stalk, which acting.js rocks when she moves
  const hung = hats.map(unpackHat); for (const h of hung) if (h.swing) { const top = used.find(u => u.node.name === 'Head'), stalk = new Entity('Pompom ' + h.season); top.node.addChild(stalk); stalk.setLocalPosition(...h.swing.at); h.bone = used.length; used.push({ node: stalk, ibp: new Mat4().mul2(new Mat4().setTranslate(...h.swing.at.map(x => -x)), top.ibp), back: top.back }); }

  const kind = a => (a instanceof Float32Array ? TYPE_FLOAT32 : a instanceof Int8Array ? TYPE_INT8 : TYPE_UINT8);
  function buffer(streams, count, first = 0) {
    const f = new VertexFormat(gd, streams.map(([, a, c, norm], i) => ({ semantic: A[first + i], components: c, type: kind(a), normalize: !!norm }))), out = new Uint8Array(f.size * count);
    streams.forEach(([, a, c], i) => { const src = new Uint8Array(a.buffer, a.byteOffset, a.byteLength), b = c * a.BYTES_PER_ELEMENT, o = f.elements[i].offset; for (let k = 0; k < count; k++) out.set(src.subarray(k * b, k * b + b), k * f.size + o); });
    return { vb: new VertexBuffer(gd, f, count, { data: out.buffer }), at: Object.fromEntries(streams.map(([name], i) => [name, A[first + i]])) };
  }
  function shape(streams, count, ix) { const { vb, at } = buffer(streams, count), mesh = new Mesh(gd); mesh.vertexBuffer = vb; mesh.indexBuffer[0] = new IndexBuffer(gd, INDEXFORMAT_UINT16, ix.length, BUFFER_STATIC, new Uint16Array(ix).buffer); mesh.primitive[0] = { type: PRIMITIVE_TRIANGLES, base: 0, baseVertex: 0, count: ix.length, indexed: true }; mesh.aabb = new BoundingBox(new Vec3(0, 1, 0), new Vec3(1.2, 1.4, 1.2)); return { mesh, at }; }
  const made = [], draw = (name, mesh, m) => { const e = new Entity(name), mi = new MeshInstance(mesh, m); mi.unmeasured = true; mi.cull = false; e.addComponent('render', { meshInstances: [mi], castShadows: false, receiveShadows: false }); entity.addChild(e); made.push(e); return mi; };
  const NB = used.length;
  const coat = shape([['aPos', F, 3], ['aNor', G, 3], ['aCol', seen, 4, 1], ['aJ', J8, 4], ['aW', W8, 4, 1]], n, idx); const surface = draw('felt skin', coat.mesh, rose ? cloth('coat-rose' + NB, rosy(COAT_VS(NB), 'vC=aCol;', 'vC=aCol;', 'vC.rgb', 'aPos', 'aNor', rose), COAT_FS, coat.at) : cloth('coat' + NB, COAT_VS(NB), COAT_FS, coat.at));

  // ---- her loose wool ----
  const spot = name => { const e = entity.findByName(name); if (!e) return null; const p = e.getPosition(), q = inv.transformPoint(p); return [q.x, q.y, q.z]; };
  const eyes = ['Eye.L', 'Eye.R'].map(spot).filter(Boolean), smile = spot('Smile');
  const wool = grow({ pos: F, nor: G, col: seen, jnt: J8, wgt: W8, idx, flat, eyes, smile, pale, tone }, fibres);
  const each = buffer([['iP', wool.root, 3], ['iN', wool.way, 4, 1], ['iT', wool.lie, 4, 1], ['iC', wool.tone, 4, 1], ['iS', wool.shape, 4], ['iJ', wool.bone, 4], ['iW', wool.hold, 4, 1]], wool.count, 1);
  const st = [], si = []; for (let i = 0; i <= 3; i++) { st.push(i / 3, -1, 0, i / 3, 1, 0); if (i < 3) { const k = i * 2; si.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
  const strand = shape([['aPos', new Float32Array(st), 3]], st.length / 3, si), fur = draw('felt wool', strand.mesh, cloth((rose ? 'wool-rose' : 'wool') + NB, rose ? rosy(WOOL_VS(NB), 'vec3 c=lit(iC.rgb', 'vec3 dye=iC.rgb;', 'dye', 'iP', 'iN', rose, 'vec3 c=lit(dye') : WOOL_VS(NB), WOOL_FS, { ...strand.at, ...each.at }, { blend: true })); fur.setInstancing(each.vb);
  const bounds = skinBounds(skin, wool), pose = used.map(() => new Mat4());
  let box;
  for (const mi of [surface, fur]) {
    mi.cull = true;
    mi.isVisibleFunc = cam => !box || cam !== camera.camera.camera || cam.frustum.containsAabb(box);
  }

  // ---- hats of felt and straw (experiments/felt-birdsong-skin/hats.py), in the same wool, resting on her head bone ----
  const worn = {}, furs = [{ mi: fur, count: wool.count }], headBone = skin.bones.findIndex(b => b.name === 'Head'), ownPale = s => s.replace(/uPale/g, 'pale').replace('uniform vec3 pale;', '');
  const PALE = c => `vec3 pale=min(${c}*.66+vec3(1.,.95,.87)*.36,vec3(1.));`;
  for (const h of hung) {
    const c = h.pos.length / 3, j = new Uint8Array(c * 4).fill(headBone), w = new Uint8Array(c * 4); for (let i = 0; i < c; i++) w[i * 4] = 255; if (h.swing) j.fill(h.bone, h.swing.from * 4);
    const body = shape([['aPos', h.pos, 3], ['aNor', h.nor, 3], ['aCol', h.col, 4, 1], ['aJ', j, 4], ['aW', w, 4, 1]], c, h.idx);
    const mi = draw('Hat ' + h.season, body.mesh, cloth('hat' + NB, COAT_VS(NB), ownPale(COAT_FS).replace('vec3 felt(vec3 c,vec3 at,vec3 n,out vec3 nn){', 'vec3 felt(vec3 c,vec3 at,vec3 n,out vec3 nn){' + PALE('c')), body.at));
    const g = grow({ pos: h.pos, nor: h.nor, col: h.col, jnt: j, wgt: w, idx: h.idx, eyes: [], smile: null, grows: h.wool }, h.strands || (h.season === 'spring' ? 5200 : 1700));
    const e = buffer([['iP', g.root, 3], ['iN', g.way, 4, 1], ['iT', g.lie, 4, 1], ['iC', g.tone, 4, 1], ['iS', g.shape, 4], ['iJ', g.bone, 4], ['iW', g.hold, 4, 1]], g.count, 1);
    const f = draw('Hat wool ' + h.season, strand.mesh, cloth('hatwool' + NB, ownPale(WOOL_VS(NB)).replace('vec3 c=lit(', PALE('iC.rgb') + 'vec3 c=lit('), WOOL_FS, { ...strand.at, ...e.at }, { blend: true })); f.setInstancing(e.vb); furs.push({ mi: f, count: g.count });
    const lo = [9, 9, 9], hi = [-9, -9, -9]; for (let i = 0; i < c * 3; i++) { const k = i % 3; lo[k] = Math.min(lo[k], h.pos[i]); hi[k] = Math.max(hi[k], h.pos[i]); }
    mi.reach = { box: { center: new Vec3(...lo.map((x, k) => (x + hi[k]) / 2)), halfExtents: new Vec3(...lo.map((x, k) => (hi[k] - x) / 2)) }, place: () => { const u = used[headBone]; return tmp.mul2(u.node.getWorldTransform(), u.ibp).mul(u.back); } };
    worn[h.season] = made.slice(-2); for (const x of worn[h.season]) x.enabled = false;
  }

  let eye, hand, sewn, thread;
  if (!live) {
    // ---- what they replace: her old skin, its fringe, and the short fibres that lay on it ----
    for (const { mi } of old) mi.visible = false;
    for (const { mi, name } of all) if (/^Fuzz\.\d Skin felt/.test(name)) mi.visible = false;
    const loose = all.find(x => x.name === 'Loose wool' && x.mi.skinInstance);
    if (loose && skin.bald.length) { const ix = [], keep = [], m = loose.mi.mesh; m.getIndices(ix); for (let i = 0; i < ix.length; i += 3) { const r = Math.floor(ix[i] / 5); if (!(skin.bald[r >> 3] >> (r & 7) & 1)) keep.push(ix[i], ix[i + 1], ix[i + 2]); } m.setIndices(keep); m.update(PRIMITIVE_TRIANGLES); }

    // ---- her face, sewn ----
    const at = { vertex_position: SEMANTIC_POSITION, vertex_normal: SEMANTIC_NORMAL }; thread = (id, uTone, uTwist, uFine = 0, uFlat = 0, uNear = 0) => { const m = cloth(id, PIECE_VS, YARN_FS, at, { both: true }); m.setParameter('uTone', uTone); m.setParameter('uTwist', uTwist); m.setParameter('uFine', uFine); m.setParameter('uFlat', uFlat); m.setParameter('uNear', uNear); return m; };
    eye = cloth('eye', PIECE_VS, EYE_FS, at); const glint = cloth('glint', PIECE_VS, GLINT_FS, at); eye.setParameter('uR', [0.036, 0.068]); eye.setParameter('uDeep', deep); eye.setParameter('uFine', 0); glint.setParameter('uFine', 0); eye.setParameter('uNear', 0); glint.setParameter('uNear', 0);
    const mouth = cloth('mouth', '#define DYED\n' + PIECE_VS, MOUTH_FS, { ...at, vertex_color: SEMANTIC_COLOR }, { both: true }); mouth.setParameter('uFine', 0); mouth.setParameter('uNear', 0.008);
    const on = c => c.map(x => x * deep);   // on deep skin the thread is a darker brown, or the smile can't be seen
    const YARN = on([0.50, 0.30, 0.225]); sewn = { smile: thread('smile', YARN, 300, -0.0012, 1, 0.012), lash: thread('lash', on([0.36, 0.22, 0.165]), 420, 0, 1, 0.006), wire: thread('wire', [0.62, 0.42, 0.235], 260, 0.0035) };
    hand = cloth('hand', PIECE_VS, HAND_FS, at); hand.setParameter('uTone', tone); hand.setParameter('uFine', 0); hand.setParameter('uNear', 0);
    sewn.fluff = thread('fluff', tone.map((x, i) => (x + pale[i]) / 2), 0, 0, 1);
    for (const { r, mi, name } of all) {
      const who = r.entity.name;
      if (name === 'Eye felt') mi.material = eye; else if (name === 'Eye light') mi.material = glint; else if (name === 'Lash thread') mi.material = sewn.lash; else if (name === 'Brass') mi.material = sewn.wire; else if (who === 'Smile') mi.material = sewn.smile; else if (who === 'Mouth') mi.material = mouth; else if (who === 'Finger wool') mi.material = sewn.fluff; else if (name === 'Skin felt' && !mi.skinInstance) mi.material = hand;
    }
  }
  // ---- each frame: her bones, and how near she is ----
  const list = new Float32Array(16 * NB); let light = { up: null, dir: [-0.38, 0.86, 0.59], sky: [1, 1, 1], lamp: [0, 0, 0, 0] }, thick = -1;
  function step() {
    world.copy(entity.getWorldTransform()); inv.copy(world).invert();
    used.forEach((u, i) => { const tmp = pose[i]; tmp.mul2(inv, u.node.getWorldTransform()); tmp.mul2(tmp, u.ibp); tmp.mul2(tmp, u.back); list.set(tmp.data, i * 16); });
    const s = world.getScale().x, up = entity.up, d = light.dir, k = d[0] * up.x + d[1] * up.y + d[2] * up.z; let side = [d[0] - up.x * k, d[1] - up.y * k, d[2] - up.z * k]; const l = Math.hypot(...side) || 1; side = side.map(x => x / l * 0.51);
    const eyeAt = camera.getPosition(), h = (live?.bones[3] || entity.findByName('Head')).getPosition(), far = eyeAt.distance(h), px = 2 * far * Math.tan(camera.camera.fov * Math.PI / 360) / Math.max(1, gd.height), size = s * K;
    box = bounds(world, pose, px, size);
    const want = clamp(size * 2.6 / px / 620, 0.14, 1); if (Math.abs(want - thick) > 0.04) { thick = want; for (const f of furs) f.mi.instancingCount = Math.round(f.count * thick); set('uWide', 1.75 * Math.min(1.7, thick ** -0.5)); }
    set('uB[0]', list); set('uPx', px); set('uSize', size); set('uUp', [up.x, up.y, up.z]); set('uLight', light.held || [up.x * 0.86 + side[0], up.y * 0.86 + side[1], up.z * 0.86 + side[2]]); const m = light.sky.reduce((a, x) => a + Math.min(1, x), 0) / 3; set('uSky', light.sky.map((x, i) => m ** DUSK.dim * (Math.min(1, x) / Math.max(m, 0.01) * (1 - DUSK.warm) + LAMPLIT[i] * DUSK.warm))); set('uLamp', light.lamp);
  }
  const blush = k => { if (rose) set('uRose', k); }; blush(0);
  step();
  // Test room only. The seeded wool always grows in the same places. Reuse both buffers
  // and every bone, changing just the two colour streams and the matching sewn threads.
  function retint(bytes, next) {
    const { pale, deep } = threadColours(next), col = unpack(bytes).col;
    const dye = grow({ pos: F, nor: G, col, jnt: J8, wgt: W8, idx, flat, eyes, smile, pale, tone: next }, fibres);
    function paint(vb, index, colours) {
      const dst = new Uint8Array(vb.lock()), { offset, stride } = vb.format.elements[index];
      for (let i = 0, j = offset; i < colours.length; i += 4, j += stride) {
        dst[j] = colours[i]; dst[j+1] = colours[i+1]; dst[j+2] = colours[i+2]; dst[j+3] = colours[i+3];
      }
      vb.unlock();
    }
    paint(coat.mesh.vertexBuffer, 2, col);
    paint(each.vb, 3, dye.tone);
    set('uPale', pale);
    if (live) return;
    eye.setParameter('uDeep', deep);
    sewn.smile.setParameter('uTone', [0.50, 0.30, 0.225].map(x => x * deep));
    sewn.lash.setParameter('uTone', [0.36, 0.22, 0.165].map(x => x * deep));
    sewn.fluff.setParameter('uTone', next.map((x, i) => (x + pale[i]) / 2));
    hand.setParameter('uTone', next);
  }
  // their hands drawn back into the wrists, under mittens. The wool still grows in the same places, so the face doesn't change
  const tuck = HOST === 'web' ? hands => { for (const u of used) for (const wrist in hands) if (hands[wrist].includes(u.node.name)) { u.node = sk0.bones.find(b => b.name === wrist); u.ibp.setScale(1e-3, 1e-3, 1e-3); } } : null;
  return { step, blush, retint, tuck, get thread() { return thread; }, get coverage() { return { triangles: idx.length / 3, strands: fur.instancingCount }; },
    dispose() { each.vb.destroy(); for (const m of mats) m.destroy(); }, wear(season) { for (const k in worn) for (const e of worn[k]) e.enabled = k === season; return !!worn[season]; }, light(o) { light = { ...light, ...o }; }, parts: made, count: wool.count };
}

// What her skin is made of: its shape and bones, the blush baked into her picture, and which of her old short fibres lay on
// it. It takes a phone a while, so the game reads the answer from a file (experiments/felt-birdsong-skin/bake.py writes it).
const PARTS = { pos: Float32Array, nor: Float32Array, col: Uint8Array, jnt: Uint8Array, wgt: Uint8Array, idx: Uint16Array, bald: Uint8Array };
// plain: leave out the picture, for a head with a face painted on it, and lay on only this blush, from the character file
export function measureSkin(entity, tone = TONE, { plain = false, blush = [] } = {}) {
  // ---- her skin as the model holds it: shape, bones, and the blush baked into its picture ----
  const all = entity.findComponents('render').flatMap(r => r.meshInstances.map(mi => ({ mi, name: mi.material.name })));
  const stream = (mesh, sem, n) => { const a = []; const c = mesh.getVertexStream(sem, a); return { a, c, n }; };
  const pictures = new Map(), picture = t => { if (!pictures.has(t)) { const src = t.getSource(), w = 1024, c = document.createElement('canvas'); c.width = c.height = w; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(src, 0, 0, w, w); pictures.set(t, { w, d: g.getImageData(0, 0, w, w).data }); } return pictures.get(t); };
  const pos = [], nor = [], col = [], jnt = [], wgt = [], idx = [], used = [];
  const inv = new Mat4(); inv.copy(entity.getWorldTransform()).invert();
  const rest = [];                                      // where a bone puts the model's points while she stands as she was made
  for (const { mi, name } of all.filter(x => x.name === 'Skin felt' && x.mi.skinInstance)) {
    const mesh = mi.mesh, P = stream(mesh, SEMANTIC_POSITION, 3), N = stream(mesh, SEMANTIC_NORMAL, 3), U = stream(mesh, SEMANTIC_TEXCOORD0, 2), J = stream(mesh, SEMANTIC_BLENDINDICES, 4), W = stream(mesh, SEMANTIC_BLENDWEIGHT, 4), ix = []; mesh.getIndices(ix);
    const sk = mi.skinInstance, D = sk.skin.inverseBindPose, m = mi.material, tint = [m.diffuse.r, m.diffuse.g, m.diffuse.b], base = pos.length / 3, Q = picture(m.diffuseMap), O = m.aoMap && picture(m.aoMap), wmax = Math.max(...W.a.slice(0, 400));
    const boneAt = j => { let k = used.findIndex(u => u.node === sk.bones[j]); if (k < 0) { k = used.length; used.push({ node: sk.bones[j], name: sk.bones[j].name, ibp: [...D[j].data], back: null }); rest[k] = new Mat4().mul2(new Mat4().mul2(inv, sk.bones[j].getWorldTransform()), D[j]); used[k].back = [...rest[k].clone().invert().data]; } return k; };
    const p = new Vec3(), look = (X, u, w, ch) => { let s = 0, n = 0; for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) { const a = clamp(Math.floor(u * X.w) + x, 0, X.w - 1), b = clamp(Math.floor(w * X.w) + y, 0, X.w - 1); s += X.d[(b * X.w + a) * 4 + ch]; n++; } return s / n / 255; };
    for (let i = 0; i < P.c; i++) {
      const js = [0, 1, 2, 3].map(q => boneAt(W.a[i * 4 + q] > 0 ? J.a[i * 4 + q] : J.a[i * 4])); rest[js[0]].transformPoint(p.set(P.a[i * 3], P.a[i * 3 + 1], P.a[i * 3 + 2]), p); pos.push(p.x, p.y, p.z);
      rest[js[0]].transformVector(p.set(N.a[i * 3], N.a[i * 3 + 1], N.a[i * 3 + 2]), p).normalize(); nor.push(p.x, p.y, p.z);
      const u = U.a[i * 2], w = U.a[i * 2 + 1]; for (let q = 0; q < 3; q++) col.push(look(Q, u, w, q) * tint[q]); col.push(O ? look(O, u, w, 0) : 1);
      const sum = W.a[i * 4] + W.a[i * 4 + 1] + W.a[i * 4 + 2] + W.a[i * 4 + 3] || 1; for (let q = 0; q < 4; q++) { jnt.push(js[q]); wgt.push(Math.round(W.a[i * 4 + q] / sum * 255)); }
    }
    for (const i of ix) idx.push(i + base);
  }
  // The picture holds her old fibres, and stray colour where its pieces meet. So each point takes the middle colour of its
  // neighbours, and is then smoothed: what's left is only the blush, the nose and the soft shade under her hair.
  const n = pos.length / 3; soften(pos, nor, col, n);
  // her blush and nose keep their distance from the plain skin; the plain skin becomes the sheet's
  const mid = [0, 1, 2].map(q => { const a = []; for (let i = 0; i < n; i++) a.push(col[i * 4 + q]); a.sort((x, y) => x - y); return a[Math.floor(n * 0.5)]; });
  const seen = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { for (let q = 0; q < 3; q++) seen[i * 4 + q] = 255 * clamp(tone[q] * (plain ? 1 : col[i * 4 + q] / mid[q]), 0, 1); seen[i * 4 + 3] = 255 * col[i * 4 + 3]; }
  if (plain) for (const { at: [x, y, rx, ry], colour, both, strength = 1 } of blush) for (let i = 0; i < n; i++) if (nor[i * 3 + 2] > 0) { const k = strength * Math.exp(-1.2 * (((both ? Math.abs(pos[i * 3]) : pos[i * 3]) - x) ** 2 / rx ** 2 + (pos[i * 3 + 1] - y) ** 2 / ry ** 2)); for (let q = 0; q < 3; q++) seen[i * 4 + q] += (colour[q] - seen[i * 4 + q]) * k; }

  const grid = new Map(), cell = 0.03, key = (x, y, z) => Math.floor(x / cell) + ',' + Math.floor(y / cell) + ',' + Math.floor(z / cell);
  const put = (x, y, z, k) => { const g = key(x, y, z); let c = grid.get(g); if (!c) grid.set(g, c = []); c.push(x, y, z, k); };
  for (let i = 0; i < n; i++) put(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2], 1);
  const p = new Vec3(), points = mi => { const P = stream(mi.mesh, SEMANTIC_POSITION, 3), J = stream(mi.mesh, SEMANTIC_BLENDINDICES, 4), sk = mi.skinInstance, m = sk.bones.map((b, j) => new Mat4().mul2(new Mat4().mul2(inv, b.getWorldTransform()), sk.skin.inverseBindPose[j])); return { c: P.c, at: i => m[J.a[i * 4]].transformPoint(p.set(P.a[i * 3], P.a[i * 3 + 1], P.a[i * 3 + 2]), p) }; };
  for (const { mi, name } of all) if (mi.skinInstance && /yarn|Knit|Ribbing/.test(name) && !name.startsWith('Fuzz')) { const q = points(mi); for (let i = 0; i < q.c; i++) { const a = q.at(i); put(a.x, a.y, a.z, 0); } }
  const loose = all.find(x => x.name === 'Loose wool' && x.mi.skinInstance);
  let bald = new Uint8Array(0);
  if (loose) {
    const q = points(loose.mi);
    const onSkin = i => { const a = q.at(i); let best = 1e9, skin = 0; for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) { const c = grid.get(key(a.x + x * cell, a.y + y * cell, a.z + z * cell)); if (c) for (let k = 0; k < c.length; k += 4) { const d = (c[k] - a.x) ** 2 + (c[k + 1] - a.y) ** 2 + (c[k + 2] - a.z) ** 2; if (d < best) { best = d; skin = c[k + 3]; } } } return skin; };
    bald = new Uint8Array(Math.ceil(q.c / 5 / 8)); for (let r = 0; r * 5 < q.c; r++) if (onSkin(r * 5)) bald[r >> 3] |= 1 << (r & 7);
  }
  return { bones: used.map(({ name, ibp, back }) => ({ name, ibp, back })), pos: new Float32Array(pos), nor: new Float32Array(nor), col: seen, jnt: new Uint8Array(jnt), wgt: new Uint8Array(wgt), idx: new Uint16Array(idx), bald };
}
export function pack(skin) {
  const head = { bones: skin.bones, parts: {} }, bits = []; let at = 0; for (const k of [...Object.keys(PARTS), ...(skin.flat ? ['flat'] : [])]) { const a = skin[k], b = new Uint8Array(a.buffer, a.byteOffset, a.byteLength); head.parts[k] = [at, a.length]; const pad = (4 - b.length % 4) % 4; bits.push(b, new Uint8Array(pad)); at += b.length + pad; }
  let h = JSON.stringify(head); h += ' '.repeat((4 - h.length % 4) % 4); const out = new Uint8Array(4 + h.length + at); new DataView(out.buffer).setUint32(0, h.length, true); out.set(new TextEncoder().encode(h), 4); let o = 4 + h.length; for (const b of bits) { out.set(b, o); o += b.length; } return out;
}
// a hat: its shape, colours and how woolly each part is. perch: where Button's feet go, from her head bone
export function unpackHat(bytes) {
  const b = bytes.slice(), n = new DataView(b.buffer).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + n))), at = (k, T) => new T(b.buffer, 4 + n + h.parts[k][0], h.parts[k][1]);
  return { season: h.season, perch: h.perch, swing: h.swing, strands: h.strands, pos: Float32Array.from(at('pos', Uint16Array), x => h.lo + x * h.step), nor: Float32Array.from(at('nor', Int8Array), x => x / 127), col: at('col', Uint8Array), idx: at('idx', Uint16Array), wool: at('wool', Uint8Array) };
}
export function unpack(bytes) {
  const b = bytes.slice(), n = new DataView(b.buffer).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + n))), out = { bones: head.bones };
  for (const k in PARTS) { const [at, len] = head.parts[k]; out[k] = new PARTS[k](b.buffer, 4 + n + at, len); }
  if (head.parts.flat) out.flat = new Uint8Array(b.buffer, 4 + n + head.parts.flat[0], head.parts.flat[1]);   // where no fibre stands up: the scalp, so none comes through the hair on it
  return out;
}

// The same baked skin in another dye (build plan 2.3): only the colour changes, so the wool, cheeks, nose, shade and bones stay
// put, and the file passed in is left alone. from and to: the tone it was baked in and the one to wear. Every spot keeps its
// distance from the plain skin. Red baked as bright as it goes has lost its true value, which lay about halfway to the green's.
// On deeper skin the blush is lifted, so it glows as it does on the sheet (CH-10) instead of sinking into a shadow.
export function redye(bytes, from, to) {
  if (from.every((x, q) => x === to[q])) return bytes;
  const skin = unpack(bytes), c = skin.col, depth = 1 - Math.min(1, lum(to) / 0.70);
  for (let i = 0; i < c.length; i += 4) {
    const k = [0, 1, 2].map(q => c[i + q] / 255 / from[q]); if (c[i] === 255) k[0] = Math.max(k[0], (k[0] + k[1]) / 2);
    const rosy = k[0] ? clamp((0.96 - k[1] / k[0]) / 0.16, 0, 1) : 0, lift = 1 + 0.4 * depth * rosy;
    for (let q = 0; q < 3; q++) c[i + q] = Math.round(255 * clamp(to[q] * k[q] * lift, 0, 1));
  }
  return pack(skin);
}

function soften(pos, nor, col, n, reach = 0.022) {
  const grid = new Map(), key = (x, y, z) => x * 73856093 ^ y * 19349663 ^ z * 83492791, cellOf = i => [0, 1, 2].map(q => Math.floor(pos[i * 3 + q] / reach));
  for (let i = 0; i < n; i++) { const k = key(...cellOf(i)); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(i); }
  const near = Array.from({ length: n }, (_, i) => { const [a, b, c] = cellOf(i), r = []; for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) for (const j of grid.get(key(a + x, b + y, c + z)) || []) { const d = Math.hypot(pos[j * 3] - pos[i * 3], pos[j * 3 + 1] - pos[i * 3 + 1], pos[j * 3 + 2] - pos[i * 3 + 2]); if (d < reach && nor[i * 3] * nor[j * 3] + nor[i * 3 + 1] * nor[j * 3 + 1] + nor[i * 3 + 2] * nor[j * 3 + 2] > 0.2) r.push([j, 1 - d / reach]); } return r; });
  for (let pass = 0; pass < 3; pass++) { const was = col.slice(); for (let i = 0; i < n; i++) for (let q = 0; q < 4; q++) {
    if (!pass) { const a = near[i].map(([j]) => was[j * 4 + q]).sort((x, y) => x - y); col[i * 4 + q] = a[a.length >> 1]; } else { let s = 0, w = 0; for (const [j, k] of near[i]) { s += was[j * 4 + q] * k; w += k; } if (w) col[i * 4 + q] = s / w; } } }
}
// every fibre is rooted on the skin and carries that spot's bones with it, in random order, as on the hatchlings
// grows: how thickly each triangle grows it, for hats. Without tone, each fibre takes its paler self from the colour under it
function grow({ pos, nor, col, jnt, wgt, idx, flat, eyes, smile, pale, tone, grows }, count) {
  let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, T = idx.length / 3, sum = new Float32Array(T); let total = 0;
  for (let f = 0; f < T; f++) { const [a, b, c] = [0, 1, 2].map(k => idx[f * 3 + k] * 3), e = [0, 1, 2].map(k => pos[b + k] - pos[a + k]), q = [0, 1, 2].map(k => pos[c + k] - pos[a + k]); total += Math.hypot(e[1] * q[2] - e[2] * q[1], e[2] * q[0] - e[0] * q[2], e[0] * q[1] - e[1] * q[0]) * (grows ? grows[f] / 255 : 1); sum[f] = total; }
  const root = new Float32Array(count * 3), shape = new Float32Array(count * 4), way = new Int8Array(count * 4), lie = new Int8Array(count * 4), dye = new Uint8Array(count * 4), bone = new Uint8Array(count * 4), hold = new Uint8Array(count * 4), LEN = 0.105 * K; let n = 0;
  for (let tries = 0; n < count && tries < count * 3; tries++) {
    const r = rnd() * total; let lo = 0, hi = T - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (sum[m] < r) lo = m + 1; else hi = m; }
    let a = rnd(), b = rnd(); if (a + b > 1) { a = 1 - a; b = 1 - b; } const w = 1 - a - b, [i0, i1, i2] = [idx[lo * 3], idx[lo * 3 + 1], idx[lo * 3 + 2]], at = (q, s, j) => q[i0 * s + j] * w + q[i1 * s + j] * a + q[i2 * s + j] * b;
    const x = at(pos, 3, 0), y = at(pos, 3, 1), z = at(pos, 3, 2); let short = 1;
    const near = Math.min(...eyes.map(e => (z > 0 ? Math.hypot((x - e[0]) / 0.044, (y - e[1]) / 0.077) : 9))), lips = smile && z > 0 ? Math.hypot((x - smile[0]) / 0.075, (y - smile[1]) / 0.026) : 9; if (near < 1.02) continue;
    short = Math.min(1, 0.35 + 0.5 * Math.min(near - 1, lips * 0.8)) * (y < 1.1 || grows ? 0.7 : 1);                             // her hands are cropped closer, so they aren't fluffier than her knitting
    const rosy = tone ? clamp((tone[1] * 255 - at(col, 4, 1)) / 60, 0, 1) : 0, mute = 1 - 0.72 * rosy;     // quiet over the blush
    root[n * 3] = x; root[n * 3 + 1] = y; root[n * 3 + 2] = z; for (let j = 0; j < 3; j++) way[n * 4 + j] = at(nor, 3, j) * 127; way[n * 4 + 3] = at(col, 4, 3) / 255 * 127;
    const turn = rnd() * 6.283, q = rnd() * 2 - 1, s1 = Math.sqrt(1 - q * q); lie[n * 4] = s1 * Math.cos(turn) * 127; lie[n * 4 + 1] = s1 * Math.sin(turn) * 127; lie[n * 4 + 2] = q * 127; lie[n * 4 + 3] = rnd() * 127;
    const stray = rnd() < 0.03 && !flat?.[i0], luck = rnd(), k = (luck < 0.74 ? 0.25 + 0.6 * rnd() : 0) * mute, dark = luck > 0.94 ? 0.92 : 1; for (let j = 0; j < 3; j++) dye[n * 4 + j] = Math.min(255, (at(col, 4, j) * (1 - k) + (pale ? pale[j] * 255 : at(col, 4, j) * 0.62 + CREAM[j] * 0.38) * k) * dark); dye[n * 4 + 3] = 255;
    const big = w > a ? (w > b ? i0 : i2) : a > b ? i1 : i2; for (let j = 0; j < 4; j++) { bone[n * 4 + j] = jnt[big * 4 + j]; hold[n * 4 + j] = wgt[big * 4 + j]; }
    shape[n * 4] = (stray ? LEN * (1.1 + rnd() * 0.9) : LEN * (0.5 + rnd())) * short; shape[n * 4 + 1] = stray ? 0.10 + rnd() * 0.26 : 0.02 + rnd() * 0.10; shape[n * 4 + 2] = (rnd() - 0.5) * (stray ? 5 : 4.6); shape[n * 4 + 3] = rnd() * 6.283; n++;
  }
  return { count: n, root, shape, way, lie, tone: dye, bone, hold };
}
