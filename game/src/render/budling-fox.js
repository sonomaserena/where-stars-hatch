// The Fox Budling's cloth (CH-34), for the studio in felt.js: what Serena accepted in experiments/fox-budling, in the garden's light. He wears his own
// Hatchling's curls and is lit as he was, so this starts from that cloth (felt-fox.js) and changes only what a year has changed: where things sit on a
// taller fox, ears that are one felt with a cream lining, plain pads, two brow stitches he always wears, and two feather buds.
import { NF } from '../core/budling-fox-pose.js';
import { CREAM, TIP, COCOA, curls, cords, hung } from '../core/budling-fox.js';
import { CREAM as WAS, TIP as WAS_TIP, COCOA as WAS_COCOA } from '../core/felt-fox.js';
import { calmFace, facePatches } from './felt-face.js';
import { v } from '../core/math.js';

const n = x => x.toFixed(4), f3 = a => `vec3(${a.map(n).join()})`, felt = a => `vec3(${a.map(x => (x / 255).toFixed(4)).join(',')})`;
// each change, as [what the Hatchling's says, what his says]. If the Hatchling's ever stops saying it, this stops the game rather than drawing him wrong
export const changed = (glsl, list) => list.reduce((s, [a, b]) => { if (!s.includes(a)) throw Error('The Hatchling’s cloth no longer says ' + a); return s.split(a).join(b); }, glsl);
const JAW = [['smoothstep(1.50,1.24,p.y)', 'smoothstep(1.84,1.60,p.y)'], ['smoothstep(1.46,1.20,p.y)', 'smoothstep(1.80,1.55,p.y)']];

