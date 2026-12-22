// Local production tool. Bundle with the game's pinned esbuild and serve ONLY on loopback.
// One actual rig per page; no save, account, third-party calls or fallback to another growth stage.
import { createRenderer } from '../src/render/playcanvas.js';
import { modelFor, prepareCreature, creaturePose } from '../src/core/creatures.js';
import { expressions } from '../src/core/expressions.mjs';
import { budMesh, budRest } from '../src/core/props.js';
import { quatMul } from '../src/core/math.js';

export async function expressionStudy(family, stage, bytes, canvas) {
  const model = modelFor(family,stage);
  if (!model.spec || model.stage !== stage) throw Error('Stage has no dedicated runtime mesh');
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
  const sha = [...digest].map(v => v.toString(16).padStart(2,'0')).join('');
  if (sha !== model.spec.sha256) throw Error('Unexpected mesh revision');
  const prep = prepareCreature(bytes,family,null,stage);
  const renderer = createRenderer(canvas);
  const actor = await renderer.loadCreature(prep.glb,prep);
  actor.set([0,0,0],[0,0,0,1]);
  const pins = prep.pins.filter(pin => pin.mesh).map(pin => {
    const node = renderer.node(pin.mesh,'prop');
    if (!actor.attach(pin.bone,node,pin.p,pin.r)) throw Error('Missing face attachment '+pin.bone);
    return {node,pin};
  });
  if(stage === 'budling') prep.buds.forEach((bud,i) => {
    const side = i ? -1 : 1;
    const node = renderer.node(budMesh(i?'#a99bc9':'#e8bd77',side),'prop');
    actor.attach(bud.bone,node,bud.p,quatMul(bud.r,budRest(side,0)));
  });
  renderer.stage.include(actor); renderer.stage.show(true);
  const height = model.spec.height;
  renderer.setCamera([height*0.14,height*0.63,height*1.70],[0,height*0.48,0],[0,1,0]);
  const panels = [];
  for(const expression of [...Object.keys(expressions.companion),'neutral']) {
    const pose = creaturePose(prep.bones,{expression,t:0,eyes:1,reduced:true,tail:prep.tail});
    actor.pose(pose.turns,[prep.bones.chest,pose.chest],pose); actor.set([0,0,0],[0,0,0,1]);
    for(const {node,pin} of pins){
      if(pin.name==='eyeL' || pin.name==='eyeR') node.local(pin.p,pin.r,[1,pose.eyes,1]);
      if(pin.name==='mouth') node.local(pin.p,pin.r,[pose.mouthWidth,1,1]);
    }
    panels.push({expression,image:renderer.snapshot(220,(ctx,n)=>{
      ctx.fillStyle='#fff3df';ctx.fillRect(0,0,n,n);
    })});
  }
  if(panels[0].image !== panels.at(-1).image) throw Error('Neutral return changed visible pixels');
  return panels;
}
