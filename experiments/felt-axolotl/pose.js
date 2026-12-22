// How she moves. Every pose is a list of small turns (x, y, z in radians), shifts and stretches for named bones, so poses
// can be mixed. f is her face, 19 numbers: each eye [lid down, cheek up, slant, brow, size], her own left first; the mouth
// [open, wide, curve (1 smile, -1 frown), o, wobble, sideways, tall]; extra blush; and a one-sided smirk.
const S=Math.sin,C=Math.cos,PI2=Math.PI*2,cl=x=>Math.min(1,Math.max(0,x));
const ez=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*x*(x*(6*x-15)+10)},bell=(a,b,c,x)=>Math.min(ez(a,b,x),1-ez(b,c,x));
export const LOOK=5,YAW=44*Math.PI/180,NF=19;
const eye=(lid=0,cheek=0,slant=0,brow=0,size=1)=>[lid,cheek,slant,brow,size],mouth=({open=0,wide=1,curve=1,o=0,wob=0,x=0,tall=0}={})=>[open,wide,curve,o,wob,x,tall];
const face=(l,r,m,blush=0,smirk=0)=>[...l,...(r||l),...m,blush,smirk];
export const CALM=face(eye(),null,mouth());const ASLEEP=face(eye(1),null,mouth()),GLEE=face(eye(0,1),null,mouth({open:.55,wide:1.45}),.35);
const blink=(f,k)=>{f=f.slice();for(const o of[0,5])if(f[o]<.25&&f[o+1]<.4)f[o+1]+=(1-f[o+1])*k;return f};   // her blinks curve up, as you liked them
export const turn=t=>{t=((t%LOOK)+LOOK)%LOOK;return -1+2*ez(.33,1.10,t)-2*ez(3.46,4.12,t)};
const blinkAt=t=>{t=((t%LOOK)+LOOK)%LOOK;const b=(a,c,d,e)=>Math.min(ez(a,c,t),1-ez(d,e,t));return Math.max(b(.57,.67,.79,.89),b(3.67,3.76,3.87,3.97))};
const lag=(t,tau,n=22)=>{let s=0,w=0;for(let i=0;i<n;i++){const d=i/n*tau*4,k=Math.exp(-d/tau);s+=turn(t-d)*k;w+=k}return s/w};
// f(i, side) gives a frill's [root, tip] turns; z lifts it, y swings it back
const frills=(p,f)=>{for(const[sd,m]of[['L',1],['R',-1]])for(let i=1;i<4;i++){const[a,b]=f(i,m);p[`frill${i}.${sd}`]={r:[a[0],a[1]*m,a[2]*m]};p[`frill${i}Tip.${sd}`]={r:[b[0],b[1]*m,b[2]*m]}}};
const DOWN=[[1.05,.50],[.88,.42],[.62,.30]],FAN=[[.30,.12],[.14,.06],[-.10,-.05]];
const hold=(up,i)=>{const T=up<0?DOWN:FAN,k=Math.abs(up)*(up<0?-1:1);return[T[i-1][0]*k,T[i-1][1]*k]};   // up: 1 fanned wide, -1 hanging down
const ripple=(t,i,m)=>[S(t*PI2/2.5+i*1.3+m*.7)*.022,S(t*PI2/2.5+i*1.3-.6)*.03];
// sitting, looking from side to side (the turn from the clip)
export function look(t){const y=turn(t),yb=turn(t-.035),v=(turn(t+.03)-turn(t-.03))/.06,l=lag(t,.10),l2=lag(t,.17),tl=lag(t,.42),br=S(t*PI2/2.5),p={yaw:yb*YAW,air:0,f:blink(CALM,blinkAt(t))};
  p.root={r:[0,0,0]};p.chest={s:[1+br*.006,1+br*.008,1+br*.008]};p.head={r:[Math.abs(v)*.010,(y-yb)*YAW,S(t*PI2/5+.6)*.012-v*.010-lag(t,.16)*.085],t:[0,br*.008-Math.abs(v)*.004,0]};
  frills(p,(i,m)=>[[0,(y-l)*YAW*.24*m+S(t*PI2/2.5+i*.8+m)*.022,S(t*PI2/2.5+i*1.3+m*.7)*.022+Math.abs(v)*.012],[0,(y-l2)*YAW*.34*m,S(t*PI2/2.5+i*1.3-.6)*.03]]);
  const w=(tl-y)*YAW*1.05+br*.05-y*.06;p.tail1={r:[0,w*.45,0]};p.tail2={r:[0,w*.3+S(t*PI2/2.5-.5)*.04,0]};p.tail3={r:[0,w*.25+S(t*PI2/2.5-1)*.06,0]};p.tail4={r:[S(t*PI2/2.5-1.4)*.05,S(t*PI2/2.5-1.4)*.08,0]};return p}
