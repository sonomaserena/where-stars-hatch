// How it moves. A pose is a list of small turns (x, y, z in radians), shifts and stretches for named bones, so poses can be mixed.
// w is a turn about x made before the others: when its body tips forward by some amount, w:-amount stands a leg or its head up straight again.
// f is its face, 24 numbers, in the bear's order: each eye [lid down, cheek up, slant, lid line, size], its own left first;
// the mouth [open, wide, curve (1 smile, -1 frown), o, wobble, sideways, tall]; extra blush; a one-sided smirk;
// each eyebrow [tilt (1 cross, -1 worried), how much it shows], its own left first, and the tip of its tongue. A calm fox has no eyebrows.
const S=Math.sin,C=Math.cos,PI2=Math.PI*2,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const ez=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*x*(x*(6*x-15)+10)},bell=(a,b,c,x)=>Math.min(ez(a,b,x),1-ez(b,c,x)),hold=(a,b,c,d,x)=>Math.min(ez(a,b,x),1-ez(c,d,x));
export const NF=24;
const eye=(lid=0,cheek=0,slant=0,line=0,size=1)=>[lid,cheek,slant,line,size],mouth=({open=0,wide=1,curve=1,o=0,wob=0,x=0,tall=0}={})=>[open,wide,curve,o,wob,x,tall];
const face=(l,r,m,{blush=0,smirk=0,brow=[-.3,0],browR=brow,tongue=0}={})=>[...l,...(r||l),...m,blush,smirk,...brow,...browR,tongue];
export const CALM=face(eye(),null,mouth());
const ASLEEP=face(eye(1),null,mouth({wide:.85})),GLEE=face(eye(0,1),null,mouth({open:.62,wide:1}),{blush:.35});
const blink=(f,k)=>{f=f.slice();for(const o of[0,5])if(f[o+1]<.4)f[o]+=(1-f[o])*k;return f};
const Z=[0,0,0],O=[1,1,1],mixF=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),skip=n=>n==='f'||n==='yaw'||n==='air'||n==='joy';
const plusTo=(p,n,o)=>{const a=p[n]||{};p[n]={r:(a.r||Z).map((v,i)=>v+(o.r?.[i]||0)),t:(a.t||Z).map((v,i)=>v+(o.t?.[i]||0)),s:(a.s||O).map((v,i)=>v*(o.s?.[i]??1)),w:(a.w||0)+(o.w||0)}};
const SIDES=[['L',1],['R',-1]],breathe=(t,k=1)=>S(t*PI2/2.9)*k;
// ---- ears: x tips them back, z leans them out, flop folds one right over, down past the cheek ----
const ear=(p,s,x=0,z=0,flop=0)=>{const m=s==='L'?1:-1;plusTo(p,'ear1.'+s,{r:[x*.45+flop*.10,-flop*.20*m,(-z*.5-flop*.60)*m],t:[flop*.04*m,-flop*.02,0]});plusTo(p,'ear2.'+s,{r:[x*.75+flop*.85,-flop*.25*m,(-z*.6-flop*.95)*m]});plusTo(p,'ear3.'+s,{r:[x*.6+flop*.45,0,(-z*.4-flop*.62)*m]})};
const ears=(p,x,z=0,flop=0)=>{ear(p,'L',x,z,flop);ear(p,'R',x,z,flop)};
// ---- the tail: six bones, root to tip. up lifts each one toward its back, side swings it to its own left ----
const TN=6,SEG=.221,shape=(up,side=[0,0,0,0,0,0],len=1,fat=1,deep=1)=>({up,side,len,fat,deep});
const TAILS={curl:shape([.66,.62,.60,.70,.80,.62],undefined,1.24,1.22,1.16),short:shape([.62,.18,.15,.10,.10,.10],undefined,.66,.92),sweep:shape([.04,.02,-.02,.0,.03,.05],[.30,.38,.36,.22,.05,-.05],1.10,1)};
const HANG=shape([-.62,-.18,-.10,.02,.06,.10]),STREAM=shape([.02,.05,.05,.05,.05,.05]),FLICK=shape([.78,.34,.18,.06,.0,-.05],undefined,1.28,.96),HIGH=shape([.62,.42,.46,.50,.46,.34],undefined,1,1.05);
const PROUD=shape([.42,.26,.22,.30,.36,.30],undefined,1.12,1.06);let HOME=TAILS.curl;export const wearTail=k=>{HOME=TAILS[k]};
const mixT=(a,b,k)=>({up:mixF(a.up,b.up,k),side:mixF(a.side,b.side,k),len:a.len+(b.len-a.len)*k,fat:a.fat+(b.fat-a.fat)*k,deep:a.deep+(b.deep-a.deep)*k});
const tail=(p,T,{up=0,side=0,w=0}={})=>{for(let i=0;i<TN;i++)p['tail'+(i+1)]={r:[T.up[i]+(typeof up==='function'?up(i):up*(i?.5:1)),-(T.side[i]+(typeof side==='function'?side(i):side)),0],...(i?{t:[0,0,-(T.len-1)*SEG]}:{w,s:[T.fat,T.deep,T.deep]})}};
// every bone hears the news a little after the one before it, which is what makes it follow through
const late=(fn,lag)=>{const a=Array.from({length:TN},(_,i)=>fn(-i*lag));return{up:a.map((q,i)=>q.up[i]),side:a.map((q,i)=>q.side[i]),len:a[0].len,fat:a[0].fat,deep:a[0].deep}};
// ---- how alive it is while it sits: quick light breath, ears that twitch, a tail tip that can't keep still ----
const base=t=>{const b=breathe(t),p={yaw:0,air:0,f:CALM};p.trunk={s:[1+b*.006,1+b*.006,1+b*.008]};p.bust={s:[1+b*.010,1+b*.010,1+b*.014]};p.bib={r:[-b*.02,0,0]};p.head={r:[0,0,S(t*.8)*.010],t:[0,b*.010,0]};ears(p,S(t*1.3)*.012);tail(p,HOME,{side:i=>S(t*1.7-i*.5)*.012*i,up:i=>S(t*1.1-i*.4)*.010*i});return p};
// ---- sitting, looking from side to side ----
export const LOOK=7.4,YAW=.60;
export const turn=t=>{t=((t%LOOK)+LOOK)%LOOK;return -1+2*ez(.6,1.55,t)-2*ez(4.3,5.25,t)};
const blinkAt=t=>{t=((t%LOOK)+LOOK)%LOOK;const b=a=>hold(a,a+.10,a+.15,a+.30,t);return Math.max(b(.85),b(3.0),b(4.5))};
const lagT=(t,tau,n=18)=>{let s=0,w=0;for(let i=0;i<n;i++){const d=i/n*tau*4,k=Math.exp(-d/tau);s+=turn(t-d)*k;w+=k}return s/w};
const twitch=(t,at)=>{const u=((t-at)%LOOK+LOOK)%LOOK;return u<.5?S(u/.5*PI2*1.5)*(1-u/.5):0};
export function look(t,calm=0){const g=1-calm,y=turn(t)*g,yb=lagT(t,.16)*g,v=(turn(t+.03)-turn(t-.03))/.06*g,p=base(t);p.yaw=yb*YAW*.34;p.f=blink(CALM,blinkAt(t));
  plusTo(p,'head',{r:[Math.abs(v)*.03,(y-yb*.34)*YAW,-lagT(t,.22)*.08*g],t:[0,-Math.abs(v)*.008,0]});const e=lagT(t-.05,.10)*g-y;ear(p,'L',Math.abs(v)*.03+twitch(t,2.4)*.10*g,e*.25);ear(p,'R',Math.abs(v)*.03+twitch(t,6.2)*.10*g,-e*.25);
  for(let i=1;i<=TN;i++)plusTo(p,'tail'+i,{r:[0,(lagT(t-i*.05,.16)*g-y)*.07,0]});return p}
