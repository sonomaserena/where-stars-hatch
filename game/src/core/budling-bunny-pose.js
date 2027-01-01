// How the Bunny Budling moves (CH-28, 2.12). Everything from here to "joining them to the garden" is the studio page's own (experiments/bunny-budling/pose.js),
// number for number; budling-bunny.test.js holds the two together. What was made for the garden is a hop that can go at any speed, or stay on one spot.
// A pose is a list of small turns (x, y, z in radians), shifts and stretches for named bones; w is a turn about x made before the others. Paws are set down by where
// they belong and the leg turns to reach them, so a planted paw stays planted.
// Ears: each has four bends, root to tip. A pose only says what an ear does of its own accord: lo[side] = [back, out, turned, folded]. finish() then lets both hang as
// wool hangs, whatever way her head is tipped, keeps them off her cheeks, and lays them along the ground when they reach it. It's called once, last of all.
// f is her face, the Budlings' 24 numbers; the five for brows and tongue are kept, though she hasn't got them. bud is how far each folded bud lifts, and fold how far both are laid back.
import { smooth } from './math.js';

const S=Math.sin,C=Math.cos,PI=Math.PI,PI2=PI*2,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),Z=[0,0,0],O=[1,1,1];
const ez=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*x*(x*(6*x-15)+10)},bell=(a,b,c,x)=>Math.min(ez(a,b,x),1-ez(b,c,x)),hold=(a,b,c,d,x)=>Math.min(ez(a,b,x),1-ez(c,d,x)),mod=(a,b)=>((a%b)+b)%b,lerp=(a,b,k)=>a+(b-a)*k;
export const NF=24;
const eye=(lid=0,cheek=0,slant=0,line=0,size=1)=>[lid,cheek,slant,line,size],mouth=({open=0,wide=1,curve=1,o=0,wob=0,x=0,tall=0}={})=>[open,wide,curve,o,wob,x,tall];
const face=(l,r,m,{blush=0,smirk=0,brow=[0,0],browR=brow,tongue=0}={})=>[...l,...(r||l),...m,blush,smirk,...brow,...browR,tongue];
export const CALM=face(eye(),null,mouth());
const ASLEEP=face(eye(1),null,mouth({wide:.80})),GLEE=face(eye(0,1),null,mouth({open:.70,wide:1}),{blush:.35});
const mixF=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),blink=(f,k)=>{f=f.slice();for(const o of[0,5])if(f[o+1]<.4)f[o]+=(1-f[o])*k;return f};
// ---- turns ----
const qm=([a,b,c,d],[e,f,g,h])=>[d*e+a*h+b*g-c*f,d*f-a*g+b*h+c*e,d*g+a*f-b*e+c*h,d*h-a*e-b*f-c*g],qi=([a,b,c,d])=>[-a,-b,-c,d];
const qa=(x,y,z,a)=>{const l=Math.hypot(x,y,z)||1,s=S(a/2)/l;return[x*s,y*s,z*s,C(a/2)]},qe=([x,y,z])=>qm(qm(qa(0,1,0,y),qa(1,0,0,x)),qa(0,0,1,z)),qo=o=>o?.w?qm(qa(1,0,0,o.w),qe(o.r||Z)):qe(o?.r||Z);
const qv=(q,v)=>{const r=qm(qm(q,[...v,0]),qi(q));return[r[0],r[1],r[2]]},qt=(a,b)=>{const d=Math.hypot(...a)*Math.hypot(...b),q=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0],d+a[0]*b[0]+a[1]*b[1]+a[2]*b[2]],l=Math.hypot(...q);return q.map(v=>v/l)};
const eq=([x,y,z,w])=>[Math.asin(cl(-(2*(y*z-w*x)),-1,1)),Math.atan2(2*(x*z+w*y),1-2*(x*x+y*y)),Math.atan2(2*(x*y+w*z),1-2*(x*x+z*z))];
const slerp=(a,b,k)=>{let d=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3];if(d<0){b=b.map(v=>-v);d=-d}if(d>.9995){const q=mixF(a,b,k),l=Math.hypot(...q);return q.map(v=>v/l)}const h=Math.acos(d),s=S(h);return a.map((v,i)=>(v*S((1-k)*h)+b[i]*S(k*h))/s)};
// ---- where her bones are ----
const RIG={'root':{at:[0,0,0],rest:[0,0,0],par:null},'hips':{at:[0,0.42,-0.35],rest:[0,0.42,-0.35],par:'root'},'chest':{at:[0,0.52,0.37],rest:[0,0.94,0.02],par:'hips'},'head':{at:[0,0.46,0.06],rest:[0,1.4,0.08],par:'chest'},'nose':{at:[0,0.665,1.37037],rest:[0,2.065,1.45037],par:'head'},'tail1':{at:[0,0.06,-0.35],rest:[0,0.48,-0.7],par:'hips'},'tail2':{at:[0,-0.025,-0.37],rest:[0,0.455,-1.07],par:'tail1'},'frontUpr.L':{at:[0.46,0.12,0.24],rest:[0.46,1.06,0.26],par:'chest'},'frontPaw.L':{at:[-0.12,-0.66,0.67],rest:[0.34,0.4,0.93],par:'frontUpr.L'},'hindUpr.L':{at:[0.62,0.13,0.1],rest:[0.62,0.55,-0.25],par:'hips'},'hindFoot.L':{at:[0.14,-0.35,0.47],rest:[0.76,0.2,0.22],par:'hindUpr.L'},'ear1.L':{at:[0.490101,1.392343,0.029175],rest:[0.490101,2.792343,0.109175],par:'head'},'ear2.L':{at:[0.561974,-0.454825,-0.024438],rest:[1.052075,2.337518,0.084737],par:'ear1.L'},'ear3.L':{at:[0.320163,-0.69003,-0.037038],rest:[1.372238,1.647488,0.047699],par:'ear2.L'},'ear4.L':{at:[0.194426,-0.568993,-0.033922],rest:[1.566664,1.078495,0.013777],par:'ear3.L'},'frontUpr.R':{at:[-0.46,0.12,0.24],rest:[-0.46,1.06,0.26],par:'chest'},'frontPaw.R':{at:[0.12,-0.66,0.67],rest:[-0.34,0.4,0.93],par:'frontUpr.R'},'hindUpr.R':{at:[-0.62,0.13,0.1],rest:[-0.62,0.55,-0.25],par:'hips'},'hindFoot.R':{at:[-0.14,-0.35,0.47],rest:[-0.76,0.2,0.22],par:'hindUpr.R'},'ear1.R':{at:[-0.490101,1.392343,0.029175],rest:[-0.490101,2.792343,0.109175],par:'head'},'ear2.R':{at:[-0.561974,-0.454825,-0.024438],rest:[-1.052075,2.337518,0.084737],par:'ear1.R'},'ear3.R':{at:[-0.320163,-0.69003,-0.037038],rest:[-1.372238,1.647488,0.047699],par:'ear2.R'},'ear4.R':{at:[-0.194426,-0.568993,-0.033922],rest:[-1.566664,1.078495,0.013777],par:'ear3.R'}};
const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,b)=>a.map((v,i)=>v*b[i]);
const fk=(p,n)=>{if(!n)return{x:Z,q:[0,0,0,1],s:O};const b=RIG[n],o=p[n]||{},P=fk(p,b.par),at=add(b.at,o.t||Z);return{x:add(P.x,qv(P.q,mul(at,P.s))),q:qm(P.q,qo(o)),s:mul(P.s,o.s||O)}};
// put a paw's wrist at a place: to is [x out from her middle, y, z], turn is the paw's own [tip down, heading out, lean]
const put=(p,front,sd,to,turn=Z,lim=[.55,1.40])=>{const m=sd==='L'?1:-1,U=(front?'frontUpr.':'hindUpr.')+sd,F=(front?'frontPaw.':'hindFoot.')+sd,P=fk(p,RIG[U].par),ut=(p[U]||{}).t||Z,T=[to[0]*m,to[1],to[2]],e=sub(mul(qv(qi(P.q),sub(T,P.x)),P.s.map(v=>1/v)),add(RIG[U].at,ut)),d=RIG[F].at;
  const R=qt(d,e),k=cl(Math.hypot(...e)/Math.hypot(...d),...lim),left=sub(qv(qi(R),e).map(v=>v/k),d),q=Math.sqrt(k);      // a folded leg plumps rather than shrinking to nothing
  p[U]={r:eq(R),t:ut,s:[q,q,q]};p[F]={r:eq(qm(qi(qm(P.q,R)),qe([turn[0],turn[1]*m,turn[2]*m]))),t:sub(mul(add(left,d),[k/q,k/q,k/q]),d),s:[1/q,1/q,1/q]};return k};