// sitting still and facing front: what the faces and the playful moves start from
export function rest(t){const br=S(t*PI2/2.5),p={yaw:0,air:0,f:CALM,chest:{s:[1+br*.006,1+br*.008,1+br*.008]},head:{r:[0,0,S(t*PI2/5)*.012],t:[0,br*.008,0]}};frills(p,(i,m)=>{const[a,b]=ripple(t,i,m);return[[0,0,a],[0,0,b]]});tails(p,k=>[0,S(t*PI2/2.5-k*.5)*.05,0]);return p}
const tails=(p,f)=>{for(let k=0;k<4;k++)p['tail'+(k+1)]={r:f(k)}};
// a small rolling waddle on four stubby legs; ph is how many steps in
export const STEP=.74;
export function walk(ph,t){const a=ph*PI2,s=S(a),c=C(a),up=Math.abs(C(a)),p={yaw:0,air:0,f:blink(CALM,((t*.31)%1)<.035?1:0)};
  p.hips={r:[.03,s*.10,s*.085],t:[s*-.025,.055+up*.040,0]};p.chest={r:[.10,-s*.17,-s*.05],t:[0,.0,.02]};p.head={r:[-.10+S(a*2+.6)*.035,s*.07,-s*.095+S(a+.5)*.02],t:[0,S(a*2-.5)*.014,.02]};
  const leg=(k,b,pw,sw,lf,dn)=>{p[b]={r:[-k.s*sw,0,0]};p[pw]={r:[k.s*sw*.75-Math.max(0,k.c)*.25,0,0],t:[0,Math.max(0,k.c)*lf-dn,0]}};
  const A={s,c},B={s:-s,c:-c};leg(A,'frontUpr.L','frontPaw.L',.46,.12,.045);leg(B,'frontUpr.R','frontPaw.R',.46,.12,.045);leg(B,'hindUpr.L','hindFoot.L',.34,.10,.05);leg(A,'hindUpr.R','hindFoot.R',.34,.10,.05);
  frills(p,(i,m)=>[[0,S(a-.7+i*.25)*.05+.07,S(a*2-.8-i*.3)*.07],[0,S(a-1.3)*.07+.08,S(a*2-1.6-i*.3)*.12]]);
  p.tail1={r:[.05,-s*.20,0]};p.tail2={r:[0,S(a-.7)*-.24,0]};p.tail3={r:[0,S(a-1.4)*-.28,0]};p.tail4={r:[-.05,S(a-2.1)*-.30,0]};return p}
// flopped down with her chin on the ground and her tail tucked round
export function nap(t){const b=S(t*PI2/3.8),p={yaw:-1.62,air:0,f:ASLEEP};
  p.hips={r:[.02,0,.02],t:[0,b*.004,0],s:[1.04+b*.010,.97+b*.022,1.02]};p.chest={r:[.34,.12,0],t:[0,-.10,.04],s:[1+b*.012,1+b*.016,1]};
  p.head={r:[-.30,1.02,-.10+b*.006],t:[.16,-.60+b*.010,.30]};
  frills(p,(i,m)=>[[0,m>0?.42:.10,(m>0?.10:-.12)+(i-1)*.05+b*.014],[0,m>0?.25:.10,-.10+b*.02]]);
  p.tail1={r:[0,-1.05,0],t:[.12,-.04,.08]};p.tail2={r:[0,-.75,0]};p.tail3={r:[0,-.55,0]};p.tail4={r:[0,-.45+b*.03,0]};return p}
// ---- a happy hop on the spot, from the clip: her frills and tail press down as she rises, fly up as she falls, and settle ----
const HOP=.62,OFF=.13,ON=.49,GAP=.95;export const HOPS=3*HOP+GAP;
const flight=u=>{const a=(u-OFF)/(ON-OFF);return a>0&&a<1?[4*a*(1-a),1-2*a]:[0,0]};   // how high, and how fast (1 going up, -1 coming down)
export function hop(t){t=((t%HOPS)+HOPS)%HOPS;const going=t<3*HOP,u=going?t%HOP:HOP,p=rest(t),[air]=going?flight(u):[0];
  const drag=lagT=>{let v=0;for(let j=0;j<6;j++){const q=t-lagT-j*.022;if(q>0&&q<3*HOP)v+=flight(q%HOP)[1]/6}return v},late=t-3*HOP+HOP-ON,ring=late>0?S(late*17)*Math.exp(-late*5.5)*.30:0;
  const crouch=going?Math.max(bell(0,.07,OFF+.05,u),bell(ON-.02,.55,HOP+.02,u)*.9):0,land=!going?Math.max(0,1-(t-3*HOP)*7)*.5:0,c=crouch+land,d=drag(.02),d2=drag(.075);
  p.air=air;p.hips={r:[-air*.10,0,0],t:[0,air*.62-c*.05,0],s:[1+c*.05,1-c*.10+air*.04,1+c*.03]};p.chest={r:[c*.06-air*.08,0,0]};p.head={r:[c*.07-air*.05,0,S(t*PI2/HOPS)*.05],t:[0,-c*.05,0]};
  for(const[s,m]of[['L',1],['R',-1]]){p['frontUpr.'+s]={r:[-air*.55,0,m*air*1.05],t:[0,air*.04,air*.05]};p['frontPaw.'+s]={r:[air*.25,0,0]};p['hindUpr.'+s]={r:[air*.40,0,m*air*.16],t:[0,-air*.03,0]};p['hindFoot.'+s]={r:[air*.45,0,0]}}
  frills(p,i=>[[0,0,-d*.62-ring*.6],[0,0,-d2*.80-ring]]);tails(p,k=>[-(k<2?d:d2)*(.24+.07*k)-ring*.25,0,0]);p.f=mixF(CALM,GLEE,going?ez(0,.12,t):1-ez(.35,.85,t-3*HOP));return p}