// ---- on its feet. at() puts hips, chest and head where they're wanted: [height, how far forward, tipped by] ----
const RH=[.32,-.34],RC=[.72,-.02],RD=[1.06,-.02],JF=[.84,.22],JP=[.36,.31],JH=[.46,-.38],JT=[.17,-.06],sub=(a,b)=>[a[0]-b[0],a[1]-b[1]];
const spin=(y,z,a)=>[y*C(a)-z*S(a),y*S(a)+z*C(a)],put=(from,a,to,rest)=>{const l=spin(to[0]-from[0],to[1]-from[1],-a);return[0,l[0]-rest[0],l[1]-rest[1]]};
const at=(p,h,c,d)=>{p.hips={w:h[2],t:[0,h[0]-RH[0],h[1]-RH[1]]};p.chest={w:c[2]-h[2],t:put(h,h[2],c,sub(RC,RH))};p.head={w:d[2]-c[2],t:put(c,c[2],d,sub(RD,RC))};p._={h,c};return p};
// set a paw down exactly where it belongs: y is how high its joint is, z how far forward, tip how it's tilted
const plant=(p,front,s,y,z,tip=0,out=0)=>{const b=front?p._.c:p._.h,u=(front?'frontUpr.':'hindUpr.')+s,f=(front?'frontPaw.':'hindFoot.')+s,rel=front?sub(JF,RC):sub(JH,RH),lim=front?sub(JP,JF):sub(JT,JH),m=s==='L'?1:-1,e=spin(rel[0],rel[1],b[2]),d=[y-b[0]-e[0],z-b[1]-e[1]],A=Math.atan2(d[1],d[0])-Math.atan2(lim[1],lim[0]),a=A>Math.PI?A-PI2:A<-Math.PI?A+PI2:A,l=spin(d[0],d[1],-a);
  p[u]={...(p[u]||{}),w:a-b[2],r:[0,0,out*m]};p[f]={...(p[f]||{}),w:tip-a,t:[0,l[0]-lim[0],l[1]-lim[1]]}};
