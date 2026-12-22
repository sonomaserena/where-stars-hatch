import * as THREE from 'three';
import GLB from './felt-bunny.b64';
import {look,hop,nap,stretch,wiggle,mood,MOODS,mix,plus,HOP,NF} from './pose.js';
THREE.ColorManagement.enabled=false;
let seed=5;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const $=i=>document.getElementById(i),canvas=$('c'),TEST=window.__TEST;
const R=new THREE.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:!!TEST});R.outputColorSpace=THREE.LinearSRGBColorSpace;R.setClearColor(new THREE.Color(245/255,231/255,218/255),1);
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(26,1,1,60);
// ---- read the model file ----
const buf=Uint8Array.from(atob(GLB),c=>c.charCodeAt(0)).buffer,dv=new DataView(buf),jl=dv.getUint32(12,true),J=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,20,jl))),B0=28+jl,X=J.extras;
const acc=i=>{const a=J.accessors[i],b=J.bufferViews[a.bufferView],n={SCALAR:1,VEC3:3,VEC4:4,MAT4:16}[a.type]*a.count,T={5126:Float32Array,5123:Uint16Array,5121:Uint8Array}[a.componentType];return new T(buf.slice(B0+b.byteOffset,B0+b.byteOffset+n*T.BYTES_PER_ELEMENT))};
const A=J.meshes[0].primitives[0].attributes,pos=acc(A.POSITION),nor=acc(A.NORMAL),col=acc(A.COLOR_0),jnt=acc(A.JOINTS_0),wgt=acc(A.WEIGHTS_0),zone=acc(A._ZONE),ALL=acc(J.meshes[0].primitives[0].indices),idx=ALL.filter((_,i)=>zone[ALL[i-i%3]]<5.5),NV=pos.length/3;
const bones=J.nodes.filter((n,i)=>J.skins[0].joints.includes(i)).map(n=>({name:n.name,at:new THREE.Vector3(...n.translation),kids:n.children||[],par:-1,w:new THREE.Matrix4(),rest:new THREE.Vector3()}));
bones.forEach((b,i)=>b.kids.forEach(k=>bones[k].par=i));bones.forEach(b=>{b.rest.copy(b.at);if(b.par>=0)b.rest.add(bones[b.par].rest)});
const NB=bones.length,mats=Array.from({length:NB},()=>new THREE.Matrix4()),byName=Object.fromEntries(bones.map((b,i)=>[b.name,i]));
const U={uFelt:{value:1},uShade:{value:1},uTex:{value:null},uPx:{value:.005},uWide:{value:1},uB:{value:mats},uF:{value:new Float32Array(NF)}};
// ---- matted wool tile: short tight curls drawn over and over, then read back as height ----
function woolTile(S=1024){
  const c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d',{willReadFrequently:true});
  g.fillStyle='rgb(128,128,128)';g.fillRect(0,0,S,S);g.lineCap='round';
  const wrap=(x,y,r,f)=>{for(const a of[-S,0,S])for(const b of[-S,0,S])if(x+a>-r&&x+a<S+r&&y+b>-r&&y+b<S+r){g.save();g.translate(x+a,y+b);f();g.restore()}};
  for(let i=0;i<900;i++){const r=18+rnd()*34,x=rnd()*S,y=rnd()*S,l=rnd()<.5?70:190,a=.10+rnd()*.14;
    wrap(x,y,r,()=>{const q=g.createRadialGradient(0,0,0,0,0,r);q.addColorStop(0,`rgba(${l},${l},${l},${a})`);q.addColorStop(1,`rgba(${l},${l},${l},0)`);g.fillStyle=q;g.fillRect(-r,-r,2*r,2*r)})}
  for(let i=0;i<1500;i++){const x=rnd()*S,y=rnd()*S,n=7,st=9+rnd()*9,k=(rnd()<.5?-1:1)*(.25+rnd()*.5),W=22+rnd()*12;let an=rnd()*6.283,px=0,py=0;const pts=[[0,0]];for(let j=0;j<n;j++){an+=k;px+=Math.cos(an)*st;py+=Math.sin(an)*st;pts.push([px,py])}
    wrap(x,y,130,()=>{g.beginPath();g.moveTo(0,0);for(let j=1;j<n;j++){const p=pts[j],q=pts[j+1];g.quadraticCurveTo(p[0],p[1],(p[0]+q[0])/2,(p[1]+q[1])/2)}for(let s=0;s<8;s++){const l=Math.round(92+76*Math.sin(s/7*1.45));g.strokeStyle=`rgba(${l},${l},${l},.55)`;g.lineWidth=W*(1-s/8.5);g.stroke()}})}
  for(let i=0;i<5200;i++){const x=rnd()*S,y=rnd()*S,L=30+rnd()*62;let an=rnd()*6.283;const k=(rnd()<.5?-1:1)*(.35+rnd()*.75),n=8,st=L/n;
    const light=rnd()<.30+.4*i/5200,l=light?205+rnd()*50:30+rnd()*60,a=(light?.24:.18)+rnd()*.25,w=1.1+rnd()*2.4;
    const pts=[[0,0]];let px=0,py=0;for(let j=0;j<n;j++){an+=k+(rnd()-.5)*.35;px+=Math.cos(an)*st;py+=Math.sin(an)*st;pts.push([px,py])}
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
  c*=mix(vec3(.958,.905,.848),vec3(1.02,1.02,1.01),w);
  c*=mix(vec3(1.),vec3(.95,.895,.85),under);
  float a=clamp(ao,0.,1.); a=mix(a,1.,.10);
  c*=mix(vec3(.68,.46,.32),vec3(1.),smoothstep(0.,1.,pow(a,.72)));
  float rim=pow(1.-clamp(dot(n,v),0.,1.),2.6);
  c=mix(c,vec3(1.,.945,.875),rim*.26*smoothstep(-.7,.5,n.y)*a);
  return c;}`;
const SKIN=`uniform mat4 uB[${NB}];mat4 skin(vec4 j,vec4 w){return uB[int(j.x+.5)]*w.x+uB[int(j.y+.5)]*w.y+uB[int(j.z+.5)]*w.z+uB[int(j.w+.5)]*w.w;}
vec3 rest(vec3 p){float f=.012;return p.y<f?vec3(p.x*(1.+(f-p.y)*.10),f-.004*smoothstep(0.,-.5,p.y),p.z):p;}`;   // soft felt flattens where it meets the ground
const at=(g,n,a,s,z)=>g.setAttribute(n,new THREE.BufferAttribute(a,s,z));
const bodyG=new THREE.BufferGeometry();at(bodyG,'position',pos,3);at(bodyG,'normal',nor,3);at(bodyG,'color2',col,4,true);at(bodyG,'aJ',jnt,4);at(bodyG,'aW',wgt,4,true);at(bodyG,'aZ',zone,1);bodyG.setIndex(new THREE.BufferAttribute(idx,1));
const root=new THREE.Group();scene.add(root);
const BL=`vec3(${X.blush[0].toFixed(3)},${X.blush[1].toFixed(3)},.35)`;
const skinMat=new THREE.ShaderMaterial({uniforms:U,vertexShader:`attribute vec4 color2,aJ,aW;attribute float aZ;varying vec3 vP,vN,vW;varying vec4 vC;varying float vZ;varying vec3 m0,m1,m2;${SKIN}
void main(){vP=position;vN=normal;vC=color2;vZ=aZ;mat4 S=skin(aJ,aW);mat3 M=mat3(modelMatrix)*mat3(S);m0=M[0];m1=M[1];m2=M[2];vec4 w=modelMatrix*vec4(rest((S*vec4(position,1.)).xyz),1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`
uniform sampler2D uTex;uniform float uFelt,uShade,uF[${NF}];varying vec3 vP,vN,vW;varying vec4 vC;varying float vZ;varying vec3 m0,m1,m2;${LIGHT}
void main(){vec3 n=normalize(vN),b=pow(abs(n),vec3(4.));b/=b.x+b.y+b.z;
 float smo=step(4.5,vZ),lin=step(3.5,vZ)*(1.-smo),tl=step(1.5,vZ)*step(vZ,2.5);
 float sc=mix(.80,1.0,lin),lump=mix(.75,.5,lin),bump=mix(mix(1.15,.85,lin),.25,smo);vec3 dk=mix(vec3(.90,.78,.64),vec3(.84,.64,.57),lin);
 vec3 q=vP*sc;vec3 tx=texture2D(uTex,q.zy).xyz,ty=texture2D(uTex,q.xz+.37).xyz,tz=texture2D(uTex,q.xy+.71).xyz;
 vec3 g=(vec3(0.,tx.y-.5,tx.x-.5)*b.x+vec3(ty.x-.5,0.,ty.y-.5)*b.y+vec3(tz.x-.5,tz.y-.5,0.)*b.z)*2.;
 vec3 q2=q*2.7+.13;float h2=(texture2D(uTex,q2.zy).z*b.x+texture2D(uTex,q2.xz).z*b.y+texture2D(uTex,q2.xy).z*b.z)-.5;
 vec3 q3=q*.55+.51;vec3 lx=texture2D(uTex,q3.zy,2.5).xyz,ly=texture2D(uTex,q3.xz,2.5).xyz,lz=texture2D(uTex,q3.xy,2.5).xyz;
 g+=(vec3(0.,lx.y-.5,lx.x-.5)*b.x+vec3(ly.x-.5,0.,ly.y-.5)*b.y+vec3(lz.x-.5,lz.y-.5,0.)*b.z)*3.2;
 float h=((tx.z*b.x+ty.z*b.y+tz.z*b.z)-.5)*.95+h2*.30+((lx.z*b.x+ly.z*b.y+lz.z*b.z)-.5)*lump;
 vec3 nn=normalize(n+(g-n*dot(g,n))*bump*uFelt);vec3 c=vC.rgb;float k=h*uFelt*(1.-.8*smo),am=.55;
 if(vZ<.5){vec3 e=(vec3(abs(vP.x),vP.yz)-${BL})/vec3(.27,.22,.9);c=mix(c,vec3(.975,.62,.52),exp(-dot(e,e)*1.1)*smoothstep(.05,.35,vP.z)*uF[17]*.75);}
 c=k<0.?mix(c,c*dk,clamp(-k*2.2,0.,1.)*am*1.1):mix(c,mix(c,vec3(1.,.955,.89),.55),clamp(k*2.6,0.,1.)*am);
 gl_FragColor=vec4(lit(c,normalize(mat3(m0,m1,m2)*nn),vC.a,normalize(cameraPosition-vW),uShade),1.);}`});
const bodyM=new THREE.Mesh(bodyG,skinMat);bodyM.frustumCulled=false;root.add(bodyM);
// ---- loose wool: short curls, each rooted on the coat and following the same bones ----
const COUNT=TEST?.wool||32000,E0=X.eyeAt;
const Zo=[{d:1,len:.072,st:.022},{d:1.05,len:.066,st:.02},{d:2.0,len:.075,st:.05},{d:1.0,len:.060,st:.022},{d:.55,len:.045,st:.0,tint:[250,204,188]},{d:0}];
const fur=(()=>{const F=idx.length/3,cdf=new Float32Array(F);let sum=0;const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();
  for(let f=0;f<F;f++){a.fromArray(pos,idx[f*3]*3);b.fromArray(pos,idx[f*3+1]*3).sub(a);c.fromArray(pos,idx[f*3+2]*3).sub(a);sum+=b.cross(c).length()*Zo[zone[idx[f*3]]].d;cdf[f]=sum}
  const iP=new Float32Array(COUNT*3),iS=new Float32Array(COUNT*4),iN=new Int8Array(COUNT*4),iT=new Int8Array(COUNT*4),iC=new Uint8Array(COUNT*4),iJ=new Uint8Array(COUNT*4),iW=new Uint8Array(COUNT*4);let k=0,gd=0;
  while(k<COUNT&&gd++<COUNT*3){const r=rnd()*sum;let lo=0,hi=F-1;while(lo<hi){const m=lo+hi>>1;cdf[m]<r?lo=m+1:hi=m}
    let u=rnd(),v=rnd();if(u+v>1){u=1-u;v=1-v}const w=1-u-v,i0=idx[lo*3],i1=idx[lo*3+1],i2=idx[lo*3+2],z=zone[i0],o=Zo[z],mxA=(q,s,j)=>q[i0*s+j]*w+q[i1*s+j]*u+q[i2*s+j]*v;
    const p=[mxA(pos,3,0),mxA(pos,3,1),mxA(pos,3,2)];let near=1,mu=1;
    if(z===0){const x=Math.abs(p[0]),y=p[1],zz=p[2],e=zz>.2?Math.hypot((x-E0[0])/.13,(y-E0[1])/.18):9,m=zz>.4?Math.hypot(x/.21,(y-1.30)/.15):9;if(e<1.0)continue;near=Math.min(1,.30+.55*Math.min(e-1,Math.max(0,m-.6)))*(x<.035&&(y>1.5||zz<0)?.35:1);if(zz>.1)mu=Math.min(1,.25+.75*Math.max(0,Math.hypot((x-X.blush[0])/.24,(y-X.blush[1])/.20)-.5))}
    else if(z===1){if(p[1]<.03||p[1]>1.0)continue;near=p[1]<.2?.55:Math.abs(p[0])<.035?.35:1}
    iP.set(p,k*3);for(let j=0;j<3;j++)iN[k*4+j]=mxA(nor,3,j)*127;iN[k*4+3]=mxA(col,4,3)/255*127;
    const th=rnd()*6.283,q=rnd()*2-1,s1=Math.sqrt(1-q*q);iT[k*4]=s1*Math.cos(th)*127;iT[k*4+1]=s1*Math.sin(th)*127;iT[k*4+2]=q*127;iT[k*4+3]=rnd()*127;
    const stray=rnd()<o.st,lt=rnd(),s=lt<.66?.35+.65*rnd():0,dk=lt>.86?[.965,.885,.775]:[1,1,1],tn=o.tint||[255,243,228];for(let j=0;j<3;j++)iC[k*4+j]=Math.min(255,(mxA(col,4,j)*(1-s*mu)+tn[j]*s*mu)*dk[j]);iC[k*4+3]=255;
    const big=w>u?(w>v?i0:i2):(u>v?i1:i2);for(let j=0;j<4;j++){iJ[k*4+j]=jnt[big*4+j];iW[k*4+j]=wgt[big*4+j]}
    iS[k*4]=(stray?o.len*(1.1+rnd()*.8):o.len*(.75+1.0*rnd()))*near;iS[k*4+1]=stray?.10+rnd()*.26:.05+rnd()*.16;iS[k*4+2]=(rnd()<.5?-1:1)*(stray?1+rnd()*2.5:2.6+rnd()*2.6);iS[k*4+3]=rnd()*6.283;k++}
  const SEG=4,rp=[],ri=[];for(let i=0;i<=SEG;i++){rp.push(i/SEG,-1,0,i/SEG,1,0);if(i<SEG){const n=i*2;ri.push(n,n+1,n+2,n+1,n+3,n+2)}}
  const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(rp),3));g.setIndex(ri);const I=(n,a,z)=>g.setAttribute(n,new THREE.InstancedBufferAttribute(a,n==='iP'?3:4,z));I('iP',iP);I('iS',iS);I('iN',iN,true);I('iT',iT,true);I('iC',iC,true);I('iJ',iJ,false);I('iW',iW,true);g.userData.full=k;g.instanceCount=k;return g})();
