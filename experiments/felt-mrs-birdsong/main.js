// Mrs. Birdsong's cloth: spun yarn for her hair and sweater, fine felt skin, matted wool trousers and boots, gold thread.
// three.js, for the test page only. The model, its fibre directions and its seams come from build_model.py.
import * as THREE from 'three';
import GLB from './felt-mrs-birdsong.b64';
THREE.ColorManagement.enabled=false;
let seed=5;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const $=i=>document.getElementById(i),canvas=$('c'),TEST=window.__TEST;
const R=new THREE.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:!!TEST});R.outputColorSpace=THREE.LinearSRGBColorSpace;R.setClearColor(new THREE.Color(251/255,236/255,217/255),1);
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(26,1,.5,60),root=new THREE.Group();scene.add(root);
const [SKIN,HONEY,SILVER,KNIT,RIB,SAGE,BOOT]=[0,1,2,3,4,5,6];
// ---- the model file ----
const buf=Uint8Array.from(atob(GLB),c=>c.charCodeAt(0)).buffer,dv=new DataView(buf),jl=dv.getUint32(12,true),J=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,20,jl))),B0=28+jl,X=J.extras;
const acc=i=>{const a=J.accessors[i],b=J.bufferViews[a.bufferView],n={SCALAR:1,VEC3:3,VEC4:4,MAT4:16}[a.type]*a.count,T={5126:Float32Array,5125:Uint32Array,5121:Uint8Array,5120:Int8Array}[a.componentType];return new T(buf.slice(B0+b.byteOffset,B0+b.byteOffset+n*T.BYTES_PER_ELEMENT))};
const A=J.meshes[0].primitives[0].attributes,pos=acc(A.POSITION),nor=acc(A.NORMAL),col=acc(A.COLOR_0),jnt=acc(A.JOINTS_0),wgt=acc(A.WEIGHTS_0),flo=acc(A._FLOW),idx=acc(J.meshes[0].primitives[0].indices),NV=pos.length/3;
const NB=J.skins[0].joints.length,ibm=acc(J.skins[0].inverseBindMatrices),bones=J.nodes.slice(0,NB).map((n,i)=>({name:n.name,at:new THREE.Vector3(...n.translation),turn:new THREE.Quaternion(...n.rotation),kids:n.children||[],par:-1,w:new THREE.Matrix4(),ib:new THREE.Matrix4().fromArray(ibm,i*16)}));
bones.forEach((b,i)=>b.kids.forEach(k=>bones[k].par=i));const byName=Object.fromEntries(bones.map((b,i)=>[b.name,i])),HEAD=byName.Head,order=[];(function go(i){order.push(i);bones[i].kids.forEach(go)})(0);
const mats=Array.from({length:NB},()=>new THREE.Matrix4()),CLIP={};
for(const a of J.animations){const c=CLIP[a.name]={len:0,turn:[],go:null};for(const ch of a.channels){const s=a.samplers[ch.sampler],o={t:acc(s.input),v:acc(s.output)};c.len=Math.max(c.len,o.t[o.t.length-1]);ch.target.path==='rotation'?c.turn[ch.target.node]=o:c.go=o}}
const U={uTex:{value:null},uYarn:{value:null},uPx:{value:.002},uWide:{value:1},uB:{value:mats},uE:{value:new THREE.Vector4()},uG:{value:new THREE.Matrix4()}};
// ---- matted wool, as one repeating picture: curly strands drawn over and over, read back as height ----
U.uTex.value=(()=>{const S=1024,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d',{willReadFrequently:true});g.fillStyle='rgb(128,128,128)';g.fillRect(0,0,S,S);g.lineCap='round';
  const wrap=(x,y,r,f)=>{for(const a of[-S,0,S])for(const b of[-S,0,S])if(x+a>-r&&x+a<S+r&&y+b>-r&&y+b<S+r){g.save();g.translate(x+a,y+b);f();g.restore()}};
  for(let i=0;i<360;i++){const r=26+rnd()*60,x=rnd()*S,y=rnd()*S,l=rnd()<.5?80:180,a=.08+rnd()*.1;wrap(x,y,r,()=>{const q=g.createRadialGradient(0,0,0,0,0,r);q.addColorStop(0,`rgba(${l},${l},${l},${a})`);q.addColorStop(1,`rgba(${l},${l},${l},0)`);g.fillStyle=q;g.fillRect(-r,-r,2*r,2*r)})}
  for(let i=0;i<11000;i++){const x=rnd()*S,y=rnd()*S,L=24+rnd()*70;let an=rnd()*6.283;const k=(rnd()-.5)*.75,n=6,st=L/n,light=rnd()<.34+.3*i/11000,l=light?205+rnd()*50:40+rnd()*60,a=(light?.24:.16)+rnd()*.25,w=1+rnd()*1.7,pts=[[0,0]];let px=0,py=0;for(let j=0;j<n;j++){an+=k+(rnd()-.5)*.5;px+=Math.cos(an)*st;py+=Math.sin(an)*st;pts.push([px,py])}
    wrap(x,y,L,()=>{g.strokeStyle=`rgba(${l|0},${l|0},${l|0},${a})`;g.lineWidth=w;g.beginPath();g.moveTo(0,0);for(let j=1;j<n;j++){const p=pts[j],q=pts[j+1];g.quadraticCurveTo(p[0],p[1],(p[0]+q[0])/2,(p[1]+q[1])/2)}g.stroke()})}
  const im=g.getImageData(0,0,S,S),d=im.data,m=S-1,h=new Float32Array(S*S);for(let i=0;i<S*S;i++)h[i]=d[i*4]/255;
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,dx=h[y*S+((x+2)&m)]-h[y*S+((x-2)&m)],dy=h[((y+2)&m)*S+x]-h[((y-2)&m)*S+x];d[i*4]=128-dx*130;d[i*4+1]=128-dy*130;d[i*4+2]=h[i]*255;d[i*4+3]=255}
  const t=new THREE.DataTexture(new Uint8Array(d.buffer.slice(0)),S,S);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t})();
