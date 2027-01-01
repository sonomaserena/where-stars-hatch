// How the Bear Budling moves. Grown from the Hatchling's (../felt-bear/pose.js): the same kind of pose, the same faces. His sitting pose is
// different, with his legs out in front and his soles to us, so everything below the calm sit is his own, from CH-30 and its four clips.
// A pose is a list of small turns (x, y, z in radians), shifts and stretches for named bones, so poses can be mixed.
// w is a turn about x made before the others: when his body tips forward by some amount, w:-amount stands a leg or his head up straight again.
// f is his face, 24 numbers. The first 19 are the axolotl's: each eye [lid down, cheek up, slant, lid line, size], his own left first;
// the mouth [open, wide, curve (1 smile, -1 frown), o, wobble, sideways, tall]; extra blush; a one-sided smirk. Then his own five:
// each eyebrow [tilt, up] and the tip of his tongue. CH-30 draws no eyebrows, only the lid lines over his eyes, so his eyebrows stay at nothing.
const S=Math.sin,C=Math.cos,PI2=Math.PI*2,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const ez=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*x*(x*(6*x-15)+10)},bell=(a,b,c,x)=>Math.min(ez(a,b,x),1-ez(b,c,x)),hold=(a,b,c,d,x)=>Math.min(ez(a,b,x),1-ez(c,d,x));
export const NF=24;
const eye=(lid=0,cheek=0,slant=0,line=0,size=1)=>[lid,cheek,slant,line,size],mouth=({open=0,wide=1,curve=1,o=0,wob=0,x=0,tall=0}={})=>[open,wide,curve,o,wob,x,tall];
const face=(l,r,m,{blush=0,smirk=0,tongue=0}={})=>[...l,...(r||l),...m,blush,smirk,0,0,0,0,tongue];
export const CALM=face(eye(),null,mouth());
const ASLEEP=face(eye(1),null,mouth({wide:.9})),GLEE=face(eye(0,1),null,mouth({open:.60,wide:1.05}),{blush:.35});
const blink=(f,k)=>{f=f.slice();for(const o of[0,5])if(f[o+1]<.4)f[o]+=(1-f[o])*k;return f};
const two=(p,n,o,oR)=>{for(const[s,m]of[['L',1],['R',-1]]){const q=m>0?o:(oR||o),e={};if(q.r)e.r=[q.r[0],q.r[1]*m,q.r[2]*m];if(q.t)e.t=[q.t[0]*m,q.t[1],q.t[2]];if(q.s)e.s=q.s;if(q.w)e.w=q.w;p[n+'.'+s]=e}};
const breathe=(t,k=1)=>S(t*PI2/3.2)*k;
// how still and how alive he is while he sits: slow breath, and ears that hardly move
const base=t=>{const b=breathe(t),p={yaw:0,air:0,f:CALM,bud:[.04+b*.03,.04+S(t*PI2/3.2-.5)*.03]};p.trunk={s:[1+b*.006,1+b*.006,1+b*.010]};p.bust={s:[1+b*.009,1+b*.010,1+b*.012]};p.head={r:[0,0,S(t*.8)*.010],t:[0,b*.010,0]};ears(p,S(t*1.3)*.010,0);p.tail1={r:[0,S(t*1.9)*.02,0]};return p};
const ears=(p,x,z,xR=x,zR=z)=>{two(p,'ear1',{r:[x*.5,0,-z*.5]},{r:[xR*.5,0,-zR*.5]});two(p,'ear2',{r:[x,0,-z]},{r:[xR,0,-zR]})};   // x tips them back, z leans them out
const plusTo=(p,n,o)=>{const a=p[n]||{};p[n]={r:(a.r||Z).map((v,i)=>v+(o.r?.[i]||0)),t:(a.t||Z).map((v,i)=>v+(o.t?.[i]||0)),s:(a.s||O).map((v,i)=>v*(o.s?.[i]??1)),w:(a.w||0)+(o.w||0)}};
const Z=[0,0,0],O=[1,1,1];
// ---- the calm sit, looking slowly from side to side ----
export const LOOK=8.4,YAW=.50;
export const turn=t=>{t=((t%LOOK)+LOOK)%LOOK;return -1+2*ez(.6,1.9,t)-2*ez(4.8,6.1,t)};
const blinkAt=t=>{t=((t%LOOK)+LOOK)%LOOK;const b=a=>hold(a,a+.13,a+.20,a+.38,t);return Math.max(b(.95),b(3.4),b(5.15))};
const lag=(t,tau,n=18)=>{let s=0,w=0;for(let i=0;i<n;i++){const d=i/n*tau*4,k=Math.exp(-d/tau);s+=turn(t-d)*k;w+=k}return s/w};
export function look(t,calm=0){const g=1-calm,y=turn(t)*g,yb=lag(t,.16)*g,l=lag(t,.14)*g,v=(turn(t+.03)-turn(t-.03))/.06*g,p=base(t);p.yaw=yb*YAW*.40;p.f=blink(CALM,blinkAt(t));
  plusTo(p,'head',{r:[Math.abs(v)*.045,(y-yb*.40)*YAW,-lag(t,.26)*.07*g],t:[0,-Math.abs(v)*.010,0]});ears(p,Math.abs(v)*.02,0,Math.abs(v)*.02,0);p.tail1={r:[0,(l-y)*.12+S(t*1.9)*.02,0]};return p}
