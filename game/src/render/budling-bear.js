// The Bear Budling's cloth (CH-30), for the studio in felt.js. It is the felt bear's own (felt-bear.js) with the numbers Serena accepted for him
// in experiments/bear-budling, and two sewn leaves. Each row of OWN is one of the Hatchling's lines and what it is for him, so what differs can
// be read here, and the Hatchling's shaders can't move by mistake. (budling-bear.test.js fails if a row stops finding its line.)
import { bearCloth } from './felt-bear.js';
import { CREAM, curls, stitches, hung } from '../core/budling-bear.js';
import { v } from '../core/math.js';

const n = x => x.toFixed(4), SPAN = 'step(3.5,vZ)*step(vZ,4.5)';
export const OWN = [
  // his muzzle sits higher, and its lower half drops as his mouth opens
  ['smoothstep(1.50,1.24,p.y)', 'smoothstep(1.653,1.380,p.y)'], ['smoothstep(1.46,1.20,p.y)', 'smoothstep(1.611,1.338,p.y)'],
  // finer locks, drawn deeper; and the beans on the paw he raises are lined like his ears
  [`lin=${SPAN}`, `lin=max(${SPAN},step(10.5,vZ))`], ['mix(mix(.64,.95,max(lin,pom)),.80,muz)', 'mix(mix(.92,1.25,max(lin,pom)),.95,muz)'],
  ['mix(mix(1.30,1.0,lin),.32,muz);bump=mix(bump,.12,nose);', 'mix(mix(1.45,1.0,lin),.40,muz);bump=mix(bump,.12,nose);bump=mix(bump,.45,step(10.5,vZ));'],
  ['(vP.y-1.98)/.34', '(vP.y-2.210)/.32'], ['leg=step(8.5,vZ)', 'leg=step(8.5,vZ)*step(vZ,10.5)'], [/const vec3 CREAM=vec3\([^)]*\);/, `const vec3 CREAM=vec3(${CREAM.map(x => n(x / 255))});`],
  // smaller, darker eyes with a bigger light in them; and no eyebrows, unless he feels something strongly
  ['RAD=vec2(.108,.151)', 'RAD=vec2(.106,.142)'], ['vec3(.500,.295,.160)', 'vec3(.400,.225,.120)'], ['/vec2(.30,.235)', '/vec2(.35,.265)'],
  ['bu=uF[bi+1];', 'bu=uF[bi+1],BS=smoothstep(.30,.60,abs(bt));'], ['smoothstep(bh+.012,bh-.002,bd)*.35', 'smoothstep(bh+.012,bh-.002,bd)*.35*BS'], ['aa(bd-bh)', 'aa(bd-bh)*BS'],
  ['mix(.068,.168,sm1)', 'mix(.068,.152,sm1)'],
];
/** The Hatchling's shader with his own numbers in it. `hit` hears which rows were used */
export const own = (glsl, hit) => OWN.reduce((s, [was, now], i) => { const to = s.replace(was, () => now); if (to !== s) hit?.(i); return to; }, glsl);
// where the cream is: the twin of patchFor in core/budling-bear.js
const patch = ({ sole: [sx, sy, srx, sry], palm: [px, pz, prx, prz] }) => `float patchAt(float z,vec3 p,float ny){float ax=abs(p.x);if(z>.5&&z<1.5)return p.z<0.?1.:ax-(p.y>.90?.360*sqrt(max(0.,1.-pow((p.y-.90)/.36,2.))):.360*(1.-pow(min(1.,max(0.,.90-p.y)/.68),1.9)));
 if(z>9.5&&z<10.5)return p.z>.80?(length(vec2((ax-${n(sx)})/${n(srx)},(p.y-${n(sy)})/${n(sry)}))-1.)*.29:1.;if(z>8.5&&z<9.5)return ny<-.2&&p.y<.20?(length(vec2((ax-${n(px)})/${n(prx)},(p.z-${n(pz)})/${n(prz)}))-1.)*.14:1.;return 1.;}\n`;

