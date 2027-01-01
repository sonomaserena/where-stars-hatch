// The Bear Budling's studio page (CH-30), grown from the felt bear's (../felt-bear/main.js). Everything he is comes from bear-budling.glb; how he moves is pose.js.
import * as THREE from 'three';
import GLB from './bear-budling.b64';
import {look,belly,walk,stand,rise,nap,stretch,pawpat,peek,carry,lean,mood,MOODS,RANGE,mix,plus,STEP,STRIDE,STRETCH,PEEK,PAT,NF} from './pose.js';
THREE.ColorManagement.enabled=false;
let seed=5;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const $=i=>document.getElementById(i),canvas=$('c'),TEST=window.__TEST;
const R=new THREE.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:!!TEST});R.outputColorSpace=THREE.LinearSRGBColorSpace;R.setClearColor(new THREE.Color(245/255,231/255,218/255),1);
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(26,1,1,60);
// ---- read the model file ----
const buf=Uint8Array.from(atob(GLB),c=>c.charCodeAt(0)).buffer,dv=new DataView(buf),jl=dv.getUint32(12,true),J=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,20,jl))),B0=28+jl,X=J.extras;
const acc=i=>{const a=J.accessors[i],b=J.bufferViews[a.bufferView],n={SCALAR:1,VEC3:3,VEC4:4,MAT4:16}[a.type]*a.count,T={5126:Float32Array,5123:Uint16Array,5121:Uint8Array}[a.componentType];return new T(buf.slice(B0+b.byteOffset,B0+b.byteOffset+n*T.BYTES_PER_ELEMENT))};
const A=J.meshes[0].primitives[0].attributes,pos=acc(A.POSITION),nor=acc(A.NORMAL),col=acc(A.COLOR_0),jnt=acc(A.JOINTS_0),wgt=acc(A.WEIGHTS_0),zone=acc(A._ZONE),ALL=acc(J.meshes[0].primitives[0].indices),NV=pos.length/3;
const bones=J.nodes.filter((n,i)=>J.skins[0].joints.includes(i)).map(n=>({name:n.name,at:new THREE.Vector3(...n.translation),kids:(n.children||[]).filter(k=>J.skins[0].joints.includes(k)),par:-1,w:new THREE.Matrix4(),rest:new THREE.Vector3()}));
bones.forEach((b,i)=>b.kids.forEach(k=>bones[k].par=i));bones.forEach(b=>{b.rest.copy(b.at);if(b.par>=0)b.rest.add(bones[b.par].rest)});
const NB=bones.length,mats=Array.from({length:NB},()=>new THREE.Matrix4()),byName=Object.fromEntries(bones.map((b,i)=>[b.name,i]));
// What his two people's charts give him. The sheet's pair: lavender and scallops on his own left, sage and a sprig on his right, a gold crescent, a round tail
const WEAR={A:'#ad94ea',B:'#98cc86',left:'scallops',right:'sprig',mark:'crescent',tail:'round',coat:'sheet',...(window.__WEAR||{})};
// how the game dyes a honey bear: one person's colour through his whole coat and some of his curls, the other's in his ears and front (game/src/core/felt-bear.js)
const DYE={'#ff9f86':[.98,.95,1.10],'#98cc86':[.93,1.08,1.34],'#ffd866':[1,1.06,1],'#ad94ea':[.99,1.04,1.50]},STRANDS=.45,SOAK=.25,rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),part=(c,to,k)=>c.map((x,i)=>((x+(to[i]-x)*k)/x));
const POS0=pos.slice(),COL0=col.slice(),T2=bones[byName.tail2],AT0=T2.at.clone(),REST0=T2.rest.clone();let idx,mine=null,hue={inner:[1,1,1],belly:[1,1,1]};
function wear(){seed=5;pos.set(POS0);col.set(COL0);T2.at.copy(AT0);T2.rest.copy(REST0);const t=X.tails[WEAR.tail];
  if(t){const d=t.pom.map((v,j)=>v-REST0.getComponent(j));for(let i=0;i<NV;i++)if(zone[i]===2){for(let j=0;j<3;j++)pos[i*3+j]+=d[j];col[i*4+3]=Math.max(col[i*4+3],200)}for(let i=0;i<NV;i++)if(zone[i]===1){const f=Math.hypot(pos[i*3]-REST0.x,pos[i*3+1]-REST0.y,pos[i*3+2]-REST0.z);if(f<.5)col[i*4+3]=Math.max(col[i*4+3],210)}T2.at.add(new THREE.Vector3(...d));T2.rest.set(...t.pom)}
  const dyed=WEAR.coat==='charts';mine=dyed?rgb(WEAR.A):null;hue=dyed?{inner:part([214,112,82],rgb(WEAR.B),.30),belly:part([252,218,178],rgb(WEAR.B),.16)}:{inner:[1,1,1],belly:[1,1,1]};
  if(dyed)for(let i=0;i<NV;i++){const z=zone[i];if(z===5||z===8||z===11)continue;const k=z===4?hue.inner:DYE[WEAR.A].map(v=>z===2?1+(v-1)*.35:v);for(let j=0;j<3;j++)col[i*4+j]=Math.min(255,col[i*4+j]*k[j])}
  idx=ALL.filter((_,i)=>{const z=zone[ALL[i-i%3]];return z===6?WEAR.tail==='curl':z===7?WEAR.tail==='sweep':true})}
wear();
const U={uFelt:{value:1},uShade:{value:1},uTex:{value:null},uPx:{value:.005},uWide:{value:2.0},uB:{value:mats},uF:{value:new Float32Array(NF)},uBelly:{value:new THREE.Vector3(1,1,1)}};
// ---- his wool: fat soft locks laid over each other like wood shavings, then read back as height ----
function woolTile(S=1024){
  const c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d',{willReadFrequently:true});
  g.fillStyle='rgb(120,120,120)';g.fillRect(0,0,S,S);g.lineCap='round';
  const wrap=(x,y,r,f)=>{for(const a of[-S,0,S])for(const b of[-S,0,S])if(x+a>-r&&x+a<S+r&&y+b>-r&&y+b<S+r){g.save();g.translate(x+a,y+b);f();g.restore()}};
  const N=1250;for(let i=0;i<N;i++){const x=rnd()*S,y=rnd()*S,len=110+rnd()*100,W=40+rnd()*24,bend=(rnd()<.5?-1:1)*(1.2+rnd()*2.4),a0=rnd()*6.283,n=7,ST=13,hi=.82+rnd()*.30;
    const line=s=>{const q=[];for(let j=0;j<=n;j++){const t=j/n,a=a0+bend*t,rr=len/bend,px=rr*(Math.sin(a)-Math.sin(a0)),py=-rr*(Math.cos(a)-Math.cos(a0)),w=s*W*.5*Math.pow(Math.sin(Math.PI*(.06+.88*t)),.6);q.push([px-Math.sin(a)*w,py+Math.cos(a)*w])}return q};
    wrap(x,y,len+W,()=>{for(let k=0;k<ST;k++){const s=-1+2*k/(ST-1),q=line(s),h=1-Math.pow(Math.abs(s),2.4),l=(70+(112*h+26*s)*hi+(rnd()-.5)*26)|0;g.strokeStyle=`rgb(${l},${l},${l})`;g.lineWidth=W/ST*1.75;g.beginPath();g.moveTo(...q[0]);for(let j=1;j<=n;j++){const p=q[j],e=j<n?[(p[0]+q[j+1][0])/2,(p[1]+q[j+1][1])/2]:p;g.quadraticCurveTo(p[0],p[1],e[0],e[1])}g.stroke()}})}
  const im=g.getImageData(0,0,S,S),d=im.data,m=S-1,h=new Float32Array(S*S),b=new Float32Array(S*S),RB=3;
  // felt has no hard edges: soften each lock where it lies on the next, and keep a little of its grain
  for(let y=0;y<S;y++){let s=0;for(let k=-RB;k<=RB;k++)s+=d[(y*S+(k&m))*4];for(let x=0;x<S;x++){b[y*S+x]=s;s+=d[(y*S+((x+RB+1)&m))*4]-d[(y*S+((x-RB)&m))*4]}}
  for(let x=0;x<S;x++){let s=0;for(let k=-RB;k<=RB;k++)s+=b[(k&m)*S+x];for(let y=0;y<S;y++){h[y*S+x]=(s/((2*RB+1)**2)*.62+d[(y*S+x)*4]*.38)/255;s+=b[((y+RB+1)&m)*S+x]-b[((y-RB)&m)*S+x]}}
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x;
    const dx=h[y*S+((x+6)&m)]-h[y*S+((x-6)&m)]+(h[y*S+((x+2)&m)]-h[y*S+((x-2)&m)])*.8,dy=h[((y+6)&m)*S+x]-h[((y-6)&m)*S+x]+(h[((y+2)&m)*S+x]-h[((y-2)&m)*S+x])*.8;
    d[i*4]=128-dx*110;d[i*4+1]=128-dy*110;d[i*4+2]=h[i]*255;d[i*4+3]=255}
  const t=new THREE.DataTexture(new Uint8Array(d.buffer.slice(0)),S,S);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t}
