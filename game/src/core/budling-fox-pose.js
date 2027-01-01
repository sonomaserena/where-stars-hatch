// How the Fox Budling moves (CH-34, 2.12). Everything from here to "joining them to the garden" is the studio page's own (experiments/fox-budling/pose.js),
// number for number; budling-fox.test.js holds the two together. Only the trot's pace, and his hind feet as he carries something along, were made for the garden.
// A pose is a list of small turns (x, y, z in radians), shifts and stretches for named bones; w is a turn about x made before the others. Paws are set down by where
// they belong and the leg turns to reach them, so a planted paw stays planted. f is his face, the Hatchling's 24 numbers (felt-fox.js), except that each brow's second
// number is how far its stitch sinks toward the eye. bud is how far each folded bud lifts, and fold how far both are laid back along his sides.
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
// ---- where his bones are ----
const RIG={root:{at:[0,0,0],rest:[0,0,0],par:null},hips:{at:[0,0.42,-0.42],rest:[0,0.42,-0.42],par:'root'},chest:{at:[0,0.56,0.4],rest:[0,0.98,-0.02],par:'hips'},head:{at:[0,0.44,0.02],rest:[0,1.42,0],par:'chest'},'frontUpr.L':{at:[0.29,0.02,0.18],rest:[0.29,1,0.16],par:'chest'},'frontPaw.L':{at:[-0.04,-0.66,0.31],rest:[0.25,0.34,0.47],par:'frontUpr.L'},'frontUpr.R':{at:[-0.29,0.02,0.18],rest:[-0.29,1,0.16],par:'chest'},'frontPaw.R':{at:[0.04,-0.66,0.31],rest:[-0.25,0.34,0.47],par:'frontUpr.R'},'hindUpr.L':{at:[0.48,0.14,0.12],rest:[0.48,0.56,-0.3],par:'hips'},'hindFoot.L':{at:[0.08,-0.38,0.36],rest:[0.56,0.18,0.06],par:'hindUpr.L'},'hindUpr.R':{at:[-0.48,0.14,0.12],rest:[-0.48,0.56,-0.3],par:'hips'},'hindFoot.R':{at:[-0.08,-0.38,0.36],rest:[-0.56,0.18,0.06],par:'hindUpr.R'}};
const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,b)=>a.map((v,i)=>v*b[i]);
const fk=(p,n)=>{if(!n)return{x:Z,q:[0,0,0,1],s:O};const b=RIG[n],o=p[n]||{},P=fk(p,b.par),at=add(b.at,o.t||Z);return{x:add(P.x,qv(P.q,mul(at,P.s))),q:qm(P.q,qo(o)),s:mul(P.s,o.s||O)}};
// put a paw's wrist at a place: to is [x out from his middle, y, z], turn is the paw's own [tip down, heading out, lean]
const put=(p,front,sd,to,turn=Z,lim=[.55,1.40])=>{const m=sd==='L'?1:-1,U=(front?'frontUpr.':'hindUpr.')+sd,F=(front?'frontPaw.':'hindFoot.')+sd,P=fk(p,RIG[U].par),ut=(p[U]||{}).t||Z,T=[to[0]*m,to[1],to[2]],e=sub(mul(qv(qi(P.q),sub(T,P.x)),P.s.map(v=>1/v)),add(RIG[U].at,ut)),d=RIG[F].at;
  const R=qt(d,e),k=cl(Math.hypot(...e)/Math.hypot(...d),...lim),left=sub(qv(qi(R),e).map(v=>v/k),d),q=Math.sqrt(k);      // a folded leg plumps rather than shrinking to nothing
  p[U]={r:eq(R),t:ut,s:[q,q,q]};p[F]={r:eq(qm(qi(qm(P.q,R)),qe([turn[0],turn[1]*m,turn[2]*m]))),t:sub(mul(add(left,d),[k/q,k/q,k/q]),d),s:[1/q,1/q,1/q]};return k};
