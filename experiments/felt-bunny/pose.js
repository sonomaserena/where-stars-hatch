// How she moves. A pose is a list of small turns for named bones, plus f, the list of numbers her face is drawn from.
// r: turns about x, y, z in radians; t: shifts; s: stretch; e: ears only, [bend toward the lining, lean outward, twist outward].
const S=Math.sin,C=Math.cos,PI2=Math.PI*2,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const ez=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*x*(x*(6*x-15)+10)};
const bell=(a,b,c,x)=>Math.min(ez(a,b,x),1-ez(b,c,x));
// face: each eye is [lid down, cheek up, slant, brow, size]; the mouth is [open, width, curve, o, wobble, sideways, tall]; then blush
export const NF=18;
const eye=(a=0,b=0,t=0,w=0,s=1)=>[a,b,t,w,s],mouth=(o={})=>[o.open||0,o.wide??1,o.curve??1,o.o||0,o.wob||0,o.x||0,o.tall||0];
const face=(l,r,m,b=0)=>[...l,...(r||l),...m,b];
export const CALM=face(eye(),null,mouth());
const SHUT=face(eye(1),null,mouth());
const blink=(f,k)=>{f=f.slice();for(const o of[0,5])if(f[o+1]<.4)f[o]=f[o]+(1-f[o])*k;return f};
// ears: four bends each, root to tip. ear(p,'L',[root e],[total bend, lean, twist],[tip share])
const ears=(p,l,r)=>{for(const[sd,q]of[['L',l],['R',r||l]])q.forEach((e,i)=>{p[`ear${i+1}.${sd}`]={e}})};
const UP=[[0,0,0],[0,0,0],[0,0,0],[0,0,0]];
const DROOP=[[.58,.30,.16],[1.20,0,0],[.88,0,0],[.10,0,0]];      // both ears down: out from the head, then over
const FOLD=[[.02,.16,.12],[.55,.0,0],[1.35,0,0],[.50,0,0]];         // one ear folded at the middle, its root still up
const add=(a,b)=>a.map((x,i)=>x.map((v,j)=>v+(b[i]?.[j]||0)));
const sway=(t,m,k=1)=>[[S(t*1.7+m)*.018*k,S(t*1.3+m)*.012*k,0],[S(t*1.7+m-.5)*.022*k,0,0],[S(t*1.7+m-1)*.028*k,0,0],[S(t*1.7+m-1.5)*.03*k,0,0]];
// sitting, looking from side to side; calm=1 holds her facing front
export const LOOK=6.4,YAW=.62;
export const turn=t=>{t=((t%LOOK)+LOOK)%LOOK;return -1+2*ez(.5,1.25,t)-2*ez(3.8,4.5,t)};
const blinkAt=t=>{t=((t%LOOK)+LOOK)%LOOK;const b=(a)=>Math.min(ez(a,a+.09,t),1-ez(a+.15,a+.27,t));return Math.max(b(.72),b(4.0),b(2.6))};
const lag=(t,tau,n=18)=>{let s=0,w=0;for(let i=0;i<n;i++){const d=i/n*tau*4,k=Math.exp(-d/tau);s+=turn(t-d)*k;w+=k}return s/w};
const twitch=t=>{const q=((t%3.1)+3.1)%3.1;return q<.5?S(q/.5*PI2*2.5)*S(q/.5*Math.PI):0};
const base=(t,p={})=>{const br=S(t*PI2/2.7);p.chest={s:[1+br*.008,1+br*.010,1+br*.010],...(p.chest||{})};p.nose={t:[0,twitch(t)*.007,0],s:[1+twitch(t)*.05,1,1]};p.air=0;return p};
export function look(t,calm=0){const g=1-calm,y=turn(t)*g,yb=lag(t,.10)*g,l=lag(t,.12)*g,l2=lag(t,.22)*g,v=(turn(t+.03)-turn(t-.03))/.06*g,br=S(t*PI2/2.7),p=base(t);p.yaw=yb*YAW*.45;p.f=blink(CALM,blinkAt(t));
  p.head={r:[Math.abs(v)*.012,(y-yb*.45)*YAW,-lag(t,.2)*.05*g+S(t*.9)*.010],t:[0,br*.008-Math.abs(v)*.004,0]};
  const d=(y-l)*YAW,d2=(y-l2)*YAW,tw=((t%9.7)+9.7)%9.7,fl=bell(6.2,6.32,6.6,tw)*g;
  const one=m=>add(sway(t,m),[[Math.abs(d)*.25,d*m*.30,0],[Math.abs(d2)*.2,d2*m*.22,0],[0,d2*m*.25,0],[0,d2*m*.25,0]]);
  ears(p,one(1),add(one(-1),[[0,fl*.25,fl*.2],[fl*.22,0,0],[fl*.15,0,0]]));p.tail1={r:[0,(l2-y)*.15+S(t*2.3)*.02,0]};return p}