// ---- the happy wiggle, from the clip: a slow rock from side to side, lifting the paw on the light side ----
export function rock(t){const a=t*PI2/1.4,s=S(a),l=S(a-.55),l2=S(a-1.05),p=rest(t);
  p.hips={r:[0,0,s*.12],t:[-s*.05,Math.abs(s)*.03,0]};p.chest={r:[-.04,0,s*.04]};p.head={r:[-.03,s*.05,s*.10+l*.05],t:[0,Math.abs(C(a))*-.012,0]};
  for(const[n,m]of[['L',1],['R',-1]]){const k=cl(s*m);p['frontUpr.'+n]={r:[-.55*k,0,m*.85*k],t:[0,.03*k,.05*k]};p['frontPaw.'+n]={r:[.30*k,0,0]}}
  frills(p,(i,m)=>{const[f,g]=hold(.45,i);return[[0,0,f-(l*m)*.11],[0,0,g-(l2*m)*.17]]});tails(p,k=>[0,-S(a-.4-k*.5)*(.16+.04*k),0]);p.f=face(eye(0,1),null,mouth({open:.42,wide:1.35}),.35);return p}
// ---- a sleepy stretch: paws up by her cheeks, a big yawn, then down again ----
export const STRETCH=4.2;
export function stretch(t){const k=Math.min(ez(.25,1.25,t),1-ez(2.7,3.6,t)),y=Math.min(ez(.35,1.1,t),1-ez(2.5,3.1,t)),sh=S(t*17)*.010*k,p=rest(t);
  p.hips={t:[0,k*.02,0],s:[1-.02*k,1+.05*k,1]};p.chest={r:[-.14*k,0,0],t:[0,.05*k,0]};p.head={r:[-.13*k,0,.03*k+sh],t:[0,.07*k,-.04*k]};
  for(const[n,m]of[['L',1],['R',-1]]){p['frontUpr.'+n]={r:[-.10*k,0,m*(2.36*k+sh)],t:[m*.10*k,.04*k,.10*k],s:[1-.06*k,1+.60*k,1+.10*k]};p['frontPaw.'+n]={r:[-.55*k,0,m*.10*k]}}
  const d=bell(0,.35,1.3,t);frills(p,i=>{const a=hold(-1,i),b=hold(1,i);return[[0,0,a[0]*d*.8+b[0]*k],[0,0,a[1]*d*.8+b[1]*k]]});tails(p,j=>[k*.06,sh*3,0]);
  p.f=mixF(CALM,face(eye(),null,mouth({o:1,tall:1}),.15),y);p.f[1]=p.f[6]=Math.min(ez(.30,.48,t),1-ez(2.95,3.15,t));return p}