const paws=(p,f,h)=>{for(const s of['L','R']){const g=typeof f==='function'?f(s):f,i=typeof h==='function'?h(s):h;if(g)put(p,1,s,g[0],g[1]);if(i)put(p,0,s,i[0],i[1])}};
const level=(p,r)=>{const P=fk(p,'chest');p.head={...(p.head||{}),w:0,r:eq(qm(qi(P.q),qe(r)))}};      // turn her head to face a way in the room, whatever her chest is doing
const plusTo=(p,n,o)=>{const a=p[n]||{};p[n]={r:add(a.r||Z,o.r||Z),t:add(a.t||Z,o.t||Z),s:mul(a.s||O,o.s||O),w:(a.w||0)+(o.w||0)}};
const WR=[.34,.40,.93],AN=[.76,.20,.22],SIDES=[['L',1],['R',-1]];      // her wrists and ankles as she sits
const sitPaws=p=>paws(p,[WR,Z],[AN,Z]),breathe=(t,k=1)=>S(t*PI2/3.0)*k;
// ---- ears ----
const ear=(p,s,back=0,out=0,turn=0,fold=0)=>{p.lo=p.lo||{L:[0,0,0,0],R:[0,0,0,0]};p.lo[s]=p.lo[s].map((v,i)=>v+[back,out,turn,fold][i])};
const ears=(p,back=0,out=0,turn=0,fold=0)=>{ear(p,'L',back,out,turn,fold);ear(p,'R',back,out,turn,fold)};
const SHARE=[[.50,.55],[.26,.22],[.15,.14],[.09,.09]];      // how a swing is shared down her ear: [back, out]
const lean=(a,b)=>{const d=cl(a[0]*b[0]+a[1]*b[1]+a[2]*b[2],-1,1);return Math.acos(d)};
// hang, spread and lie: soft is how much of her head's tilt the ears ignore. An ear that would reach the ground first leans out along its whole length, then lies down; one that meets her own paw lies over it
const FLOOR=.145,TIPAT=[.115,-.52,-.03];
export function finish(p){if(p.done)return p;const o={...p,done:1},Q=fk(p,'head'),[,hy]=eq(Q.q),want=qm(qi(Q.q),qe([0,hy,0])),lo=p.lo||{L:[0,0,0,0],R:[0,0,0,0]};
  for(const[s,m]of SIDES){const[b,z,y,f]=lo[s],g=eq(slerp([0,0,0,1],want,p.soft??.72)),free=g[2]*m,W=fk(p,'frontPaw.'+s).x;
    const under=x=>FLOOR+(p.rise?.[s]||0)-(p.air||0)+(W[1]<.7?.34*(1-ez(.18,.50,Math.hypot(x[0]-W[0],x[2]-W[2]-.14))):0);
    const hangs=(more,rest)=>{let par=Q,low=9;const r=[];for(let i=0;i<4;i++){const n='ear'+(i+1)+'.'+s,turn=[b*SHARE[i][0]+f*[-.10,.35,.45,.10][i],i?0:y*m,((z+more)*SHARE[i][1]+f*[.30,.55,.50,.10][i])*m];
        const q=i?qe(turn):qm(qe([g[0],g[1]*.5,(free>0?free:free*.12)*m]),qe(turn)),x=add(par.x,qv(par.q,mul(RIG[n].at,par.s)));let w=qm(par.q,q);const nx=i<3?RIG['ear'+(i+2)+'.'+s].at:mul(TIPAT,[m,1,1]);let tip=add(x,qv(w,nx));
        if(rest){const least=Math.min(under(tip),x[1]-.02);if(tip[1]<least){const d=sub(tip,x),l=Math.hypot(...d),h=Math.hypot(d[0],d[2])||1e-3,y1=least-x[1],hn=Math.sqrt(Math.max(1e-4,l*l-y1*y1)),to=[d[0]/h*hn,y1,d[2]/h*hn];
          if(h<.25*l){const k=1-h/(.25*l),ow=qv([0,S(hy/2),0,C(hy/2)],[m,0,0]);to[0]=lerp(to[0],ow[0]*hn,k);to[2]=lerp(to[2],ow[2]*hn,k)}w=qm(qt(d,to),w);tip=add(x,qv(w,nx))}}
        low=Math.min(low,tip[1]-under(tip));r.push([n,eq(qm(qi(par.q),w))]);par={x,q:w,s:par.s}}return{low,r}};
    let more=0;if(hangs(0,0).low<-.10){let a=0,c=1.5;for(let k=0;k<9;k++){const h=(a+c)/2;hangs(h,0).low<-.10?a=h:c=h}more=c}
    for(const[n,r]of hangs(more,1).r)o[n]={r,t:Z}}return o}
// ---- her pom, on two bones: up lifts it, side swings it to her own left ----
let TAIL='short';export const wearTail=k=>{TAIL=k};
const tail=(p,{up=0,side=0,w=0}={})=>{const k=TAIL==='short'?1:.75;plusTo(p,'tail1',{r:[up*k,-side*k,0],w});plusTo(p,'tail2',{r:[up*.6*k,-side*.8*k,0]})};
// ---- how alive she is while she sits ----
export function rest(t){const b=breathe(t),p={yaw:0,air:0,f:CALM,bud:[b*.03,S(t*PI2/3.0-.5)*.03]};p.chest={s:[1+b*.007,1+b*.006,1+b*.010]};p.head={r:[0,0,S(t*.8)*.008],t:[0,b*.008,0]};const n=twitchNose(t);p.nose={t:[0,n*.006,0],s:[1+n*.05,1,1]};ear(p,'L',S(t*1.3)*.014,S(t*1.1)*.008);ear(p,'R',S(t*1.3+.5)*.014,S(t*1.1+.7)*.008);tail(p,{side:S(t*1.5)*.012});return p}
const twitchNose=t=>{const q=mod(t,3.3);return q<.5?S(q/.5*PI2*2.5)*S(q/.5*PI):0};
// ---- sitting, looking from side to side ----
export const LOOK=7.9,YAW=.50;
export const turn=t=>{t=mod(t,LOOK);return -1+2*ez(.6,1.7,t)-2*ez(4.5,5.6,t)};
const blinkAt=t=>{t=mod(t,LOOK);const b=a=>hold(a,a+.11,a+.17,a+.33,t);return Math.max(b(.9),b(3.2),b(4.8))};
const lag=(t,tau,n=18)=>{let s=0,w=0;for(let i=0;i<n;i++){const d=i/n*tau*4,k=Math.exp(-d/tau);s+=turn(t-d)*k;w+=k}return s/w},flick=(t,at,every=LOOK)=>{const u=mod(t-at,every);return u<.6?S(u/.6*PI2*1.5)*(1-u/.6):0};
export function look(t,calm=0){const g=1-calm,y=turn(t)*g,yb=lag(t,.16)*g,v=(turn(t+.03)-turn(t-.03))/.06*g,p=rest(t);p.f=blink(CALM,blinkAt(t));plusTo(p,'chest',{r:[0,yb*YAW*.16,0]});
  plusTo(p,'head',{r:[Math.abs(v)*.03,(y-yb*.16)*YAW,-lag(t,.22)*.05*g],t:[0,-Math.abs(v)*.008,0]});const e=(lag(t-.05,.13)*g-y)*.34,o=Math.abs(lag(t,.10)*g-y)*.10;ear(p,'L',e,o+Math.max(0,flick(t,2.5))*.14*g);ear(p,'R',-e,o+Math.max(0,flick(t,6.5))*.14*g);
  tail(p,{side:(lag(t,.2)*g-y)*.06});sitPaws(p);return p}