// bud: how far each folded leaf has swung up from its hinge, his own left first (radians)
// ---- the belly sit: his paws come up to rest on his tummy ----
export function belly(t){const p=base(t),b=breathe(t);two(p,'frontUpr',{r:[-.46-b*.012,.10,0],t:[.02,.02,.0],s:[1.05,.88,.88]});two(p,'frontPaw',{r:[.62,-.30,0]});plusTo(p,'hips',{r:[-.05,0,0]});plusTo(p,'trunk',{s:[1+b*.008,1,1+b*.012]});p.f=blink(CALM,blinkAt(t));plusTo(p,'head',{r:[.05,S(t*.45)*.10,S(t*.45-.6)*.03]});return p}
// ---- on all fours ----
// Where his joints rest, as [height, forward]: hips, chest, shoulder, elbow, hip socket, ankle
const H=[.42,-.22],CH=[.88,-.08],SH=[.94,.08],EL=[.47,.57],HP=[.44,-.26],AN=[.42,.46],off=(a,b)=>[a[0]-b[0],a[1]-b[1]],spin=([y,z],a)=>[y*C(a)-z*S(a),y*S(a)+z*C(a)],add=(a,b)=>[a[0]+b[0],a[1]+b[1]];
const ANKLE=.575,WRIST=.475;       // how high those joints stand when the paw is flat on the ground
const pitchH=p=>p.hips.r[0],pitchC=p=>pitchH(p)+(p.chest.w||0)+(p.chest.r||Z)[0],hipsAt=p=>[H[0]+p.hips.t[1],H[1]+p.hips.t[2]];
const chestAt=p=>{const t=p.chest.t||Z;return add(hipsAt(p),spin(add(off(CH,H),[t[1],t[2]]),pitchH(p)))};
// Set a paw exactly where it belongs: y, z is where the joint above it goes, tip how the paw itself is tilted (0 is flat). The limb turns to reach it and gives a little in length, like felt.
const plant=(p,front,sd,y,z,tip=0)=>{const u=(front?'frontUpr.':'hindUpr.')+sd,w=(front?'frontPaw.':'hindFoot.')+sd,pit=front?pitchC(p):pitchH(p),o=p[u]||{},ut=o.t||Z,from=front?add(chestAt(p),spin(add(off(SH,CH),[ut[1],ut[2]]),pit)):add(hipsAt(p),spin(add(off(HP,H),[ut[1],ut[2]]),pit));
  const rest=front?off(EL,SH):off(AN,HP),d=[y-from[0],z-from[1]],ang=v=>Math.atan2(v[1],-v[0]),turn=-(ang(d)-ang(rest)),k=cl(Math.hypot(...d)/Math.hypot(...rest),.62,1.22);
  p[u]={t:ut,r:[turn-pit,(o.r||Z)[1],(o.r||Z)[2]],s:front?[1,k,k]:[1,1,k]};p[w]={r:[(front?.30:PI2/4)+tip-turn,0,0],t:(p[w]||{}).t||Z,s:front?[1,1/k,1/k]:[1,1,1/k]};return k};
