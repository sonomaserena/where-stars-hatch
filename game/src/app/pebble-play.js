import { project } from '../core/movement.js';
import { v, quatAxis } from '../core/math.js';
import { creaturePose } from '../core/creatures.js';
import { STAGE_SCALE } from '../core/growth.js';

export function pebblePlay(P, R, origin, H, scale, buds, still) {
  const up=[0,1,0], floor=v.add(origin,[0,.042,-.17]), size=STAGE_SCALE[H.stage];
  let t=H.t;
  const hint='Tap the pebble to roll it back.';
  return {
    name:'Pebble play', touch:'Roll the pebble back', hint,
    accept:(x,y)=>Math.abs(x)<Math.max(36,-y*.65) && y<32 && y>-innerHeight*.55?0:null,
    handles:[P.creature,P.rug,P.playStone],
    draw(sample,dt,button) {
      const {face,pitch,ears,spin,k}=sample;
      t+=dt;
      const pose=creaturePose(P.creatureBones,{t,moving:false,asleep:false,eyes:1,ears:[ears,ears],
        delight:0,wiggle:0,reduced:still,tail:P.creatureTail,expression:face});
      P.creature.set(floor,quatAxis([1,0,0],pitch),[scale,scale,scale]);
      P.creature.pose(pose.turns,[P.creatureBones.chest,pose.chest],pose);
      buds(H.stage!=='hatchling',t);
      for (const [n,p] of P.creatureEyes || []) n.local(p.p,p.r,[1,pose.eyes,1]);
      for (const [n,p] of P.creatureMouths || []) n.local(p.p,p.r,[pose.mouthWidth,1,1]);
      const roll=still?0:spin-10;
      const stone=v.add(origin,[0,.042+.06*Math.abs(Math.sin(roll)),.13+.31*(still && sample.done!=null?0:k)]);
      P.playStone.set(stone,quatAxis([1,0,0],roll));
      const target=v.add(origin,[0,.25*size,0]), d=Math.max(2.45*size,1.85/R.aspect);
      const camera={target,up,pos:v.add(target,[0,.41*d,.91*d])};
      R.setCamera(camera.pos,target,up,34);
      const [x,y]=project(camera,34,R.aspect,v.add(stone,[0,.035,0]));
      const diameter=Math.max(68,innerHeight*.46/d);
      Object.assign(button.style,{left:x*100+'%',top:y*100+'%',width:diameter+'px',height:diameter+'px'});
      return face==='surprised'?'What a surprise.':face==='delighted'?'A delighted smile.':hint;
    }
  };
}