// ---- where her middle is. at() puts hips, chest and head where they're wanted: [height, how far forward, tipped by] ----
const at=(p,h,c,d)=>{const RH=RIG.hips.rest,RC=RIG.chest.rest,RD=RIG.head.rest,go=(from,a,to,rest)=>{const y=to[0]-from[0],z=to[1]-from[1];return[0,y*C(a)+z*S(a)-rest[1],-y*S(a)+z*C(a)-rest[2]]};p.hips={w:h[2],t:[0,h[0]-RH[1],h[1]-RH[2]]};p.chest={w:c[2]-h[2],t:go(h,h[2],c,sub(RC,RH))};p.head={w:d[2]-c[2],t:go(c,c[2],d,sub(RD,RC))};return p};
const HT=[.42,-.35,0],CT=[.94,.02,0],DT=[1.40,.08,0];      // sitting: hips, chest, head
const keys=(u,list)=>{let i=0;while(i<list.length-2&&u>list[i+1][0])i++;const a=list[i],b=list[i+1],k=ez(a[0],b[0],u);return[1,2,3].map(n=>mixF(a[n],b[n],k))};
// ---- one gentle hop: hind feet push, she hangs in the air just as long as a thing that high should, forepaws catch, hind feet follow. Ears stream back, float as she drops, and settle a quarter second after.
// Her buds flutter and never hold her up. ph counts hops; HOPS(ph) is how far along she has come ----
export const HOP=1.62,STRIDE=1.20,LIFT=.34,CATCH=.84,HIND=.97,HIGH=.57;
const run=u=>{const r=.12,a=LIFT-.10,b=CATCH,c=b+.20,A=(LIFT-a)/2+(b-LIFT)+(c-b)/2;if(u<=a)return 0;if(u<LIFT)return(u-a)**2/(2*(LIFT-a))/A;if(u<b)return((LIFT-a)/2+u-LIFT)/A;if(u<c)return 1-(c-u)**2/(2*(c-b))/A;return 1};
export const HOPS=ph=>{const n=Math.floor(ph);return(n+run((ph-n)*HOP))*STRIDE};
const KEYS=[[0,HT,CT,DT],[.20,[.41,-.34,.04],[.80,.08,.14],[1.22,.16,.05]],[LIFT,[.56,-.20,.10],[1.05,.24,.12],[1.52,.34,-.06]],[.58,[.55,-.46,.50],[.92,.14,.46],[1.38,.30,-.02]],[CATCH,[.66,-.42,.66],[.84,.14,.52],[1.24,.34,.06]],[HIND+.03,[.46,-.36,.24],[.80,.10,.22],[1.18,.20,.10]],[1.22,[.425,-.35,0],[.955,.02,0],[1.42,.08,-.01]],[HOP,HT,CT,DT]];
const heel=a=>.56*S(a)+.17*(C(a)-1)+.012;
// far is how much ground it covers: none when she hops for joy, or when the garden itself is carrying her
export function hop(t,T=t,far=STRIDE){const u=mod(t,HOP),a=(u-LIFT)/(CATCH-LIFT),air=a>0&&a<1?4*a*(1-a):0,v=a>0&&a<1?1-2*a:0,g=run(u),p=rest(T),fly=hold(LIFT-.03,LIFT+.12,CATCH-.10,CATCH,u),sq=bell(.02,.20,LIFT,u)+.8*bell(CATCH+.02,HIND+.04,1.24,u);
  const[h,c,d]=keys(u,KEYS);at(p,h,c,d);p.air=air*HIGH;p.hips.s=[1+sq*.035,1-sq*.06,1+sq*.03];p.chest.s=[1/(1+sq*.035),1/(1-sq*.06),1/(1+sq*.03)];
  for(const[s]of SIDES){const off=.24;      // forepaws leave first and come down first
    if(u<off)put(p,1,s,WR,Z);else if(u<CATCH){const k=ez(off,off+.20,u),l=ez(CATCH-.22,CATCH,u),tuck=[.32,.56,.78],land=[WR[0],WR[1],WR[2]+far*(1-run(CATCH))],q=mixF(mixF([WR[0],WR[1],WR[2]-far*run(off)],tuck,k),land,l);q[1]+=.10*S(PI*k)*(1-l);put(p,1,s,q,[1.0*k*(1-l)-.20*S(PI*l),0,0])}else put(p,1,s,[WR[0],WR[1],WR[2]+far*(1-g)],Z);
    const go=LIFT+.01,back=AN[2]-far*run(go);if(u<go)put(p,0,s,[AN[0],AN[1]+heel(.50*ez(LIFT-.09,LIFT,u)),AN[2]-far*g],[.50*ez(LIFT-.09,LIFT,u),0,0],[.5,1.7]);else if(u<HIND){const k=(u-go)/(HIND-go),w=ez(0,.45,k),l=ez(.55,1,k),land=AN[2]+far*(1-run(HIND)),q=mixF(mixF([AN[0],AN[1]+heel(.50),back],[.66,.36,-.42],w),[AN[0],AN[1],land],l);put(p,0,s,q,[lerp(.50,.75,w)*(1-ez(.45,.85,k)),0,0],[.5,1.7])}else put(p,0,s,[AN[0],AN[1],AN[2]+far*(1-g)],Z,[.5,1.7])}
  // her ears hear about it a little late: back as she goes up, out and floating as she comes down, forward when she stops, then still
  const st=hold(LIFT-.05,LIFT+.16,CATCH-.16,CATCH+.06,u),fl=hold(LIFT+.16,CATCH-.10,CATCH-.02,CATCH+.13,u),fw=bell(CATCH,CATCH+.07,CATCH+.18,u),q=u>CATCH+.15?S((u-CATCH-.15)*17)*Math.exp(-(u-CATCH-.15)*13)*.04:0;p.soft=.72-.30*st;ear(p,'L',st*1.22+fl*.10-fw*.14+q,st*.14+fl*.42);ear(p,'R',st*1.16+fl*.12-fw*.12+q*.8,st*.18+fl*.40);
  tail(p,{w:-h[2]*.7,up:-v*.25*fly+fw*.2});const fh=hold(LIFT,LIFT+.10,CATCH,CATCH+.30,u);p.fold=.8*fh;p.bud=[fh*.45+S(u*30)*.10*fh,fh*.45-S(u*30)*.10*fh];p.f=mixF(CALM,GLEE,hold(LIFT-.04,LIFT+.10,CATCH+.10,CATCH+.45,u));if(u<LIFT)p.f=blink(p.f,bell(.04,.13,.26,u));p.f[1]=p.f[6]=Math.max(p.f[1],bell(CATCH-.02,CATCH+.10,CATCH+.35,u));return p}
// ---- lying down. nap: flat, chin on her paws, an ear over them, breathing. loaf: the same soft bun, awake, looking about ----
const FLAT=[[.43,-.42,.26],[.62,.08,.44]];
const flat=(t,d,pz=1.30,px=.27,out=0)=>{const p=rest(t);at(p,[...FLAT[0]],[...FLAT[1]],d);p.hips.s=[1.06,.90,1.04];p.chest.s=[1/1.06,1/.90,1/1.04];paws(p,s=>s==='L'&&out?[[.86,WR[1]-.02,1.12],[0,.35,0]]:[[px,WR[1]-.02,pz],[0,-.12,0]],[[.80,AN[1],.16],[0,.15,0]]);p.fold=1;tail(p,{w:-FLAT[0][2]});return p};
export function nap(t){const b=S(t*PI2/4.2),p=flat(t,[.50+b*.008,.36,.05],1.30,.24,1);p.yaw=.42;p.f=ASLEEP.slice();p.hips.s[1]+=b*.014;p.hips.s[0]+=b*.008;plusTo(p,'head',{r:[0,0,.05]});p.bud=[-.12+b*.02,-.12+b*.02];const tw=bell(3,3.1,3.35,mod(t,5.3))*.10;p.soft=.9;ear(p,'L',-.80,-.02+tw,-.25);ear(p,'R',-.05,.10,0);return p}
export function loaf(t){const y=turn(t)*.34,b=breathe(t),p=flat(t,[.60+b*.01,.34,.0],1.16);p.fold=1.4;p.f=blink(CALM,blinkAt(t));plusTo(p,'head',{r:[0,y,-y*.12]});p.soft=.9;const e=lag(t-.05,.13)*.34-y;ear(p,'L',.10+e*.3,.10+Math.max(0,flick(t,2.5))*.12);ear(p,'R',.10-e*.3,.10+Math.max(0,flick(t,6.5))*.12);return p}
// ---- the sleepy stretch: sitting up, both forepaws high, ears back out of their way, and a big yawn; then a shake of the ears ----
export const STRETCH=5.2;
export function stretch(t){const k=hold(.15,1.25,3.3,4.4,t),y=hold(.9,1.5,2.7,3.3,t),q=S(t*17)*.010*y,sh=t>4.3?S((t-4.3)*22)*Math.exp(-(t-4.3)*4.5)*ez(4.3,4.4,t):0,p=look(t,1);plusTo(p,'hips',{t:[0,.01*k,0]});plusTo(p,'chest',{r:[-.10*k,0,0],t:[0,.06*k,0]});plusTo(p,'head',{r:[-.09*y-.02*k,sh*.10,.03*y+q],t:[0,.04*k,0]});
  ears(p,.34*k,.22*k);ear(p,'L',sh*.22,Math.abs(sh)*.12);ear(p,'R',-sh*.22,Math.abs(sh)*.12);paws(p,s=>{const u=s==='L'?k:hold(.25,1.35,3.2,4.3,t),m=s==='L'?1:-1,to=[1.12+q*m,1.70+q,.76],out=S(PI*u)*.10;return[[lerp(WR[0],to[0],u)+out,lerp(WR[1],to[1],u),lerp(WR[2],to[2],u)+out*2],[-1.45*u,0,-.25*u]]},[AN,Z]);
  p.bud=[.22*y,.22*y];p.f=mixF(CALM,face(eye(0,1),null,mouth({open:1,wide:.92}),{blush:.3}),y);p.f[1]=p.f[6]=hold(.45,.80,3.1,3.7,t);return p}
