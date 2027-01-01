// The Axolotl Budling's studio page (CH-32), grown from the Hatchling's wool (../felt-axolotl/main.js) and the Bear Budling's page (../bear-budling/main.js).
// Everything he is comes from axolotl-budling.glb; how he moves is pose.js. His voice is the family's own Hearthspeech, unchanged.
import * as THREE from 'three';
import GLB from './axolotl-budling.b64';
import VOICE from './voice.b64';
import * as MV from './pose.js';
const {look,rest,walk,stand,nap,stretch,wiggle,flare,peek,paddle,shore,carry,lean,mood,MOODS,RANGE,mix,blend,plus,STEP,STRIDE,STRETCH,FLARE,PEEK,SHORE,CARRY,PAT,NF}=MV;
THREE.ColorManagement.enabled=false;
let seed=5;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const $=i=>document.getElementById(i),canvas=$('c'),TEST=window.__TEST;
const R=new THREE.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:!!TEST});R.outputColorSpace=THREE.LinearSRGBColorSpace;R.setClearColor(new THREE.Color(250/255,236/255,219/255),1);
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(26,1,1,60);
// ---- read the model file ----
const buf=Uint8Array.from(atob(GLB),c=>c.charCodeAt(0)).buffer,dv=new DataView(buf),jl=dv.getUint32(12,true),J=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,20,jl))),B0=28+jl,X=J.extras;
const acc=i=>{const a=J.accessors[i],b=J.bufferViews[a.bufferView],n={SCALAR:1,VEC3:3,VEC4:4,MAT4:16}[a.type]*a.count,T={5126:Float32Array,5123:Uint16Array,5121:Uint8Array}[a.componentType];return new T(buf.slice(B0+b.byteOffset,B0+b.byteOffset+n*T.BYTES_PER_ELEMENT))};
const A=J.meshes[0].primitives[0].attributes,pos=acc(A.POSITION),nor=acc(A.NORMAL),col=acc(A.COLOR_0),jnt=acc(A.JOINTS_0),wgt=acc(A.WEIGHTS_0),zone=acc(A._ZONE),ALL=acc(J.meshes[0].primitives[0].indices),NV=pos.length/3;
const bones=J.nodes.filter((n,i)=>J.skins[0].joints.includes(i)).map(n=>({name:n.name,at:new THREE.Vector3(...n.translation),kids:(n.children||[]).filter(k=>J.skins[0].joints.includes(k)),par:-1,w:new THREE.Matrix4(),rest:new THREE.Vector3()}));
bones.forEach((b,i)=>b.kids.forEach(k=>bones[k].par=i));bones.forEach(b=>{b.rest.copy(b.at);if(b.par>=0)b.rest.add(bones[b.par].rest)});
const NB=bones.length,mats=Array.from({length:NB},()=>new THREE.Matrix4()),byName=Object.fromEntries(bones.map((b,i)=>[b.name,i]));
// What his two people's charts give him. The sheet's pair: sage and waves on his own left, lavender and scallops on his right, freckles, a long sweeping fin
const WEAR={A:'#98cc86',B:'#ad94ea',left:'waves',right:'scallops',mark:'freckles',tail:'sweep',bud:'crescent',...(window.__WEAR||{})};
const POS0=pos.slice(),TB=[1,2,3,4].map(i=>bones[byName['tail'+i]]);let idx;const TZ=Object.fromEntries(Object.entries(X.tails).map(([k,t])=>[k,t.zone]));
function wear(){seed=5;X.tails[WEAR.tail].bones.forEach((p,i)=>{TB[i].rest.set(...p);const q=i?TB[i-1].rest:bones[TB[i].par].rest;TB[i].at.copy(TB[i].rest).sub(q)});MV.rig(bones);MV.fin(WEAR.tail);const off=Object.entries(TZ).filter(([k])=>k!==WEAR.tail).map(([,z])=>z);idx=ALL.filter((_,i)=>!off.includes(zone[ALL[i-i%3]]))}
wear();
const U={uFelt:{value:1},uShade:{value:1},uTex:{value:null},uPx:{value:.005},uWide:{value:1.7},uB:{value:mats},uF:{value:new Float32Array(NF)},uFloor:{value:.012},uRosy:{value:0},uPool:{value:new THREE.Vector4(0,0,1,1)},uDip:{value:0},uTurn:{value:0}};
// ---- matted wool tile: curly strands drawn over and over, then read back as height ----
function woolTile(S=1024){
  const c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d',{willReadFrequently:true});
  g.fillStyle='rgb(128,128,128)';g.fillRect(0,0,S,S);g.lineCap='round';
  const wrap=(x,y,r,f)=>{for(const a of[-S,0,S])for(const b of[-S,0,S])if(x+a>-r&&x+a<S+r&&y+b>-r&&y+b<S+r){g.save();g.translate(x+a,y+b);f();g.restore()}};
  for(let i=0;i<420;i++){const r=26+rnd()*60,x=rnd()*S,y=rnd()*S,l=rnd()<.5?70:190,a=.10+rnd()*.12;
    wrap(x,y,r,()=>{const q=g.createRadialGradient(0,0,0,0,0,r);q.addColorStop(0,`rgba(${l},${l},${l},${a})`);q.addColorStop(1,`rgba(${l},${l},${l},0)`);g.fillStyle=q;g.fillRect(-r,-r,2*r,2*r)})}
  for(let i=0;i<9500;i++){const x=rnd()*S,y=rnd()*S,L=22+rnd()*rnd()*120;let an=rnd()*6.283;const k=(rnd()-.5)*.55,n=7,st=L/n;
    const light=rnd()<.30+.4*i/9500,l=light?205+rnd()*50:28+rnd()*60,a=(light?.22:.17)+rnd()*.25,w=.9+rnd()*2;
    const pts=[[0,0]];let px=0,py=0;for(let j=0;j<n;j++){an+=k+(rnd()-.5)*.5;px+=Math.cos(an)*st;py+=Math.sin(an)*st;pts.push([px,py])}
    wrap(x,y,L,()=>{g.strokeStyle=`rgba(${l|0},${l|0},${l|0},${a})`;g.lineWidth=w;g.beginPath();g.moveTo(0,0);for(let j=1;j<n;j++){const p=pts[j],q=pts[j+1];g.quadraticCurveTo(p[0],p[1],(p[0]+q[0])/2,(p[1]+q[1])/2)}g.stroke()})}
  const im=g.getImageData(0,0,S,S),d=im.data,h=new Float32Array(S*S);for(let i=0;i<S*S;i++)h[i]=d[i*4]/255;
  const m=S-1;for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x;
    const dx=h[y*S+((x+2)&m)]-h[y*S+((x-2)&m)]+h[y*S+((x+1)&m)]-h[y*S+((x-1)&m)],dy=h[((y+2)&m)*S+x]-h[((y-2)&m)*S+x]+h[((y+1)&m)*S+x]-h[((y-1)&m)*S+x];
    d[i*4]=128-dx*110;d[i*4+1]=128-dy*110;d[i*4+2]=h[i]*255;d[i*4+3]=255}
  const t=new THREE.DataTexture(new Uint8Array(d.buffer.slice(0)),S,S);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t}
