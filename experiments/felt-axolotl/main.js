import * as THREE from 'three';
import GLB from './felt-axolotl.b64';
import {look,rest,walk,nap,hop,rock,stretch,wiggle,mood,MOODS,mix,plus,STEP,HOPS,STRETCH,NF} from './pose.js';
THREE.ColorManagement.enabled=false;
let seed=5;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const $=i=>document.getElementById(i),canvas=$('c'),TEST=window.__TEST;
const R=new THREE.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:!!TEST});R.outputColorSpace=THREE.LinearSRGBColorSpace;R.setClearColor(new THREE.Color(245/255,231/255,218/255),1);
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(26,1,1,60);
// ---- read the model file ----
const buf=Uint8Array.from(atob(GLB),c=>c.charCodeAt(0)).buffer,dv=new DataView(buf),jl=dv.getUint32(12,true),J=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,20,jl))),B0=28+jl;
const acc=i=>{const a=J.accessors[i],b=J.bufferViews[a.bufferView],n={SCALAR:1,VEC3:3,VEC4:4,MAT4:16}[a.type]*a.count,T={5126:Float32Array,5123:Uint16Array,5121:Uint8Array}[a.componentType];return new T(buf.slice(B0+b.byteOffset,B0+b.byteOffset+n*T.BYTES_PER_ELEMENT))};
const A=J.meshes[0].primitives[0].attributes,pos=acc(A.POSITION),nor=acc(A.NORMAL),col=acc(A.COLOR_0),jnt=acc(A.JOINTS_0),wgt=acc(A.WEIGHTS_0),zone=acc(A._ZONE),idx=acc(J.meshes[0].primitives[0].indices),NV=pos.length/3;
const bones=J.nodes.filter((n,i)=>J.skins[0].joints.includes(i)).map(n=>({name:n.name,at:new THREE.Vector3(...n.translation),kids:n.children||[],par:-1,w:new THREE.Matrix4(),rest:new THREE.Vector3()}));
bones.forEach((b,i)=>b.kids.forEach(k=>bones[k].par=i));bones.forEach(b=>{b.rest.copy(b.at);if(b.par>=0)b.rest.add(bones[b.par].rest)});
const NB=bones.length,mats=Array.from({length:NB},()=>new THREE.Matrix4()),byName=Object.fromEntries(bones.map((b,i)=>[b.name,i]));
const U={uFelt:{value:1},uShade:{value:1},uTex:{value:null},uPx:{value:.005},uWide:{value:1},uB:{value:mats},uF:{value:new Float32Array(NF)}};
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
const LIGHT=`
vec3 lit(vec3 c,vec3 n,float ao,vec3 v,float on){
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

const SKIN=`uniform mat4 uB[${NB}];mat4 skin(vec4 j,vec4 w){return uB[int(j.x+.5)]*w.x+uB[int(j.y+.5)]*w.y+uB[int(j.z+.5)]*w.z+uB[int(j.w+.5)]*w.w;}
vec3 rest(vec3 p){float f=.012;return p.y<f?vec3(p.x*(1.+(f-p.y)*.10),f-.004*smoothstep(0.,-.5,p.y),p.z):p;}`;   // soft felt flattens where it meets the ground
const at=(g,n,a,s,z)=>g.setAttribute(n,new THREE.BufferAttribute(a,s,z));
const bodyG=new THREE.BufferGeometry();at(bodyG,'position',pos,3);at(bodyG,'normal',nor,3);at(bodyG,'color2',col,4,true);at(bodyG,'aJ',jnt,4);at(bodyG,'aW',wgt,4,true);at(bodyG,'aZ',zone,1);bodyG.setIndex(new THREE.BufferAttribute(idx,1));
const root=new THREE.Group();scene.add(root);
const skinMat=new THREE.ShaderMaterial({uniforms:U,vertexShader:`attribute vec4 color2,aJ,aW;attribute float aZ;varying vec3 vP,vN,vW;varying vec4 vC;varying float vZ;varying vec3 m0,m1,m2;${SKIN}
void main(){vP=position;vN=normal;vC=color2;vZ=step(2.5,aZ);mat4 S=skin(aJ,aW);mat3 M=mat3(modelMatrix)*mat3(S);m0=M[0];m1=M[1];m2=M[2];vec4 w=modelMatrix*vec4(rest((S*vec4(position,1.)).xyz),1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`
uniform sampler2D uTex;uniform float uFelt,uShade,uF[${NF}];varying vec3 vP,vN,vW;varying vec4 vC;varying float vZ;varying vec3 m0,m1,m2;${LIGHT}
void main(){vec3 n=normalize(vN),b=pow(abs(n),vec3(4.));b/=b.x+b.y+b.z;
 float sc=mix(.64,.66,vZ),lump=mix(.55,1.1,vZ),bump=mix(.95,1.1,vZ);vec3 dk=mix(vec3(.86,.62,.58),vec3(.74,.48,.50),vZ);
 vec3 q=vP*sc;vec3 tx=texture2D(uTex,q.zy).xyz,ty=texture2D(uTex,q.xz+.37).xyz,tz=texture2D(uTex,q.xy+.71).xyz;
 vec3 g=(vec3(0.,tx.y-.5,tx.x-.5)*b.x+vec3(ty.x-.5,0.,ty.y-.5)*b.y+vec3(tz.x-.5,tz.y-.5,0.)*b.z)*2.;
 vec3 q2=q*2.7+.13;float h2=(texture2D(uTex,q2.zy).z*b.x+texture2D(uTex,q2.xz).z*b.y+texture2D(uTex,q2.xy).z*b.z)-.5;
 vec3 q3=q*.42+.51;vec3 lx=texture2D(uTex,q3.zy,2.5).xyz,ly=texture2D(uTex,q3.xz,2.5).xyz,lz=texture2D(uTex,q3.xy,2.5).xyz;
 g+=(vec3(0.,lx.y-.5,lx.x-.5)*b.x+vec3(ly.x-.5,0.,ly.y-.5)*b.y+vec3(lz.x-.5,lz.y-.5,0.)*b.z)*6.;
 float h=((tx.z*b.x+ty.z*b.y+tz.z*b.z)-.5)*.95+h2*.30+((lx.z*b.x+ly.z*b.y+lz.z*b.z)-.5)*lump;
 vec3 nn=normalize(n+(g-n*dot(g,n))*bump*uFelt);vec3 c=vC.rgb;float k=h*uFelt,am=.61;
 if(vZ<.5&&vP.y>.95){vec3 e=(vec3(abs(vP.x),vP.yz)-vec3(.735,1.285,1.05))/vec3(.27,.20,.6);c=mix(c,vec3(.930,.470,.560),exp(-dot(e,e)*1.1)*uF[17]*.62);}
 c=k<0.?mix(c,c*dk,clamp(-k*3.2,0.,1.)*am*1.7):mix(c,mix(c,vec3(1.,.93,.90),.62),clamp(k*2.6,0.,1.)*am);
 gl_FragColor=vec4(lit(c,normalize(mat3(m0,m1,m2)*nn),vC.a,normalize(cameraPosition-vW),uShade),1.);}`});