export function budlingFoxCloth({ VERT, skin }, small) {
  const { AIR, drawn } = small;
  const COAT_FS = P => changed(small.COAT_FS({ X: { blush: [P.X.blush[0], P.X.blush[1]] } }), [
    [felt(WAS), felt(CREAM)], [felt(WAS_TIP), felt(TIP)], [felt(WAS_COCOA), felt(COCOA)],
    ['uniform vec3 uBib;', 'uniform vec3 uBib;\nuniform vec3 uInner;'],
    ['lin=step(3.5,vZ)*step(vZ,4.5),leg=step(8.5,vZ),', 'ear=step(2.5,vZ)*step(vZ,3.5),lin=ear*step(vCut,0.),leg=step(8.5,vZ)*step(vZ,10.5),pad=step(10.5,vZ),'],
    ['bump=mix(bump,.12,nose);', 'bump=mix(bump,.12,nose);bump=mix(bump,.35,pad);'], ['(vP.y-1.62)/.40', '(vP.y-2.0)/.40'], ['smoothstep(1.42,1.08,vP.y)', 'smoothstep(1.72,1.36,vP.y)'],
    ['c=mix(c,two,cream);', 'two*=mix(vec3(1.),uInner,ear);c=mix(c,two,cream);'],   // the other person's colour warms his ear linings
    ['(1.-.88*nose)*', '(1.-.88*nose)*(1.-.5*pad)*'], ['0.6200))/vec3(.200,.150,.9)', '.58))/vec3(.215,.165,.9)'], ['smoothstep(1.50,1.12,vP.y)', 'smoothstep(1.80,1.40,vP.y)']]);
  const FACE_VS = (k, head) => changed(drawn.FACE_VS(k, head), JAW);
  // two little stitches over his eyes, always there: a worried or a cross feeling only tilts them, and sinks them toward the eye
  const EYE_FS = changed(drawn.EYE_FS, [['vec2(-.01,.330)', 'vec2(-.005,.385-.085*bu)'],
    ['float bw=.088,bx=clamp(b.x,-bw,bw),by=.020*(1.-bx*bx/(bw*bw))+bt*bx*.62,bs=bt*.62-.040*bx/(bw*bw),', 'float bw=mix(.040,.066,abs(bu)),bx=clamp(b.x,-bw,bw),bs=bt*.62-.22*(1.-min(1.,abs(bt)*2.)),by=.012*(1.-bx*bx/(bw*bw))+bs*bx,'],
    ['bh=.0098*(1.-.40*smoothstep(.45,1.,abs(bx)/bw))', 'bh=.0125*(1.-.55*smoothstep(.2,1.,abs(bx)/bw))'], ['bd)*.35*bu)', 'bd)*.35)'], ['vec3(.640,.285,.095)', 'vec3(.700,.285,.085)'], ['aa(bd-bh)*bu)', 'aa(bd-bh))']]);
  const MOUTH_FS = changed(drawn.MOUTH_FS, [['vU-vec2(sh,-.030)', 'vU/1.16-vec2(sh,-.020)'], ['sm1),.085)', 'sm1),.075)']]);

  const LEAF_VS = (k, L) => budVert(k, L, { VERT, skin });
  const LEAF_FS = H => `uniform sampler2D uTex;\nuniform vec3 view_position;\nuniform vec3 uLeafA;\nuniform vec3 uLeafB;\nvarying vec2 vV;varying vec3 vP;varying vec3 vN;varying vec3 vW;varying float vSide;\n${AIR}
void main(){vec3 n=normalize(vN);float an=atan(vP.z,vP.x);vec2 m=vec2(an*.42,vP.y*1.0);vec3 t=texture2D(uTex,m).xyz-.5,u=texture2D(uTex,m*2.7).xyz-.5;
 n=normalize(n+vec3(t.x+u.x*.5,t.y+u.y*.5,0.)*.50);float y=vP.y/${H.toFixed(3)},r=length(vP.xz);vec3 c=mix(uLeafA,uLeafB,step(.5,vSide))*(1.+t.z*.34+u.z*.26);c=mix(c,c*vec3(.86,.66,.52),smoothstep(.34,.0,y)*.55);c=mix(c,min(vec3(1.),c*1.10+.04),smoothstep(.45,1.,y)*.5);
 float ar=abs(vV.x),on=step(vV.x,5.),side=abs(fract((vV.y-ar*1.1)/.105)-.5)*.105,rib=1.-smoothstep(.004,.011,ar),vn=(1.-smoothstep(.003,.010,side))*smoothstep(.012,.02,ar)*smoothstep(.16,.07,ar);c*=1.-on*max(rib*.32,vn*.22)*vec3(.45,1.,1.1)*smoothstep(.06,.14,vV.y);
 float in_=smoothstep(.10,.19,r+.10*smoothstep(.55,1.,y)),ao=mix(.50,1.,in_)*mix(.70,1.,smoothstep(.0,.25,y));gl_FragColor=vec4(air(vW)*lit(c,n,ao,normalize(view_position-vW)),1.);}`;

  return {
    ...small, like: 'fox', wool: curls, yarn: cords, COAT_FS, COAT_VS: k => changed(small.COAT_VS(k), JAW), chin: changed(small.chin, JAW), start: { ...small.start, uInner: [1, 1, 1] },
    face(P, kit) {
      const { set, shade, shape, draw, material } = kit, L = P.leaves, calm = calmFace(NF), k = P.bones.length;
      facePatches(P, kit, { vert: FACE_VS(k, P.bones.findIndex(b => b.name === 'head')), eye: EYE_FS, mouth: MOUTH_FS });
      const m = shape([['aPos', L.pos, 3], ['aNor', L.nor, 3], ['aUv', L.uv, 2], ['aSide', L.side, 1]], L.side.length, L.idx), bud = material('feathers', LEAF_VS(k, L), LEAF_FS(L.H), m.at);
      L.colours.forEach((c, i) => bud.setParameter(i ? 'uLeafB' : 'uLeafA', c.map(x => x / 255))); draw('feathers', m.mesh, bud);
      set('uLean', P.lean.base); set('uBib', P.lean.belly); set('uInner', P.lean.inner); set('uRosy', P.rosy ? [...P.rosy.colour, P.rosy.by] : [0, 0, 0, 0]);
      const H = new Float32Array(32), stand = (a, back = [0, 0]) => { L.hinge.forEach((h, i) => { const [q, by, size] = hung(h, a[i], back[i]); H.set(placing(v.add(h.rest, by), q, size), i * 16); }); set('uH[0]', H); }; stand([0, 0]);
      return more => {
        set('uF[0]', more.face ? Float32Array.from(more.face) : calm); set('uAir', more.air || 0); if (more.buds) stand(more.buds, more.folds);
        const N = more.nap || 0, W = more.walk || 0, s = 1 - (more.air || 0) * 0.12;
        shade.e.setLocalPosition(N * 0.25, 0.03, -0.30 + N * 0.20 - W * 0.05); shade.e.setLocalScale((1.45 + N * 0.30 - W * 0.15) * s, 1, (1.65 + N * 0.05 + W * 0.25) * s);
      };
    },
  };
}
// a turn, a stretch and a place, as the shader's matrix. What hangs here was made where the buds meet his back, so its place is measured from his own middle
export const placing = (p, q, s) => { const [x, y, z] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map((d, i) => { const u = [q[0], q[1], q[2]], c = v.cross(u, d); return v.mul(v.add(d, v.mul(v.add(v.mul(c, q[3]), v.cross(u, c)), 2)), s[i]); }); return [...x, 0, ...y, 0, ...z, 0, ...p, 1]; };
// A pair of buds: aSide is 0 on his own left and 1 on his right. uH stands each on its hinge, turned with his chest; then it's moved to wherever the felt it's
// sewn to has gone (seat: how much of each bone that felt follows). aUv is measured from the rib down the middle of a feather, for its veins
export const budVert = (k, { hinge, chest }, { VERT, skin }) => `attribute vec3 aPos;attribute vec3 aNor;attribute vec2 aUv;attribute float aSide;\nuniform mat4 uH[2];\nvarying vec2 vV;varying vec3 vP;varying vec3 vN;varying vec3 vW;varying float vSide;\n${VERT}${skin(k)}
vec3 sewn(float s){${hinge.map((h, i) => `vec4 r${i}=vec4(${h.rest.map(n).join()},1.);vec3 d${i}=(${h.seat.map(([j, w]) => `uB[${j}]*r${i}*${n(w)}`).join('+')}-uB[${chest}]*r${i}*${n(h.seat.reduce((a, [, w]) => a + w, 0))}).xyz;`).join('')}return s<.5?d0:d1;}
void main(){vV=aUv;vP=aPos;vSide=aSide;mat4 H=uB[${chest}]*uH[int(aSide+.5)];vN=mat3(matrix_model)*mat3(H)*aNor;vec4 w=matrix_model*vec4((H*vec4(aPos,1.)).xyz+sewn(aSide),1.);vW=w.xyz;gl_Position=matrix_viewProjection*w;}`;
