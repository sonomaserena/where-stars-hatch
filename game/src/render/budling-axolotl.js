// The Axolotl Budling's cloth (CH-32), for the studio in felt.js: the shaders Serena accepted in experiments/axolotl-budling, given the garden's light.
// He wears the Hatchling's own wool and is lit as she is. What's his: velvet laid finer, a pearl front, pads left plain, a drawn face, and two lily
// buds that ride the felt they're sewn to.
import { NF } from '../core/budling-axolotl-pose.js';
import { BIB, velvet, cords, hung } from '../core/budling-axolotl.js';
import { FACE_KIT, calmFace, facePatches, faceUniforms } from './felt-face.js';
import { v } from '../core/math.js';

const n = x => x.toFixed(4), f3 = a => `vec3(${a.map(n).join()})`, GLOW = 'normalize(uLight-uUp*.04)';
// in the water there's no ground for him to settle on, so the place his felt flattens drops away under him
const afloat = glsl => glsl.replace('float f=.012;', 'float f=uFloor;').replace('smoothstep(-.02,.03,sp.y)', 'smoothstep(-.02,.03,sp.y-uFloor+.012)');

export function budlingAxolotlCloth({ VERT, skin: bones, AIR, WOOL_VS, SHADE_FS }) {
  const skin = k => 'uniform float uFloor;\n' + afloat(bones(k)), FACE_U = faceUniforms(NF);
  const COAT_VS = k => `attribute vec3 aPos;attribute vec3 aNor;attribute vec4 aCol;attribute vec4 aJ;attribute vec4 aW;attribute float aZ;
varying vec3 vP;varying vec3 vN;varying vec3 vW;varying vec4 vC;varying float vZ;varying vec3 m0;varying vec3 m1;varying vec3 m2;\n${VERT}${skin(k)}
void main(){vP=aPos;vN=aNor;vC=aCol;vZ=aZ;mat4 S=skin(aJ,aW);mat3 M=mat3(matrix_model)*mat3(S);m0=M[0];m1=M[1];m2=M[2];vec4 w=matrix_model*vec4(rest((S*vec4(aPos,1.)).xyz),1.);vW=w.xyz;gl_Position=matrix_viewProjection*w;}`;
  const COAT_FS = ({ X }) => `uniform sampler2D uTex;\nuniform vec3 view_position;\nuniform vec3 uBib;\nuniform vec4 uRosy;\n${FACE_U}varying vec3 vP;varying vec3 vN;varying vec3 vW;varying vec4 vC;varying float vZ;varying vec3 m0;varying vec3 m1;varying vec3 m2;\n${AIR}
void main(){vec3 n=normalize(vN),b=pow(abs(n),vec3(4.));b/=b.x+b.y+b.z;
 float petal=step(1.5,vZ)*step(vZ,5.5),pad=step(10.5,vZ),sc=mix(.80,.86,petal),lump=mix(.50,.58,petal),bump=mix(.74,.25,pad);vec3 dk=mix(vec3(.90,.68,.62),vec3(.82,.56,.60),petal);
 vec3 q=vP*sc;vec3 tx=texture2D(uTex,q.zy).xyz,ty=texture2D(uTex,q.xz+.37).xyz,tz=texture2D(uTex,q.xy+.71).xyz;
 vec3 g=(vec3(0.,tx.y-.5,tx.x-.5)*b.x+vec3(ty.x-.5,0.,ty.y-.5)*b.y+vec3(tz.x-.5,tz.y-.5,0.)*b.z)*2.;
 vec3 q2=q*2.7+.13;float h2=(texture2D(uTex,q2.zy).z*b.x+texture2D(uTex,q2.xz).z*b.y+texture2D(uTex,q2.xy).z*b.z)-.5;
 vec3 q3=q*.42+.51;vec3 lx=texture2D(uTex,q3.zy,2.5).xyz,ly=texture2D(uTex,q3.xz,2.5).xyz,lz=texture2D(uTex,q3.xy,2.5).xyz;
 g+=(vec3(0.,lx.y-.5,lx.x-.5)*b.x+vec3(ly.x-.5,0.,ly.y-.5)*b.y+vec3(lz.x-.5,lz.y-.5,0.)*b.z)*3.;
 float h=((tx.z*b.x+ty.z*b.y+tz.z*b.z)-.5)*.95+h2*.30+((lx.z*b.x+ly.z*b.y+lz.z*b.z)-.5)*lump;
 vec3 nn=normalize(n+(g-n*dot(g,n))*bump);vec3 c=vC.rgb;float k=h*(1.-.6*pad),am=.50;
 // (the twin of patchAt in core/budling-axolotl.js)
 if(vZ>.5&&vZ<1.5&&vP.z>.05){float d=abs(vP.x)-(.13+.28*pow(clamp((vP.y-.02)/1.,0.,1.),.8)),cr=smoothstep(.016,-.016,d-h*.05);c=mix(c,uBib*mix(1.,.94,smoothstep(.6,.1,vP.y)),cr);dk=mix(dk,vec3(.94,.84,.76),cr);}
 if(vZ<.5){vec3 e=(vec3(abs(vP.x),vP.yz)-${f3([X.blush[0], X.blush[1], 0.60])})/vec3(.25,.19,.7);float bl=exp(-dot(e,e)*1.1)*smoothstep(.05,.35,vP.z);c=mix(c,mix(vec3(.960,.420,.480),uRosy.rgb,uRosy.a),bl*min(1.,uF[17]*.62+uRosy.a*.55));}
 c=k<0.?mix(c,c*dk,clamp(-k*3.2,0.,1.)*am*1.5):mix(c,mix(c,vec3(1.,.93,.90),.62),clamp(k*2.6,0.,1.)*am);
 gl_FragColor=vec4(air(vW)*lit(c,normalize(mat3(m0,m1,m2)*nn),vC.a,normalize(view_position-vW)),1.);}`;
  const YARN_VS = k => `attribute vec3 aPos;attribute vec3 aNor;attribute vec4 aCol;attribute vec4 aJ;attribute vec4 aW;attribute vec4 aT;
varying vec4 vC;varying vec2 vT;varying vec3 vN;varying vec3 vW;varying vec3 vR;\n${VERT}${skin(k)}
void main(){vR=aPos;vC=aCol;vT=aT.xy;mat4 S=skin(aJ,aW);vN=mat3(matrix_model)*mat3(S)*aNor;vec4 w=matrix_model*vec4(rest((S*vec4(aPos,1.)).xyz),1.);vW=w.xyz;gl_Position=matrix_viewProjection*w;}`;
  const YARN_FS = `uniform sampler2D uTex;\nuniform vec3 view_position;\nvarying vec4 vC;varying vec2 vT;varying vec3 vN;varying vec3 vW;varying vec3 vR;\n${AIR}
void main(){float s=.5+.5*sin(vT.x*6.2832);vec3 t=texture2D(uTex,vR.xy*1.5+vR.z*.7).xyz-.5;float wl=(t.z*.24+t.x*.20)*(1.-.75*smoothstep(0.,.4,vT.y));vec3 n=normalize(vN),v=normalize(view_position-vW);vec3 c=lit(vC.rgb*(1.+wl*vec3(.8,1.,1.25))*mix(vec3(vC.a+.05,vC.a,vC.a-.03),vec3(1.03),s),n,1.,v);
 float sh=smoothstep(.4,1.,vT.y);c=mix(c,c*vec3(.93,.70,.44),sh*smoothstep(.35,-.55,dot(n,uUp))*.8);c+=sh*vec3(.16,.17,.17)*pow(max(0.,dot(n,${GLOW})),6.);gl_FragColor=vec4(air(vW)*c,1.);}`;

  // the patches: uE is +1 on his left eye, -1 on his right, 0 at his mouth. Drawn a hair nearer, so the lumps in his felt never poke through
  const FACE_VS = (k, head) => `attribute vec3 aPos;attribute vec3 aNor;attribute vec2 aUv;\nuniform float uE;\nuniform float uSize;\n${FACE_U}varying vec2 vU;varying vec3 vW;\n${VERT}${skin(k)}
void main(){vU=aUv;vec3 q=aPos+aNor*.012;if(uE!=0.){float cl=uE>0.?max(uF[0],uF[1]):max(uF[5],uF[6]);vec2 r=aUv/(vec2(.141,.189)*1.15);q+=aNor*.046*(1.-smoothstep(.4,1.,cl))*sqrt(max(0.,1.-dot(r,r)));}
 vec4 w=matrix_model*uB[${head}]*vec4(q,1.);vW=w.xyz;vec4 near=matrix_viewProjection*vec4(vW+normalize(view_position-vW)*.05*uSize,1.);gl_Position=matrix_viewProjection*w;gl_Position.z=near.z/near.w*gl_Position.w;}`;
  const FACE = `uniform sampler2D uTex;\nuniform float uE;\n${FACE_U}varying vec2 vU;varying vec3 vW;\n${AIR}${FACE_KIT}const vec3 THREAD=vec3(.300,.135,.095);const vec2 RAD=vec2(.106,.142);\n`;
  const EYE_FS = `${FACE}float F(int i){return uE>0.?uF[i]:uF[i+5];}
void main(){float top=F(0),bot=F(1),tilt=F(2),line=F(3),sz=F(4);vec2 vUU=vU/1.33;vec2 r=RAD*sz,p=vUU/r;float x=p.x,cl=max(top,bot),low=smoothstep(.3,1.,bot),bend=mix(-.30,.30,smoothstep(.72,1.,top));bend=mix(bend,-.09,line);
 float yT=mix(mix(1.3,-.30,top)+x*x*bend,.22-.42*x*x,low)+tilt*x,yB=mix(-1.4,.09-.44*x*x,bot);yB=mix(yB,yT,smoothstep(.62,1.,top));
 float e=(length(p)-1.)*min(r.x,r.y),in_=max(e,max((p.y-yT)*r.y*.85,(yB-p.y)*r.y*.85)),open=1.-smoothstep(.78,1.,cl);vec4 o=vec4(0.);
 // a dark brown eye, warmer toward the bottom, with one soft light near the top
 float w=texture2D(uTex,vU*2.1+.2).z-.5;float R=length(p);
 vec3 c=mix(vec3(.400,.225,.120),vec3(.235,.128,.062),smoothstep(-.80,.25,p.y+.35*abs(x)));c*=1.+w*.22;c=mix(c,vec3(.150,.074,.034),smoothstep(.70,.95,R)*.90);
 vec2 s=vec2(uE*vUU.x,vUU.y)/r,h=(s-vec2(.06,.48))/vec2(.35,.265);float hr=length(h);c=mix(c,vec3(.62,.46,.36),smoothstep(1.55,.60,hr)*.55*smoothstep(.75,.45,cl));c=mix(c,vec3(1.,.965,.915),smoothstep(1.0,.62,hr)*smoothstep(.75,.45,cl));
 o=lay(o,vec3(.52,.27,.10),smoothstep(.030,.0,in_)*.38*open*(1.-cl));   // it sinks into the wool a little
 o=lay(o,c,aa(in_)*open);
 // the lid, a line of thread
 float on=max(smoothstep(.50,.85,cl),line),hl=mix(.95,1.24,smoothstep(.5,1.,cl))+line*.22,xc=clamp(x,-hl,hl);
 float yy=mix(mix(1.3,-.30,top)+xc*xc*bend,.22-.42*xc*xc,low)+tilt*xc,sl=(2.*xc*mix(bend,-.42,low)+tilt)*r.y/r.x,d=length(vec2((x-xc)*r.x,(p.y-yy)*r.y/sqrt(1.+sl*sl)));
 float th=mix(mix(.0125,.0160,smoothstep(.5,1.,cl)),.0195,line)*(1.-.45*smoothstep(.55,1.,abs(xc)/hl))*sqrt(sz);
 vec3 tc=THREAD*(.95+.10*sin((vU.x+vU.y)*240.))*mix(.85,1.30,smoothstep(-th,th,(p.y-yy)*r.y));o=lay(o,tc,aa(d-th)*on);
 if(o.a<.004)discard;gl_FragColor=vec4(o.rgb*air(vW),o.a);}`;
  const MOUTH_FS = `${FACE}float bow(float u){return -.060*pow(max(0.,sin(3.14159*min(u,.985)*.92+.22)),.85);}   // two soft scoops, hooked up at the ends
float line(float x,float cu,float sq,float sm,float W){float u=clamp(sqrt(x*x/(W*W)+.010),0.,1.);float a=mix(.012-.058*u*u,bow(u),clamp(cu*.5+.5,0.,1.));a=mix(a,-.028+.020*sin(x*52.+.9),sq);return a+sm*(x*.30+.018);}
void main(){float open=uF[10],wide=uF[11],cu=uF[12],oo=uF[13],sq=uF[14],sh=uF[15],tall=uF[16],sm=uF[18];vec2 p=vU/1.40-vec2(sh,0.);
 float sm1=clamp(cu*.5+.5,0.,1.),W=mix(.068,.152,sm1)*wide;W=mix(W,.092,sq);vec4 o=vec4(0.);
 float xc=clamp(p.x,-W,W),f=line(xc,cu,sq,sm,W),e=.002,sl=(line(min(xc+e,W),cu,sq,sm,W)-line(max(xc-e,-W),cu,sq,sm,W))/(2.*e),d=length(vec2(p.x-xc,(p.y-f)/sqrt(1.+min(sl*sl,2.2))));
 float th=.0118,g=texture2D(uTex,vU*2.3).z-.5;vec3 deep=vec3(.520,.150,.130),tong=vec3(.955,.470,.430);
 // an open mouth hangs from the smile
 float wo=W*.90,D=.06+.190*open,yb=-D*pow(max(0.,1.-p.x*p.x/(wo*wo)),.42),m=max(max(p.y-f,(yb-p.y)*.75),abs(p.x)-wo)+(1.-smoothstep(.02,.12,open))*.05;
 // or it's a soft round o, tall for a yawn
 vec2 R0=vec2(.042+.112*tall,.056+.076*tall),q=(p-vec2(0.,-.052-.066*tall))/max(R0*smoothstep(0.,.9,oo),vec2(1e-3));float mo=(length(q)-1.)*R0.x*smoothstep(0.,.5,oo)+(1.-smoothstep(.05,.15,oo))*.05;
 float mm=min(m,mo),big=step(.5,oo),lowT=mix(-D,-.052-.066*tall-R0.y*.95,big),tr=mix(wo*.78,R0.x*.90,big);vec2 tq=(p-vec2(0.,lowT+.005))/vec2(tr,mix(D*.64,R0.y*.85,big));
 vec3 c=mix(deep*(1.+g*.4),tong*(1.+g*.25),aa((length(tq)-1.)*.05));c*=mix(.74,1.,smoothstep(0.,-.045,p.y-f));o=lay(o,c,aa(mm));o=lay(o,THREAD,aa(abs(mm)-.0060)*step(mm,.03));
 float a=1.-smoothstep(.15,.6,oo),t=th*(1.-.25*smoothstep(.7,1.,abs(xc)/W));vec3 tc=THREAD*(.95+.12*sin((vU.x-vU.y*.8)*180.));o=lay(o,tc,aa(d-t)*a);
 if(o.a<.004)discard;gl_FragColor=vec4(o.rgb*air(vW),o.a);}`;

  // his buds: aSide is 0 on his own left and 1 on his right, and 2 more for gold. uH stands each on its hinge, turned with his chest; then it's moved to
  // wherever the felt it's sewn to has gone (seat: how much of each bone that felt follows)
  const LEAF_VS = (k, { hinge, chest }) => `attribute vec3 aPos;attribute vec3 aNor;attribute float aSide;\nuniform mat4 uH[2];\nvarying vec3 vP;varying vec3 vN;varying vec3 vW;varying float vSide;\n${VERT}${skin(k)}
vec3 sewn(float s){${hinge.map((h, i) => `vec4 r${i}=vec4(${h.rest.map(n).join()},1.);vec3 d${i}=(${h.seat.map(([j, w]) => `uB[${j}]*r${i}*${n(w)}`).join('+')}-uB[${chest}]*r${i}).xyz;`).join('')}return s<.5?d0:d1;}
void main(){vP=aPos;vSide=aSide;float s=mod(aSide,2.);mat4 H=uB[${chest}]*uH[int(s+.5)];vN=mat3(matrix_model)*mat3(H)*aNor;vec4 w=matrix_model*vec4((H*vec4(aPos,1.)).xyz+sewn(s),1.);vW=w.xyz;gl_Position=matrix_viewProjection*w;}`;
  const LEAF_FS = H => `uniform sampler2D uTex;\nuniform vec3 view_position;\nuniform vec3 uLeafA;\nuniform vec3 uLeafB;\nvarying vec3 vP;varying vec3 vN;varying vec3 vW;varying float vSide;\n${AIR}
void main(){vec3 n=normalize(vN),v=normalize(view_position-vW),c;
 if(vSide>1.5){c=lit(vec3(.980,.800,.470),n,1.,v);c+=vec3(.14,.13,.10)*pow(max(0.,dot(n,${GLOW})),6.);}
 else{float an=atan(vP.z,vP.x);vec2 m=vec2(an*.55,vP.y*1.1);vec3 t=texture2D(uTex,m).xyz-.5,u=texture2D(uTex,m*2.9).xyz-.5;n=normalize(n+vec3(t.x+u.x*.5,t.y+u.y*.5,0.)*.45);
  float pet=abs(fract(an*8./6.28318+.5)-.5)*2.,y=vP.y/${n(H)};c=mix(uLeafA,uLeafB,step(.5,vSide))*(1.+t.z*.42+u.z*.30);c=mix(c,c*vec3(.72,.68,.70),smoothstep(.80,1.,pet)*smoothstep(1.,.5,y)*.75);c=mix(c,min(vec3(1.),c*1.16+.05),smoothstep(.55,1.,y)*.55);c=lit(c,n,mix(.55,1.,smoothstep(.0,.35,y)),v);}
 gl_FragColor=vec4(air(vW)*c,1.);}`;

  return { AIR, like: 'axolotl', wool: velvet, yarn: cords, COAT_VS, COAT_FS, WOOL_VS: k => 'uniform float uFloor;\n' + afloat(WOOL_VS(k)), YARN_VS, YARN_FS, SHADE_FS, start: { uAir: 0, uFloor: 0.012, uRosy: [1, 1, 1, 0], uBib: BIB.map(x => x / 255) },
    face(P, kit) {
      const { set, shade, shape, draw, material } = kit, L = P.leaves, calm = calmFace(NF), k = P.bones.length;
      facePatches(P, kit, { vert: FACE_VS(k, P.bones.findIndex(b => b.name === 'head')), eye: EYE_FS, mouth: MOUTH_FS });
      const m = shape([['aPos', L.pos, 3], ['aNor', L.nor, 3], ['aSide', L.side, 1]], L.side.length, L.idx), felt = material('buds', LEAF_VS(k, L), LEAF_FS(L.H), m.at);
      L.colours.forEach((c, i) => felt.setParameter(i ? 'uLeafB' : 'uLeafA', c.map(x => x / 255))); draw('buds', m.mesh, felt);
      set('uBib', P.turned(BIB, 'belly').map(x => x / 255)); if (P.blush) set('uRosy', [...P.blush.c, P.blush.k]);
      const H = new Float32Array(32), stand = a => { L.hinge.forEach((h, i) => { const [q, up, size] = hung(h, a[i]); H.set(placing(v.add(h.rest, [0, up, 0]), q, size), i * 16); }); set('uH[0]', H); }; stand([0, 0]);
      return more => {
        set('uF[0]', more.face ? Float32Array.from(more.face) : calm); if (more.buds) stand(more.buds);
        const N = more.nap || 0, W = more.walk || 0, wet = more.wet || 0; set('uFloor', 0.012 - wet * 3); shade.e.enabled = wet < 0.5;
        shade.e.setLocalPosition(N * 0.25, 0.03, -0.30 + N * 0.45); shade.e.setLocalScale(1.60 + N * 0.30 - W * 0.15, 1, 1.50 + N * 0.05 + W * 0.05);
      };
    },
  };
}
// a turn, a stretch and a place, as the shader's matrix. What hangs here was made where the buds meet his back, so its place is measured from his own middle
const placing = (p, q, s) => { const [x, y, z] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map((d, i) => { const u = [q[0], q[1], q[2]], c = v.cross(u, d); return v.mul(v.add(d, v.mul(v.add(v.mul(c, q[3]), v.cross(u, c)), 2)), s[i]); }); return [...x, 0, ...y, 0, ...z, 0, ...p, 1]; };