const bodyM=new THREE.Mesh(bodyG,skinMat);bodyM.frustumCulled=false;root.add(bodyM);
// ---- loose wool: every fibre is rooted on the coat and follows the same bones ----
const FULL=TEST?.light||34000,H=J.extras.head;
const Zo=[{d:1,len:.105,st:.03},{d:1.05,len:.095,st:.03},{d:1.1,len:.095,st:.03},{d:2.55,len:.088,st:.05,tint:[248,190,190],base:.25}];
const fur=(()=>{const F=idx.length/3,cdf=new Float32Array(F);let sum=0;const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();
  for(let f=0;f<F;f++){a.fromArray(pos,idx[f*3]*3);b.fromArray(pos,idx[f*3+1]*3).sub(a);c.fromArray(pos,idx[f*3+2]*3).sub(a);sum+=b.cross(c).length()*Zo[zone[idx[f*3]]].d;cdf[f]=sum}
  const iP=new Float32Array(FULL*3),iS=new Float32Array(FULL*4),iN=new Int8Array(FULL*4),iT=new Int8Array(FULL*4),iC=new Uint8Array(FULL*4),iJ=new Uint8Array(FULL*4),iW=new Uint8Array(FULL*4);let k=0,gd=0;
  while(k<FULL&&gd++<FULL*3){const r=rnd()*sum;let lo=0,hi=F-1;while(lo<hi){const m=lo+hi>>1;cdf[m]<r?lo=m+1:hi=m}
    let u=rnd(),v=rnd();if(u+v>1){u=1-u;v=1-v}const w=1-u-v,i0=idx[lo*3],i1=idx[lo*3+1],i2=idx[lo*3+2],o=Zo[zone[i0]],z=zone[i0],mxA=(q,s,j)=>q[i0*s+j]*w+q[i1*s+j]*u+q[i2*s+j]*v;
    const p=[mxA(pos,3,0),mxA(pos,3,1),mxA(pos,3,2)];let near=1,mu=1;
    if(z===0){const x=p[0]-H[0],y=p[1]-H[1],zz=p[2]-H[2],e=zz>.2?Math.hypot((Math.abs(x)-.475)/.178,(y-.02)/.232):9,m=zz>.4?Math.hypot(x/.2,(y+.135)/.06):9;if(e<1.02)continue;near=Math.min(1,.35+.5*Math.min(e-1,m*.8))*(Math.abs(x)<.035&&y>.10&&zz>-.2?.35:1);if(zz>.1)mu=Math.min(1,.22+.78*Math.max(0,Math.hypot((Math.abs(x)-.735)/.2,(y+.265)/.15)-.6))}
    else if(z===1){if(p[1]<.03||p[1]>1.08)continue;near=p[1]<.2?.45:Math.abs(p[0])<.035&&p[2]>.3?.35:1}
    iP.set(p,k*3);for(let j=0;j<3;j++)iN[k*4+j]=mxA(nor,3,j)*127;iN[k*4+3]=mxA(col,4,3)/255*127;
    const th=rnd()*6.283,q=rnd()*2-1,s1=Math.sqrt(1-q*q);iT[k*4]=s1*Math.cos(th)*127;iT[k*4+1]=s1*Math.sin(th)*127;iT[k*4+2]=q*127;iT[k*4+3]=rnd()*127;
    const stray=rnd()<o.st,lt=rnd(),s=lt<.74?.25+.6*rnd():(o.base||0),dk=lt>.95?.93:1,tn=o.tint||[255,236,226];for(let j=0;j<3;j++)iC[k*4+j]=Math.min(255,(mxA(col,4,j)*(1-s*mu)+tn[j]*s*mu)*dk);iC[k*4+3]=255;
    const big=w>u?(w>v?i0:i2):(u>v?i1:i2);for(let j=0;j<4;j++){iJ[k*4+j]=jnt[big*4+j];iW[k*4+j]=wgt[big*4+j]}
    iS[k*4]=(stray?o.len*(1.1+rnd()*.9):o.len*(.5+rnd()))*near;iS[k*4+1]=stray?.10+rnd()*.26:.02+rnd()*.10;iS[k*4+2]=(rnd()-.5)*(stray?5:4.6);iS[k*4+3]=rnd()*6.283;k++}
  const SEG=3,rp=[],ri=[];for(let i=0;i<=SEG;i++){rp.push(i/SEG,-1,0,i/SEG,1,0);if(i<SEG){const n=i*2;ri.push(n,n+1,n+2,n+1,n+3,n+2)}}
  const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(rp),3));g.setIndex(ri);const I=(n,a,z)=>g.setAttribute(n,new THREE.InstancedBufferAttribute(a,n==='iP'?3:4,z));I('iP',iP);I('iS',iS);I('iN',iN,true);I('iT',iT,true);I('iC',iC,true);I('iJ',iJ,false);I('iW',iW,true);g.userData.full=k;return g})();