U.uWide.value=1.75;
const furMat=new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:`
attribute vec3 iP;attribute vec4 iN,iT,iC,iS,iJ,iW;uniform float uPx,uShade,uWide;varying vec4 vC;${LIGHT}${SKIN}
void main(){float t=position.x;vec3 N=normalize(iN.xyz),T=normalize(iT.xyz-N*dot(iT.xyz,N)),Bn=cross(N,T);float L=iS.x*mix(1.,1.18,uWide-1.),lift=iS.y,ph=iS.w,k=iS.z;
 // a true curl: the thread turns steadily as it goes, so it closes toward a little loop
 float a=k*t;vec3 D=T*cos(a)+Bn*sin(a);vec3 p=iP+(T*sin(a)+Bn*(1.-cos(a)))*(L/k)+N*(lift*L*sin(t*2.6)+.003);vec3 q=D+N*lift*cos(t*2.6);
 mat4 S=skin(iJ,iW);mat3 M=mat3(modelMatrix)*mat3(S);vec3 sp=(S*vec4(p,1.)).xyz;vec4 w=modelMatrix*vec4(rest(sp),1.);vec3 v=normalize(cameraPosition-w.xyz),side=normalize(cross(normalize(M*q),v)+1e-5);
 float wd=(iT.w*.0052+.0026)*uWide,mn=uPx*.55,al=min(1.,wd/mn);wd=max(wd,mn);w.xyz+=side*position.y*wd*.5*(1.-.45*t*t);
 vec3 c=lit(iC.rgb,normalize(M*normalize(N+D*.15)),mix(iN.w,1.,.55*t),v,uShade);float face=dot(normalize(M*N),v);
 c=mix(c,vec3(1.,.955,.895),smoothstep(.45,-.1,face)*.38*smoothstep(.45,.95,iN.w));
 vC=vec4(c,al*(.30+.50*fract(ph*3.7))*smoothstep(0.,.08,t)*smoothstep(1.,.72,t)*mix(.45,1.,smoothstep(.0,.35,face))*smoothstep(-.4,.0,face)*smoothstep(-.02,.03,sp.y));
 gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`varying vec4 vC;void main(){gl_FragColor=vC;}`});
const furM=new THREE.Mesh(fur,furMat);furM.frustumCulled=false;furM.renderOrder=5;root.add(furM);
// ---- stitches and ear ornaments, all one piece, pinned to the nearest felt ----
const thr=(()=>{const cell=.09,grid=new Map(),K=(x,y,z)=>Math.floor(x/cell)+','+Math.floor(y/cell)+','+Math.floor(z/cell);for(let i=0;i<NV;i++){const k=K(pos[i*3],pos[i*3+1],pos[i*3+2]);(grid.get(k)||grid.set(k,[]).get(k)).push(i)}
  const near=(p,zn)=>{let best=0,bd=1e9;for(let r=1;r<4&&bd>1e8;r++)for(let x=-r;x<=r;x++)for(let y=-r;y<=r;y++)for(let z=-r;z<=r;z++)for(const i of grid.get(K(p.x+x*cell,p.y+y*cell,p.z+z*cell))||[]){if(zn!=null&&zone[i]!==zn)continue;const d=(pos[i*3]-p.x)**2+(pos[i*3+1]-p.y)**2+(pos[i*3+2]-p.z)**2;if(d<bd){bd=d;best=i}}return best};
  const P=[],N=[],C2=[],Jn=[],Wt=[],Tw=[],Ix=[],V3=a=>new THREE.Vector3(...a);
  const tube=(pts,r,rgb,tw,dk,zn,seg,shape,fl)=>{const cv=new THREE.CatmullRomCurve3(pts),n=seg||pts.length*2,fr=cv.computeFrenetFrames(n,false),b0=P.length/3,Q=6;for(let i=0;i<=n;i++){const c=cv.getPointAt(i/n),v=near(c,zn),e=shape?shape(i/n):Math.min(1,Math.sin(Math.PI*Math.min(.5,Math.min(i,n-i)*.5))+.15);const nv=new THREE.Vector3(nor[v*3],nor[v*3+1],nor[v*3+2]);for(let j=0;j<=Q;j++){const a=j/Q*6.2832,d=fr.normals[i].clone().multiplyScalar(Math.cos(a)).addScaledVector(fr.binormals[i],Math.sin(a)),o=d.clone();if(fl)o.addScaledVector(nv,-o.dot(nv)*fl);P.push(c.x+o.x*r*e,c.y+o.y*r*e,c.z+o.z*r*e);N.push(d.x,d.y,d.z);C2.push(rgb[0],rgb[1],rgb[2],dk*255);Tw.push(i/n*tw+j/Q*2);for(let q=0;q<4;q++){Jn.push(jnt[v*4+q]);Wt.push(wgt[v*4+q])}if(i<n&&j<Q){const o=b0+i*(Q+1)+j;Ix.push(o,o+1,o+Q+1,o+1,o+Q+2,o+Q+1)}}}};
  const flip=l=>l.map(t=>({...t,p:t.p.map(([x,y,z])=>[-x,y,z])}));
  for(const t of[...X.threads,...X.venus.teardrop,...flip(X.venus.scallops)]){const p=t.p.map(V3),z=t.z;
    if(t.k==='toe')tube(p,.0062,[206,158,118],3,.85,z,10);if(t.k==='scallop')tube(p,.0195,[255,238,218],9,.84,z,20);if(t.k==='stem')tube(p,.012,[255,236,216],8,.84,z,10);
    if(t.k==='drop')tube(p,t.r,[255,238,220],1,.97,z,18,s=>Math.max(.03,Math.sin(Math.PI*Math.pow(s,2.1))**.75*.92+.10*(1-s)*Math.min(1,s*9)),.35);
    if(t.k==='seam'){const cv=new THREE.CatmullRomCurve3(p),T=cv.getLength();tube(p,.0040,[232,196,160],12,.9,z,110);
      for(let s=.030;s+.106<T;s+=.096+.036){const q=[],l=.094*(.92+rnd()*.16);let v=near(cv.getPointAt((s+l/2)/T),z);const up=new THREE.Vector3(nor[v*3],nor[v*3+1],nor[v*3+2]);for(let j=0;j<=6;j++){q.push(cv.getPointAt((s+l*j/6)/T).addScaledVector(up,Math.sin(j/6*Math.PI)*.013-.001))}tube(q,.0118,[236,186,136],3,.86,z,8)}}}
  const g=new THREE.BufferGeometry();at(g,'position',new Float32Array(P),3);at(g,'normal',new Float32Array(N),3);at(g,'color2',new Uint8Array(C2),4,true);at(g,'aJ',new Uint8Array(Jn),4);at(g,'aW',new Uint8Array(Wt),4,true);at(g,'aT',new Float32Array(Tw),1);g.setIndex(Ix);
  return new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:U,side:THREE.DoubleSide,vertexShader:`attribute vec4 color2,aJ,aW;attribute float aT;varying vec4 vC;varying float vT;varying vec3 vN,vW,vR;${SKIN}void main(){vR=position;vC=color2;vT=aT;mat4 S=skin(aJ,aW);vN=mat3(modelMatrix)*mat3(S)*normal;vec4 w=modelMatrix*vec4(rest((S*vec4(position,1.)).xyz),1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`uniform sampler2D uTex;uniform float uShade;varying vec4 vC;varying float vT;varying vec3 vN,vW,vR;${LIGHT}void main(){float s=.5+.5*sin(vT*6.2832);vec3 t=texture2D(uTex,vR.xy*1.5+vR.z*.7).xyz-.5;float wl=t.z*.42+t.x*.35;gl_FragColor=vec4(lit(vC.rgb*(1.+wl*vec3(.8,1.,1.25))*mix(vec3(vC.a+.05,vC.a,vC.a-.03),vec3(1.03),s),normalize(vN),1.,normalize(cameraPosition-vW),uShade),1.);}`}))})();