const slim=(p,k=1)=>{p.trunk={s:[1-.12*k,1,1-.14*k]};p.bust={s:[1-.04*k,1,1-.04*k]};for(const[s]of SIDES)p['hindUpr.'+s]={s:[1-.16*k,1-.10*k,1-.10*k]};return p};
// ---- the trot: light, on its toes, opposite paws together, tail floating out behind. ph counts strides ----
export const STEP=.74,STRIDE=.98;     // seconds for a full stride, and how far it goes
const SW=.52;                          // how much of the stride each paw is in the air
export function trot(ph,t){const u=((ph%1)+1)%1,b=C((u*2-.10)*PI2),up=.035*(1-b),sf=S(u*PI2),p=slim({yaw:0,air:up*2.4,f:blink(CALM,((t*.21)%1)<.04?1:0)});
  at(p,[.500+up,-.40,.74+b*.03],[.765+up,.17,.20-b*.03],[1.125+up*1.05+b*.012,.27,.05+b*.035]);
  const go=(front,s,o)=>{const k=((u-o)%1+1)%1,q=k<SW?-1+2*ez(0,1,k/SW):1-2*(k-SW)/(1-SW),a=k<SW?S(k/SW*Math.PI):0,R=STRIDE*(1-SW)/2;front?plant(p,1,s,.365+a*.25,.36+q*R,a*.75*(k<SW*.6?1:.6)):plant(p,0,s,.175+a*.17,-.42+q*R,a*.55)};
  go(1,'L',0);go(0,'R',0);go(1,'R',.5);go(0,'L',.5);p.hips.r=[0,0,sf*.045];p.chest.r=[0,sf*.05,-sf*.05];p.head.r=[0,-sf*.05,sf*.02];
  ears(p,.10+S((u*2-.32)*PI2)*.06,0);p.bib={r:[-S((u*2-.2)*PI2)*.10-.05,0,0]};
  tail(p,mixT(STREAM,HIGH,.22),{w:-.74,up:i=>S((u*2-.18-i*.10)*PI2)*(.05+.022*i)+(i?0:.16),side:i=>S((u-i*.07)*PI2)*(.06+.028*i)});return p}