U.uTex.value=woolTile();
const BANK=`uniform vec4 uPool;uniform float uDip,uTurn;
// below the ground he is only seen through the pond: anything past its edge is behind the bank
void bank(vec3 w){if(uDip<.5||w.y>-.05)return;vec3 d=cameraPosition-w;vec2 p=(w+d*((-.06-w.y)/d.y)).xz;float c=cos(uTurn),s=sin(uTurn);p=vec2(c*p.x-s*p.y,s*p.x+c*p.y);p=(p-uPool.xy)/uPool.zw;float an=atan(p.y,p.x),e=length(p)*(1.+.018*sin(an*5.+1.)+.012*sin(an*9.));if(e>.985)discard;}
`;
const LIGHT=`vec3 lit(vec3 c,vec3 n,float ao,vec3 v,float on){
  if(on<.5)return c;
  vec3 L=normalize(vec3(-.30,.86,.50));
  float w=.5+.5*dot(n,L); w=w*w*(3.-2.*w);
  float under=smoothstep(.2,-.9,n.y);
  c*=mix(vec3(.87,.79,.77),vec3(1.045,1.045,1.045),w);
  c*=mix(vec3(1.),vec3(.95,.90,.885),under);
  float a=clamp(ao,0.,1.); a=mix(a,1.,.10);
  c*=mix(vec3(.60,.36,.345),vec3(1.),smoothstep(0.,1.,pow(a,.72)));
  float rim=pow(1.-clamp(dot(n,v),0.,1.),2.6);
  c=mix(c,vec3(1.,.90,.865),rim*.30*smoothstep(-.7,.5,n.y)*a);
  return c;}`;