thr.frustumCulled=false;root.add(thr);
// ---- her face: eyes, lids, brows and mouth are drawn on soft patches that follow her head ----
const headO=new THREE.Group();headO.matrixAutoUpdate=false;root.add(headO);
const patchG=(p,sx)=>{const g=new THREE.BufferGeometry(),P=[],N=[],T=[],I=[];p.p.forEach((q,i)=>{P.push(q[0]*sx,q[1],q[2]);N.push(p.n[i][0]*sx,p.n[i][1],p.n[i][2]);T.push(...p.uv[i])});for(let y=0;y<p.ny-1;y++)for(let x=0;x<p.nx-1;x++){const o=y*p.nx+x;I.push(o,o+1,o+p.nx,o+1,o+p.nx+1,o+p.nx)}
  g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(T,2));g.setIndex(I);return g};
const FACE=`uniform sampler2D uTex;uniform float uF[${NF}],uShade;uniform vec3 uE;varying vec2 vU;varying vec3 vN,vW;
float aa(float d){float w=fwidth(d)*.75+1e-5;return smoothstep(w,-w,d);}
vec4 over(vec4 a,vec3 c,float k){k=clamp(k,0.,1.);float o=k+a.a*(1.-k);return vec4(mix(a.rgb*a.a,c,k)/max(o*1.,1e-4)*1.,o);}
vec4 lay(vec4 a,vec3 c,float k){float o=k+a.a*(1.-k);return o<1e-4?vec4(c,0.):vec4((c*k+a.rgb*a.a*(1.-k))/o,o);}
const vec3 THREAD=vec3(.335,.200,.130);`;
const eyeFrag=`${FACE}${LIGHT}
float F(int i){return uE.x>0.?uF[i]:uF[i+5];}
void main(){float top=F(0),bot=F(1),tilt=F(2),brow=F(3),sz=F(4);vec2 r=vec2(${(TEST?.rx||.109)},${(TEST?.ry||.157)})*sz;vec2 p=vU/r;float x=p.x,cl=max(top,bot);
 float yT=mix(1.3,-.40,top)+x*x*mix(-.30,.26,max(smoothstep(.72,1.,top),brow*.62));yT=mix(yT,.30-.30*x*x,smoothstep(.3,1.,bot))+tilt*x;
 float yB=mix(-1.4,.17-.32*x*x,bot);yB=mix(yB,yT,smoothstep(.62,1.,top));
 float e=(length(p)-1.)*min(r.x,r.y);float in_=max(e,max((p.y-yT)*r.y*.85,(yB-p.y)*r.y*.85));
 vec4 o=vec4(0.);float open=1.-smoothstep(.75,1.,cl);
 // the brown button, darker at its rim, lighter toward the bottom
 float w=texture2D(uTex,vU*2.1+.2).z-.5,w2=texture2D(uTex,vU*vec2(3.2,.9)+.6).z-.5;
 vec3 c=mix(vec3(.600,.425,.270),vec3(.310,.195,.122),smoothstep(-.85,.35,p.y+.25*abs(x)));c*=1.+w*.55+w2*.35;
 c=mix(c,vec3(.175,.100,.065),smoothstep(.72,.96,length(p))*.85);
 vec2 s=vec2(uE.x*vU.x,vU.y)/r;vec2 h=(s-vec2(-.10,.46))/vec2(.33,.255);c=mix(c,vec3(1.,.965,.92),smoothstep(1.08,.88,length(h))*smoothstep(.75,.45,cl));
 vec2 h2=(s-vec2(.28,-.46))/vec2(.17,.11);c=mix(c,vec3(.86,.70,.55),smoothstep(1.2,.5,length(h2))*.45);
 o=lay(o,vec3(.60,.42,.29),smoothstep(.030,.0,in_)*.30*open*(1.-cl));   // she sinks into the wool a little
 o=lay(o,c,aa(in_)*open);
 // the lid, a line of thread
 float on=max(smoothstep(.50,.85,cl),brow),hl=mix(.92,1.42,smoothstep(.5,1.,cl))+brow*.30;float dy=(top>bot?1.:0.);
 float xc=clamp(x,-hl,hl),yy=mix(1.3,-.40,top)+xc*xc*mix(-.30,.26,max(smoothstep(.72,1.,top),brow*.62));yy=mix(yy,.30-.30*xc*xc,smoothstep(.3,1.,bot))+tilt*xc;
 float sl=(2.*xc*mix(mix(-.30,.26,max(smoothstep(.72,1.,top),brow*.62)),-.30,smoothstep(.3,1.,bot))+tilt)*r.y/r.x;float d=length(vec2((x-xc)*r.x,(p.y-yy)*r.y/sqrt(1.+sl*sl)));
 float th=mix(mix(.0125,.0165,smoothstep(.5,1.,cl)),.0175,brow)*(1.-.45*smoothstep(.55,1.,abs(xc)/hl))*sqrt(sz);
 vec3 tc=THREAD*(.88+.30*sin((vU.x+vU.y)*260.))*mix(.85,1.25,smoothstep(-th,th,(p.y-yy)*r.y));
 o=lay(o,tc,aa(d-th)*on);
 if(o.a<.004)discard;gl_FragColor=o;}`;