// ---- the hop, timed from the clip: a blink, just under half a second in the air, and the tail says it all again a beat later ----
export const HOP=1.85;const UP=.56,DOWN=1.04;
const hopTail=u=>u<UP-.10?HOME:u<DOWN+.10?mixT(mixT(mixT(HOME,HANG,ez(UP-.10,UP+.06,u)),STREAM,ez(UP+.18,DOWN-.10,u)),FLICK,ez(DOWN-.12,DOWN+.07,u)):mixT(FLICK,HOME,ez(DOWN+.24,DOWN+.80,u));
export function hop(t){const u=((t%HOP)+HOP)%HOP,a=(u-UP)/(DOWN-UP),air=a>0&&a<1?4*a*(1-a):0,v=a>0&&a<1?1-2*a:0,p=base(t),cr=hold(.04,.38,.44,UP+.02,u),push=bell(.42,UP,UP+.16,u),sink=bell(DOWN-.02,DOWN+.10,DOWN+.46,u),c=cr+sink*.9,fly=hold(UP-.05,UP+.12,DOWN-.10,DOWN+.06,u);
  p.air=air;plusTo(p,'hips',{r:[cr*.10-fly*.16+(v<0?-v*.16:0),0,0],t:[0,air*.62+push*.05,0],s:[1+c*.05,1-c*.12+push*.10+air*.03,1+c*.04]});plusTo(p,'trunk',{s:[1-fly*.08,1+fly*.02,1-fly*.10]});plusTo(p,'chest',{r:[cr*.12-push*.10,0,0]});plusTo(p,'head',{r:[cr*.10-push*.10+sink*.12+(v<0?-v*.08:0),0,S(Math.floor(t/HOP)*2.1)*.06*air],t:[0,-c*.05+push*.02,cr*.03]});
  for(const[s,m]of SIDES){plusTo(p,'hindUpr.'+s,{r:[push*.12+fly*.62,0,-fly*.05*m],t:[0,-push*.04-fly*.02,0],s:[1-.14*fly,1-.06*fly,1-.18*fly]});plusTo(p,'hindFoot.'+s,{r:[fly*(.10+v*.3),0,0],t:[0,-fly*.12,-fly*.04]});plusTo(p,'frontUpr.'+s,{r:[-fly*.72+cr*.05,0,m*fly*.12],t:[0,fly*.02,fly*.03]});plusTo(p,'frontPaw.'+s,{r:[-fly*.15+(v<0?-v*.2:0),0,0]})}
  ears(p,v>0?v*.24:v*.12,fly*.05-sink*.10);p.bib={r:[-v*.35*fly,0,0]};tail(p,late(d=>hopTail(u+d),.028),{side:i=>S((u-DOWN)*9-i*.5)*.05*hold(DOWN,DOWN+.1,DOWN+.3,HOP,u)});
  p.f=mixF(CALM,GLEE,hold(UP-.02,UP+.10,DOWN+.40,HOP-.2,u));if(cr>0)p.f=blink(p.f,bell(.10,.22,.38,u));p.f[1]=p.f[6]=Math.max(p.f[1]*(1-fly*.0),bell(DOWN-.02,DOWN+.10,DOWN+.45,u));return p}
// ---- the pounce, its signature: down in front, up behind, a wiggle, and off it goes ----
export const POUNCE=4.6;const LEAP=2.05,LAND=2.55;
const bow=(t,wig=0)=>{const p=slim({yaw:0,air:0,f:CALM});at(p,[.76,-.48,1.08],[.40,.16,.18],[.175,.38,-.03]);p.hips.t[0]=wig*.07;p.hips.r=[0,wig*.12,wig*.10];p.chest.r=[0,-wig*.08,-wig*.06];p.chest.t[0]=-wig*.04;p.head.r=[0,wig*.02,-wig*.03];
  for(const[s]of SIDES){plant(p,1,s,.245,.98,-.05,.62);p['frontPaw.'+s].s=[1.06,.70,1.12]};plant(p,0,'L',.175,-.42);plant(p,0,'R',.175,-.42);tail(p,PROUD,{w:-.62,side:i=>wig*(.10+.05*i)});return p};