const STANDH=1.06,LEVEL=1.40;
const allFours=(t,low=0)=>{const b=breathe(t),p={yaw:0,air:0,f:CALM,bud:[-.55+b*.03,-.55+b*.03]};
  p.hips={r:[LEVEL+low*.10,0,0],t:[0,STANDH-H[0],-.62]};p.trunk={s:[.93,1.14,.84+b*.006],t:[0,.05,-.06]};p.chest={r:[-.06+low*.22,0,0],t:[0,.14,-.20+low*.18]};p.bust={s:[.94,1.06+b*.006,.84],t:[0,.02,-.06]};
  const P=LEVEL+low*.10-.06+low*.22;p.head={w:-P,r:[0,0,0],t:[0,.55+low*.14,.04+low*.03]};two(p,'hindUpr',{t:[-.14,-.02,0]});two(p,'frontUpr',{r:[0,0,.24],t:[.02,.06,-.04]});p.tail1={r:[-.35,0,0],t:[0,.02,.10]};ears(p,S(t*1.3)*.01,0);return p};
const FZ=.26,BZ=-.86;        // where his front and back paws stand
export const STEP=1.5,STRIDE=.80;   // a full stride takes a second and a half (the clip), and this is how far it carries him
const SW=.30;                       // how much of the stride each paw is in the air
// the slow deliberate step: a back paw lifts, the front paw on the same side follows just after, then the other side. ph counts strides
export function walk(ph,t){const p=allFours(t),u=((ph%1)+1)%1;
  const step=at=>{const k=((u-at)%1+1)%1,air=k<SW?S(k/SW*Math.PI):0,q=k<SW?-1+2*ez(0,1,k/SW):1-2*(k-SW)/(1-SW),land=k>SW?Math.exp(-(k-SW)*16):0;return{air,q,land,k}};
  const hl=step(0),fl=step(.20),hr=step(.5),fr=step(.70),dip=fl.land+fr.land,sh=S((u+.10)*PI2),sf=S((u-.10)*PI2);      // he rolls over the paws that are down
  p.hips.t[0]=-sh*.045;p.hips.t[1]-=(hl.land+hr.land)*.018;p.hips.r[2]=0;p.hips.r[1]=sh*.05;p.chest.r[2]=sf*.045;p.chest.t[0]=-sf*.02;p.chest.t[2]+=dip*.02;
  const reach=STRIDE*(1-SW)/2;
  for(const[sd,f]of[['L',fl],['R',fr]])plant(p,1,sd,WRIST+f.air*.20,FZ+f.q*reach,f.air*.55+(f.k>SW?Math.max(0,-f.q-.55)*.5:0));
  for(const[sd,f]of[['L',hl],['R',hr]])plant(p,0,sd,ANKLE+f.air*.15,BZ+f.q*reach,f.air*.35+(f.k>SW?Math.max(0,-f.q-.6)*.6:0));
  p.head.r=[dip*.05-.02,-sf*.05,-sf*.05];p.tail1.r[1]=sh*.20;ears(p,dip*.05,0);p.bud=[-.55+dip*.09+hl.land*.05,-.55+dip*.09+hr.land*.05];p.f=blink(CALM,((t*.23)%1)<.05?1:0);return p}
export const stand=t=>{const p=allFours(t);for(const s of['L','R']){plant(p,1,s,WRIST,FZ);plant(p,0,s,ANKLE,BZ)}p.f=blink(CALM,blinkAt(t));return p};
// ---- the nap: down on his tummy, cheek on his paws, facing us, one back leg stretched out behind (the sleep clip) ----
export function nap(t){const b=S(t*PI2/3.5),p={yaw:0,air:0,f:ASLEEP.slice(),bud:[-.60+b*.05,-.60+b*.05]},A=1.50,Y=-.62;
  p.hips={r:[A,Y,0],t:[.50,.23,-.62]};p.trunk={s:[1.02,1.06,.74+b*.016],t:[0,.0,-.10]};p.chest={r:[.02,0,0],t:[0,.06,-.02]};p.bust={s:[.98,1,.74+b*.020],t:[0,0,-.08]};
  p.head={w:-A-.02,r:[.10+b*.008,-Y*.80,.16],t:[.06,.52,-.16-b*.012]};
  for(const[s,x]of[['L',-.10],['R',-.16]]){p['frontUpr.'+s]={w:-A-.02,r:[-.63,s==='L'?-.15:.50,0],t:[x*(s==='L'?1:-1),.28,.06],s:[.95,.92,.92]};p['frontPaw.'+s]={r:[.55,0,0],s:[1,.86,1]}}
  p['hindUpr.L']={r:[1.52,.30,0],t:[-.10,.0,.20],s:[.94,.94,.86]};p['hindUpr.R']={r:[-.95,-.62,0],t:[.02,.10,.14],s:[.92,.92,.80]};
  ears(p,S(t*1.1)*.012,.02);p.tail1={r:[-.45,.15,0],t:[0,.02,.06]};return p}
