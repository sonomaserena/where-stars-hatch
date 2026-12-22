// Draws the felt axolotl with PlayCanvas, using the page's own shaders and wool, to compare with the three.js page.
// Setup: see ../README.md, 'Engine check'.
import * as pc from 'playcanvas';
import '../main.js';
const X=window.AXO.parts,cv=document.getElementById('g');
const app=new pc.Application(cv,{graphicsDeviceOptions:{antialias:true,alpha:true,premultipliedAlpha:true}});app.autoRender=false;const gd=app.graphicsDevice;gd.maxPixelRatio=1;
app.setCanvasFillMode(pc.FILLMODE_NONE,720,1280);app.setCanvasResolution(pc.RESOLUTION_FIXED,720,1280);
// the same camera settings the game uses, filmic colour included
const cam=new pc.Entity();cam.addComponent('camera',{clearColor:new pc.Color(245/255,231/255,218/255,1),fov:26,nearClip:1,farClip:60,toneMapping:pc.TONEMAP_ACES,gammaCorrection:pc.GAMMA_SRGB});app.root.addChild(cam);
const pre='#define modelMatrix matrix_model\n#define cameraPosition view_position\nuniform mat4 matrix_model;uniform mat4 matrix_viewProjection;uniform vec3 view_position;\n';
const one=s=>s.replace(/uniform\s+(\w+)\s+([^;\[]+,[^;\[]+);/g,(m,t,l)=>l.split(',').map(n=>`uniform ${t} ${n.trim()};`).join('\n'));
const vfix0=s=>pre+s.replace(/projectionMatrix\*viewMatrix\*w/g,'matrix_viewProjection*w').replace(/projectionMatrix\*modelViewMatrix\*vec4\(position,1\.\)/g,'matrix_viewProjection*matrix_model*vec4(position,1.)');
const vfix=s=>one((/\bposition\b/.test(s)?'attribute vec3 position;\n':'')+(/\bnormal\b/.test(s)?'attribute vec3 normal;\n':'')+(/\buv\b/.test(s)?'attribute vec2 uv;\n':'')+vfix0(s));
const ffix=s=>one(ffix0(s)),ffix0=s=>'uniform vec3 view_position;uniform vec3 uSky;\n'+s.replace(/cameraPosition/g,'view_position').replace(/gl_FragColor=(.*?);(?=\}|\s*$)/s,(m,a)=>`gl_FragColor=${a};gl_FragColor.rgb*=uSky;`);
const SEM=[...Array(16)].map((_,i)=>pc['SEMANTIC_ATTR'+i]);
const TY=a=>a instanceof Float32Array?pc.TYPE_FLOAT32:a instanceof Int8Array?pc.TYPE_INT8:pc.TYPE_UINT8;
function pack(attrs,count){const desc=[];let st=0;const off=[];attrs.forEach(([n,a,z,norm,sem])=>{const comps=z;desc.push({semantic:sem,components:comps,type:TY(a),normalize:!!norm});off.push(st);st+=z*a.BYTES_PER_ELEMENT;st=(st+3)&~3});const f=new pc.VertexFormat(gd,desc);const stride=f.size,buf=new ArrayBuffer(stride*count),u8=new Uint8Array(buf);attrs.forEach(([n,a,z],k)=>{const src=new Uint8Array(a.buffer,a.byteOffset,a.byteLength),b=z*a.BYTES_PER_ELEMENT,o=f.elements[k].offset;for(let i=0;i<count;i++)u8.set(src.subarray(i*b,i*b+b),i*stride+o)});return{desc,buf,f}}
function geo(g,extra=[]){const A=g.attributes,names=Object.keys(A).filter(n=>!A[n].isInstancedBufferAttribute),N=A.position.count;let k=2;const sem={};const attrs=names.map(n=>{const s=n==='position'?pc.SEMANTIC_POSITION:n==='normal'?pc.SEMANTIC_NORMAL:SEM[k++];sem[n]=s;return[n,A[n].array,A[n].itemSize,A[n].normalized,s]});const p=pack(attrs,N);
  const vb=new pc.VertexBuffer(gd,p.f,N,{data:p.buf});const ix=g.index.array,big=N>65535;const ib=new pc.IndexBuffer(gd,big?pc.INDEXFORMAT_UINT32:pc.INDEXFORMAT_UINT16,ix.length,pc.BUFFER_STATIC,(big?new Uint32Array(ix):new Uint16Array(ix)).buffer);
  const m=new pc.Mesh(gd);m.vertexBuffer=vb;m.indexBuffer[0]=ib;m.primitive[0]={type:pc.PRIMITIVE_TRIANGLES,base:0,baseVertex:0,count:ix.length,indexed:true};m.aabb=new pc.BoundingBox(new pc.Vec3(0,1,0),new pc.Vec3(9,9,9));return{m,sem,k}}
const tx=X.U.uTex.value.image,tex=new pc.Texture(gd,{width:tx.width,height:tx.height,format:pc.PIXELFORMAT_RGBA8,mipmaps:true,addressU:pc.ADDRESS_REPEAT,addressV:pc.ADDRESS_REPEAT,minFilter:pc.FILTER_LINEAR_MIPMAP_LINEAR,magFilter:pc.FILTER_LINEAR,anisotropy:4,levels:[tx.data]});
const all=[];function mat(name,sm,sem,o={}){const m=new pc.ShaderMaterial({uniqueName:name,vertexGLSL:vfix(sm.vertexShader),fragmentGLSL:ffix(sm.fragmentShader),attributes:sem});if(o.blend){m.blendType=pc.BLEND_NORMAL;m.depthWrite=false}if(o.two)m.cull=pc.CULLFACE_NONE;m.update();all.push(m);return m}
function ent(mesh,m,order){const e=new pc.Entity(),mi=new pc.MeshInstance(mesh,m);mi.cull=false;mi.calculateSortDistance=()=>-order;e.addComponent('render',{meshInstances:[mi],castShadows:false});app.root.addChild(e);return{e,mi}}
const B=geo(X.bodyG),bodyE=ent(B.m,mat('body',X.skinMat,B.sem),0),Tg=geo(X.thr.geometry),thrE=ent(Tg.m,mat('thread',X.thr.material,Tg.sem),0);
const F=geo(X.fur),IA=['iP','iS','iN','iT','iC','iJ','iW'],isem={};let kk=F.k;const ia=IA.map(n=>{const a=X.fur.attributes[n];isem[n]=SEM[kk++];return[n,a.array,a.itemSize,a.normalized,isem[n]]});const ip=pack(ia,X.LIGHTN),ivb=new pc.VertexBuffer(gd,ip.f,X.LIGHTN,{data:ip.buf});
const furE=ent(F.m,mat('fur',X.furMat,{...F.sem,...isem},{blend:1,two:1}),5);furE.mi.setInstancing(ivb);
const Eg=geo(X.eyes[0].geometry),em=mat('eye',X.eyeMat,Eg.sem),eyeE=X.eyes.map(()=>ent(Eg.m,em,0)),Sg=geo(X.sh.geometry),shE=ent(Sg.m,mat('shadow',X.sh.material,Sg.sem,{blend:1}),-5);
app.start();app.autoRender=false;
const setM=(e,m)=>{const M=new pc.Mat4();M.data.set(m.elements);const t=new pc.Vec3(),s=new pc.Vec3(),q=new pc.Quat();M.getTranslation(t);M.getScale(s);q.setFromMat4(M);e.setLocalPosition(t);e.setLocalRotation(q);e.setLocalScale(s)};
const pal=new Float32Array(16*X.NB);
window.PCSHOW=(sky=[1,1,1])=>{X.mats.forEach((m,i)=>pal.set(m.elements,i*16));for(const m of all){m.setParameter('uB[0]',pal);m.setParameter('uTex',tex);m.setParameter('uSky',sky);for(const u of['uFelt','uShade','uPx','uWide'])m.setParameter(u,X.U[u].value);m.setParameter('uOpen',X.eyeMat.uniforms.uOpen.value);m.setParameter('uSmile',X.eyeMat.uniforms.uSmile.value);m.update()}
  X.root.updateMatrixWorld(true);X.shG.updateMatrixWorld(true);for(const o of[bodyE,thrE,furE])setM(o.e,X.root.matrixWorld);X.eyes.forEach((m,i)=>setM(eyeE[i].e,m.matrixWorld));setM(shE.e,X.sh.matrixWorld);setM(cam,X.cam.matrixWorld);cam.camera.clearColor=new pc.Color(...[245/255,231/255,218/255].map((v,i)=>v*sky[i]),1);app.render();return cv.toDataURL('image/png')};
window.READY=1;
