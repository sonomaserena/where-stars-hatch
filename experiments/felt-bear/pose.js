// How he moves. A pose is a list of small turns (x, y, z in radians), shifts and stretches for named bones, so poses can be mixed.
// f is his face, 24 numbers. The first 19 are the axolotl's: each eye [lid down, cheek up, slant, lid line, size], his own left first;
// the mouth [open, wide, curve (1 smile, -1 frown), o, wobble, sideways, tall]; extra blush; a one-sided smirk. Then his own five:
// each eyebrow [tilt (1 cross, -1 worried), up], his own left first, and the tip of his tongue.
const S=Math.sin,C=Math.cos,PI2=Math.PI*2,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const ez=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*x*(x*(6*x-15)+10)},bell=(a,b,c,x)=>Math.min(ez(a,b,x),1-ez(b,c,x)),hold=(a,b,c,d,x)=>Math.min(ez(a,b,x),1-ez(c,d,x));
export const NF=24;
const eye=(lid=0,cheek=0,slant=0,line=0,size=1)=>[lid,cheek,slant,line,size],mouth=({open=0,wide=1,curve=1,o=0,wob=0,x=0,tall=0}={})=>[open,wide,curve,o,wob,x,tall];
const face=(l,r,m,{blush=0,smirk=0,brow=[-.12,0],browR=brow,tongue=0}={})=>[...l,...(r||l),...m,blush,smirk,...brow,...browR,tongue];
export const CALM=face(eye(),null,mouth());
const ASLEEP=face(eye(1),null,mouth({wide:.9}),{brow:[-.10,-.03]}),GLEE=face(eye(0,1),null,mouth({open:.60,wide:1.05}),{blush:.35,brow:[-.15,.04]});
const blink=(f,k)=>{f=f.slice();for(const o of[0,5])if(f[o+1]<.4)f[o]+=(1-f[o])*k;return f};
const two=(p,n,o,oR)=>{for(const[s,m]of[['L',1],['R',-1]]){const q=m>0?o:(oR||o),e={};if(q.r)e.r=[q.r[0],q.r[1]*m,q.r[2]*m];if(q.t)e.t=[q.t[0]*m,q.t[1],q.t[2]];if(q.s)e.s=q.s;p[n+'.'+s]=e}};
const breathe=(t,k=1)=>S(t*PI2/3.2)*k;
// how still and how alive he is while he sits: slow breath, and ears that hardly move
const base=t=>{const b=breathe(t),p={yaw:0,air:0,f:CALM};p.trunk={s:[1+b*.006,1+b*.006,1+b*.010]};p.bust={s:[1+b*.009,1+b*.010,1+b*.012]};p.head={r:[0,0,S(t*.8)*.010],t:[0,b*.010,0]};ears(p,S(t*1.3)*.010,0);p.tail1={r:[0,S(t*1.9)*.02,0]};return p};
const ears=(p,x,z,xR=x,zR=z)=>{two(p,'ear1',{r:[x*.5,0,-z*.5]},{r:[xR*.5,0,-zR*.5]});two(p,'ear2',{r:[x,0,-z]},{r:[xR,0,-zR]})};   // x tips them back, z leans them out
const plusTo=(p,n,o)=>{const a=p[n]||{};p[n]={r:(a.r||Z).map((v,i)=>v+(o.r?.[i]||0)),t:(a.t||Z).map((v,i)=>v+(o.t?.[i]||0)),s:(a.s||O).map((v,i)=>v*(o.s?.[i]??1))}};
const Z=[0,0,0],O=[1,1,1];
// ---- the calm sit, looking slowly from side to side ----
export const LOOK=8.4,YAW=.56;
export const turn=t=>{t=((t%LOOK)+LOOK)%LOOK;return -1+2*ez(.6,1.9,t)-2*ez(4.8,6.1,t)};
const blinkAt=t=>{t=((t%LOOK)+LOOK)%LOOK;const b=a=>hold(a,a+.13,a+.20,a+.38,t);return Math.max(b(.95),b(3.4),b(5.15))};
const lag=(t,tau,n=18)=>{let s=0,w=0;for(let i=0;i<n;i++){const d=i/n*tau*4,k=Math.exp(-d/tau);s+=turn(t-d)*k;w+=k}return s/w};
export function look(t,calm=0){const g=1-calm,y=turn(t)*g,yb=lag(t,.16)*g,l=lag(t,.14)*g,v=(turn(t+.03)-turn(t-.03))/.06*g,p=base(t);p.yaw=yb*YAW*.40;p.f=blink(CALM,blinkAt(t));
  plusTo(p,'head',{r:[Math.abs(v)*.045,(y-yb*.40)*YAW,-lag(t,.26)*.07*g],t:[0,-Math.abs(v)*.010,0]});ears(p,Math.abs(v)*.02,0,Math.abs(v)*.02,0);p.tail1={r:[0,(l-y)*.12+S(t*1.9)*.02,0]};return p}