U.uTex.value=woolTile();
const LIGHT=`
vec3 lit(vec3 c,vec3 n,float ao,vec3 v,float on){
  if(on<.5)return c;
  vec3 L=normalize(vec3(-.30,.86,.50));
  float w=.5+.5*dot(n,L); w=w*w*(3.-2.*w);
  float under=smoothstep(.2,-.9,n.y);
  c*=mix(vec3(.850,.735,.580),vec3(1.03,1.035,1.05),w);
  c*=mix(vec3(1.),vec3(.93,.85,.75),under);
  float a=clamp(ao,0.,1.); a=mix(a,1.,.10);
  c*=mix(vec3(.60,.38,.22),vec3(1.),smoothstep(0.,1.,pow(a,.72)));
  float rim=pow(1.-clamp(dot(n,v),0.,1.),2.6);
  c=mix(c,vec3(1.,.790,.510),rim*.17*smoothstep(-.7,.5,n.y)*a);
  return c;}
vec3 low(float y,float on){return mix(vec3(1.),mix(vec3(.74,.58,.40),vec3(1.),smoothstep(-.04,.40,y)),on);}`;   // close to the ground, less light gets in
const f3=(...a)=>`vec3(${a.map(x=>x.toFixed(3)).join(',')})`;
const SKIN=`uniform mat4 uB[${NB}];mat4 skin(vec4 j,vec4 w){return uB[int(j.x+.5)]*w.x+uB[int(j.y+.5)]*w.y+uB[int(j.z+.5)]*w.z+uB[int(j.w+.5)]*w.w;}
vec3 rest(vec3 p){float f=.012;return p.y<f?vec3(p.x*(1.+(f-p.y)*.10),f-.004*smoothstep(0.,-.5,p.y),p.z):p;}`;   // soft felt flattens where it meets the ground
// when his mouth opens, the lower half of the muzzle drops with it, and so does the drawing on it
const JAW=`uniform float uF[${NF}];vec3 jaw(vec3 p){float o=max(uF[10],uF[13]*(.35+.65*uF[16]));p.y-=o*.080*smoothstep(1.653,1.380,p.y);p.z-=o*.020*smoothstep(1.611,1.338,p.y);return p;}`;
const at=(g,n,a,s,z)=>g.setAttribute(n,new THREE.BufferAttribute(a,s,z));
const bodyG=new THREE.BufferGeometry();at(bodyG,'position',pos,3);at(bodyG,'normal',nor,3);at(bodyG,'color2',col,4,true);at(bodyG,'aJ',jnt,4);at(bodyG,'aW',wgt,4,true);at(bodyG,'aZ',zone,1);bodyG.setIndex(new THREE.BufferAttribute(idx,1));
const root=new THREE.Group();scene.add(root);
// where the cream is: a heart-shaped patch on his front, his soles, and his palms. d<0 is cream; the wool's own lumps rag the edge
const CREAM=[252,218,178],[SX,SY,SRX,SRY]=X.sole,[PX,PZ,PRX,PRZ]=X.palm;
const patchAt=(z,x,y,zz,ny)=>{const ax=Math.abs(x);if(z===1&&zz>0)return ax-(y>.90?.360*Math.sqrt(Math.max(0,1-((y-.90)/.36)**2)):.360*(1-Math.min(1,(.90-y)/.68)**1.9));if(z===10&&zz>.80)return(Math.hypot((ax-SX)/SRX,(y-SY)/SRY)-1)*.29;if(z===9&&ny<-.2&&y<.20)return(Math.hypot((ax-PX)/PRX,(zz-PZ)/PRZ)-1)*.14;return 1};
const PATCH=`float patchAt(float z,vec3 p,float ny){float ax=abs(p.x);if(z>.5&&z<1.5)return p.z<0.?1.:ax-(p.y>.90?.360*sqrt(max(0.,1.-pow((p.y-.90)/.36,2.))):.360*(1.-pow(min(1.,max(0.,.90-p.y)/.68),1.9)));
 if(z>9.5&&z<10.5)return p.z>.80?(length(vec2((ax-${SX.toFixed(4)})/${SRX.toFixed(4)},(p.y-${SY.toFixed(4)})/${SRY.toFixed(4)}))-1.)*.29:1.;if(z>8.5&&z<9.5)return ny<-.2&&p.y<.20?(length(vec2((ax-${PX.toFixed(4)})/${PRX.toFixed(4)},(p.z-${PZ.toFixed(4)})/${PRZ.toFixed(4)}))-1.)*.14:1.;return 1.;}`;
