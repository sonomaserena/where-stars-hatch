// How she moves. Every pose is a list of small turns (x, y, z in radians) and shifts for named bones, so poses can be mixed.
const S=Math.sin,C=Math.cos,PI2=Math.PI*2;
const ez=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*x*(x*(6*x-15)+10)};
export const LOOK=5,YAW=44*Math.PI/180;
export const turn=t=>{t=((t%LOOK)+LOOK)%LOOK;return -1+2*ez(.33,1.10,t)-2*ez(3.46,4.12,t)};
const blinkAt=t=>{t=((t%LOOK)+LOOK)%LOOK;const b=(a,c,d,e)=>Math.min(ez(a,c,t),1-ez(d,e,t));return Math.max(b(.57,.67,.79,.89),b(3.67,3.76,3.87,3.97))};
const lag=(t,tau,n=22)=>{let s=0,w=0;for(let i=0;i<n;i++){const d=i/n*tau*4,k=Math.exp(-d/tau);s+=turn(t-d)*k;w+=k}return s/w};
const frills=(p,f)=>{for(const[sd,m]of[['L',1],['R',-1]])for(let i=1;i<4;i++){const[a,b]=f(i,m);p[`frill${i}.${sd}`]={r:[a[0],a[1]*m,a[2]*m]};p[`frill${i}Tip.${sd}`]={r:[b[0],b[1]*m,b[2]*m]}}};
// sitting, looking from side to side (the turn from the clip)
export function look(t){const y=turn(t),yb=turn(t-.035),v=(turn(t+.03)-turn(t-.03))/.06,l=lag(t,.10),l2=lag(t,.17),tl=lag(t,.42),br=S(t*PI2/2.5),p={yaw:yb*YAW,eyes:1-blinkAt(t),smile:1};
  p.root={r:[0,0,0]};p.chest={s:[1+br*.006,1+br*.008,1+br*.008]};p.head={r:[Math.abs(v)*.010,(y-yb)*YAW,S(t*PI2/5+.6)*.012-v*.010-lag(t,.16)*.085],t:[0,br*.008-Math.abs(v)*.004,0]};
  frills(p,(i,m)=>[[0,(y-l)*YAW*.24*m+S(t*PI2/2.5+i*.8+m)*.022,S(t*PI2/2.5+i*1.3+m*.7)*.022+Math.abs(v)*.012],[0,(y-l2)*YAW*.34*m,S(t*PI2/2.5+i*1.3-.6)*.03]]);
  const w=(tl-y)*YAW*1.05+br*.05-y*.06;p.tail1={r:[0,w*.45,0]};p.tail2={r:[0,w*.3+S(t*PI2/2.5-.5)*.04,0]};p.tail3={r:[0,w*.25+S(t*PI2/2.5-1)*.06,0]};p.tail4={r:[S(t*PI2/2.5-1.4)*.05,S(t*PI2/2.5-1.4)*.08,0]};return p}
// a small rolling waddle on four stubby legs; ph is how many steps in
export const STEP=.74;
export function walk(ph,t){const a=ph*PI2,s=S(a),c=C(a),up=Math.abs(C(a)),p={yaw:0,eyes:((t*.31)%1)<.035?0:1,smile:1};
  p.hips={r:[.03,s*.10,s*.085],t:[s*-.025,.055+up*.040,0]};p.chest={r:[.10,-s*.17,-s*.05],t:[0,.0,.02]};p.head={r:[-.10+S(a*2+.6)*.035,s*.07,-s*.095+S(a+.5)*.02],t:[0,S(a*2-.5)*.014,.02]};
  const leg=(k,b,pw,sw,lf,dn)=>{p[b]={r:[-k.s*sw,0,0]};p[pw]={r:[k.s*sw*.75-Math.max(0,k.c)*.25,0,0],t:[0,Math.max(0,k.c)*lf-dn,0]}};
  const A={s,c},B={s:-s,c:-c};leg(A,'frontUpr.L','frontPaw.L',.46,.12,.045);leg(B,'frontUpr.R','frontPaw.R',.46,.12,.045);leg(B,'hindUpr.L','hindFoot.L',.34,.10,.05);leg(A,'hindUpr.R','hindFoot.R',.34,.10,.05);
  frills(p,(i,m)=>[[0,S(a-.7+i*.25)*.05+.07,S(a*2-.8-i*.3)*.07],[0,S(a-1.3)*.07+.08,S(a*2-1.6-i*.3)*.12]]);
  p.tail1={r:[.05,-s*.20,0]};p.tail2={r:[0,S(a-.7)*-.24,0]};p.tail3={r:[0,S(a-1.4)*-.28,0]};p.tail4={r:[-.05,S(a-2.1)*-.30,0]};return p}
// flopped down with her chin on the ground and her tail tucked round
export function nap(t){const b=S(t*PI2/3.8),p={yaw:-1.62,eyes:0,smile:-1};
  p.hips={r:[.02,0,.02],t:[0,b*.004,0],s:[1.04+b*.010,.97+b*.022,1.02]};p.chest={r:[.34,.12,0],t:[0,-.10,.04],s:[1+b*.012,1+b*.016,1]};
  p.head={r:[-.30,1.02,-.10+b*.006],t:[.16,-.60+b*.010,.30]};
  frills(p,(i,m)=>[[0,m>0?.42:.10,(m>0?.10:-.12)+(i-1)*.05+b*.014],[0,m>0?.25:.10,-.10+b*.02]]);
  p.tail1={r:[0,-1.05,0],t:[.12,-.04,.08]};p.tail2={r:[0,-.75,0]};p.tail3={r:[0,-.55,0]};p.tail4={r:[0,-.45+b*.03,0]};return p}
// a pat: a happy little shimmy; k runs 0 to 1
export function wiggle(k){const e=S(Math.PI*Math.min(1,k)),s=S(k*PI2*3)*e,p={};p.hips={r:[0,0,s*.09],t:[0,Math.abs(s)*.03,0]};p.chest={r:[-.05*e,0,-s*.06]};p.head={r:[-.08*e,0,-s*.10]};
  frills(p,(i,m)=>[[0,-.10*e,.16*e+S(k*PI2*3-.6-i*.3)*e*.12*m],[0,-.10*e,.18*e+S(k*PI2*3-1.2)*e*.18*m]]);p.tail1={r:[.10*e,s*.35,0]};p.tail2={r:[.1*e,s*.35,0]};p.tail3={r:[0,s*.3,0]};p.eyes=e;return p}
// mix two poses, and add one on top
const Z=[0,0,0],O=[1,1,1],mx=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
export function mix(a,b,k){if(k<=0)return a;if(k>=1)return b;const o={yaw:a.yaw+(b.yaw-a.yaw)*k,eyes:a.eyes+(b.eyes-a.eyes)*k,smile:k<.5?a.smile:b.smile};
  for(const n of new Set([...Object.keys(a),...Object.keys(b)])){if(typeof(a[n]??b[n])!=='object')continue;const p=a[n]||{},q=b[n]||{};o[n]={r:mx(p.r||Z,q.r||Z,k),t:mx(p.t||Z,q.t||Z,k),s:mx(p.s||O,q.s||O,k)}}return o}
export function plus(a,b){for(const n in b){if(n==='eyes'){a.eyes*=1-b.eyes;if(b.eyes>.3)a.smile=1;continue}const p=a[n]||{},q=b[n],P=p.r||Z,T=p.t||Z;a[n]={r:P.map((v,i)=>v+(q.r?.[i]||0)),t:T.map((v,i)=>v+(q.t?.[i]||0)),s:p.s||O}}return a}