// ---- the belly sit: back on his rump, soles to us, paws on his tummy. k blends the legs, a the arms ----
const sitBack=(p,k,a=k)=>{plusTo(p,'hips',{r:[-.10*k,0,0],t:[0,.01*k,-.10*k]});plusTo(p,'chest',{r:[.06*k,0,0]});
  for(const[s,m]of[['L',1],['R',-1]]){plusTo(p,'hindUpr.'+s,{r:[-1.12*k,.20*k*m,0],t:[.03*k*m,-.10*k,.24*k],s:[1-.10*k,1-.12*k,1-.16*k]});plusTo(p,'hindFoot.'+s,{r:[-.24*k,0,0],t:[0,-.06*k,-.03*k],s:[1+.18*k,1+.14*k,1+.22*k]});
    plusTo(p,'frontUpr.'+s,{r:[-.42*a,-.10*a*m,-.06*a*m],t:[0,.02*a,-.02*a]});plusTo(p,'frontPaw.'+s,{r:[-.30*a,-.42*a*m,0],t:[0,.02*a,-.06*a],s:[1-.14*a,1-.06*a,1-.12*a]})}return p};
export function belly(t){const p=base(t),b=breathe(t);sitBack(p,1);plusTo(p,'trunk',{s:[1+b*.008,1,1+b*.012]});p.f=blink(CALM,blinkAt(t));plusTo(p,'head',{r:[0,S(t*.45)*.10,S(t*.45-.6)*.03]});return p}
// ---- on all fours: his back level, his head up ----
const P0=1.00;
const allFours=t=>{const b=breathe(t),p={yaw:0,air:0,f:CALM};p.hips={r:[P0,0,0],t:[0,.40,-.44]};p.trunk={s:[.92,1.02,.70],t:[0,.02,.0]};p.chest={r:[.06,0,0],t:[0,.02,.05]};p.bust={s:[.95,1+b*.006,.80]};
  p.head={r:[-P0-.06+.03,0,0],t:[0,.02,.14]};two(p,'frontUpr',{r:[-P0-.06-.06,0,0],t:[-.10,.02,-.06],s:[.96,1.0,.96]});two(p,'frontPaw',{r:[.10,0,0],t:[0,-.02,-.04]});
  two(p,'hindUpr',{r:[-P0,0,0],t:[-.12,-.02,.02],s:[.92,1.04,.90]});two(p,'hindFoot',{t:[0,-.21,.02],s:[.96,1,.92]});p.tail1={r:[-.35,0,0],t:[0,.06,-.02]};ears(p,S(t*1.3)*.01,0);return p};