// part of a turn, k of the way there, as the three small turns a bone wants
const swing=(v,k)=>{const a=Math.hypot(...v)||1,[x,y,z]=v.map(q=>q/a),h=a*k,c=C(h),s=S(h),n=1-c;return[Math.asin(-cl(y*z*n-x*s,-1,1)),Math.atan2(x*z*n+y*s,z*z*n+c),Math.atan2(x*y*n+z*s,y*y*n+c)]};
// ---- the big sleepy stretch: both paws up past his face, and a huge yawn ----
export const STRETCH=5.0;
export function stretch(t){const k=hold(.30,1.65,3.10,4.30,t),y=hold(.60,1.65,2.95,3.70,t),sh=S(t*15)*.010*k*y,p=base(t);plusTo(p,'hips',{r:[-.07*k,0,0]});
  plusTo(p,'trunk',{s:[1-.02*k,1+.05*k,1]});plusTo(p,'chest',{r:[-.08*k,0,0],t:[0,.05*k,0]});plusTo(p,'head',{r:[-.16*k,0,.05*k+sh],t:[0,.05*k,-.03*k]});
  const a=swing([-1.851, 0.84, -0.636],k);a[1]+=sh;two(p,'frontUpr',{r:a,t:[.16*k,.06*k,.04*k],s:[1+.14*k,1+.02*k,1+.02*k]});two(p,'hindUpr',{r:[-.06*k,.05*k,0]});
  ears(p,.10*k,.10*k);p.bud=[.04+.26*k+sh,.04+.26*k-sh];p.f=mixF(CALM,face(eye(),null,mouth({o:1,tall:1}),{blush:.2}),y);p.f[1]=p.f[6]=hold(.42,.80,3.45,3.9,t);return p}
// ---- the broad paw pat: front end down, patting the ground with one big paw ----
export const PATS=2.6;
export function pawpat(t){const u=((t%PATS)+PATS)%PATS,p=allFours(t,1),beat=x=>{const a=u-x;return a>0&&a<.52?S(a/.52*Math.PI):0},up=Math.max(beat(.30),beat(.95)),hit=[.82,1.47].reduce((s,x)=>s+(u>x?Math.exp(-(u-x)*9):0),0);
  p.hips.t[1]-=.07;p.chest.r[2]=.06;plant(p,1,'L',WRIST+up*.26-.02,FZ+.36,-up*.50-.05);plant(p,1,'R',WRIST-.03,FZ+.06);plant(p,0,'L',ANKLE-.02,BZ+.10);plant(p,0,'R',ANKLE-.02,BZ+.02);
  p.head.r=[.06+hit*.04-up*.03,.16,.12];ears(p,-hit*.05,0);p.tail1.r[1]=S(t*5)*.16;p.bud=[-.50+hit*.12,-.50+hit*.12];p.f=blink(face(eye(.10,0,0,0,1.02),null,mouth({wide:.95})),bell(1.9,2.02,2.2,u));return p}
// ---- looking over his shoulder while his buds part ----
export const PEEK=6.4;
export function peek(t){const u=((t%PEEK)+PEEK)%PEEK,k=hold(.1,1.5,5.3,6.3,u),l=hold(1.2,2.2,2.6,3.2,u)*.55+hold(3.1,4.0,4.5,5.2,u),p=base(t);p.yaw=2.30*k;plusTo(p,'chest',{r:[0,-.16*k,0]});plusTo(p,'head',{r:[.06*k,-.98*k,.06*k],t:[-.05*k,.08*k,.10*k]});
  p.bud=[.05+l*.62,.05+l*.56];p.f=blink(mixF(CALM,face(eye(0,0,0,0,1.02),null,mouth({wide:.95})),k),Math.max(bell(.62,.80,1.0,u),bell(5.6,5.78,5.98,u)));p.tail1={r:[0,S(t*8)*.16*l,0]};return p}