const paws=(p,f,h)=>{for(const s of['L','R']){const g=typeof f==='function'?f(s):f,i=typeof h==='function'?h(s):h;if(g)put(p,1,s,g[0],g[1]);if(i)put(p,0,s,i[0],i[1])}};
const level=(p,r)=>{const P=fk(p,'chest');p.head={...(p.head||{}),w:0,r:eq(qm(qi(P.q),qe(r)))}};      // turn his head to face a way in the room, whatever his chest is doing
const plusTo=(p,n,o)=>{const a=p[n]||{};p[n]={r:add(a.r||Z,o.r||Z),t:add(a.t||Z,o.t||Z),s:mul(a.s||O,o.s||O),w:(a.w||0)+(o.w||0)}};
const WR=[.25,.34,.47],AN=[.56,.18,.06],SIDES=[['L',1],['R',-1]];      // his wrists and ankles as he sits
const sitPaws=p=>paws(p,[WR,Z],[AN,Z]),breathe=(t,k=1)=>S(t*PI2/3.1)*k;
// ---- ears: x tips them back, z leans them out, flop folds one over ----
const ear=(p,s,x=0,z=0,flop=0)=>{const m=s==='L'?1:-1;plusTo(p,'ear1.'+s,{r:[x*.45+flop*.06,-flop*.10*m,(-z*.60-flop*.34)*m]});plusTo(p,'ear2.'+s,{r:[x*.60+flop*.34,-flop*.14*m,(-z*.35-flop*.42)*m]});plusTo(p,'ear3.'+s,{r:[x*.5+flop*.22,0,(-z*.25-flop*.34)*m]})};
const ears=(p,x,z=0,flop=0)=>{ear(p,'L',x,z,flop);ear(p,'R',x,z,flop)};
// ---- one full brush, six bones, root to tip. up lifts each one toward his back, side swings it to his own left ----
const TN=6,SEG=.27,shape=(up,side=[0,0,0,0,0,0],len=1,fat=1,deep=fat)=>({up,side,len,fat,deep});
const TAILS={curl:shape([.36,.30,.38,.52,.70,.62],[.10,.05,.03,0,0,0],1.04,1.20),short:shape([.44,.26,.30,.36,.40,.30],undefined,.70,1.02),sweep:shape([.34,-.06,-.08,-.05,-.02,.16],[.44,.40,.36,.24,.10,.0],1.04,.96)};
const HANG=shape([-.16,-.16,-.12,.0,.06,.10]),STREAM=shape([.06,.04,.05,.06,.06,.06]),FLICK=shape([.70,.40,.26,.12,.06,.0],undefined,1.10,.97),HIGH=shape([.56,.44,.44,.46,.44,.36],undefined,1),PROUD=shape([.72,.36,.10,.20,.42,.55],undefined,1.04,.94);
let TAIL='curl',HOME=TAILS.curl;export const wearTail=k=>{TAIL=TAILS[k]?k:'curl';HOME=TAILS[TAIL]};
const short=()=>TAIL==='short',mine=T=>short()?{...T,len:T.len*.68,fat:T.fat*.90,deep:T.deep*.90}:T;      // a short tail stays short whatever it is doing
const mixT=(a,b,k)=>({up:mixF(a.up,b.up,k),side:mixF(a.side,b.side,k),len:lerp(a.len,b.len,k),fat:lerp(a.fat,b.fat,k),deep:lerp(a.deep,b.deep,k)});
const tail=(p,T,{up=0,side=0,w=0,t=Z}={})=>{for(let i=0;i<TN;i++)p['tail'+(i+1)]={r:[T.up[i]+(typeof up==='function'?up(i):up*(i?.5:1)),-(T.side[i]+(typeof side==='function'?side(i):side)),0],...(i?{t:[0,0,-(T.len-1)*SEG]}:{w,t,s:[T.fat,T.deep,T.deep]})}};
const late=(fn,lag)=>{const a=Array.from({length:TN},(_,i)=>fn(-i*lag));return{up:a.map((q,i)=>q.up[i]),side:a.map((q,i)=>q.side[i]),len:a[0].len,fat:a[0].fat,deep:a[0].deep}};      // every bone hears the news a little after the one before it
// ---- how alive he is while he sits ----
export function rest(t){const b=breathe(t),p={yaw:0,air:0,f:CALM,bud:[b*.03,S(t*PI2/3.1-.5)*.03]};p.trunk={s:[1+b*.006,1+b*.006,1+b*.008]};p.bust={s:[1+b*.008,1+b*.008,1+b*.012]};p.bib={r:[-b*.02,0,0]};p.head={r:[0,0,S(t*.8)*.010],t:[0,b*.010,0]};ears(p,S(t*1.3)*.012);tail(p,HOME,{side:i=>S(t*1.5-i*.5)*.010*i,up:i=>S(t*1.0-i*.4)*.010*i});return p}
// ---- sitting, looking from side to side ----
export const LOOK=7.9,YAW=.56;
export const turn=t=>{t=mod(t,LOOK);return -1+2*ez(.6,1.7,t)-2*ez(4.5,5.6,t)};
const blinkAt=t=>{t=mod(t,LOOK);const b=a=>hold(a,a+.11,a+.17,a+.33,t);return Math.max(b(.9),b(3.2),b(4.8))};
const lag=(t,tau,n=18)=>{let s=0,w=0;for(let i=0;i<n;i++){const d=i/n*tau*4,k=Math.exp(-d/tau);s+=turn(t-d)*k;w+=k}return s/w},twitch=(t,at)=>{const u=mod(t-at,LOOK);return u<.5?S(u/.5*PI2*1.5)*(1-u/.5):0};
export function look(t,calm=0){const g=1-calm,y=turn(t)*g,yb=lag(t,.16)*g,v=(turn(t+.03)-turn(t-.03))/.06*g,p=rest(t);p.f=blink(CALM,blinkAt(t));p.chest={r:[0,yb*YAW*.16,0]};
  plusTo(p,'head',{r:[Math.abs(v)*.03,(y-yb*.16)*YAW,-lag(t,.22)*.06*g],t:[0,-Math.abs(v)*.008,0]});const e=lag(t-.05,.10)*g-y;ear(p,'L',Math.abs(v)*.03+twitch(t,2.4)*.10*g,e*.18);ear(p,'R',Math.abs(v)*.03+twitch(t,6.4)*.10*g,-e*.18);
  for(let i=1;i<=TN;i++)plusTo(p,'tail'+i,{r:[0,(lag(t-i*.05,.16)*g-y)*.05,0]});sitPaws(p);return p}
// ---- on his feet. at() puts hips, chest and head where they're wanted: [height, how far forward, tipped by] ----
const at=(p,h,c,d)=>{const RH=RIG.hips.rest,RC=RIG.chest.rest,RD=RIG.head.rest,go=(from,a,to,rest)=>{const y=to[0]-from[0],z=to[1]-from[1];return[0,y*C(a)+z*S(a)-rest[1],-y*S(a)+z*C(a)-rest[2]]};p.hips={w:h[2],t:[0,h[0]-RH[1],h[1]-RH[2]]};p.chest={w:c[2]-h[2],t:go(h,h[2],c,sub(RC,RH))};p.head={w:d[2]-c[2],t:go(c,c[2],d,sub(RD,RC))};return p};
const slim=(p,k=1)=>{p.trunk={s:[1-.10*k,1,1-.14*k]};p.bust={s:[1-.03*k,1,1-.05*k]};return p};
const FX=.27,FZ=.50,BX=.44,BZ=-.50,HT=[.74,-.52,.60],CT=[1.02,.14,.10],DT=[1.44,.27,.02];      // standing: where his paws go, and his hips, chest and head
const standTail=(p,t,up=0)=>{const T=TAIL==='sweep'?mixT(STREAM,shape([.10,0,0,0,.05,.10],[.16,.16,.14,.10,.05,0]),.8):mixT(STREAM,HIGH,.45);tail(p,mine(T),{w:-HT[2],up:i=>(i?0:.10+up)+S(t*1.4-i*.5)*.02,side:i=>S(t*1.7-i*.5)*.02*(1+i*.4)})};
export const stand=t=>{const b=breathe(t),p=slim({yaw:0,air:0,f:blink(CALM,blinkAt(t)),bud:[b*.03,b*.03]});at(p,HT,CT,[DT[0]+b*.01,DT[1],DT[2]]);ears(p,S(t*1.3)*.012);standTail(p,t);paws(p,[[FX,WR[1],FZ],Z],[[BX,AN[1],BZ],Z]);return p};
// ---- the trot: opposite paws together, light on his toes, brush floating out behind. ph counts strides ----
// On his page he goes at one easy speed. The garden has him ambling at a tenth of that and running at eight times it, so here he takes longer strides and more of
// them, with a moment off the ground between once he runs. However fast he goes, a paw that's down travels back exactly as fast as he goes forward.
export const STEP=.84,STRIDE=.96,STROLL=STRIDE/STEP;     // seconds for a full stride, how far it goes, and how fast that is, in his units
const SW=.50,REACH=.66;                // how much of an easy stride each paw is in the air; and the furthest one travels while it's down
export const pace=u=>{const f=u<=STROLL?Math.min(1/STEP,.91+.25*u):Math.min(1/STEP+.44*(u-STROLL),4.4),stride=u/f,duty=Math.min(1-SW,REACH/Math.max(stride,.01));return{f,duty,reach:stride*duty/2}};   // strides a second; how much of one each paw is down; how far it reaches either way
export function walk(ph,t,go=STROLL){const{duty,reach:R}=pace(go),SW=1-duty,quick=smooth(cl((go-STROLL)/5)),u=mod(ph,1),b=C((u*2-.10)*PI2),up=.030*(1-b)*(1-.35*quick)-.07*quick,sf=S(u*PI2)*(1-.3*quick),p=slim({yaw:0,air:0,f:blink(CALM,mod(t*.21,1)<.04?1:0)});at(p,[HT[0]+up,HT[1],HT[2]+b*.02],[CT[0]+up,CT[1],CT[2]-b*.02],[DT[0]+up*1.05+b*.012,DT[1]+.02+.05*quick,DT[2]+b*.025*(1-.4*quick)]);
  p.hips.r=[0,0,sf*.040];p.chest.r=[0,sf*.05,-sf*.045];p.head.r=[0,-sf*.05,sf*.02];
  const go1=(front,s,o)=>{const k=mod(u-o,1),q=k<SW?-1+2*ez(0,1,k/SW):1-2*(k-SW)/(1-SW),a=k<SW?S(k/SW*PI):0;front?put(p,1,s,[FX-.02,WR[1]+a*.24,FZ+q*R+a*.02],[a*.60,0,0]):put(p,0,s,[BX,AN[1]+a*.18,BZ+q*R],[a*.45,0,0])};
  go1(1,'L',0);go1(0,'R',0);go1(1,'R',.5);go1(0,'L',.5);ears(p,.08+.10*quick+S((u*2-.32)*PI2)*.05,0);p.bib={r:[-S((u*2-.2)*PI2)*.07-.04,0,0]};const k=S((u*2-.3)*PI2);p.bud=[.06+k*.05,.06+k*.05];
  tail(p,mine(mixT(STREAM,HIGH,.26)),{w:-HT[2],up:i=>S((u*2-.18-i*.10)*PI2)*(.045+.018*i)*(1-.35*quick)+(i?0:.16),side:i=>S((u-i*.07)*PI2)*(.05+.022*i)});return p}
