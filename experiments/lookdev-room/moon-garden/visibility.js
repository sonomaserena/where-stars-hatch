// Compact the matrices, never the source list. Off-screen casters still
// reach the sun. Test a sphere around each transformed mesh, including fuzz.
import * as pc from 'playcanvas';

export function visibility(app,camera,canvas){
  const frustum=new pc.Frustum(),projection=new pc.Mat4(),view=new pc.Mat4();
  const matrix=new pc.Mat4(),box=new pc.BoundingBox(),pending=new Set();
  const groups=[],eye=new pc.Vec3();
  let changed=true,detailRange=0;
  function group(mesh,source,output,close){
    const bounds=[];
    let count=0;
    function refresh(n){
      count=n;
      for(let i=0;i<n;i++){
        matrix.data.set(source.subarray(i*16,i*16+16));
        box.setFromTransformedAabb(mesh.aabb,matrix);
        const b=bounds[i]??=new pc.BoundingSphere();
        b.center.copy(box.center);
        b.radius=box.halfExtents.length()+.035;
      }
      pending.add(filter);
    }
    function filter(){
      let far=0,near=0;
      for(let i=0;i<count;i++){
        const b=bounds[i];
        if(!frustum.containsSphere(b))continue;
        const fine=close&&eye.distance(b.center)<detailRange+b.radius;
        const offset=(fine?near++:far++)*16;
        const dst=(fine?close:output).data;
        for(let j=0;j<16;j++)dst[offset+j]=source[i*16+j];
      }
      output.upload(far);
      if(close)close.upload(near);
    }
    groups.push(filter);
    return refresh;
  }
  app.on('prerender',()=>{
    if(changed){
      const cam=camera.camera;
      projection.setPerspective(cam.fov,canvas.clientWidth/canvas.clientHeight,
        cam.nearClip,cam.farClip,cam.horizontalFov);
      view.invert(camera.getWorldTransform());
      eye.copy(camera.getPosition());
      frustum.setFromMat4(projection.mul(view));
      detailRange=cam.horizontalFov?3.45:3.1;
      for(const filter of groups)pending.add(filter);
      changed=false;
    }
    for(const filter of pending)filter();
    pending.clear();
  });
  return {group,move(){changed=true;}};
}