// ---- loose fluff in a block. Combed along a strand's direction, it reads as the fibres of spun yarn ----
U.uYarn.value=(()=>{const S=64,d=new Uint8Array(S*S*S);for(let i=0;i<d.length;i++)d[i]=rnd()*255;const t=new THREE.Data3DTexture(d,S,S,S);t.format=THREE.RedFormat;t.wrapS=t.wrapT=t.wrapR=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.unpackAlignment=1;t.needsUpdate=true;return t})();
const LIGHT=`
vec3 lit(vec3 c,vec3 n,float ao,vec3 v){
  vec3 L=normalize(vec3(-.42,.80,.52));float w=.5+.5*dot(n,L);w=w*w*(3.-2.*w);
  c*=mix(vec3(.83,.765,.745),vec3(1.045,1.03,1.01),w);c*=mix(vec3(1.),vec3(.93,.89,.88),smoothstep(.2,-.9,n.y));
  float a=clamp(ao,0.,1.);vec3 deep=.17+.42*c;c*=mix(deep,vec3(1.),smoothstep(.04,.80,a));
  float rim=pow(1.-clamp(dot(n,v),0.,1.),2.8);return mix(c,min(c*1.25+.10,vec3(1.)),rim*.30*smoothstep(-.7,.5,n.y)*a);}
vec3 low(float y){return mix(vec3(.80,.72,.74),vec3(1.),smoothstep(-.02,.22,y));}`;
const SK=`uniform mat4 uB[${NB}];mat4 skin(vec4 j,vec4 w){return uB[int(j.x+.5)]*w.x+uB[int(j.y+.5)]*w.y+uB[int(j.z+.5)]*w.z+uB[int(j.w+.5)]*w.w;}`;
const at=(g,n,a,s,z)=>g.setAttribute(n,new THREE.BufferAttribute(a,s,z));
const bodyG=new THREE.BufferGeometry();at(bodyG,'position',pos,3);at(bodyG,'nor',nor,4,true);at(bodyG,'color2',col,4,true);at(bodyG,'aJ',jnt,4);at(bodyG,'aW',wgt,4,true);at(bodyG,'aF',flo,4);bodyG.setIndex(new THREE.BufferAttribute(idx,1));
const body=new THREE.Mesh(bodyG,new THREE.ShaderMaterial({uniforms:U,vertexShader:`attribute vec4 nor,color2,aJ,aW,aF;varying vec3 vP,vN,vW,vF;varying vec4 vC;varying float vZ,vY;varying vec3 m0,m1,m2;${SK}
void main(){vP=position;vN=nor.xyz;vC=color2;vF=aF.xyz/127.;vZ=aF.w;mat4 S=skin(aJ,aW);mat3 M=mat3(modelMatrix)*mat3(S);m0=M[0];m1=M[1];m2=M[2];vec4 w=modelMatrix*S*vec4(position,1.);vY=w.y;vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`
precision highp sampler3D;uniform sampler2D uTex;uniform sampler3D uYarn;varying vec3 vP,vN,vW,vF;varying vec4 vC;varying float vZ,vY;varying vec3 m0,m1,m2;${LIGHT}
float comb(vec3 p,vec3 f,float fr,float st){float s=0.;for(int i=-4;i<=4;i++)s+=texture(uYarn,(p+f*(float(i)*st))*fr).r;return (s/9.-.5)*3.;}
void main(){vec3 n=normalize(vN);float yl=length(vF),yarn=smoothstep(.15,.6,yl),hair=yarn*step(vZ,2.5);vec3 c=vC.rgb,nn=n;float k=0.;
 if(yarn>.01){vec3 f=vF/max(yl,1e-3),ac=cross(n,f);float e=.0032;
  float a=comb(vP,f,5.2,.0036),b=comb(vP+.31,f,2.7,.0066),b2=comb(vP+.31+ac*e*2.,f,2.7,.0066),a2=comb(vP+ac*e,f,5.2,.0036);
  nn=normalize(n-ac*((b2-b)*.85+(a2-a)*.50)*yarn);
  // a few fibres are paler than the rest, as they are in real wool
  float pale=smoothstep(.28,.85,a),dark=smoothstep(-.05,-.95,a*.75+b*.45);
  c=mix(c,c*mix(vec3(.60,.47,.56),vec3(.66,.52,.40),hair),dark*.62*yarn);c=mix(c,mix(c,vec3(1.,.965,.93),.62),pale*.60*yarn);c*=1.+.07*b*yarn;}
 if(yarn<.99){float boot=step(5.5,vZ),sage=step(4.5,vZ)*(1.-boot),sk=1.-step(.5,vZ);vec3 b=pow(abs(n),vec3(4.));b/=b.x+b.y+b.z;float sc=sk*1.45+sage*1.0+boot*1.15+(1.-sk-sage-boot);vec3 q=vP*sc;
  vec3 tx=texture2D(uTex,q.zy).xyz,ty=texture2D(uTex,q.xz+.37).xyz,tz=texture2D(uTex,q.xy+.71).xyz;vec3 q2=q*2.6+.13;float h2=(texture2D(uTex,q2.zy).z*b.x+texture2D(uTex,q2.xz).z*b.y+texture2D(uTex,q2.xy).z*b.z)-.5;
  vec3 g=(vec3(0.,tx.y-.5,tx.x-.5)*b.x+vec3(ty.x-.5,0.,ty.y-.5)*b.y+vec3(tz.x-.5,tz.y-.5,0.)*b.z)*2.;float h=(tx.z*b.x+ty.z*b.y+tz.z*b.z)-.5,fw=1.-yarn;
  nn=normalize(nn+(g-n*dot(g,n))*(sk*.34+sage*.85+boot*.95)*fw);float kk=(h+h2*.55)*fw;
  vec3 dk=sk*vec3(.90,.74,.64)+sage*vec3(.60,.60,.46)+boot*vec3(.52,.42,.36),lt=sk*vec3(1.,.90,.80)+sage*vec3(.80,.78,.58)+boot*vec3(.80,.60,.44);float am=sk*.62+sage*1.0+boot*1.0;
  c=kk<0.?mix(c,c*dk,clamp(-kk*3.4,0.,1.)*am):mix(c,mix(c,lt,.62),clamp(kk*2.9,0.,1.)*am*.85);}
 vec3 wn=normalize(mat3(m0,m1,m2)*nn),v=normalize(cameraPosition-vW);gl_FragColor=vec4(lit(c,wn,vC.a,v)*low(vY),1.);}`}));
body.frustumCulled=false;root.add(body);
// ---- loose fibres lying along each strand, with a few flyaways ----
// d: how thickly, len: how long, lift: how far off the surface, st: share of flyaways, a: how solid
const GROW={[SKIN]:{d:.75,len:.034,lift:.02,st:0,a:.42},[HONEY]:{d:.9,len:.050,lift:.03,st:.045,a:.62},[SILVER]:{d:1,len:.052,lift:.03,st:.045,a:.62},[KNIT]:{d:1.1,len:.028,lift:.10,st:.07,a:.66},[RIB]:{d:1.5,len:.026,lift:.14,st:.10,a:.66},[SAGE]:{d:1.35,len:.034,lift:.05,st:.03,a:.8},[BOOT]:{d:1.5,len:.030,lift:.05,st:.03,a:.8}};
const PALE={[SKIN]:[255,226,200],[HONEY]:[246,212,160],[SILVER]:[250,240,232],[KNIT]:[216,172,200],[RIB]:[248,226,240],[SAGE]:[190,184,134],[BOOT]:[190,138,98]};
const COUNT=TEST?.wool||36000,fur=(()=>{const F=idx.length/3,cdf=new Float32Array(F);let sum=0;const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();
  for(let f=0;f<F;f++){a.fromArray(pos,idx[f*3]*3);b.fromArray(pos,idx[f*3+1]*3).sub(a);c.fromArray(pos,idx[f*3+2]*3).sub(a);sum+=b.cross(c).length()*GROW[flo[idx[f*3]*4+3]].d*(.04+.96*Math.min(1,(col[idx[f*3]*4+3]/200)**2));cdf[f]=sum}
  const iP=new Float32Array(COUNT*3),iS=new Float32Array(COUNT*4),iN=new Int8Array(COUNT*4),iT=new Int8Array(COUNT*4),iC=new Uint8Array(COUNT*4),iJ=new Uint8Array(COUNT*4),iW=new Uint8Array(COUNT*4);let k=0;
  const eye=X.face;while(k<COUNT){const r=rnd()*sum;let lo=0,hi=F-1;while(lo<hi){const m=lo+hi>>1;cdf[m]<r?lo=m+1:hi=m}
    let u=rnd(),v=rnd();if(u+v>1){u=1-u;v=1-v}const w=1-u-v,i0=idx[lo*3],i1=idx[lo*3+1],i2=idx[lo*3+2],z=flo[i0*4+3],o=GROW[z],mx=(q,s,j)=>q[i0*s+j]*w+q[i1*s+j]*u+q[i2*s+j]*v,p=[mx(pos,3,0),mx(pos,3,1),mx(pos,3,2)];
    if(z===SKIN&&p[2]>.2&&Math.hypot((Math.abs(p[0])-eye.ex)/.05,(p[1]-eye.ey)/.085)<1)continue;
    iP.set(p,k*3);for(let j=0;j<3;j++)iN[k*4+j]=mx(nor,4,j);iN[k*4+3]=mx(col,4,3)/255*127;
    let t=[mx(flo,4,0),mx(flo,4,1),mx(flo,4,2)];const tl=Math.hypot(...t),stray=rnd()<o.st,yarn=tl>30,sg=rnd()<.5?-1:1;const th=rnd()*6.283,q=rnd()*2-1,s1=Math.sqrt(1-q*q),any=[s1*Math.cos(th),s1*Math.sin(th),q],jt=yarn?(stray?.75:.16):1;
    t=t.map((x,j)=>(yarn?x/tl*sg:0)+any[j]*jt);const l=Math.hypot(...t)||1;for(let j=0;j<3;j++)iT[k*4+j]=t[j]/l*127;iT[k*4+3]=rnd()*127;
    const lt=rnd(),s=lt<.55?.20+.65*rnd():0,dk=lt>.78?.80:1;for(let j=0;j<3;j++)iC[k*4+j]=Math.min(255,(mx(col,4,j)*(1-s)+PALE[z][j]*s)*dk);iC[k*4+3]=255*o.a;
    const big=w>u?(w>v?i0:i2):(u>v?i1:i2);for(let j=0;j<4;j++){iJ[k*4+j]=jnt[big*4+j];iW[k*4+j]=wgt[big*4+j]}
    iS[k*4]=o.len*(stray?.8+rnd()*.7:.6+.8*rnd());iS[k*4+1]=stray?.35+rnd()*.55:o.lift*(.3+rnd()*1.4);iS[k*4+2]=(rnd()<.5?-1:1)*(yarn?(stray?1+rnd()*2:.15+rnd()*.5):1+rnd()*2);iS[k*4+3]=rnd()*6.283;k++}
  const SEG=3,rp=[],ri=[];for(let i=0;i<=SEG;i++){rp.push(i/SEG,-1,0,i/SEG,1,0);if(i<SEG){const n=i*2;ri.push(n,n+1,n+2,n+1,n+3,n+2)}}
  const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(rp),3));g.setIndex(ri);const I=(n,a,z)=>g.setAttribute(n,new THREE.InstancedBufferAttribute(a,n==='iP'?3:4,z));I('iP',iP);I('iS',iS);I('iN',iN,true);I('iT',iT,true);I('iC',iC,true);I('iJ',iJ,false);I('iW',iW,true);g.userData.full=k;g.instanceCount=k;return g})();
const furM=new THREE.Mesh(fur,new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:`
attribute vec3 iP;attribute vec4 iN,iT,iC,iS,iJ,iW;uniform float uPx,uWide;varying vec4 vC;${LIGHT}${SK}
void main(){float t=position.x;vec3 N=normalize(iN.xyz),T=normalize(iT.xyz-N*dot(iT.xyz,N)*.8),Bn=normalize(cross(N,T));float L=iS.x,lift=iS.y,ph=iS.w,k=iS.z,a=k*t;
 vec3 D=T*cos(a)+Bn*sin(a);vec3 p=iP+(T*sin(a)+Bn*(1.-cos(a)))*(L/k)+N*(lift*L*sin(t*2.3)+.0016)+Bn*sin(t*8.+ph)*L*.035;vec3 q=D+N*lift*cos(t*2.3);
 mat4 S=skin(iJ,iW);mat3 M=mat3(modelMatrix)*mat3(S);vec4 w=modelMatrix*S*vec4(p,1.);vec3 v=normalize(cameraPosition-w.xyz),side=normalize(cross(normalize(M*q),v)+1e-5);
 float wd=(iT.w*iT.w*.0020+.0013)*uWide,mn=uPx*.62,al=min(1.,wd/mn);wd=max(wd,mn);w.xyz+=side*position.y*wd*.5*(1.-.5*t*t);
 vec3 c=lit(iC.rgb,normalize(M*normalize(N+D*.12)),mix(iN.w,1.,.18*t),v)*low(w.y);float face=dot(normalize(M*N),v);
 vC=vec4(c,iC.a*al*mix(.0,1.,smoothstep(.25,.75,iN.w))*(.38+.52*fract(ph*3.7))*smoothstep(0.,.10,t)*smoothstep(1.,.70,t)*mix(.55,1.,smoothstep(.0,.35,face))*smoothstep(-.5,-.05,face));
 gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`varying vec4 vC;void main(){gl_FragColor=vC;}`}));furM.frustumCulled=false;furM.renderOrder=5;root.add(furM);
// ---- thread: gold stitches, her smile, and yarn eyebrows, pinned to the nearest cloth ----
const thr=(()=>{const P=[],N=[],C=[],Jn=[],Wt=[],Tw=[],Ix=[],V3=a=>new THREE.Vector3(...a),cell=.05,grid=new Map(),K=(x,y,z)=>Math.floor(x/cell)+','+Math.floor(y/cell)+','+Math.floor(z/cell);for(let i=0;i<NV;i++){const k=K(pos[i*3],pos[i*3+1],pos[i*3+2]);(grid.get(k)||grid.set(k,[]).get(k)).push(i)}
  const near=p=>{let best=0,bd=1e9;for(let r=1;r<5&&bd>1e8;r++)for(let x=-r;x<=r;x++)for(let y=-r;y<=r;y++)for(let z=-r;z<=r;z++)for(const i of grid.get(K(p.x+x*cell,p.y+y*cell,p.z+z*cell))||[]){const d=(pos[i*3]-p.x)**2+(pos[i*3+1]-p.y)**2+(pos[i*3+2]-p.z)**2;if(d<bd){bd=d;best=i}}return best};
  const tube=(pts,r,rgb,tw,dk,seg,shape)=>{const cv=new THREE.CatmullRomCurve3(pts.map(V3)),fr=cv.computeFrenetFrames(seg,false),b0=P.length/3,Q=7,v=near(cv.getPointAt(.5));for(let i=0;i<=seg;i++){const c=cv.getPointAt(i/seg),e=shape?shape(i/seg):Math.min(1,Math.sqrt(Math.sin(Math.PI*Math.min(.5,Math.min(i,seg-i)/seg*2.2)))+.25);for(let j=0;j<=Q;j++){const a=j/Q*6.2832,d=fr.normals[i].clone().multiplyScalar(Math.cos(a)).addScaledVector(fr.binormals[i],Math.sin(a));P.push(c.x+d.x*r*e,c.y+d.y*r*e,c.z+d.z*r*e);N.push(d.x,d.y,d.z);C.push(...rgb,dk*255);Tw.push(i/seg*tw+j/Q*2);for(let q=0;q<4;q++){Jn.push(jnt[v*4+q]);Wt.push(wgt[v*4+q])}if(i<seg&&j<Q){const o=b0+i*(Q+1)+j;Ix.push(o,o+1,o+Q+1,o+1,o+Q+2,o+Q+1)}}}};
  for(const t of X.threads)tube(t.p,t.k==='welt'?.0058:.0072,[250,208,136],3,.80,10);
  for(const b of X.brows)tube(b,.0130,[190,175,168],7,.88,22,s=>.35+.65*Math.pow(Math.sin(Math.PI*Math.min(.98,Math.max(.02,s))),.5));
  tube(X.smile,.0040,[112,56,44],14,.86,30,s=>.45+.55*Math.sin(Math.PI*s)**.5);
  const g=new THREE.BufferGeometry();at(g,'position',new Float32Array(P),3);at(g,'nor',new Float32Array(N),3);at(g,'color2',new Uint8Array(C),4,true);at(g,'aJ',new Uint8Array(Jn),4);at(g,'aW',new Uint8Array(Wt),4,true);at(g,'aT',new Float32Array(Tw),1);g.setIndex(Ix);
  return new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:U,side:THREE.DoubleSide,vertexShader:`attribute vec3 nor;attribute vec4 color2,aJ,aW;attribute float aT;varying vec4 vC;varying float vT;varying vec3 vN,vW,vP;${SK}void main(){vP=position;vC=color2;vT=aT;mat4 S=skin(aJ,aW);vN=mat3(modelMatrix)*mat3(S)*nor;vec4 w=modelMatrix*S*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`uniform sampler2D uTex;varying vec4 vC;varying float vT;varying vec3 vN,vW,vP;${LIGHT}void main(){float s=.5+.5*sin(vT*6.2832),w=texture2D(uTex,vP.xy*3.+vP.z).z-.5;vec3 c=vC.rgb*mix(vec3(vC.a),vec3(1.05),s)*(1.+w*.45);gl_FragColor=vec4(lit(c,normalize(vN),.95,normalize(cameraPosition-vW)),1.);}`}))})();thr.frustumCulled=false;root.add(thr);
// ---- her eyes: black felt ovals with one stitched light each, drawn on a soft patch of her face ----
const headO=new THREE.Group();headO.matrixAutoUpdate=false;root.add(headO);
for(const s of[1,-1]){const e=X.eye,g=new THREE.BufferGeometry(),Pp=[],T=[],I=[];e.p.forEach(([a,b,c],i)=>{Pp.push(a*s,b,c+.004);T.push((a-X.face.ex)*s,b-X.face.ey)});for(let y=0;y<e.ny-1;y++)for(let x=0;x<e.nx-1;x++){const o=y*e.nx+x;I.push(o,o+1,o+e.nx,o+1,o+e.nx+1,o+e.nx)}g.setAttribute('position',new THREE.Float32BufferAttribute(Pp,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(T,2));g.setIndex(I);
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{...U,uS:{value:s}},transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:`varying vec2 v;void main(){v=uv;vec4 p=viewMatrix*modelMatrix*vec4(position,1.),n=projectionMatrix*(p+vec4(0.,0.,.02,0.));gl_Position=projectionMatrix*p;gl_Position.z=n.z/n.w*gl_Position.w;}`,fragmentShader:`uniform sampler2D uTex;uniform vec4 uE;uniform float uS;varying vec2 v;
float aa(float d){float w=fwidth(d)*.75+1e-5;return smoothstep(w,-w,d);}vec4 lay(vec4 a,vec3 c,float k){float o=k+a.a*(1.-k);return o<1e-4?vec4(c,0.):vec4((c*k+a.rgb*a.a*(1.-k))/o,o);}
float tick(vec2 p,vec2 a,vec2 b,float r){vec2 d=b-a;float h=clamp(dot(p-a,d)/dot(d,d),0.,1.);return length(p-a-d*h)-r*(1.-.6*h);}
void main(){float cl=uE.x,w=texture2D(uTex,v*4.+.2).z-.5,ry=mix(.068,.0062,cl),rx=mix(.0365,.043,cl);vec2 p=v-vec2(0.,uE.y*.012-cl*.012);p.y+=cl*(p.x*p.x*5.-.004);p*=1.+.05*w;
 float d=(length(p/vec2(rx,ry))-1.)*min(rx,ry);vec3 c=vec3(.150,.135,.145)*(1.+w*1.1);c=mix(c,vec3(.30,.27,.29),smoothstep(.0,.9,-p.y/ry)*.35);vec4 o=vec4(0.);
 o=lay(o,vec3(.62,.36,.25),smoothstep(.012,.0,d)*.35);o=lay(o,c,aa(d));vec2 h=(vec2(v.x,p.y)-vec2(-.008,.034+uE.y*.004))/vec2(.0098,.0135);o=lay(o,vec3(1.,.975,.94),aa((length(h)-1.)*.01)*(1.-smoothstep(.25,.6,cl)));
 // lashes at the outer corner, three small stitches
 float x=v.x*uS,y=v.y+cl*.056-uE.y*.008;vec2 q=vec2(x,y);float l=min(tick(q,vec2(.022,.056),vec2(.034,.082),.0027),min(tick(q,vec2(.030,.046),vec2(.050,.066),.0027),tick(q,vec2(.012,.064),vec2(.016,.088),.0025)));o=lay(o,vec3(.25,.16,.13),aa(l)*.9);
 if(o.a<.004)discard;gl_FragColor=o;}`}));m.frustumCulled=false;m.renderOrder=6;headO.add(m)}
// ---- her glasses, their own piece ----
const spec=(()=>{const g=[],F=X.face,Z=X.bridge-.006,B=(r,f,n,closed)=>{const pts=[];for(let i=0;i<(closed?n:n+1);i++)pts.push(new THREE.Vector3(...f(i/n)));g.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,closed),n*2,r,10,closed))};
  for(const s of[1,-1]){B(.0066,a=>{const t=a*6.2832;return[s*.172+.105*Math.cos(t),F.gy+.099*Math.sin(t),Z-.026*Math.max(0,Math.cos(t)*s)]},40,true);B(.0056,a=>{const q=[[s*.274,F.gy,Z-.026],[s*.325,F.gy+.003,Z-.075],[s*.385,F.gy+.004,.17],[s*.425,F.gy+.002,.05]],k=a*3,i=Math.min(2,k|0),f=k-i;return q[i].map((x,j)=>x+(q[i+1][j]-x)*f)},9)}
  B(.0066,a=>{const b=a*2-1;return[b*.068,F.gy+.014+.022*(1-b*b),Z+.004+.014*(1-b*b)]},10);
  const m=new THREE.ShaderMaterial({uniforms:U,vertexShader:`uniform mat4 uG;varying vec3 vN,vW;void main(){mat4 M=modelMatrix*uG;vN=mat3(M)*normal;vec4 w=M*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`varying vec3 vN,vW;void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-vW),r=reflect(-v,n);float s=r.y*.5+.5;vec3 c=mix(vec3(.34,.21,.09),vec3(.78,.57,.28),smoothstep(.15,.85,s));c=mix(c,vec3(1.,.90,.64),smoothstep(.86,.99,dot(r,normalize(vec3(-.42,.80,.52)))));c*=mix(.72,1.,smoothstep(0.,.5,dot(n,v)));gl_FragColor=vec4(c,1.);}`});
  const o=new THREE.Group();for(const q of g){const e=new THREE.Mesh(q,m);e.frustumCulled=false;o.add(e)}return o})();headO.add(spec);