// ---- the tall step: he draws himself up and lifts one paw at a time, high and slow ----
export const TALL=3.6;
export function tall(t){const u=mod(t/TALL,1),p=slim({yaw:0,air:0,f:blink(face(eye(),null,mouth({wide:.95})),blinkAt(t)),bud:[.22,.22]}),s2=S(u*PI2),R=.13,ord=[['L',1,0],['R',0,.25],['R',1,.5],['L',0,.75]];at(p,[HT[0]+.05,HT[1],HT[2]-.04],[CT[0]+.10,CT[1]-.02,CT[2]-.08],[DT[0]+.15,DT[1]-.04,DT[2]-.06]);p.hips.r=[0,0,s2*.035];p.hips.t[0]=-s2*.03;p.chest.r=[0,0,-s2*.03];
  for(const[s,f,o]of ord){const k=mod(u-o,1),w=.25,a=k<w?S(k/w*PI):0,q=k<w?-1+2*ez(0,1,k/w):1-2*(k-w)/(1-w);f?put(p,1,s,[FX,WR[1]+a*.42,FZ+q*R+a*.16],[a*.55,0,0]):put(p,0,s,[BX,AN[1]+a*.26,BZ+q*R],[a*.40,0,0])}
  ears(p,-.03);p.bib={r:[-.04,0,0]};tail(p,mine(mixT(HIGH,PROUD,.5)),{w:-HT[2]+.04,side:i=>S(u*PI2-i*.35)*.05});return p}
// ---- the hop, timed from his clips: gather, half a second in the air, land front then back, and the brush says it all again a beat later ----
export const HOP=2.45;const UP=.72,DOWN=1.24;
const hopTail=u=>u<UP-.10?HOME:u<DOWN+.10?mixT(mixT(mixT(HOME,mine(HANG),(TAIL==='sweep'?.15:.8)*ez(UP-.06,UP+.10,u)),mine(STREAM),ez(UP+.18,DOWN-.10,u)),mine(FLICK),ez(DOWN-.10,DOWN+.10,u)):mixT(mine(FLICK),HOME,ez(DOWN+.26,DOWN+.90,u));
export function hop(t){const u=mod(t,HOP),a=(u-UP)/(DOWN-UP),air=a>0&&a<1?4*a*(1-a):0,v=a>0&&a<1?1-2*a:0,p=rest(t),cr=hold(.10,.52,.58,UP+.02,u),push=bell(UP-.14,UP,UP+.16,u),sink=bell(DOWN-.02,DOWN+.12,DOWN+.55,u),c=cr+sink*.9,fly=hold(UP-.05,UP+.12,DOWN-.12,DOWN+.03,u);
  p.air=air*.62;plusTo(p,'hips',{r:[cr*.08-fly*.10+(v<0?-v*.12:0),0,0],t:[0,push*.05*(1-fly),0],s:[1+c*.04,1-c*.10+push*.06,1+c*.03]});plusTo(p,'trunk',{s:[1-fly*.05,1,1-fly*.06]});plusTo(p,'chest',{r:[cr*.10-push*.08,0,0],t:[0,-c*.04,0]});plusTo(p,'head',{r:[cr*.08-push*.10+sink*.10,0,S(Math.floor(t/HOP)*2.1)*.06*air],t:[0,-c*.03+push*.02,cr*.03]});
  for(const[s]of SIDES){put(p,1,s,[WR[0]+fly*.05,WR[1]+fly*.10,WR[2]+fly*.16],[-fly*.25+(v<0?-v*.15:0),0,0]);put(p,0,s,[AN[0],AN[1]-fly*.06,AN[2]-fly*.16],[fly*.42,0,0])}
  ears(p,v>0?v*.22:v*.10,fly*.05-sink*.08);p.bib={r:[-v*.25*fly,0,0]};tail(p,late(d=>hopTail(u+d),.030),{side:i=>S((u-DOWN)*8-i*.5)*.05*hold(DOWN,DOWN+.1,DOWN+.3,HOP,u)});const fl=hold(UP,UP+.14,DOWN+.2,DOWN+.8,u);p.bud=[fl*.5+S(u*26)*.08*fl,fl*.5-S(u*26)*.08*fl];
  p.f=mixF(CALM,GLEE,hold(UP-.02,UP+.10,DOWN+.45,HOP-.2,u));if(cr>0)p.f=blink(p.f,bell(.16,.28,.44,u));p.f[1]=p.f[6]=Math.max(p.f[1],bell(DOWN-.02,DOWN+.12,DOWN+.5,u));return p}
// ---- the pounce: down in front with his brush high, a wiggle, off he goes, forepaws first to land, then up again. His body never stretches in the air ----
export const POUNCE=5.0;const LEAP=2.20,LAND=2.74;
const LO=[[.84,-.56,1.00],[.56,.10,.34],[.46,.54,.0]];
const bow=(t,wig=0,deep=1)=>{const p=slim({yaw:0,air:0,f:CALM,bud:[.10,.10],fold:deep}),m=(a,b)=>mixF(a,b,deep);at(p,m(HT,LO[0]),m(CT,LO[1]),m(DT,LO[2]));p.hips.t[0]=wig*.06;p.hips.r=[0,wig*.10,wig*.08];p.chest.r=[0,-wig*.07,-wig*.05];p.head.r=[0,wig*.02,-wig*.03];p.bib={r:[.55*deep,0,0],s:[1,1-.15*deep,1]};
  for(const[s]of SIDES)put(p,1,s,[lerp(FX,.42,deep),WR[1],lerp(FZ,.86,deep)],[0,.16*deep,0]);paws(p,null,[[BX+.02,AN[1],BZ],Z]);tail(p,mine(PROUD),{w:-.72*deep-HT[2]*(1-deep),side:i=>wig*(.10+.04*i)});return p};
