import {readFileSync} from 'node:fs';
import {modelFor, prepareCreature, creaturePose} from '../src/core/creatures.js';
import {joints,placed} from '../src/core/budling-bear.js';
import {v} from '../src/core/math.js';
import {buildDecor, COTTAGE, dist} from '../src/core/world.js';
import {createGame} from '../src/core/game.js';
import {tryoutGarden, cleanChoices} from '../src/core/tryout.js';

// From game/, node tools/measure-walk.mjs [--route]. Compare identical gait
// inputs or replay the cottage exit. One fixed sole vertex per paw, not IK.
const route = process.argv.includes('--route');
if (route) buildDecor();
console.log('rig motion width floor fore-aft mean-slip samples pins buds arc speed-error contact-frames');

for(const family of ['bunny','fox','bear','axolotl']) for(const stage of ['hatchling','budling']){
 const {spec,key}=modelFor(family,stage);
 const model=prepareCreature(new Uint8Array(readFileSync('../assets/'+stage+'s/'+spec.file)),family,null,stage);
 const {bones,coat:c}=model.felt();
 const skin=(J,i)=>{
   let p=[0,0,0];
   for(let a=i*4;a<i*4+4;a++) if(c.wgt[a]){
     const b=c.jnt[a],q=v.sub(c.pos.subarray(i*3,i*3+3),bones[b].rest);
     p=v.add(p,v.mul(placed(J[b],q),c.wgt[a]/255));
   }
   return v.mul(p,model.scale);
 };
 for(const reduced of [false,true]){
   const trail={root:0,tip:0,tail:0,tailTip:0,eyes:1},pads=new Map();
   let left=Infinity,right=-Infinity,min=Infinity,max=-Infinity,last=new Map(),drift=0,count=0;
   const g = route && createGame({...tryoutGarden(cleanChoices({family,age:stage,evening:'pause'})),reducedMotion:reduced});
   if (g) g.comeOut(true);
   const h = g && g.debug.hatch, end = COTTAGE.at(0,12);
   let arc=0, mismatch=0, contact='';
   for(let frame=0;frame<=(route?430:120);frame++){
     const before=h && h.w.n;
     if (g && frame) g.update(1/60,dist(g.player.w.n,end)>.35?{dir:v.sub(end,g.player.w.n)}:{});
     const t=frame/60,speed=route?h.speed:frame>10&&frame<=100?1.4:0;
     const step=route?dist(before,h.w.n):speed/60;
     arc+=step;
     mismatch+=Math.abs(step-speed/60);
     const J=joints(bones,creaturePose(spec.bones,{t,trail,reduced,speed,moving:speed>.05,eyes:1,ears:[0,0],wiggle:0,tail:'short'}));
     if(!frame) for(let i=0;i<c.pos.length/3;i++){
       const p=skin(J,i),name=bones[c.jnt[4*i]].name;
       left=Math.min(left,p[0]);right=Math.max(right,p[0]);
       if(/Paw|Foot/.test(name)&&(!pads.has(name)||pads.get(name).y>p[1]))pads.set(name,{i,y:p[1]});
     }
     for(const [name,{i}] of pads){
       const p=skin(J,i),q=last.get(name);
       p[1]+=model.floor;
       if(name==='frontPaw.L'&&speed){min=Math.min(min,p[2]);max=Math.max(max,p[2]);}
       // Approximate a level walker on the sphere. Subtract the stock bounce
       // on rigs that supply their own hop, as in main.js.
       const foot = route && v.add(v.mul(h.w.n,15+h.lift+p[1]-(spec.bones.hops&&!reduced?g.frame.hatchling.bounce||0:0)),
         v.add(v.mul(h.w.f,p[2]),v.mul(v.cross(h.w.n,h.w.f),p[0])));
       const world = route ? foot : null;
       if (name==='frontPaw.L' && p[1]<.018 && (!q || q.y>=.018)) contact+=frame+',';
       // Compare the same narrow speed band on the two routes.
       if(Math.abs(speed-1.4)<.15&&q&&Math.max(q.y,p[1])<.018){
         drift+=route?v.len(v.sub(world,q.world)):Math.abs(p[2]-q.z+step);
         count++;
       }
       last.set(name,{world,y:p[1],z:p[2]});
     }
   }
   console.log(key,reduced?'reduced':'normal',...[right-left,Math.min(...[...pads.values()].map(p=>p.y))+model.floor,max-min,drift/count].map(x=>x.toFixed(4)),count,model.pins?.length,model.buds?.length,arc.toFixed(3),mismatch.toFixed(4),contact);
 }
}