const mouthFrag=`${FACE}${LIGHT}
float w1(float u){return -.074*sin(3.14159*pow(min(u,1.),.92)*.90);}
float line(float x,float cu,float sq,float W){float u=abs(x)/W;float a=w1(u),b=-.030-.060*u*u;return mix(mix(b,a,clamp(cu*.5+.5,0.,1.)),-.050+.017*sin(x*78.+.6),sq);}
void main(){float open=uF[10],wide=uF[11],cu=uF[12],oo=uF[13],sq=uF[14],sh=uF[15],tall=uF[16];vec2 p=vU-vec2(sh,0.);
 float W=mix(.076,.165,clamp(cu*.5+.5,0.,1.))*wide;W=mix(W,.075,sq);vec4 o=vec4(0.);
 float xc=clamp(p.x,-W,W),f=line(xc,cu,sq,W),e=.002,sl=(line(xc+e,cu,sq,W)-line(xc-e,cu,sq,W))/(2.*e);float d=length(vec2(p.x-xc,(p.y-f)/sqrt(1.+sl*sl)));
 float ink=0.,th=.0088;vec3 deep=vec3(.465,.185,.135),tong=vec3(.925,.520,.450);
 // an open mouth hangs from the smile
 float wo=W*.86,D=.075+.27*open,yb=-D*pow(max(0.,1.-p.x*p.x/(wo*wo)),.45);
 float m=max(max(p.y-line(p.x,cu,sq,W),(yb-p.y)*.75),abs(p.x)-wo)+(1.-smoothstep(.02,.12,open))*.05;
 // or it's a little o
 vec2 R0=vec2(.044+.022*tall,.056+.080*tall);vec2 q=(p-vec2(0.,-.075-.065*tall))/max(R0*smoothstep(0.,.9,oo),vec2(1e-3));float mo=(length(q)-1.)*R0.x*smoothstep(0.,.5,oo)+(1.-smoothstep(.05,.15,oo))*.05;
 float mm=min(m,mo);float g=texture2D(uTex,vU*2.3).z-.5;
 float lowT=oo>.5?-.075-.065*tall-R0.y*.95:-D;float tr=oo>.5?R0.x*.95:wo*.80;vec2 tq=(p-vec2(0.,lowT+.005))/vec2(tr,oo>.5?R0.y*.85:D*.46);
 vec3 c=mix(deep*(1.+g*.5),tong*(1.+g*.35),aa((length(tq)-1.)*.05));c*=mix(.72,1.,smoothstep(0.,-.045,p.y-f));
 o=lay(o,c,aa(mm));o=lay(o,THREAD,aa(abs(mm)-.0062)*step(mm,.03));
 float lnA=(1.-smoothstep(.15,.6,oo));vec3 tc=THREAD*(.92+.25*sin((vU.x-vU.y)*300.));
 o=lay(o,tc,aa(d-th*(1.-.35*smoothstep(.6,1.,abs(xc)/W)))*lnA);
 float ph=length(vec2(p.x,p.y-clamp(p.y,mix(-.030,0.,clamp(cu*.5+.5,0.,1.)),.075)));o=lay(o,tc,aa(ph-th*.92)*lnA*(1.-sq));
 if(o.a<.004)discard;gl_FragColor=o;}`;