const over=k=>{const p=slim({yaw:0,air:0,f:CALM,bud:[.45,.45]}),n=-.42+.95*k;at(p,[.80+.06*k,-.50,.60+n*.55],[1.02-n*.20,.16,.10+n*.55],[1.42-n*.30,.30+n*.06,.02+n*.34]);for(const[s]of SIDES){put(p,1,s,[FX,.62-.26*k,.62+.06*k],[.25-.45*k,0,0]);put(p,0,s,[BX,.40+.04*k,-.80-.04*k],[.95-.3*k,0,0])}p.bib={r:[.12*k,0,0]};tail(p,mine(mixT(STREAM,HIGH,k*.75)),{w:-(.60+n*.55)});return p};
const caught=t=>{const p=bow(t,0,.42);paws(p,[[FX+.03,WR[1],FZ+.14],Z],[[BX,AN[1],BZ],Z]);return p};      // landed: forepaws take it, chest dips, hind paws arrive under him
export function pounce(t){const u=mod(t,POUNCE),a=cl((u-LEAP)/(LAND-LEAP)),wig=S((u-.85)*PI2*2.4)*hold(.85,1.1,1.85,2.05,u);let p=look(t,1);
  p=blend(p,bow(t,wig),ez(.10,.80,u));p=mix(p,over(a),ez(LEAP-.10,LEAP+.10,u));const push=ez(LEAP-.10,LEAP-.09,u)*(1-ez(LEAP+.01,LEAP+.09,u));if(push>0)for(const s of['L','R']){const w=fk(p,'hindFoot.'+s),m=s==='L'?1:-1,q=mixF([w.x[0]*m,w.x[1],w.x[2]],[BX+.02,AN[1]-(a>0&&a<1?4*a*(1-a)*.52:0),BZ],push);put(p,0,s,q,[.5*(1-push),0,0])}p=mix(p,caught(t),ez(LAND-.10,LAND+.04,u));const late2=ez(LAND-.10,LAND-.02,u)*(1-ez(LAND+.04,LAND+.20,u));if(late2>0)for(const s of['L','R']){const w=fk(p,'hindFoot.'+s),m=s==='L'?1:-1;put(p,0,s,[w.x[0]*m,w.x[1]+.26*late2,w.x[2]-.06*late2],[.5*late2,0,0])}if(u>LAND+.20)p=blend(p,stand(t),ez(LAND+.22,LAND+.80,u));if(u>LAND+.80)p=blend(p,look(t,1),ez(LAND+.90,LAND+1.80,u));
  p.air=(a>0&&a<1?4*a*(1-a):0)*.52;ears(p,wig?-.06:p.air*.2+bell(LAND,LAND+.1,LAND+.5,u)*.10);
  const eager=face(eye(0,0,0,0,1.04),null,mouth({wide:.95})),sly=face(eye(.10,0,.12,0),null,mouth({wide:.9,x:.01}),{smirk:.35});p.f=mixF(mixF(mixF(mixF(CALM,eager,ez(.2,.6,u)),sly,hold(.9,1.15,1.8,2.1,u)),GLEE,ez(LEAP,LEAP+.15,u)),CALM,ez(LAND+1.0,LAND+1.6,u));p.f=blink(p.f,bell(LAND+1.45,LAND+1.55,LAND+1.72,u));return p}
// ---- the nap: curled round on his side, chin on his paws, brush drawn over like a blanket, its tip lifting a little as he breathes ----
export function nap(t){const b=S(t*PI2/4.2),p={yaw:-1.05,air:0,f:ASLEEP.slice(),bud:[-.10,-.10],fold:1};at(p,[.58,-.52,.80],[.64,.12,.66],[.29,.60,.08]);
  p.trunk={s:[1+b*.008,1,1+b*.016]};p.chest.r=[0,.14,0];p.bust={s:[.96,.96,.94+b*.014]};p.bib={r:[.55,0,0],s:[.94,.80,.8]};p.head.r=[.0+b*.005,.80,.10];p.head.t[0]=.10;p.head.t[1]+=b*.008;
  put(p,1,'L',[.62,WR[1],.86],[0,.75,0]);put(p,1,'R',[.30,WR[1],1.00],[0,-.30,0]);put(p,0,'L',[.60,AN[1]+.02,-.10],[0,.35,0]);put(p,0,'R',[.56,AN[1]+.02,-.24],[0,.1,0]);ears(p,.10,.08+S(t*.9)*.01);
  const T=short()?shape([.18,.06,.02,.0,.02,.06],[.90,.72,.60,.50,.40,.30],1.0,.90):shape([.16,.02,.0,.0,.03,.06+b*.03],[1.05,.66,.58,.50,.44,.30],1.34,.94);tail(p,T,{w:-.80,t:[.16,-.06,.14]});return p}
// ---- the sleepy stretch: forepaws out and low, rump up, brush up, and a big yawn; then a shake ----
export const STRETCH=5.0;
export function stretch(t){const k=ez(.20,1.30,t),y=hold(.95,1.6,2.7,3.3,t),q=S(t*17)*.008*y,sh=t>4.0?S((t-4.0)*24)*Math.exp(-(t-4.0)*4)*ez(4.0,4.1,t):0;let p=blend(look(t,1),bow(t,0),k);if(k>=1)plusTo(p,'hips',{t:[0,.03*y,-.03*y]});plusTo(p,'head',{r:[-.16*y,sh*.10,.06*y+q],t:[0,.05*y,-.02*y]});if(k>=1)paws(p,[[.42,WR[1],.86],[0,.16,0]],[[BX+.02,AN[1],BZ],Z]);
  if(t>3.1)p=blend(p,look(t,1),ez(3.1,4.3,t));ears(p,.14*y,.16*y);ear(p,'L',sh*.25,0);ear(p,'R',-sh*.25,0);p.bud=[.25*y,.25*y];p.f=mixF(CALM,face(eye(0,1),null,mouth({open:1,wide:1.0}),{blush:.3}),y);p.f[1]=p.f[6]=hold(.45,.80,3.1,3.6,t);return p}
