// The felt bunny's own cloth, for the studio in felt.js: the shaders Serena approved in experiments/felt-bunny. Her wool
// is short tight curls, and her face is drawn on soft patches that follow her head, so it can open, frown and wink.
import { NF, curls, stitches } from '../core/felt-bunny.js';

// matted wool: fat soft curls with fine strands over them, read back as height and slope by felt.js. Keep it quiet:
// strong light and dark in here reads as freckles.
function draw(g, S, rnd, wrap) {
  for (let i = 0; i < 900; i++) { const r = 18 + rnd() * 34, x = rnd() * S, y = rnd() * S, l = rnd() < .5 ? 70 : 190, a = .10 + rnd() * .14;
    wrap(x, y, r, () => { const q = g.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, `rgba(${l},${l},${l},${a})`); q.addColorStop(1, `rgba(${l},${l},${l},0)`); g.fillStyle = q; g.fillRect(-r, -r, 2 * r, 2 * r); }); }
  const path = pts => { g.beginPath(); g.moveTo(0, 0); for (let j = 1; j < pts.length - 1; j++) { const p = pts[j], q = pts[j + 1]; g.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); } };
  for (let i = 0; i < 1500; i++) { const x = rnd() * S, y = rnd() * S, n = 7, st = 9 + rnd() * 9, k = (rnd() < .5 ? -1 : 1) * (.25 + rnd() * .5), W = 22 + rnd() * 12; let an = rnd() * 6.283, px = 0, py = 0; const pts = [[0, 0]]; for (let j = 0; j < n; j++) { an += k; px += Math.cos(an) * st; py += Math.sin(an) * st; pts.push([px, py]); }
    wrap(x, y, 130, () => { path(pts); for (let s = 0; s < 8; s++) { const l = Math.round(92 + 76 * Math.sin(s / 7 * 1.45)); g.strokeStyle = `rgba(${l},${l},${l},.55)`; g.lineWidth = W * (1 - s / 8.5); g.stroke(); } }); }
  for (let i = 0; i < 5200; i++) { const x = rnd() * S, y = rnd() * S, L = 30 + rnd() * 62; let an = rnd() * 6.283; const k = (rnd() < .5 ? -1 : 1) * (.35 + rnd() * .75), n = 8, st = L / n;
    const light = rnd() < .30 + .4 * i / 5200, l = light ? 205 + rnd() * 50 : 30 + rnd() * 60, a = (light ? .24 : .18) + rnd() * .25, w = 1.1 + rnd() * 2.4;
    const pts = [[0, 0]]; let px = 0, py = 0; for (let j = 0; j < n; j++) { an += k + (rnd() - .5) * .35; px += Math.cos(an) * st; py += Math.sin(an) * st; pts.push([px, py]); }
    wrap(x, y, L, () => { g.strokeStyle = `rgba(${l | 0},${l | 0},${l | 0},${a})`; g.lineWidth = w; path(pts); g.stroke(); }); }
}
const LIGHT = { dim: '.958,.905,.848', bright: '1.02,1.02,1.01', under: '.95,.895,.85', crease: '.68,.46,.32', rim: '1.,.945,.875', edge: '.26' };

