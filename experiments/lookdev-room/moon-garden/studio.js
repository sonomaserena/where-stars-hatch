import * as pc from 'playcanvas';
import {createFelt} from '../../../game/src/look/felt.js';
import {woolTile} from '../../../game/src/render/felt.js';
import {storybookRig} from '../../../game/src/look/storybookRig.js';

import {TEXTILES,filesOf,TEX_SNOW_OVERLAY} from '../../../game/src/look/textileRegistry.js';
import {COTTAGE} from '../cottage-cloths.js';
import {surroundings} from './surroundings.js';
import {fabrics} from './cloth.js';

export const V = (...p) => new pc.Vec3(...p);
export const pose = (x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1) =>
  new pc.Mat4().setTRS(V(x,y,z), new pc.Quat().setFromEulerAngles(rx,ry,rz), V(sx,sy,sz));
export const child = (parent,...args) => new pc.Mat4().mul2(parent,pose(...args));

export async function studio(canvas) {
  const app = new pc.Application(canvas,{graphicsDeviceOptions:{antialias:true,alpha:false}});
  const device = app.graphicsDevice, camera = new pc.Entity('Camera');
  camera.addComponent('camera',{nearClip:.025,farClip:48});
  app.root.addChild(camera);
  const rig = storybookRig(pc,app,camera), felt = createFelt(pc,app), maps = {};
  rig.sun.light.shadowResolution=1024; rig.sun.light.shadowType=pc.SHADOW_PCF3_32F;
  Object.assign(TEXTILES,COTTAGE);
  const types=['FELT_BODY','WOOD_PLANKS','PLASTER_CLAY','METAL_MUTED','WICKER_REED',
    'FABRIC_WOVEN','KNIT_CHUNK','WOOD_PAINTED','MOSS_TERRAIN','YARN_BRAID'];
  const files=types.flatMap(type=>filesOf(TEXTILES['MAT_'+type])).concat(Object.values(TEX_SNOW_OVERLAY));
  await Promise.all(files.map(async name=>{
    const img = new Image();
    img.src='../pbr/'+name;
    await img.decode();
    const t = new pc.Texture(device,{width:img.width,height:img.height,anisotropy:4});
    t.setSource(img);
    maps[name]=t;
  }));
  felt.snowMaps(maps['tex_snow_overlay_normal.jpg'],maps['tex_snow_overlay_roughness.jpg']);
  felt.wool(new pc.Texture(device,{width:1024,height:1024,levels:[woolTile(1024)],anisotropy:4}));
  const options=new Map();
  function make(id,opts){
    const m=felt.make(id,{maps,...opts});
    options.set(m,[id,opts]);
    return m;
  }
  const scene=await surroundings(app,make,rig);
  const recipes=Object.fromEntries(Object.entries(scene.cloths).map(([k,m])=>[k,options.get(m)]));
  const dye=fabrics(pc,device,make,recipes);
  app.scene.fog.start=11;app.scene.fog.end=23;
  rig.sun.light.normalOffsetBias=.012;
  rig.sun.light.shadowDistance=14;
  // A rectangular patch. The first tangent crossed with the second faces out.
  function surface(rows,cols,point,fibres=false,editable=false) {
    const p=[],uv=[],idx=[],colors=[],mesh=new pc.Mesh(device);
    for(let i=0;i<=rows;i++) for(let j=0;j<=cols;j++){
      const u=i/rows,v=j/cols,k=p.length/3,l=k+cols+1;
      const [x,y,z,s=u,t=v,shade=1]=point(u,v,k);
      p.push(x,y,z); uv.push(s,t); colors.push(shade,shade,shade,1);
      if(i<rows && j<cols) idx.push(k,l,l+1,k,l+1,k+1);
    }
    const normals=Array.from(pc.calculateNormals(p,idx));
    // Short wisps share the petal mesh and its instance transform. Follow
    // the surface tangent so the threads catch light along the silhouette.
    if(fibres){
      for(let i=0;i<36;i++){
        const u=.09+.82*((i*.6180339)%1),v=(i*.33497)%1;
        const [x,y,z,s,t]=point(u,v),[a,b,c]=point(u+.023,v+.007*Math.cos(i));
        const k=p.length/3,sign=i%2?1:-1;
        const j=3*(Math.round(u*rows)*(cols+1)+Math.round(v*cols));
        const nx=normals[j],ny=normals[j+1],nz=normals[j+2];
        p.push(x,y,z,x+.014*sign,y+.013,z-.013,
          a+.065*nx,b+.042*ny,c+.065*nz);
        for(let m=0;m<3;m++){
          normals.push(nx,ny,nz);uv.push(s,t);colors.push(1.15,1.12,1.04,1);
        }
        idx.push(k,k+1,k+2,k+2,k+1,k);
      }
    }
    mesh.setPositions(p); mesh.setNormals(normals);
    mesh.setUvs(0,uv); mesh.setUvs(1,uv);mesh.setColors(colors); mesh.setIndices(idx); mesh.update();
    if(editable)mesh.reshape=(entries,height)=>{
      for(const entry of entries)p[entry.index*3+1]=height(entry);
      mesh.setPositions(p);
      mesh.setNormals(pc.calculateNormals(p,idx));
      mesh.update();
    };
    return mesh;
  }
  // Fixed buffers. Each pose writes only its own live transforms.
  const gardenPrimitives=new WeakSet();
  function batch(mesh,mat,capacity,shadow=true,garden=true) {
    if(garden)gardenPrimitives.add(mesh.primitive[0]);
    const node=new pc.Entity(mat.name),mi=new pc.MeshInstance(mesh,mat);
    app.root.addChild(node);
    node.addComponent('render',{meshInstances:[mi],castShadows:shadow});
    const data=new Float32Array(capacity*16);
    const vb=new pc.VertexBuffer(device,pc.VertexFormat.getDefaultInstancingFormat(device),capacity,{usage:pc.BUFFER_DYNAMIC});
    mi.setInstancing(vb); mi.cull=false;
    let n=0;
    function put(matrix){ data.set(matrix.data,16*n++); }
    put.show=enabled=>{node.enabled=enabled;};
    put.flush=()=>{node.enabled=n>0; mi.instancingCount=n; if(n)vb.setData(data.buffer); n=0;};
    return put;
  }
  return {app,camera,rig,felt,scene,dye,surface,batch,gardenPrimitives};
}
