// How the Bunny Budling moves. The names and the face are the Hatchling's (../felt-bunny/pose.js), refitted to a low round body and two long lops; the poses are CH-28's own.
// A pose is a list of small turns (x, y, z in radians), shifts and stretches for named bones, so poses can be mixed. w is a turn about x made before the others.
// Paws are set down by where they belong and the leg turns to reach them, so a planted paw stays planted.
// Ears: each has four bends, root to tip. A pose only says what an ear does of its own accord: lo[side]=[back, out, turned, folded, and how much of each belongs to the tip]. finish() then lets
// both ears hang as wool hangs, whatever way her head is tipped, keeps them off her cheeks, and lays them along the ground when they reach it. Call it once, last of all.
// f is her face, 24 numbers in the Budlings' shared order: each eye [lid down, cheek up, slant, lid line, size], her own left first; the mouth [open, wide, curve (1 smile, -1 frown), o, wobble, sideways, tall];
// extra blush; a one-sided smirk; five kept for brows and tongue, which she hasn't got. bud is how far each folded bud lifts, and fold how far both are laid back.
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
const RIG={};export const rig=bones=>{for(const b of bones)RIG[b.name]={at:[b.at.x,b.at.y,b.at.z],rest:[b.rest.x,b.rest.y,b.rest.z],par:b.par<0?null:bones[b.par].name}};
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
    const under=x=>FLOOR-(p.air||0)+(W[1]<.7?.34*(1-ez(.18,.50,Math.hypot(x[0]-W[0],x[2]-W[2]-.14))):0);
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
export function hop(t,T=t){const u=mod(t,HOP),a=(u-LIFT)/(CATCH-LIFT),air=a>0&&a<1?4*a*(1-a):0,v=a>0&&a<1?1-2*a:0,g=run(u),p=rest(T),fly=hold(LIFT-.03,LIFT+.12,CATCH-.10,CATCH,u),sq=bell(.02,.20,LIFT,u)+.8*bell(CATCH+.02,HIND+.04,1.24,u);
  const[h,c,d]=keys(u,KEYS);at(p,h,c,d);p.air=air*HIGH;p.hips.s=[1+sq*.035,1-sq*.06,1+sq*.03];p.chest.s=[1/(1+sq*.035),1/(1-sq*.06),1/(1+sq*.03)];
  for(const[s]of SIDES){const off=.24;      // forepaws leave first and come down first
    if(u<off)put(p,1,s,WR,Z);else if(u<CATCH){const k=ez(off,off+.20,u),l=ez(CATCH-.22,CATCH,u),tuck=[.32,.56,.78],land=[WR[0],WR[1],WR[2]+STRIDE*(1-run(CATCH))],q=mixF(mixF([WR[0],WR[1],WR[2]-STRIDE*run(off)],tuck,k),land,l);q[1]+=.10*S(PI*k)*(1-l);put(p,1,s,q,[1.0*k*(1-l)-.20*S(PI*l),0,0])}else put(p,1,s,[WR[0],WR[1],WR[2]+STRIDE*(1-g)],Z);
    const go=LIFT+.01,back=AN[2]-STRIDE*run(go);if(u<go)put(p,0,s,[AN[0],AN[1]+heel(.50*ez(LIFT-.09,LIFT,u)),AN[2]-STRIDE*g],[.50*ez(LIFT-.09,LIFT,u),0,0],[.5,1.7]);else if(u<HIND){const k=(u-go)/(HIND-go),w=ez(0,.45,k),l=ez(.55,1,k),land=AN[2]+STRIDE*(1-run(HIND)),q=mixF(mixF([AN[0],AN[1]+heel(.50),back],[.66,.36,-.42],w),[AN[0],AN[1],land],l);put(p,0,s,q,[lerp(.50,.75,w)*(1-ez(.45,.85,k)),0,0],[.5,1.7])}else put(p,0,s,[AN[0],AN[1],AN[2]+STRIDE*(1-g)],Z,[.5,1.7])}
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
export function carry(t){const u=mod(t,CARRY),dn=hold(.1,.9,1.3,2.1,u)+hold(7.3,8.0,8.5,9.3,u),up=hold(1.3,2.2,7.1,8.0,u),go=hold(C0-.2,C0+.3,C1-.3,C1+.1,u),ph=(u-C0)/WADDLE,s=S(ph*PI2)*go,b=breathe(t),p=rest(t);
  at(p,mixF(HT,[.47,-.28,-.06],up),mixF(mixF(CT,[.86,.14,.30],dn),[1.00,.02,-.06],up),mixF(mixF(DT,[1.30,.26,.06],dn),[1.47,.09,.04],up));plusTo(p,'hips',{r:[0,0,-s*.05],t:[-s*.05,0,0]});plusTo(p,'chest',{r:[0,0,s*.03]});plusTo(p,'head',{r:[0,S(t*.7)*.12*go,s*.03],t:[0,b*.008,0]});
  const G=[0,STONE[1],1.30],T=[0,.84,1.12],k=ez(1.3,2.2,u)*(1-ez(7.1,8.0,u)),st=[G[0]-s*.04,lerp(G[1],T[1],k)+Math.abs(s)*.015,lerp(G[2],T[2],k)],near=hold(.5,1.2,8.1,8.9,u);p.stone=[...st,hold(-1,-.5,8.9,9.3,u)];
  const ft=sd=>{let z=0,a=0;for(const[x0,x1,z0,z1]of STEPS[sd]){if(ph>=x1)z=z1;else if(ph>x0){const x=(ph-x0)/(x1-x0);z=lerp(z0,z1,ez(0,1,x));a=S(PI*x)}}return[[AN[0],AN[1]+a*.15,AN[2]+z*PACE-CARRYGO(u)],[a*.2,0,0]]};
  paws(p,sd=>{const m=sd==='L'?1:-1;return[[lerp(WR[0],.47+st[0]*m,near),lerp(WR[1],st[1]-.03+.13*(1-k),near)+.12*S(PI*near)*(near<1),lerp(WR[2],st[2]-.27,near)],[-1.25*near,-.25*near,.75*near]]},ft);p.held=near;p.bud=[.12*up,.12*up];ears(p,.02,.05*up+.16*dn);tail(p,{side:s*.06});p.f=blink(mixF(CALM,face(eye(0,0,0,0,1.02),null,mouth({wide:1.05})),up),blinkAt(t));return p}
// ---- studio only: what the sewing allows (D-188) ----
export const RANGE={
  reach:t=>{const p=rest(t);plusTo(p,'chest',{r:[.14,0,0]});plusTo(p,'head',{r:[-.12,0,0]});paws(p,s=>s==='L'?[[.36,.98,1.22],[-1.0,0,0]]:[WR,Z],[AN,Z]);return p},
  crouch:t=>{const p=rest(t);at(p,[.37,-.34,.08],[.76,.10,.20],[1.12,.20,.06]);paws(p,[WR,Z],[[AN[0],AN[1]+.035,AN[2]],Z]);return p},
  side:t=>{const p=rest(t);p.hips={r:[0,0,.42],t:[-.10,.20,0]};p.chest={r:[0,0,.10]};p.head={r:[0,0,-.34]};put(p,1,'L',[.30,.62,.90],[.2,0,0]);put(p,1,'R',[.52,.40,.90],Z);put(p,0,'L',[.62,.66,.28],[-.2,0,.25]);put(p,0,'R',[.86,.31,.24],Z);if(TAIL==='sweep')tail(p,{up:.35});return p},
  rise:t=>blend(look(0,1),stand(t),.5),
  turnL:t=>{const p=rest(t);plusTo(p,'chest',{r:[0,.20,0]});level(p,[0,.78,0]);sitPaws(p);return p},
  turnR:t=>{const p=rest(t);plusTo(p,'chest',{r:[0,-.20,0]});level(p,[0,-.78,0]);sitPaws(p);return p},
  foldL:t=>{const p=rest(t);ear(p,'L',.05,.10,0,1.15);sitPaws(p);return p},foldR:t=>{const p=rest(t);ear(p,'R',.05,.10,0,1.15);sitPaws(p);return p},
  droop:t=>{const p=rest(t);plusTo(p,'head',{r:[.20,0,0],t:[0,-.05,.04]});ears(p,-.10,0);sitPaws(p);return p},
  outL:t=>{const p=rest(t);ear(p,'L',.1,1.1);sitPaws(p);return p},
  tiltL:t=>{const p=rest(t);plusTo(p,'head',{r:[0,0,.34]});sitPaws(p);return p},tiltR:t=>{const p=rest(t);plusTo(p,'head',{r:[0,0,-.34]});sitPaws(p);return p},
  flutter:t=>{const p=rest(t);p.bud=[1,1];sitPaws(p);return p}};
// ---- CH-28's faces, r01. r: her head's turn; eL, eR: each ear's own [back, out, turned, folded]; bud: how far her buds lift ----
const M=(f,r,x={})=>({f,r,...x});
export const MOODS={
  happy:M(face(eye(),null,mouth({open:.70,wide:.80}),{blush:.10}),[-.03,0,0],{e:[0,.10],bud:.15}),
  delighted:M(face(eye(0,1),null,mouth({open:1,wide:1.0}),{blush:.35}),[-.06,0,0],{b:1,e:[0,.22],bud:.35}),
  curious:M(face(eye(0,0,0,0,1.05),null,mouth({wide:.84})),[-.02,.16,.19],{eR:[0,.06],eL:[.05,.34]}),
  sleepy:M(face(eye(1),null,mouth({wide:.84}),{blush:.10}),[.15,0,0],{t:[0,-.05,.03],e:[.16,0],bud:-.2}),
  startled:M(face(eye(0,0,0,0,1.08),null,mouth({o:1,tall:.25})),[-.05,0,0],{t:[0,.03,-.03],start:1,e:[.06,.26],bud:.30}),
  content:M(face(eye(0,1),null,mouth({wide:.92}),{blush:.20}),[.01,0,.02]),
  affectionate:M(face(eye(0,0,0,0,1.02),eye(.24,0,-.26,1,1),mouth({wide:.90}),{blush:.55}),[.06,0,.09],{t:[0,-.01,.07],eL:[0,.08]}),
  mischievous:M(face(eye(0,1),eye(),mouth({wide:.88,x:.008}),{smirk:.45,blush:.1}),[.01,0,-.05],{eL:[.04,.30],eR:[0,0]}),
  determined:M(face(eye(.30,0,.38,1),null,mouth({wide:.72,curve:.55})),[.05,0,0],{t:[0,-.01,.05]}),
  bashful:M(face(eye(.34,0,-.26,1),eye(.34,0,-.26,1),mouth({wide:.72}),{blush:.9}),[.12,-.20,.10],{t:[0,-.03,.02],shy:1,e:[-.14,.03]}),
  confused:M(face(eye(0,0,0,0,1.02),null,mouth({wob:.75,wide:.80})),[-.02,.06,.23],{eL:[0,.50],eR:[0,0]}),
  proud:M(face(eye(1,0,-.12,0),null,mouth({wide:.86}),{blush:.1}),[-.20,0,0],{t:[0,.03,-.02],c:1,e:[.04,.06],bud:.40}),
  pouty:M(face(eye(.30,0,-.34,1),null,mouth({curve:-1,wide:.86}),{blush:.3}),[.11,0,0],{t:[0,-.04,.03],e:[-.04,0],bud:-.2})};
export function mood(n,t,age=9){const m=MOODS[n],p=rest(t);p.f=blink(m.f,(m.f[0]<.5&&m.f[1]<.5?blinkAt(t+1.3):0)*.95);const b=m.b?Math.abs(S(t*PI2*.9))*.05:m.start?bell(0,.11,.36,age)*.10:0;if(b)plusTo(p,'hips',{t:[0,b*.5,0],s:[1-b*.2,1+b*.5,1-b*.2]});
  if(m.c)plusTo(p,'chest',{r:[-.09,0,0],s:[1.03,1.02,1.04]});plusTo(p,'head',{r:m.r,t:m.t||Z});const e=m.e||[0,0],L=m.eL||e,Rr=m.eR||e,j=(m.start?bell(0,.10,.45,age)*.35:0)+(m.b?Math.abs(S(t*PI2*.9-.7))*.16:0);ear(p,'L',L[0],L[1]+j);ear(p,'R',Rr[0],Rr[1]+j);
  const k=m.bud||0,fl=m.b?S(t*PI2*2.4)*.14:0;p.bud=[p.bud[0]+k+fl,p.bud[1]+k-fl];paws(p,s=>m.shy&&s==='L'?[[.42,1.40,1.42],[-1.45,-.25,-.10]]:[WR,Z],[AN,Z]);const wag=m.b?.20:n==='happy'?.12:n==='mischievous'?.08:0;if(wag)tail(p,{side:S(t*PI2*1.6)*wag});return p}
// a pat: she pushes her head up into your hand, ears loosening, pom going; k runs 0 to 1
export const PAT=1.7;
export function pat(k){const e=hold(0,.22,.66,1,k),s=S(k*PI2*2)*S(PI*cl(k)),p={joy:e};p.hips={r:[0,0,s*.025]};p.chest={r:[-.04*e,0,s*.03]};p.head={r:[-.09*e,s*.05,s*.11+.05*e],t:[0,.02*e,0]};ear(p,'L',.05*e,.16*e+.08*Math.abs(s));ear(p,'R',.05*e,.16*e+.08*Math.abs(s));tail(p,{side:S(k*PI2*4)*.22*e});return p}
// ---- mix two poses, add one on top, or step from one to the other ----
const DB=[0,0],ODD=new Set(['f','yaw','air','joy','bud','fold','held','stone','lo','soft','done']),skip=n=>ODD.has(n);
export function mix(a,b,k){if(k<=0)return a;if(k>=1)return b;const l=n=>lerp(a[n]||0,b[n]||0,k),D0={L:[0,0,0,0],R:[0,0,0,0]},A0=a.lo||D0,B0=b.lo||D0,o={lo:{L:mixF(A0.L,B0.L,k),R:mixF(A0.R,B0.R,k)},soft:lerp(a.soft??.72,b.soft??.72,k),yaw:l('yaw'),air:l('air'),held:l('held'),fold:l('fold'),f:mixF(a.f,b.f,k),bud:mixF(a.bud||DB,b.bud||DB,k)};if(a.stone||b.stone){const s=b.stone||a.stone;o.stone=[s[0],s[1],s[2],s[3]*(b.stone?k:1-k)]}
  for(const n of new Set([...Object.keys(a),...Object.keys(b)])){if(skip(n))continue;const p=a[n]||{},q=b[n]||{};o[n]={r:eq(slerp(qo(p),qo(q),k)),t:mixF(p.t||Z,q.t||Z,k),s:mixF(p.s||O,q.s||O,k)}}return o}
const PAWS=['frontPaw.L','frontPaw.R','hindFoot.L','hindFoot.R'],sdOf=n=>n.endsWith('L')?1:-1;
export function plus(a,b){if(b.joy)a.f=mixF(a.f,GLEE,cl(b.joy*1.6));const kept=PAWS.map(n=>[n,fk(a,n)]);for(const n in b)if(!skip(n))plusTo(a,n,b[n]);if(b.lo)for(const s of['L','R'])ear(a,s,...b.lo[s]);for(const[n,w]of kept){const m=sdOf(n),e=eq(w.q);put(a,n[0]==='f',n.slice(-1),[w.x[0]*m,w.x[1],w.x[2]],[e[0],e[1]*m,e[2]*m])}return a}
// getting up, lying down: each paw is picked up and put where it's going, never dragged through the floor
export function blend(a,b,k){if(k<=0)return a;if(k>=1)return b;const A=PAWS.map(n=>fk(a,n)),B=PAWS.map(n=>fk(b,n)),p=mix(a,b,k);
  PAWS.forEach((n,i)=>{const w=[0,.5,.5,0][i]*.34,u=ez(w,w+.66,k),d=Math.hypot(B[i].x[0]-A[i].x[0],B[i].x[2]-A[i].x[2]),x=mixF(A[i].x,B[i].x,u),m=sdOf(n),e=eq(slerp(A[i].q,B[i].q,u));x[1]+=Math.min(.16,d*.35)*S(PI*u);put(p,n[0]==='f',n.slice(-1),[x[0]*m,x[1],x[2]],[e[0],e[1]*m,e[2]*m])});return p}
export const places=p=>Object.fromEntries([...PAWS,'head','chest'].map(n=>[n,fk(p,n).x]));