const over=(k)=>{const p=slim({yaw:0,air:0,f:CALM}),n=-.55+1.15*k;at(p,[.62,-.42,.80+n*.6],[.80-n*.22,.22,.20+n*.55],[1.12-n*.34,.36,n*.40]);for(const[s]of SIDES){plant(p,1,s,.50-.16*k,.62+.08*k,.5-.4*k,.10);plant(p,0,s,.36,-.80-.12*(1-k),1.0)}tail(p,mixT(HANG,HIGH,k*.75),{w:-(.80+n*.6)});return p};
export function pounce(t){const u=((t%POUNCE)+POUNCE)%POUNCE,k=(u-LEAP)/(LAND-LEAP),a=cl(k),wig=S((u-.75)*PI2*2.6)*hold(.75,1.0,1.75,1.95,u);let p=base(t);
  p=mix(p,bow(t,wig),ez(.10,.62,u));p=mix(p,over(a),ez(LEAP-.10,LEAP+.10,u));p=mix(p,bow(t,S((u-LAND)*14)*.35*hold(LAND,LAND+.1,LAND+.3,LAND+.9,u)),ez(LAND-.07,LAND+.09,u));p=mix(p,base(t),ez(LAND+.95,LAND+1.55,u));
  const air=k>0&&k<1?4*k*(1-k):0;p.air=air;plusTo(p,'hips',{t:[0,air*.52,0]});ears(p,wig?-.06:air*.12+bell(LAND,LAND+.1,LAND+.5,u)*.10);
  const eager=face(eye(0,0,0,0,1.06),null,mouth({wide:.95})),sly=face(eye(.14,0,.14,0),null,mouth({wide:.9,x:.01}),{smirk:.35});p.f=mixF(mixF(mixF(mixF(CALM,eager,ez(.2,.5,u)),sly,hold(.8,1.05,1.7,2.0,u)),GLEE,ez(LEAP,LEAP+.15,u)),CALM,ez(LAND+1.0,LAND+1.5,u));p.f=blink(p.f,bell(LAND+1.35,LAND+1.45,LAND+1.62,u));return p}
// ---- the nap: curled round, nose on its paws, tail drawn over like a blanket ----
// the whole fox lies along a turned line (yaw), with its head turned back toward us, and its tail carried round its own left side to its chin
export function nap(t){const b=S(t*PI2/4.2),p={yaw:-1.22,air:0,f:ASLEEP.slice()};at(p,[.30,-.50,.86],[.36,.12,.74],[.10,.36,.04]);
  p.trunk={s:[1+b*.008,1,1+b*.018]};p.chest.r=[0,.10,0];p.bust={s:[.94,1,.94+b*.016]};p.head.r=[.02+b*.006,.92,.17];p.head.t[0]=.10;p.head.t[1]+=b*.008;
  for(const[s,m]of SIDES){p['frontUpr.'+s]={w:-.74,r:[-1.30,m>0?.30:.05,0],t:[m>0?.10:-.06,-.02,.26],s:[.9,.9,.9]};p['frontPaw.'+s]={w:1.20,s:[.95,.90,.95]};p['hindUpr.'+s]={w:-.86,r:[0,0,0],s:[.95,.88,.95],t:[0,-.06,0]}}
  ear(p,'L',.10,.05);ear(p,'R',.12,.16+S(t*.9)*.01);tail(p,shape([-.12,.05,.04,.02,.0,.02],[.62,.74,.82,.86,.70,.45],1.77,1.12,1.12),{w:-.86,up:i=>i===1?b*.010:0});p.tail1.t=[.10,-.19,.22];return p}