// ---- the sweep: seated, the full brush comes down and goes from one side right round to the other, twice ----
export const SWISH=6.2;
export function swish(t){const u=cl(t,0,SWISH),low=hold(.10,.80,5.1,5.9,u),p=rest(t),way=x=>ez(.5,1.3,x)-2*ez(1.7,2.6,x)+2*ez(3.0,3.9,x)-ez(4.3,5.1,x),g=late(d=>{const k=way(u+d),n=1-Math.abs(k);return shape([.22+.06*n,.10*n-.02,-.04,-.05,-.02,.10],[.80*k,.42*k,.36*k,.30*k,.18*k,.06*k],short()?.68:1.06,short()?.88:.95)},.055);
  tail(p,mixT(HOME,g,low),{t:[low*way(u)*.14,.05*low,0]});const h=way(u-.12),hp=way(u-.20);p.chest={r:[0,h*.06,0]};plusTo(p,'head',{r:[-.03*low,h*.40,hp*.08]});p.bud=[.30*low,.30*low];sitPaws(p);p.f=mixF(CALM,face(eye(),null,mouth({open:.35,wide:.9}),{blush:.1}),hold(.6,1.0,4.7,5.3,u));p.f=blink(p.f,Math.max(bell(1.75,1.88,2.05,u),bell(3.05,3.18,3.36,u)));return p}
// ---- looking round at his buds: he turns to see them, they flutter, still folded, and settle ----
export const PEEK=6.4;
export const budLift=(u,o=0)=>{u-=o;return bell(1.4,1.56,1.85,u)*.55+(u>1.95&&u<2.6?Math.max(0,S((u-1.95)*PI*4.6))*.25:0)+hold(2.8,3.4,4.5,4.9,u)};
export function peek(t){const u=mod(t,PEEK),k=hold(.1,1.3,5.1,6.1,u),l=budLift(u),l2=budLift(u,.07),p=rest(t);p.yaw=1.70*k;p.fold=.25*k;p.chest={r:[0,-.14*k,0]};plusTo(p,'head',{r:[.02*k-.05*l,-.66*k,-.06*k]});p.bud=[l,l2];ears(p,-.04*l,.04*k);sitPaws(p);p.f=mixF(CALM,GLEE,hold(2.7,3.0,4.8,5.3,u));p.f=blink(p.f,bell(.3,.42,.6,u));return p}
// ---- a river pebble, grown-up size: both pads on it, clear of his bib, a little waddle, and down again. p.stone is its middle ----
// ph and go are his shuffle, reach how far a hind foot goes either way, and stone the garden's pebble, [half its width, how high its middle lies].
export const CARRY=9.0,HELD=2.4,LOWER=6.7,OVER=8.9,STONE=[.34,.20,.24];
export function carry(t,u=mod(t,CARRY),{ph=u/1.3,go=hold(2.4,2.9,6.1,6.6,u),reach=0,stone:[wide,low]=STONE}={}){const dn=hold(.1,.9,1.3,2.1,u)+hold(6.9,7.6,8.1,8.9,u),up=hold(1.3,2.2,6.7,7.6,u),s=S(ph*PI2)*go,b=breathe(t),p=rest(t);
  plusTo(p,'hips',{r:[-.05*up,s*.04,s*.05],t:[-s*.04,Math.abs(s)*.02,-.03*up]});p.chest={r:[.34*dn-.08*up,-s*.03,-s*.02],t:[0,-.10*dn+.02*up,.06*dn]};plusTo(p,'head',{r:[.06*dn+.06*up,S(t*.7)*.14*go,-s*.04],t:[0,.02*up-.02*dn,.04*dn]});p.bib={r:[.20*dn+.10*up,0,0]};
  const foot=m=>{const k=mod(ph+(m>0?0:.5),1);return(k<.5?1-4*k:-1+2*ez(.5,1,k))*reach*go};
  const G=[0,low,1.12],T=[0,.74,1.10],k=ez(1.3,2.2,u)*(1-ez(6.7,7.6,u)),st=[G[0]-s*.04,lerp(G[1],T[1],k)+Math.abs(s)*.02,lerp(G[2],T[2],k)],near=hold(.5,1.2,7.7,8.5,u);p.stone=[...st,hold(-1,-.5,8.5,8.9,u)];
  paws(p,sd=>{const m=sd==='L'?1:-1;return[[lerp(WR[0],wide+.09+st[0]*m,near),lerp(WR[1],st[1]-.03+(.33-low)*(1-k),near)+.12*S(PI*near)*(near<1),lerp(WR[2],st[2]-.27,near)],[-1.25*near,-.25*near,.75*near]]},sd=>{const m=sd==='L'?1:-1,k=reach?cl(-s*m):0;return[[AN[0],AN[1]+(.05+reach*.3)*k,AN[2]+foot(m)],[.15*k,0,0]]});p.held=near;p.bud=[.12*up,.12*up];tail(p,HOME,{side:i=>s*.05+S(t*1.5-i*.5)*.01*i});p.f=blink(mixF(CALM,face(eye(0,0,0,0,1.02),null,mouth({wide:1.05})),up),blinkAt(t));return p}
// ---- CH-34's faces, r02. r: his head's turn; e: ears back; z: ears out, a number or one a side; fl, fr: how far each folds, his own left first; bud: how far his buds lift ----
const M=(f,r,x={})=>({f,r,...x});
export const MOODS={
  neutral:M(CALM,Z),
  happy:M(face(eye(),null,mouth({open:.62,wide:.92}),{blush:.10}),[-.03,0,0],{bud:.25}),
  delighted:M(face(eye(0,1),null,mouth({open:1,wide:1.06}),{blush:.40}),[-.07,0,0],{b:1,z:-.04,bud:.45}),
  curious:M(face(eye(0,0,0,0,1.05),null,mouth({wide:.80})),[-.13,.34,.17],{e:-.10,z:-.04}),
  sleepy:M(face(eye(1),null,mouth({wide:.72}),{blush:.10}),[.15,0,0],{t:[0,-.05,.03],e:.10,z:.42,bud:-.35}),
  surprised:M(face(eye(0,0,0,0,1.06),null,mouth({o:1,tall:.05}),{brow:[-.15,-.25]}),[-.05,0,0],{t:[0,.03,-.03],start:1,e:.14,z:.40,puff:1,bud:.40}),
  content:M(face(eye(0,1),null,mouth({wide:.82}),{blush:.20}),[.01,0,.02]),
  affectionate:M(face(eye(.24,0,-.22,1,1),null,mouth({curve:.55,wide:.72}),{blush:.45,smirk:.35,brow:[-.7,.45]}),[.05,0,.13],{z:[.10,.22]}),
  mischievous:M(face(eye(0,1),eye(),mouth({wide:.85,x:.01}),{smirk:.55,blush:.1}),[.01,0,-.03],{z:.02,e:-.04}),
  determined:M(face(eye(.28,0,.36,1),null,mouth({wide:.62,curve:.25}),{brow:[.9,.75]}),[.05,0,0],{t:[0,-.01,.05],e:-.08}),
  bashful:M(face(eye(.40,0,-.18,1),null,mouth({wide:.62,curve:.7}),{blush:.9,brow:[-.8,.5]}),[.13,.16,.12],{t:[0,-.03,.02],shy:1,e:.10,z:[.28,.05]}),
  confused:M(face(eye(0,0,0,0,1.02),null,mouth({wob:1,wide:.85}),{brow:[-.5,.2],browR:[.2,-.2]}),[-.03,0,.24],{z:[.52,.0]}),
  proud:M(face(eye(.44,0,-.10,1),null,mouth({wide:.72}),{blush:.1,brow:[-.3,.1]}),[-.20,.30,-.04],{t:[0,.03,-.02],c:1,e:.08,puff:.7,bud:.50}),
  upset:M(face(eye(.36,0,-.26,1),null,mouth({curve:-1,wide:.80}),{blush:.35,brow:[-.9,.6]}),[.12,0,0],{t:[0,-.04,.03],e:.14,z:.30,bud:-.35})};