// ---- her ears, one at a time: her right flicks out, her left folds over, then both lift and fall ----
export const TWITCH=6.4;
export function twitch(t){const u=cl(t,0,TWITCH),p=look(0,1),b=breathe(t),r=hold(.35,.62,1.45,2.05,u),w=S((u-.62)*PI2*3.2)*hold(.55,.70,1.0,1.45,u),l=hold(2.2,2.7,3.5,4.1,u),f=S((u-2.7)*PI2*2.2)*hold(2.6,2.8,3.1,3.5,u)*.08,both=hold(4.4,4.75,5.1,5.8,u),s=u>5.7?S((u-5.7)*16)*Math.exp(-(u-5.7)*7)*.05:0;
  ear(p,'R',r*.12+w*.05,r*1.05+w*.16);ear(p,'L',.05*l,l*.10+f,0,l*1.15);ears(p,both*.10+s,both*.62);plusTo(p,'head',{r:[-.03*both,.16*r-.14*l,-.07*r+.06*l],t:[0,b*.004,0]});sitPaws(p);p.f=blink(mixF(CALM,face(eye(0,0,0,0,1.04),null,mouth()),Math.max(r,l,both)),Math.max(bell(1.9,2.02,2.2,u),bell(5.2,5.32,5.5,u)));return p}
// ---- bud practice: she sits up taller, eyes shut with the trying, and her two closed buds lift and flutter. They never open, and she never leaves the ground ----
export const PEEK=6.4;
export const budLift=(u,o=0)=>{u-=o;return bell(1.4,1.56,1.85,u)*.55+(u>1.95&&u<2.6?Math.max(0,S((u-1.95)*PI*4.6))*.25:0)+hold(2.8,3.4,4.5,4.9,u)*(1+.10*S(u*24))};
export function peek(t){const u=mod(t,PEEK),k=hold(.1,1.2,5.1,6.1,u),l=budLift(u),l2=budLift(u,.07),p=rest(t);p.yaw=2.72*k;plusTo(p,'chest',{r:[-.06*k,0,0],t:[0,.08*k+.015*l,.02*k]});plusTo(p,'head',{r:[-.05*k-.03*l,-.80*k,-.04*k],t:[0,.03*k,0]});p.bud=[l,l2];ears(p,-.10*k,.50*k+.08*l);sitPaws(p);p.f=mixF(CALM,face(eye(0,1),null,mouth({wide:.9}),{blush:.25}),hold(1.0,1.4,4.9,5.4,u));p.f=blink(p.f,bell(.3,.42,.6,u));return p}
// ---- the tall step, proved on its own: she draws herself up on all four and lifts one paw at a time, high and slow ----
export const TALL=4.0;const TH=[.72,-.44,.40],TC=[1.11,.08,.22],TD=[1.58,.20,-.03],FX=.36,FZ=.66,BX=.66,BZ=-.06;
export const stand=t=>{const b=breathe(t),p=rest(t);p.f=blink(CALM,blinkAt(t));at(p,TH,TC,[TD[0]+b*.01,TD[1],TD[2]]);tail(p,{w:-TH[2]});paws(p,[[FX,WR[1],FZ],Z],[[BX,AN[1],BZ],Z]);return p};
export function tall(t){const u=mod(t/TALL,1),p=rest(t),s2=S(u*PI2),R=.12,ord=[['L',1,0],['R',0,.25],['R',1,.5],['L',0,.75]];at(p,TH,TC,TD);p.hips.r=[0,0,s2*.035];p.hips.t[0]=-s2*.04;p.chest.r=[0,0,-s2*.035];p.f=blink(face(eye(),null,mouth({wide:.95})),blinkAt(t));
  for(const[s,f,o]of ord){const k=mod(u-o,1),w=.25,a=k<w?S(k/w*PI):0,q=k<w?-1+2*ez(0,1,k/w):1-2*(k-w)/(1-w);f?put(p,1,s,[FX,WR[1]+a*.40,FZ+q*R+a*.10],[a*.55,0,0]):put(p,0,s,[BX,AN[1]+a*.24,BZ+q*R],[a*.35,0,0])}ears(p,0,.05+Math.abs(s2)*.03);p.bud=[.16,.16];tail(p,{w:-TH[2],side:s2*.08});return p}
// ---- a river pebble, grown-up size: picked up between both paws, held to her chest, carried a few steps in an upright waddle, and set down. Hind feet take it in turns, each planted while the other lifts.
// p.stone is its middle; CARRYGO(u) is how far she has come ----
export const CARRY=10,STONE=[.34,.20,.24],PACE=.34;const C0=2.4,WADDLE=1.5,WAY=2.5,C1=C0+WADDLE*(WAY+.5);
const along=x=>{const r=.3,V=WAY/(WAY-r);x=cl(x,0,WAY);return x<r?V*x*x/(2*r):x>WAY-r?WAY-V*(WAY-x)**2/(2*r):V*(x-r/2)};
export const CARRYGO=u=>PACE*along((u-C0)/WADDLE);
const STEPS={L:[[0,.5,0,.75],[1,1.5,.75,1.75],[2,2.5,1.75,2.5]],R:[[.5,1,0,1.25],[1.5,2,1.25,2.25],[2.5,3,2.25,2.5]]};      // when each hind foot lifts and lands, and from where to where
// ph and go are her waddle, reach how far a hind foot goes either way, and stone the garden's pebble, [half its width, how high its middle lies]
export function carry(t,u=mod(t,CARRY),{ph=(u-C0)/WADDLE,go=hold(C0-.2,C0+.3,C1-.3,C1+.1,u),reach=0,stone:[wide,low]=STONE}={}){const dn=hold(.1,.9,1.3,2.1,u)+hold(7.3,8.0,8.5,9.3,u),up=hold(1.3,2.2,7.1,8.0,u),s=S(ph*PI2)*go,b=breathe(t),p=rest(t);
  at(p,mixF(HT,[.47,-.28,-.06],up),mixF(mixF(CT,[.86,.14,.30],dn),[1.00,.02,-.06],up),mixF(mixF(DT,[1.30,.26,.06],dn),[1.47,.09,.04],up));plusTo(p,'hips',{r:[0,0,-s*.05],t:[-s*.05,0,0]});plusTo(p,'chest',{r:[0,0,s*.03]});plusTo(p,'head',{r:[0,S(t*.7)*.12*go,s*.03],t:[0,b*.008,0]});
  const G=[0,low,1.30],T=[0,.84,1.12],k=ez(1.3,2.2,u)*(1-ez(7.1,8.0,u)),st=[G[0]-s*.04,lerp(G[1],T[1],k)+Math.abs(s)*.015,lerp(G[2],T[2],k)],near=hold(.5,1.2,8.1,8.9,u);p.stone=[...st,hold(-1,-.5,8.9,9.3,u)];
  const ft=sd=>{if(reach){const m=sd==='L'?1:-1,k=mod(ph+(m>0?0:.5),1),a=Math.max(0,-s*m);return[[AN[0],AN[1]+a*(.10+reach*.2),AN[2]+(k<.5?1-4*k:-1+2*ez(.5,1,k))*reach*go],[a*.2,0,0]]}let z=0,a=0;for(const[x0,x1,z0,z1]of STEPS[sd]){if(ph>=x1)z=z1;else if(ph>x0){const x=(ph-x0)/(x1-x0);z=lerp(z0,z1,ez(0,1,x));a=S(PI*x)}}return[[AN[0],AN[1]+a*.15,AN[2]+z*PACE-CARRYGO(u)],[a*.2,0,0]]};
  paws(p,sd=>{const m=sd==='L'?1:-1;return[[lerp(WR[0],wide+.13+st[0]*m,near),lerp(WR[1],st[1]-.03+(.33-low)*(1-k),near)+.12*S(PI*near)*(near<1),lerp(WR[2],st[2]-.27,near)],[-1.25*near,-.25*near,.75*near]]},ft);p.held=near;p.bud=[.12*up,.12*up];ears(p,.02,.05*up+.16*dn);tail(p,{side:s*.06});p.f=blink(mixF(CALM,face(eye(0,0,0,0,1.02),null,mouth({wide:1.05})),up),blinkAt(t));return p}