const f3=(...a)=>`vec3(${a.map(x=>x.toFixed(3)).join(',')})`;
const SKIN=`uniform mat4 uB[${NB}];uniform float uFloor;mat4 skin(vec4 j,vec4 w){return uB[int(j.x+.5)]*w.x+uB[int(j.y+.5)]*w.y+uB[int(j.z+.5)]*w.z+uB[int(j.w+.5)]*w.w;}
vec3 rest(vec3 p){float f=uFloor;return p.y<f?vec3(p.x*(1.+(f-p.y)*.10),f-.004*smoothstep(0.,-.5,p.y-f),p.z):p;}`;   // soft felt flattens where it meets the ground
const at=(g,n,a,s,z)=>g.setAttribute(n,new THREE.BufferAttribute(a,s,z));
const bodyG=new THREE.BufferGeometry();at(bodyG,'position',pos,3);at(bodyG,'normal',nor,3);at(bodyG,'color2',col,4,true);at(bodyG,'aJ',jnt,4);at(bodyG,'aW',wgt,4,true);at(bodyG,'aZ',zone,1);bodyG.setIndex(new THREE.BufferAttribute(idx,1));
const root=new THREE.Group();scene.add(root);
// where the pearl cream is on his front: from his throat, narrowing down between his paws. d<0 is cream
const CREAM=[254,221,190],bib=y=>.13+.28*Math.min(1,Math.max(0,(y-.02)/1.0))**.8,patchAt=(z,x,y,zz)=>z===1&&zz>.05?Math.abs(x)-bib(y):1;
const PETAL=z=>z===3||z===2||z===4||z===5;
const skinMat=new THREE.ShaderMaterial({uniforms:U,vertexShader:`attribute vec4 color2,aJ,aW;attribute float aZ;varying vec3 vP,vN,vW;varying vec4 vC;varying float vZ,vY;varying vec3 m0,m1,m2;${SKIN}
void main(){vP=position;vN=normal;vC=color2;vZ=aZ;mat4 S=skin(aJ,aW);mat3 M=mat3(modelMatrix)*mat3(S);m0=M[0];m1=M[1];m2=M[2];vec3 sp=(S*vec4(position,1.)).xyz;vY=sp.y;vec4 w=modelMatrix*vec4(rest(sp),1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`
uniform sampler2D uTex;uniform float uFelt,uShade,uRosy,uF[${NF}];varying vec3 vP,vN,vW;varying vec4 vC;varying float vZ,vY;varying vec3 m0,m1,m2;${LIGHT}${BANK}
void main(){bank(vW);vec3 n=normalize(vN),b=pow(abs(n),vec3(4.));b/=b.x+b.y+b.z;
 float petal=step(1.5,vZ)*step(vZ,5.5),pad=step(10.5,vZ);float sc=mix(.80,.86,petal),lump=mix(.50,.58,petal),bump=mix(.74,.74,petal);bump=mix(bump,.25,pad);vec3 dk=mix(vec3(.90,.68,.62),vec3(.82,.56,.60),petal);
 vec3 q=vP*sc;vec3 tx=texture2D(uTex,q.zy).xyz,ty=texture2D(uTex,q.xz+.37).xyz,tz=texture2D(uTex,q.xy+.71).xyz;
 vec3 g=(vec3(0.,tx.y-.5,tx.x-.5)*b.x+vec3(ty.x-.5,0.,ty.y-.5)*b.y+vec3(tz.x-.5,tz.y-.5,0.)*b.z)*2.;
 vec3 q2=q*2.7+.13;float h2=(texture2D(uTex,q2.zy).z*b.x+texture2D(uTex,q2.xz).z*b.y+texture2D(uTex,q2.xy).z*b.z)-.5;
 vec3 q3=q*.42+.51;vec3 lx=texture2D(uTex,q3.zy,2.5).xyz,ly=texture2D(uTex,q3.xz,2.5).xyz,lz=texture2D(uTex,q3.xy,2.5).xyz;
 g+=(vec3(0.,lx.y-.5,lx.x-.5)*b.x+vec3(ly.x-.5,0.,ly.y-.5)*b.y+vec3(lz.x-.5,lz.y-.5,0.)*b.z)*3.;
 float h=((tx.z*b.x+ty.z*b.y+tz.z*b.z)-.5)*.95+h2*.30+((lx.z*b.x+ly.z*b.y+lz.z*b.z)-.5)*lump;
 vec3 nn=normalize(n+(g-n*dot(g,n))*bump*uFelt);vec3 c=vC.rgb;float k=h*uFelt*(1.-.6*pad),am=.50;
 if(vZ>.5&&vZ<1.5&&vP.z>.05){float d=abs(vP.x)-(.13+.28*pow(clamp((vP.y-.02)/1.,0.,1.),.8));float cr=smoothstep(.016,-.016,d-h*.05*uFelt);c=mix(c,${f3(...[254,226,203].map(x=>x/255))}*mix(1.,.94,smoothstep(.6,.1,vP.y)),cr);dk=mix(dk,vec3(.94,.84,.76),cr);}
 if(vZ<.5){vec3 e=(vec3(abs(vP.x),vP.yz)-${f3(X.blush[0],X.blush[1],.60)})/vec3(.25,.19,.7);float bl=exp(-dot(e,e)*1.1)*smoothstep(.05,.35,vP.z);c=mix(c,vec3(.960,.420,.480),bl*min(1.,uF[17]*.62+uRosy*.55));}
 c=k<0.?mix(c,c*dk,clamp(-k*3.2,0.,1.)*am*1.5):mix(c,mix(c,vec3(1.,.93,.90),.62),clamp(k*2.6,0.,1.)*am);
 vec3 v=normalize(cameraPosition-vW);gl_FragColor=vec4(lit(c,normalize(mat3(m0,m1,m2)*nn),vC.a,v,uShade),1.);}`});
const bodyM=new THREE.Mesh(bodyG,skinMat);bodyM.frustumCulled=false;root.add(bodyM);
// ---- short velvet pile: every fibre is rooted on the coat and follows the same bones ----
const spots=()=>(X.marks[WEAR.mark]||[]).flatMap(m=>m.p.map(q=>[...q,m.r+.018]));
const COUNT=TEST?.wool||30000,E0=X.eyeAt,GROW=z=>z===11?{d:0}:PETAL(z)?{d:.75,len:.050,st:.02,pale:[255,194,188]}:{d:1,len:.056,st:.02,pale:[255,226,208]};
const makeFur=()=>{const SPOTS=spots(),F=idx.length/3,cdf=new Float32Array(F);let sum=0;const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();
  for(let f=0;f<F;f++){a.fromArray(pos,idx[f*3]*3);b.fromArray(pos,idx[f*3+1]*3).sub(a);c.fromArray(pos,idx[f*3+2]*3).sub(a);sum+=b.cross(c).length()*GROW(zone[idx[f*3]]).d;cdf[f]=sum}
  const iP=new Float32Array(COUNT*3),iS=new Float32Array(COUNT*4),iN=new Int8Array(COUNT*4),iT=new Int8Array(COUNT*4),iC=new Uint8Array(COUNT*4),iJ=new Uint8Array(COUNT*4),iW=new Uint8Array(COUNT*4);let k=0,gd=0;
  while(k<COUNT&&gd++<COUNT*3){const r=rnd()*sum;let lo=0,hi=F-1;while(lo<hi){const m=lo+hi>>1;cdf[m]<r?lo=m+1:hi=m}
    let u=rnd(),v=rnd();if(u+v>1){u=1-u;v=1-v}const w=1-u-v,i0=idx[lo*3],i1=idx[lo*3+1],i2=idx[lo*3+2],o=GROW(zone[i0]),z=zone[i0],mxA=(q,s,j)=>q[i0*s+j]*w+q[i1*s+j]*u+q[i2*s+j]*v;
    const p=[mxA(pos,3,0),mxA(pos,3,1),mxA(pos,3,2)];let near=1,mu=1;
    const ax=Math.abs(p[0]);let cream=false;
    if(z===0){const e=p[2]>.3?Math.hypot((ax-E0[0])/.158,(p[1]-E0[1])/.212):9,m=p[2]>.5?Math.hypot(p[0]/.26,(p[1]-1.85)/.085):9;if(e<1.02||m<1)continue;near=Math.min(1,.35+.6*Math.min(e-1,m-1))*(ax<.035&&(p[1]>2.2||p[2]<.2)?.35:1);if(p[2]>.2)mu=Math.min(1,.25+.75*Math.max(0,Math.hypot((ax-X.blush[0])/.25,(p[1]-X.blush[1])/.19)-.5));if(SPOTS.some(s=>(s[0]-p[0])**2+(s[1]-p[1])**2+(s[2]-p[2])**2<s[3]*s[3]))continue}
    else if(!PETAL(z)){if(p[1]<.03||(z===1&&p[1]>1.20&&p[2]>-.1))continue;near=p[1]<.15?.5:z===1&&ax<.035&&p[2]<0?.35:1;const d=patchAt(z,...p);cream=d<0;if(Math.abs(d)<.03)near*=.5}
    iP.set(p,k*3);for(let j=0;j<3;j++)iN[k*4+j]=mxA(nor,3,j)*127;iN[k*4+3]=mxA(col,4,3)/255*127;
    const th=rnd()*6.283,q=rnd()*2-1,s1=Math.sqrt(1-q*q);iT[k*4]=s1*Math.cos(th)*127;iT[k*4+1]=s1*Math.sin(th)*127;iT[k*4+2]=q*127;iT[k*4+3]=rnd()*127;
    const stray=rnd()<o.st,lt=rnd(),s=lt<.70?.20+.55*rnd():0,dk=lt>.93?.93:1,tn=o.pale;for(let j=0;j<3;j++)iC[k*4+j]=Math.min(255,((cream?CREAM[j]:mxA(col,4,j))*(1-s*mu)+tn[j]*s*mu)*dk);iC[k*4+3]=255;
    const big=w>u?(w>v?i0:i2):(u>v?i1:i2);for(let j=0;j<4;j++){iJ[k*4+j]=jnt[big*4+j];iW[k*4+j]=wgt[big*4+j]}
    iS[k*4]=(stray?o.len*(1.1+rnd()*.9):o.len*(.5+rnd()))*near;iS[k*4+1]=stray?.10+rnd()*.26:.02+rnd()*.10;iS[k*4+2]=(rnd()-.5)*(stray?5:4.6);iS[k*4+3]=rnd()*6.283;k++}
  const SEG=3,rp=[],ri=[];for(let i=0;i<=SEG;i++){rp.push(i/SEG,-1,0,i/SEG,1,0);if(i<SEG){const n=i*2;ri.push(n,n+1,n+2,n+1,n+3,n+2)}}
  const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(rp),3));g.setIndex(ri);const I=(n,a,z)=>g.setAttribute(n,new THREE.InstancedBufferAttribute(a,n==='iP'?3:4,z));I('iP',iP);I('iS',iS);I('iN',iN,true);I('iT',iT,true);I('iC',iC,true);I('iJ',iJ,false);I('iW',iW,true);g.userData.full=k;g.instanceCount=k;return g};let fur=makeFur();
const furMat=new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:`
attribute vec3 iP;attribute vec4 iN,iT,iC,iS,iJ,iW;uniform float uPx,uShade,uWide,uDip;varying vec4 vC;${LIGHT}${SKIN}
void main(){float t=position.x;vec3 N=normalize(iN.xyz),T=normalize(iT.xyz-N*dot(iT.xyz,N)),Bn=cross(N,T);float L=iS.x*mix(1.,1.18,uWide-1.),lift=iS.y,ph=iS.w,a=iS.z*t*1.2;vec3 D=T*cos(a)+Bn*sin(a);
 vec3 p=iP+D*L*t*(1.-.18*t)+N*(lift*L*sin(t*2.4)+.003)+Bn*sin(t*7.+ph)*L*.09+N*sin(t*9.+ph*2.)*L*.035*lift;vec3 q=D+Bn*cos(t*7.+ph)*.5;
 mat4 S=skin(iJ,iW);mat3 M=mat3(modelMatrix)*mat3(S);vec3 sp=(S*vec4(p,1.)).xyz;vec4 w=modelMatrix*vec4(rest(sp),1.);vec3 v=normalize(cameraPosition-w.xyz),side=normalize(cross(normalize(M*q),v)+1e-5);
 float wd=(iT.w*.0052+.0022)*uWide,mn=uPx*.55,al=min(1.,wd/mn);wd=max(wd,mn);w.xyz+=side*position.y*wd*.5*(1.-.55*t*t);
 vec3 c=lit(iC.rgb,normalize(M*normalize(N+D*.15)),mix(iN.w,1.,.65*t),v,uShade);float face=dot(normalize(M*N),v);
 c=mix(c,vec3(1.,.93,.895),smoothstep(.45,-.1,face)*.40*smoothstep(.45,.95,iN.w));
 vC=vec4(c,al*(.20+.42*fract(ph*3.7))*smoothstep(0.,.08,t)*smoothstep(1.,.72,t)*mix(.45,1.,smoothstep(.0,.35,face))*smoothstep(-.4,.0,face)*smoothstep(-.02,.03,sp.y-uFloor)*(uDip>.5?smoothstep(-.06,-.02,sp.y):1.));
 gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`varying vec4 vC;void main(){gl_FragColor=vC;}`});
const furM=new THREE.Mesh(fur,furMat);furM.frustumCulled=false;furM.renderOrder=5;root.add(furM);
// ---- yarn, seams, stitches, pearls and his Moon mark, all one piece, pinned to the nearest felt ----
const makeThread=()=>{const cell=.09,grid=new Map(),K=(x,y,z)=>Math.floor(x/cell)+','+Math.floor(y/cell)+','+Math.floor(z/cell);for(let i=0;i<NV;i++){const k=K(pos[i*3],pos[i*3+1],pos[i*3+2]);(grid.get(k)||grid.set(k,[]).get(k)).push(i)}
  const near=(p,zn)=>{let best=0,bd=1e9;for(let r=1;r<4&&bd>1e8;r++)for(let x=-r;x<=r;x++)for(let y=-r;y<=r;y++)for(let z=-r;z<=r;z++)for(const i of grid.get(K(p.x+x*cell,p.y+y*cell,p.z+z*cell))||[]){if(zn!=null&&zone[i]!==zn)continue;const d=(pos[i*3]-p.x)**2+(pos[i*3+1]-p.y)**2+(pos[i*3+2]-p.z)**2;if(d<bd){bd=d;best=i}}return best};
  const P=[],N=[],C2=[],Jn=[],Wt=[],Tw=[],Ix=[],V3=a=>new THREE.Vector3(...a);
  // fl flattens it against the felt; gl is how much it shines
  const tube=(pts,r,rgb,tw,dk,zn,seg,shape,fl,gl=0)=>{const cv=new THREE.CatmullRomCurve3(pts),n=seg||pts.length*2,fr=cv.computeFrenetFrames(n,false),b0=P.length/3,Q=gl?10:6;for(let i=0;i<=n;i++){const c=cv.getPointAt(i/n),v=near(c,zn),e=shape?shape(i/n):Math.min(1,Math.sin(Math.PI*Math.min(.5,Math.min(i,n-i)*.5))+.15);const nv=new THREE.Vector3(nor[v*3],nor[v*3+1],nor[v*3+2]);for(let j=0;j<=Q;j++){const a=j/Q*6.2832,d=fr.normals[i].clone().multiplyScalar(Math.cos(a)).addScaledVector(fr.binormals[i],Math.sin(a)),o=d.clone();if(fl)o.addScaledVector(nv,-o.dot(nv)*fl);P.push(c.x+o.x*r*e,c.y+o.y*r*e,c.z+o.z*r*e);N.push(d.x,d.y,d.z);C2.push(rgb[0],rgb[1],rgb[2],dk*255);Tw.push(i/n*tw+j/Q*2,gl||(tw?0:.35));for(let q=0;q<4;q++){Jn.push(jnt[v*4+q]);Wt.push(wgt[v*4+q])}if(i<n&&j<Q){const o=b0+i*(Q+1)+j;Ix.push(o,o+1,o+Q+1,o+1,o+Q+2,o+Q+1)}}}};
  const flip=l=>l.map(t=>({...t,p:t.p.map(([x,y,z])=>[-x,y,z])})),CORD=[255,226,196],GOLD=[250,205,120],VEIN=[250,176,182],off=Object.entries(TZ).filter(([k])=>k!==WEAR.tail).map(([,z])=>z),dot=s=>Math.sqrt(Math.max(.02,1-(2*s-1)**2)),swell=s=>Math.max(.05,Math.sin(Math.PI*Math.pow(s,.85))**.8);
  for(const t of[...X.threads,...X.venus[WEAR.left],...flip(X.venus[WEAR.right]),...(X.marks[WEAR.mark]||[])]){if(off.includes(t.z))continue;const p=t.p.map(V3),z=t.z;
    if(t.k==='toe')tube(p,.0085,[214,118,112],2,.88,z,12);if(t.k==='bib')tube(p,.0075,[240,190,160],6,.90,z,40);if(t.k==='cuff')tube(p,.0165,CORD,11,.90,z,60);if(t.k==='edge')tube(p,.036,CORD,p.length*.24,.86,z,p.length);if(t.k==='wave')tube(p,t.r,CORD,p.length*.20,.88,z,Math.min(150,p.length));
    if(t.k==='vein')tube(p,.0135,VEIN,0,.96,z,20,s=>1-.55*s);if(t.k==='veinlet')tube(p,.0095,VEIN,0,.96,z,10,s=>1-.6*s);if(t.k==='stem')tube(p,t.r,CORD,0,.96,z,14);if(t.k==='leaf')tube(p,t.r,CORD,0,.98,z,18,swell,.40);if(t.k==='drop')tube(p,t.r,CORD,0,.98,z,18,s=>Math.max(.05,Math.sin(Math.PI*s**1.7)**.75),.35);
    if(t.k==='moon')tube(p,t.r,GOLD,0,1,z,44,s=>Math.max(.05,Math.sin(Math.PI*s)**.85),.45,1);if(t.k==='petal')tube(p,t.r,[255,222,164],0,1,z,18,dot,.45,.5);if(t.k==='freckle')tube(p,t.r,[168,138,200],0,1,z,10,dot,.55,.3);if(t.k==='pearl')tube(p,t.r,[255,240,234],0,1,z,8,dot,.30,.7);
    if(t.k==='seam'){const cv=new THREE.CatmullRomCurve3(p),T=cv.getLength();tube(p,.0048,[226,146,140],10,.92,z,110);
      for(let s=.020;s+.105<T;s+=.128){const q=[],l=.094*(.92+rnd()*.16);let v=near(cv.getPointAt((s+l/2)/T),z);const up=new THREE.Vector3(nor[v*3],nor[v*3+1],nor[v*3+2]);for(let j=0;j<=6;j++)q.push(cv.getPointAt((s+l*j/6)/T).addScaledVector(up,Math.sin(j/6*Math.PI)*.012+.002));tube(q,.021,[255,226,200],1.5,.93,z,8)}}}
  const g=new THREE.BufferGeometry();at(g,'position',new Float32Array(P),3);at(g,'normal',new Float32Array(N),3);at(g,'color2',new Uint8Array(C2),4,true);at(g,'aJ',new Uint8Array(Jn),4);at(g,'aW',new Uint8Array(Wt),4,true);at(g,'aT',new Float32Array(Tw),2);g.setIndex(Ix);
  return new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:U,side:THREE.DoubleSide,vertexShader:`attribute vec4 color2,aJ,aW;attribute vec2 aT;varying vec4 vC;varying vec2 vT;varying vec3 vN,vW,vR;${SKIN}void main(){vR=position;vC=color2;vT=aT;mat4 S=skin(aJ,aW);vN=mat3(modelMatrix)*mat3(S)*normal;vec4 w=modelMatrix*vec4(rest((S*vec4(position,1.)).xyz),1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`uniform sampler2D uTex;uniform float uShade;varying vec4 vC;varying vec2 vT;varying vec3 vN,vW,vR;${LIGHT}${BANK}void main(){bank(vW);float s=.5+.5*sin(vT.x*6.2832);vec3 t=texture2D(uTex,vR.xy*1.5+vR.z*.7).xyz-.5;float wl=(t.z*.24+t.x*.20)*(1.-.75*smoothstep(0.,.4,vT.y));vec3 n=normalize(vN),v=normalize(cameraPosition-vW);vec3 c=lit(vC.rgb*(1.+wl*vec3(.8,1.,1.25))*mix(vec3(vC.a+.05,vC.a,vC.a-.03),vec3(1.03),s),n,1.,v,uShade);
   float sh=smoothstep(.4,1.,vT.y);c=mix(c,c*vec3(.93,.70,.44),sh*smoothstep(.35,-.55,n.y)*.8);c+=sh*vec3(.16,.17,.17)*pow(max(0.,dot(n,normalize(vec3(-.25,.80,.60)))),6.)*uShade;gl_FragColor=vec4(c,1.);}`}))};let thr=makeThread();thr.frustumCulled=false;root.add(thr);
// ---- his two lily buds, closed. Each is one small piece hung from his chest on a hinge of its own ----
const lp=J.meshes[1].primitives[0],BUD=[];
{const g0=new THREE.BufferGeometry();at(g0,'position',acc(lp.attributes.POSITION),3);at(g0,'normal',acc(lp.attributes.NORMAL),3);g0.setIndex(new THREE.BufferAttribute(acc(lp.indices),1));
 const V=`varying vec3 vP,vN,vW;void main(){vP=position;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}`;
 const leafM=()=>new THREE.ShaderMaterial({uniforms:{...U,uC:{value:new THREE.Vector3()}},vertexShader:V,fragmentShader:`uniform sampler2D uTex;uniform vec3 uC;uniform float uShade,uFelt;varying vec3 vP,vN,vW;${LIGHT}void main(){vec3 n=normalize(vN);float an=atan(vP.z,vP.x);vec2 m=vec2(an*.55,vP.y*1.1);vec3 t=texture2D(uTex,m).xyz-.5,u=texture2D(uTex,m*2.9).xyz-.5;n=normalize(n+vec3(t.x+u.x*.5,t.y+u.y*.5,0.)*.45*uFelt);
  float pet=abs(fract(an*8./6.28318+.5)-.5)*2.,y=vP.y/${X.buds.H.toFixed(3)};vec3 c=uC*(1.+(t.z*.42+u.z*.30)*uFelt);c=mix(c,c*vec3(.72,.68,.70),smoothstep(.80,1.,pet)*smoothstep(1.,.5,y)*.75);c=mix(c,min(vec3(1.),c*1.16+.05),smoothstep(.55,1.,y)*.55);float ao=mix(.55,1.,smoothstep(.0,.35,y));gl_FragColor=vec4(lit(c,n,ao,normalize(cameraPosition-vW),uShade),1.);}`});
 const goldM=new THREE.ShaderMaterial({uniforms:U,vertexShader:V,fragmentShader:`uniform float uShade;varying vec3 vP,vN,vW;${LIGHT}void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-vW);vec3 c=lit(vec3(.980,.800,.470),n,1.,v,uShade);c+=vec3(.14,.13,.10)*pow(max(0.,dot(n,normalize(vec3(-.25,.80,.60)))),6.)*uShade;gl_FragColor=vec4(c,1.);}`});
 ['L','R'].forEach((S,i)=>{const n=J.nodes.find(n=>n.name==='bud.'+S),m=new THREE.Group(),leaf=new THREE.Mesh(g0,leafM());
  const P=[],N=[],I=[];for(const line of X.buds.crescent[i]){const cv=new THREE.CatmullRomCurve3(line.map(q=>new THREE.Vector3(...q))),fr=cv.computeFrenetFrames(40,false),b0=P.length/3;for(let a=0;a<=40;a++){const c=cv.getPointAt(a/40),e=Math.max(.05,Math.sin(Math.PI*a/40)**.85),o=c.clone().setY((c.y-X.buds.H*.4)*.8).normalize();for(let b=0;b<=9;b++){const w=b/9*6.2832,d=fr.normals[a].clone().multiplyScalar(Math.cos(w)).addScaledVector(fr.binormals[a],Math.sin(w)),f=d.clone().addScaledVector(o,-d.dot(o)*.45);P.push(c.x+f.x*.046*e,c.y+f.y*.046*e,c.z+f.z*.046*e);N.push(d.x,d.y,d.z);if(a<40&&b<9){const k=b0+a*10+b;I.push(k,k+1,k+10,k+1,k+11,k+10)}}}}
  const gc=new THREE.BufferGeometry();gc.setAttribute('position',new THREE.Float32BufferAttribute(P,3));gc.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));gc.setIndex(I);goldM.side=THREE.DoubleSide;const moon=new THREE.Mesh(gc,goldM);leaf.frustumCulled=moon.frustumCulled=false;m.add(leaf,moon);m.matrixAutoUpdate=false;root.add(m);BUD.push({m,leaf,moon,sd:i?-1:1,at:new THREE.Vector3(...n.translation),q:new THREE.Quaternion(...n.rotation)})})}
const LEAF={'#ad94ea':[184,152,196],'#98cc86':[172,176,124],'#ffd866':[250,208,116],'#ff9f86':[246,154,126]};
const paintBuds=()=>[WEAR.A,WEAR.B].forEach((h,i)=>{BUD[i].leaf.material.uniforms.uC.value.set(...LEAF[h].map(x=>x/255));BUD[i].moon.visible=WEAR.bud==='crescent'});paintBuds();
const bq=new THREE.Quaternion(),b2=new THREE.Quaternion(),bm=new THREE.Matrix4(),bp=new THREE.Vector3(),bs=new THREE.Vector3(),se=new THREE.Vector3(),v3b=new THREE.Vector3(),XB=new THREE.Vector3(1,0,0),ZA=new THREE.Vector3(0,0,1);
// each bud turns with his chest but sits on the patch of skin it's sewn to, so it stays on when he curls up; a lift tips it back and up off his shoulders and lets its petals loosen a very little; it never opens
function hinge(p){BUD.forEach((b,i)=>{const a=(p.bud||[0,0])[i];bq.setFromAxisAngle(XB,-a*.62).multiply(b2.setFromAxisAngle(ZA,b.sd*a*.10)).multiply(b.q);bp.copy(b.at);bp.y+=Math.max(0,a)*.05;bs.set(1+a*.05,1+a*.07,1+a*.05);b.m.matrix.multiplyMatrices(bones[byName.chest].w,bm.compose(bp,bq,bs));se.set(0,0,0);for(const[j,w]of X.buds.seat[i])se.addScaledVector(v3b.copy(b.at).add(bones[byName.chest].rest).applyMatrix4(mats[j]),w);se.sub(v3b.copy(b.at).applyMatrix4(bones[byName.chest].w));b.m.matrix.elements[12]+=se.x;b.m.matrix.elements[13]+=se.y;b.m.matrix.elements[14]+=se.z;b.m.matrixWorldNeedsUpdate=true})}
// ---- his face: eyes, lids and mouth are drawn on soft patches that follow his head ----
const headO=new THREE.Group();headO.matrixAutoUpdate=false;root.add(headO);
const patchG=(p,sx)=>{const g=new THREE.BufferGeometry(),P=[],N=[],T=[],I=[];p.p.forEach((q,i)=>{P.push(q[0]*sx,q[1],q[2]);N.push(p.n[i][0]*sx,p.n[i][1],p.n[i][2]);T.push(...p.uv[i])});for(let y=0;y<p.ny-1;y++)for(let x=0;x<p.nx-1;x++){const o=y*p.nx+x;I.push(o,o+1,o+p.nx,o+1,o+p.nx+1,o+p.nx)}
  g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(T,2));g.setIndex(I);return g};
const FACE=`uniform sampler2D uTex;uniform float uF[${NF}],uE;varying vec2 vU;
float aa(float d){float w=fwidth(d)*.75+1e-5;return smoothstep(w,-w,d);}
vec4 lay(vec4 a,vec3 c,float k){float o=k+a.a*(1.-k);return o<1e-4?vec4(c,0.):vec4((c*k+a.rgb*a.a*(1.-k))/o,o);}
const vec3 THREAD=vec3(.300,.135,.095);const vec2 RAD=vec2(.106,.142);`;
const faceV=`uniform float uE,uF[${NF}];varying vec2 vU;void main(){vU=uv;vec3 q=position+normal*.012;if(uE!=0.){float cl=uE>0.?max(uF[0],uF[1]):max(uF[5],uF[6]);vec2 r=uv/(vec2(.141,.189)*1.15);q+=normal*.046*(1.-smoothstep(.4,1.,cl))*sqrt(max(0.,1.-dot(r,r)));}
 vec4 v=viewMatrix*modelMatrix*vec4(q,1.),near=projectionMatrix*(v+vec4(0.,0.,.05,0.));gl_Position=projectionMatrix*v;gl_Position.z=near.z/near.w*gl_Position.w;}`;
const eyeFrag=`${FACE}float F(int i){return uE>0.?uF[i]:uF[i+5];}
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
 if(o.a<.004)discard;gl_FragColor=o;}`;
const mouthFrag=`${FACE}
float bow(float u){return -.060*pow(max(0.,sin(3.14159*min(u,.985)*.92+.22)),.85);}   // two soft scoops, hooked up at the ends
float line(float x,float cu,float sq,float sm,float W){float u=clamp(sqrt(x*x/(W*W)+.010),0.,1.);float a=mix(.012-.058*u*u,bow(u),clamp(cu*.5+.5,0.,1.));a=mix(a,-.028+.020*sin(x*52.+.9),sq);return a+sm*(x*.30+.018)*(1.-.0*u);}
void main(){float open=uF[10],wide=uF[11],cu=uF[12],oo=uF[13],sq=uF[14],sh=uF[15],tall=uF[16],sm=uF[18]; vec2 vUU=vU/1.40;vec2 p=vUU-vec2(sh,-.0);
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
 if(o.a<.004)discard;gl_FragColor=o;}`;
for(const[p,sx,f,e]of[[X.eye,1,eyeFrag,1],[X.eye,-1,eyeFrag,-1],[X.mouth,1,mouthFrag,0]]){const m=new THREE.Mesh(patchG(p,sx),new THREE.ShaderMaterial({uniforms:{...U,uE:{value:e}},transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:faceV,fragmentShader:f}));m.frustumCulled=false;m.renderOrder=6;headO.add(m)}
// ---- ground shadow, a pool of pond water, and a river pebble ----
const shU={uA:{value:1}},sh=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:shU,transparent:true,depthWrite:false,vertexShader:`varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform float uA;varying vec2 v;void main(){float r=length(v);float a=pow(max(0.,1.-r),1.15)*.40+smoothstep(.70,.18,r)*.24;gl_FragColor=vec4(.68,.45,.38,a*uA);}`}));sh.rotation.x=-Math.PI/2;sh.position.y=.002;const shG=new THREE.Group();shG.add(sh);scene.add(shG);
const waU={uT:{value:0},uK:{value:0},uR:{value:.3},uO:{value:new THREE.Vector2()},uS:{value:new THREE.Vector2(3,3)}},WL=-.06,pool=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:waU,transparent:true,depthWrite:false,vertexShader:`varying vec2 v;void main(){v=uv*2.-1.;v.y=-v.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform float uT,uK,uR;uniform vec2 uO,uS;varying vec2 v;void main(){float an=atan(v.y,v.x),e=length(v)*(1.+.018*sin(an*5.+1.)+.012*sin(an*9.));if(e>1.)discard;vec2 p=v*uS-uO;float d=length(p*vec2(1.,.82)),rg=.5+.5*sin(d*9.-uT*3.2);rg=pow(rg,10.)*exp(-d*.85)*uR*smoothstep(.55,1.1,d);float g=.5+.5*sin(p.x*2.1+uT*.5+sin(p.y*3.1+uT*.35));
 vec3 c=mix(vec3(.560,.745,.740),vec3(.690,.845,.815),.35+.35*g);c=mix(c,vec3(.985,.985,.940),clamp(rg*1.25,0.,.85));float rim=smoothstep(.955,.975,e)*smoothstep(1.,.985,e);c=mix(c,vec3(.985,.930,.820),rim*.8);gl_FragColor=vec4(c,uK*mix(.48,.88,max(rg,rim))*smoothstep(1.,.985,e));}`}));pool.rotation.x=-Math.PI/2;pool.renderOrder=7;pool.frustumCulled=false;pool.visible=false;root.add(pool);
const peb=new THREE.Mesh(new THREE.SphereGeometry(1,28,18),new THREE.ShaderMaterial({uniforms:U,vertexShader:`varying vec3 vP,vN,vW;void main(){vP=position;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`uniform sampler2D uTex;uniform float uShade;varying vec3 vP,vN,vW;${LIGHT}void main(){vec3 t=texture2D(uTex,vP.xy*.6).xyz-.5;gl_FragColor=vec4(lit(vec3(.70,.67,.68)*(1.+t.z*.25),normalize(vN),1.,normalize(cameraPosition-vW),uShade),1.);}`}));peb.visible=false;root.add(peb);
const STONE=[.40,.22,.27];
// ---- put a pose on the bones ----
const q=new THREE.Quaternion(),eu=new THREE.Euler(),v1=new THREE.Vector3(),v2=new THREE.Vector3(1,1,1),L=new THREE.Matrix4(),IB=bones.map(b=>new THREE.Matrix4().makeTranslation(-b.rest.x,-b.rest.y,-b.rest.z));
const redress=w=>{Object.assign(WEAR,w);wear();bones.forEach((b,i)=>IB[i].makeTranslation(-b.rest.x,-b.rest.y,-b.rest.z));bodyG.setIndex(new THREE.BufferAttribute(idx,1));fur.dispose();fur=furM.geometry=makeFur();root.remove(thr);thr.geometry.dispose();thr.material.dispose();thr=makeThread();thr.frustumCulled=false;root.add(thr);U.uRosy.value=WEAR.mark==='blush'?1:0;paintBuds()};U.uRosy.value=WEAR.mark==='blush'?1:0;
const order=[];(function go(i){order.push(i);bones[i].kids.forEach(go)})(0);let clock=0;
function apply(p,place=[0,0,0,0,0]){for(const i of order){const b=bones[i],o=p[b.name]||{},r=o.r||[0,0,0],t=o.t||[0,0,0],s=o.s||[1,1,1];eu.set(r[0],r[1],r[2],'YXZ');q.setFromEuler(eu);v1.set(b.at.x+t[0],b.at.y+t[1],b.at.z+t[2]);v2.set(s[0],s[1],s[2]);L.compose(v1,q,v2);b.par>=0?b.w.multiplyMatrices(bones[b.par].w,L):b.w.copy(L);mats[i].multiplyMatrices(b.w,IB[i])}
  U.uDip.value=(p.wet||0)>.02?1:0;U.uTurn.value=p.yaw+place[2];hinge(p);headO.matrix.copy(mats[byName.head]);headO.matrixWorldNeedsUpdate=true;U.uF.value.set(p.f);const wet=p.wet||0,st=p.stone;peb.visible=!!st&&st[3]>.02;if(peb.visible){peb.position.set(st[0],st[1],st[2]);const k=Math.min(1,st[3]*1.2);peb.scale.set(...STONE.map(v=>v*k))}
  U.uFloor.value=p.shore?-3:wet>.02?.012-wet*3:.012;pool.visible=wet>.02;if(pool.visible){waU.uT.value=clock;waU.uK.value=Math.min(1,wet*1.1);waU.uR.value=p.ripple||.3;const sz=p.shore?[2.75,1.9]:[3.3,3.1],o=p.shore?[0,-1.80]:[0,-.10];U.uPool.value.set(o[0],o[1],sz[0],sz[1]);pool.position.set(o[0],WL,o[1]);pool.scale.set(sz[0],sz[1],1);waU.uS.value.set(...sz);waU.uO.value.set(-o[0],-o[1]+(p.shore?-1:0))}
  const ry=p.yaw+place[2],air=p.air||0,f=place[3],g=place[4]||0;root.rotation.y=ry;root.position.set(place[0],0,place[1]);shG.position.set(place[0],0,place[1]);shG.rotation.y=ry;shU.uA.value=(1-air*.6)*(1-wet);const k=1-air*.12;sh.scale.set((1.60+f*.30-g*.15)*k,(1.50+f*.05+g*.05)*k,1);sh.position.set(f*.25,.002,-.30+f*.45)}
