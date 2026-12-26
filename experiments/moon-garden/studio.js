import * as pc from 'playcanvas';
import {createFelt} from '../../game/src/look/felt.js';
import {woolTile} from '../../game/src/render/felt.js';
import {storybookRig} from '../../game/src/look/storybookRig.js';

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
  await Promise.all(Object.entries(pictures).map(async ([name,url])=>{
    const img = new Image();
    img.src=url;
    await img.decode();
    const t = new pc.Texture(device,{width:img.width,height:img.height,anisotropy:4});
    t.setSource(img);
    maps[name]=t;
  }));
  felt.snowMaps(maps['tex_snow_overlay_normal.jpg'],maps['tex_snow_overlay_roughness.jpg']);
  felt.wool(new pc.Texture(device,{width:512,height:512,levels:[woolTile(512)],anisotropy:4}));
  function dye(color,type='FELT_BODY',tile=1) {
    const m=felt.make('MAT_'+type,{color,uv:0,maps,tile:type==="FELT_BODY"?.28:tile,snow:0});
    if(type==="FELT_BODY")m.setParameter("uFleck",1.2);
    m.gloss=Math.max(.88,m.folk.roughness)/m.folk.mean;
    m.update();
    return m;
  }
  // A rectangular patch. The first tangent crossed with the second faces out.
  function surface(rows,cols,point) {
    const p=[],uv=[],idx=[],mesh=new pc.Mesh(device);
    for(let i=0;i<=rows;i++) for(let j=0;j<=cols;j++){
      const u=i/rows,v=j/cols,k=p.length/3,l=k+cols+1;
      const [x,y,z,s=u,t=v]=point(u,v);
      p.push(x,y,z); uv.push(s,t);
      if(i<rows && j<cols) idx.push(k,l,l+1,k,l+1,k+1);
    }
    mesh.setPositions(p); mesh.setNormals(pc.calculateNormals(p,idx));
    mesh.setUvs(0,uv); mesh.setIndices(idx); mesh.update();
    return mesh;
  }
  // Fixed buffers. Each pose writes only its own live transforms.
  function batch(mesh,mat,capacity,shadow=true) {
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
  return {app,camera,rig,felt,dye,surface,batch};
}