// ---- the sheet's faces (CH-07). r: her head's turn; up: her frills, 1 fanned to -1 hanging, or one number a side ----
const M=(f,r,up=0,x={})=>({f,r,up:Array.isArray(up)?up:[up,up],...x});
const PAW={'frontUpr.R':{r:[-1.12,-.10,0],t:[-.04,.05,.36],s:[1,1.30,1.45]},'frontPaw.R':{r:[.35,0,0]}};   // one paw to her cheek
export const MOODS={
  happy:M(face(eye(),null,mouth({open:.40,wide:1.40})),[-.03,0,0],.45),
  delighted:M(face(eye(0,1),null,mouth({open:1,wide:1.80}),.45),[-.08,0,.03],1,{burst:1}),
  curious:M(face(eye(0,0,0,0,1.03),null,mouth()),[.02,0,-.34],[.10,.55]),
  sleepy:M(face(eye(1),null,mouth({wide:1.05})),[.13,0,.02],-1,{t:[0,-.05,.02]}),
  surprised:M(face(eye(0,0,0,0,1.08),null,mouth({o:1})),[-.05,0,0],.8,{t:[0,.03,-.03],start:1}),
  content:M(face(eye(0,1),null,mouth({wide:1.15}),.20),[.02,0,.04],.15),
  affectionate:M(face(eye(.30,0,-.20,.85),null,mouth({wide:1.25}),.70),[.05,0,-.20],-.12),
  mischievous:M(face(eye(),eye(0,1),mouth({x:.05}),.15,1),[.01,0,.10],[.55,-.15]),
  determined:M(face(eye(.28,0,.40,1,.99),null,mouth({wide:1.10})),[.09,0,0],-.20,{t:[0,-.01,.05]}),
  bashful:M(face(eye(.44,0,-.24,.9),null,mouth({wide:1.10,x:.03}),1),[.17,.14,.14],-.55,{t:[0,-.04,.02],x:PAW}),
  confused:M(face(eye(0,0,0,0,1.02),null,mouth({wob:1,x:-.05})),[.02,0,-.30],[-.45,.45]),
  proud:M(face(eye(.52,0,-.03,.85),null,mouth({wide:1.30}),.15),[-.15,0,0],.55,{t:[0,.03,-.02],chest:{r:[-.10,0,0],s:[1.04,1.03,1.05]}}),
  pouty:M(face(eye(.44,0,-.10,.85),null,mouth({curve:-1}),.30),[.15,0,0],-.90,{t:[0,-.04,.02]})};
export function mood(n,t,age=9){const m=MOODS[n],p=rest(t),spring=age<1.6?S((age-.16)*13)*Math.exp(-(age-.16)*4.5)*.45*(age>.16?1:0):0;p.f=blink(m.f,blinkAt(t+1.3));
  if(m.chest)p.chest=m.chest;p.head={r:m.r.map((v,i)=>v+p.head.r[i]),t:(m.t||[0,0,0]).map((v,i)=>v+p.head.t[i])};Object.assign(p,m.x);
  const tuck=m.burst?bell(0,.08,.24,age):0,b=m.burst?Math.abs(S(t*PI2*.95))*.045:m.start?bell(0,.10,.34,age)*.10:0;if(b)p.hips={t:[0,b,0],s:[1,1+b*.5,1]};   // delight: they tuck in, then spring wide
  frills(p,(i,s)=>{const u=m.up[s>0?0:1],[f,g]=hold(u,i),[a,c]=ripple(t,i,s),q=m.burst||m.start?spring:0,D=hold(-1,i);return[[0,tuck*.25,f*(1-tuck)+D[0]*tuck*.6+a+q*.35],[0,tuck*.25,g*(1-tuck)+D[1]*tuck*.6+c+q*.6]]});
  tails(p,k=>[m.start?bell(0,.16,.7,age)*.16:0,m.burst?S(t*PI2*.95-k*.6)*.13:S(t*PI2/2.5-k*.5)*.05,0]);return p}
// a pat: a happy little shimmy; k runs 0 to 1
export function wiggle(k){const e=S(Math.PI*cl(k)),s=S(k*PI2*3)*e,p={joy:e};p.hips={r:[0,0,s*.09],t:[0,Math.abs(s)*.03,0]};p.chest={r:[-.05*e,0,-s*.06]};p.head={r:[-.08*e,0,-s*.10]};
  frills(p,(i,m)=>[[0,-.10*e,.16*e+S(k*PI2*3-.6-i*.3)*e*.12*m],[0,-.10*e,.18*e+S(k*PI2*3-1.2)*e*.18*m]]);p.tail1={r:[.10*e,s*.35,0]};p.tail2={r:[.1*e,s*.35,0]};p.tail3={r:[0,s*.3,0]};return p}
// mix two poses, and add one on top
const mixF=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),Z=[0,0,0],O=[1,1,1],skip=n=>n==='f'||n==='yaw'||n==='air'||n==='joy';
export function mix(a,b,k){if(k<=0)return a;if(k>=1)return b;const o={yaw:a.yaw+(b.yaw-a.yaw)*k,air:a.air+(b.air-a.air)*k,f:mixF(a.f,b.f,k)};
  for(const n of new Set([...Object.keys(a),...Object.keys(b)])){if(skip(n))continue;const p=a[n]||{},q=b[n]||{};o[n]={r:mixF(p.r||Z,q.r||Z,k),t:mixF(p.t||Z,q.t||Z,k),s:mixF(p.s||O,q.s||O,k)}}return o}
export function plus(a,b){if(b.joy)a.f=mixF(a.f,GLEE,cl(b.joy*2.2));for(const n in b){if(skip(n))continue;const p=a[n]||{},q=b[n];a[n]={r:(p.r||Z).map((v,i)=>v+(q.r?.[i]||0)),t:(p.t||Z).map((v,i)=>v+(q.t?.[i]||0)),s:p.s||O}}return a}
