// Draws the felt companions. The studio at the end is shared: the skeleton, the garden's light and how thickly the
// wool is drawn. The cloth in this file is the axolotl's (src/core/felt.js, D-075), in the shaders Serena approved in
// experiments/felt-axolotl; the bunny's is in felt-bunny.js (D-079), the bear's in felt-bear.js (D-095) and the fox's in felt-fox.js (D-096). PlayCanvas's own materials aren't used, so the
// camera's filmic colour doesn't touch them: felt is painted as it is seen, then dimmed and tinted by the garden's light.
import { Entity, Mesh, MeshInstance, ShaderMaterial, VertexBuffer, VertexFormat, IndexBuffer, BoundingBox, Texture, Mat4, Quat, Vec3,
  SEMANTIC_POSITION, SEMANTIC_ATTR1, SEMANTIC_ATTR2, SEMANTIC_ATTR3, SEMANTIC_ATTR4, SEMANTIC_ATTR5, SEMANTIC_ATTR6, SEMANTIC_ATTR7, SEMANTIC_ATTR8,
  TYPE_FLOAT32, TYPE_INT8, TYPE_UINT8, INDEXFORMAT_UINT16, INDEXFORMAT_UINT32, BUFFER_STATIC, PRIMITIVE_TRIANGLES, PIXELFORMAT_RGBA8, ADDRESS_REPEAT,
  FILTER_LINEAR, FILTER_LINEAR_MIPMAP_LINEAR, BLEND_NORMAL, CULLFACE_NONE } from 'playcanvas';
import { NF, wool, yarn } from '../core/felt.js';
import { bunnyCloth } from './felt-bunny.js';
import { bearCloth } from './felt-bear.js';
import { budlingBearCloth } from './budling-bear.js';
import { budlingAxolotlCloth } from './budling-axolotl.js';
import { budlingFoxCloth } from './budling-fox.js';
import { budlingBunnyCloth } from './budling-bunny.js';
import { foxCloth } from './felt-fox.js';
import { buttonCloth } from './felt-button.js';
import { frogCloth } from './felt-frog.js';
import { feltJam } from './marmalade.js';
import { FACE_KIT, calmFace, facePatches, faceUniforms } from './felt-face.js';

// matted wool: curly strands drawn over and over, then read back as height and slope
const drawn = new Map();   // drawing it takes a phone a moment, so each is drawn once
export function woolTile(S, draw, height) {
  const steps = paintTile(S, draw, height);
  let step;
  do { step = steps.next(); } while (!step.done);
  return step.value;
}

function* paintTile(S, draw = strands, height = slopes) {
  const kept = drawn.get(draw); if (kept?.S === S) return kept.d;
  let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d',{willReadFrequently:true});
  g.fillStyle='rgb(128,128,128)';g.fillRect(0,0,S,S);g.lineCap='round';
  const wrap=(x,y,r,f)=>{for(const a of[-S,0,S])for(const b of[-S,0,S])if(x+a>-r&&x+a<S+r&&y+b>-r&&y+b<S+r){g.save();g.translate(x+a,y+b);f();g.restore()}};
  const steps = draw(g,S,rnd,wrap);
  if (steps) yield* steps;
  const d=g.getImageData(0,0,S,S).data;height(d,S);
  const out = new Uint8Array(d.buffer.slice(0)); drawn.set(draw, { S, d: out }); return out;}
function slopes(d,S){
  const h=new Float32Array(S*S);for(let i=0;i<S*S;i++)h[i]=d[i*4]/255;
  const m=S-1;for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x;
    const dx=h[y*S+((x+2)&m)]-h[y*S+((x-2)&m)]+h[y*S+((x+1)&m)]-h[y*S+((x-1)&m)],dy=h[((y+2)&m)*S+x]-h[((y-2)&m)*S+x]+h[((y+1)&m)*S+x]-h[((y-1)&m)*S+x];
    d[i*4]=128-dx*110;d[i*4+1]=128-dy*110;d[i*4+2]=h[i]*255;d[i*4+3]=255}}