const furMat=new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:`
attribute vec3 iP;attribute vec4 iN,iT,iC,iS,iJ,iW;uniform float uPx,uShade,uWide;varying vec4 vC;${LIGHT}${SKIN}
void main(){float t=position.x;vec3 N=normalize(iN.xyz),T=normalize(iT.xyz-N*dot(iT.xyz,N)),Bn=cross(N,T);float L=iS.x*mix(1.,1.18,uWide-1.),lift=iS.y,ph=iS.w,a=iS.z*t*1.2;vec3 D=T*cos(a)+Bn*sin(a);
 vec3 p=iP+D*L*t*(1.-.18*t)+N*(lift*L*sin(t*2.4)+.003)+Bn*sin(t*7.+ph)*L*.09+N*sin(t*9.+ph*2.)*L*.035*lift;vec3 q=D+Bn*cos(t*7.+ph)*.5;
 mat4 S=skin(iJ,iW);mat3 M=mat3(modelMatrix)*mat3(S);vec3 sp=(S*vec4(p,1.)).xyz;vec4 w=modelMatrix*vec4(rest(sp),1.);vec3 v=normalize(cameraPosition-w.xyz),side=normalize(cross(normalize(M*q),v)+1e-5);
 float wd=(iT.w*.0052+.0022)*uWide,mn=uPx*.55,al=min(1.,wd/mn);wd=max(wd,mn);w.xyz+=side*position.y*wd*.5*(1.-.55*t*t);
 vec3 c=lit(iC.rgb,normalize(M*normalize(N+D*.15)),mix(iN.w,1.,.65*t),v,uShade);float face=dot(normalize(M*N),v);
 c=mix(c,vec3(1.,.93,.895),smoothstep(.45,-.1,face)*.40*smoothstep(.45,.95,iN.w));
 vC=vec4(c,al*(.20+.42*fract(ph*3.7))*smoothstep(0.,.08,t)*smoothstep(1.,.72,t)*mix(.45,1.,smoothstep(.0,.35,face))*smoothstep(-.4,.0,face)*smoothstep(-.02,.03,sp.y));
 gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`varying vec4 vC;void main(){gl_FragColor=vC;}`});
const furM=new THREE.Mesh(fur,furMat);furM.frustumCulled=false;furM.renderOrder=5;root.add(furM);
fur.instanceCount=fur.userData.full;U.uWide.value=1.75;
// ---- yarn, seams and stitches, all one piece, pinned to the nearest felt ----
const thr=(()=>{const cell=.09,grid=new Map(),K=(x,y,z)=>Math.floor(x/cell)+','+Math.floor(y/cell)+','+Math.floor(z/cell);for(let i=0;i<NV;i++){const k=K(pos[i*3],pos[i*3+1],pos[i*3+2]);(grid.get(k)||grid.set(k,[]).get(k)).push(i)}
  const near=(p,zn)=>{let best=0,bd=1e9;for(let r=1;r<4&&bd>1e8;r++)for(let x=-r;x<=r;x++)for(let y=-r;y<=r;y++)for(let z=-r;z<=r;z++)for(const i of grid.get(K(p.x+x*cell,p.y+y*cell,p.z+z*cell))||[]){if(zn!=null&&zone[i]!==zn)continue;const d=(pos[i*3]-p.x)**2+(pos[i*3+1]-p.y)**2+(pos[i*3+2]-p.z)**2;if(d<bd){bd=d;best=i}}return best};
  const P=[],N=[],C2=[],Jn=[],Wt=[],Tw=[],Ix=[],V3=a=>new THREE.Vector3(...a);
  const tube=(pts,r,rgb,tw,dk,zn,seg)=>{const cv=new THREE.CatmullRomCurve3(pts),n=seg||pts.length*2,fr=cv.computeFrenetFrames(n,false),b0=P.length/3,Q=6;for(let i=0;i<=n;i++){const c=cv.getPointAt(i/n),v=near(c,zn),e=Math.min(1,Math.sin(Math.PI*Math.min(.5,Math.min(i,n-i)*.5))+.15);for(let j=0;j<=Q;j++){const a=j/Q*6.2832,d=fr.normals[i].clone().multiplyScalar(Math.cos(a)).addScaledVector(fr.binormals[i],Math.sin(a));P.push(c.x+d.x*r*e,c.y+d.y*r*e,c.z+d.z*r*e);N.push(d.x,d.y,d.z);C2.push(rgb[0],rgb[1],rgb[2],dk*255);Tw.push(i/n*tw+j/Q*2);for(let q=0;q<4;q++){Jn.push(jnt[v*4+q]);Wt.push(wgt[v*4+q])}if(i<n&&j<Q){const o=b0+i*(Q+1)+j;Ix.push(o,o+1,o+Q+1,o+1,o+Q+2,o+Q+1)}}}};
  for(const t of J.extras.threads){const p=t.p.map(V3);
    if(t.k==='vein')tube(p,.0165,[244,196,188],11,.84,3,64);if(t.k==='toe')tube(p,.0068,[166,112,112],3,.8,1,10);if(t.k==='knot')tube(p,.012,[252,222,210],1,.8,1,10);
    if(t.k==='seam'){const zn=p[0].y>1.05?0:1,mid=zn?new THREE.Vector3(0,.55,-.1):new THREE.Vector3(0,H[1]-.2,H[2]);tube(p,.0065,[206,140,130],12,.8,zn,110);const cv=new THREE.CatmullRomCurve3(p),T=cv.getLength();for(let s=.036;s+.075<T;s+=.072*(.85+rnd()*.3)+.038){const q=[];for(let j=0;j<=6;j++){const c=cv.getPointAt((s+.072*j/6)/T);q.push(c.addScaledVector(c.clone().sub(mid).normalize(),Math.sin(j/6*Math.PI)*.018))}tube(q,.011,[250,212,200],1.5,.8,zn,8)}}
    if(t.k==='cord'){const cv=new THREE.CatmullRomCurve3(p);for(const m of[1,-1]){const q=[];for(let i=0;i<=70;i++){const c=cv.getPoint(i/70),a=i/70*44;q.push(new THREE.Vector3(c.x,c.y+m*Math.cos(a)*.009,c.z+m*Math.sin(a)*.004))}tube(q,.0075,[252,222,210],3,.8,1,90)}}}
  const g=new THREE.BufferGeometry();at(g,'position',new Float32Array(P),3);at(g,'normal',new Float32Array(N),3);at(g,'color2',new Uint8Array(C2),4,true);at(g,'aJ',new Uint8Array(Jn),4);at(g,'aW',new Uint8Array(Wt),4,true);at(g,'aT',new Float32Array(Tw),1);g.setIndex(Ix);
  return new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:U,vertexShader:`attribute vec4 color2,aJ,aW;attribute float aT;varying vec4 vC;varying float vT;varying vec3 vN,vW;${SKIN}void main(){vC=color2;vT=aT;mat4 S=skin(aJ,aW);vN=mat3(modelMatrix)*mat3(S)*normal;vec4 w=modelMatrix*vec4(rest((S*vec4(position,1.)).xyz),1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`uniform float uShade;varying vec4 vC;varying float vT;varying vec3 vN,vW;${LIGHT}void main(){float s=.5+.5*sin(vT*6.2832);gl_FragColor=vec4(lit(vC.rgb*mix(vec3(vC.a+.08,vC.a,vC.a-.02),vec3(1.04),s),normalize(vN),1.,normalize(cameraPosition-vW),uShade),1.);}`}))})();