// ---- ground shadow ----
const sh=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:`varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 v;void main(){float r=length(v);float a=pow(max(0.,1.-r),1.2)*.42+smoothstep(.62,.15,r)*.24;gl_FragColor=vec4(.56,.38,.42,a);}`}));sh.rotation.x=-Math.PI/2;sh.position.y=.002;sh.scale.set(.80,.56,1);root.add(sh);
// ---- poses: the doll's own clips, blended. ease brings her arms in to where the sheet rests them ----
const q0=new THREE.Quaternion(),q1=new THREE.Quaternion(),qz=new THREE.Quaternion(),ZA=new THREE.Vector3(0,0,1),XA=new THREE.Vector3(1,0,0),one=new THREE.Vector3(1,1,1),L=new THREE.Matrix4(),tr=new THREE.Vector3();
const key=(o,t)=>{let i=0;while(i<o.t.length-2&&o.t[i+1]<t)i++;return[i,Math.min(1,Math.max(0,(t-o.t[i])/(o.t[i+1]-o.t[i]||1)))]};
const pose=(name,t,loop=true)=>{const c=CLIP[name],u=loop?t%c.len:Math.min(t,c.len),r=bones.map((b,i)=>{const o=c.turn[i];if(!o)return b.turn.clone();const[k,f]=key(o,u);return new THREE.Quaternion().fromArray(o.v,k*4).slerp(q1.fromArray(o.v,k*4+4),f)});let g=[0,0,0];if(c.go){const[k,f]=key(c.go,u);g=[0,1,2].map(j=>c.go.v[k*3+j]*(1-f)+c.go.v[k*3+3+j]*f)}return{r,g}};
const blend=(a,b,k)=>k<=0?a:k>=1?b:{r:a.r.map((q,i)=>q.clone().slerp(b.r[i],k)),g:a.g.map((x,i)=>x+(b.g[i]-x)*k)};
const EASE={L:.27,R:.27};
function apply(p,o={}){const pk=o.peek||0;for(const i of order){const b=bones[i];q0.copy(p.r[i]);const s=b.name==='UpperArm.L'?-(o.easeL??EASE.L):b.name==='UpperArm.R'?(o.easeR??EASE.R):0;if(s)q0.premultiply(qz.setFromAxisAngle(ZA,s));if(i===HEAD&&pk)q0.multiply(qz.setFromAxisAngle(XA,pk*.20));tr.copy(b.at);if(i===0)tr.set(p.g[0],p.g[1],p.g[2]);L.compose(tr,q0,one);b.par>=0?b.w.multiplyMatrices(bones[b.par].w,L):b.w.copy(L);mats[i].multiplyMatrices(b.w,b.ib)}
  headO.matrix.copy(mats[HEAD]);headO.matrixWorldNeedsUpdate=true;U.uE.value.set(o.blink||0,pk,0,0);U.uG.value.makeTranslation(0,-pk*.060,pk*.026)}