function strands(g,S,rnd,wrap){
  for(let i=0;i<420;i++){const r=26+rnd()*60,x=rnd()*S,y=rnd()*S,l=rnd()<.5?70:190,a=.10+rnd()*.12;
    wrap(x,y,r,()=>{const q=g.createRadialGradient(0,0,0,0,0,r);q.addColorStop(0,`rgba(${l},${l},${l},${a})`);q.addColorStop(1,`rgba(${l},${l},${l},0)`);g.fillStyle=q;g.fillRect(-r,-r,2*r,2*r)})}
  for(let i=0;i<9500;i++){const x=rnd()*S,y=rnd()*S,L=22+rnd()*rnd()*120;let an=rnd()*6.283;const k=(rnd()-.5)*.55,n=7,st=L/n;
    const light=rnd()<.30+.4*i/9500,l=light?205+rnd()*50:28+rnd()*60,a=(light?.22:.17)+rnd()*.25,w=.9+rnd()*2;
    const pts=[[0,0]];let px=0,py=0;for(let j=0;j<n;j++){an+=k+(rnd()-.5)*.5;px+=Math.cos(an)*st;py+=Math.sin(an)*st;pts.push([px,py])}
    wrap(x,y,L,()=>{g.strokeStyle=`rgba(${l|0},${l|0},${l|0},${a})`;g.lineWidth=w;g.beginPath();g.moveTo(0,0);for(let j=1;j<n;j++){const p=pts[j],q=pts[j+1];g.quadraticCurveTo(p[0],p[1],(p[0]+q[0])/2,(p[1]+q[1])/2)}g.stroke()})}
}
export const VERT = `uniform mat4 matrix_model;\nuniform mat4 matrix_viewProjection;\nuniform vec3 view_position;\n`;
// how one cloth takes the light: its shaded and lit sides, its underside, its creases and the glow round its edge
export const air = ({ dim, bright, under, crease, rim, edge }) => `uniform vec3 uUp;\nuniform vec3 uLight;\nuniform vec3 uSky;\nuniform vec4 uLamp;\n
vec3 air(vec3 w) { float d = distance(w, uLamp.xyz); return min(uSky + vec3(.32, .20, .09) * uLamp.w * (1. - smoothstep(.5, 2.6, d)), vec3(1.06)); }
vec3 lit(vec3 c, vec3 n, float ao, vec3 v) {
  float w=.5+.5*dot(n,uLight), nu=dot(n,uUp); w=w*w*(3.-2.*w);
  float under=smoothstep(.2,-.9,nu);
  c*=mix(vec3(${dim}),vec3(${bright}),w);
  c*=mix(vec3(1.),vec3(${under}),under);
  float a=clamp(ao,0.,1.); a=mix(a,1.,.10);
  c*=mix(vec3(${crease}),vec3(1.),smoothstep(0.,1.,pow(a,.72)));
  float rim=pow(1.-clamp(dot(n,v),0.,1.),2.6);
  c=mix(c,vec3(${rim}),rim*${edge}*smoothstep(-.7,.5,nu)*a);
  return c;}
`;
const AIR = air({ dim: '.87,.79,.77', bright: '1.045,1.045,1.045', under: '.95,.90,.885', crease: '.60,.36,.345', rim: '1.,.90,.865', edge: '.30' });
const skin = n => `uniform mat4 uB[${n}];\nmat4 skin(vec4 j,vec4 w){return uB[int(j.x+.5)]*w.x+uB[int(j.y+.5)]*w.y+uB[int(j.z+.5)]*w.z+uB[int(j.w+.5)]*w.w;}
vec3 rest(vec3 p){float f=.012;return p.y<f?vec3(p.x*(1.+(f-p.y)*.10),f-.004*smoothstep(0.,-.5,p.y),p.z):p;}\n`;   // soft felt flattens where it meets the ground
const FACE_U = faceUniforms(NF);
const COAT_VS = n => `attribute vec3 aPos;attribute vec3 aNor;attribute vec4 aCol;attribute vec4 aJ;attribute vec4 aW;attribute float aZ;
varying vec3 vP;varying vec3 vN;varying vec3 vW;varying vec4 vC;varying float vZ;varying vec3 m0;varying vec3 m1;varying vec3 m2;\n${VERT}${skin(n)}
void main(){vP=aPos;vN=aNor;vC=aCol;vZ=step(2.5,aZ);mat4 S=skin(aJ,aW);mat3 M=mat3(matrix_model)*mat3(S);m0=M[0];m1=M[1];m2=M[2];vec4 w=matrix_model*vec4(rest((S*vec4(aPos,1.)).xyz),1.);vW=w.xyz;gl_Position=matrix_viewProjection*w;}`;
const COAT_FS = `uniform sampler2D uTex;\nuniform vec3 view_position;\n${FACE_U}varying vec3 vP;varying vec3 vN;varying vec3 vW;varying vec4 vC;varying float vZ;varying vec3 m0;varying vec3 m1;varying vec3 m2;\n${AIR}
void main(){vec3 n=normalize(vN),b=pow(abs(n),vec3(4.));b/=b.x+b.y+b.z;
 float sc=mix(.64,.66,vZ),lump=mix(.55,1.1,vZ),bump=mix(.95,1.1,vZ);vec3 dk=mix(vec3(.86,.62,.58),vec3(.74,.48,.50),vZ);
 vec3 q=vP*sc;vec3 tx=texture2D(uTex,q.zy).xyz,ty=texture2D(uTex,q.xz+.37).xyz,tz=texture2D(uTex,q.xy+.71).xyz;
 vec3 g=(vec3(0.,tx.y-.5,tx.x-.5)*b.x+vec3(ty.x-.5,0.,ty.y-.5)*b.y+vec3(tz.x-.5,tz.y-.5,0.)*b.z)*2.;
 vec3 q2=q*2.7+.13;float h2=(texture2D(uTex,q2.zy).z*b.x+texture2D(uTex,q2.xz).z*b.y+texture2D(uTex,q2.xy).z*b.z)-.5;
 vec3 q3=q*.42+.51;vec3 lx=texture2D(uTex,q3.zy,2.5).xyz,ly=texture2D(uTex,q3.xz,2.5).xyz,lz=texture2D(uTex,q3.xy,2.5).xyz;
 g+=(vec3(0.,lx.y-.5,lx.x-.5)*b.x+vec3(ly.x-.5,0.,ly.y-.5)*b.y+vec3(lz.x-.5,lz.y-.5,0.)*b.z)*6.;
 float h=((tx.z*b.x+ty.z*b.y+tz.z*b.z)-.5)*.95+h2*.30+((lx.z*b.x+ly.z*b.y+lz.z*b.z)-.5)*lump;
 vec3 nn=normalize(n+(g-n*dot(g,n))*bump);vec3 c=vC.rgb;float k=h,am=.61;
 if(vZ<.5&&vP.y>.95){vec3 e=(vec3(abs(vP.x),vP.yz)-vec3(.735,1.285,1.05))/vec3(.27,.20,.6);c=mix(c,vec3(.930,.470,.560),exp(-dot(e,e)*1.1)*uF[17]*.62);}
 c=k<0.?mix(c,c*dk,clamp(-k*3.2,0.,1.)*am*1.7):mix(c,mix(c,vec3(1.,.93,.90),.62),clamp(k*2.6,0.,1.)*am);
 gl_FragColor=vec4(air(vW)*lit(c,normalize(mat3(m0,m1,m2)*nn),vC.a,normalize(view_position-vW)),1.);}`;