thr.frustumCulled=false;root.add(thr);
// ---- her face: eyes, lids, brows and mouth are drawn on soft patches that follow her head ----
const headO=new THREE.Group();headO.matrixAutoUpdate=false;root.add(headO);
const patchG=(p,sx)=>{const g=new THREE.BufferGeometry(),P=[],N=[],T=[],G=[],I=[];p.p.forEach((q,i)=>{P.push(q[0]*sx,q[1],q[2]);N.push(p.n[i][0]*sx,p.n[i][1],p.n[i][2]);T.push(...p.uv[i]);G.push(p.sag[i])});for(let y=0;y<p.ny-1;y++)for(let x=0;x<p.nx-1;x++){const o=y*p.nx+x;I.push(o,o+1,o+p.nx,o+1,o+p.nx+1,o+p.nx)}
  g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(T,2));g.setAttribute('sag',new THREE.Float32BufferAttribute(G,1));g.setIndex(I);return g};
const FACE=`uniform sampler2D uTex;uniform float uF[${NF}],uE;varying vec2 vU;
float aa(float d){float w=fwidth(d)*.75+1e-5;return smoothstep(w,-w,d);}
vec4 lay(vec4 a,vec3 c,float k){float o=k+a.a*(1.-k);return o<1e-4?vec4(c,0.):vec4((c*k+a.rgb*a.a*(1.-k))/o,o);}
const vec2 RAD=vec2(.165,.215);`;
const faceV=`attribute float sag;uniform float uE,uF[${NF}];varying vec2 vU;void main(){vU=uv;vec3 q=position+normal*.012;if(uE!=0.){float cl=uE>0.?max(uF[0],uF[1]):max(uF[5],uF[6]),r=length(uv/vec2(.165,.215));vec3 N=normalize(vec3(uE*.37,.17,.91));q+=N*(1.-smoothstep(.4,1.,cl))*(min(sag,.05)*smoothstep(1.35,1.,r)+.060*sqrt(max(0.,1.-r*r)));}vec4 v=viewMatrix*modelMatrix*vec4(q,1.),near=projectionMatrix*(v+vec4(0.,0.,.06,0.));gl_Position=projectionMatrix*v;gl_Position.z=near.z/near.w*gl_Position.w;}`;   // drawn a hair nearer, so the lumps in her felt never poke through
const eyeFrag=`${FACE}float F(int i){return uE>0.?uF[i]:uF[i+5];}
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
 o=lay(o,tc,aa(d-th)*on);if(o.a<.004)discard;gl_FragColor=o;}`;