// the slow deliberate step: one heavy paw at a time. ph counts strides
export const STEP=1.95,STRIDE=.86;     // seconds for a full stride, and how far it takes him
const SW=.27;                          // how much of the stride each paw is in the air
export function walk(ph,t,quick=0){const p=allFours(t),u=((ph%1)+1)%1,A=.44;
  const leg=(up,paw,m,at,len,fr)=>{const k=((u-at)%1+1)%1,air=k<SW?S(k/SW*Math.PI):0,q=k<SW?-1+2*ez(0,1,k/SW):1-2*(k-SW)/(1-SW),land=k>SW?Math.exp(-(k-SW)*16):0;   // q: 1 reaching forward, -1 pushed back
    const a=-q*A*(fr?1:.80);plusTo(p,up,{r:[a,0,m*air*.05],t:[0,air*.03,0]});plusTo(p,paw,{r:[-a*.62+(fr?air*.75:air*.60),0,0],t:[0,air*(fr?.10:.09)+(1-C(a))*-len,air*(fr?-.02:.02)]});return[air,land,q]};
  const hl=leg('hindUpr.L','hindFoot.L',1,0,.55,0),fl=leg('frontUpr.L','frontPaw.L',1,.25,.62,1),hr=leg('hindUpr.R','hindFoot.R',-1,.5,.55,0),fr=leg('frontUpr.R','frontPaw.R',-1,.75,.62,1);
  const sf=S((u-.12)*PI2),sh=S((u+.13)*PI2),dip=fl[1]+fr[1];                                               // his weight rolls over the paws that are down
  plusTo(p,'hips',{r:[0,sh*.05,0],t:[-sh*.035,-(hl[1]+hr[1])*.018+S(u*PI2*2)*.012,0]});plusTo(p,'chest',{r:[dip*.02,0,sf*.06],t:[sf*-.03,0,-dip*.02]});
  plusTo(p,'head',{r:[dip*.055-.02,-sf*.05,-sf*.055],t:[0,0,-dip*.03]});plusTo(p,'tail1',{r:[0,sh*.16,0]});ears(p,dip*.05,0);p.f=blink(CALM,((t*.23)%1)<.05?1:0);p.f[23]=1;return p}
// ---- the happy hop, timed from the clip: a slow crouch, a little over half a second in the air, a soft sink and a blink ----
export const HOP=2.35;const UP=.80,DOWN=1.37;
export function hop(t){const u=((t%HOP)+HOP)%HOP,a=(u-UP)/(DOWN-UP),air=a>0&&a<1?4*a*(1-a):0,v=a>0&&a<1?1-2*a:0,p=base(t),cr=hold(.05,.55,.62,UP+.02,u),push=bell(.62,UP,UP+.16,u),sink=bell(DOWN-.02,DOWN+.13,DOWN+.62,u),c=cr+sink*.95,kick=hold(UP+.02,UP+.30,DOWN+.10,DOWN+.55,u);
  p.air=air;plusTo(p,'hips',{r:[cr*.10-air*.06,0,0],t:[0,air*.66,0],s:[1+c*.045,1-c*.11+push*.09+air*.03,1+c*.035]});plusTo(p,'chest',{r:[cr*.12-push*.10,0,0]});plusTo(p,'head',{r:[cr*.12-push*.12+sink*.10-air*.04,0,S(Math.floor(t/HOP)*2.1)*.05*air],t:[0,-c*.05+push*.02,cr*.03]});
  for(const[s,m]of[['L',1],['R',-1]]){plusTo(p,'hindUpr.'+s,{r:[push*.18-kick*.62,0,0],t:[0,-push*.04-kick*.02,kick*.08]});plusTo(p,'hindFoot.'+s,{r:[push*.30-kick*.12,0,0],t:[0,-push*.10,0]});plusTo(p,'frontUpr.'+s,{r:[-kick*.95+cr*.06,0,m*(kick*.42)],t:[0,kick*.03,0]});plusTo(p,'frontPaw.'+s,{r:[-kick*.10,0,0]})}
  ears(p,v>0?v*.13:v*.09,air*.05);p.tail1={r:[-v*.20,0,0]};p.f=mixF(CALM,GLEE,hold(UP-.12,UP+.06,DOWN+.35,HOP-.25,u));if(cr>0)p.f=blink(p.f,bell(.12,.26,.44,u));p.f[1]=p.f[6]=Math.max(p.f[1]*(1-air*.0),bell(DOWN-.02,DOWN+.12,DOWN+.55,u));return p}
// ---- the nap: curled round to one side, chin on his paws, ears round and up ----
export function nap(t){const b=S(t*PI2/4.6),p={yaw:-.60,air:0,f:ASLEEP.slice()};
  p.hips={r:[1.12,-.52,0],t:[.46,.06,-.52],s:[1+b*.006,1,1+b*.010]};p.trunk={s:[1.0,1.0,.80+b*.012],t:[0,0,.04]};p.chest={r:[.22,.30,0],t:[0,.02,-.02]};p.bust={s:[.96,1,.78+b*.010]};
  p.head={r:[-1.30+b*.004,.62,.06],t:[-.04,.10,.02+b*.006]};two(p,'frontUpr',{r:[-1.72,0,0],t:[-.06,.10,-.20]});two(p,'frontPaw',{r:[.40,0,0],t:[0,.02,0]});
  two(p,'hindUpr',{r:[-1.00,0,0],t:[0,.02,.10]});two(p,'hindFoot',{r:[0,0,0]});ears(p,S(t*1.1)*.01,.02);p.tail1={r:[-.3,.2,0],t:[0,.1,0]};return p}