const WOOL_VS = n => `attribute vec3 aPos;attribute vec3 iP;attribute vec4 iN;attribute vec4 iT;attribute vec4 iC;attribute vec4 iS;attribute vec4 iJ;attribute vec4 iW;
uniform float uPx;uniform float uWide;uniform float uSize;varying vec4 vC;\n${VERT}${AIR}${skin(n)}
void main(){float t=aPos.x;vec3 N=normalize(iN.xyz),T=normalize(iT.xyz-N*dot(iT.xyz,N)),Bn=cross(N,T);float L=iS.x*1.135,lift=iS.y,ph=iS.w,a=iS.z*t*1.2;vec3 D=T*cos(a)+Bn*sin(a);
 vec3 p=iP+D*L*t*(1.-.18*t)+N*(lift*L*sin(t*2.4)+.003)+Bn*sin(t*7.+ph)*L*.09+N*sin(t*9.+ph*2.)*L*.035*lift;vec3 q=D+Bn*cos(t*7.+ph)*.5;
 mat4 S=skin(iJ,iW);mat3 M=mat3(matrix_model)*mat3(S);vec3 sp=(S*vec4(p,1.)).xyz;vec4 w=matrix_model*vec4(rest(sp),1.);vec3 v=normalize(view_position-w.xyz),side=normalize(cross(normalize(M*q),v)+1e-5);
 float wd=(iT.w*.0052+.0022)*uWide*uSize,mn=uPx*.55,al=min(1.,wd/mn);wd=max(wd,mn);w.xyz+=side*aPos.y*wd*.5*(1.-.55*t*t);
 vec3 c=lit(iC.rgb,normalize(M*normalize(N+D*.15)),mix(iN.w,1.,.65*t),v);float face=dot(normalize(M*N),v);
 c=mix(c,vec3(1.,.93,.895),smoothstep(.45,-.1,face)*.40*smoothstep(.45,.95,iN.w));
 vC=vec4(c*air(w.xyz),al*(.20+.42*fract(ph*3.7))*smoothstep(0.,.08,t)*smoothstep(1.,.72,t)*mix(.45,1.,smoothstep(.0,.35,face))*smoothstep(-.4,.0,face)*smoothstep(-.02,.03,sp.y));
 gl_Position=matrix_viewProjection*w;}`;
const WOOL_FS = `varying vec4 vC;void main(){gl_FragColor=vC;}`;
const YARN_VS = n => `attribute vec3 aPos;attribute vec3 aNor;attribute vec4 aCol;attribute vec4 aJ;attribute vec4 aW;attribute vec4 aT;
varying vec4 vC;varying float vT;varying vec3 vN;varying vec3 vW;\n${VERT}${skin(n)}
void main(){vC=aCol;vT=aT.x;mat4 S=skin(aJ,aW);vN=mat3(matrix_model)*mat3(S)*aNor;vec4 w=matrix_model*vec4(rest((S*vec4(aPos,1.)).xyz),1.);vW=w.xyz;gl_Position=matrix_viewProjection*w;}`;
const YARN_FS = `uniform vec3 view_position;\nvarying vec4 vC;varying float vT;varying vec3 vN;varying vec3 vW;\n${AIR}
void main(){float s=.5+.5*sin(vT*6.2832);gl_FragColor=vec4(air(vW)*lit(vC.rgb*mix(vec3(vC.a+.08,vC.a,vC.a-.02),vec3(1.04),s),normalize(vN),1.,normalize(view_position-vW)),1.);}`;
// Her face, as accepted on the test page. Drawn a hair nearer than it is, so the lumps in her felt never poke through.
const FACE_VS = (n, head) => `attribute vec3 aPos;attribute vec3 aNor;attribute vec2 aUv;attribute float aSag;\nuniform float uE;\nuniform float uSize;\n${FACE_U}varying vec2 vU;varying vec3 vW;\n${VERT}${skin(n)}
void main(){vU=aUv;vec3 q=aPos+aNor*.012;if(uE!=0.){float cl=uE>0.?max(uF[0],uF[1]):max(uF[5],uF[6]),r=length(aUv/vec2(.165,.215));vec3 N=normalize(vec3(uE*.37,.17,.91));q+=N*(1.-smoothstep(.4,1.,cl))*(min(aSag,.05)*smoothstep(1.35,1.,r)+.060*sqrt(max(0.,1.-r*r)));}
 vec4 w=matrix_model*vec4(rest((uB[${head}]*vec4(q,1.)).xyz),1.);vW=w.xyz;vec4 near=matrix_viewProjection*vec4(vW+normalize(view_position-vW)*.06*uSize,1.);gl_Position=matrix_viewProjection*w;gl_Position.z=near.z/near.w*gl_Position.w;}`;