// ---- CH-28's faces, r01. r: her head's turn; eL, eR: each ear's own [back, out, turned, folded]; bud: how far her buds lift ----
const M=(f,r,x={})=>({f,r,...x});
export const MOODS={
  neutral:M(CALM,Z),
  happy:M(face(eye(),null,mouth({open:.70,wide:.80}),{blush:.10}),[-.03,0,0],{e:[0,.10],bud:.15}),
  delighted:M(face(eye(0,1),null,mouth({open:1,wide:1.0}),{blush:.35}),[-.06,0,0],{b:1,e:[0,.22],bud:.35}),
  curious:M(face(eye(0,0,0,0,1.05),null,mouth({wide:.84})),[-.02,.16,.19],{eR:[0,.06],eL:[.05,.34]}),
  sleepy:M(face(eye(1),null,mouth({wide:.84}),{blush:.10}),[.15,0,0],{t:[0,-.05,.03],e:[.16,0],bud:-.2}),
  surprised:M(face(eye(0,0,0,0,1.08),null,mouth({o:1,tall:.25})),[-.05,0,0],{t:[0,.03,-.03],start:1,e:[.06,.26],bud:.30}),
  content:M(face(eye(0,1),null,mouth({wide:.92}),{blush:.20}),[.01,0,.02]),
  affectionate:M(face(eye(0,0,0,0,1.02),eye(.24,0,-.26,1,1),mouth({wide:.90}),{blush:.55}),[.06,0,.09],{t:[0,-.01,.07],eL:[0,.08]}),
  mischievous:M(face(eye(0,1),eye(),mouth({wide:.88,x:.008}),{smirk:.45,blush:.1}),[.01,0,-.05],{eL:[.04,.30],eR:[0,0]}),
  determined:M(face(eye(.30,0,.38,1),null,mouth({wide:.72,curve:.55})),[.05,0,0],{t:[0,-.01,.05]}),
  bashful:M(face(eye(.34,0,-.26,1),eye(.34,0,-.26,1),mouth({wide:.72}),{blush:.9}),[.12,-.20,.10],{t:[0,-.03,.02],shy:1,e:[-.14,.03]}),
  confused:M(face(eye(0,0,0,0,1.02),null,mouth({wob:.75,wide:.80})),[-.02,.06,.23],{eL:[0,.50],eR:[0,0]}),
  proud:M(face(eye(1,0,-.12,0),null,mouth({wide:.86}),{blush:.1}),[-.20,0,0],{t:[0,.03,-.02],c:1,e:[.04,.06],bud:.40}),
  upset:M(face(eye(.30,0,-.34,1),null,mouth({curve:-1,wide:.86}),{blush:.3}),[.11,0,0],{t:[0,-.04,.03],e:[-.04,0],bud:-.2})};
export function mood(n,t,age=9){const m=MOODS[n],p=rest(t);p.f=blink(m.f,(m.f[0]<.5&&m.f[1]<.5?blinkAt(t+1.3):0)*.95);const b=m.b?Math.abs(S(t*PI2*.9))*.05:m.start?bell(0,.11,.36,age)*.10:0;if(b)plusTo(p,'hips',{t:[0,b*.5,0],s:[1-b*.2,1+b*.5,1-b*.2]});
  if(m.c)plusTo(p,'chest',{r:[-.09,0,0],s:[1.03,1.02,1.04]});plusTo(p,'head',{r:m.r,t:m.t||Z});const e=m.e||[0,0],L=m.eL||e,Rr=m.eR||e,j=(m.start?bell(0,.10,.45,age)*.35:0)+(m.b?Math.abs(S(t*PI2*.9-.7))*.16:0);ear(p,'L',L[0],L[1]+j);ear(p,'R',Rr[0],Rr[1]+j);
  const k=m.bud||0,fl=m.b?S(t*PI2*2.4)*.14:0;p.bud=[p.bud[0]+k+fl,p.bud[1]+k-fl];paws(p,s=>m.shy&&s==='L'?[[.42,1.40,1.42],[-1.45,-.25,-.10]]:[WR,Z],[AN,Z]);const wag=m.b?.20:n==='happy'?.12:n==='mischievous'?.08:0;if(wag)tail(p,{side:S(t*PI2*1.6)*wag});return p}
// a pat: she pushes her head up into your hand, ears loosening, pom going; k runs 0 to 1
export const PAT=1.7;
export function pat(k){const e=hold(0,.22,.66,1,k),s=S(k*PI2*2)*S(PI*cl(k)),p={joy:e};p.hips={r:[0,0,s*.025]};p.chest={r:[-.04*e,0,s*.03]};p.head={r:[-.09*e,s*.05,s*.11+.05*e],t:[0,.02*e,0]};ear(p,'L',.05*e,.16*e+.08*Math.abs(s));ear(p,'R',.05*e,.16*e+.08*Math.abs(s));tail(p,{side:S(k*PI2*4)*.22*e});return p}
// ---- mix two poses, add one on top, or step from one to the other ----
const DB=[0,0],ODD=new Set(['f','yaw','air','joy','bud','fold','held','stone','lo','soft','rise','done']),skip=n=>ODD.has(n);
export function mix(a,b,k){if(k<=0)return a;if(k>=1)return b;const l=n=>lerp(a[n]||0,b[n]||0,k),D0={L:[0,0,0,0],R:[0,0,0,0]},A0=a.lo||D0,B0=b.lo||D0,o={lo:{L:mixF(A0.L,B0.L,k),R:mixF(A0.R,B0.R,k)},soft:lerp(a.soft??.72,b.soft??.72,k),yaw:l('yaw'),air:l('air'),held:l('held'),fold:l('fold'),f:mixF(a.f,b.f,k),bud:mixF(a.bud||DB,b.bud||DB,k)};if(a.stone||b.stone){const s=b.stone||a.stone;o.stone=[s[0],s[1],s[2],s[3]*(b.stone?k:1-k)]}
  for(const n of new Set([...Object.keys(a),...Object.keys(b)])){if(skip(n))continue;const p=a[n]||{},q=b[n]||{};o[n]={r:eq(slerp(qo(p),qo(q),k)),t:mixF(p.t||Z,q.t||Z,k),s:mixF(p.s||O,q.s||O,k)}}return o}
