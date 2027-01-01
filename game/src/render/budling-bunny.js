// The Bunny Budling's cloth (CH-28), for the studio in felt.js: what Serena accepted in experiments/bunny-budling, in the garden's light. Her wool is laid
// down lock for lock like the Fox's, so they share one drawing of it, and this starts from his cloth (felt-fox.js) and changes what is hers: pearl wool and
// the warm light in it, rosy linings in her long ears, a soft pink nose, bigger eyes with no brows, and two leaf buds with cream veins.
import { NF } from '../core/budling-bunny-pose.js';
import { PINK, curls, cords, hung } from '../core/budling-bunny.js';
import { calmFace, facePatches, faceUniforms } from './felt-face.js';
import { changed, placing, budVert } from './budling-fox.js';
import { v } from '../core/math.js';

const f3 = a => `vec3(${a.map(x => x.toFixed(4)).join(',')})`;
const LIGHT = { dim: '.860,.765,.690', bright: '1.020,1.025,1.035', under: '.95,.885,.835', crease: '.66,.46,.36', rim: '1.,.900,.790', edge: '.20' };
const LOW = [['vec3(.74,.58,.40)', 'vec3(.82,.69,.58)']], JAW = [['smoothstep(.30,.75,p.z)', 'smoothstep(.95,1.25,p.z)'], ['smoothstep(1.50,1.24,p.y)', 'smoothstep(1.90,1.68,p.y)'], ['smoothstep(1.46,1.20,p.y)', 'smoothstep(1.86,1.62,p.y)']];
const without = (s, from, to) => { const a = s.indexOf(from), b = s.indexOf(to, a); if (a < 0 || b < 0) throw Error('The Hatchling’s cloth no longer says ' + from); return s.slice(0, a) + s.slice(b); };

