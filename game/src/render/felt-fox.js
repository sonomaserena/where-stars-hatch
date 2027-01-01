// The felt fox's own cloth, for the studio in felt.js: the shaders Serena accepted in experiments/felt-fox. His wool is small
// tight curls of burnt orange, and wherever the model says so a second felt is laid in with a ragged edge: his cream mask, the
// end of his tail, his cocoa socks. His face is drawn on soft patches that follow his head, and his chin drops as his mouth opens.
import { NF, CREAM, TIP, COCOA, curls, stitches } from '../core/felt-fox.js';
import { FACE_KIT, calmFace, facePatches, faceUniforms } from './felt-face.js';

// the curls, drawn one over the last
function draw(g, S, rnd, wrap) {
  g.fillStyle = 'rgb(120,120,120)'; g.fillRect(0, 0, S, S);
  const N = 2300; for(let i=0;i<N;i++){const x=rnd()*S,y=rnd()*S,len=95+rnd()*95,W=24+rnd()*18,bend=(rnd()<.5?-1:1)*(1.8+rnd()*3.0),a0=rnd()*6.283,n=7,ST=13,hi=.82+rnd()*.30;
    const line=s=>{const q=[];for(let j=0;j<=n;j++){const t=j/n,a=a0+bend*t,rr=len/bend,px=rr*(Math.sin(a)-Math.sin(a0)),py=-rr*(Math.cos(a)-Math.cos(a0)),w=s*W*.5*Math.pow(Math.sin(Math.PI*(.06+.88*t)),.6);q.push([px-Math.sin(a)*w,py+Math.cos(a)*w])}return q};
    wrap(x,y,len+W,()=>{for(let k=0;k<ST;k++){const s=-1+2*k/(ST-1),q=line(s),h=1-Math.pow(Math.abs(s),2.4),l=(70+(112*h+26*s)*hi+(rnd()-.5)*26)|0;g.strokeStyle=`rgb(${l},${l},${l})`;g.lineWidth=W/ST*1.75;g.beginPath();g.moveTo(...q[0]);for(let j=1;j<=n;j++){const p=q[j],e=j<n?[(p[0]+q[j+1][0])/2,(p[1]+q[j+1][1])/2]:p;g.quadraticCurveTo(p[0],p[1],e[0],e[1])}g.stroke()}})}
}
// felt has no hard edges: soften each lock where it lies on the next, and keep a little of its grain. Then its slope and height.
function height(d, S) {
  const m = S - 1, h = new Float32Array(S * S), b = new Float32Array(S * S), RB = 3;
  for (let y = 0; y < S; y++) { let s = 0; for (let k = -RB; k <= RB; k++) s += d[(y * S + (k & m)) * 4]; for (let x = 0; x < S; x++) { b[y * S + x] = s; s += d[(y * S + ((x + RB + 1) & m)) * 4] - d[(y * S + ((x - RB) & m)) * 4]; } }
  for (let x = 0; x < S; x++) { let s = 0; for (let k = -RB; k <= RB; k++) s += b[(k & m) * S + x]; for (let y = 0; y < S; y++) { h[y * S + x] = (s / ((2 * RB + 1) ** 2) * 0.62 + d[(y * S + x) * 4] * 0.38) / 255; s += b[((y + RB + 1) & m) * S + x] - b[((y - RB) & m) * S + x]; } }
  const at = (x, y) => h[(y & m) * S + (x & m)], slope = (a, b, c, e) => a - b + (c - e) * 0.8;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const i = (y * S + x) * 4;
    d[i] = 128 - slope(at(x + 6, y), at(x - 6, y), at(x + 2, y), at(x - 2, y)) * 110; d[i + 1] = 128 - slope(at(x, y + 6), at(x, y - 6), at(x, y + 2), at(x, y - 2)) * 110; d[i + 2] = at(x, y) * 255; d[i + 3] = 255; }
}
const LIGHT = { dim: '.850,.735,.580', bright: '1.03,1.035,1.05', under: '.93,.85,.75', crease: '.60,.38,.22', rim: '1.,.790,.510', edge: '.17' };
const f3 = a => `vec3(${a.map(x => x.toFixed(4)).join(',')})`;
const LOW = `vec3 low(float y){return mix(vec3(.74,.58,.40),vec3(1.),smoothstep(-.04,.40,y));}\n`;   // close to the ground, less light gets in
const JAW = `vec3 jaw(vec3 p){float o=max(uF[10],uF[13]*(.35+.65*uF[16]))*smoothstep(.62,.12,abs(p.x))*smoothstep(.30,.75,p.z);p.y-=o*.070*smoothstep(1.50,1.24,p.y);p.z-=o*.018*smoothstep(1.46,1.20,p.y);return p;}\n`;