const FACE = `uniform sampler2D uTex;\nuniform float uE;\n${FACE_U}varying vec2 vU;varying vec3 vW;\n${AIR}${FACE_KIT}const vec2 RAD=vec2(.165,.215);\n`;
const EYE_FS = `${FACE}float F(int i){return uE>0.?uF[i]:uF[i+5];}
// the brown felt button she already had: threads round a low centre, and two soft lights
vec3 button(vec2 p,float cl){float r=length(p);vec2 d=p-vec2(-.05,-.22);float an=atan(d.y,d.x);float th=.5+.5*sin(an*46.+texture2D(uTex,p*.3).z*9.);
 float w=texture2D(uTex,p*.16+.2).z,w2=texture2D(uTex,vec2(p.x*.5,p.y*.09)+.6).z;
 vec3 c=mix(vec3(.215,.120,.080),vec3(.54,.385,.30),clamp(.46+(w-.5)*3.0+(th-.5)*.26+(w2-.5)*1.1,0.,1.));
 c=mix(c,vec3(.185,.095,.075),smoothstep(.80,.97,r)*.75);c*=mix(.80,1.16,smoothstep(-.9,.9,p.y));
 vec2 h=(p-vec2(-.02,.50))/vec2(.27,.205);float hr=length(h)*(1.+.035*sin(atan(h.y,h.x)*13.));vec3 hl=mix(vec3(.93,.80,.80),vec3(.99,.92,.91),texture2D(uTex,p*.3).z);
 c=mix(c,hl,smoothstep(1.06,.90,hr)*smoothstep(.80,.55,cl));vec2 h2=(p-vec2(.30,-.42))/vec2(.13,.10);c=mix(c,hl,smoothstep(1.1,.8,length(h2))*.85*smoothstep(.80,.55,cl));
 return mix(c,vec3(.60,.38,.30),smoothstep(.35,.95,-p.y-.15*abs(p.x))*.35);}
void main(){float top=F(0),bot=F(1),tilt=F(2),brow=F(3),sz=F(4);vec2 r=RAD*sz,p=vU/r;float x=p.x,cl=max(top,bot),low=smoothstep(.3,1.,bot),bend=mix(-.30,.26,max(smoothstep(.72,1.,top),brow*.55));
 float yT=mix(mix(1.3,-.36,top)+x*x*bend,.16-.40*x*x,low)+tilt*x,yB=mix(-1.4,.02-.42*x*x,bot);yB=mix(yB,yT,smoothstep(.62,1.,top));
 float e=(length(p)-1.)*min(r.x,r.y),in_=max(e,max((p.y-yT)*r.y*.85,(yB-p.y)*r.y*.85)),open=1.-smoothstep(.78,1.,cl);vec4 o=vec4(0.);
 o=lay(o,button(vec2(uE*p.x,p.y),cl),aa(in_)*open);
 // the lid's edge, a soft roll of the same brown felt; a brow is the same roll, drawn longer
 float on=max(smoothstep(.50,.88,cl),brow),hl=mix(.95,1.10,smoothstep(.5,1.,cl))+brow*.26,xc=clamp(x,-hl,hl);
 float yy=mix(mix(1.3,-.36,top)+xc*xc*bend,.16-.40*xc*xc,low)+tilt*xc,sl=(2.*xc*mix(bend,-.40,low)+tilt)*r.y/r.x,d=length(vec2((x-xc)*r.x,(p.y-yy)*r.y/sqrt(1.+sl*sl)));
 float k=abs(xc)/hl,th=mix(.0235,.0170,brow)*mix(sqrt(max(0.,1.-k*k*.93)),1.-.45*smoothstep(.55,1.,k),brow);
 vec3 tc=mix(vec3(.300,.180,.130),vec3(.47,.32,.24),clamp(.40+(texture2D(uTex,vU*1.3+.2).z-.5)*2.4,0.,1.))*mix(.80,1.18,smoothstep(-th,th,(p.y-yy)*r.y));
 o=lay(o,tc,aa(d-th)*on);if(o.a<.004)discard;gl_FragColor=vec4(o.rgb*air(vW),o.a);}`;
const MOUTH_FS = `${FACE}float bow(float u){u=sqrt(u*u+.0035);return .018-.042*pow(sin(3.14159*min(u,.86)/.95),.55)+max(u-.86,0.)*.07;}   // her small w, as it was sewn
float line(float x,float cu,float sq,float sm,float W){float u=clamp(abs(x)/W,0.,1.2),s=clamp(x/W,-1.,1.);float a=mix(.020-.060*u*u,bow(u)*mix(1.,1.25,step(.12,W)),clamp(cu*.5+.5,0.,1.));a=mix(a,-.012+.023*sin(x*44.+.9),sq);return mix(a,-.020+.034*s+.030*s*s,sm);}
void main(){float open=uF[10],wide=uF[11],cu=uF[12],oo=uF[13],sq=uF[14],sh=uF[15],tall=uF[16],sm=uF[18];vec2 p=vU-vec2(sh,-.018);
 float W=mix(.085,.108,clamp(cu*.5+.5,0.,1.))*wide;W=mix(W,.100,max(sq,sm));vec4 o=vec4(0.);
 float xc=clamp(p.x,-W,W),f=line(xc,cu,sq,sm,W),e=.002,sl=(line(xc+e,cu,sq,sm,W)-line(xc-e,cu,sq,sm,W))/(2.*e),d=length(vec2(p.x-xc,(p.y-f)/sqrt(1.+min(sl*sl,4.))));
 float th=.0135;vec3 deep=vec3(.46,.155,.150),tong=vec3(.930,.500,.480);
 float wo=W*.93,D=.055+.27*open,yb=-D*pow(max(0.,1.-p.x*p.x/(wo*wo)),.47),m=max(max(p.y-line(p.x,cu,sq,sm,W),(yb-p.y)*.75),abs(p.x)-wo)+(1.-smoothstep(.02,.12,open))*.05;
 vec2 R0=vec2(.052+.062*tall,.066+.100*tall),q=(p-vec2(0.,-.050-.105*tall))/max(R0*smoothstep(0.,.9,oo),vec2(1e-3));float mo=(length(q)-1.)*R0.x*smoothstep(0.,.5,oo)+(1.-smoothstep(.05,.15,oo))*.05;
 float mm=min(m,mo),g=texture2D(uTex,vU*2.3).z-.5,big=step(.5,oo),lowT=mix(-D,-.050-.105*tall-R0.y*.95,big),tr=mix(wo*.80,R0.x*.92,big);vec2 tq=(p-vec2(0.,lowT+.005))/vec2(tr,mix(D*.46,R0.y*.80,big));
 vec3 c=mix(deep*(1.+g*.5),tong*(1.+g*.35),aa((length(tq)-1.)*.05));c*=mix(.72,1.,smoothstep(0.,-.045,p.y-f));o=lay(o,c,aa(mm));
 vec3 YARN=vec3(.369,.227,.180);o=lay(o,YARN,aa(abs(mm)-.0080)*step(mm,.03));
 float a=1.-smoothstep(.15,.6,oo),t=th*(1.-.30*smoothstep(.75,1.,abs(xc)/W));vec3 tc=YARN*(.90+.22*sin((vU.x-vU.y*.8)*210.))*mix(.80,1.22,smoothstep(-t,t,p.y-f));o=lay(o,tc,aa(d-t)*a);
 if(o.a<.004)discard;gl_FragColor=vec4(o.rgb*air(vW),o.a);}`;