// ---- up on his hind legs, carrying a little basket in both front paws ----
export function carry(t){const s=S(t*PI2/2.6),b=breathe(t),p=base(t);p.hips={r:[.06,0,0],t:[s*.05,.66,-.02]};p.trunk={s:[.95,1.04,.92+b*.006]};p.chest={r:[.02,0,-s*.03]};
  for(const[sd,m]of[['L',1],['R',-1]]){p['hindUpr.'+sd]={t:[-.20*m,.02,.16]};plant(p,0,sd,ANKLE+Math.max(0,-s*m)*.05,-.04)}
  two(p,'frontUpr',{r:[-.52,.06,0],s:[1,.92,.92]});two(p,'frontPaw',{r:[-.22,-.20,0]});p.head={r:[.04,S(t*.6)*.16,s*.02],t:[0,b*.010,.02]};p.tail1={r:[-.1,s*.10,0]};p.bud=[.08+s*.03,.08-s*.03];p.f=blink(CALM,blinkAt(t));p.held=1;return p}
// ---- studio only: poses he may be asked for later, to see what the sewing allows (D-188) ----
export const RANGE={
  sniff:t=>{const p=allFours(t,1);p.hips.t[1]-=.10;p.head.r=[.34,0,0];p.head.t[2]+=.12;for(const s of['L','R']){plant(p,1,s,WRIST-.03,FZ+.12);plant(p,0,s,ANKLE,BZ)}return p},
  crouch:t=>{const p=allFours(t,0);p.hips.t[1]-=.10;for(const s of['L','R']){plant(p,1,s,WRIST-.04,FZ+.10,.1);plant(p,0,s,ANKLE-.03,BZ+.14)}return p},
  bow:t=>{const p=allFours(t,1);p.hips.r[0]+=.12;p.chest.r[0]+=.06;p.head.r=[-.10,0,0];for(const s of['L','R']){plant(p,1,s,WRIST-.12,FZ+.55,-.25);plant(p,0,s,ANKLE,BZ-.04)}return p},
  side:t=>{const p=base(t);p.bud=[-.3,-.3];p.hips={r:[0,0,1.25],t:[-.35,.66,0]};p.head={r:[0,0,-.55],t:[0,.02,0]};return p},
  back:t=>{const p=base(t);p.hips={r:[-1.35,0,0],t:[0,.60,.20]};p.head={r:[.45,0,0],t:[0,.02,.04]};two(p,'frontUpr',{r:[-.5,.3,0]});return p},
  rise:t=>mix(look(0,1),stand(t),.5),
  reach:t=>{const p=base(t);p.chest={r:[.34,0,0]};p.head={r:[-.24,0,0]};two(p,'frontUpr',{r:[-.45,0,0],s:[1,1.1,1.1]});return p}};
// ---- the sheet's faces (CH-30). r: his head's turn; the ears stay round ----
const M=(f,r,x={})=>({f,r,...x});
const CHEEK={'frontUpr.L':{r:[-1.62,-.10,0],t:[.02,.08,.20],s:[1.1,.92,.92]},'frontPaw.L':{r:[1.45,-.35,0]}};     // his own left paw up by his chin
export const MOODS={
  happy:M(face(eye(),null,mouth({open:.45,wide:.85})),[-.03,0,0]),
  delighted:M(face(eye(0,1),null,mouth({open:1,wide:1.12}),{blush:.5}),[-.08,0,0],{b:1}),
  curious:M(face(eye(0,0,0,0,1.05),null,mouth({o:.62,tall:.0})),[-.03,0,-.26]),
  sleepy:M(face(eye(1),null,mouth({wide:.80})),[.11,0,.02],{t:[0,-.04,.03],e:-.05}),
  surprised:M(face(eye(0,0,0,0,1.08),null,mouth({o:1,tall:.22})),[-.05,0,0],{t:[0,.03,-.03],start:1}),
  content:M(face(eye(0,1),null,mouth({wide:.85}),{blush:.2}),[.02,0,.03]),
  affectionate:M(face(eye(.26,0,-.30,1,1.02),null,mouth({wide:.95}),{blush:.45}),[.04,0,.10]),
  mischievous:M(face(eye(0,1),eye(),mouth({wide:.95,x:.02}),{smirk:.45}),[.02,0,.06]),
  determined:M(face(eye(.34,0,.36,1),null,mouth({curve:-.35,wide:.60})),[.08,0,0],{t:[0,-.01,.05]}),
  bashful:M(face(eye(.50,0,-.34,1),null,mouth({wide:.8,x:.02}),{blush:1}),[.13,.14,-.09],{t:[0,-.03,.02],x:CHEEK}),
  confused:M(face(eye(0,0,0,0,1.03),null,mouth({wide:.85,x:.02,wob:.35}),{smirk:.7}),[-.05,.06,.26]),
  proud:M(face(eye(1,0,-.24,1),null,mouth({wide:.85}),{blush:.1}),[-.22,0,-.06],{t:[0,.03,-.02],c:1}),
  pouty:M(face(eye(.42,0,-.34,1),null,mouth({curve:-.9,wide:.95}),{blush:.3}),[.10,0,0],{t:[0,-.03,.03]})};