const faceV=`uniform float uUp;varying vec2 vU;varying vec3 vN,vW;uniform vec3 uE;uniform float uF[${NF}];void main(){vU=uv;vec3 q=position+normal*uUp;if(uE.x!=0.){float cl=uE.x>0.?max(uF[0],uF[1]):max(uF[5],uF[6]);q+=normal*.034*(1.-cl)*sqrt(max(0.,1.-dot(uv/vec2(.13,.185),uv/vec2(.13,.185))));}vN=mat3(modelMatrix)*normal;vec4 w=modelMatrix*vec4(q,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const fm=(frag,ex)=>new THREE.ShaderMaterial({uniforms:{...U,uE:{value:new THREE.Vector3(ex,0,0)},uUp:{value:.013}},transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:faceV,fragmentShader:frag});
const face=[[X.eye,1,eyeFrag,1],[X.eye,-1,eyeFrag,-1],[X.mouth,1,mouthFrag,0]].map(([p,sx,f,e])=>{const m=new THREE.Mesh(patchG(p,sx),fm(f,e));m.frustumCulled=false;m.renderOrder=6;headO.add(m);return m});
// ---- ground shadow ----
const shU={uA:{value:1}},sh=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:shU,transparent:true,depthWrite:false,vertexShader:`varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform float uA;varying vec2 v;void main(){float r=length(v);float a=pow(max(0.,1.-r),1.15)*.40+smoothstep(.66,.18,r)*.24*uA;gl_FragColor=vec4(.64,.48,.37,a*mix(.55,1.05,uA));}`}));sh.rotation.x=-Math.PI/2;sh.position.y=.002;const shG=new THREE.Group();shG.add(sh);scene.add(shG);
// ---- put a pose on the bones ----
// r: turns about x, y, z. e (ears only): bend toward the lining, lean sideways, twist, measured along the ear itself.
const q=new THREE.Quaternion(),qe=new THREE.Quaternion(),eu=new THREE.Euler(),v1=new THREE.Vector3(),v2=new THREE.Vector3(1,1,1),L=new THREE.Matrix4(),IB=bones.map(b=>new THREE.Matrix4().makeTranslation(-b.rest.x,-b.rest.y,-b.rest.z));
const axL=[X.ear.u,X.ear.n,X.ear.d].map(a=>new THREE.Vector3(...a)),out=Math.sign(X.ear.u[0]);
const order=[];(function go(i){order.push(i);bones[i].kids.forEach(go)})(0);
function apply(p,place=[0,0,0,0]){for(const i of order){const b=bones[i],o=p[b.name]||{},r=o.r||[0,0,0],t=o.t||[0,0,0],s=o.s||[1,1,1];eu.set(r[0],r[1],r[2],'YXZ');q.setFromEuler(eu);
    if(o.e){const m=b.name.endsWith('.R')?-1:1;q.set(0,0,0,1);[[2,o.e[2]*m],[1,-o.e[1]*m*1],[0,o.e[0]*EB*m]].forEach(([k,a])=>{v1.copy(axL[k]);if(m<0)v1.x*=-1;qe.setFromAxisAngle(v1,a);q.multiply(qe)})}
    v1.set(b.at.x+t[0],b.at.y+t[1],b.at.z+t[2]);v2.set(s[0],s[1],s[2]);L.compose(v1,q,v2);b.par>=0?b.w.multiplyMatrices(bones[b.par].w,L):b.w.copy(L);mats[i].multiplyMatrices(b.w,IB[i])}
  headO.matrix.copy(mats[byName.head]);headO.matrixWorldNeedsUpdate=true;U.uF.value.set(p.f);
  const ry=p.yaw+place[2],air=p.air||0,f=place[3];root.rotation.y=ry;root.position.set(place[0],0,place[1]);shG.position.set(place[0],0,place[1]);shG.rotation.y=ry;shU.uA.value=1-air*.9;const k=1-air*.12;sh.scale.set((1.42+f*.10)*k,(1.30+f*.34)*k,1);sh.position.z=-.22+f*.30}
// which way round to bend: found once from the ear's own frame, so a positive bend always closes toward the lining
const EB=(()=>{const d=new THREE.Vector3(...X.ear.d),n=new THREE.Vector3(...X.ear.n),u=new THREE.Vector3(...X.ear.u);return Math.sign(u.clone().cross(d).dot(n))})();
// ---- camera ----
let userYaw=0,userPitch=0,zoom=1,D0=14,wide=0,low=0;const EL=12*Math.PI/180;
let NAV=0;   // how much of the screen the buttons take, from the bottom
const seen=()=>Math.max((TEST?.vis||3.55)*cam.userData.k,TEST?0:3.95/(1-NAV));   // units from top to bottom of the screen
function view(){const e=EL+userPitch,vis0=seen(),d=D0*(1+wide*.42)/zoom,ty=1.46-(TEST?0:NAV*.5*vis0*(1+wide*.42)/zoom*.92);const T=new THREE.Vector3(0,ty-wide*.12-low*.42*(1-NAV),TEST?0:-.1);cam.position.set(Math.sin(userYaw)*Math.cos(e)*d,Math.sin(e)*d+T.y,Math.cos(userYaw)*Math.cos(e)*d);cam.lookAt(T);U.uPx.value=vis0*(1+wide*.42)/zoom/(cam.userData.h)}
function size(w,h,dpr){R.setPixelRatio(dpr);R.setSize(w,h,false);cam.aspect=w/h;cam.userData.k=h/w;cam.userData.h=h*dpr;D0=seen()/2/Math.tan(13*Math.PI/180);cam.updateProjectionMatrix();view()}
const layer={fuzz:v=>furM.visible=v,felt:v=>U.uFelt.value=+v,shade:v=>{U.uShade.value=+v;sh.visible=v},stitch:v=>thr.visible=v,face:v=>headO.visible=v,back:h=>R.setClearColor(new THREE.Color(h),1)};
const RAD=1.05,STRIDE=.82;   // she hops round a small ring, moving only while she's in the air
window.BUN={size,layer,MOODS,info:()=>R.info.render,orbit(a,b,w=0,z=1){userYaw=a;userPitch=b;wide=w;zoom=z;view()},show(mode,t=0,k=1,yaw){let p,pl=[0,0,0,0];if(mode==='look')p=look(t);else if(mode==='rest')p=look(0,1);else if(mode==='nap'){p=mix(look(0,1),nap(t),k);pl[3]=k}else if(mode==='hop')p=hop(t,0);else if(mode==='stretch')p=stretch(t);else if(mode==='pat')p=plus(look(0,1),wiggle(t));else p=mix(look(0,1),mood(mode,t),k);if(yaw!=null)p.yaw=yaw;apply(p,pl);R.render(scene,cam)}};
if(!TEST){let dpr=Math.min(devicePixelRatio||1,2.5);const fit=()=>{NAV=Math.min(.5,document.querySelector('nav').offsetHeight/innerHeight);size(innerWidth,innerHeight,dpr)};addEventListener('resize',fit);fit();
  let T=0,last=0,mode='sit',feel=null,cur='happy',kH=0,kN=0,kS=0,kM=0,ang=0,ph=0,sT=0,patT=0,slow=0,n=0,cut=1;const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const paint=()=>{document.querySelectorAll('[data-m]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===mode&&!(mode==='sit'&&feel)));document.querySelectorAll('[data-f]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===feel))};
  const set=m=>{mode=m;feel=null;if(m==='stretch')sT=0;paint()};document.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>set(b.dataset.m));
  const row=$('moods');for(const m of Object.keys(MOODS)){const b=document.createElement('button');b.dataset.f=m;b.textContent=m[0].toUpperCase()+m.slice(1);b.setAttribute('aria-pressed','false');b.onclick=()=>{mode='sit';feel=feel===m?null:m;paint();b.scrollIntoView({inline:'center',block:'nearest',behavior:still?'auto':'smooth'})};row.append(b)}fit();
  const ptr=new Map();let moved=0,pd=0;canvas.onpointerdown=e=>{ptr.set(e.pointerId,[e.clientX,e.clientY]);moved=0;canvas.setPointerCapture(e.pointerId)};
  canvas.onpointermove=e=>{const p=ptr.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];ptr.set(e.pointerId,[e.clientX,e.clientY]);moved+=Math.abs(dx)+Math.abs(dy);if(ptr.size===2){const[a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pd)zoom=Math.min(4,Math.max(.8,zoom*d/pd));pd=d}else{userYaw-=dx*.009;userPitch=Math.min(1.1,Math.max(-.19,userPitch+dy*.006))}};
  canvas.onpointerup=e=>{if(moved<8&&ptr.size===1&&patT<=0){if(mode==='nap'||mode==='stretch')set('sit');patT=1}ptr.delete(e.pointerId);pd=0};canvas.onpointercancel=e=>{ptr.delete(e.pointerId);pd=0};canvas.addEventListener('wheel',e=>{e.preventDefault();zoom=Math.min(4,Math.max(.8,zoom*Math.exp(-e.deltaY*.0012)))},{passive:false});
  $('front').onclick=()=>{userYaw=userPitch=0;zoom=1};const sm=x=>x*x*(3-2*x),to=(a,b,r)=>a+Math.sign(b-a)*Math.min(Math.abs(b-a),r);let kF=0,shown=null,home=0;
  const loop=ms=>{requestAnimationFrame(loop);const raw=(ms-last)/1000;last=ms;const dt=Math.min(.05,raw);T+=still?0:dt;
    // hopping: start and stop only on the ground, between hops
    if(mode==='hop'&&kN<.02&&kS<.02&&!still)kH=1;if(kH){const a=ph;ph+=dt/HOP.T;const adv=HOP.go(ph)-HOP.go(a);home=Math.min(1,home+adv*.6);ang+=adv*STRIDE/RAD;if(mode!=='hop'&&Math.floor(ph)>Math.floor(a)){kH=0;ph=0}}else if(mode!=='hop')home=to(home,0,dt*.7);
    kN=to(kN,mode==='nap'&&!kH?1:0,dt*.8);kS=to(kS,mode==='stretch'&&!kH&&kN<.02?1:0,dt*2.4);if(kS>0){sT+=still?0:dt;if(still)sT=1.6;else if(sT>3.6&&mode==='stretch')set('sit')}
    if(feel!==shown&&kM<=.001){shown=feel}kM=to(kM,feel&&feel===shown&&!kH&&kN<.02&&kS<.02?1:0,dt*(feel===shown?3.2:5.5));
    const nn=sm(kN),h=sm(home);wide+=((kH?1:h)-wide)*Math.min(1,dt*2.5);low=nn;
    let p=look(T,sm(kM));if(shown)p=mix(p,mood(shown,T),sm(kM));if(kS)p=mix(p,stretch(sT),sm(kS));p=mix(p,nap(T),nn);if(kH)p=hop(ph%1,T);if(patT>0){patT=Math.max(0,patT-dt/1.15);p=plus(p,wiggle(1-patT))}
    const px=Math.cos(ang)*RAD*h,pz=Math.sin(ang)*RAD*h*.8,hd=Math.atan2(-Math.sin(ang),Math.cos(ang)*.8);kF+=((kH?1:0)-kF)*Math.min(1,dt*3);const w=Math.max(h,kF);p.yaw*=1-w;apply(p,[px,pz,hd*w,nn]);view();
    if(raw<.5){slow+=raw;if(++n===45){const f=slow/n;n=slow=0;if(f>.030&&cut>.35){cut-=.2;fur.instanceCount=Math.round(fur.userData.full*cut);if(dpr>1.6){dpr=1.6;fit()}}}}
    R.render(scene,cam)};requestAnimationFrame(loop)}