// his buds: aSide is 0 on his own left and 1 on his right, and 2 more for the cream cord. uH stands each on his chest
const LEAF_VS = (VERT, skin, chest) => `attribute vec3 aPos;attribute vec3 aNor;attribute float aSide;\nuniform mat4 uH[2];\nvarying vec3 vP;varying vec3 vN;varying vec3 vW;varying float vSide;\n${VERT}${skin}
void main(){vP=aPos;vSide=aSide;mat4 H=uB[${chest}]*uH[int(mod(aSide,2.)+.5)];vN=mat3(matrix_model)*mat3(H)*aNor;vec4 w=matrix_model*(H*vec4(aPos,1.));vW=w.xyz;gl_Position=matrix_viewProjection*w;}`;
const LEAF_FS = AIR => `uniform sampler2D uTex;\nuniform vec3 view_position;\nuniform vec3 uLeafA;\nuniform vec3 uLeafB;\nvarying vec3 vP;varying vec3 vN;varying vec3 vW;varying float vSide;\n${AIR}
void main(){vec3 n=normalize(vN),v=normalize(view_position-vW),c;
 if(vSide>1.5)c=lit(vec3(.965,.890,.720)*(1.+(texture2D(uTex,vP.xy*3.).z-.5)*.25),n,1.,v);
 else{vec3 t=texture2D(uTex,vP.xy*1.35+.2).xyz-.5,u=texture2D(uTex,vP.xy*3.4).xyz-.5;n=normalize(n+vec3(t.x+u.x*.5,t.y+u.y*.5,0.)*.9);float w=length(vec2(vP.y/.235,(vP.x-.36)/.44));
  c=mix(uLeafA,uLeafB,step(.5,vSide))*(1.+(t.z*.55+u.z*.35));c=mix(c,c*vec3(.80,.74,.70),smoothstep(.55,1.05,w)*.55);c=lit(c,n,mix(.55,1.,smoothstep(.0,.22,vP.x)),v);}
 gl_FragColor=vec4(air(vW)*c,1.);}`;

export function budlingBearCloth(tools) {
  const his = bearCloth(tools), same = {};
  for (const k of ['AIR', 'chin', 'WOOL_FS', 'YARN_FS', 'SHADE_FS']) same[k] = own(his[k]);
  return { ...his, ...same, like: 'bear', wool: curls, yarn: stitches, start: { ...his.start, uCream: CREAM.map(x => x / 255) },
    COAT_VS: k => own(his.COAT_VS(k)), COAT_FS: P => own(his.COAT_FS(P)).replace(/float patchAt\([\s\S]*?return 1\.;\}\n/, () => patch(P.X)),
    face(P, kit) {
      const { set, shade, shape, draw, material } = kit, L = P.leaves, chest = P.bones.findIndex(b => b.name === 'chest'), at = P.bones[chest].rest;
      const wear = his.face(P, { ...kit, material: (name, vert, frag, ...rest) => material(name, own(vert), own(frag), ...rest) });
      set('uCream', CREAM.map((x, i) => Math.min(1, x / 255 * P.lean.belly[i])));
      const m = shape([['aPos', L.pos, 3], ['aNor', L.nor, 3], ['aSide', L.side, 1]], L.side.length, L.idx), felt = material('leaf', LEAF_VS(tools.VERT, tools.skin(P.bones.length), chest), LEAF_FS(his.AIR), m.at);
      L.colours.forEach((c, i) => felt.setParameter(i ? 'uLeafB' : 'uLeafA', c.map(x => x / 255))); draw('leaf', m.mesh, felt);
      const H = new Float32Array(32), stand = a => { L.hinge.forEach((h, i) => H.set(placing(v.add(at, h.at), hung(h, a[i])), i * 16)); set('uH[0]', H); }; stand([0.04, 0.04]);
      return more => {
        wear(more); if (more.buds) stand(more.buds);
        const N = more.nap || 0, W = more.walk || 0, k = 1 - (more.air || 0) * 0.12, root = more.shifts?.root || [0, 0, 0];
        shade.e.setLocalPosition(root[0] + N * 0.30, 0.03, root[2] + 0.10 - N * 0.10 - W * 0.10); shade.e.setLocalScale((1.62 + N * 0.34 - W * 0.30) * k, 1, (1.45 + N * 0.10 + W * 0.15) * k);
      };
    },
  };
}
const placing = (p, q) => { const [x, y, z] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(d => { const u = [q[0], q[1], q[2]], c = v.cross(u, d); return v.add(d, v.mul(v.add(v.mul(c, q[3]), v.cross(u, c)), 2)); }); return [...x, 0, ...y, 0, ...z, 0, ...p, 1]; };