// ---- waking up: paws to its cheeks and a yawn, then a shake of the ears ----
export const STRETCH=4.4;
export function stretch(t){const k=hold(.25,1.20,2.55,3.35,t),y=hold(.50,1.25,2.35,2.95,t),q=S(t*17)*.010*k*y,p=base(t),sh=t>3.2?S((t-3.2)*24)*Math.exp(-(t-3.2)*4)*ez(3.2,3.3,t):0;
  plusTo(p,'hips',{s:[1-.02*k,1+.05*k,1-.01*k]});plusTo(p,'chest',{r:[-.12*k,0,0]});plusTo(p,'head',{r:[-.10*k,sh*.10,.03*k+q],t:[0,.04*k,-.03*k]});
  for(const[s,m]of SIDES){plusTo(p,'frontUpr.'+s,{r:[-1.72*k,0,m*(.58*k+q*2)],t:[m*.12*k,.05*k,.10*k],s:[1-.04*k,1,1]});plusTo(p,'frontPaw.'+s,{r:[-.80*k,0,m*.10*k],t:[0,.03*k,0]})}
  ears(p,.16*k,.12*k);ear(p,'L',sh*.25,0);ear(p,'R',-sh*.25,0);const T=mixT(HOME,FLICK,k*.8);tail(p,T,{side:i=>S(t*13-i*.8)*.02*k*y});p.f=mixF(CALM,face(eye(1),null,mouth({open:.85,wide:1.05}),{blush:.3}),y);p.f[0]=p.f[5]=Math.max(hold(.35,.62,3.0,3.35,t),bell(3.5,3.6,3.75,t));return p}
// ---- the sweep: the tail comes down and goes from one side right round to the other, twice ----
export const SWISH=5.6;
export function swish(t){const u=cl(t,0,SWISH),low=hold(.10,.70,4.6,5.3,u),p=base(t),way=x=>{const c=(ez(.5,1.2,x)-2*ez(1.55,2.35,x)+2*ez(2.65,3.45,x)-1*ez(3.8,4.6,x));return c},g=late(d=>{const k=way(u+d);return shape([.0,.0,0,.0,.02,.04],[.92*k,.50*k,.44*k,.36*k,.22*k,.06*k],1.30)},.055);
  tail(p,mixT(HOME,g,low),{up:i=>low*(1-Math.abs(way(u-i*.055)))*(i<2?.22:-.03)-low*Math.abs(way(u-i*.055))*(i?0:.10)});plusTo(p,'tail1',{t:[low*way(u)*.16,0,-low*Math.abs(way(u))*.05]});const h=way(u-.12),hp=way(u-.20);plusTo(p,'hips',{r:[0,-way(u)*.05,0]});plusTo(p,'head',{r:[.02*low,h*.40,hp*.10]});ears(p,0);p.f=mixF(CALM,face(eye(),null,mouth({open:.30,wide:.85}),{blush:.1}),hold(.6,1.0,4.2,4.8,u));p.f=blink(p.f,Math.max(bell(1.55,1.68,1.85,u),bell(2.70,2.82,3.0,u)));return p}
// ---- the sheet's faces (CH-04). r: its head's turn; e: ears back; z: ears out; fl, fr: how far each ear flops, its own left first ----
const M=(f,r,x={})=>({f,r,...x});
const CHEEK={'frontUpr.L':{r:[-1.62,-.10,.30],t:[.06,.02,.10]},'frontPaw.L':{r:[-.80,0,-.25],s:[.95,.95,.95]}};     // its own left paw up to its cheek
export const MOODS={
  happy:M(face(eye(),null,mouth({open:.50,wide:1}),{blush:.15}),[-.03,0,0]),
  delighted:M(face(eye(0,1),null,mouth({open:1,wide:1.28}),{blush:.55}),[-.07,0,0],{b:1}),
  curious:M(face(eye(0,0,0,0,1.05),null,mouth({wide:.85})),[.02,0,.26],{e:-.04,z:-.05}),
  sleepy:M(face(eye(1),null,mouth({wide:.8}),{blush:.15}),[.14,0,0],{t:[0,-.05,.03],fl:1,fr:1}),
  surprised:M(face(eye(0,0,0,0,1.13),null,mouth({o:1,tall:.10})),[-.06,0,0],{t:[0,.03,-.03],start:1,z:.22}),
  content:M(face(eye(0,1),null,mouth({wide:.85}),{blush:.25}),[.02,0,.03]),
  affectionate:M(face(eye(.26,0,-.26,1,1.02),null,mouth({wide:.90}),{blush:.8,brow:[-.8,.65]}),[.05,0,.10],{z:.10}),
  mischievous:M(face(eye(),eye(0,1),mouth({wide:.85,x:.02}),{smirk:.85}),[.02,0,.11],{z:.02}),
  determined:M(face(eye(.30,0,.36,1),null,mouth({wide:.72})),[.08,0,0],{t:[0,-.01,.05],e:-.04}),
  bashful:M(face(eye(.42,0,-.22,1),null,mouth({wide:.8}),{blush:1,brow:[-.9,.75]}),[.13,-.10,.15],{t:[0,-.03,.02],x:CHEEK,fr:.38}),
  confused:M(face(eye(0,0,0,0,1.03),null,mouth({wob:1})),[.02,0,-.25],{fl:.48}),
  proud:M(face(eye(.50,0,-.12,1),null,mouth({wide:.75}),{blush:.1}),[-.17,0,0],{t:[0,.03,-.02],c:1,e:.10}),
  pouty:M(face(eye(.40,0,-.24,1),null,mouth({curve:-1,wide:.9}),{blush:.3}),[.14,0,0],{t:[0,-.04,.03],fl:.86,fr:.86})};