// ---- one hop. Ears stream back in the air, swing forward a quarter second after the front paws land, and stand by half a second ----
const T=1.34,at=s=>s/T,LIFT=.20,FRONT=.60,HIND=.70;      // seconds: leaves the ground, front paws land, back feet land
export const HOP={T,go:x=>{const n=Math.floor(x),u=(x-n)*T;return n+cl((u-LIFT+.02)/(HIND-LIFT+.02))}};
export function hop(k,t){const u=(((k%1)+1)%1)*T,p=base(t);
  const crouch=bell(0,.13,.24,u)+.62*bell(FRONT,.76,1.02,u),a=cl((u-LIFT)/(HIND-LIFT)),air=u>LIFT&&u<HIND?4*a*(1-a):0,rise=bell(.13,.27,.46,u),dive=bell(.42,.60,.80,u),tuck=ez(.24,.36,u)*(1-ez(.52,.66,u));
  p.yaw=0;p.air=air;p.f=blink(CALM,bell(.05,.12,.22,u)*.0+bell(.64,.70,.86,u));
  p.hips={r:[-rise*.30+dive*.30,0,0],t:[0,air*.56-crouch*.045+dive*.05,rise*.05],s:[1+crouch*.045,1-crouch*.10+air*.04,1+air*.05]};
  p.chest={r:[-rise*.12+dive*.06+crouch*.10,0,0],t:[0,0,air*.03]};p.head={r:[rise*.30-dive*.26+crouch*.05,0,0],t:[0,-crouch*.05,crouch*.05+air*.02]};
  const f=tuck,re=dive;for(const[s,m]of[['L',1],['R',-1]]){p['frontUpr.'+s]={r:[-f*1.15-re*.35,0,m*f*-.10],t:[0,f*.02,f*.04]};p['frontPaw.'+s]={r:[f*1.55-re*.10,0,0],t:[0,f*.02,0]};
    p['hindUpr.'+s]={r:[rise*.45-tuck*.10,0,0],t:[0,-rise*.05+tuck*.03,-rise*.05+tuck*.05]};p['hindFoot.'+s]={r:[rise*.75+tuck*.30,0,0],t:[0,0,-rise*.03]}}
  // ears: back while she flies, over her face after touchdown, a small settle at the end
  const back=ez(.17,.34,u)*(1-ez(.56,.74,u)),fwd=bell(.62,FRONT+.25,FRONT+.52,u),set=u>FRONT+.42?S((u-FRONT-.42)*13)*Math.exp(-(u-FRONT-.42)*6)*.20:0;
  const e=(m,o)=>[[-back*.92+fwd*.42+set*.4+o,back*.16+fwd*.02,-back*.62-fwd*.40],[-back*.24+fwd*.55+set*.5,0,0],[-back*.16+fwd*.52+set*.6,0,0],[-back*.10+fwd*.30+set*.6,0,0]];ears(p,e(1,0),e(-1,-.04));
  p.tail1={r:[rise*.25-dive*.35+crouch*.12,0,0]};return p}