export function mood(n,t,age=9){const m=MOODS[n],p=rest(t);p.f=blink(m.f,(m.f[0]<.5&&m.f[1]<.5?blinkAt(t+1.3):0)*.95);const b=m.b?Math.abs(S(t*PI2*.9))*.05:m.start?bell(0,.11,.36,age)*.10:0;if(b)plusTo(p,'hips',{t:[0,b*.6,0],s:[1-b*.2,1+b*.5,1-b*.2]});
  if(m.c){p.chest={r:[-.08,0,0]};plusTo(p,'bust',{s:[1.03,1.02,1.05]})}if(m.puff)plusTo(p,'bib',{s:[1+.05*m.puff,1,1+.10*m.puff]});plusTo(p,'head',{r:m.r,t:m.t||Z});const e=(m.e||0)+(m.start?bell(0,.10,.45,age)*.12:0),z=Array.isArray(m.z)?m.z:[m.z||0,m.z||0];ear(p,'L',e,z[0],m.fl||0);ear(p,'R',e,z[1],m.fr||0);
  const k=m.bud||0,fl=m.b?S(t*PI2*2.4)*.16:0;p.bud=[p.bud[0]+k+fl,p.bud[1]+k-fl];paws(p,s=>m.shy&&s==='L'?[[.44,1.16,1.00],[-1.45,-.30,-.30]]:[WR,Z],[AN,Z]);
  if(m.c&&TAIL==='curl')plusTo(p,'tail2',{r:[-.22,0,0]});const wag=m.b?.13:n==='happy'?.08:n==='mischievous'?.06:0;if(wag)for(let i=1;i<=TN;i++)plusTo(p,'tail'+i,{r:[0,S(t*PI2*1.2-i*.45)*wag*(.4+.10*i),0]});return p}
// a pat: he pushes his head up into your hand, ears flat, brush going; k runs 0 to 1
export const PAT=1.7;
export function lean(k){const e=hold(0,.22,.66,1,k),s=S(k*PI2*2)*S(PI*cl(k)),p={joy:e};p.hips={r:[0,0,s*.025]};p.chest={r:[-.04*e,0,s*.03]};p.head={r:[-.09*e,s*.05,s*.12+.05*e],t:[0,.02*e,0]};ears(p,.18*e,.20*e);for(let i=1;i<=TN;i++)p['tail'+i]={r:[0,S(k*PI2*4-i*.5)*.09*e,0]};return p}
// ---- mix two poses, add one on top, or step from one to the other ----
const DB=[0,0],ODD=new Set(['f','yaw','air','joy','bud','fold','held','stone']),skip=n=>ODD.has(n);
export function mix(a,b,k){if(k<=0)return a;if(k>=1)return b;const l=n=>lerp(a[n]||0,b[n]||0,k),o={yaw:l('yaw'),air:l('air'),held:l('held'),fold:l('fold'),f:mixF(a.f,b.f,k),bud:mixF(a.bud||DB,b.bud||DB,k)};if(a.stone||b.stone){const s=b.stone||a.stone;o.stone=[s[0],s[1],s[2],s[3]*(b.stone?k:1-k)]}
  for(const n of new Set([...Object.keys(a),...Object.keys(b)])){if(skip(n))continue;const p=a[n]||{},q=b[n]||{};o[n]={r:eq(slerp(qo(p),qo(q),k)),t:mixF(p.t||Z,q.t||Z,k),s:mixF(p.s||O,q.s||O,k)}}return o}
const PAWS=['frontPaw.L','frontPaw.R','hindFoot.L','hindFoot.R'],sdOf=n=>n.endsWith('L')?1:-1;
export function plus(a,b){if(b.joy)a.f=mixF(a.f,GLEE,cl(b.joy*1.6));const kept=PAWS.map(n=>[n,fk(a,n)]);for(const n in b)if(!skip(n))plusTo(a,n,b[n]);for(const[n,w]of kept){const m=sdOf(n),e=eq(w.q);put(a,n[0]==='f',n.slice(-1),[w.x[0]*m,w.x[1],w.x[2]],[e[0],e[1]*m,e[2]*m])}return a}
// getting up, lying down: each paw is picked up and put where it's going, never dragged through the floor
// (near, for the garden: a hind paw passing under his hip never folds the leg shorter than this, or his thigh would whip round)
export function blend(a,b,k,near=0){if(k<=0)return a;if(k>=1)return b;const A=PAWS.map(n=>fk(a,n)),B=PAWS.map(n=>fk(b,n)),p=mix(a,b,k);
  PAWS.forEach((n,i)=>{const w=[0,.5,.5,0][i]*.34,u=ez(w,w+.66,k),d=Math.hypot(B[i].x[0]-A[i].x[0],B[i].x[2]-A[i].x[2]),x=mixF(A[i].x,B[i].x,u),m=sdOf(n),e=eq(slerp(A[i].q,B[i].q,u));x[1]+=Math.min(.16,d*.35)*S(PI*u);if(near&&i>1){const h=fk(p,'hindUpr.'+n.slice(-1)).x,far=Math.hypot(x[0]-h[0],x[2]-h[2]);if(far<near)x[1]=Math.max(AN[1],Math.min(x[1],h[1]-Math.sqrt(near*near-far*far)))}put(p,n[0]==='f',n.slice(-1),[x[0]*m,x[1],x[2]],[e[0],e[1]*m,e[2]*m])});return p}