export function mood(n,t,age=9){const m=MOODS[n],p=base(t);p.f=blink(m.f,(m.f[0]<.5&&m.f[1]<.5?blinkAt(t+1.3):0)*.95);
  const b=m.b?Math.abs(S(t*PI2*.9))*.06:m.start?bell(0,.11,.36,age)*.11:0;if(b)plusTo(p,'hips',{t:[0,b,0],s:[1-b*.2,1+b*.6,1-b*.2]});
  if(m.c){plusTo(p,'chest',{r:[-.12,0,0]});plusTo(p,'bust',{s:[1.04,1.03,1.06]})}
  plusTo(p,'head',{r:m.r,t:m.t||Z});for(const k in m.x)p[k]=m.x[k];const e=(m.e||0)+(m.start?bell(0,.10,.45,age)*.14:0),q=x=>x?x*(1+S(t*1.2)*.02):0;ear(p,'L',e,m.z||0,q(m.fl));ear(p,'R',e,m.z||0,q(m.fr));
  const wag=m.b?.16:n==='happy'?.10:n==='mischievous'?.07:0;if(wag)for(let i=1;i<=TN;i++)plusTo(p,'tail'+i,{r:[0,S(t*PI2*1.3-i*.45)*wag*(.4+.12*i),0]});return p}
// a pat: it pushes its head up into your hand, ears flat, tail going; k runs 0 to 1
export const PAT=1.6;
export function lean(k){const e=hold(0,.22,.66,1,k),s=S(k*PI2*2)*S(Math.PI*cl(k)),p={joy:e};p.hips={r:[0,0,s*.03]};p.chest={r:[-.04*e,0,s*.03]};p.head={r:[-.10*e,s*.05,s*.13+.05*e],t:[0,.02*e,0]};ears(p,.20*e,.22*e);for(let i=1;i<=TN;i++)p['tail'+i]={r:[0,S(k*PI2*4-i*.5)*.10*e,0]};return p}
// mix two poses, and add one on top
export function mix(a,b,k){if(k<=0)return a;if(k>=1)return b;const o={yaw:a.yaw+(b.yaw-a.yaw)*k,air:a.air+(b.air-a.air)*k,f:mixF(a.f,b.f,k)};
  for(const n of new Set([...Object.keys(a),...Object.keys(b)])){if(skip(n)||n==='_')continue;const p=a[n]||{},q=b[n]||{};o[n]={r:mixF(p.r||Z,q.r||Z,k),t:mixF(p.t||Z,q.t||Z,k),s:mixF(p.s||O,q.s||O,k),w:(p.w||0)+((q.w||0)-(p.w||0))*k}}return o}
export function plus(a,b){if(b.joy)a.f=mixF(a.f,GLEE,cl(b.joy*1.6));for(const n in b)if(!skip(n))plusTo(a,n,b[n]);return a}