export function bunnyCloth({ VERT, skin, air }) {
  const AIR = air(LIGHT), FACE_U = `uniform float uF[${NF}];\n`;
  const COAT_VS = n => `attribute vec3 aPos;attribute vec3 aNor;attribute vec4 aCol;attribute vec4 aJ;attribute vec4 aW;attribute float aZ;
varying vec3 vP;varying vec3 vN;varying vec3 vW;varying vec4 vC;varying float vZ;varying vec3 m0;varying vec3 m1;varying vec3 m2;\n${VERT}${skin(n)}
void main(){vP=aPos;vN=aNor;vC=aCol;vZ=aZ;mat4 S=skin(aJ,aW);mat3 M=mat3(matrix_model)*mat3(S);m0=M[0];m1=M[1];m2=M[2];vec4 w=matrix_model*vec4(rest((S*vec4(aPos,1.)).xyz),1.);vW=w.xyz;gl_Position=matrix_viewProjection*w;}`;
  const COAT_FS = blush => `uniform sampler2D uTex;\nuniform vec3 view_position;\n${FACE_U}varying vec3 vP;varying vec3 vN;varying vec3 vW;varying vec4 vC;varying float vZ;varying vec3 m0;varying vec3 m1;varying vec3 m2;\n${AIR}
void main(){vec3 n=normalize(vN),b=pow(abs(n),vec3(4.));b/=b.x+b.y+b.z;
 float smo=step(4.5,vZ)*step(vZ,5.5),lin=step(3.5,vZ)*step(vZ,4.5);
 float sc=mix(.80,1.0,lin),lump=mix(.75,.5,lin),bump=mix(mix(1.15,.85,lin),.25,smo);vec3 dk=mix(vec3(.90,.78,.64),vec3(.84,.64,.57),lin);
 vec3 q=vP*sc;vec3 tx=texture2D(uTex,q.zy).xyz,ty=texture2D(uTex,q.xz+.37).xyz,tz=texture2D(uTex,q.xy+.71).xyz;
 vec3 g=(vec3(0.,tx.y-.5,tx.x-.5)*b.x+vec3(ty.x-.5,0.,ty.y-.5)*b.y+vec3(tz.x-.5,tz.y-.5,0.)*b.z)*2.;
 vec3 q2=q*2.7+.13;float h2=(texture2D(uTex,q2.zy).z*b.x+texture2D(uTex,q2.xz).z*b.y+texture2D(uTex,q2.xy).z*b.z)-.5;
 vec3 q3=q*.55+.51;vec3 lx=texture2D(uTex,q3.zy,2.5).xyz,ly=texture2D(uTex,q3.xz,2.5).xyz,lz=texture2D(uTex,q3.xy,2.5).xyz;
 g+=(vec3(0.,lx.y-.5,lx.x-.5)*b.x+vec3(ly.x-.5,0.,ly.y-.5)*b.y+vec3(lz.x-.5,lz.y-.5,0.)*b.z)*3.2;
 float h=((tx.z*b.x+ty.z*b.y+tz.z*b.z)-.5)*.95+h2*.30+((lx.z*b.x+ly.z*b.y+lz.z*b.z)-.5)*lump;
 vec3 nn=normalize(n+(g-n*dot(g,n))*bump);vec3 c=vC.rgb;float k=h*(1.-.8*smo),am=.55;
 if(vZ<.5){vec3 e=(vec3(abs(vP.x),vP.yz)-vec3(${blush.map(x => x.toFixed(3)).join(',')},.35))/vec3(.27,.22,.9);c=mix(c,vec3(.975,.62,.52),exp(-dot(e,e)*1.1)*smoothstep(.05,.35,vP.z)*uF[17]*.75);}
 c=k<0.?mix(c,c*dk,clamp(-k*2.2,0.,1.)*am*1.1):mix(c,mix(c,vec3(1.,.955,.89),.55),clamp(k*2.6,0.,1.)*am);
 gl_FragColor=vec4(air(vW)*lit(c,normalize(mat3(m0,m1,m2)*nn),vC.a,normalize(view_position-vW)),1.);}`;
  const WOOL_VS = n => `attribute vec3 aPos;attribute vec3 iP;attribute vec4 iN;attribute vec4 iT;attribute vec4 iC;attribute vec4 iS;attribute vec4 iJ;attribute vec4 iW;
uniform float uPx;\nuniform float uWide;\nuniform float uSize;\nvarying vec4 vC;\n${VERT}${AIR}${skin(n)}
void main(){float t=aPos.x;vec3 N=normalize(iN.xyz),T=normalize(iT.xyz-N*dot(iT.xyz,N)),Bn=cross(N,T);float L=iS.x*1.135,lift=iS.y,ph=iS.w,k=iS.z;
 float a=k*t;vec3 D=T*cos(a)+Bn*sin(a);vec3 p=iP+(T*sin(a)+Bn*(1.-cos(a)))*(L/k)+N*(lift*L*sin(t*2.6)+.003);vec3 q=D+N*lift*cos(t*2.6);
 mat4 S=skin(iJ,iW);mat3 M=mat3(matrix_model)*mat3(S);vec3 sp=(S*vec4(p,1.)).xyz;vec4 w=matrix_model*vec4(rest(sp),1.);vec3 v=normalize(view_position-w.xyz),side=normalize(cross(normalize(M*q),v)+1e-5);
 float wd=(iT.w*.0052+.0026)*uWide*uSize,mn=uPx*.55,al=min(1.,wd/mn);wd=max(wd,mn);w.xyz+=side*aPos.y*wd*.5*(1.-.45*t*t);
 vec3 c=lit(iC.rgb,normalize(M*normalize(N+D*.15)),mix(iN.w,1.,.55*t),v);float face=dot(normalize(M*N),v);
 c=mix(c,vec3(1.,.955,.895),smoothstep(.45,-.1,face)*.38*smoothstep(.45,.95,iN.w));
 vC=vec4(c*air(w.xyz),al*(.30+.50*fract(ph*3.7))*smoothstep(0.,.08,t)*smoothstep(1.,.72,t)*mix(.45,1.,smoothstep(.0,.35,face))*smoothstep(-.4,.0,face)*smoothstep(-.02,.03,sp.y));
 gl_Position=matrix_viewProjection*w;}`;
  const YARN_VS = n => `attribute vec3 aPos;attribute vec3 aNor;attribute vec4 aCol;attribute vec4 aJ;attribute vec4 aW;attribute vec4 aT;
varying vec4 vC;varying float vT;varying vec3 vN;varying vec3 vW;varying vec3 vR;\n${VERT}${skin(n)}
void main(){vR=aPos;vC=aCol;vT=aT.x;mat4 S=skin(aJ,aW);vN=mat3(matrix_model)*mat3(S)*aNor;vec4 w=matrix_model*vec4(rest((S*vec4(aPos,1.)).xyz),1.);vW=w.xyz;gl_Position=matrix_viewProjection*w;}`;
  const YARN_FS = `uniform sampler2D uTex;\nuniform vec3 view_position;\nvarying vec4 vC;varying float vT;varying vec3 vN;varying vec3 vW;varying vec3 vR;\n${AIR}
void main(){float s=.5+.5*sin(vT*6.2832);vec3 t=texture2D(uTex,vR.xy*1.5+vR.z*.7).xyz-.5;float wl=t.z*.42+t.x*.35;gl_FragColor=vec4(air(vW)*lit(vC.rgb*(1.+wl*vec3(.8,1.,1.25))*mix(vec3(vC.a+.05,vC.a,vC.a-.03),vec3(1.03),s),normalize(vN),1.,normalize(view_position-vW)),1.);}`;
  // the patches: uE is +1 on her left eye, -1 on her right, 0 at her mouth
  const FACE_VS = (n, head) => `attribute vec3 aPos;attribute vec3 aNor;attribute vec2 aUv;\nuniform float uE;\n${FACE_U}varying vec2 vU;varying vec3 vW;\n${VERT}${skin(n)}
void main(){vU=aUv;vec3 q=aPos+aNor*.013;if(uE!=0.){float cl=uE>0.?max(uF[0],uF[1]):max(uF[5],uF[6]);q+=aNor*.034*(1.-cl)*sqrt(max(0.,1.-dot(aUv/vec2(.13,.185),aUv/vec2(.13,.185))));}vec4 w=matrix_model*vec4(rest((uB[${head}]*vec4(q,1.)).xyz),1.);vW=w.xyz;gl_Position=matrix_viewProjection*w;}`;
  const FACE = `uniform sampler2D uTex;\nuniform float uE;\n${FACE_U}varying vec2 vU;varying vec3 vW;\n${AIR}
float aa(float d){float w=fwidth(d)*.75+1e-5;return smoothstep(w,-w,d);}
vec4 lay(vec4 a,vec3 c,float k){float o=k+a.a*(1.-k);return o<1e-4?vec4(c,0.):vec4((c*k+a.rgb*a.a*(1.-k))/o,o);}
const vec3 THREAD=vec3(.335,.200,.130);\n`;
  const EYE_FS = `${FACE}float F(int i){return uE>0.?uF[i]:uF[i+5];}
void main(){float top=F(0),bot=F(1),tilt=F(2),brow=F(3),sz=F(4);vec2 r=vec2(.109,.157)*sz;vec2 p=vU/r;float x=p.x,cl=max(top,bot),bend=mix(-.30,.26,max(smoothstep(.72,1.,top),brow*.62));
 float yT=mix(1.3,-.40,top)+x*x*bend;yT=mix(yT,.30-.30*x*x,smoothstep(.3,1.,bot))+tilt*x;
 float yB=mix(-1.4,.17-.32*x*x,bot);yB=mix(yB,yT,smoothstep(.62,1.,top));
 float e=(length(p)-1.)*min(r.x,r.y);float in_=max(e,max((p.y-yT)*r.y*.85,(yB-p.y)*r.y*.85));
 vec4 o=vec4(0.);float open=1.-smoothstep(.75,1.,cl);
 float w=texture2D(uTex,vU*2.1+.2).z-.5,w2=texture2D(uTex,vU*vec2(3.2,.9)+.6).z-.5;
 vec3 c=mix(vec3(.600,.425,.270),vec3(.310,.195,.122),smoothstep(-.85,.35,p.y+.25*abs(x)));c*=1.+w*.55+w2*.35;
 c=mix(c,vec3(.175,.100,.065),smoothstep(.72,.96,length(p))*.85);
 vec2 s=vec2(uE*vU.x,vU.y)/r;vec2 h=(s-vec2(-.10,.46))/vec2(.33,.255);c=mix(c,vec3(1.,.965,.92),smoothstep(1.08,.88,length(h))*smoothstep(.75,.45,cl));
 vec2 h2=(s-vec2(.28,-.46))/vec2(.17,.11);c=mix(c,vec3(.86,.70,.55),smoothstep(1.2,.5,length(h2))*.45);
 o=lay(o,vec3(.60,.42,.29),smoothstep(.030,.0,in_)*.30*open*(1.-cl));
 o=lay(o,c,aa(in_)*open);
 float on=max(smoothstep(.50,.85,cl),brow),hl=mix(.92,1.42,smoothstep(.5,1.,cl))+brow*.30;
 float xc=clamp(x,-hl,hl),yy=mix(1.3,-.40,top)+xc*xc*bend;yy=mix(yy,.30-.30*xc*xc,smoothstep(.3,1.,bot))+tilt*xc;
 float sl=(2.*xc*mix(bend,-.30,smoothstep(.3,1.,bot))+tilt)*r.y/r.x;float d=length(vec2((x-xc)*r.x,(p.y-yy)*r.y/sqrt(1.+sl*sl)));
 float th=mix(mix(.0125,.0165,smoothstep(.5,1.,cl)),.0175,brow)*(1.-.45*smoothstep(.55,1.,abs(xc)/hl))*sqrt(sz);
 vec3 tc=THREAD*(.88+.30*sin((vU.x+vU.y)*260.))*mix(.85,1.25,smoothstep(-th,th,(p.y-yy)*r.y));
 o=lay(o,tc,aa(d-th)*on);
 if(o.a<.004)discard;gl_FragColor=vec4(o.rgb*air(vW),o.a);}`;
  const MOUTH_FS = `${FACE}float w1(float u){return -.074*sin(3.14159*pow(min(u,1.),.92)*.90);}
float line(float x,float cu,float sq,float W){float u=abs(x)/W;float a=w1(u),b=-.030-.060*u*u;return mix(mix(b,a,clamp(cu*.5+.5,0.,1.)),-.050+.017*sin(x*78.+.6),sq);}
void main(){float open=uF[10],wide=uF[11],cu=uF[12],oo=uF[13],sq=uF[14],sh=uF[15],tall=uF[16];vec2 p=vU-vec2(sh,0.);
 float W=mix(.076,.165,clamp(cu*.5+.5,0.,1.))*wide;W=mix(W,.075,sq);vec4 o=vec4(0.);
 float xc=clamp(p.x,-W,W),f=line(xc,cu,sq,W),e=.002,sl=(line(xc+e,cu,sq,W)-line(xc-e,cu,sq,W))/(2.*e);float d=length(vec2(p.x-xc,(p.y-f)/sqrt(1.+sl*sl)));
 float th=.0088;vec3 deep=vec3(.465,.185,.135),tong=vec3(.925,.520,.450);
 float wo=W*.86,D=.075+.27*open,yb=-D*pow(max(0.,1.-p.x*p.x/(wo*wo)),.45);
 float m=max(max(p.y-line(p.x,cu,sq,W),(yb-p.y)*.75),abs(p.x)-wo)+(1.-smoothstep(.02,.12,open))*.05;
 vec2 R0=vec2(.044+.022*tall,.056+.080*tall);vec2 q=(p-vec2(0.,-.075-.065*tall))/max(R0*smoothstep(0.,.9,oo),vec2(1e-3));float mo=(length(q)-1.)*R0.x*smoothstep(0.,.5,oo)+(1.-smoothstep(.05,.15,oo))*.05;
 float mm=min(m,mo);float g=texture2D(uTex,vU*2.3).z-.5;
 float lowT=oo>.5?-.075-.065*tall-R0.y*.95:-D;float tr=oo>.5?R0.x*.95:wo*.80;vec2 tq=(p-vec2(0.,lowT+.005))/vec2(tr,oo>.5?R0.y*.85:D*.46);
 vec3 c=mix(deep*(1.+g*.5),tong*(1.+g*.35),aa((length(tq)-1.)*.05));c*=mix(.72,1.,smoothstep(0.,-.045,p.y-f));
 o=lay(o,c,aa(mm));o=lay(o,THREAD,aa(abs(mm)-.0062)*step(mm,.03));
 float lnA=(1.-smoothstep(.15,.6,oo));vec3 tc=THREAD*(.92+.25*sin((vU.x-vU.y)*300.));
 o=lay(o,tc,aa(d-th*(1.-.35*smoothstep(.6,1.,abs(xc)/W)))*lnA);
 float ph=length(vec2(p.x,p.y-clamp(p.y,mix(-.030,0.,clamp(cu*.5+.5,0.,1.)),.075)));o=lay(o,tc,aa(ph-th*.92)*lnA*(1.-sq));
 if(o.a<.004)discard;gl_FragColor=vec4(o.rgb*air(vW),o.a);}`;
  const SHADE_FS = `uniform vec3 uSky;\nuniform float uAir;\nvarying vec2 v;void main(){float r=length(v),A=1.-uAir*.9;float a=pow(max(0.,1.-r),1.15)*.40+smoothstep(.66,.18,r)*.24*A;gl_FragColor=vec4(vec3(.36,.26,.20)*uSky,a*mix(.45,.85,A));}`;

  return {
    tile: draw, bends: 4, wool: curls, yarn: stitches, COAT_VS, COAT_FS: P => COAT_FS(P.X.blush), WOOL_VS, YARN_VS, YARN_FS, SHADE_FS, start: { uAir: 0 },
    // her face, carried by the head bone exactly as her felt is, squash and all; returns what to do with each new pose
    face(P, { shape, draw: put, material, set, shade }) {
      const vert = FACE_VS(P.bones.length, P.bones.findIndex(b => b.name === 'head'));
      for (const [patch, side, frag] of [[P.X.eye, 1, EYE_FS], [P.X.eye, -1, EYE_FS], [P.X.mouth, 0, MOUTH_FS]]) {
        const s = side || 1, pos = [], nor = [], uv = [], idx = [];
        patch.p.forEach((p, i) => { pos.push(p[0] * s, p[1], p[2]); nor.push(patch.n[i][0] * s, patch.n[i][1], patch.n[i][2]); uv.push(...patch.uv[i]); });
        for (let y = 0; y < patch.ny - 1; y++) for (let x = 0; x < patch.nx - 1; x++) { const o = y * patch.nx + x; idx.push(o, o + 1, o + patch.nx, o + 1, o + patch.nx + 1, o + patch.nx); }
        const m = shape([['aPos', new Float32Array(pos), 3], ['aNor', new Float32Array(nor), 3], ['aUv', new Float32Array(uv), 2]], pos.length / 3, idx);
        const mat = material(side ? 'eye' : 'mouth', vert, frag, m.at, { blend: true }); mat.setParameter('uE', side); put('face', m.mesh, mat, undefined, -0.04);   // over her loose curls
      }
      const calm = new Float32Array(NF); calm[4] = calm[9] = calm[11] = calm[12] = 1;
      return more => {
        const f = more.face ? Float32Array.from(more.face) : calm, N = more.asleep || 0, air = more.air || 0, root = more.shifts?.root || [0, 0, 0], k = 1 - air * 0.12;
        set('uF[0]', f); set('uAir', air); shade.e.setLocalPosition(root[0], 0.03 + root[1], root[2] - 0.22 + 0.30 * N); shade.e.setLocalScale((1.42 + 0.10 * N) * k, 1, (1.30 + 0.34 * N) * k);
      };
    },
  };
}