// ---- the big stretch, his signature: both paws up and a huge yawn ----
export const STRETCH=5.0;
export function stretch(t){const k=hold(.30,1.55,3.25,4.35,t),y=hold(.55,1.55,3.05,3.80,t),sh=S(t*15)*.010*k*y,p=base(t);sitBack(p,hold(.10,1.2,3.9,4.9,t),0);
  plusTo(p,'trunk',{s:[1-.02*k,1+.05*k,1]});plusTo(p,'chest',{r:[-.12*k,0,0],t:[0,.05*k,0]});plusTo(p,'head',{r:[-.17*k,0,.05*k+sh],t:[0,.05*k,-.05*k]});
  for(const[s,m]of[['L',1],['R',-1]]){plusTo(p,'frontUpr.'+s,{r:[-.20*k,0,m*(2.30*k+sh*2)],t:[m*.10*k,-.02*k,.06*k],s:[1-.06*k,1+.22*k,1]});plusTo(p,'frontPaw.'+s,{r:[-.95*k,0,m*.10*k]})}
  ears(p,.10*k,.10*k);p.f=mixF(CALM,face(eye(),null,mouth({o:1,tall:1}),{blush:.2,brow:[-.45,.05]}),y);p.f[1]=p.f[6]=hold(.42,.75,3.55,3.95,t);return p}
// ---- the paw pat: head down, patting the ground with one broad paw ----
export const PATS=2.6;
export function pawpat(t){const u=((t%PATS)+PATS)%PATS,p=base(t),beat=x=>{const a=u-x;return a>0&&a<.52?S(a/.52*Math.PI):0},up=Math.max(beat(.30),beat(.95)),hit=[.82,1.47].reduce((s,x)=>s+(u>x?Math.exp(-(u-x)*9):0),0);
  plusTo(p,'hips',{r:[.05,0,-.03]});plusTo(p,'chest',{r:[.24,-.08,-.05]});plusTo(p,'head',{r:[.20+hit*.05-up*.03,-.24,-.12],t:[0,-.06-hit*.012,.08]});
  plusTo(p,'frontUpr.L',{r:[-.62-up*.62,-.05,.10],t:[0,-.08,.10]});plusTo(p,'frontPaw.L',{r:[.36+up*.10,0,0],t:[0,.02,.04],s:[1,1-hit*.10,1]});plusTo(p,'frontUpr.R',{r:[-.18,0,0]});ears(p,-hit*.05,0);p.tail1={r:[0,S(t*5)*.10,0]};
  p.f=blink(face(eye(.10,0,0,0,1.02),null,mouth({wide:.95}),{brow:[-.2,.02]}),bell(1.9,2.02,2.2,u));return p}