function axolotlFace(P, kit) {
  const { set, shade } = kit, calm = calmFace(NF); facePatches(P, kit, { vert: FACE_VS(P.bones.length, P.bones.findIndex(b => b.name === 'head')), eye: EYE_FS, mouth: MOUTH_FS });
  return more => { const N = more.asleep || 0; set('uF[0]', more.face ? Float32Array.from(more.face) : calm); set('uAir', more.air || 0); shade.e.setLocalPosition(0, 0.03, 0.12 + 0.20 * N); shade.e.setLocalScale(1.35 + 0.1 * N, 1, 1.18 + 0.22 * N); };
}
const SHADE_VS = `attribute vec3 aPos;varying vec2 v;\n${VERT}void main(){v=aPos.xz;gl_Position=matrix_viewProjection*matrix_model*vec4(aPos,1.);gl_Position.z-=.0006*gl_Position.w;}`;
const SHADE_FS = `uniform vec3 uSky;\nuniform float uAir;\nvarying vec2 v;void main(){float r=length(v);float a=pow(max(0.,1.-r),1.15)*.40+smoothstep(.62,.18,r)*.22;gl_FragColor=vec4(vec3(.36,.25,.24)*uSky,a*.85*(1.-uAir*.5));}`;

// How bright and what colour a white felt would look out there, against the late-afternoon light her colours were
// chosen in. The same sums the engine does for everything else, filmic curve included, so she dims with the garden.
export const film = x => Math.max(0, Math.min(1, (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14))) ** (1 / 2.2);
export const white = ({ color, intensity, ambient, ambientIntensity }) => [0, 1, 2].map(i => film(color[i] * intensity * 0.65 + ambient[i] * ambientIntensity ** 2.2));
export const DAY = 0.885, KEEP = 0.82;   // KEEP: how much of the garden's dimming she takes, so she still reads as pink at night
export const STAGE = { day: [1, 1, 1], night: [0.86, 0.84, 0.94] };
// and its key light: from the front and one side, low enough for fibres and stitches to catch it, as you'd sit a doll by a window (D-136)
export const STAGE_KEY = [-0.53, 0.66, 0.53];