// a loaf: chin down, paws folded in, ears fallen forward
export function nap(t){const b=S(t*PI2/4),p=base(0);p.yaw=.55;p.f=SHUT.slice();
  p.hips={r:[.05,0,0],t:[0,-.02,0],s:[1.05+b*.008,.92+b*.018,1.04]};p.chest={r:[.30,0,0],t:[0,-.14,.05],s:[1.02+b*.008,1+b*.012,1]};
  p.head={r:[-.22+b*.004,.0,.05],t:[0,-.44+b*.008,.22]};
  for(const[s,m]of[['L',1],['R',-1]]){p['frontUpr.'+s]={r:[-.35,0,0],t:[0,.02,-.06]};p['frontPaw.'+s]={r:[.35,0,0],t:[0,0,0]};p['hindUpr.'+s]={t:[m*.02,-.01,.03]}}
  const tw=((t%5.3)+5.3)%5.3,fl=bell(3,3.1,3.35,tw)*.16;const D=(k)=>[[.55,.34,.20],[1.10+k,0,0],[.75+b*.012,0,0],[.10+b*.02,0,0]];ears(p,D(0),D(-fl));p.tail1={r:[.08,0,0]};return p}
// a sleepy stretch: paws up, a big yawn, then down again
export function stretch(t){const k=bell(.15,1.0,3.3,t)>0?Math.min(ez(.15,1.0,t),1-ez(2.4,3.2,t)):0,sh=S(t*17)*.012*k,p=base(t);p.yaw=0;p.f=mixF(CALM,face(eye(0,1),null,mouth({o:1,tall:1}),.15),ez(.3,.9,t)*(1-ez(2.2,2.8,t)));
  p.hips={t:[0,k*.03,0],s:[1-.02*k,1+.05*k,1]};p.chest={r:[-.16*k,0,0],t:[0,.05*k,0]};p.head={r:[-.05*k,0,.03*k+sh],t:[0,.06*k,-.02*k]};
  for(const[s,m]of[['L',1],['R',-1]]){p['frontUpr.'+s]={r:[-.10*k,0,m*(2.62*k+sh)],t:[m*.10*k,-.02*k,.12*k],s:[1-.06*k,1+.42*k,1+.10*k]};p['frontPaw.'+s]={r:[-1.05*k,0,m*.12*k]}}
  ears(p,[[-.10*k,.30*k,.1*k],[.10*k,0,0],[.10*k,0,0],[.1*k,0,0]],[[-.10*k,.40*k,.75*k],[.20*k,0,0],[.95*k,0,0],[.75*k,0,0]]);p.tail1={r:[-.2*k,0,sh*3]};return p}
// ---- the sheet's faces. tilt is her head leaning toward her own left shoulder ----
const M=(f,h={},l=UP,r=l,x={})=>({f,h,l,r,x});
const lean=(a,b=0,c=0,d=0)=>[[a,b,c],[a*.5,0,0],[a*.4,0,0],[d,0,0]];
const holdL={'frontUpr.L':{r:[-1.18,.10,0],t:[-.02,.13,.16],s:[1,1.25,1.35]},'frontPaw.L':{r:[.85,0,0]}};
export const MOODS={
  happy:M(face(eye(),null,mouth({open:.42})),{r:[-.04,0,0]},lean(-.05)),
  delighted:M(face(eye(0,1),null,mouth({open:1,wide:1.12}),.45),{r:[-.09,0,0],b:1},lean(-.08,-.04)),
  curious:M(face(eye(0,0,0,0,1.04),null,mouth({wide:.9})),{r:[.02,0,-.40]},lean(0,-.02),lean(0,.05)),
  sleepy:M(face(eye(1),null,mouth({wide:.85})),{r:[.13,0,.02],t:[0,-.05,.02]},DROOP),
  surprised:M(face(eye(0,0,0,0,1.12),null,mouth({o:1,tall:.42})),{r:[-.05,0,0],t:[0,.03,-.03]},lean(-.05,-.08)),
  content:M(face(eye(0,1),null,mouth({}),.25),{r:[.03,0,.05]},lean(-.06,.10)),
  affectionate:M(face(eye(0,0,0,0,1.02),null,mouth({wide:1.05}),.5),{r:[.04,0,.26]},lean(0,.10),lean(0,.06)),
  mischievous:M(face(eye(0,1),eye(.06),mouth({wide:.95,x:.03})),{r:[.02,0,.10]},FOLD,lean(0,-.03)),
  determined:M(face(eye(.34,0,.42,1,.98),null,mouth({wide:.8})),{r:[.10,0,0],t:[0,-.01,.05]},lean(.04,-.06)),
  bashful:M(face(eye(1),null,mouth({wide:.7}),1),{r:[.17,-.12,.10],t:[0,-.04,.02]},DROOP,DROOP,holdL),
  confused:M(face(eye(.05,0,-.08),eye(0,0,0,0,1.05),mouth({wob:1,x:.07})),{r:[.02,0,.24]},FOLD,lean(0,-.04)),
  proud:M(face(eye(.40,0,.06,.8),null,mouth({wide:.85})),{r:[-.15,0,0],t:[0,.03,-.01],c:1},lean(-.06,-.06)),
  pouty:M(face(eye(.36,0,-.34,.9),null,mouth({curve:-1}),.3),{r:[.15,0,0],t:[0,-.04,.02]},DROOP)};