// ---- the sheet's faces (CH-05). r: his head's turn; the ears stay round ----
const M=(f,r,x={})=>({f,r,...x});
const CHEEK={'frontUpr.R':{r:[-1.55,-.35,0],t:[.02,.10,.12],s:[1,1.12,1.12]},'frontPaw.R':{r:[-.10,0,0]}};     // his own right paw up to his cheek
export const MOODS={
  happy:M(face(eye(),null,mouth({open:.45,wide:.85}),{brow:[-.12,.03]}),[-.03,0,0]),
  delighted:M(face(eye(0,1),null,mouth({open:1,wide:1.12}),{blush:.5,brow:[-.15,.05]}),[-.08,0,0],{b:1}),
  curious:M(face(eye(0,0,0,0,1.03),null,mouth({wide:.9}),{brow:[-.2,.03]}),[.03,0,-.34]),
  sleepy:M(face(eye(1),null,mouth({wide:.7}),{brow:[-.2,-.03]}),[.15,0,.02],{t:[0,-.05,.03],e:-.05}),
  surprised:M(face(eye(0,0,0,0,1.12),null,mouth({o:1,tall:.10}),{brow:[-.35,.06]}),[-.06,0,0],{t:[0,.03,-.03],start:1}),
  content:M(face(eye(0,1),null,mouth({wide:.85}),{blush:.2,brow:[-.12,.02]}),[.02,0,.03]),
  affectionate:M(face(eye(0,0,0,0,1.02),null,mouth({wide:.95}),{blush:.45,brow:[-.45,.02]}),[.04,0,.22]),
  mischievous:M(face(eye(0,1),eye(),mouth({wide:.95,x:.03}),{smirk:.8,brow:[-.10,.03],browR:[.45,-.02]}),[.02,0,.08]),
  determined:M(face(eye(.27,0,.42,1),null,mouth({wide:.75}),{brow:[1,-.06]}),[.09,0,0],{t:[0,-.01,.05]}),
  bashful:M(face(eye(.42,0,-.24,.9),null,mouth({wide:.8,x:.02}),{blush:1,brow:[-1,-.01]}),[.13,.14,-.09],{t:[0,-.03,.02],x:CHEEK}),
  confused:M(face(eye(0,0,0,0,1.03),null,mouth({wob:1,x:.02}),{brow:[-.8,.01],browR:[-.5,.03]}),[.02,0,.24]),
  proud:M(face(eye(.40,0,.04,.85),null,mouth({wide:.85}),{blush:.1,brow:[-.35,.02]}),[-.17,0,0],{t:[0,.03,-.02],c:1}),
  pouty:M(face(eye(.36,0,-.24,.9),null,mouth({curve:-1}),{blush:.3,brow:[-.55,-.03]}),[.15,0,0],{t:[0,-.04,.03]})};
export function mood(n,t,age=9){const m=MOODS[n],p=base(t);p.f=blink(m.f,(m.f[0]<.5&&m.f[1]<.5?blinkAt(t+1.3):0)*.95);
  const b=m.b?Math.abs(S(t*PI2*.72))*.055:m.start?bell(0,.13,.42,age)*.09:0;if(b)plusTo(p,'hips',{t:[0,b,0],s:[1-b*.2,1+b*.6,1-b*.2]});
  if(m.c){plusTo(p,'chest',{r:[-.10,0,0]});plusTo(p,'bust',{s:[1.05,1.03,1.07]})}
  plusTo(p,'head',{r:m.r,t:m.t||Z});for(const k in m.x)p[k]=m.x[k];if(m.e||m.start)ears(p,m.e||bell(0,.12,.5,age)*.10,0);p.tail1={r:[0,m.b?S(t*PI2*1.44)*.22:S(t*1.9)*.02,0]};return p}
// a pat: he leans into it, slow and glad; k runs 0 to 1
export const PAT=1.9;
export function lean(k){const e=hold(0,.28,.66,1,k),s=S(k*PI2*1.5)*S(Math.PI*cl(k)),p={joy:e};p.hips={r:[0,0,s*.055],t:[0,-.012*e,0]};p.chest={r:[-.03*e,0,-s*.03]};p.head={r:[-.10*e,0,-s*.13+.05*e],t:[0,-.02*e,0]};two(p,'ear2',{r:[.10*e,0,0]});p.tail1={r:[0,S(k*PI2*4)*.35*e,0]};return p}
// mix two poses, and add one on top
const mixF=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),skip=n=>n==='f'||n==='yaw'||n==='air'||n==='joy';
export function mix(a,b,k){if(k<=0)return a;if(k>=1)return b;const o={yaw:a.yaw+(b.yaw-a.yaw)*k,air:a.air+(b.air-a.air)*k,f:mixF(a.f,b.f,k)};
  for(const n of new Set([...Object.keys(a),...Object.keys(b)])){if(skip(n))continue;const p=a[n]||{},q=b[n]||{};o[n]={r:mixF(p.r||Z,q.r||Z,k),t:mixF(p.t||Z,q.t||Z,k),s:mixF(p.s||O,q.s||O,k)}}return o}
export function plus(a,b){if(b.joy)a.f=mixF(a.f,GLEE,cl(b.joy*1.6));for(const n in b)if(!skip(n))plusTo(a,n,b[n]);return a}