const PAWS=['frontPaw.L','frontPaw.R','hindFoot.L','hindFoot.R'],sdOf=n=>n.endsWith('L')?1:-1;
export function plus(a,b){if(b.joy)a.f=mixF(a.f,GLEE,cl(b.joy*1.6));const kept=PAWS.map(n=>[n,fk(a,n)]);for(const n in b)if(!skip(n))plusTo(a,n,b[n]);if(b.lo)for(const s of['L','R'])ear(a,s,...b.lo[s]);for(const[n,w]of kept){const m=sdOf(n),e=eq(w.q);put(a,n[0]==='f',n.slice(-1),[w.x[0]*m,w.x[1],w.x[2]],[e[0],e[1]*m,e[2]*m])}return a}
// getting up, lying down: each paw is picked up and put where it's going, never dragged through the floor
// (lift is the most a paw rises on the way: setting off she's crouched, so her feet keep low, clear of her hips)
export function blend(a,b,k,lift=.16){if(k<=0)return a;if(k>=1)return b;const A=PAWS.map(n=>fk(a,n)),B=PAWS.map(n=>fk(b,n)),p=mix(a,b,k);
  PAWS.forEach((n,i)=>{const w=[0,.5,.5,0][i]*.34,u=ez(w,w+.66,k),d=Math.hypot(B[i].x[0]-A[i].x[0],B[i].x[2]-A[i].x[2]),x=mixF(A[i].x,B[i].x,u),m=sdOf(n),e=eq(slerp(A[i].q,B[i].q,u));x[1]+=Math.min(lift,d*.35)*S(PI*u);put(p,n[0]==='f',n.slice(-1),[x[0]*m,x[1],x[2]],[e[0],e[1]*m,e[2]*m])});return p}
// ---- going along. In the studio she hops once in a while, at one soft speed. The garden has her ambling at a tenth of a hop and racing at ten times it, so here one hop
// runs into the next, and every one of them can be seen: she gathers, both hind feet push together, she's off the ground a moment, her forepaws catch her, and her hind feet
// come in under her for the next. Going faster makes her hops longer before it makes them quicker; pattering along on quick flat ones looked like walking (Serena, January 1, 2027).
// However fast she goes, a paw that's down travels back exactly as fast as she goes forward, and she's never up for longer than a thing that high should be (D-201) ----
export const PULL=9.8*3.8663;      // how fast things fall, in her units
const MID=[.80,.06];      // the middle of what a paw reaches while it's down, front and hind, measured from wherever her body is
/** hops a second; how far each goes; how long she's off the ground, as a part of one hop; how high; how much of it each paw is down, front and hind; and how much her body waits for her feet */
export const pace=u=>{const q=smooth(cl((u-3)/6)),f=Math.max(.95,u/(1.50+.23*u)),up=.197-.022*q,a=up*f,g=1-a;return{f,far:u/f,a,high:PULL*up*up/8,down:[g*(.66-.12*q),g*(.68-.06*q)],wait:.92-.40*q}};
// the garden carries her along evenly, but a hop doesn't go evenly: she covers ground in the air and hangs back while she lands and gathers. ahead(x) is how far in front of the garden's even pace her body is, as a part of one hop
const ahead=(x,a,w)=>{const g=1-a,M=1-g*w/2,at=x<a?x:x-w/2*(x-a-S((x-a)/g*PI2)*g/PI2);return at/M-x-a*(1/M-1)/2};
const wave=(x,list)=>{const n=list.length;let i=n-1;while(i>0&&list[i][0]>x)i--;const K=j=>{const k=mod(j,n),q=Math.floor(j/n);return[list[k][0]+q,list[k]]},[x1,A]=K(i),[x2,B]=K(i+1),[x0,P]=K(i-1),[x3,Q]=K(i+2),h=x2-x1,t=(x-x1)/h;
  return[1,2,3].map(g=>A[g].map((v,e)=>{const m1=(B[g][e]-P[g][e])/(x2-x0)*h,m2=(Q[g][e]-v)/(x3-x1)*h,w=B[g][e];return v+t*(m1+t*(-3*v-2*m1+3*w-m2+t*(2*v+m1-2*w+m2)))}))};
// held is how far each pair of paws, front and hind, has been kept back from that because she has stopped and they are down
export function bound(ph,t,go=STRIDE/HOP,held=[0,0]){const{a,high,far,down,wait}=pace(go),q=smooth(cl((go-3)/6)),x=mod(ph,1),g=1-a,p=rest(t),amp=1-.14*q,fw=y=>far*ahead(mod(y,1),a,wait),z0=fw(x);
  const mean=[[.50,-.33,.16],[.94,.11,.17],[1.38,.20,.02]],K=(at,...b)=>[at,...b.map((v,i)=>mixF(mean[i],v,amp))];
  // leaving the ground, at the top, as her forepaws catch her, hind feet coming in, and gathered
  const[h,c,d]=wave(x,[K(0,[.60,-.22,.04],[1.12,.25,.02],[1.60,.35,-.12]),K(a*.5,[.60,-.38,.28],[1.03,.18,.24],[1.50,.30,-.06]),K(a,[.70,-.41,.46],[.95,.14,.38],[1.37,.31,.05]),K(a+g*.28,[.58,-.37,.28],[.84,.10,.26],[1.24,.21,.09]),K(a+g*.62,[.40,-.34,.05],[.80,.06,.14],[1.22,.14,.05]),K(a+g*.82,[.42,-.32,.02],[.86,.08,.08],[1.30,.18,.02])]);
  for(const o of[h,c,d])o[1]+=z0;at(p,h,c,d);p.air=x<a?high*4*(x/a)*(1-x/a):0;
  const sq=(bell(a+g*.32,a+g*.62,a+g*.96,x)+.5*bell(a,a+g*.16,a+g*.42,x))*(1-.4*q);p.hips.s=[1+sq*.035,1-sq*.06,1+sq*.03];p.chest.s=[1/(1+sq*.035),1/(1-sq*.06),1/(1+sq*.03)];
  for(const[s]of SIDES)for(const i of[0,1]){const on=i?1-down[1]:a,y=mod(x-on,1),R=down[i]*far/2,mid=MID[i]+(fw(on)+fw(on+down[i]))/2,low=(i?AN:WR)[1],side=(i?AN:WR)[0];let z,up=0,tip=0;
    if(y<down[i])z=mid+R-y*far+held[i];else{const k=(y-down[i])/(1-down[i]),e=ez(0,1,k);z=mid-R+2*R*e+held[i];if(i){const off=mid-R-fw(on+down[i]),to=mid+R-fw(on);z=z0+lerp(lerp(off,Math.min(off,-.70),ez(0,.46,k)),to,ez(.24,1,k))+held[i]}up=(i?.16:.25)*S(PI*k)**.8;tip=i?(.55-.10*q)*bell(0,.30,.80,k):1.0*bell(0,.40,.95,k)-.14*bell(.7,.88,1,k)}
    if(i){const k=.46*ez(1-Math.min(.16,down[1]*.4),1,x)*(y<down[1])+(y>=down[1]?.46*(1-ez(0,.35,(y-down[1])/(1-down[1]))):0);const e=Math.max(k,tip);put(p,0,s,[side-.06*q,low+Math.max(up,heel(e)*(e>0)*(y<down[1]?1:.8)),z],[e,0,0],[.5,1.7])}else put(p,1,s,[side-.02*q,low+up,z],[tip,0,0])}
  // her ears hear about it late: streaming back as she goes up, out and floating as she comes down, forward past her cheeks once her forepaws have stopped her, then hanging while she gathers
  const way=e=>wave(mod(x-e,1),[[0,.34,.12],[a*.55,1.02-.18*q,.16],[a*.98,.62,.46-.12*q],[a+g*.30,-.06+.22*q,.24],[a+g*.58,.10+.20*q,.10],[a+g*.82,.16+.18*q,.09]].map(([k,...v])=>[k,v,[0],[0]]))[0],L=way(.03),Rr=way(.055);p.soft=.62;ear(p,'L',L[0],L[1]);ear(p,'R',Rr[0]*.97,Rr[1]+.01);
  const fly=hold(0,a*.35,a*.8,a+g*.25,x);tail(p,{w:-h[2]*.7,up:S((x-.35)*PI2)*(.18-.06*q)});p.fold=.35+.45*q;const b=.10+.14*fly,w2=S((x-.24)*PI2);p.bud=[b+w2*.04,b-w2*.04];p.f=blink(CALM,mod(t*.21,1)<.04?1:0);return p}