const skinMat=new THREE.ShaderMaterial({uniforms:U,vertexShader:`attribute vec4 color2,aJ,aW;attribute float aZ;varying vec3 vP,vN,vW;varying vec4 vC;varying float vZ,vY;varying vec3 m0,m1,m2;${SKIN}${JAW}
void main(){vP=position;vN=normal;vC=color2;vZ=aZ;mat4 S=skin(aJ,aW);mat3 M=mat3(modelMatrix)*mat3(S);m0=M[0];m1=M[1];m2=M[2];vec3 q=aZ>7.5&&aZ<8.5?jaw(position):position;vec3 sp=(S*vec4(q,1.)).xyz;vY=sp.y;vec4 w=modelMatrix*vec4(rest(sp),1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`
uniform sampler2D uTex;uniform vec3 uBelly;uniform float uFelt,uShade,uF[${NF}];varying vec3 vP,vN,vW;varying vec4 vC;varying float vZ,vY;varying vec3 m0,m1,m2;${LIGHT}${PATCH}
void main(){vec3 n=normalize(vN),b=pow(abs(n),vec3(4.));b/=b.x+b.y+b.z;
 float nose=step(4.5,vZ)*step(vZ,5.5),muz=step(7.5,vZ)*step(vZ,8.5),lin=max(step(3.5,vZ)*step(vZ,4.5),step(10.5,vZ)),pom=step(1.5,vZ)*step(vZ,2.5);
 float sc=mix(mix(.92,1.25,max(lin,pom)),.95,muz),bump=mix(mix(1.45,1.0,lin),.40,muz);bump=mix(bump,.12,nose);bump=mix(bump,.45,step(10.5,vZ));vec3 dk=mix(mix(vec3(.78,.60,.40),vec3(.80,.60,.52),lin),vec3(.93,.83,.70),max(muz,pom));
 vec3 q=vP*sc;vec3 tx=texture2D(uTex,q.zy).xyz,ty=texture2D(uTex,q.xz+.37).xyz,tz=texture2D(uTex,q.xy+.71).xyz;
 vec3 g=(vec3(0.,tx.y-.5,tx.x-.5)*b.x+vec3(ty.x-.5,0.,ty.y-.5)*b.y+vec3(tz.x-.5,tz.y-.5,0.)*b.z)*2.;
 vec3 q2=q*3.1+.13;float h2=(texture2D(uTex,q2.zy).z*b.x+texture2D(uTex,q2.xz).z*b.y+texture2D(uTex,q2.xy).z*b.z)-.5;
 float h=(tx.z*b.x+ty.z*b.y+tz.z*b.z)-.47;
 float brow=vZ<.5?exp(-pow(vP.x/.55,2.)-pow((vP.y-2.210)/.32,2.))*smoothstep(.2,.5,vP.z):0.;vec3 nn=normalize(n+(g-n*dot(g,n))*bump*(1.-.45*brow)*uFelt);vec3 c=vC.rgb;
 float pd=patchAt(vZ,vP,n.y),leg=step(8.5,vZ)*step(vZ,10.5),cream=smoothstep(.010,-.010,pd-h*mix(.085,.014,leg)*uFelt);c=mix(c,${f3(...CREAM.map(x=>x/255))}*mix(uBelly,vec3(1.),leg)*mix(1.,.93,smoothstep(.55,.25,vP.y)*(1.-leg)),cream);dk=mix(dk,vec3(.92,.80,.64),cream);
 float k=(h+h2*.30)*uFelt*(1.-.88*nose)*mix(1.,.55,muz)*mix(1.,.75,cream)*(1.-.50*brow)*(1.-.45*pom),am=.60;
 if(vZ<.5){vec3 bb=(vec3(abs(vP.x),vP.yz)-${f3(X.blush[0],X.blush[1],.35)})/vec3(.225,.175,.9);k*=1.-.55*exp(-dot(bb,bb))*step(0.,vP.z);vec3 e=(vec3(abs(vP.x),vP.yz)-${f3(X.blush[0],X.blush[1],.35)})/vec3(.235,.185,.9);c=mix(c,vec3(.965,.440,.310),exp(-dot(e,e)*1.1)*smoothstep(.05,.35,vP.z)*uF[17]*.70);}
 c=k<0.?mix(c,c*dk,smoothstep(.0,.30,-k)*am*1.45):mix(c,mix(c,mix(vec3(1.,.800,.500),vec3(1.,.93,.82),max(max(muz,pom),cream)),.50),smoothstep(.0,.36,k)*am*1.1);
 vec3 wn=normalize(mat3(m0,m1,m2)*nn),v=normalize(cameraPosition-vW);c=lit(c,wn,vC.a,v,uShade)*low(vY,uShade);
 c+=nose*vec3(.30,.20,.14)*pow(max(0.,dot(wn,normalize(vec3(-.15,.90,.55)))),14.)*uShade;
 gl_FragColor=vec4(c,1.);}`});
const bodyM=new THREE.Mesh(bodyG,skinMat);bodyM.frustumCulled=false;root.add(bodyM);
// ---- loose wool: soft curls, each rooted on the coat and following the same bones ----
const spots=()=>(X.marks[WEAR.mark]||[]).flatMap(m=>m.p.map(q=>[...q,m.r+.022]));   // loose wool keeps clear of his Moon mark
const COUNT=TEST?.wool||24500,E0=X.eyeAt;
const GROW={0:{d:1,len:.092,st:.008},1:{d:1,len:.088,st:.008},2:{d:.55,len:.050,st:.02,pale:[255,244,224]},3:{d:.95,len:.072,st:.006},4:{d:.7,len:.070,st:0,pale:[244,172,136]},5:{d:0},6:{d:1,len:.10,st:.03},7:{d:1,len:.10,st:.03},8:{d:.45,len:.050,st:0,pale:[255,238,212]},9:{d:1.2,len:.088,st:.010},10:{d:1.25,len:.088,st:.010},11:{d:0}};
const makeFur=()=>{const SPOTS=spots(),F=idx.length/3,cdf=new Float32Array(F);let sum=0;const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();
  for(let f=0;f<F;f++){a.fromArray(pos,idx[f*3]*3);b.fromArray(pos,idx[f*3+1]*3).sub(a);c.fromArray(pos,idx[f*3+2]*3).sub(a);sum+=b.cross(c).length()*GROW[zone[idx[f*3]]].d;cdf[f]=sum}
  const iP=new Float32Array(COUNT*3),iS=new Float32Array(COUNT*4),iN=new Int8Array(COUNT*4),iT=new Int8Array(COUNT*4),iC=new Uint8Array(COUNT*4),iJ=new Uint8Array(COUNT*4),iW=new Uint8Array(COUNT*4);let k=0,gd=0;
  while(k<COUNT&&gd++<COUNT*3){const r=rnd()*sum;let lo=0,hi=F-1;while(lo<hi){const m=lo+hi>>1;cdf[m]<r?lo=m+1:hi=m}
    let u=rnd(),v=rnd();if(u+v>1){u=1-u;v=1-v}const w=1-u-v,i0=idx[lo*3],i1=idx[lo*3+1],i2=idx[lo*3+2],z=zone[i0],o=GROW[z],mxA=(q,s,j)=>q[i0*s+j]*w+q[i1*s+j]*u+q[i2*s+j]*v;
    const p=[mxA(pos,3,0),mxA(pos,3,1),mxA(pos,3,2)],ax=Math.abs(p[0]);let near=1,mu=1,cream=z===8||z===2;
    if(z===0){const y=p[1],zz=p[2],e=zz>.2?Math.hypot((ax-E0[0])/.135,(y-E0[1])/.185):9,mz=zz>.45?Math.hypot(ax/.362,(y-1.622)/.320):9,br=9;if(e<1||mz<.965||br<1)continue;
      near=Math.min(1,.34+.62*Math.min(e-1,(br-1)*1.3,(mz-1)*1.6+.20))*(ax<.035&&(y>1.9||zz<0)?.4:1);if(zz>.1)mu=Math.min(1,.20+.80*Math.max(0,Math.hypot((ax-X.blush[0])/.22,(y-X.blush[1])/.17)-.5));if(zz>.3&&SPOTS.some(s=>(s[0]-p[0])**2+(s[1]-y)**2<s[3]*s[3]))continue}
    else if(z===8){const m=Math.hypot(ax/.262,(p[1]-1.643)/.21);if(m<1||p[1]>1.727||p[2]<.9)continue}
    else if(z===1||z>5){if(p[1]<.035||(z===1&&p[1]>1.20))continue;near=p[1]<.2?.70:z===1&&ax<.035?.4:1}
    const pd=patchAt(z,p[0],p[1],p[2],mxA(nor,3,1));if(pd<.01)cream=true;if(z===1&&pd>-.02&&pd<.04)near*=.5;if(z===10&&pd<.05){if(pd<.03)continue;near*=.5}if(z===9&&pd<.02)continue;
    iP.set(p,k*3);for(let j=0;j<3;j++)iN[k*4+j]=mxA(nor,3,j)*127;iN[k*4+3]=mxA(col,4,3)/255*127;
    const th=rnd()*6.283,q=rnd()*2-1,s1=Math.sqrt(1-q*q);iT[k*4]=s1*Math.cos(th)*127;iT[k*4+1]=s1*Math.sin(th)*127;iT[k*4+2]=q*127;iT[k*4+3]=rnd()*127;
    const stray=rnd()<o.st,lt=rnd(),s=lt<.62?.30+.60*rnd():0,dk=lt>.80?(cream?[.955,.880,.780]:[.900,.780,.600]):[1,1,1],tn=o.pale||(cream?[255,238,208]:[254,192,108]);for(let j=0;j<3;j++){const base=cream&&z!==8&&z!==2?CREAM[j]*(z===1?hue.belly[j]:1):mxA(col,4,j);iC[k*4+j]=Math.min(255,(base*(1-s*mu)+tn[j]*s*mu)*dk[j])}iC[k*4+3]=255;if(mine&&!cream&&z!==4&&rnd()<STRANDS){const l=.84+.22*rnd();for(let j=0;j<3;j++)iC[k*4+j]=Math.min(255,(mine[j]*(1-SOAK)+iC[k*4+j]*SOAK)*l)}
    const big=w>u?(w>v?i0:i2):(u>v?i1:i2);for(let j=0;j<4;j++){iJ[k*4+j]=jnt[big*4+j];iW[k*4+j]=wgt[big*4+j]}
    iS[k*4]=(stray?o.len*(1.0+rnd()*.7):o.len*(.70+1.0*rnd()))*near;iS[k*4+1]=stray?.08+rnd()*.16:.03+rnd()*.10;iS[k*4+2]=(rnd()<.5?-1:1)*(stray?1+rnd()*2:1.9+rnd()*2.0);iS[k*4+3]=rnd()*6.283;k++}
  const SEG=5,rp=[],ri=[];for(let i=0;i<=SEG;i++){rp.push(i/SEG,-1,0,i/SEG,1,0);if(i<SEG){const n=i*2;ri.push(n,n+1,n+2,n+1,n+3,n+2)}}
  const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(rp),3));g.setIndex(ri);const I=(n,a,z)=>g.setAttribute(n,new THREE.InstancedBufferAttribute(a,n==='iP'?3:4,z));I('iP',iP);I('iS',iS);I('iN',iN,true);I('iT',iT,true);I('iC',iC,true);I('iJ',iJ,false);I('iW',iW,true);g.userData.full=k;g.instanceCount=k;return g};let fur=makeFur();
const furMat=new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:`
attribute vec3 iP;attribute vec4 iN,iT,iC,iS,iJ,iW;uniform float uPx,uShade,uWide;varying vec4 vC;varying float vE;${LIGHT}${SKIN}
void main(){float t=position.x;vec3 N=normalize(iN.xyz),T=normalize(iT.xyz-N*dot(iT.xyz,N)),Bn=cross(N,T);float L=iS.x*1.10,lift=iS.y,ph=iS.w,k=iS.z;
 // a true curl: the thread turns steadily as it goes, so it closes toward a little loop
 float a=k*t;vec3 D=T*cos(a)+Bn*sin(a);vec3 p=iP+(T*sin(a)+Bn*(1.-cos(a)))*(L/k)+N*(lift*L*sin(t*2.6)+.003);vec3 q=D+N*lift*cos(t*2.6);
 mat4 S=skin(iJ,iW);mat3 M=mat3(modelMatrix)*mat3(S);vec3 sp=(S*vec4(p,1.)).xyz;vec4 w=modelMatrix*vec4(rest(sp),1.);vec3 v=normalize(cameraPosition-w.xyz),side=normalize(cross(normalize(M*q),v)+1e-5);
 float wd=(iT.w*iT.w*iT.w*.0170+.0034)*uWide,mn=uPx*.55,al=min(1.,wd/mn);wd=max(wd,mn);w.xyz+=side*position.y*wd*.5*(1.-.45*t*t);vE=position.y;
 vec3 c=lit(iC.rgb,normalize(M*normalize(N+D*.15)),mix(iN.w,1.,.25*t),v,uShade)*low(sp.y,uShade);float face=dot(normalize(M*N),v);
 c=mix(c,vec3(1.,.820,.560),smoothstep(.45,-.1,face)*.20*smoothstep(.45,.95,iN.w));
 vC=vec4(c,al*mix(.25,1.,smoothstep(.15,.75,iN.w))*(.26+.44*fract(ph*3.7))*smoothstep(0.,.08,t)*smoothstep(1.,.72,t)*mix(.45,1.,smoothstep(.0,.35,face))*smoothstep(-.4,.0,face)*smoothstep(-.02,.03,sp.y));
 gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`varying vec4 vC;varying float vE;void main(){gl_FragColor=vec4(vC.rgb*(1.05-.14*vE*vE+.05*vE),vC.a);}`});
const furM=new THREE.Mesh(fur,furMat);furM.frustumCulled=false;furM.renderOrder=5;root.add(furM);
// ---- stitches, ear ornaments and his Moon mark, all one piece, pinned to the nearest felt ----
const makeThread=()=>{const cell=.09,grid=new Map(),K=(x,y,z)=>Math.floor(x/cell)+','+Math.floor(y/cell)+','+Math.floor(z/cell);for(let i=0;i<NV;i++){const k=K(pos[i*3],pos[i*3+1],pos[i*3+2]);(grid.get(k)||grid.set(k,[]).get(k)).push(i)}
  const near=(p,zn)=>{let best=0,bd=1e9;for(let r=1;r<4&&bd>1e8;r++)for(let x=-r;x<=r;x++)for(let y=-r;y<=r;y++)for(let z=-r;z<=r;z++)for(const i of grid.get(K(p.x+x*cell,p.y+y*cell,p.z+z*cell))||[]){if(zn!=null&&zone[i]!==zn)continue;const d=(pos[i*3]-p.x)**2+(pos[i*3+1]-p.y)**2+(pos[i*3+2]-p.z)**2;if(d<bd){bd=d;best=i}}return best};
  const P=[],N=[],C2=[],Jn=[],Wt=[],Tw=[],Ix=[],V3=a=>new THREE.Vector3(...a);
  // fl flattens it against the felt; gl is how much it shines
  const tube=(pts,r,rgb,tw,dk,zn,seg,shape,fl,gl=0)=>{const cv=new THREE.CatmullRomCurve3(pts),n=seg||pts.length*2,fr=cv.computeFrenetFrames(n,false),b0=P.length/3,Q=gl?10:6;for(let i=0;i<=n;i++){const c=cv.getPointAt(i/n),v=near(c,zn),e=shape?shape(i/n):Math.min(1,Math.sin(Math.PI*Math.min(.5,Math.min(i,n-i)*.5))+.15);const nv=new THREE.Vector3(nor[v*3],nor[v*3+1],nor[v*3+2]);for(let j=0;j<=Q;j++){const a=j/Q*6.2832,d=fr.normals[i].clone().multiplyScalar(Math.cos(a)).addScaledVector(fr.binormals[i],Math.sin(a)),o=d.clone();if(fl)o.addScaledVector(nv,-o.dot(nv)*fl);P.push(c.x+o.x*r*e,c.y+o.y*r*e,c.z+o.z*r*e);N.push(d.x,d.y,d.z);C2.push(rgb[0],rgb[1],rgb[2],dk*255);Tw.push(i/n*tw+j/Q*2,gl||(tw?0:.35));for(let q=0;q<4;q++){Jn.push(jnt[v*4+q]);Wt.push(wgt[v*4+q])}if(i<n&&j<Q){const o=b0+i*(Q+1)+j;Ix.push(o,o+1,o+Q+1,o+1,o+Q+2,o+Q+1)}}}};
  const flip=l=>l.map(t=>({...t,p:t.p.map(([x,y,z])=>[-x,y,z])})),IVORY=[255,236,204],GOLD=[250,200,122];
  const leaf=r=>s=>Math.max(.04,Math.sin(Math.PI*Math.pow(s,.82))**.80);
  for(const t of[...X.threads,...X.venus[WEAR.left],...flip(X.venus[WEAR.right]),...(X.marks[WEAR.mark]||[])]){const p=t.p.map(V3),z=t.z;
    if(t.k==='toe')tube(p,.0105,[150,82,34],2,.88,z,12);
    if(t.k==='scallop')tube(p,.0135,IVORY,0,.96,z,16);if(t.k==='cord')tube(p,t.r||.0145,IVORY,0,.96,z,60,t.r?()=>1:0);if(t.k==='stem')tube(p,t.r||.0115,IVORY,0,.96,z,10);
    if(t.k==='leaf')tube(p,t.r,IVORY,0,.98,z,18,leaf(),.40);if(t.k==='wave')tube(p,t.r,IVORY,0,.96,z,40,s=>.42+.58*Math.sin(Math.PI*s)**.6);
    if(t.k==='moon')tube(p,t.r,GOLD,0,1,z,44,s=>Math.max(.05,Math.sin(Math.PI*s)**.85),.45,1);if(t.k==='petal')tube(p,t.r,[255,222,164],0,1,z,18,s=>Math.sqrt(Math.max(.02,1-(2*s-1)**2)),.45,.5);if(t.k==='freckle')tube(p,t.r,[92,46,20],0,1,z,10,s=>Math.sqrt(Math.max(.02,1-(2*s-1)**2)),.8);
    if(t.k==='seam'){const cv=new THREE.CatmullRomCurve3(p),T=cv.getLength(),on=t.rim?3:z;tube(p,.0042,t.soft?[226,172,112]:[200,126,58],10,.92,on,110);
      const big=t.soft?.75:1;for(let s=.020;s+.080<T;s+=t.dot?.098:.070+.034){const q=[],l=.068*(.90+rnd()*.2)*big;let v=near(cv.getPointAt((s+l/2)/T),on);const up=new THREE.Vector3(nor[v*3],nor[v*3+1],nor[v*3+2]);for(let j=0;j<=6;j++){q.push(cv.getPointAt((s+l*j/6)/T).addScaledVector(up,Math.sin(j/6*Math.PI)*.009+.001))}tube(q,.0108*big,t.soft?[238,190,128]:[255,226,170],1.5,.93,on,8)}}}
  const g=new THREE.BufferGeometry();at(g,'position',new Float32Array(P),3);at(g,'normal',new Float32Array(N),3);at(g,'color2',new Uint8Array(C2),4,true);at(g,'aJ',new Uint8Array(Jn),4);at(g,'aW',new Uint8Array(Wt),4,true);at(g,'aT',new Float32Array(Tw),2);g.setIndex(Ix);
  return new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:U,side:THREE.DoubleSide,vertexShader:`attribute vec4 color2,aJ,aW;attribute vec2 aT;varying vec4 vC;varying vec2 vT;varying vec3 vN,vW,vR;${SKIN}void main(){vR=position;vC=color2;vT=aT;mat4 S=skin(aJ,aW);vN=mat3(modelMatrix)*mat3(S)*normal;vec4 w=modelMatrix*vec4(rest((S*vec4(position,1.)).xyz),1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`uniform sampler2D uTex;uniform float uShade;varying vec4 vC;varying vec2 vT;varying vec3 vN,vW,vR;${LIGHT}void main(){float s=.5+.5*sin(vT.x*6.2832);vec3 t=texture2D(uTex,vR.xy*1.5+vR.z*.7).xyz-.5;float wl=(t.z*.24+t.x*.20)*(1.-.75*smoothstep(0.,.4,vT.y));vec3 n=normalize(vN),v=normalize(cameraPosition-vW);vec3 c=lit(vC.rgb*(1.+wl*vec3(.8,1.,1.25))*mix(vec3(vC.a+.05,vC.a,vC.a-.03),vec3(1.03),s),n,1.,v,uShade);
   float sh=smoothstep(.4,1.,vT.y);c=mix(c,c*vec3(.93,.70,.44),sh*smoothstep(.35,-.55,n.y)*.8);c+=sh*vec3(.16,.17,.17)*pow(max(0.,dot(n,normalize(vec3(-.25,.80,.60)))),6.)*uShade;gl_FragColor=vec4(c,1.);}`}))};let thr=makeThread();thr.frustumCulled=false;root.add(thr);
// ---- his two folded buds: one sewn leaf each, hung from his chest on a hinge of its own ----
const BR_=X.buds.L/X.buds.K,B=X.buds,lp=J.meshes[1].primitives[0],BUD=[];
{const g0=new THREE.BufferGeometry();at(g0,'position',acc(lp.attributes.POSITION),3);at(g0,'normal',acc(lp.attributes.NORMAL),3);g0.setIndex(new THREE.BufferAttribute(acc(lp.indices),1));
 const wd=s=>B.W*(s>0&&s<1?Math.sin(Math.PI*Math.min(1,s**.86))**.62:0)+.012,top=(s,y,sd,off)=>{const w=wd(s);const a=s*B.K,h=sd*(B.T*Math.max(0,1-y*y)**.55*Math.min(1,(w/B.W)**.6)+off);return new THREE.Vector3((BR_+h)*Math.sin(a),y*w,h*Math.cos(a)-BR_*(1-Math.cos(a)))},VP=[],VN=[],VI=[];
 // the veins: cream cord down the middle and three pairs out to the sides, on both faces, and small stitches round the edge
 const cord=(pts,r)=>{const cv=new THREE.CatmullRomCurve3(pts),n=pts.length*2,fr=cv.computeFrenetFrames(n,false),b=VP.length/3;for(let i=0;i<=n;i++){const c=cv.getPointAt(i/n),e=Math.max(.35,Math.sin(Math.PI*Math.min(.5,Math.min(i,n-i)/n*3)));for(let j=0;j<=7;j++){const a=j/7*6.2832,d=fr.normals[i].clone().multiplyScalar(Math.cos(a)).addScaledVector(fr.binormals[i],Math.sin(a));VP.push(c.x+d.x*r*e,c.y+d.y*r*e,c.z+d.z*r*e);VN.push(d.x,d.y,d.z);if(i<n&&j<7){const o=b+i*8+j;VI.push(o,o+1,o+8,o+1,o+9,o+8)}}}};
 for(const sd of[1,-1]){cord(Array.from({length:12},(_,i)=>top(.10+.80*i/11,0,sd,.006)),.0200);for(const[s,l]of[[.26,.15],[.44,.17],[.62,.14]])for(const k of[1,-1])cord(Array.from({length:6},(_,i)=>{const u=i/5;return top(s+l*u,k*.66*u**.9,sd,.006)}),.0155)}
 const gv=new THREE.BufferGeometry();gv.setAttribute('position',new THREE.Float32BufferAttribute(VP,3));gv.setAttribute('normal',new THREE.Float32BufferAttribute(VN,3));gv.setIndex(VI);
 const V=`varying vec3 vP,vN,vW;varying float vY;void main(){vP=position;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vY=w.y;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}`;
 const leafM=()=>new THREE.ShaderMaterial({uniforms:{...U,uC:{value:new THREE.Vector3()}},vertexShader:V,fragmentShader:`uniform sampler2D uTex;uniform vec3 uC;uniform float uShade,uFelt;varying vec3 vP,vN,vW;varying float vY;${LIGHT}void main(){vec3 n=normalize(vN),t=texture2D(uTex,vP.xy*1.35+.2).xyz-.5,u=texture2D(uTex,vP.xy*3.4).xyz-.5;n=normalize(n+vec3(t.x+u.x*.5,t.y+u.y*.5,0.)*.9*uFelt);float w=length(vec2(vP.y/.235,(vP.x-.36)/.44));vec3 c=uC*(1.+(t.z*.55+u.z*.35)*uFelt);c=mix(c,c*vec3(.80,.74,.70),smoothstep(.55,1.05,w)*.55);float ao=mix(.55,1.,smoothstep(.0,.22,vP.x));vec3 v=normalize(cameraPosition-vW);gl_FragColor=vec4(lit(c,n,ao,v,uShade),1.);}`});
 const cordM=new THREE.ShaderMaterial({uniforms:U,vertexShader:V,fragmentShader:`uniform sampler2D uTex;uniform float uShade;varying vec3 vP,vN,vW;varying float vY;${LIGHT}void main(){vec3 n=normalize(vN),t=texture2D(uTex,vP.xy*3.).xyz-.5;gl_FragColor=vec4(lit(vec3(.965,.890,.720)*(1.+t.z*.25),n,1.,normalize(cameraPosition-vW),uShade),1.);}`});
 for(const S of['L','R']){const n=J.nodes.find(n=>n.name==='bud.'+S),m=new THREE.Group(),leaf=new THREE.Mesh(g0,leafM()),vein=new THREE.Mesh(gv,cordM),qr=new THREE.Quaternion(...n.rotation);leaf.frustumCulled=vein.frustumCulled=false;m.add(leaf,vein);m.matrixAutoUpdate=false;root.add(m);BUD.push({m,leaf,at:new THREE.Vector3(...n.translation),q:qr,up:new THREE.Vector3(0,1,0).applyQuaternion(qr).y>0?1:-1})}}
// each star colour as the sheet's own felt leaves wear it, softer than the swatch
const LEAF={'#ad94ea':[203,163,212],'#98cc86':[178,174,104],'#ffd866':[248,200,92],'#ff9f86':[240,142,108]};
const paintBuds=()=>[WEAR.A,WEAR.B].forEach((h,i)=>{const c=LEAF[h].map(x=>x/255);BUD[i].leaf.material.uniforms.uC.value.set(...c)});paintBuds();
const bq=new THREE.Quaternion(),b2=new THREE.Quaternion(),bm=new THREE.Matrix4(),one=new THREE.Vector3(1,1,1),ZA=new THREE.Vector3(0,0,1),YA=new THREE.Vector3(0,1,0);
function hinge(p){BUD.forEach((b,i)=>{const a=(p.bud||[0,0])[i];bq.copy(b.q).multiply(b2.setFromAxisAngle(YA,a>0?-a*.9:0)).multiply(b2.setFromAxisAngle(ZA,b.up*a*(a>0?.55:1)));b.m.matrix.multiplyMatrices(bones[byName.chest].w,bm.compose(b.at,bq,one));b.m.matrixWorldNeedsUpdate=true})}
// ---- his face: eyes, lids, eyebrows and mouth are drawn on soft patches that follow his head and muzzle ----
const headO=new THREE.Group();headO.matrixAutoUpdate=false;root.add(headO);
const patchG=(p,sx)=>{const g=new THREE.BufferGeometry(),P=[],N=[],T=[],I=[];p.p.forEach((q,i)=>{P.push(q[0]*sx,q[1],q[2]);N.push(p.n[i][0]*sx,p.n[i][1],p.n[i][2]);T.push(...p.uv[i])});for(let y=0;y<p.ny-1;y++)for(let x=0;x<p.nx-1;x++){const o=y*p.nx+x;I.push(o,o+1,o+p.nx,o+1,o+p.nx+1,o+p.nx)}
  g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(T,2));g.setIndex(I);return g};
const FACE=`uniform sampler2D uTex;uniform float uF[${NF}],uE;varying vec2 vU;
float aa(float d){float w=fwidth(d)*.75+1e-5;return smoothstep(w,-w,d);}
vec4 lay(vec4 a,vec3 c,float k){float o=k+a.a*(1.-k);return o<1e-4?vec4(c,0.):vec4((c*k+a.rgb*a.a*(1.-k))/o,o);}
const vec3 THREAD=vec3(.270,.140,.070);const vec2 RAD=vec2(.106,.142);`;
const faceV=`uniform float uE;varying vec2 vU;${JAW}void main(){vU=uv;vec3 q=position+normal*.012;if(uE!=0.){float cl=uE>0.?max(uF[0],uF[1]):max(uF[5],uF[6]);vec2 r=uv/(RAD*1.15);q+=normal*.036*(1.-smoothstep(.4,1.,cl))*sqrt(max(0.,1.-dot(r,r)));}else q=jaw(q);
 vec4 v=viewMatrix*modelMatrix*vec4(q,1.),near=projectionMatrix*(v+vec4(0.,0.,.05,0.));gl_Position=projectionMatrix*v;gl_Position.z=near.z/near.w*gl_Position.w;}`.replace('uniform float uE;','uniform float uE;const vec2 RAD=vec2(.106,.142);');   // drawn a hair nearer, so the lumps in his felt never poke through
const eyeFrag=`${FACE}float F(int i){return uE>0.?uF[i]:uF[i+5];}
void main(){float top=F(0),bot=F(1),tilt=F(2),line=F(3),sz=F(4);vec2 r=RAD*sz,p=vU/r;float x=p.x,cl=max(top,bot),low=smoothstep(.3,1.,bot),bend=mix(-.30,.30,smoothstep(.72,1.,top));bend=mix(bend,-.09,line);
 float yT=mix(mix(1.3,-.30,top)+x*x*bend,.22-.42*x*x,low)+tilt*x,yB=mix(-1.4,.09-.44*x*x,bot);yB=mix(yB,yT,smoothstep(.62,1.,top));
 float e=(length(p)-1.)*min(r.x,r.y),in_=max(e,max((p.y-yT)*r.y*.85,(yB-p.y)*r.y*.85)),open=1.-smoothstep(.78,1.,cl);vec4 o=vec4(0.);
 // a dark brown eye, warmer toward the bottom, with one soft light near the top
 float w=texture2D(uTex,vU*2.1+.2).z-.5;float R=length(p);
 vec3 c=mix(vec3(.400,.225,.120),vec3(.235,.128,.062),smoothstep(-.80,.25,p.y+.35*abs(x)));c*=1.+w*.22;c=mix(c,vec3(.150,.074,.034),smoothstep(.70,.95,R)*.90);
 vec2 s=vec2(uE*vU.x,vU.y)/r,h=(s-vec2(.06,.48))/vec2(.35,.265);float hr=length(h);c=mix(c,vec3(.62,.46,.36),smoothstep(1.55,.60,hr)*.55*smoothstep(.75,.45,cl));c=mix(c,vec3(1.,.965,.915),smoothstep(1.0,.62,hr)*smoothstep(.75,.45,cl));
 o=lay(o,vec3(.52,.27,.10),smoothstep(.030,.0,in_)*.38*open*(1.-cl));   // it sinks into the wool a little
 o=lay(o,c,aa(in_)*open);
 // the lid, a line of thread
 float on=max(smoothstep(.50,.85,cl),line),hl=mix(.95,1.24,smoothstep(.5,1.,cl))+line*.22,xc=clamp(x,-hl,hl);
 float yy=mix(mix(1.3,-.30,top)+xc*xc*bend,.22-.42*xc*xc,low)+tilt*xc,sl=(2.*xc*mix(bend,-.42,low)+tilt)*r.y/r.x,d=length(vec2((x-xc)*r.x,(p.y-yy)*r.y/sqrt(1.+sl*sl)));
 float th=mix(mix(.0125,.0160,smoothstep(.5,1.,cl)),.0195,line)*(1.-.45*smoothstep(.55,1.,abs(xc)/hl))*sqrt(sz);
 vec3 tc=THREAD*(.95+.10*sin((vU.x+vU.y)*240.))*mix(.85,1.30,smoothstep(-th,th,(p.y-yy)*r.y));o=lay(o,tc,aa(d-th)*on);
 // the eyebrow: a small stitch of thread, there only when he feels something strongly (CH-30's calm face has none)
 int bi=uE>0.?19:21;float bt=uF[bi],bu=uF[bi+1],BS=smoothstep(.30,.60,abs(bt));vec2 b=vU-vec2(.015,.440+bu);float bw=.088,bx=clamp(b.x,-bw,bw),by=.020*(1.-bx*bx/(bw*bw))+bt*bx*.62,bs=bt*.62-.040*bx/(bw*bw),bd=length(vec2(b.x-bx,(b.y-by)/sqrt(1.+bs*bs))),bh=.0098*(1.-.40*smoothstep(.45,1.,abs(bx)/bw));
 o=lay(o,vec3(.690,.330,.110),smoothstep(bh+.012,bh-.002,bd)*.35*BS);o=lay(o,vec3(.640,.285,.095)*(.97+.09*sin((b.x-b.y*.7)*190.))*mix(.86,1.18,smoothstep(-bh,bh,b.y-by)),aa(bd-bh)*BS);
 if(o.a<.004)discard;gl_FragColor=o;}`;
const mouthFrag=`${FACE}
float bow(float u){return -.066*pow(max(0.,sin(3.14159*min(u,.985)*.975+.03)),.62);}   // two soft scoops, hooked up at the ends
float line(float x,float cu,float sq,float sm,float W){float u=clamp(abs(x)/W,0.,1.);float a=mix(.012-.058*u*u,bow(u),clamp(cu*.5+.5,0.,1.));a=mix(a,-.028+.020*sin(x*52.+.9),sq);return a+sm*(x*.30+.018)*(1.-.0*u);}
void main(){float open=uF[10],wide=uF[11],cu=uF[12],oo=uF[13],sq=uF[14],sh=uF[15],tall=uF[16],sm=uF[18],tg=uF[23];vec2 p=vU-vec2(sh,-.030);
 float sm1=clamp(cu*.5+.5,0.,1.),W=mix(.068,.152,sm1)*wide;W=mix(W,.092,sq);vec4 o=vec4(0.);
 float xc=clamp(p.x,-W,W),f=line(xc,cu,sq,sm,W),e=.002,sl=(line(min(xc+e,W),cu,sq,sm,W)-line(max(xc-e,-W),cu,sq,sm,W))/(2.*e),d=length(vec2(p.x-xc,(p.y-f)/sqrt(1.+min(sl*sl,5.))));
 float th=.0084,g=texture2D(uTex,vU*2.3).z-.5;vec3 deep=vec3(.500,.200,.110),tong=vec3(.940,.500,.360);
 // an open mouth hangs from the smile
 float wo=W*.90,D=.06+.190*open,yb=-D*pow(max(0.,1.-p.x*p.x/(wo*wo)),.42),m=max(max(p.y-f,(yb-p.y)*.75),abs(p.x)-wo)+(1.-smoothstep(.02,.12,open))*.05;
 // or it's a soft round o, tall for a yawn
 vec2 R0=vec2(.042+.112*tall,.056+.076*tall),q=(p-vec2(0.,-.052-.066*tall))/max(R0*smoothstep(0.,.9,oo),vec2(1e-3));float mo=(length(q)-1.)*R0.x*smoothstep(0.,.5,oo)+(1.-smoothstep(.05,.15,oo))*.05;
 float mm=min(m,mo),big=step(.5,oo),lowT=mix(-D,-.052-.066*tall-R0.y*.95,big),tr=mix(wo*.78,R0.x*.90,big);vec2 tq=(p-vec2(0.,lowT+.005))/vec2(tr,mix(D*.64,R0.y*.85,big));
 vec3 c=mix(deep*(1.+g*.4),tong*(1.+g*.25),aa((length(tq)-1.)*.05));c*=mix(.74,1.,smoothstep(0.,-.045,p.y-f));o=lay(o,c,aa(mm));o=lay(o,THREAD,aa(abs(mm)-.0060)*step(mm,.03));
 // the tip of his tongue, for when he's concentrating on his feet
 vec2 bq=(p-vec2(.052,-.076))/vec2(.034,.040);float bl=max((length(bq)-1.)*.034,p.y-f);o=lay(o,vec3(.900,.400,.270)*(1.+g*.2)*mix(.82,1.06,smoothstep(.2,-.6,bq.y)),aa(bl)*tg*(1.-smoothstep(.02,.2,max(open,oo))));
 float a=1.-smoothstep(.15,.6,oo),t=th*(1.-.25*smoothstep(.7,1.,abs(xc)/W));vec3 tc=THREAD*(.95+.12*sin((vU.x-vU.y*.8)*230.));o=lay(o,tc,aa(d-t)*a);
 float ph=length(vec2(p.x+sh*.6*smoothstep(.0,.07,p.y),p.y-clamp(p.y,mix(.012,0.,sm1),.085)));o=lay(o,tc,aa(ph-th*.90)*mix(1.,.0,step(.5,sq)));
 if(o.a<.004)discard;gl_FragColor=o;}`;
for(const[p,sx,f,e]of[[X.eye,1,eyeFrag,1],[X.eye,-1,eyeFrag,-1],[X.mouth,1,mouthFrag,0]]){const m=new THREE.Mesh(patchG(p,sx),new THREE.ShaderMaterial({uniforms:{...U,uE:{value:e}},transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:faceV,fragmentShader:f}));m.frustumCulled=false;m.renderOrder=6;headO.add(m)}
// ---- ground shadow ----
const shU={uA:{value:1}},sh=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:shU,transparent:true,depthWrite:false,vertexShader:`varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform float uA;varying vec2 v;void main(){float r=length(v);float a=pow(max(0.,1.-r),1.15)*.40+smoothstep(.70,.18,r)*.26*uA;gl_FragColor=vec4(.62,.42,.30,a*mix(.55,1.05,uA));}`}));sh.rotation.x=-Math.PI/2;sh.position.y=.002;const shG=new THREE.Group();shG.add(sh);scene.add(shG);
// ---- something to carry: a smooth river pebble, held wherever his two paws really are ----
const peb=new THREE.Mesh(new THREE.SphereGeometry(1,28,18),new THREE.ShaderMaterial({uniforms:U,vertexShader:`varying vec3 vP,vN,vW;void main(){vP=position;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`uniform sampler2D uTex;uniform float uShade;varying vec3 vP,vN,vW;${LIGHT}void main(){vec3 t=texture2D(uTex,vP.xy*.6).xyz-.5;gl_FragColor=vec4(lit(vec3(.70,.67,.66)*(1.+t.z*.25),normalize(vN),1.,normalize(cameraPosition-vW),uShade),1.);}`}));peb.visible=false;root.add(peb);
const PADL=new THREE.Vector3(PX,.03,PZ),PADR=new THREE.Vector3(-PX,.03,PZ),h1=new THREE.Vector3(),h2=new THREE.Vector3();
function hold(k){peb.visible=k>.02;if(!peb.visible)return;h1.copy(PADL).applyMatrix4(mats[byName['frontPaw.L']]);h2.copy(PADR).applyMatrix4(mats[byName['frontPaw.R']]);peb.position.copy(h1).add(h2).multiplyScalar(.5);const s=Math.min(1,k*1.4);peb.scale.set(Math.max(.10,h1.distanceTo(h2)/2)*s,.19*s,.21*s)}
// ---- put a pose on the bones ----
const q=new THREE.Quaternion(),qe=new THREE.Quaternion(),XA=new THREE.Vector3(1,0,0),eu=new THREE.Euler(),v1=new THREE.Vector3(),v2=new THREE.Vector3(1,1,1),L=new THREE.Matrix4(),IB=bones.map(b=>new THREE.Matrix4().makeTranslation(-b.rest.x,-b.rest.y,-b.rest.z));
const redress=w=>{Object.assign(WEAR,w);wear();T2i();bodyG.attributes.position.needsUpdate=bodyG.attributes.color2.needsUpdate=true;bodyG.setIndex(new THREE.BufferAttribute(idx,1));fur.dispose();fur=furM.geometry=makeFur();root.remove(thr);thr.geometry.dispose();thr.material.dispose();thr=makeThread();thr.frustumCulled=false;root.add(thr);skinMat.uniforms.uBelly.value.set(...hue.belly);paintBuds()};
const T2i=()=>IB[byName.tail2].makeTranslation(-T2.rest.x,-T2.rest.y,-T2.rest.z);
const order=[];(function go(i){order.push(i);bones[i].kids.forEach(go)})(0);
function apply(p,place=[0,0,0,0,0]){for(const i of order){const b=bones[i],o=p[b.name]||{},r=o.r||[0,0,0],t=o.t||[0,0,0],s=o.s||[1,1,1];eu.set(r[0],r[1],r[2],'YXZ');q.setFromEuler(eu);if(o.w)q.premultiply(qe.setFromAxisAngle(XA,o.w));v1.set(b.at.x+t[0],b.at.y+t[1],b.at.z+t[2]);v2.set(s[0],s[1],s[2]);L.compose(v1,q,v2);b.par>=0?b.w.multiplyMatrices(bones[b.par].w,L):b.w.copy(L);mats[i].multiplyMatrices(b.w,IB[i])}
  hinge(p);hold(p.held||0);headO.matrix.copy(mats[byName.head]);headO.matrixWorldNeedsUpdate=true;U.uF.value.set(p.f);
  const ry=p.yaw+place[2],air=p.air||0,f=place[3],g=place[4]||0;root.rotation.y=ry;root.position.set(place[0],0,place[1]);shG.position.set(place[0],0,place[1]);shG.rotation.y=ry;shU.uA.value=1-air*.9;const k=1-air*.12;sh.scale.set((1.62+f*.34-g*.30)*k,(1.45+f*.10+g*.15)*k,1);sh.position.set(f*.30,.002,.10-f*.10-g*.10)}