// ---- camera ----
let userYaw=0,userPitch=0,zoom=1,D0=14,wide=0,low=0,aimAt=null;const EL=11*Math.PI/180;
let NAV=0;   // how much of the screen the buttons take, from the bottom
const seen=()=>Math.max((TEST?.vis||4.05)*cam.userData.k,TEST?0:4.35/(1-NAV));   // units from top to bottom of the screen
function view(){const e=EL+userPitch,vis0=seen(),d=D0*(1+wide*.58)/zoom,ty=1.62-(TEST?0:NAV*.5*vis0*(1+wide*.58)/zoom*.92);const T=aimAt?new THREE.Vector3(aimAt[0]*Math.cos(userYaw),aimAt[1],-aimAt[0]*Math.sin(userYaw)):new THREE.Vector3(0,ty-wide*.12-low*.38*(1-NAV),0);cam.position.set(Math.sin(userYaw)*Math.cos(e)*d,Math.sin(e)*d+T.y,Math.cos(userYaw)*Math.cos(e)*d);cam.lookAt(T);U.uPx.value=vis0*(1+wide*.58)/zoom/(cam.userData.h)}
function size(w,h,dpr){R.setPixelRatio(dpr);R.setSize(w,h,false);cam.aspect=w/h;cam.userData.k=h/w;cam.userData.h=h*dpr;D0=seen()/2/Math.tan(13*Math.PI/180);cam.updateProjectionMatrix();view()}
const layer={fuzz:v=>furM.visible=v,felt:v=>U.uFelt.value=+v,shade:v=>{U.uShade.value=+v;sh.visible=v},stitch:v=>thr.visible=v,face:v=>headO.visible=v,back:h=>R.setClearColor(new THREE.Color(h),1)};
const RAD=1.05;   // he walks a small ring
// the same skin the graphics card does, for measuring: every point of him in this pose
const skinned=()=>{const o=new Float32Array(NV*3),a=new THREE.Vector3(),b=new THREE.Vector3();for(let i=0;i<NV;i++){b.set(0,0,0);for(let j=0;j<4;j++){const w=wgt[i*4+j]/255;if(w){a.set(pos[i*3],pos[i*3+1],pos[i*3+2]).applyMatrix4(mats[jnt[i*4+j]]);b.addScaledVector(a,w)}}o.set([b.x,b.y,b.z],i*3)}return Array.from(o)};
const poseOf=(mode,t,k)=>mode==='look'?look(t):mode==='rest'?look(0,1):mode==='straight'?MV.straight(t):mode==='zero'?{yaw:0,air:0,f:look(0,1).f,bud:[0,0]}:mode==='walk'?blend(look(0,1),walk(t,.8),k):mode==='nap'?blend(look(0,1),nap(t),k):mode==='carry'?blend(look(0,1),carry(t),k):mode==='paddle'?mix(look(0,1),paddle(t),k):mode==='pat'?plus(look(0,1),lean(t)):MV[mode]?blend(look(0,1),MV[mode](t),k):RANGE[mode]?RANGE[mode](t):mix(look(0,1),mood(mode,t),k);
window.AXO={size,skinned,buds:()=>BUD.map(b=>({m:b.m.matrix.elements.slice(),p:Array.from(b.leaf.geometry.attributes.position.array)})),stone:()=>peb.visible?[...peb.position.toArray(),...peb.scale.toArray()]:null,layer,MOODS,RANGE,wear:redress,aim(x,y){aimAt=x==null?null:[x,y];view()},info:()=>({...R.info.render,wool:fur.userData.full}),orbit(a,b,w=0,z=1){userYaw=a;userPitch=b;wide=w;zoom=z;view()},pose:(m,t=0,k=1)=>poseOf(m,t,k),
 show(mode,t=0,k=1,yaw){const p=poseOf(mode,t,k),pl=[0,0,0,mode==='nap'?k:0,mode==='walk'||mode==='stand'?k:0];clock=t;if(yaw!=null)p.yaw=yaw;apply(p,pl);R.render(scene,cam)}};