export function feltStudio(app, camera) {
  const gd = app.graphicsDevice, A = [SEMANTIC_POSITION, SEMANTIC_ATTR1, SEMANTIC_ATTR2, SEMANTIC_ATTR3, SEMANTIC_ATTR4, SEMANTIC_ATTR5, SEMANTIC_ATTR6, SEMANTIC_ATTR7, SEMANTIC_ATTR8];
  const world = { sky: [1, 1, 1], sun: [-0.3, 0.86, 0.5], lamps: [], glow: 0 }; let stage = null, quad = null; const tiles = {}, strandOf = {};
  const CLOTH = { axolotl: { bends: 3, wool, yarn, COAT_VS, COAT_FS: () => COAT_FS, WOOL_VS, YARN_VS, YARN_FS, SHADE_FS, start: { uAir: 0 }, face: axolotlFace }, bunny: bunnyCloth({ VERT, skin, air }), bear: bearCloth({ VERT, skin, air }), fox: foxCloth({ VERT, skin, air }), button: buttonCloth({ VERT, skin, air }), frog: frogCloth({ VERT, skin, air }), ...(typeof HOST === 'undefined' || HOST === 'web' ? { 'budling-bear': budlingBearCloth({ VERT, skin, air }), 'budling-axolotl': budlingAxolotlCloth({ VERT, skin, AIR, WOOL_VS, SHADE_FS }), 'budling-fox': budlingFoxCloth({ VERT, skin }, foxCloth({ VERT, skin, air })), 'budling-bunny': budlingBunnyCloth({ VERT, skin, air }, foxCloth({ VERT, skin, air })) } : {}) };
  const kind = a => (a instanceof Float32Array ? TYPE_FLOAT32 : a instanceof Int8Array ? TYPE_INT8 : TYPE_UINT8);
  // streams: [[name, array, components, normalised]]
  function buffer(streams, count, first = 0) {
    const f = new VertexFormat(gd, streams.map(([, a, n, norm], i) => ({ semantic: A[first + i], components: n, type: kind(a), normalize: !!norm }))), out = new Uint8Array(f.size * count);
    streams.forEach(([, a, n], i) => { const src = new Uint8Array(a.buffer, a.byteOffset, a.byteLength), b = n * a.BYTES_PER_ELEMENT, o = f.elements[i].offset; for (let k = 0; k < count; k++) out.set(src.subarray(k * b, k * b + b), k * f.size + o); });
    return { vb: new VertexBuffer(gd, f, count, { data: out.buffer }), at: Object.fromEntries(streams.map(([name], i) => [name, A[first + i]])) };
  }
  function shape(streams, count, idx) {
    const { vb, at } = buffer(streams, count), big = count > 65535, mesh = new Mesh(gd);
    mesh.vertexBuffer = vb; mesh.indexBuffer[0] = new IndexBuffer(gd, big ? INDEXFORMAT_UINT32 : INDEXFORMAT_UINT16, idx.length, BUFFER_STATIC, (big ? new Uint32Array(idx) : new Uint16Array(idx)).buffer);
    mesh.primitive[0] = { type: PRIMITIVE_TRIANGLES, base: 0, baseVertex: 0, count: idx.length, indexed: true }; mesh.aabb = new BoundingBox(new Vec3(0, 1.2, 0), new Vec3(2, 1.6, 2));
    return { mesh, at };
  }
  // what every companion of a kind shares, made the first time one is drawn and kept for the next
  function shared(kind) {
    const S = 1024, cloth = CLOTH[kind];
    if ((typeof HOST === 'undefined' || HOST === 'web') && cloth.like) { shared(cloth.like); tiles[kind] = tiles[cloth.like]; strandOf[kind] = strandOf[cloth.like]; return; }   // grown up, he wears the same wool
    tiles[kind] ??= new Texture(gd, { name: 'wool-' + kind, width: S, height: S, format: PIXELFORMAT_RGBA8, mipmaps: true, addressU: ADDRESS_REPEAT, addressV: ADDRESS_REPEAT, minFilter: FILTER_LINEAR_MIPMAP_LINEAR, magFilter: FILTER_LINEAR, anisotropy: 4, levels: [woolTile(S, cloth.tile, cloth.height)] });
    if (cloth.wool && !strandOf[kind]) {
      const s = [], si = [], n = cloth.bends; for (let i = 0; i <= n; i++) { s.push(i / n, -1, 0, i / n, 1, 0); if (i < n) { const k = i * 2; si.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
      strandOf[kind] = shape([['aPos', new Float32Array(s), 3]], s.length / 3, si); strandOf[kind].mesh.incRefCount();   // kept, though the engine drops a mesh with its last user
    }
    if (quad) return;
    quad = shape([['aPos', new Float32Array([-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1]), 3]], 4, [0, 2, 1, 0, 3, 2]); quad.mesh.incRefCount();
  }

  return {
    // the garden's light: as R.setLight's, with the lanterns' places
    light(L) {
      const w = white(L); world.sky = w.map(x => 1 + (x / DAY - 1) * KEEP); world.sun = [-L.dir[0], -L.dir[1], -L.dir[2]]; world.lamps = L.lamps || []; world.glow = L.glow;
    },
    stage(on, light) { stage = on ? STAGE[light] : null; },
    // the same light for a person's felt skin (felt-skin.js) standing at p
    at(p) {
      if (stage) return { sky: stage, dir: STAGE_KEY, held: STAGE_KEY, lamp: [0, 0, 0, 0] };
      let lamp = [0, 0, 0, 0], best = 9; for (const [x, y, z] of world.lamps) { const f = Math.hypot(x - p.x, y - p.y, z - p.z); if (f < best) { best = f; lamp = [x, y, z, Math.max(0, world.glow - 0.3)]; } }
      return { sky: world.sky, dir: world.sun, held: null, lamp };
    },
    // A kind can bring its own cloth (P.cloth), and a cloth can leave out loose wool or yarn: a small animal is only its coat.
    async prepareTile(kind) {
      // Button arrives during play. Keep the same canvas, random stream and
      // stroke order, but give the garden a frame between groups of strokes.
      if (kind === 'button' && !tiles[kind]) {
        for (const _ of paintTile(1024, CLOTH[kind].tile, CLOTH[kind].height)) {
          await new Promise(resolve => requestAnimationFrame(() => setTimeout(resolve, 0)));
        }
      }
      shared(kind);
    },
    build(fit, fibres) {
      const P = fit.felt(), who = P.kind || 'axolotl', cloth = CLOTH[who] ??= P.cloth({ VERT, skin, air }), W = fibres?.W ?? cloth.wool?.(P), Y = fibres?.Y ?? cloth.yarn?.(P), n = P.bones.length, mats = []; shared(who); const tex = tiles[who], strand = strandOf[who];
      const material = (name, vertexGLSL, fragmentGLSL, attributes, o = {}) => {
        const m = new ShaderMaterial({ uniqueName: 'felt-' + who + '-' + name + '-' + n, vertexGLSL, fragmentGLSL, attributes });
        if (o.blend) { m.blendType = BLEND_NORMAL; m.depthWrite = false; m.cull = CULLFACE_NONE; }
        m.setParameter('uTex', tex); for (const k in cloth.start) m.setParameter(k, cloth.start[k]); m.update(); mats.push(m); return m;
      };
      const holder = new Entity('creature'), inner = new Entity('fit'); holder.addChild(inner); app.root.addChild(holder);
      inner.setLocalScale(fit.scale, fit.scale, fit.scale); inner.setLocalPosition(0, fit.floor, 0);
      const draw = (name, mesh, m, parent = inner, back = 0) => {
        const e = new Entity(name), mi = new MeshInstance(mesh, m); mi.cull = false; mi.unmeasured = true;
        mi.calculateSortDistance = (d, eye, ahead) => { const p = holder.getPosition(); return (p.x - eye.x) * ahead.x + (p.y - eye.y) * ahead.y + (p.z - eye.z) * ahead.z + back; };
        e.addComponent('render', { meshInstances: [mi], castShadows: false, receiveShadows: false }); parent.addChild(e); return { e, mi };
      };
      const c = P.coat, coat = shape([['aPos', c.pos, 3], ['aNor', c.nor, 3], ['aCol', c.col, 4, 1], ['aJ', c.jnt, 4], ['aW', c.wgt, 4, 1], ['aZ', c.zone, 1], ...(c.cut ? [['aCut', c.cut, 1]] : [])], c.zone.length, c.idx);
      draw('coat', coat.mesh, material('coat', cloth.COAT_VS(n), cloth.COAT_FS(P), coat.at));
      if (Y) {
      const tw = new Float32Array(Y.twist.length * 4); Y.twist.forEach((x, i) => { tw[i * 4] = x; tw[i * 4 + 1] = Y.lips[i]; });
      const thread = shape([['aPos', Y.pos, 3], ['aNor', Y.nor, 3], ['aCol', Y.col, 4, 1], ['aJ', Y.jnt, 4], ['aW', Y.wgt, 4, 1], ['aT', tw, 4]], Y.twist.length, Y.idx);
      draw('yarn', thread.mesh, material('yarn', cloth.YARN_VS(n), cloth.YARN_FS, thread.at));
      }
      const each = W && buffer([['iP', W.root, 3], ['iN', W.way, 4, 1], ['iT', W.lie, 4, 1], ['iC', W.tone, 4, 1], ['iS', W.shape, 4], ['iJ', W.bone, 4], ['iW', W.hold, 4, 1]], W.count, 1);
      const fur = W && draw('wool', strand.mesh, material('wool', cloth.WOOL_VS(n), cloth.WOOL_FS || WOOL_FS, { ...strand.at, ...each.at }, { blend: true }), inner, -0.02); fur?.mi.setInstancing(each.vb);
      const shade = draw('shade', quad.mesh, material('shade', SHADE_VS, cloth.SHADE_FS, quad.at, { blend: true }), inner, 0.4);
      // the skeleton: her pose in her own space, handed to the shaders as one list of matrices
      const list = new Float32Array(16 * n), index = Object.fromEntries(P.bones.map((b, i) => [b.name, i])), at = P.bones.map(() => new Mat4()), local = new Mat4(), home = P.bones.map(b => new Mat4().setTranslate(-b.rest[0], -b.rest[1], -b.rest[2])), out = new Mat4();
      const q = new Quat(), qx = new Quat(), qy = new Quat(), qz = new Quat(), pv = new Vec3(), sv = new Vec3(), none = [0, 0, 0], nodes = {};
      // something riding a bone (a bud, an apple): a node that follows it
      const ride = (bone, size = 1) => { const k = bone + size; if (!nodes[k]) { const e = new Entity('ride'), s = new Entity('size'); s.setLocalScale(size, size, size); e.addChild(s); inner.addChild(e); nodes[k] = { e, s, i: index[bone] }; } return nodes[k].s; };
      let asleep = 0, thick = -1, jam = null; const set = (k, x) => { for (const m of mats) m.setParameter(k, x); };
      const wear = cloth.face(P, { shape, draw, material, set, shade });   // what to do with each new pose's face
      const api = {
        set(p, r, s = [1, 1, 1]) {
          // asleep, the game flattens every companion; she lies down instead, so she keeps her shape
          const even = (s[0] + s[1]) / 1.92, S = s.map(x => x + (even - x) * asleep);
          holder.setPosition(p[0], p[1], p[2]); holder.setRotation(r[0], r[1], r[2], r[3]); holder.setLocalScale(S[0], S[1], S[2]);
          const eye = camera.getPosition(), far = Math.hypot(eye.x - p[0], eye.y - p[1], eye.z - p[2]), px = 2 * far * Math.tan(camera.camera.fov * Math.PI / 360) / Math.max(1, gd.height), size = fit.scale * S[1];
          // thinner from far off, each fibre drawn a little wider so she never looks shorn
          const want = Math.max(0.14, Math.min(1, size * 2.6 / px / 620)); if (fur && Math.abs(want - thick) > 0.04) { thick = want; fur.mi.instancingCount = Math.round(W.count * thick); set('uWide', 1.75 * Math.min(1.7, thick ** -0.5)); }
          const up = holder.up, sun = world.sun, d = sun[0] * up.x + sun[1] * up.y + sun[2] * up.z;
          let side = [sun[0] - up.x * d, sun[1] - up.y * d, sun[2] - up.z * d]; const l = Math.hypot(...side) || 1; side = side.map(x => x / l * 0.51);
          let lamp = [0, 0, 0, 0]; if (!stage) { let best = 9; for (const [x, y, z] of world.lamps) { const f = Math.hypot(x - p[0], y - p[1], z - p[2]); if (f < best) { best = f; lamp = [x, y, z, Math.max(0, world.glow - 0.3)]; } } }
          set('uPx', px); set('uSize', size); set('uUp', [up.x, up.y, up.z]); set('uLight', stage ? STAGE_KEY : [up.x * 0.86 + side[0], up.y * 0.86 + side[1], up.z * 0.86 + side[2]]); set('uSky', stage || world.sky); set('uLamp', lamp);
        },
        attach(bone, node, p = [0, 0, 0], r = [0, 0, 0, 1]) { if (!(bone in index)) return false; ride(bone, P.rides).addChild(node.entity); node.local(p, r, [1, 1, 1]); return true; },
        pose(turns, chest, more = {}) {
          P.bones.forEach((b, i) => {
            const [x, y, z] = turns[b.name] || none, t = more.shifts?.[b.name] || none, k = chest && chest[0] === b.name ? chest[1] : more.sizes?.[b.name], turn = more.spins?.[b.name];
            qx.setFromAxisAngle(Vec3.RIGHT, x * 57.29578); qy.setFromAxisAngle(Vec3.UP, y * 57.29578); qz.setFromAxisAngle(Vec3.BACK, z * 57.29578); if (turn) q.set(turn[0], turn[1], turn[2], turn[3]); else q.copy(qy).mul(qx).mul(qz);
            local.setTRS(pv.set(b.at[0] + t[0], b.at[1] + t[1], b.at[2] + t[2]), q, sv.set(b.scale[0] * (k ? k[0] : 1), b.scale[1] * (k ? k[1] : 1), b.scale[2] * (k ? k[2] : 1)));
            if (b.up < 0) at[i].copy(local); else at[i].mul2(at[b.up], local);
            list.set(out.mul2(at[i], home[i]).data, i * 16);
          });
          for (const k in nodes) { const { e, i } = nodes[k]; at[i].getTranslation(pv); e.setLocalPosition(pv); e.setLocalRotation(q.setFromMat4(at[i])); }
          asleep = more.asleep || 0; set('uB[0]', list); wear(more);
        },
        show(on) { holder.enabled = on; },
        /** Marmalade all over its face, made the first time it's wanted */
        get jamEnabled() { return !!jam?.enabled; },
        marmalade(on) { if (on && !jam) { jam = feltJam(P, { shape, draw, material, VERT, skin: skin(n), AIR: cloth.AIR || AIR, chin: cloth.chin }).e; jam.render.layers = [...holder.findByName('coat').render.layers]; } if (jam && jam.enabled !== !!on) jam.enabled = !!on; },
        /** Where a line from the camera meets their coat as it is this moment: { p, n, bone, rest }, in the world's space, or null if it goes wide. slack: how wide, in metres */
        near(o, d, slack = 0.05) {
          const m = inner.getWorldTransform(), back = m.clone().invert(), a = back.transformPoint(new Vec3(...o)), b = back.transformVector(new Vec3(...d)); const S = b.length(); b.normalize();
          const reach = (slack * S) ** 2, J = c.jnt, W = c.wgt, V = c.pos, N = c.nor; let best = -1, least = Infinity, bx = 0, by = 0, bz = 0;
          for (let k = 0; k < c.zone.length; k += 3) {
            let j = 0; for (let i = 1; i < 4; i++) if (W[k * 4 + i] > W[k * 4 + j]) j = i; const q = J[k * 4 + j] * 16, X = V[k * 3], Y0 = V[k * 3 + 1], Z = V[k * 3 + 2], x = list[q] * X + list[q + 4] * Y0 + list[q + 8] * Z + list[q + 12], y = list[q + 1] * X + list[q + 5] * Y0 + list[q + 9] * Z + list[q + 13], z = list[q + 2] * X + list[q + 6] * Y0 + list[q + 10] * Z + list[q + 14];
            const ux = x - a.x, uy = y - a.y, uz = z - a.z, t = ux * b.x + uy * b.y + uz * b.z, off = ux * ux + uy * uy + uz * uz - t * t; if (off > reach) continue;
            const score = t + off / reach * slack * S * 1.5; if (score < least) { least = score; best = k; bx = x; by = y; bz = z; }      // the nearest to you of whatever's under it
          }
          if (best < 0) return null; let j = 0; for (let i = 1; i < 4; i++) if (W[best * 4 + i] > W[best * 4 + j]) j = i; const q = J[best * 4 + j], r = at[q], p = m.transformPoint(new Vec3(bx, by, bz)), n = m.transformVector(r.transformVector(new Vec3(N[best * 3], N[best * 3 + 1], N[best * 3 + 2]))).normalize();
          return { p: [p.x, p.y, p.z], n: [n.x, n.y, n.z], bone: P.bones[q].name, rest: [V[best * 3], V[best * 3 + 1], V[best * 3 + 2]] };
        },
        /** Where their coat is right now, as [height above the floor, distance from their middle]. One point in nine, and the longest wool */
        outline(floor) {
          const m = inner.getWorldTransform(), S = fit.scale * holder.getLocalScale().y, out = [], a = pv; for (let k = 0; k < c.zone.length; k += 9) {
            let x = 0, y = 0, z = 0, all = 0; const X = c.pos[k * 3], Y0 = c.pos[k * 3 + 1], Z = c.pos[k * 3 + 2]; for (let j = 0; j < 4; j++) { const w = c.wgt[k * 4 + j]; if (!w) continue; const o = c.jnt[k * 4 + j] * 16; all += w; x += w * (list[o] * X + list[o + 4] * Y0 + list[o + 8] * Z + list[o + 12]); y += w * (list[o + 1] * X + list[o + 5] * Y0 + list[o + 9] * Z + list[o + 13]); z += w * (list[o + 2] * X + list[o + 6] * Y0 + list[o + 10] * Z + list[o + 14]); }
            if (!all) continue; m.transformPoint(a.set(x / all, y / all, z / all), a); out.push([a.y - floor[1], Math.hypot(a.x - floor[0], a.z - floor[2]) + 0.02 * S]);
          } return out;
        },
        entity: holder,
      };
      holder.once('destroy', () => each?.vb.destroy());
      api.set([0, 0, 0], [0, 0, 0, 1]); api.pose({}, null);
      return api;
    },
  };
}
