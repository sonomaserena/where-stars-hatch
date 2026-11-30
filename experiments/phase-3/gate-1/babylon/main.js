import { Engine, Scene, Color3, Color4, Vector3, FreeCamera, Camera, Mesh, VertexData, StandardMaterial, HemisphericLight, PointerEventTypes } from '@babylonjs/core';
import spec from './scene.json';
const canvas=document.querySelector('canvas');
try {
const gl=canvas.getContext('webgl2',{antialias:true,alpha:false});
if(!gl) throw Error('WebGL2 unavailable; no fallback');
const engine=new Engine(gl,true,{preserveDrawingBuffer:true,stencil:true});
if(engine.webGLVersion!==2) throw Error('Expected WebGL2');
const scene=new Scene(engine);scene.clearColor=Color4.FromHexString(spec.background+'FF');
const camera=new FreeCamera('fixed',Vector3.FromArray(spec.camera.position),scene);camera.setTarget(Vector3.FromArray(spec.camera.target));camera.mode=Camera.ORTHOGRAPHIC_CAMERA;
new HemisphericLight('light',Vector3.FromArray(spec.lighting.hemisphereDirection),scene).intensity=1;
function surface(name,rings,segments,point){const positions=[],indices=[],normals=[];for(let i=0;i<=rings;i++)for(let j=0;j<=segments;j++)positions.push(...point(i/rings,j/segments*Math.PI*2));for(let i=0;i<rings;i++)for(let j=0;j<segments;j++){const a=i*(segments+1)+j,b=a+segments+1;indices.push(a,b,a+1,a+1,b,b+1);}VertexData.ComputeNormals(positions,indices,normals);for(let j=0;j<=segments;j++){normals.splice(3*j,3,0,1,0);if(name==="egg")normals.splice(3*(rings*(segments+1)+j),3,0,-1,0);}const data=new VertexData();Object.assign(data,{positions,indices,normals});const mesh=new Mesh(name,scene);data.applyToMesh(mesh);return mesh;}
const egg=surface('egg',spec.egg.rings,spec.egg.segments,(u,a)=>{const t=u*Math.PI,r=.5*Math.sin(t)*(1-.18*Math.cos(t));return [r*Math.cos(a),.7*Math.cos(t)+.7,r*Math.sin(a)];});
const ground=surface('ground',spec.ground.rings,spec.ground.segments,(u,a)=>{const t=u*spec.ground.polarAngle,r=4*Math.sin(t);return [r*Math.cos(a),4*Math.cos(t)-4,r*Math.sin(a)];});ground.isPickable=false;
function material(name,color){const m=new StandardMaterial(name,scene);m.diffuseColor=Color3.FromHexString(color);m.specularColor=Color3.Black();return m;}
egg.material=material('matte-egg',spec.egg.amber);ground.material=material('matte-ground',spec.ground.color);
let count=0;scene.onPointerObservable.add(info=>{if(info.type===PointerEventTypes.POINTERTAP&&info.pickInfo?.pickedMesh===egg){count=1;egg.material.diffuseColor=Color3.FromHexString(spec.egg.blue);document.querySelector('#count').textContent='1';}});
document.querySelector('#build').textContent=BUILD_ID+' · Babylon.js '+Engine.Version;
document.querySelector('#status').textContent='WebGL2 · tap ready';
function resize(){engine.resize();const half=spec.camera.verticalSpan/2,aspect=canvas.clientWidth/canvas.clientHeight;camera.orthoTop=half;camera.orthoBottom=-half;camera.orthoLeft=-half*aspect;camera.orthoRight=half*aspect;document.querySelector('#dimensions').textContent='Viewport '+innerWidth+'×'+innerHeight+' · DPR '+devicePixelRatio+' · render '+engine.getRenderWidth()+'×'+engine.getRenderHeight();}
addEventListener('resize',resize);resize();engine.runRenderLoop(()=>scene.render());
window.gate1Snapshot=()=>({build:BUILD_ID,engine:Engine.Version,backend:engine.webGLVersion,count,color:egg.material.diffuseColor.toHexString(),viewport:[innerWidth,innerHeight],dpr:devicePixelRatio,render:[engine.getRenderWidth(),engine.getRenderHeight()],meshes:scene.meshes.map(m=>({name:m.name,vertices:m.getTotalVertices(),indices:m.getTotalIndices()})),gl:gl.getParameter(gl.VERSION)});
} catch(error){document.querySelector('#status').textContent='BLOCKED: '+error.message;throw error;}