export function budlingBunnyCloth({ VERT, skin, air }, small) {
  const AIR = air(LIGHT), lit = [[small.AIR, AIR]], eyes = [['vec2(.099,.150)', 'vec2(.112,.172)']], thread = [['vec3(.270,.140,.070)', 'vec3(.290,.170,.110)']], { drawn } = small;
  const COAT_FS = P => `uniform sampler2D uTex;\nuniform vec3 view_position;\nuniform vec3 uLean;\nuniform vec3 uBib;\nuniform vec3 uInner;\nuniform vec4 uRosy;\n${faceUniforms(NF)}varying vec3 vP;varying vec3 vN;varying vec3 vW;varying vec4 vC;varying float vZ;varying float vY;varying float vCut;varying vec3 m0;varying vec3 m1;varying vec3 m2;\n${AIR}vec3 low(float y){return mix(vec3(.82,.69,.58),vec3(1.),smoothstep(-.04,.40,y));}
void main(){vec3 n=normalize(vN),b=pow(abs(n),vec3(4.));b/=b.x+b.y+b.z;
 float nose=step(4.5,vZ)*step(vZ,5.5),ear=step(2.5,vZ)*step(vZ,3.5),lin=ear*step(vCut,0.),pom=step(1.5,vZ)*step(vZ,2.5)+step(5.5,vZ)*step(vZ,7.5);
 float sc=mix(mix(.92,1.25,lin),1.10,pom),bump=mix(mix(.92,.55,lin),.85,pom);bump=mix(bump,.10,nose);vec3 dk=mix(mix(vec3(.885,.775,.665),vec3(.88,.70,.66),lin),vec3(.92,.84,.76),pom);
 vec3 q=vP*sc;vec3 tx=texture2D(uTex,q.zy).xyz,ty=texture2D(uTex,q.xz+.37).xyz,tz=texture2D(uTex,q.xy+.71).xyz;
 vec3 g=(vec3(0.,tx.y-.5,tx.x-.5)*b.x+vec3(ty.x-.5,0.,ty.y-.5)*b.y+vec3(tz.x-.5,tz.y-.5,0.)*b.z)*2.;
 vec3 q2=q*3.1+.13;float h2=(texture2D(uTex,q2.zy).z*b.x+texture2D(uTex,q2.xz).z*b.y+texture2D(uTex,q2.xy).z*b.z)-.5;
 float h=(tx.z*b.x+ty.z*b.y+tz.z*b.z)-.47;
 float face=vZ<.5?exp(-pow(vP.x/.75,2.)-pow((vP.y-2.1)/.45,2.))*smoothstep(.6,1.,vP.z):0.;vec3 nn=normalize(n+(g-n*dot(g,n))*bump*(1.-.50*face));vec3 c=vC.rgb;
 // the rosy lining of each ear, wherever the model says so, with the other person's colour in it
 float pink=ear*smoothstep(.010,-.010,vCut-h*.04);c=mix(c,${f3(PINK.map(x => x / 255))}*uInner*mix(.95,1.03,smoothstep(.0,-.12,vCut)),pink);
 float k=(h+h2*.30)*(1.-.88*nose)*(1.-.45*face),am=.60;
 if(vZ<.5){vec3 e=(vec3(abs(vP.x),vP.yz)-${f3([P.X.blush[0], P.X.blush[1], 1.02])})/vec3(.215,.175,.9);float bl=exp(-dot(e,e)*1.25)*smoothstep(.35,.75,vP.z);k*=1.-.35*bl;c=mix(c,vec3(.965,.560,.510),bl*(.78+.20*uF[17]));c=mix(c,uRosy.rgb,bl*uRosy.a);}
 c=k<0.?mix(c,c*dk,smoothstep(.0,.30,-k)*am*1.45):mix(c,mix(c,mix(vec3(1.,.955,.900)*mix(vec3(1.),uLean,.6),vec3(1.,.800,.760)*mix(vec3(1.),uInner,.85),pink),.55),smoothstep(.0,.36,k)*am*1.1);
 vec3 wn=normalize(mat3(m0,m1,m2)*nn),v=normalize(view_position-vW);c=lit(c,wn,vC.a,v)*low(vY);
 c+=nose*vec3(.26,.22,.20)*pow(max(0.,dot(wn,normalize(uLight+uUp*.04))),14.);
 gl_FragColor=vec4(air(vW)*c,1.);}`;
  const EYE_FS = without(changed(drawn.EYE_FS, [...lit, ...eyes, ...thread, ['vec3(.52,.27,.10)', 'vec3(.62,.40,.28)']]), ' // the eyebrow', ' if(o.a<.004)');
  const MOUTH_FS = without(changed(drawn.MOUTH_FS, [...lit, ...eyes, ...thread, ['vU-vec2(sh,-.030)', 'vU/1.05-vec2(sh,.006)'], ['vec3(.500,.200,.110)', 'vec3(.560,.250,.190)'], ['vec3(.940,.500,.360)', 'vec3(.945,.560,.500)'], ['sm1),.085)', 'sm1),.075)']]), ' // the tip of his tongue', ' float a=1.-');
  const LEAF_FS = H => `uniform sampler2D uTex;\nuniform vec3 view_position;\nuniform vec3 uLeafA;\nuniform vec3 uLeafB;\nvarying vec2 vV;varying vec3 vP;varying vec3 vN;varying vec3 vW;varying float vSide;\n${AIR}
void main(){vec3 n=normalize(vN);float an=atan(vP.z,vP.x);vec2 m=vec2(an*.42,vP.y*1.0);vec3 t=texture2D(uTex,m).xyz-.5,u=texture2D(uTex,m*2.7).xyz-.5;
 n=normalize(n+vec3(t.x+u.x*.5,t.y+u.y*.5,0.)*.50);float y=vP.y/${H.toFixed(3)},r=length(vP.xz);vec3 c=mix(uLeafA,uLeafB,step(.5,vSide))*(1.+t.z*.34+u.z*.26);c=mix(c,c*vec3(.86,.66,.52),smoothstep(.34,.0,y)*.55);c=mix(c,min(vec3(1.),c*1.10+.04),smoothstep(.45,1.,y)*.5);
 float ar=abs(vV.x),on=step(vV.x,5.),side=abs(fract((vV.y-ar*1.0)/.150)-.5)*.150,rib=1.-smoothstep(.012,.017,ar),vn=(1.-smoothstep(.008,.013,side))*smoothstep(.004,.010,ar)*smoothstep(.150,.140,ar)*smoothstep(.16,.20,vV.y)*smoothstep(.70,.62,vV.y);c=mix(c,vec3(1.,.930,.835),on*max(rib,vn*.95)*smoothstep(.05,.10,vV.y)*smoothstep(.79,.72,vV.y));
 float in_=smoothstep(.10,.19,r+.10*smoothstep(.55,1.,y)),ao=mix(.50,1.,in_)*mix(.70,1.,smoothstep(.0,.25,y));gl_FragColor=vec4(air(vW)*lit(c,n,ao,normalize(view_position-vW)),1.);}`;

  return {
    like: 'fox', AIR, bends: small.bends, wool: curls, yarn: cords, WOOL_FS: small.WOOL_FS, COAT_FS, COAT_VS: k => changed(small.COAT_VS(k), JAW), chin: changed(small.chin, JAW),
    WOOL_VS: k => changed(small.WOOL_VS(k), [...lit, ...LOW, ['*uWide*uSize', '*uWide*uSize*.914'], ['vec3(1.,.820,.560)*uLean', 'vec3(1.,.930,.840)*mix(vec3(1.),uLean,.6)'], ['*.20*smoothstep(.45,.95,iN.w)', '*.22*smoothstep(.45,.95,iN.w)']]),
    YARN_VS: small.YARN_VS, YARN_FS: changed(small.YARN_FS, [...lit, ['vec3(.93,.70,.44)', 'vec3(.93,.76,.66)']]), SHADE_FS: changed(small.SHADE_FS, [['vec3(.38,.26,.18)', 'vec3(.40,.29,.25)']]),
    start: { uAir: 0, uLean: [1, 1, 1], uBib: [1, 1, 1], uInner: [1, 1, 1], uRosy: [0, 0, 0, 0] },
    face(P, kit) {
      const { set, shade, shape, draw, material } = kit, L = P.leaves, calm = calmFace(NF), k = P.bones.length;
      facePatches(P, kit, { vert: changed(drawn.FACE_VS(k, P.bones.findIndex(b => b.name === 'head')), [...JAW, ...eyes]), eye: EYE_FS, mouth: MOUTH_FS });
      const m = shape([['aPos', L.pos, 3], ['aNor', L.nor, 3], ['aUv', L.uv, 2], ['aSide', L.side, 1]], L.side.length, L.idx), bud = material('leaves', budVert(k, L, { VERT, skin }), LEAF_FS(L.H), m.at);
      L.colours.forEach((c, i) => bud.setParameter(i ? 'uLeafB' : 'uLeafA', c.map(x => x / 255))); draw('leaves', m.mesh, bud);
      set('uLean', P.lean.base); set('uBib', P.lean.belly); set('uInner', P.lean.inner); set('uRosy', P.rosy ? [...P.rosy.colour, P.rosy.by] : [0, 0, 0, 0]);
      const H = new Float32Array(32), stand = (a, back = [0, 0]) => { L.hinge.forEach((h, i) => { const [q, by, size] = hung(h, a[i], back[i]); H.set(placing(v.add(h.rest, by), q, size), i * 16); }); set('uH[0]', H); }; stand([0, 0]);
      return more => {
        set('uF[0]', more.face ? Float32Array.from(more.face) : calm); set('uAir', more.air || 0); if (more.buds) stand(more.buds, more.folds);
        const N = more.nap || 0, W = more.walk || 0, s = 1 - (more.air || 0) * 0.12, root = more.shifts?.root || [0, 0, 0];
        shade.e.setLocalPosition(root[0], 0.03, root[2] + 0.02 + N * 0.06); shade.e.setLocalScale((1.62 + N * 0.45 - W * 0.10) * s, 1, (1.72 + N * 0.20 + W * 0.12) * s);
      };
    },
  };
}