// ---- camera ----
let userYaw=0,userPitch=0,zoom=1,D0=9,NAV=0,aim=null;const EL=5*Math.PI/180,seen=()=>TEST?(TEST.vis||2.022):Math.max(2.35/(1-NAV),1.75*cam.userData.k);
function view(){const e=EL+userPitch,s=seen(),d=D0/zoom,y=aim??(1.0+(zoom>1?Math.min(1,(zoom-1)/1.2)*.42:0)-(TEST?0:NAV*.5*s/zoom));cam.position.set(Math.sin(userYaw)*Math.cos(e)*d,Math.sin(e)*d+y,Math.cos(userYaw)*Math.cos(e)*d);cam.lookAt(0,y,0);U.uPx.value=s/zoom/cam.userData.h}
function size(w,h,dpr){R.setPixelRatio(dpr);R.setSize(w,h,false);cam.aspect=w/h;cam.userData.k=h/w;cam.userData.h=h*dpr;D0=seen()/2/Math.tan(13*Math.PI/180);cam.updateProjectionMatrix();view()}
window.BIRD={size,layer:{fuzz:v=>furM.visible=v,body:v=>body.visible=v},info:()=>R.info.render,look(yaw,pitch=0,z=1,y=null){userYaw=yaw;userPitch=pitch;zoom=z;aim=y;view()},show(name,t=0,o={}){apply(name==='bind'?{r:bones.map(b=>b.turn.clone()),g:[0,0,0]}:pose(name,t),o);R.render(scene,cam)}};
if(!TEST){let dpr=Math.min(devicePixelRatio||1,2.5);const fit=()=>{NAV=Math.min(.4,document.querySelector('nav').offsetHeight/innerHeight);size(innerWidth,innerHeight,dpr)};addEventListener('resize',fit);fit();
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches;let T=0,last=0,mode='stand',kw=0,kg=0,kp=0,gt=0,blink=0,next=2,slow=0,n=0,cut=1;const paint=()=>document.querySelectorAll('[data-m]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===mode)),set=m=>{mode=m;if(m==='wave')gt=0;paint()};document.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>set(b.dataset.m));
  const ptr=new Map();let pd=0,moved=0;canvas.onpointerdown=e=>{ptr.set(e.pointerId,[e.clientX,e.clientY]);moved=0;canvas.setPointerCapture(e.pointerId)};
  canvas.onpointermove=e=>{const p=ptr.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];moved+=Math.abs(dx)+Math.abs(dy);ptr.set(e.pointerId,[e.clientX,e.clientY]);if(ptr.size===2){const[a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pd)zoom=Math.min(4.5,Math.max(.8,zoom*d/pd));pd=d}else{userYaw-=dx*.009;userPitch=Math.min(1.1,Math.max(-.12,userPitch+dy*.006))}};
  canvas.onpointerup=canvas.onpointercancel=e=>{ptr.delete(e.pointerId);pd=0};canvas.addEventListener('wheel',e=>{e.preventDefault();zoom=Math.min(4.5,Math.max(.8,zoom*Math.exp(-e.deltaY*.0012)))},{passive:false});
  $('front').onclick=()=>{userYaw=userPitch=0;zoom=1};$('close').onclick=()=>{userYaw=.12;userPitch=0;zoom=2.3};
  const to=(a,b,r)=>a+Math.sign(b-a)*Math.min(Math.abs(b-a),r),sm=x=>x*x*(3-2*x);
  const loop=ms=>{requestAnimationFrame(loop);const raw=(ms-last)/1000;last=ms;const dt=Math.min(.05,raw);T+=still?0:dt;kw=to(kw,mode==='walk'&&!still?1:0,dt*2.6);kg=to(kg,mode==='wave'?1:0,dt*3);kp=to(kp,mode==='peek'?1:0,dt*2);if(kg>0)gt+=still?0:dt;if(mode==='wave'&&!still&&gt>CLIP.Greeting.len-.35)set('stand');
    if(T>next){blink=1;next=T+2.4+Math.random()*3.2}blink=Math.max(0,blink-dt/.24);const b=still?0:Math.sin(Math.PI*Math.min(1,blink));
    let p=pose('Idle',T);p=blend(p,pose('Walk',T),sm(kw));p=blend(p,pose('Greeting',still?1:gt,false),sm(kg));apply(p,{blink:b*b,peek:sm(kp),easeL:EASE.L*(1-sm(kg))});view();
    if(raw<.5){slow+=raw;if(++n===45){const f=slow/n;n=slow=0;if(f>.030&&cut>.35){cut-=.2;fur.instanceCount=Math.round(fur.userData.full*cut);if(dpr>1.6){dpr=1.6;fit()}}}}R.render(scene,cam)};requestAnimationFrame(loop)}