export function mood(n,t){const m=MOODS[n],p=base(t),br=S(t*PI2/2.7);p.yaw=0;p.f=m.f[0]<.5&&m.f[1]<.5?blink(m.f,blinkAt(t+1)*.95):m.f.slice();
  const b=m.h.b?Math.abs(S(t*PI2*1.1))*.045:0;p.hips={t:[0,b,0],s:[1,1+b*.6,1]};if(m.h.c)p.chest={...p.chest,r:[-.12,0,0],s:[1.05,1.03+br*.01,1.06]};
  p.head={r:[...m.h.r],t:[...(m.h.t||[0,0,0])]};p.head.t[1]+=br*.008;p.head.r[2]+=S(t*.9)*.012;for(const k in m.x)p[k]=m.x[k];ears(p,add(m.l,sway(t,1)),add(m.r,sway(t,-1)));p.tail1={r:[0,m.h.b?S(t*PI2*2.2)*.25:0,0]};return p}
// a pat: a happy little shimmy; k runs 0 to 1
export function wiggle(k){const e=S(Math.PI*cl(k)),s=S(k*PI2*3)*e,p={};p.hips={r:[0,0,s*.07],t:[0,Math.abs(s)*.03,0]};p.chest={r:[-.04*e,0,-s*.05]};p.head={r:[.05*e,0,-s*.09]};
  const w=m=>[[.10*e,.18*e+s*m*.10,.1*e],[.10*e+S(k*PI2*3-.7)*e*.10,0,0],[.10*e+S(k*PI2*3-1.2)*e*.14,0,0],[.06*e+S(k*PI2*3-1.7)*e*.16,0,0]];ears(p,w(1),w(-1));p.tail1={r:[0,s*.5,0]};p.joy=e;return p}
// mix two poses, and add one on top
const mixF=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
const Z=[0,0,0],O=[1,1,1],mx=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
export function mix(a,b,k){if(k<=0)return a;if(k>=1)return b;const o={yaw:a.yaw+(b.yaw-a.yaw)*k,air:(a.air||0)*(1-k)+(b.air||0)*k,f:mixF(a.f,b.f,k)};
  for(const n of new Set([...Object.keys(a),...Object.keys(b)])){if(n==='f'||n==='yaw'||n==='air')continue;const p=a[n]||{},q=b[n]||{};if(p.e||q.e){o[n]={e:mx(p.e||Z,q.e||Z,k)};continue}o[n]={r:mx(p.r||Z,q.r||Z,k),t:mx(p.t||Z,q.t||Z,k),s:mx(p.s||O,q.s||O,k)}}return o}
export function plus(a,b){for(const n in b){if(n==='joy'){a.f=mixF(a.f,face(eye(0,1),null,mouth({open:.22}),.4),cl(b.joy*2.2));continue}const p=a[n]||{},q=b[n];if(q.e){a[n]={e:(p.e||Z).map((v,i)=>v+q.e[i])};continue}a[n]={r:(p.r||Z).map((v,i)=>v+(q.r?.[i]||0)),t:(p.t||Z).map((v,i)=>v+(q.t?.[i]||0)),s:p.s||O}}return a}