// ---- camera ----
let userYaw=0,userPitch=0,zoom=1,D0=14,wide=0,low=0,aimAt=null;const EL=11*Math.PI/180;
let NAV=0;   // how much of the screen the buttons take, from the bottom
const seen=()=>Math.max((TEST?.vis||3.45)*cam.userData.k,TEST?0:4.05/(1-NAV));   // units from top to bottom of the screen
function view(){const e=EL+userPitch,vis0=seen(),d=D0*(1+wide*.58)/zoom,ty=1.50-(TEST?0:NAV*.5*vis0*(1+wide*.58)/zoom*.92);const T=aimAt?new THREE.Vector3(aimAt[0]*Math.cos(userYaw),aimAt[1],-aimAt[0]*Math.sin(userYaw)):new THREE.Vector3(0,ty-wide*.12-low*.38*(1-NAV),0);cam.position.set(Math.sin(userYaw)*Math.cos(e)*d,Math.sin(e)*d+T.y,Math.cos(userYaw)*Math.cos(e)*d);cam.lookAt(T);U.uPx.value=vis0*(1+wide*.58)/zoom/(cam.userData.h)}
function size(w,h,dpr){R.setPixelRatio(dpr);R.setSize(w,h,false);cam.aspect=w/h;cam.userData.k=h/w;cam.userData.h=h*dpr;D0=seen()/2/Math.tan(13*Math.PI/180);cam.updateProjectionMatrix();view()}
const layer={fuzz:v=>furM.visible=v,felt:v=>U.uFelt.value=+v,shade:v=>{U.uShade.value=+v;sh.visible=v},stitch:v=>thr.visible=v,face:v=>headO.visible=v,back:h=>R.setClearColor(new THREE.Color(h),1)};
const RAD=.90;   // he walks a small ring
// the same skin the graphics card does, for measuring: every point of him in this pose
const skinned=()=>{const o=new Float32Array(NV*3),a=new THREE.Vector3(),b=new THREE.Vector3();for(let i=0;i<NV;i++){b.set(0,0,0);for(let j=0;j<4;j++){const w=wgt[i*4+j]/255;if(w){a.set(pos[i*3],pos[i*3+1],pos[i*3+2]).applyMatrix4(mats[jnt[i*4+j]]);b.addScaledVector(a,w)}}o.set([b.x,b.y,b.z],i*3)}return Array.from(o)};
window.BEAR={size,skinned,buds:()=>BUD.map(b=>({m:b.m.matrix.elements.slice(),p:Array.from(b.leaf.geometry.attributes.position.array)})),layer,MOODS,aim(x,y){aimAt=x==null?null:[x,y];view()},info:()=>R.info.render,orbit(a,b,w=0,z=1){userYaw=a;userPitch=b;wide=w;zoom=z;view()},wear:redress,RANGE,show(mode,t=0,k=1,yaw){let p,pl=[0,0,0,0];if(mode==='look')p=look(t);else if(mode==='rest')p=look(0,1);else if(mode==='zero')p={yaw:0,air:0,f:look(0,1).f,bud:[0,0]};else if(mode==='belly')p=belly(t);else if(mode==='nap'){p=rise(look(0,1),nap(t),k,'nap');pl[3]=k}else if(mode==='walk'){p=rise(look(0,1),walk(t,.8),k,'walk');pl[4]=k}else if(mode==='stand'){p=stand(t);pl[4]=1}else if(mode==='stretch')p=stretch(t);else if(mode==='paw')p=rise(look(0,1),pawpat(t),k,'paw');else if(mode==='peek')p=peek(t);else if(mode==='carry')p=rise(look(0,1),carry(t),k,'carry');else if(mode==='pat')p=plus(look(0,1),lean(t));else if(RANGE[mode])p=RANGE[mode](t);else p=mix(look(0,1),mood(mode,t),k);if(yaw!=null)p.yaw=yaw;apply(p,pl);R.render(scene,cam)}};
if(!TEST){let dpr=Math.min(devicePixelRatio||1,2.5);const fit=()=>{NAV=Math.min(.5,document.querySelector('nav').offsetHeight/innerHeight);size(innerWidth,innerHeight,dpr)};
  const KEYS=['belly','walk','nap','stretch','paw','peek','carry'],RATE={belly:1.1,walk:.9,nap:.55,stretch:2.5,paw:1.1,peek:2,carry:.9},LONG={stretch:STRETCH,peek:PEEK};
  let T=0,last=0,mode='sit',feel=null,shown=null,age=0,kM=0,ang=0,ph=0,patT=0,slow=0,n=0,cut=1,wink=9;const now=Object.fromEntries(KEYS.map(k=>[k,0])),K={...now},still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const all=(q,f)=>document.querySelectorAll(q).forEach(f),paint=()=>{all('[data-m]',b=>b.setAttribute('aria-pressed',b.dataset.m===mode&&!(mode==='sit'&&feel)));all('[data-f]',b=>b.setAttribute('aria-pressed',b.dataset.f===feel));all('[data-w]',b=>b.setAttribute('aria-pressed',WEAR[b.dataset.w]===b.dataset.v))};
  const set=m=>{mode=m;feel=null;if(K[m]===0)now[m]=0;paint()};all('[data-m]',b=>b.onclick=()=>set(b.dataset.m));
  const row=$('moods');for(const m of ['neutral',...Object.keys(MOODS)]){const b=document.createElement('button');b.dataset.f=m;b.textContent=m==='surprised'?'Startled':m[0].toUpperCase()+m.slice(1);b.setAttribute('aria-pressed','false');b.onclick=()=>{mode='sit';feel=feel===m||m==='neutral'?null:m;paint();b.scrollIntoView({inline:'center',block:'nearest',behavior:still?'auto':'smooth'})};row.append(b)}
  // his charts
  const DROPS={A:['Lavender','#ad94ea','Sage','#98cc86','Butter','#ffd866','Peach','#ff9f86'],left:['Scallops','scallops','Sprig','sprig','Teardrop','teardrop','Waves','waves'],mark:['Crescent','crescent','Crown spots','petals','Freckles','freckles','None','none'],tail:['Round','round','Curl','curl','Plume','sweep'],coat:['As the sheet','sheet','As the game dyes him','charts']};DROPS.B=DROPS.A;DROPS.right=DROPS.left;
  for(const[k,name]of[['A','His own left: colour'],['left','His own left: ear'],['B','His own right: colour'],['right','His own right: ear'],['mark','Moon mark'],['tail','Tail'],['coat','Honey wool']]){const d=document.createElement('div');d.setAttribute('role','group');d.setAttribute('aria-label',name);const l=document.createElement('span');l.textContent=name;d.append(l);const list=DROPS[k];for(let i=0;i<list.length;i+=2){const b=document.createElement('button');b.dataset.w=k;b.dataset.v=list[i+1];b.textContent=list[i];if(list[i+1][0]==='#')b.style.setProperty('--dot',list[i+1]);b.onclick=()=>{redress({[k]:list[i+1]});paint()};d.append(b)}$('wear').append(d)}
  $('charts').onclick=()=>{const o=$('wear').hidden;$('wear').hidden=!o;$('plays').hidden=o;$('charts').textContent=o?'Done':'His charts';$('charts').setAttribute('aria-expanded',o);fit()};$('blink').onclick=()=>wink=0;paint();addEventListener('resize',fit);fit();
  const ptr=new Map();let moved=0,pd=0;canvas.onpointerdown=e=>{ptr.set(e.pointerId,[e.clientX,e.clientY]);moved=0;canvas.setPointerCapture(e.pointerId)};
  canvas.onpointermove=e=>{const p=ptr.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];ptr.set(e.pointerId,[e.clientX,e.clientY]);moved+=Math.abs(dx)+Math.abs(dy);if(ptr.size===2){const[a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pd)zoom=Math.min(4,Math.max(.8,zoom*d/pd));pd=d}else{userYaw-=dx*.009;userPitch=Math.min(1.1,Math.max(-.18,userPitch+dy*.006))}};
  canvas.onpointerup=e=>{if(moved<8&&ptr.size===1&&patT<=0){if(!['sit','walk','belly'].includes(mode))set('sit');patT=1}ptr.delete(e.pointerId);pd=0};canvas.onpointercancel=e=>{ptr.delete(e.pointerId);pd=0};canvas.addEventListener('wheel',e=>{e.preventDefault();zoom=Math.min(4,Math.max(.8,zoom*Math.exp(-e.deltaY*.0012)))},{passive:false});
  $('front').onclick=()=>{userYaw=userPitch=0;zoom=1};const sm=x=>x*x*(3-2*x),to=(a,b,r)=>a+Math.sign(b-a)*Math.min(Math.abs(b-a),r);
  const P={belly:()=>belly(T),stretch:()=>stretch(now.stretch),paw:()=>pawpat(now.paw),peek:()=>peek(now.peek),carry:()=>carry(T),walk:()=>walk(ph,T),nap:()=>nap(T)};
  const loop=ms=>{requestAnimationFrame(loop);const raw=(ms-last)/1000;last=ms;const dt=Math.min(.05,raw);T+=still?0:dt;
    // one thing at a time: come back to sitting, then start the next
    const busy=KEYS.some(k=>k!==mode&&K[k]>.02);for(const k of KEYS)K[k]=to(K[k],mode===k&&!busy&&kM<.02&&!(still&&k==='walk')?1:0,dt*RATE[k]);
    for(const k of KEYS)if(K[k]>0)now[k]+=still?0:dt;if(still){now.stretch=2.2;now.paw=.55;now.peek=4.2}else if(LONG[mode]&&now[mode]>LONG[mode])set('sit');
    if(feel!==shown&&kM<=.001){shown=feel;age=0}const free=!KEYS.some(k=>K[k]>.02);kM=to(kM,feel&&feel===shown&&free?1:0,dt*(feel===shown?3.6:5));if(kM>0)age+=still?9:dt;
    const w=sm(K.walk),nn=sm(K.nap);wide=Math.max(w,nn*.25,sm(K.paw)*.3,sm(K.carry)*.25);low=nn;if(!still&&w>0){ph+=dt*w/STEP;ang+=dt*w*STRIDE/STEP/RAD}
    let p=look(T,sm(Math.max(kM,...KEYS.map(k=>K[k]))));if(shown)p=mix(p,mood(shown,T,age),sm(kM));for(const k of KEYS)if(K[k]>0)p=rise(p,P[k](),sm(K[k]),k);if(patT>0){patT=Math.max(0,patT-dt/PAT);p=plus(p,lean(1-patT))}
    wink+=dt;if(wink<.34&&p.f[1]<.4){const c=Math.sin(Math.min(1,wink/.34)*Math.PI);p={...p,f:p.f.map((v,i)=>i===0||i===5?v+(1-v)*Math.min(1,c*1.6):v)}}
    // from sitting at the middle out to the ring and back, always facing the way he walks
    const px=Math.cos(ang)*RAD*w,pz=Math.sin(ang)*RAD*w*.8,hd=Math.atan2(-Math.sin(ang),Math.cos(ang)*.8);apply(p,[px,pz,hd*w,nn,w]);view();
    if(raw<.5){slow+=raw;if(++n===45){const f=slow/n;n=slow=0;if(f>.030&&cut>.35){cut-=.2;fur.instanceCount=Math.round(fur.userData.full*cut);if(dpr>1.6){dpr=1.6;fit()}}}}
    R.render(scene,cam)};requestAnimationFrame(loop)}