const mouthFrag=`${FACE}
float bow(float u){u=sqrt(u*u+.0035);return .018-.042*pow(sin(3.14159*min(u,.86)/.95),.55)+max(u-.86,0.)*.07;}   // her small w, as it was sewn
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
 if(o.a<.004)discard;gl_FragColor=o;}`;
for(const[p,sx,f,e]of[[J.extras.eye,1,eyeFrag,1],[J.extras.eye,-1,eyeFrag,-1],[J.extras.mouth,1,mouthFrag,0]]){const m=new THREE.Mesh(patchG(p,sx),new THREE.ShaderMaterial({uniforms:{...U,uE:{value:e}},transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:faceV,fragmentShader:f}));m.frustumCulled=false;m.renderOrder=6;headO.add(m)}
// ---- ground shadow ----
const shU={uA:{value:1}},sh=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:shU,transparent:true,depthWrite:false,vertexShader:`varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform float uA;varying vec2 v;void main(){float r=length(v);float a=pow(max(0.,1.-r),1.15)*.40+smoothstep(.62,.18,r)*.22;gl_FragColor=vec4(.66,.50,.42,a*1.05*uA);}`}));sh.rotation.x=-Math.PI/2;sh.position.y=.002;const shG=new THREE.Group();shG.add(sh);scene.add(shG);
// ---- put a pose on the bones ----
const q=new THREE.Quaternion(),eu=new THREE.Euler(),v1=new THREE.Vector3(),v2=new THREE.Vector3(1,1,1),L=new THREE.Matrix4(),IB=bones.map(b=>new THREE.Matrix4().makeTranslation(-b.rest.x,-b.rest.y,-b.rest.z));
const order=[];(function go(i){order.push(i);bones[i].kids.forEach(go)})(0);
function apply(p,place=[0,0,0,1]){for(const i of order){const b=bones[i],o=p[b.name]||{},r=o.r||[0,0,0],t=o.t||[0,0,0],s=o.s||[1,1,1];eu.set(r[0],r[1],r[2],'YXZ');q.setFromEuler(eu);v1.set(b.at.x+t[0],b.at.y+t[1],b.at.z+t[2]);v2.set(s[0],s[1],s[2]);L.compose(v1,q,v2);b.par>=0?b.w.multiplyMatrices(bones[b.par].w,L):b.w.copy(L);mats[i].multiplyMatrices(b.w,IB[i])}
  headO.matrix.copy(mats[byName.head]);headO.matrixWorldNeedsUpdate=true;U.uF.value.set(p.f);shU.uA.value=1-p.air*.5;
  root.rotation.y=p.yaw+place[2];const f=place[3]??0,ry=p.yaw+place[2],bx=place[0]-Math.sin(ry)*.30*f,bz=place[1]-Math.cos(ry)*.30*f;root.position.set(bx,0,bz);shG.position.set(bx,0,bz);shG.rotation.y=p.yaw+place[2];sh.scale.set(1.35+f*.10,1.18+f*.22,1);sh.position.z=.12+f*.22}