// ---- joining them to the garden ----
// creaturePose() for him, with the Hatchling's inputs (felt-fox.js) and some of his own: peek, the seconds since he began to look round at his buds; carry, 1 while
// he has something to hold; tall, the seconds since he began to step high; and spring, how far through a hop he is (in the hop's own seconds) when the garden
// itself carries him through the air, so here he only gathers, tucks up his paws and lands.
/** The garden's pebble, as half its width and how high its middle lies on the grass, in his units */
export const pebble=unit=>[.44*.23*unit,.15*.23*unit];
/** Where its middle is as his paws close on it (ahead of him, in his units); how long he takes to have it up, and to let it go; and how fast he goes with it */
export const LOAD={ahead:1.12,up:HELD+.3,down:OVER-LOWER+.1,pace:.20};
/** When the hop leaves the ground and comes down, and when the pounce does, in their own seconds; how high each goes, in his units; and how fast the tall step covers ground */
export const SPRING={up:UP,down:DOWN,high:.62},LEAPS={up:LEAP,down:LEAP+.32,high:.52},TREAD=.26/(.75*TALL);
// The studio let him hang in the air a beat longer than things fall. In the garden his hop and his pounce go as high and look the same, but come down when they should
// (D-201: only a Bloom flies): the same pictures, gone through faster while he's off the ground.
const AIR=.35,brisk=(t,up,down,air)=>t<=up?t:t<up+air?up+(t-up)*(down-up)/air:t+down-up-air;
const waddled=go=>{const f=Math.max(1/1.3,go/.62);return{f,reach:go/f/4}};
const memory=new WeakMap(),during=(x,long,a,b)=>x==null||x<0||x>long?0:Math.min(ez(0,a,x),1-ez(long-b,long,x)),KEYS=['W','N','C','V','S','L','U','H','J','T'];
// how quickly each comes on and goes: W trotting, N asleep, C carrying, V looking round, S sweeping his brush, L pouncing, U stepping high, H in the air, J hopping for joy, T tucked up in bed
const ON={W:3.4,N:.55,C:4,V:2,S:3.2,L:4.5,U:3,H:6.5,J:6.6,T:.7},OFF={W:2.8,N:.7,C:2.5,V:1.4,S:2.6,L:2.8,U:3,H:3.2,J:3.2,T:.7};
// As his head goes down or round, the cheek on that side comes back against the bud. The bud is laid further back along his side, only as far as it takes: p.fold says
// how far he means to lay both back, and this is how far each really goes. Everything else about the pose is left alone.
const CHEEK=[.95,.30,-.05];
export const tuck=p=>{const H=fk(p,'head'),K=fk(p,'chest');return[1,-1].map((m,i)=>{const c=qv(qi(K.q),sub(add(H.x,qv(H.q,[CHEEK[0]*m,CHEEK[1],CHEEK[2]])),K.x)),low=Math.max(0,.70-c[1]);return Math.max(p.fold||0,Math.min(2.4,low*(5.5-(c[2]<0?4:7)*c[2])+Math.min(1,low*8)*Math.max(0,p.bud?.[i]||0)*2))})};
export function foxBudlingPose(B,s){
  const still=!!s.reduced,t=still?0:s.t,wig=still?0:cl(s.wiggle||0),sleep=!!s.asleep,going=!!s.moving&&!still&&!sleep,want=s.expression||null,much=cl(s.intensity??1),on=(x,long)=>x!=null&&x>=0&&x<long&&!still&&!sleep;
  if(want&&!MOODS[want])throw RangeError('Unknown expression or intensity');
  wearTail(s.tail);
  s={...s,cheer:s.cheer==null?null:brisk(s.cheer,UP,DOWN,AIR),pounce:s.pounce==null?null:brisk(s.pounce,LEAP,LAND,LEAPS.down-LEAP)};
  const sw=s.swish??s.rock,go0=going?(s.speed??1.4)*B.unit:0,C0=s.carry&&!sleep?1:0,H0=on(s.spring,HOP-.3)?1:0,L0=on(s.pounce,POUNCE-.35)&&!C0&&!H0?1:0,free=!going&&!sleep&&!C0&&!H0&&!L0;
  const to0={W:going&&!C0&&!H0&&!L0?1:0,N:sleep?1:0,C:C0,V:free&&on(s.peek,PEEK)?1:0,S:free&&on(sw,SWISH-.4)?1:0,L:L0,U:free&&on(s.tall,1e9)?1:0,H:H0,J:free&&on(s.cheer,HOP-.3)?1:0,T:s.tucked?1:0};
  const clock={V:s.peek||0,S:sw||0,L:s.pounce||0,U:s.tall||0,H:s.spring||0,J:s.cheer||0};
  let K={...to0},at0={...clock},go=go0,ph=t*pace(go0).f,cp=t*waddled(go0).f,cu=3,cg=going&&C0?1:0,mood0=want,F=want?much:0,age=9,pat=wig>0?{k:t/PAT%1,e:wig}:null,yawn=null;
  if(s.trail&&!still){
    const m=memory.get(s.trail)||{t:s.t,K:{...to0},at:{...clock},go,ph:0,cp:0,cu:C0?cu:0,cg,mood:mood0,F,age,pat:null,wig:0,yawn,pull:0},dt=s.t-m.t,to=(a,b,r)=>a+Math.sign(b-a)*Math.min(Math.abs(b-a),dt*r);
    if(dt>=0&&dt<.5){
      // a pebble is picked up, kept as long as it's wanted and set down again; let go of too soon, he only puts it back the way it came
      if(C0){if(m.cu>HELD+.01)m.cu=m.cu>=LOWER?Math.max(0,HELD-(m.cu-LOWER)):HELD;m.cu=Math.min(HELD,m.cu+dt)}
      else if(m.cu>0){if(m.cu>=HELD-.01&&m.cu<LOWER)m.cu=LOWER;m.cu=m.cu>=LOWER?m.cu+dt:m.cu-dt;if(m.cu<=0||m.cu>OVER)m.cu=0}
      if(m.cu>0){for(const k of KEYS)to0[k]=k==='C'||to0[k]&&'NT'.includes(k)?1:0}
      if(!to0.N)to0.T=m.K.T;else if(m.K.N<=0)m.K.T=to0.T;   // he gets up from whichever way he was lying
      for(const k of KEYS){const was=m.K[k];m.K[k]=to(was,to0[k],k==='N'&&s.hurry&&!to0.N?2.6:k==='W'&&to0[k]&&m.K.V>0?1.6:(to0[k]?ON:OFF)[k]*(to0[k]&&Math.max(m.K.W,m.K.U,k==='L'?0:m.K.L)>.05&&'CLH'.includes(k)?.5:1));if(k in clock)m.at[k]=to0[k]?clock[k]:m.at[k]+dt}   // whatever he was in the middle of goes on as it fades
      if(m.K.W<.1&&going&&!C0)m.go=go0;else m.go+=(go0-m.go)*Math.min(1,dt*9);
      m.ph+=dt*pace(m.go).f;m.cg=to(m.cg,going&&C0?1:0,2.5);if(m.cg>0)m.cp+=dt*waddled(m.go).f;
      if(m.mood===want){m.F=to(m.F,want?much:0,3.6);m.age+=dt}else if((m.F=to(m.F,0,5))<=0){m.mood=want;m.age=0}   // one feeling fades before the next begins
      if(wig>.5&&wig>m.wig+.2&&!m.pat)m.pat={k:0,e:Math.min(1,wig/.8)};else if(m.pat&&(m.pat.k+=dt/PAT)>=1)m.pat=null;   // a pat plays right through
      if((s.stretch||0)>m.pull+.2)m.yawn=0;else if(m.yawn!=null&&m.K.N<.4&&(m.yawn+=dt)>STRETCH)m.yawn=null;
    }else Object.assign(m,{K:{...to0},at:{...clock},go,cu:C0?HELD:0,cg,mood:mood0,F,age,pat:null,yawn});
    m.t=s.t;m.wig=wig;m.pull=s.stretch||0;memory.set(s.trail,m);K=Object.fromEntries(KEYS.map(k=>[k,smooth(m.K[k])]));at0=m.at;({go,ph,cp,cu,cg,age,pat,yawn}=m);mood0=m.mood;F=smooth(m.F)}
  const{W,N,C:held,V,S:swK,L:leap,U:high,H:fly,J:hopK}=K,A=1-N,yk=yawn==null?0:during(yawn,STRETCH,.15,.2);
  const glad=want||hopK||fly?0:smooth(cl(s.delight||0))*(pat?.4:1),busy=Math.max(F,glad,hopK,leap,swK,yk,V,held,high,fly);
  let p=look(t,still?1:smooth(Math.max(busy,W,N))),air=0;
  const wears=(g,k=1)=>{if(mood0&&F>0){g.f=mixF(g.f,MOODS[mood0].f,F);plusTo(g,'head',{r:MOODS[mood0].r.map(x=>x*.5*k*F)})}return g};   // busy with something, his face and the turn of his head stay with what he's feeling
  const upTo=(g,k)=>{p=blend(p,g,k,.44);return p};
  if(s.drowsy&&!want)p=mix(p,mood('sleepy',t),.5);
  if(mood0)p=mix(p,mood(mood0,t,age),F);
  if(glad>0)p=mix(p,mood('delighted',t),glad);
  if(swK)p=mix(p,swish(Math.min(at0.S,SWISH-.01)),swK);
  if(V)p=mix(p,peek(Math.min(at0.V,PEEK-.01)),V);
  if(hopK)p=mix(p,hop(Math.min(at0.J,HOP-.01)),hopK);
  if(yk)upTo(stretch(yawn),yk);
  if(high)upTo(wears(tall(at0.U),.4),high);
  if(W>0){const g=walk(ph,t,go);if(s.drowsy)ears(g,0,.30);upTo(wears(g),W)}
  if(leap)upTo(pounce(Math.min(at0.L,POUNCE-.01)),leap);
  if(held)upTo(wears(carry(t,cu,{ph:cp,go:smooth(cg),reach:waddled(go).reach,stone:pebble(B.unit)}),.4),held);
  if(fly){const g=hop(Math.min(at0.H,HOP-.01));g.air=0;upTo(wears(g,.4),fly)}
  if(N>0){const t=still?0:s.t,bed=K.T;upTo(bed>=1?dozing(s.t,still):bed>0?blend(nap(t),dozing(s.t,still),bed):nap(t),N)}
  if(pat)p=plus(p,scaled(lean(cl(pat.k)),pat.e*A*(1-W*.5)*(1-hopK)*(1-held)*(1-fly)*(1-leap)));
  air=p.air||0;
  // his ears flick, prick up and lie back. They and his brush settle a moment after he turns (makeTrail)
  const tr=still?null:s.trail;
  for(const[i,sd]of[[0,'L'],[1,'R']]){const e=(s.ears?.[i]||0)*A,hi=Math.max(0,e),lo=cl(-e/.5,0,.8);if(e)ear(p,sd,lo*.30-hi*.10,lo*.16+hi*.20);if(tr?.root||tr?.tip){const a=(tr.root||0)*.22,b=(tr.tip||0)*.20;plusTo(p,'ear1.'+sd,{r:[0,a,0]});plusTo(p,'ear2.'+sd,{r:[0,b,-a*.5]});plusTo(p,'ear3.'+sd,{r:[0,b,-b*.4]})}}
  if(tr?.tail){const k=1-N;plusTo(p,'tail1',{r:[0,tr.tail*k,0]});for(let i=2;i<=TN;i++)plusTo(p,'tail'+i,{r:[0,(tr.tailTip-tr.tail)/(TN-1)*k,0]})}
  // what the others lean their whole bodies for, he does with his head, so his paws stay put
  if(s.nod)plusTo(p,'head',{r:[cl(s.nod[0],-.10,.20)*A,0,cl(s.nod[1],-.14,.14)*A]});
  // his eyes: closing for the game, they smile when he's glad and rest when he isn't. Heavy lids slope down and out
  const f=p.f.slice(),shut=cl((1-Math.min(s.eyes??1,tr?.eyes??1))/.88)*A,joy=Math.max(glad,pat?S(PI*cl(pat.k)):0,hopK);
  for(const o of[0,5]){if(f[o+1]<.4){const lid=Math.max(f[o],shut);f[o+1]=Math.max(f[o+1],lid*joy);f[o]=lid*(1-joy);if(shut>f[o+3])f[o+2]*=1-shut}
    if(s.drowsy&&!want){const half=A*(1-Math.abs(2*f[o]-1));f[o+2]-=.26*half;f[o+3]=Math.max(f[o+3],.8*half)}}
  const T={},D={},size={},Q={};
  for(const n in p){if(skip(n))continue;const o=p[n],r=(o.r||Z).map(x=>x+0);D[n]=(o.t||Z).map(x=>x+0);if(o.s&&n!==B.chest)size[n]=o.s.slice();if(o.w){Q[n]=qo(o);r[0]+=o.w}T[n]=r}
  T.root=[0,(T.root?.[1]||0)+p.yaw,0];D.root=add(D.root||Z,[0,air,0]);for(const n of[...B.legs.map(l=>l[0]),...B.tail])T[n]??=[0,0,0];
  const has=held*(p.held||0);
  return{turns:T,shifts:D,sizes:size,spins:Q,face:f,air:cl(air/SPRING.high),walk:Math.max(W,leap,high)*A,nap:N*(1-K.T),mouthWidth:1,smile:1,asleep:N,chest:(p[B.chest]?.s||O).slice(),eyes:1-.88*Math.max(f[0],f[1]),buds:p.bud.slice(),folds:tuck(p),held:has,...(has>0&&p.stone?{stone:p.stone.slice(0,3)}:{})};
}
// a pose to add on top, by degrees
function scaled(p,k){const o={joy:(p.joy||0)*k};for(const n in p)if(!skip(n))o[n]={r:(p[n].r||Z).map(x=>x*k),t:(p[n].t||Z).map(x=>x*k)};return o}
// in bed he dozes sitting up, so the blanket fits, with both ears hanging
function dozing(t,still){const p=rest(still?0:t*.7),b=still?0:S(t*PI2/4.2);p.f=ASLEEP.slice();plusTo(p,'head',{r:[.13+b*.006,0,.05],t:[0,-.03+b*.008,.02]});ears(p,.10,.42);sitPaws(p);return p}