export function foxCloth({ VERT, skin, air }) {
  const AIR = air(LIGHT), FACE_U = faceUniforms(NF);
  const COAT_VS = n => `attribute vec3 aPos;attribute vec3 aNor;attribute vec4 aCol;attribute vec4 aJ;attribute vec4 aW;attribute float aZ;attribute float aCut;
varying vec3 vP;varying vec3 vN;varying vec3 vW;varying vec4 vC;varying float vZ;varying float vY;varying float vCut;varying vec3 m0;varying vec3 m1;varying vec3 m2;\n${VERT}${skin(n)}${FACE_U}${JAW}
void main(){vP=aPos;vN=aNor;vC=aCol;vZ=aZ;vCut=aCut;mat4 S=skin(aJ,aW);mat3 M=mat3(matrix_model)*mat3(S);m0=M[0];m1=M[1];m2=M[2];vec3 q=aZ<.5?jaw(aPos):aPos;vec3 sp=(S*vec4(q,1.)).xyz;vY=sp.y;vec4 w=matrix_model*vec4(rest(sp),1.);vW=w.xyz;gl_Position=matrix_viewProjection*w;}`;
  const COAT_FS = at => `uniform sampler2D uTex;\nuniform vec3 view_position;\nuniform vec3 uLean;\nuniform vec3 uBib;\nuniform vec4 uRosy;\n${FACE_U}varying vec3 vP;varying vec3 vN;varying vec3 vW;varying vec4 vC;varying float vZ;varying float vY;varying float vCut;varying vec3 m0;varying vec3 m1;varying vec3 m2;\n${AIR}${LOW}const vec3 CREAM=${f3(CREAM.map(x => x / 255))};const vec3 TIP=${f3(TIP.map(x => x / 255))};const vec3 COCOA=${f3(COCOA.map(x => x / 255))};
void main(){vec3 n=normalize(vN),b=pow(abs(n),vec3(4.));b/=b.x+b.y+b.z;
 float nose=step(4.5,vZ)*step(vZ,5.5),muz=step(7.5,vZ)*step(vZ,8.5),lin=step(3.5,vZ)*step(vZ,4.5),leg=step(8.5,vZ),tl=step(1.5,vZ)*step(vZ,2.5);
 float sc=mix(mix(.86,.80,lin),.80,muz),bump=mix(mix(1.05,.95,lin),.40,muz);bump=mix(bump,.12,nose);vec3 dk=mix(vec3(.80,.60,.38),vec3(.93,.80,.64),max(muz,lin));
 vec3 q=vP*sc;vec3 tx=texture2D(uTex,q.zy).xyz,ty=texture2D(uTex,q.xz+.37).xyz,tz=texture2D(uTex,q.xy+.71).xyz;
 vec3 g=(vec3(0.,tx.y-.5,tx.x-.5)*b.x+vec3(ty.x-.5,0.,ty.y-.5)*b.y+vec3(tz.x-.5,tz.y-.5,0.)*b.z)*2.;
 vec3 q2=q*3.1+.13;float h2=(texture2D(uTex,q2.zy).z*b.x+texture2D(uTex,q2.xz).z*b.y+texture2D(uTex,q2.xy).z*b.z)-.5;
 float h=(tx.z*b.x+ty.z*b.y+tz.z*b.z)-.47;
 float brow=vZ<.5?exp(-pow(vP.x/.62,2.)-pow((vP.y-1.62)/.40,2.))*smoothstep(.2,.6,vP.z):0.;vec3 nn=normalize(n+(g-n*dot(g,n))*bump*(1.-.45*brow));vec3 c=vC.rgb;
 float cream=smoothstep(.012,-.012,vCut-h*mix(mix(.10,.05,leg),.16,tl));vec3 two=mix(mix(CREAM,TIP,tl),COCOA,leg);
 two*=mix(vec3(1.),vec3(.99,.955,.91),smoothstep(1.42,1.08,vP.y)*(1.-leg)*(1.-tl));c=mix(c,two,cream);dk=mix(dk,mix(vec3(.93,.80,.64),vec3(.62,.52,.44),leg),cream);
 float k=(h+h2*.30)*(1.-.88*nose)*mix(1.,.55,muz)*mix(1.,mix(.75,1.,leg),cream)*(1.-.45*brow),am=.60;
 if(vZ<.5){vec3 e=(vec3(abs(vP.x),vP.yz)-${at})/vec3(.200,.150,.9);float bl=exp(-dot(e,e)*1.1)*smoothstep(.05,.35,vP.z);k*=1.-.45*bl;c=mix(c,vec3(.985,.520,.390),bl*(.60+.38*uF[17]));c=mix(c,uRosy.rgb,bl*uRosy.a);}
 c=k<0.?mix(c,c*dk,smoothstep(.0,.30,-k)*am*1.45):mix(c,mix(c,mix(mix(vec3(1.,.735,.420)*uLean,vec3(1.,.93,.80)*mix(vec3(1.),uBib,muz),max(max(muz,lin),cream*(1.-leg))),vec3(.72,.44,.26),cream*leg),.55),smoothstep(.0,.36,k)*am*1.1);
 vec3 wn=normalize(mat3(m0,m1,m2)*nn),v=normalize(view_position-vW);float ch=cream*(1.-leg)*(1.-tl)*step(vZ,.5);c=lit(c*(1.+.16*ch*smoothstep(1.50,1.12,vP.y)),wn,mix(vC.a,1.,.55*ch),v)*low(vY);   // the chin stays light, as drawn
 c+=nose*vec3(.30,.20,.14)*pow(max(0.,dot(wn,normalize(uLight+uUp*.06))),14.);
 gl_FragColor=vec4(air(vW)*c,1.);}`;
  const WOOL_VS = n => `attribute vec3 aPos;attribute vec3 iP;attribute vec4 iN;attribute vec4 iT;attribute vec4 iC;attribute vec4 iS;attribute vec4 iJ;attribute vec4 iW;
uniform float uPx;\nuniform float uWide;\nuniform float uSize;\nuniform vec3 uLean;\nvarying vec4 vC;\nvarying float vE;\n${VERT}${AIR}${LOW}${skin(n)}
void main(){float t=aPos.x;vec3 N=normalize(iN.xyz),T=normalize(iT.xyz-N*dot(iT.xyz,N)),Bn=cross(N,T);float L=iS.x*1.10,lift=iS.y,ph=iS.w,k=iS.z;
 // a true curl: the thread turns steadily as it goes, so it closes toward a little loop
 float a=k*t;vec3 D=T*cos(a)+Bn*sin(a);vec3 p=iP+(T*sin(a)+Bn*(1.-cos(a)))*(L/k)+N*(lift*L*sin(t*2.6)+.003);vec3 q=D+N*lift*cos(t*2.6);
 mat4 S=skin(iJ,iW);mat3 M=mat3(matrix_model)*mat3(S);vec3 sp=(S*vec4(p,1.)).xyz;vec4 w=matrix_model*vec4(rest(sp),1.);vec3 v=normalize(view_position-w.xyz),side=normalize(cross(normalize(M*q),v)+1e-5);
 float wd=(iT.w*iT.w*iT.w*.0150+.0052)*uWide*uSize,mn=uPx*.55,al=min(1.,wd/mn);wd=max(wd,mn);w.xyz+=side*aPos.y*wd*.5*(1.-.45*t*t);vE=aPos.y;
 vec3 c=lit(iC.rgb,normalize(M*normalize(N+D*.15)),mix(iN.w,1.,.25*t),v)*low(sp.y);float face=dot(normalize(M*N),v);
 c=mix(c,vec3(1.,.820,.560)*uLean,smoothstep(.45,-.1,face)*.20*smoothstep(.45,.95,iN.w));
 vC=vec4(c*air(w.xyz),al*mix(.25,1.,smoothstep(.15,.75,iN.w))*(.34+.52*fract(ph*3.7))*smoothstep(0.,.08,t)*smoothstep(1.,.72,t)*mix(.30,1.,smoothstep(.0,.42,face))*smoothstep(-.4,.0,face)*smoothstep(-.02,.03,sp.y));
 gl_Position=matrix_viewProjection*w;}`;
  const WOOL_FS = `varying vec4 vC;varying float vE;void main(){gl_FragColor=vec4(vC.rgb*(1.05-.14*vE*vE+.05*vE),vC.a);}`;   // each lock a little round
  const YARN_VS = n => `attribute vec3 aPos;attribute vec3 aNor;attribute vec4 aCol;attribute vec4 aJ;attribute vec4 aW;attribute vec4 aT;
varying vec4 vC;varying vec2 vT;varying vec3 vN;varying vec3 vW;varying vec3 vR;\n${VERT}${skin(n)}
void main(){vR=aPos;vC=aCol;vT=aT.xy;mat4 S=skin(aJ,aW);vN=mat3(matrix_model)*mat3(S)*aNor;vec4 w=matrix_model*vec4(rest((S*vec4(aPos,1.)).xyz),1.);vW=w.xyz;gl_Position=matrix_viewProjection*w;}`;
  const YARN_FS = `uniform sampler2D uTex;\nuniform vec3 view_position;\nvarying vec4 vC;varying vec2 vT;varying vec3 vN;varying vec3 vW;varying vec3 vR;\n${AIR}
void main(){float s=.5+.5*sin(vT.x*6.2832);vec3 t=texture2D(uTex,vR.xy*1.5+vR.z*.7).xyz-.5;float wl=(t.z*.24+t.x*.20)*(1.-.75*smoothstep(0.,.4,vT.y));vec3 n=normalize(vN),v=normalize(view_position-vW);vec3 c=lit(vC.rgb*(1.+wl*vec3(.8,1.,1.25))*mix(vec3(vC.a+.05,vC.a,vC.a-.03),vec3(1.03),s),n,1.,v);
 float sh=smoothstep(.4,1.,vT.y);c=mix(c,c*vec3(.93,.70,.44),sh*smoothstep(.35,-.55,dot(n,uUp))*.8);c+=sh*vec3(.16,.17,.17)*pow(max(0.,dot(n,normalize(uLight-uUp*.04))),6.);gl_FragColor=vec4(air(vW)*c,1.);}`;
  // the patches: uE is +1 on his left eye, -1 on his right, 0 at his mouth. Drawn a hair nearer, so the lumps in his felt never poke through
  const RAD = 'const vec2 RAD=vec2(.099,.150);\n';
  const FACE_VS = (n, head) => `attribute vec3 aPos;attribute vec3 aNor;attribute vec2 aUv;\nuniform float uE;\nuniform float uSize;\n${FACE_U}varying vec2 vU;varying vec3 vW;\n${VERT}${skin(n)}${JAW}${RAD}
void main(){vU=aUv;vec3 q=aPos+aNor*.012;if(uE!=0.){float cl=uE>0.?max(uF[0],uF[1]):max(uF[5],uF[6]);vec2 r=aUv/(RAD*1.15);q+=aNor*.036*(1.-smoothstep(.4,1.,cl))*sqrt(max(0.,1.-dot(r,r)));}else q=jaw(q);
 vec4 w=matrix_model*uB[${head}]*vec4(q,1.);vW=w.xyz;vec4 near=matrix_viewProjection*vec4(vW+normalize(view_position-vW)*.05*uSize,1.);gl_Position=matrix_viewProjection*w;gl_Position.z=near.z/near.w*gl_Position.w;}`;
  const FACE = `uniform sampler2D uTex;\nuniform float uE;\n${FACE_U}varying vec2 vU;varying vec3 vW;\n${AIR}${FACE_KIT}const vec3 THREAD=vec3(.270,.140,.070);${RAD}`;
  const EYE_FS = `${FACE}float F(int i){return uE>0.?uF[i]:uF[i+5];}
void main(){float top=F(0),bot=F(1),tilt=F(2),line=F(3),sz=F(4);vec2 r=RAD*sz,p=vU/r;float x=p.x,cl=max(top,bot),low=smoothstep(.3,1.,bot),bend=mix(-.30,.30,smoothstep(.72,1.,top));bend=mix(bend,-.09,line);
 float yT=mix(mix(1.3,-.30,top)+x*x*bend,.22-.42*x*x,low)+tilt*x,yB=mix(-1.4,.09-.44*x*x,bot);yB=mix(yB,yT,smoothstep(.62,1.,top));
 float e=(length(p)-1.)*min(r.x,r.y),in_=max(e,max((p.y-yT)*r.y*.85,(yB-p.y)*r.y*.85)),open=1.-smoothstep(.78,1.,cl);vec4 o=vec4(0.);
 // a dark brown eye, warmer toward the bottom, with one soft light near the top
 float w=texture2D(uTex,vU*2.1+.2).z-.5;float R=length(p);
 vec3 c=mix(vec3(.400,.250,.140),vec3(.170,.100,.058),smoothstep(-.80,.25,p.y+.35*abs(x)));c*=1.+w*.22;c=mix(c,vec3(.150,.074,.034),smoothstep(.70,.95,R)*.90);
 vec2 s=vec2(uE*vU.x,vU.y)/r,h=(s-vec2(.06,.48))/vec2(.30,.235);float hr=length(h);c=mix(c,vec3(.62,.46,.36),smoothstep(1.55,.60,hr)*.55*smoothstep(.75,.45,cl));c=mix(c,vec3(1.,.965,.915),smoothstep(1.0,.62,hr)*smoothstep(.75,.45,cl));
 o=lay(o,vec3(.52,.27,.10),smoothstep(.030,.0,in_)*.38*open*(1.-cl));   // it sinks into the wool a little
 o=lay(o,c,aa(in_)*open);
 // the lid, a line of thread
 float on=max(smoothstep(.50,.85,cl),line),hl=mix(.95,1.24,smoothstep(.5,1.,cl))+line*.22,xc=clamp(x,-hl,hl);
 float yy=mix(mix(1.3,-.30,top)+xc*xc*bend,.22-.42*xc*xc,low)+tilt*xc,sl=(2.*xc*mix(bend,-.42,low)+tilt)*r.y/r.x,d=length(vec2((x-xc)*r.x,(p.y-yy)*r.y/sqrt(1.+sl*sl)));
 float th=mix(mix(.0125,.0160,smoothstep(.5,1.,cl)),.0195,line)*(1.-.45*smoothstep(.55,1.,abs(xc)/hl))*sqrt(sz);
 vec3 tc=THREAD*(.95+.10*sin((vU.x+vU.y)*240.))*mix(.85,1.30,smoothstep(-th,th,(p.y-yy)*r.y));o=lay(o,tc,aa(d-th)*on);
 // the eyebrow: a small stitch of rust thread, only when a feeling calls for it
 int bi=uE>0.?19:21;float bt=uF[bi],bu=uF[bi+1];vec2 b=vU-vec2(-.01,.330);float bw=.088,bx=clamp(b.x,-bw,bw),by=.020*(1.-bx*bx/(bw*bw))+bt*bx*.62,bs=bt*.62-.040*bx/(bw*bw),bd=length(vec2(b.x-bx,(b.y-by)/sqrt(1.+bs*bs))),bh=.0098*(1.-.40*smoothstep(.45,1.,abs(bx)/bw));
 o=lay(o,vec3(.690,.330,.110),smoothstep(bh+.012,bh-.002,bd)*.35*bu);o=lay(o,vec3(.640,.285,.095)*(.97+.09*sin((b.x-b.y*.7)*190.))*mix(.86,1.18,smoothstep(-bh,bh,b.y-by)),aa(bd-bh)*bu);
 if(o.a<.004)discard;gl_FragColor=vec4(o.rgb*air(vW),o.a);}`;
  const MOUTH_FS = `${FACE}
float bow(float u){return -.066*pow(max(0.,sin(3.14159*min(u,.985)*.975+.03)),.62);}   // two soft scoops, hooked up at the ends
float line(float x,float cu,float sq,float sm,float W){float u=clamp(abs(x)/W,0.,1.);float a=mix(.012-.058*u*u,bow(u),clamp(cu*.5+.5,0.,1.));a=mix(a,-.028+.020*sin(x*52.+.9),sq);return a+sm*(x*.30+.018)*(1.-.0*u);}
void main(){float open=uF[10],wide=uF[11],cu=uF[12],oo=uF[13],sq=uF[14],sh=uF[15],tall=uF[16],sm=uF[18],tg=uF[23];vec2 p=vU-vec2(sh,-.030);
 float sm1=clamp(cu*.5+.5,0.,1.),W=mix(.062,.150,sm1)*wide;W=mix(W,.092,sq);vec4 o=vec4(0.);
 float xc=clamp(p.x,-W,W),f=line(xc,cu,sq,sm,W),e=.002,sl=(line(min(xc+e,W),cu,sq,sm,W)-line(max(xc-e,-W),cu,sq,sm,W))/(2.*e),d=length(vec2(p.x-xc,(p.y-f)/sqrt(1.+min(sl*sl,5.))));
 float th=.0084,g=texture2D(uTex,vU*2.3).z-.5;vec3 deep=vec3(.500,.200,.110),tong=vec3(.940,.500,.360);
 // an open mouth hangs from the smile
 float wo=W*.90,D=.06+.160*open,yb=-D*pow(max(0.,1.-p.x*p.x/(wo*wo)),.42),m=max(max(p.y-f,(yb-p.y)*.75),abs(p.x)-wo)+(1.-smoothstep(.02,.12,open))*.05;
 // or it's a soft round o, tall for a yawn
 vec2 R0=vec2(.042+.112*tall,.056+.076*tall),q=(p-vec2(0.,-.052-.066*tall))/max(R0*smoothstep(0.,.9,oo),vec2(1e-3));float mo=(length(q)-1.)*R0.x*smoothstep(0.,.5,oo)+(1.-smoothstep(.05,.15,oo))*.05;
 float mm=min(m,mo),big=step(.5,oo),lowT=mix(-D,-.052-.066*tall-R0.y*.95,big),tr=mix(wo*.78,R0.x*.90,big);vec2 tq=(p-vec2(0.,lowT+.005))/vec2(tr,mix(D*.64,R0.y*.85,big));
 vec3 c=mix(deep*(1.+g*.4),tong*(1.+g*.25),aa((length(tq)-1.)*.05));c*=mix(.74,1.,smoothstep(0.,-.045,p.y-f));o=lay(o,c,aa(mm));o=lay(o,THREAD,aa(abs(mm)-.0060)*step(mm,.03));
 // the tip of his tongue, for when he's concentrating on his feet
 vec2 bq=(p-vec2(.052,-.076))/vec2(.034,.040);float bl=max((length(bq)-1.)*.034,p.y-f);o=lay(o,vec3(.900,.400,.270)*(1.+g*.2)*mix(.82,1.06,smoothstep(.2,-.6,bq.y)),aa(bl)*tg*(1.-smoothstep(.02,.2,max(open,oo))));
 float a=1.-smoothstep(.15,.6,oo),t=th*(1.-.25*smoothstep(.7,1.,abs(xc)/W));vec3 tc=THREAD*(.95+.12*sin((vU.x-vU.y*.8)*230.));o=lay(o,tc,aa(d-t)*a);
 float ph=length(vec2(p.x+sh*.6*smoothstep(.0,.07,p.y),p.y-clamp(p.y,mix(.012,0.,sm1),.085)));o=lay(o,tc,aa(ph-th*.90)*mix(1.,.0,step(.5,sq)));
 if(o.a<.004)discard;gl_FragColor=vec4(o.rgb*air(vW),o.a);}`;
  const SHADE_FS = `uniform vec3 uSky;\nuniform float uAir;\nvarying vec2 v;void main(){float r=length(v),A=1.-uAir*.9;float a=pow(max(0.,1.-r),1.15)*.40+smoothstep(.70,.18,r)*.26*A;gl_FragColor=vec4(vec3(.38,.26,.18)*uSky,a*mix(.50,.90,A));}`;

  return {
    drawn: { FACE_VS, EYE_FS, MOUTH_FS },   // for the grown fox's cloth (budling-fox.js)
    AIR, chin: `${FACE_U}${JAW}vec3 chin(vec3 p){return jaw(p);}\n`, tile: draw, height, bends: 5, wool: curls, yarn: stitches, COAT_VS, COAT_FS: P => COAT_FS(f3([...P.X.blush, 0.62])), WOOL_VS, WOOL_FS, YARN_VS, YARN_FS, SHADE_FS, start: { uAir: 0, uLean: [1, 1, 1], uBib: [1, 1, 1], uRosy: [0, 0, 0, 0] },
    face(P, kit) {
      const { set, shade } = kit, calm = calmFace(NF); facePatches(P, kit, { vert: FACE_VS(P.bones.length, P.bones.findIndex(b => b.name === 'head')), eye: EYE_FS, mouth: MOUTH_FS });
      set('uLean', P.lean.base); set('uBib', P.lean.belly); set('uRosy', P.rosy ? [...P.rosy.colour, P.rosy.by] : [0, 0, 0, 0]);
      return more => {
        const N = more.nap || 0, W = more.walk || 0, air = more.air || 0, root = more.shifts?.root || [0, 0, 0], k = 1 - air * 0.12;
        set('uF[0]', more.face ? Float32Array.from(more.face) : calm); set('uAir', air);
        shade.e.setLocalPosition(root[0] + N * 0.34, 0.03, root[2] + 0.02 - N * 0.04 - W * 0.22); shade.e.setLocalScale((1.36 + N * 0.24 - W * 0.10) * k, 1, (1.30 + N * 0.06 + W * 0.40) * k);
      };
    },
  };
}