if(!TEST){let dpr=Math.min(devicePixelRatio||1,2.5);const fit=()=>{NAV=Math.min(.5,document.querySelector('nav').offsetHeight/innerHeight);size(innerWidth,innerHeight,dpr)};
  const KEYS=['walk','nap','stretch','wiggle','flare','peek','paddle','shore','carry'],RATE={walk:1.0,nap:.50,stretch:2.5,wiggle:2,flare:3,peek:2,paddle:.9,shore:1.2,carry:1.6},LONG={stretch:STRETCH,peek:PEEK,flare:FLARE,shore:SHORE+1.2};
  let T=0,last=0,mode='sit',feel=null,shown=null,age=0,kM=0,ang=0,ph=0,patT=0,slow=0,n=0,cut=1,wink=9,loud=true;const now=Object.fromEntries(KEYS.map(k=>[k,0])),K={...now},still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  // his voice: one soft line for a cue, never over itself, and a button to hush him
  let voice=null,said=-9;const say=()=>{const t=performance.now()/1000;if(!loud||t-said<2.2)return;said=t;voice=voice||new Audio('data:audio/mpeg;base64,'+VOICE);voice.currentTime=0;voice.volume=.8;voice.play().catch(()=>{})};
  const all=(q,f)=>document.querySelectorAll(q).forEach(f),paint=()=>{all('[data-m]',b=>b.setAttribute('aria-pressed',b.dataset.m===mode&&!(mode==='sit'&&feel)));all('[data-f]',b=>b.setAttribute('aria-pressed',b.dataset.f===feel));all('[data-w]',b=>b.setAttribute('aria-pressed',WEAR[b.dataset.w]===b.dataset.v))};
  const set=m=>{mode=m;feel=null;if(K[m]===0)now[m]=0;paint()};all('[data-m]',b=>b.onclick=()=>{set(b.dataset.m);if(['wiggle','flare','paddle'].includes(b.dataset.m))say()});
  const row=$('moods');for(const m of ['neutral',...Object.keys(MOODS)]){const b=document.createElement('button');b.dataset.f=m;b.textContent=m[0].toUpperCase()+m.slice(1);b.setAttribute('aria-pressed','false');b.onclick=()=>{mode='sit';feel=feel===m||m==='neutral'?null:m;if(feel==='happy'||feel==='delighted')say();paint();b.scrollIntoView({inline:'center',block:'nearest',behavior:still?'auto':'smooth'})};row.append(b)}
  const DROPS={A:['Sage','#98cc86','Lavender','#ad94ea','Butter','#ffd866','Peach','#ff9f86'],left:['Waves','waves','Scallops','scallops','Drops','teardrop','Leaves','sprig'],mark:['Freckles','freckles','Blush','blush','Crown spots','petals','Crescent','crescent','None','none'],tail:['Long sweep','sweep','Curled','curl','Short round','short'],bud:['Facing crescents','crescent','Plain','plain']};DROPS.B=DROPS.A;DROPS.right=DROPS.left;
  for(const[k,name]of[['A','His own left: bud'],['left','His own left: frills'],['B','His own right: bud'],['right','His own right: frills'],['mark','Moon mark'],['tail','Tail fin'],['bud','Between them']]){const d=document.createElement('div');d.setAttribute('role','group');d.setAttribute('aria-label',name);const l=document.createElement('span');l.textContent=name;d.append(l);const list=DROPS[k];for(let i=0;i<list.length;i+=2){const b=document.createElement('button');b.dataset.w=k;b.dataset.v=list[i+1];b.textContent=list[i];if(list[i+1][0]==='#')b.style.setProperty('--dot',list[i+1]);b.onclick=()=>{redress({[k]:list[i+1]});paint()};d.append(b)}$('wear').append(d)}
  $('charts').onclick=()=>{const o=$('wear').hidden;$('wear').hidden=!o;$('plays').hidden=o;$('charts').textContent=o?'Done':'His charts';$('charts').setAttribute('aria-expanded',o);fit()};$('blink').onclick=()=>wink=0;$('hush').onclick=()=>{loud=!loud;$('hush').textContent=loud?'Voice on':'Voice off';$('hush').setAttribute('aria-pressed',loud);if(loud)say();else if(voice)voice.pause()};paint();addEventListener('resize',fit);fit();
  const ptr=new Map();let moved=0,pd=0;canvas.onpointerdown=e=>{ptr.set(e.pointerId,[e.clientX,e.clientY]);moved=0;canvas.setPointerCapture(e.pointerId)};
  canvas.onpointermove=e=>{const p=ptr.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];ptr.set(e.pointerId,[e.clientX,e.clientY]);moved+=Math.abs(dx)+Math.abs(dy);if(ptr.size===2){const[a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pd)zoom=Math.min(4,Math.max(.8,zoom*d/pd));pd=d}else{userYaw-=dx*.009;userPitch=Math.min(1.1,Math.max(-.18,userPitch+dy*.006))}};
  canvas.onpointerup=e=>{if(moved<8&&ptr.size===1&&patT<=0){if(!['sit','walk'].includes(mode))set('sit');patT=1;say()}ptr.delete(e.pointerId);pd=0};canvas.onpointercancel=e=>{ptr.delete(e.pointerId);pd=0};canvas.addEventListener('wheel',e=>{e.preventDefault();zoom=Math.min(4,Math.max(.8,zoom*Math.exp(-e.deltaY*.0012)))},{passive:false});
  $('front').onclick=()=>{userYaw=userPitch=0;zoom=1};const sm=x=>x*x*(3-2*x),to=(a,b,r)=>a+Math.sign(b-a)*Math.min(Math.abs(b-a),r);
  const P={walk:()=>walk(ph,T),nap:()=>nap(T),stretch:()=>stretch(now.stretch),wiggle:()=>wiggle(T),flare:()=>flare(Math.min(now.flare,FLARE-.01)),peek:()=>peek(Math.min(now.peek,PEEK-.01)),paddle:()=>paddle(now.paddle),shore:()=>shore(now.shore),carry:()=>carry(now.carry)};
  const loop=ms=>{requestAnimationFrame(loop);const raw=(ms-last)/1000;last=ms;const dt=Math.min(.05,raw);T+=still?0:dt;clock=T;
    // one thing at a time: come back to sitting, then start the next
    const busy=KEYS.some(k=>k!==mode&&K[k]>.02);for(const k of KEYS)K[k]=to(K[k],mode===k&&!busy&&kM<.02&&!(still&&k==='walk')?1:0,dt*RATE[k]);
    for(const k of KEYS)if(K[k]>0&&!(k==='shore'&&K[k]<1&&mode===k))now[k]+=still?0:dt;if(still){now.stretch=2.2;now.flare=1.2;now.peek=4.2;now.paddle=5.8;now.shore=2.4;now.carry=3.2}else if(LONG[mode]&&now[mode]>LONG[mode])set('sit');
    if(feel!==shown&&kM<=.001){shown=feel;age=0}const free=!KEYS.some(k=>K[k]>.02);kM=to(kM,feel&&feel===shown&&free?1:0,dt*(feel===shown?3.6:5));if(kM>0)age+=still?9:dt;
    const w=sm(K.walk),nn=sm(K.nap);wide=Math.max(w*.9,nn*.30,sm(K.paddle)*.42,sm(K.shore)*.55,sm(K.carry)*.10);low=Math.max(nn,sm(K.paddle)*.9,sm(K.shore)*.5);if(!still&&w>0){ph+=dt*w/STEP;ang+=dt*w*STRIDE/STEP/RAD}
    let p=look(T,sm(Math.max(kM,...KEYS.map(k=>K[k]))));if(shown)p=mix(p,mood(shown,T,age),sm(kM));for(const k of KEYS)if(K[k]>0)p=(k==='paddle'||k==='shore'?mix:blend)(p,P[k](),sm(K[k]));if(patT>0){patT=Math.max(0,patT-dt/PAT);p=plus(p,lean(1-patT))}
    wink+=dt;if(wink<.34&&p.f[1]<.4){const c=Math.sin(Math.min(1,wink/.34)*Math.PI);p={...p,f:p.f.map((v,i)=>i===0||i===5?v+(1-v)*Math.min(1,c*1.6):v)}}
    // from sitting at the middle out to the ring and back, always facing the way he walks
    const px=Math.cos(ang)*RAD*w,pz=Math.sin(ang)*RAD*w*.8,hd=Math.atan2(-Math.sin(ang),Math.cos(ang)*.8);apply(p,[px,pz,hd*w+sm(K.paddle)*.55,nn,w]);view();
    if(raw<.5){slow+=raw;if(++n===45){const f=slow/n;n=slow=0;if(f>.030&&cut>.35){cut-=.2;fur.instanceCount=Math.round(fur.userData.full*cut);if(dpr>1.6){dpr=1.6;fit()}}}}
    R.render(scene,cam)};requestAnimationFrame(loop)}