// ---- camera ----
let userYaw=0,userPitch=0,zoom=1,D0=14,wide=0,low=0;const EL=14*Math.PI/180;
let NAV=0;   // how much of the screen the buttons take, from the bottom
const seen=()=>Math.max(3.75*cam.userData.k,TEST?0:3.55/(1-NAV));   // units from top to bottom of the screen
function view(){const e=EL+userPitch,vis0=seen(),d=D0*(1+wide*.42)/zoom,ty=1.22-(TEST?0:NAV*.46*vis0*(1+wide*.42)/zoom);const T=new THREE.Vector3(0,ty-wide*.15-low*.22,0);cam.position.set(Math.sin(userYaw)*Math.cos(e)*d,Math.sin(e)*d+T.y,Math.cos(userYaw)*Math.cos(e)*d);cam.lookAt(T);U.uPx.value=vis0*(1+wide*.42)/zoom/(cam.userData.h)}
function size(w,h,dpr){R.setPixelRatio(dpr);R.setSize(w,h,false);cam.aspect=w/h;cam.userData.k=h/w;cam.userData.h=h*dpr;D0=seen()/2/Math.tan(13*Math.PI/180);cam.updateProjectionMatrix();view()}
const layer={fuzz:v=>furM.visible=v,felt:v=>U.uFelt.value=+v,shade:v=>{U.uShade.value=+v;sh.visible=v},stitch:v=>thr.visible=v,face:v=>headO.visible=v,back:h=>R.setClearColor(new THREE.Color(h),1)};
const RAD=.95,SPEED=RAD*6.2832/6.6;   // she walks a small ring
window.AXO={size,layer,MOODS,info:()=>R.info.render,orbit(a,b,w=0,z=1){userYaw=a;userPitch=b;wide=w;zoom=z;view()},show(mode,t,k=1){let p,pl=[0,0,0,0];if(mode==='look')p=look(t);else if(mode==='rest')p=rest(t);else if(mode==='nap'){p=mix(look(0),nap(t),k);pl[3]=k}else if(mode==='walk'){p=walk(t/STEP,t);pl=[0,0,TEST?.heading||0,0]}else if(mode==='hop')p=hop(t);else if(mode==='rock')p=rock(t);else if(mode==='stretch')p=stretch(t);else if(mode==='pat')p=plus(look(2.4),wiggle(t));else p=mood(mode,t,k);apply(p,pl);R.render(scene,cam)}};
if(!TEST){let dpr=Math.min(devicePixelRatio||1,2.5);const fit=()=>{NAV=Math.min(.5,document.querySelector('nav').offsetHeight/innerHeight);size(innerWidth,innerHeight,dpr)};
  let T=0,last=0,mode='sit',feel=null,shown=null,age=0,kM=0,ang=0,ph=0,patT=0,slow=0,n=0,cut=1,now={hop:0,rock:0,stretch:0};const K={walk:0,nap:0,hop:0,rock:0,stretch:0},still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const paint=()=>{document.querySelectorAll('[data-m]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===mode&&!(mode==='sit'&&feel)));document.querySelectorAll('[data-f]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===feel))};
  const set=m=>{mode=m;feel=null;if(K[m]===0)now[m]=0;paint()};document.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>set(b.dataset.m));
  const row=$('moods');for(const m of Object.keys(MOODS)){const b=document.createElement('button');b.dataset.f=m;b.textContent=m[0].toUpperCase()+m.slice(1);b.setAttribute('aria-pressed','false');b.onclick=()=>{mode='sit';feel=feel===m?null:m;paint();b.scrollIntoView({inline:'center',block:'nearest',behavior:still?'auto':'smooth'})};row.append(b)}addEventListener('resize',fit);fit();
  const ptr=new Map();let moved=0,pd=0;canvas.onpointerdown=e=>{ptr.set(e.pointerId,[e.clientX,e.clientY]);moved=0;canvas.setPointerCapture(e.pointerId)};
  canvas.onpointermove=e=>{const p=ptr.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];ptr.set(e.pointerId,[e.clientX,e.clientY]);moved+=Math.abs(dx)+Math.abs(dy);if(ptr.size===2){const[a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pd)zoom=Math.min(4,Math.max(.8,zoom*d/pd));pd=d}else{userYaw-=dx*.009;userPitch=Math.min(1.1,Math.max(-.2,userPitch+dy*.006))}};
  canvas.onpointerup=e=>{if(moved<8&&ptr.size===1&&patT<=0){if(mode!=='sit'&&mode!=='walk')set('sit');patT=1}ptr.delete(e.pointerId);pd=0};canvas.onpointercancel=e=>{ptr.delete(e.pointerId);pd=0};canvas.addEventListener('wheel',e=>{e.preventDefault();zoom=Math.min(4,Math.max(.8,zoom*Math.exp(-e.deltaY*.0012)))},{passive:false});
  $('front').onclick=()=>{userYaw=userPitch=0;zoom=1};const sm=x=>x*x*(3-2*x),to=(a,b,r)=>a+Math.sign(b-a)*Math.min(Math.abs(b-a),r),RATE={walk:1.6,nap:.75,hop:4,rock:2.2,stretch:3};
  const loop=ms=>{requestAnimationFrame(loop);const raw=(ms-last)/1000;last=ms;const dt=Math.min(.05,raw);T+=still?0:dt;
    const busy=Object.keys(K).filter(k=>k!==mode&&K[k]>.02).length;for(const k in K)K[k]=to(K[k],mode===k&&!busy&&kM<.02&&!(still&&(k==='walk'||k==='hop'||k==='rock'))?1:0,dt*RATE[k]);
    for(const k in now)if(K[k]>0)now[k]+=still?0:dt;if(still)now.stretch=1.9;else if(mode==='stretch'&&now.stretch>STRETCH)set('sit');
    if(feel!==shown&&kM<=.001){shown=feel;age=0}const free=!Object.values(K).some(k=>k>.02);kM=to(kM,feel&&feel===shown&&free?1:0,dt*(feel===shown?5:6));if(kM>0)age+=still?9:dt;
    const w=sm(K.walk),nn=sm(K.nap);wide=w;low=nn;if(!still&&w>0){ph+=dt*w/STEP;ang+=dt*w*SPEED/RAD}
    let p=look(T);if(shown)p=mix(p,mood(shown,T,age),sm(kM));if(K.hop)p=mix(p,hop(now.hop),sm(K.hop));if(K.rock)p=mix(p,rock(now.rock),sm(K.rock));if(K.stretch)p=mix(p,stretch(now.stretch),sm(K.stretch));p=mix(mix(p,walk(ph,T),w),nap(T),nn);if(patT>0){patT=Math.max(0,patT-dt/1.15);p=plus(p,wiggle(1-patT))}
    // from sitting at the middle out to the ring and back, always facing the way she walks
    const px=Math.cos(ang)*RAD*w,pz=Math.sin(ang)*RAD*w*.8,hd=Math.atan2(-Math.sin(ang),Math.cos(ang)*.8);apply(p,[px,pz,hd*w,nn]);view();
    if(raw<.5){slow+=raw;if(++n===45){const f=slow/n;n=slow=0;if(f>.030&&cut>.35){cut-=.2;fur.instanceCount=Math.round(FULL*cut);if(dpr>1.6){dpr=1.6;fit()}}}}
    R.render(scene,cam)};requestAnimationFrame(loop)}