export function mood(n,t,age=9){const m=MOODS[n],p=base(t);p.f=blink(m.f,(m.f[0]<.5&&m.f[1]<.5?blinkAt(t+1.3):0)*.95);
  const b=m.b?Math.abs(S(t*PI2*.72))*.055:m.start?bell(0,.13,.42,age)*.09:0;if(b)plusTo(p,'hips',{t:[0,b,0],s:[1-b*.2,1+b*.6,1-b*.2]});
  if(m.c){plusTo(p,'chest',{r:[-.10,0,0]});plusTo(p,'bust',{s:[1.05,1.03,1.07]})}
  plusTo(p,'head',{r:m.r,t:m.t||Z});for(const k in m.x)p[k]=m.x[k];if(m.e||m.start)ears(p,m.e||bell(0,.12,.5,age)*.10,0);p.tail1={r:[0,m.b?S(t*PI2*1.44)*.22:S(t*1.9)*.02,0]};return p}
// a pat: he leans into it, slow and glad; k runs 0 to 1
export const PAT=1.9;
export function lean(k){const e=hold(0,.28,.66,1,k),s=S(k*PI2*1.5)*S(Math.PI*cl(k)),p={joy:e};p.hips={r:[0,0,s*.075],t:[-s*.03,-.012*e,0]};p.chest={r:[-.03*e,0,s*.03]};p.head={r:[-.10*e,s*.06,s*.17+.04*e],t:[0,-.02*e,0]};two(p,'ear2',{r:[.10*e,0,0]});p.tail1={r:[0,S(k*PI2*4)*.35*e,0]};return p}
// mix two poses, and add one on top
const DB=[0,0],mixF=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),skip=n=>n==='f'||n==='yaw'||n==='air'||n==='joy'||n==='bud'||n==='held';
export function mix(a,b,k){if(k<=0)return a;if(k>=1)return b;const o={yaw:a.yaw+(b.yaw-a.yaw)*k,air:a.air+(b.air-a.air)*k,f:mixF(a.f,b.f,k),bud:mixF(a.bud||DB,b.bud||DB,k),held:(a.held||0)+((b.held||0)-(a.held||0))*k};
  for(const n of new Set([...Object.keys(a),...Object.keys(b)])){if(skip(n))continue;const p=a[n]||{},q=b[n]||{};o[n]={r:mixF(p.r||Z,q.r||Z,k),t:mixF(p.t||Z,q.t||Z,k),s:mixF(p.s||O,q.s||O,k),w:(p.w||0)+((q.w||0)-(p.w||0))*k}}return o}
export function plus(a,b){if(b.joy)a.f=mixF(a.f,GLEE,cl(b.joy*1.6));for(const n in b)if(!skip(n))plusTo(a,n,b[n]);return a}
// getting up and lying down: mixing straight from sitting to all fours would drag his paws through the floor, so he rises a little on the way
export function rise(a,b,k,n){const p=mix(a,b,k),up=S(Math.PI*cl(k));if(k<=0||k>=1||!['walk','nap','paw','carry'].includes(n))return p;plusTo(p,'hips',{t:[0,({walk:.10,paw:.10,nap:.16,carry:.02})[n]*up,0]});return p}