// she turns round on her feet, never on the spot like a top: a forepaw and the far hind foot stay where they are while the other two go on ahead
const PIVOT=.34,round=(p,y,k)=>{const far=2.72,w=smooth(cl(Math.min(y,far-y)/PIVOT))*k;if(w<=0)return p;PAWS.forEach((n,i)=>{const a=fk(p,n),m=sdOf(n),q=y/PIVOT,o=i===0||i===3?0:1,u=mod(q-o,2),on=(q-u+.5+(u<1?0:2*ez(1,2,u)))*PIVOT,rel=(on-y)*w,r=qa(0,1,0,rel),x=qv(r,a.x),e=eq(qm(r,a.q));put(p,i<2,n.slice(-1),[x[0]*m,x[1]+(u<1?0:S(PI*(u-1))*.13*w),x[2]],[e[0],e[1]*m,e[2]*m],i<2?[.55,1.40]:[.5,1.7])});return p};
// ---- joining them to the garden ----
// creaturePose() for her, with the Hatchling's inputs (felt-bunny.js) and some of her own: twitch and peek, the seconds since she began to play with her ears or look round
// at her buds; lounge, true while she lies in a loaf; carry, 1 while she has something to hold; tall, the seconds since she began to step high; and spring, how far
// through a hop she is (in the hop's own seconds) when the garden itself carries her through the air, so here she only gathers, tucks up her paws and lands.
/** The garden's pebble, as half its width and how high its middle lies on the grass, in her units */
export const pebble=unit=>[.44*.23*unit,.15*.23*unit];
const HELD=2.4,LOWER=7.1,OVER=CARRY-.4;      // she has it up; she starts to put it down; her paws are empty
/** Where its middle is as her paws close on it (ahead of her, in her units); how long she takes to have it up, and to let it go; and how fast she goes with it */
export const LOAD={ahead:1.30,up:HELD+.3,down:OVER-LOWER+.1,pace:.20};
/** When the hop leaves the ground and comes down, in its own seconds, and how high it goes, in her units; and how fast the tall step covers ground */
export const SPRING={up:LIFT,down:CATCH,high:HIGH},TREAD=.24/(.75*TALL);
// The studio let her hang in the air a beat longer than things fall. Here she goes as high and looks the same, but comes down when she should (D-201)
const AIR=Math.sqrt(8*HIGH/PULL),brisk=t=>t<=LIFT?t:t<LIFT+AIR?LIFT+(t-LIFT)*(CATCH-LIFT)/AIR:t+CATCH-LIFT-AIR;
const waddled=go=>{const f=Math.max(1/WADDLE,go/.62);return{f,reach:go/f/4}};
const memory=new WeakMap(),during=(x,long,a,b)=>x==null||x<0||x>long?0:Math.min(ez(0,a,x),1-ez(long-b,long,x)),WAYS=['W','N','C','V','S','B','U','H','J','T'];
// how quickly each comes on and goes: W hopping along, N asleep, C carrying, V looking round, S playing with her ears, B in a loaf, U stepping high, H in the air, J hopping for joy, T tucked up in bed
const ON={W:3.7,N:.55,C:3.2,V:2,S:3.2,B:.9,U:2.6,H:5,J:6.6,T:.7},OFF={W:3.0,N:.7,C:2.5,V:1.25,S:2.6,B:1.8,U:2.6,H:3.2,J:3.2,T:.7};
export function bunnyBudlingPose(B,s){
  const still=!!s.reduced,t=still?0:s.t,wig=still?0:cl(s.wiggle||0),sleep=!!s.asleep,going=!!s.moving&&!still&&!sleep,want=s.expression||null,much=cl(s.intensity??1),on=(x,long)=>x!=null&&x>=0&&x<long&&!still&&!sleep;
  if(want&&!MOODS[want])throw RangeError('Unknown expression or intensity');
  wearTail(s.tail==='curl'||s.tail==='sweep'?s.tail:'short');
  const joyful=s.cheer==null?null:brisk(s.cheer),go0=going?(s.speed??1.4)*B.unit:0,C0=s.carry&&!sleep?1:0,H0=on(s.spring,HOP-.3)?1:0,free=!going&&!sleep&&!C0&&!H0;
  const to0={W:going&&!C0&&!H0?1:0,N:sleep?1:0,C:C0,V:free&&on(s.peek,PEEK)?1:0,S:free&&on(s.twitch,TWITCH-.3)?1:0,B:free&&s.lounge?1:0,U:free&&on(s.tall,1e9)?1:0,H:H0,J:free&&on(joyful,HOP-.3)?1:0,T:s.tucked?1:0};
  const clock={V:s.peek||0,S:s.twitch||0,U:s.tall||0,H:s.spring||0,J:joyful||0};
  let K={...to0},at0={...clock},go=go0,ph=t*pace(go0).f,cp=t*waddled(go0).f,cu=3,cg=going&&C0?1:0,mood0=want,F=want?much:0,age=9,pat0=wig>0?{k:t/PAT%1,e:wig}:null,yawn=null,stop=null,kept=[0,0];
  if(s.trail&&!still){
    const m=memory.get(s.trail)||{t:s.t,K:{...to0},at:{...clock},go,ph:0,cp:0,cu:C0?cu:0,cg,mood:mood0,F,age,pat:null,wig:0,yawn,pull:0,stop,kept},dt=s.t-m.t,to=(a,b,r)=>a+Math.sign(b-a)*Math.min(Math.abs(b-a),dt*r);
    if(dt>=0&&dt<.5){
      // a pebble is picked up, kept as long as it's wanted and set down again; let go of too soon, she only puts it back the way it came
      if(C0){if(m.cu>HELD+.01)m.cu=m.cu>=LOWER?Math.max(0,HELD-(m.cu-LOWER)):HELD;m.cu=Math.min(HELD,m.cu+dt)}
      else if(m.cu>0){if(m.cu>=HELD-.01&&m.cu<LOWER)m.cu=LOWER;m.cu=m.cu>=LOWER?m.cu+dt:m.cu-dt;if(m.cu<=0||m.cu>OVER)m.cu=0}
      if(m.cu>0)for(const k of WAYS)to0[k]=k==='C'||k==='T'&&to0.T?1:0;
      if((s.stretch||0)>m.pull+.2)m.yawn=0;
      // From a stretch she sits back down before she lies down: gone straight to, her paw would come down through her cheek. The same for a paw held up to her face.
      // And she's sat up again before the stretch begins
      const paws=m.yawn!=null||m.mood==='bashful'&&m.F>.02;if(to0.N&&m.K.N<=0&&paws)to0.N=0;
      const P=pace(m.go),x=mod(m.ph,1);if(!to0.W&&m.K.W>.4&&!sleep&&!H0&&!C0&&x<1-P.down[1])to0.W=1;      // stopped in the middle of a hop, she lands it first
      if(!to0.N)to0.T=m.K.T;else if(m.K.N<=0)m.K.T=to0.T;      // she gets up from whichever way she was lying
      // (setting off with a paw still held to her face, she takes a little longer, so it comes down gently)
      for(const k of WAYS){const was=m.K[k];m.K[k]=to(was,to0[k],k==='B'&&s.hurry&&!to0.B?2.6:(to0[k]?ON:OFF)[k]*(to0[k]&&Math.max(m.K.W,m.K.U)>.05&&'CH'.includes(k)?.5:k==='W'&&to0.W&&m.mood==='bashful'&&m.F>.02?0.7:1));if(k in clock)m.at[k]=to0[k]?clock[k]:m.at[k]+dt}      // whatever she was in the middle of goes on as it fades
      if(m.K.W<=dt*ON.W+1e-6&&to0.W){m.go=go0;const a=pace(go0).a;m.ph=a+(1-a)*.52}else if(go0)m.go+=(go0-m.go)*Math.min(1,dt*9);
      // stopped, she finishes the hop she's in and no more: paws that are down stay where they are, and she gathers herself and sits
      const G=pace(m.go),was=m.ph,end=Math.floor(was)+G.a+Math.min((1-G.a)*.62,G.down[0]*.97);m.ph+=dt*G.f;if(!going)m.ph=Math.max(was,Math.min(m.ph,end));
      m.kept=m.K.W<=0?[0,0]:m.kept.map((v,i)=>{const on=i?1-G.down[1]:G.a,down=x=>mod(x-on,1)<G.down[i];return!going&&down(was)&&down(m.ph)?v+(m.ph-was)*G.far:v*Math.exp(-dt*12)});m.cg=to(m.cg,going&&C0?1:0,2.5);if(m.cg>0)m.cp+=dt*waddled(m.go).f;
      if(!to0.W&&m.hopping)m.stop=0;else if(m.stop!=null&&(m.stop+=dt)>1)m.stop=null;m.hopping=!!to0.W;
      const wants=sleep&&want==='bashful'?null:want;if(m.mood===wants){m.F=to(m.F,wants?much:0,3.6);m.age+=dt}else if((m.F=to(m.F,0,5))<=0){m.mood=wants;m.age=0}      // one feeling fades before the next begins
      if(wig>.5&&wig>m.wig+.2&&!m.pat)m.pat={k:0,e:Math.min(1,wig/.8)};else if(m.pat&&(m.pat.k+=dt/PAT)>=1)m.pat=null;      // a pat plays right through
      if(m.yawn!=null&&m.K.N<=0&&(m.yawn+=dt*(sleep?2.2:1))>STRETCH)m.yawn=null;
    }else Object.assign(m,{K:{...to0},at:{...clock},go,cu:C0?HELD:0,cg,mood:mood0,F,age,pat:null,yawn,stop,kept:[0,0],hopping:!!to0.W});
    m.t=s.t;m.wig=wig;m.pull=s.stretch||0;memory.set(s.trail,m);K=Object.fromEntries(WAYS.map(k=>[k,smooth(m.K[k])]));at0=m.at;({go,ph,cp,cu,cg,age,yawn,stop,kept}=m);pat0=m.pat;mood0=m.mood;F=smooth(m.F)}
  const{W,N,C:held,V,S:play,B:bun,U:high,H:fly,J:hopK}=K,A=1-N,yk=yawn==null?0:during(yawn,STRETCH,.15,.2);
  const glad=want||hopK||fly?0:smooth(cl(s.delight||0))*(pat0?.4:1),busy=Math.max(F,glad,hopK,play,yk,V,held,high,fly,bun);
  let p=look(t,still?1:smooth(Math.max(busy,W,N)));
  const wears=(g,k=1)=>{if(mood0&&F>0){g.f=mixF(g.f,MOODS[mood0].f,F);plusTo(g,'head',{r:MOODS[mood0].r.map(x=>x*.5*k*F)})}return g};      // busy with something, her face and the turn of her head stay with what she's feeling
  const upTo=(g,k,lift)=>{p=blend(p,g,k,lift);return p};
  if(s.drowsy&&!want)p=mix(p,mood('sleepy',t),.5);
  if(mood0)p=mix(p,mood(mood0,t,age),F);
  if(glad>0)p=mix(p,mood('delighted',t),glad);
  if(play)p=mix(p,twitch(at0.S),play);
  let about=0;if(V){const g=peek(Math.min(at0.V,PEEK-.01));about=g.yaw*V;g.yaw=0;p=mix(p,g,V)}
  if(hopK)p=mix(p,hop(Math.min(at0.J,HOP-.01),t,0),hopK);
  if(bun)upTo(wears(loaf(t),.4),bun);
  if(yk)upTo(stretch(yawn),yk);
  if(high)upTo(wears(tall(at0.U),.4),high);
  if(W>0){const g=bound(ph,t,go,kept);if(s.drowsy)ears(g,-.10,0);upTo(wears(g,.6),W,.02)}
  if(held)upTo(wears(carry(t,cu,{ph:cp,go:smooth(cg),reach:waddled(go).reach||1e-6,stone:pebble(B.unit)}),.4),held);
  const own=p.air||0;if(fly)upTo(wears(hop(Math.min(at0.H,HOP-.01),t,0),.4),fly);
  if(N>0){const bed=K.T;upTo(bed>=1?dozing(s.t,still):bed>0?blend(nap(t),dozing(s.t,still),bed):nap(t),N)}
  if(about&&A===1)round(p,about,(1-W)*(1-held)*(1-fly)*(1-hopK)*(1-high)*(1-bun));p.yaw+=about;
  if(pat0)p=plus(p,scaled(pat(cl(pat0.k)),pat0.e*A*(1-W*.5)*(1-hopK)*(1-held)*(1-fly)*(1-bun*.6)));
  const air=own*(1-fly)*A;      // (the rest of it is the garden's to lift her by)
  // her ears flick, prick up and droop; they swing a moment after she turns (makeTrail), and forward and back once when she stops
  const tr=still?null:s.trail,swing=stop==null?0:(-.14*bell(0,.07,.18,stop)+(stop>.15?S((stop-.15)*17)*Math.exp(-(stop-.15)*13)*.04:0))*A;
  for(const[i,[sd,m]]of SIDES.entries()){const e=(s.ears?.[i]||0)*A,hi=Math.max(0,e),lo=cl(-e/.5,0,.8);ear(p,sd,-lo*.08+hi*.10+swing+(tr?.root||0)*.30*m*A,hi*.45+Math.abs(tr?.tip||0)*.10*A,(tr?.tip||0)*.10*m*A)}
  if(tr?.tail){plusTo(p,'tail1',{r:[0,tr.tail*A,0]});plusTo(p,'tail2',{r:[0,(tr.tailTip-tr.tail)*A,0]})}
  // what the others lean their whole bodies for, she does with her head, so her paws stay put
  if(s.nod)plusTo(p,'head',{r:[cl(s.nod[0],-.10,.20)*A,0,cl(s.nod[1],-.14,.14)*A]});
  // lying down, her ears reach further than she does, to where the lawn may be higher or lower than it is under her
  const flat=Math.max(N*(1-K.T),bun);if(s.rise&&flat)p.rise={L:s.rise[0]*B.unit*flat,R:s.rise[1]*B.unit*flat};
  p=finish(p);
  // her eyes: closing for the game, they smile when she's glad and rest when she isn't
  const f=p.f.slice(),shut=cl((1-Math.min(s.eyes??1,tr?.eyes??1))/.88)*A,joy=Math.max(glad,pat0?S(PI*cl(pat0.k)):0,hopK);
  for(const o of[0,5]){if(f[o+1]<.4){const lid=Math.max(f[o],shut);f[o+1]=Math.max(f[o+1],lid*joy);f[o]=lid*(1-joy);if(shut>f[o+3])f[o+2]*=1-shut}
    if(s.drowsy&&!want){const half=A*(1-Math.abs(2*f[o]-1));f[o+2]-=.26*half;f[o+3]=Math.max(f[o+3],.8*half)}}
  const T={},D={},size={},Q={};
  for(const n in p){if(skip(n))continue;const o=p[n],r=(o.r||Z).map(x=>x+0);D[n]=(o.t||Z).map(x=>x+0);if(o.s&&n!==B.chest)size[n]=o.s.slice();if(o.w){Q[n]=qo(o);r[0]+=o.w}T[n]=r}
  T.root=[0,(T.root?.[1]||0)+p.yaw,0];D.root=add(D.root||Z,[0,air,0]);for(const n of[...B.legs.map(l=>l[0]),...B.tail])T[n]??=[0,0,0];
  const has=held*(p.held||0);
  return{turns:T,shifts:D,sizes:size,spins:Q,face:f,air:cl(air/HIGH),walk:Math.max(W,high)*A,nap:Math.max(N*(1-K.T),bun),mouthWidth:1,smile:1,asleep:N,chest:(p[B.chest]?.s||O).slice(),eyes:1-.88*Math.max(f[0],f[1]),buds:p.bud.slice(),folds:[p.fold||0,p.fold||0],held:has,...(has>0&&p.stone?{stone:p.stone.slice(0,3)}:{})};
}
// a pose to add on top, by degrees
function scaled(p,k){const o={joy:(p.joy||0)*k};if(p.lo)o.lo={L:p.lo.L.map(x=>x*k),R:p.lo.R.map(x=>x*k)};for(const n in p)if(!skip(n))o[n]={r:(p[n].r||Z).map(x=>x*k),t:(p[n].t||Z).map(x=>x*k)};return o}
// in bed she dozes sitting up, so the blanket fits, her ears hanging straight down
function dozing(t,still){const p=rest(still?0:t*.7),b=still?0:S(t*PI2/4.2);p.f=ASLEEP.slice();plusTo(p,'head',{r:[.13+b*.006,0,.05],t:[0,-.03+b*.008,.02]});ears(p,-.05,.02);p.soft=.9;sitPaws(p);return p}
