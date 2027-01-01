// Do her paws stay put on the page's ring of hops, turn and all? node slide.mjs   Prints how far each planted paw wanders in the world over two hops.
import {HOP,LIFT,CATCH,STRIDE,HOPS} from './pose.js';import {pose} from './skin.mjs';
const RAD=1.25,DT=1/60,paws=['frontPaw.L','frontPaw.R','hindFoot.L','hindFoot.R'],pin={},slid=Object.fromEntries(paws.map(p=>[p,0]));let x=0,z=0,a=0,went=0,spun=0;
for(let t=0;t<2*HOP;t+=DT){const far=HOPS(t/HOP),d=far-went;went=far;const q=t/HOP,n=Math.floor(q),v=Math.min(1,Math.max(0,((q-n)*HOP-LIFT)/(CATCH-LIFT))),g=(n+v*v*(3-2*v))*STRIDE/RAD;a+=g-spun;spun=g;x+=Math.sin(a)*d;z+=Math.cos(a)*d;
  const f=pose('short','hop',t),u=t%HOP;for(const p of paws){const b=f.bones[p],m=[b[3],b[7],b[11]],w=[x+m[0]*Math.cos(a)+m[2]*Math.sin(a),z-m[0]*Math.sin(a)+m[2]*Math.cos(a)],down=p[0]==='f'?(u<.23||u>CATCH+.005):(u<LIFT-.09||u>.975);if(!down){pin[p]=null;continue}if(!pin[p])pin[p]=w;slid[p]=Math.max(slid[p],Math.hypot(w[0]-pin[p][0],w[1]-pin[p][1]))}}
console.log(Object.entries(slid).map(([k,v])=>k+' '+v.toFixed(3)).join('  '));
