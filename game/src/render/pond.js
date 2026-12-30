// A short-lived impression in the sheen. Reuse the posed surfaces and their
// uniforms, omitting individual fibres, shadows, attachments and the rest of the world.
import { Entity, MeshInstance, ShaderMaterial, CULLFACE_NONE, BLEND_NORMAL } from 'playcanvas';
import { DOCK, RADIUS } from '../core/world.js';
import { v, tangent } from '../core/math.js';

const end=DOCK.at(DOCK.jetty.x,-1.33);
const along=tangent(DOCK.at(DOCK.jetty.x,-2),end);
// The four felt vertex shaders all expose the skinned world point vW.
// Map height to distance out over the pond. Keep a little depth for the
// features, then bend the result back onto the cap (water is at +.03).
const project = `
uniform vec3 pondUp, pondOut;
uniform float pondTime, pondRadius, pondFace;
void main(){
  feltMain();
  vec3 across=cross(pondOut,pondUp);
  float y=dot(vW,pondUp)-pondRadius;
  float x=dot(vW,across)+.009*sin(32.*y+pondTime);
  vec3 n=normalize(pondUp*pondRadius+across*x+pondOut*(.17+y));
  gl_Position=matrix_viewProjection*vec4(n*(pondRadius+.054+.036*dot(vW,pondOut)+pondFace),1.);
}`;
const sheen = `
void main(){
  feltMain();
  gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.42,.65,.69),.39);
}`;
function wrap(source,tail) {
  return source.replace(/void\s+main\s*\(/,'void feltMain(')+tail;
}
export function impression(holder) {
  const surfaces=[];
  for (const r of holder.findComponents('render')) {
    const name=r.entity.name;
    if (!['coat','face','yarn'].includes(name)) continue;
    const src=r.meshInstances[0], d=src.material.shaderDesc;
    const m=new ShaderMaterial({...d,uniqueName:d.uniqueName+'-pond',
      vertexGLSL:wrap(d.vertexGLSL,project),fragmentGLSL:wrap(d.fragmentGLSL,sheen)});
    m.cull=CULLFACE_NONE;
    if (name==='face') { m.blendType=BLEND_NORMAL; m.depthWrite=false; }
    m.setParameter('pondRadius',RADIUS);
    m.setParameter('pondUp',end);
    m.setParameter('pondOut',along);
    m.setParameter('pondFace',name==='face'?0.009:0);
    m.update();
    const e=new Entity('pond'), mi=new MeshInstance(src.mesh,m);
    mi.cull=false;
    e.addComponent('render',{meshInstances:[mi],castShadows:false,receiveShadows:false});
    r.entity.addChild(e);
    surfaces.push({e,m,source:src.material});
  }
  return {
    holder,
    sync(time) {
      for (const {m,source} of surfaces) {
        for (const [key,param] of Object.entries(source.getParameters())) m.setParameter(key,param.data);
        m.setParameter('pondTime',time);
      }
    },
    destroy() { for (const {e,m} of surfaces) { e.destroy(); m.destroy(); } }
  };
}
