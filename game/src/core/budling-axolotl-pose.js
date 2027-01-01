// How the Axolotl Budling moves (CH-32, 2.12). Everything from here to "joining them to the garden" is the studio page's own
// (experiments/axolotl-budling/pose.js), number for number; budling-axolotl.test.js holds the two together. Only the walk's pace, and his feet as he carries
// something along, were made for the garden. A pose is a list of small turns (x, y, z in radians), shifts and stretches for named bones. Paws are set down by
// where they belong, and the limb turns to reach them, so a planted paw stays planted. f is his face, the Hatchling's 19 numbers (felt.js).
import { smooth } from './math.js';

const S=Math.sin,C=Math.cos,PI=Math.PI,PI2=PI*2,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),Z=[0,0,0],O=[1,1,1];
const ez=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*x*(x*(6*x-15)+10)},bell=(a,b,c,x)=>Math.min(ez(a,b,x),1-ez(b,c,x)),hold=(a,b,c,d,x)=>Math.min(ez(a,b,x),1-ez(c,d,x)),mod=(a,b)=>((a%b)+b)%b,lerp=(a,b,k)=>a+(b-a)*k;
export const NF=19;
const eye=(lid=0,cheek=0,slant=0,line=0,size=1)=>[lid,cheek,slant,line,size],mouth=({open=0,wide=1,curve=1,o=0,wob=0,x=0,tall=0}={})=>[open,wide,curve,o,wob,x,tall];
const face=(l,r,m,blush=0,smirk=0)=>[...l,...(r||l),...m,blush,smirk];
export const CALM=face(eye(),null,mouth());
const ASLEEP=face(eye(1),null,mouth({wide:.85})),GLEE=face(eye(0,1),null,mouth({open:.60,wide:1.0}),.35),FLOAT=face(eye(0,1),null,mouth({wide:1.05}),.25);
const blink=(f,k)=>{f=f.slice();for(const o of[0,5])if(f[o+1]<.4)f[o]+=(1-f[o])*k;return f},mixF=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
// ---- turns ----
const qm=([a,b,c,d],[e,f,g,h])=>[d*e+a*h+b*g-c*f,d*f-a*g+b*h+c*e,d*g+a*f-b*e+c*h,d*h-a*e-b*f-c*g],qi=([a,b,c,d])=>[-a,-b,-c,d];
const qa=(x,y,z,a)=>{const l=Math.hypot(x,y,z)||1,s=S(a/2)/l;return[x*s,y*s,z*s,C(a/2)]},qe=([x,y,z])=>qm(qm(qa(0,1,0,y),qa(1,0,0,x)),qa(0,0,1,z));
const qv=(q,v)=>{const r=qm(qm(q,[...v,0]),qi(q));return[r[0],r[1],r[2]]},qt=(a,b)=>{const d=Math.hypot(...a)*Math.hypot(...b),q=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0],d+a[0]*b[0]+a[1]*b[1]+a[2]*b[2]],l=Math.hypot(...q);return q.map(v=>v/l)};
const eq=([x,y,z,w])=>[Math.asin(cl(-(2*(y*z-w*x)),-1,1)),Math.atan2(2*(x*z+w*y),1-2*(x*x+y*y)),Math.atan2(2*(x*y+w*z),1-2*(x*x+z*z))];
// ---- where his bones are ----
// (only the bones his paws are reached through; his fin and frills are never measured)
const RIG={root:{at:[0,0,0],par:null},hips:{at:[0,0.5,-0.72],par:'root'},chest:{at:[0,0.18,0.66],par:'hips'},head:{at:[0,0.52,0.18],par:'chest'},'frontUpr.L':{at:[0.42,0.2,0.34],par:'chest'},'frontPaw.L':{at:[0.09,-0.52,0.38],par:'frontUpr.L'},'frontUpr.R':{at:[-0.42,0.2,0.34],par:'chest'},'frontPaw.R':{at:[-0.09,-0.52,0.38],par:'frontUpr.R'},'hindUpr.L':{at:[0.54,-0.02,0.04],par:'hips'},'hindFoot.L':{at:[0.46,-0.18,0.4],par:'hindUpr.L'},'hindUpr.R':{at:[-0.54,-0.02,0.04],par:'hips'},'hindFoot.R':{at:[-0.46,-0.18,0.4],par:'hindUpr.R'}};
let FIN='sweep';export const fin=n=>FIN=n;   // which fin he wears: each rests in its own way
const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,b)=>a.map((v,i)=>v*b[i]);
// a bone's place, turn and stretch in this pose. (Stretches are kept apart from turns; they're small wherever a paw hangs from them.)
const fk=(p,n)=>{if(!n)return{x:Z,q:[0,0,0,1],s:O};const b=RIG[n],o=p[n]||{},P=fk(p,b.par),at=add(b.at,o.t||Z);return{x:add(P.x,qv(P.q,mul(at,P.s))),q:qm(P.q,qe(o.r||Z)),s:mul(P.s,o.s||O)}};
// put a paw's ankle at a place: to is [x out from his middle, y, z], turn is the paw's own [tip down, heading out, lean]
const put=(p,front,sd,to,turn=Z,lim=[.60,1.42])=>{const m=sd==='L'?1:-1,U=(front?'frontUpr.':'hindUpr.')+sd,F=(front?'frontPaw.':'hindFoot.')+sd,P=fk(p,RIG[U].par),ut=(p[U]||{}).t||Z,T=[to[0]*m,to[1],to[2]],e=sub(mul(qv(qi(P.q),sub(T,P.x)),P.s.map(v=>1/v)),add(RIG[U].at,ut)),d=RIG[F].at;
  const R=qt(d,e),k=cl(Math.hypot(...e)/Math.hypot(...d),...lim),left=sub(qv(qi(R),e).map(v=>v/k),d);
  p[U]={r:eq(R),t:ut,s:[k,k,k]};p[F]={r:eq(qm(qi(qm(P.q,R)),qe([turn[0],turn[1]*m,turn[2]*m]))),t:left,s:[1/k,1/k,1/k]};return k};
const paws=(p,f,h)=>{for(const s of['L','R']){const g=typeof f==='function'?f(s):f,i=typeof h==='function'?h(s):h;if(g)put(p,1,s,g[0],g[1]);if(i)put(p,0,s,i[0],i[1])}};
// turn his head to face a way in the room, whatever his chest is doing
const level=(p,r)=>{const P=fk(p,'chest');p.head={...(p.head||{}),r:eq(qm(qi(P.q),qe(r)))}};
const plusTo=(p,n,o)=>{const a=p[n]||{};p[n]={r:add(a.r||Z,o.r||Z),t:add(a.t||Z,o.t||Z),s:mul(a.s||O,o.s||O)}};
const WR=[.51,.36,.66],AN=[1.0,.30,-.28];      // his wrists and ankles as he sits
// ---- six frills: f(i, side) gives each one's [root, tip] turns; z lifts it, y swings it back ----
const frills=(p,f)=>{for(const[sd,m]of[['L',1],['R',-1]])for(let i=1;i<4;i++){const[a,b]=f(i,m);p[`frill${i}.${sd}`]={r:[a[0],a[1]*m,a[2]*m]};p[`frill${i}Tip.${sd}`]={r:[b[0],b[1]*m,b[2]*m]}}};
const DOWN=[[-.62,-.34],[-.50,-.32],[-.16,-.22]],FAN=[[.16,.12],[.10,.08],[-.10,-.06]],BACK=[[.34,.30],[.50,.36],[.34,.30]];
const lift=(up,i)=>{const T=up<0?DOWN:FAN,k=Math.abs(up);return[T[i-1][0]*k,T[i-1][1]*k]};   // up: 1 fanned wide, -1 hanging down
const ripple=(t,i,m)=>[S(t*PI2/2.9+i*1.3+m*.7)*.020,S(t*PI2/2.9+i*1.3-.6)*.034];
const frillSet=(p,t,up=0,back=0)=>{const U=Array.isArray(up)?up:[up,up];frills(p,(i,m)=>{const[f,g]=lift(U[m>0?0:1],i),[a,b]=ripple(t,i,m),[c,d]=BACK[i-1];return[[0,c*back,f+a],[0,d*back,g+b]]})};
// ---- his fin. It always starts at his rump and bends along its four bones. roll leans its face over; bend curls it round, left (+) or right (-) ----
const finSet=(p,{yaw=Z,roll=0,pitch=0,t=Z,gather=1,long=1,dip=Z,wave=[0,0,0,0]})=>{const c=C(roll),s=S(roll);p.tail1={r:eq(qm(qm(qa(0,1,0,yaw[0]||0),qa(1,0,0,pitch)),qa(0,0,1,roll))),t,s:[gather,1,long]};
  for(let i=1;i<4;i++)p['tail'+(i+1)]={r:eq(qm(qa(s,c,0,yaw[i]||0),qa(1,0,0,(dip[i-1]||0)+wave[i])))};p.tail1.r[0]+=wave[0]};
const sitFin=(p,t,sw=0)=>{const w=k=>S(t*PI2/3.4-k*.8)*.028;
  if(FIN==='sweep')finSet(p,{yaw:[.98+sw*.5,.04+sw*.4,-.04+sw*.3,-.06+sw*.2],roll:.92,pitch:.36,t:[-.24,.12,.16],gather:.57,long:1.0,wave:[w(0),w(1),w(2),w(3)]});
  else if(FIN==='short')finSet(p,{yaw:[.34+sw*.6,.16+sw*.3,.08,.05],roll:.30,pitch:.27,t:[-.04,.04,.03],wave:[w(0),w(1),w(2),w(3)*1.3]});
  else finSet(p,{yaw:[.34+sw*.6,0,0,0],roll:.10,pitch:0,wave:[w(0),w(1),w(2)*1.4,w(3)*2]})};
const trail=(p,sway,t,up=.10)=>{const s=k=>sway(k);if(FIN==='curl')finSet(p,{yaw:[s(0)*.8,s(1)*.3,s(2)*.2,0],pitch:up*.2,wave:[0,S(t*3.1)*.03,S(t*3.1-.6)*.04,S(t*3.1-1.2)*.06]});
  else finSet(p,{yaw:[s(0),s(1),s(2),s(3)],pitch:up,gather:FIN==='sweep'?.80:.92,dip:[up*.10,0,-up*.30],wave:[0,S(t*3.1)*.03,S(t*3.1-.6)*.04,S(t*3.1-1.2)*.05]})};
// ---- sitting, looking slowly from side to side ----
export const LOOK=8.4,YAW=.52;
const breathe=t=>S(t*PI2/3.4);
export const turn=t=>{t=mod(t,LOOK);return -1+2*ez(.6,1.9,t)-2*ez(4.8,6.1,t)};
const blinkAt=t=>{t=mod(t,LOOK);const b=a=>hold(a,a+.12,a+.19,a+.36,t);return Math.max(b(.95),b(3.4),b(5.15))};
const lag=(t,tau,n=18)=>{let s=0,w=0;for(let i=0;i<n;i++){const d=i/n*tau*4,k=Math.exp(-d/tau);s+=turn(t-d)*k;w+=k}return s/w};
const sitPaws=p=>paws(p,[WR,Z],[AN,Z]);
export function rest(t){const b=breathe(t),p={yaw:0,air:0,f:CALM,bud:[b*.02,S(t*PI2/3.4-.5)*.02]};p.chest={s:[1+b*.007,1+b*.008,1+b*.009]};p.head={r:[0,0,S(t*.8)*.010],t:[0,b*.010,0]};frillSet(p,t);sitFin(p,t);return p}
export function look(t,calm=0){const g=1-calm,y=turn(t)*g,yb=lag(t,.16)*g,l=lag(t,.16)*g,l2=lag(t,.30)*g,v=(turn(t+.03)-turn(t-.03))/.06*g,b=breathe(t),p=rest(t);p.f=blink(CALM,blinkAt(t));
  p.chest.r=[0,yb*YAW*.20,0];p.head={r:[Math.abs(v)*.03,(y-yb*.20)*YAW,S(t*.8)*.010-lag(t,.26)*.06*g],t:[0,b*.010-Math.abs(v)*.008,0]};
  frills(p,(i,m)=>{const[a,c]=ripple(t,i,m);return[[0,(y-l)*YAW*.30*m,a+Math.abs(v)*.012],[0,(y-l2)*YAW*.42*m,c]]});sitFin(p,t,(l2-y)*.10);sitPaws(p);return p}
// ---- standing, and the unhurried waddle ----
const FZ=.60,BZ=-.42,BX=.98,UP=.13;
const standBody=(t,low=0)=>{const b=breathe(t),p={yaw:0,air:0,f:blink(CALM,blinkAt(t)),bud:[b*.02,b*.02]};p.hips={r:[.03,0,0],t:[0,UP-low,0]};p.chest={r:[-.03,0,0],t:[0,.02,.02],s:[1,1+b*.006,1]};p.head={t:[0,.02+b*.008,.05]};frillSet(p,t,.05,.10);trail(p,k=>S(t*1.5-k*.7)*.05,t,.20);return p};
export const stand=t=>{const p=standBody(t);level(p,[0,0,0]);paws(p,[[WR[0],WR[1],FZ],Z],[[BX,AN[1],BZ],[0,-.12,0]]);return p};
export const STEP=1.44,STRIDE=.50,SW=.32;   // one full round of four steps, how far it carries him, and how much of it each paw is in the air, as Serena accepted it
// The garden needs him up to twenty-five times quicker than that. He takes longer strides and more of them, and past a stroll his paws pair up, a
// front with the back one across from it. However fast he goes, a paw that's down travels back exactly as fast as he travels forward.
export const STROLL=STRIDE/STEP;const REACH=.78;   // the furthest a paw travels while it's down, in his units
export const pace=u=>{const f=Math.min(1/STEP+.50*Math.max(0,u-STROLL),1.25+.25*u,4.2),stride=u/f,duty=Math.min(1-SW,REACH/Math.max(stride,.01));return{f,duty,reach:stride*duty/2}};   // rounds a second; how much of one each paw is down; how far it reaches either way
export const paired=go=>{const x=cl((go-2.2)/2.6);return x*x*(3-2*x)};
// a back paw lifts, the front paw on the same side follows just after, then the other side. ph counts rounds; his back bends side to side as a newt's does, and the fin follows late
export function walk(ph,t,go=STROLL,pair=paired(go)){const{duty,reach:R}=pace(go),SW=1-duty,c=1-.55*pair,fz=FZ-.12*cl((go-STROLL)/1.6),p=standBody(t),u=mod(ph,1),w=S((u+.05)*PI2)*c,w2=x=>S((u+.05)*PI2-x)*c;
  const step=at=>{const k=mod(u-at,1),air=k<SW?S(k/SW*PI)**1.0:0,q=k<SW?-1+2*ez(0,1,k/SW):1-2*(k-SW)/(1-SW),land=k>SW?Math.exp(-(k-SW)*18):0;return{air,q,land,k}},hl=step(0),fl=step(.22+.28*pair),hr=step(.5),fr=step(.72+.28*pair),dip=fl.land+fr.land;
  p.hips.r=[.03,-w*.13,w*.045];p.hips.t=[w*-.045,UP-.01+(Math.abs(C((u+.05)*PI2)))*.022-(hl.land+hr.land)*.014,0];p.chest.r=[-.03+dip*.02,w*.24,-w*.05];
  p.head.t=[0,.02-dip*.014,.05];level(p,[dip*.045*c-.01,-w*.03,-w*.045]);
  paws(p,s=>{const f=s==='L'?fl:fr;return[[WR[0]+.03,WR[1]+f.air*.17,fz+f.q*R],[f.air*.42,0,0]]},s=>{const f=s==='L'?hl:hr;return[[BX,AN[1]+f.air*.13,BZ+f.q*R],[f.air*.34,-.12,0]]});
  frills(p,(i,m)=>{const[a,b]=ripple(t,i,m);return[[0,.10+w2(.7+i*.25)*.04,.03+a+S((u*2+.05)*PI2-.8-i*.3)*.045*c],[0,.10+w2(1.3)*.06,b+S((u*2+.05)*PI2-1.6-i*.3)*.075*c]]});
  trail(p,k=>-w2(.55+k*.65)*(.20+.02*k),t,.20);p.bud=[hl.land*.05,hr.land*.05];p.f=blink(CALM,mod(t*.23,1)<.05?1:0);return p}
// ---- the nap. He folds down and curls, and each fin finds its own place to rest ----
export function nap(t){const b=S(t*PI2/3.9),p={yaw:FIN==='sweep'?-.05:-.18,air:0,f:ASLEEP.slice(),bud:[.55+b*.03,b*.03]},short=FIN==='short',A=short?1.75:FIN==='curl'?1.35:2.10;
  // hips come round to his left, so his back makes a C and his chin has both paws under it
  p.hips={r:[0,-A,0],t:short?[.66,-.10,.36]:FIN==='curl'?[.58,-.10,.30]:[.84,-.10,.86],s:[1.02,.86+b*.014,1]};p.chest={r:[0,A*.62,0],t:[-.06,-.10,-.04],s:[1+b*.010,.94+b*.016,1]};
  p.head={t:[short||FIN==='curl'?.02:.0,-.62+b*.008,short?.52:.34]};level(p,short?[.10,.42,-.10]:FIN==='curl'?[.08,.16,.10]:[.06,.20,.09]);
  return settle(p,t,b)}
// how the long fin lies over his paws: fitted by drape.py so it covers both, touches the ground and pushes into nothing
const DRAPE=[-1.38,-0.773,-0.078,0.094,0.17,0.004,0.12,-0.098,0.051,0.181,-0.045,-0.106];
function settle(p,t,b){const short=FIN==='short',H=fk(p,'head').x;
  const sx=FIN==='sweep'?.20:0;put(p,1,'L',[H[0]+.44+sx,.30,H[2]+.72-sx*.5],[0,-.30,0]);put(p,1,'R',[-(H[0]-.30+sx),.30,H[2]+.74],[0,.20-sx*1.5,0]);
  const hp=fk(p,'hips');for(const[s,d]of[['L',[.62,-.20,.28]],['R',[-.62,-.20,.28]]]){const x=add(hp.x,qv(hp.q,d)),h=eq(hp.q)[1];put(p,0,s,[s==='L'?x[0]:-x[0],.27,x[2]],[0,s==='L'?h:-h,0])}
  frills(p,(i,m)=>[[0,.22,[-.30,-.12,.10][i-1]+b*.014],[0,.24,[-.24,-.12,.04][i-1]+b*.022]]);
  if(FIN==='sweep'){const k=DRAPE;finSet(p,{yaw:k.slice(0,4),roll:k[4],pitch:k[5],dip:k.slice(6,9),t:k.slice(9,12),gather:.58,long:1.12,wave:[0,b*.006,b*.010,b*.014]})}
  else if(short)finSet(p,{yaw:[-.62,-.34,-.24,-.18],roll:.26,pitch:.18,t:[0,.02,.06],gather:.90,wave:[0,b*.008,b*.012,b*.018]});
  else finSet(p,{yaw:[-.85,0,0,0],roll:1.15,pitch:.05,t:[0,.02,.04],wave:[0,-.05,-.08+b*.01,-.10+b*.02]});return p}
// ---- the sleepy stretch: both paws up beside his cheeks and a big yawn ----
export const STRETCH=5.0;
export function stretch(t){const k=hold(.30,1.60,3.10,4.30,t),y=hold(.60,1.65,2.95,3.70,t),sh=S(t*15)*.010*k*y,p=rest(t);p.hips={r:[-.05*k,0,0],t:[0,.0,0]};plusTo(p,'chest',{r:[-.10*k,0,0],t:[0,.06*k,0],s:[1-.02*k,1+.04*k,1]});plusTo(p,'head',{r:[-.12*k,0,.05*k+sh],t:[0,.07*k,-.05*k]});
  const at=[lerp(WR[0],.99,k),lerp(WR[1],1.30,k)+sh,lerp(WR[2],.86,k)+.28*S(PI*k)];paws(p,[at,[-1.45*k,.30*k,-.25*k]],[AN,Z]);const d=bell(0,.35,1.3,t);
  frills(p,i=>{const a=lift(-1,i),c=lift(1,i);return[[0,.10*d,a[0]*d*.5+c[0]*k],[0,.10*d,a[1]*d*.5+c[1]*k]]});p.bud=[.18*k+sh,.18*k-sh];p.f=mixF(CALM,face(eye(),null,mouth({o:1,tall:1}),.2),y);p.f[1]=p.f[6]=hold(.42,.80,3.45,3.9,t);return p}
// ---- the happy wiggle: rocking from paw to paw, hips and fin a beat behind ----
export function wiggle(t){const a=t*PI2/1.5,s=S(a),l=S(a-.55),l2=S(a-1.05),p=rest(t);p.hips={r:[0,s*.07,s*.06],t:[-s*.05,Math.abs(s)*.02,0]};p.chest={r:[-.04,-s*.04,s*.05]};p.head={r:[-.05,s*.04,s*.08+l*.05],t:[0,-Math.abs(C(a))*.012,0]};
  paws(p,sd=>{const k=cl(s*(sd==='L'?1:-1))**1.4;return[[WR[0]+.05*k,WR[1]+.16*k,WR[2]+.06*k],[.35*k,0,0]]},[AN,Z]);frills(p,(i,m)=>{const[f,g]=lift(.55,i);return[[0,0,f-l*m*.10],[0,0,g-l2*m*.16]]});sitFin(p,t,-l2*.22);p.bud=[.05+l*.06,.05-l*.06];p.f=face(eye(0,1),null,mouth({open:.55,wide:.95}),.35);return p}
// ---- the frills' flare: in, out past their place, and back ----
export const FLARE=4.6;
const flareAt=u=>{const t=hold(.15,.42,.50,.72,u),o=ez(.52,.74,u)*(1-ez(2.2,3.9,u)),r=u>.74?S((u-.74)*15)*Math.exp(-(u-.74)*3.4):0;return[t,o*(1+r*.32)]};
export function flare(t){const u=mod(t,FLARE),p=rest(t),[tuck,out]=flareAt(u),[t2,o2]=flareAt(u-.07);p.head.r[0]+=.06*tuck-.06*out;p.head.t[1]+=-.02*tuck+.02*out;p.chest.s=p.chest.s.map(v=>v*(1+.02*out));
  frills(p,(i,m)=>{const F=[.30,.20,-.14][i-1],G=[.24,.18,-.12][i-1],I=[-.34,-.24,.12][i-1],[a,b]=ripple(t,i,m);return[[0,.30*tuck-.24*out,I*tuck+F*out+a],[0,.34*t2-.26*o2,I*.8*t2+G*o2+b]]});sitPaws(p);p.bud=[out*.14,out*.14];p.f=blink(mixF(CALM,face(eye(0,0,0,0,1.04),null,mouth({wide:1.05}),.2),cl(out)),Math.max(tuck*.9,bell(3.9,4.05,4.25,u)));return p}
// ---- looking back at his buds while they practise: a pop, a flutter, and a small held lift. They stay closed ----
export const PEEK=7.0;
export const budLift=(u,o=0)=>{u-=o;return bell(1.5,1.66,1.95,u)*.55+(u>2.05&&u<2.7?Math.max(0,S((u-2.05)*PI*4.6))*.22:0)+hold(3.0,3.7,4.9,5.15,u)*.62};
export function peek(t){const u=mod(t,PEEK),k=hold(.1,1.4,5.7,6.8,u),l=budLift(u),l2=budLift(u,.07),p=rest(t);p.yaw=1.95*k;p.chest.r=[0,-.18*k,0];plusTo(p,'head',{r:[.04*k,-.86*k,.05*k],t:[-.03*k,.03*k,.05*k]});sitFin(p,t,-.20*k);sitPaws(p);
  p.bud=[l,l2];p.f=blink(mixF(CALM,face(eye(0,0,0,0,1.03),null,mouth({wide:1.0})),k),Math.max(bell(.55,.72,.92,u),bell(5.9,6.06,6.26,u)));return p}
// ---- in the pond. p.wet is how much water there is; he floats with his back and chin clear of it ----
const FLOATY=-.66;export const PADDLE=6.4;      // two slow strokes of a second and a half, a long glide, and a smiling float
const swim=(p,t)=>{const b=S(t*PI2/2.9);p.hips={r:[.02+b*.012,0,0],t:[0,FLOATY+.02+b*.018,0]};p.chest={r:[-.04,0,0],t:[0,.02,.06]};p.head={t:[0,.06+b*.010,.10]};return b};
export function paddle(t){const u=mod(t,PADDLE),p={yaw:0,air:0,wet:1,bud:[.02,.02]},b=swim(p,t),sl=cl(u/1.5)*(u<1.5),sr=cl((u-1.5)/1.5)*(u>=1.5&&u<3),gl=hold(2.9,3.5,4.6,5.2,u),fl=hold(4.9,5.5,6.1,6.4,u)+(u<.0?1:0),str=(u<1.5?S(PI*sl):0)-(u>=1.5&&u<3?S(PI*sr):0);
  p.chest.r[1]=str*.10;p.chest.r[2]=-str*.05;p.hips.r[1]=-str*.09;p.hips.t[2]=.05*S(u/PADDLE*PI2);level(p,[-.05-.06*gl,str*.05,-str*.05]);
  // a stroke: reach out ahead, press down and back with the web spread, then slip forward under the surface
  const arm=s=>{const q=s,pull=ez(.28,.80,q),rec=ez(.84,1,q),rch=ez(0,.28,q);return{x:lerp(.52,.64,rch)+.36*S(PI*cl((q-.28)/.52))*(q>.28&&q<.80)-.12*pull*(1-rec),y:FLOATY+lerp(.46,.58,rch)-.30*S(PI*cl((q-.26)/.56)),z:lerp(lerp(.82,1.16,rch),.16,pull)*(1-rec)+.82*rec,tip:lerp(-.1,-.35,rch)+1.25*S(PI*cl((q-.26)/.56))}};
  const glide={x:.44,y:FLOATY+.50,z:1.18,tip:-.20};paws(p,s=>{const a=arm(s==='L'?sl:sr),m=(k)=>lerp(a[k],glide[k],gl)+(k==='y'?S(t*2.1+(s==='L'?0:2))*.02:0);return[[m('x'),m('y'),m('z')],[m('tip'),.15,0]]},s=>{const k=S(u*PI2/1.5*1+(s==='L'?0:PI))*(1-gl)*(u<3.1?1:.35);return[[lerp(.99,.84,gl)+.03*k,FLOATY+.27+.05*k,lerp(-.40,-.88,gl)+.13*k],[.5+.35*gl+.25*k,-.2+.3*gl,0]]});
  // the fin does the pushing: a slow wave that runs from rump to edge, bigger while he strokes
  const A=(u<3?1:.5)*.15,wv=k=>S(t*PI2/1.5-k*.85)*A*(.6+.35*k);if(FIN==='curl')finSet(p,{yaw:[S(t*PI2/3)*.16,S(t*PI2/3-.7)*.12,0,0],pitch:.08,wave:[wv(0)*.6,wv(1)*.6,wv(2)*.5,wv(3)*.5]});else finSet(p,{yaw:[S(t*PI2/3)*.07,S(t*PI2/3-.7)*.08,S(t*PI2/3-1.4)*.09,0],pitch:.05,t:[0,.04,0],gather:lerp(.94,.74,gl),wave:[wv(0),wv(1),wv(2),wv(3)]});
  const open=cl(.45+.45*fl-.8*gl,-.3,1);frills(p,(i,m)=>{const[f,g]=lift(open,i),r=S(t*PI2/2.2-i*.6+m*.3)*.05;return[[0,.06+.42*gl,f+r],[0,.06+.44*gl,g+r*1.5]]});
  p.f=mixF(mixF(CALM,face(eye(),null,mouth({open:.30,wide:.9})),hold(.1,.5,2.6,3.1,u)),FLOAT,fl);p.ripple=Math.max(Math.abs(str),.25);return p}
// ---- a river pebble, grown-up size: paws round it, up against his tummy, a little waddle, and down again ----
// u is how far into that he is: he has it off the ground by HELD, and starts to set it down at LOWER. In the garden the middle lasts as long as he walks:
// ph and walking are his steps, reach how far a foot goes either way, and stone the garden's pebble, [half its width, how high its middle lies].
export const CARRY=9.0,HELD=2.4,LOWER=6.7,OVER=8.9;
export function carry(t,u=mod(t,CARRY),{ph=u/1.3,go=hold(2.4,2.9,6.1,6.6,u),reach=0,stone:[wide,low]=[.40,.22]}={}){const dn=hold(.1,.8,1.3,2.0,u)+hold(6.9,7.6,8.1,8.8,u),up=hold(1.25,2.1,6.8,7.6,u),s=S(ph*PI2)*go,b=breathe(t),p=rest(t);
  p.hips={r:[-.03*up,s*.05,s*.07],t:[-s*.05,.06*up+Math.abs(s)*.03,-.02*up]};p.chest={r:[.20*dn-.04*up,-s*.04,-s*.03],t:[0,-.05*dn+.03*up,.04*dn],s:[1+b*.006,1+b*.006,1]};p.head={r:[.16*dn+.05*up,S(t*.7)*.14*go,-s*.05],t:[0,.02*up-.06*dn,.05*dn]};
  // the stone rests on the ground before him, then on his tummy; its middle is p.stone
  const G=[0,low,1.16],T=[0,.72,1.04],k=ez(1.25,2.1,u)*(1-ez(6.8,7.6,u)),st=[G[0]-s*.05,lerp(G[1],T[1],k)+Math.abs(s)*.03,lerp(G[2],T[2],k)],near=Math.max(hold(.5,1.15,7.75,8.5,u));p.stone=[...st,hold(-1,-.5,8.5,8.9,u)];
  const foot=m=>{const k=mod(ph+(m>0?0:.5),1);return(k<.5?1-4*k:-1+2*ez(.5,1,k))*reach*go};
  paws(p,sd=>{const m=sd==='L'?1:-1,x=.32+wide;return[[lerp(WR[0],x+st[0]*m,near),lerp(WR[1],lerp(st[1]+.46-low,st[1]-.08,k),near)+.12*S(PI*near)*(near<1),lerp(WR[2],st[2]-.24,near)],[-.45*near*k-.15*near,-.70*near,.55*near]]},sd=>{const m=sd==='L'?1:-1,k=cl(-s*m);return[[AN[0]-.10*up,AN[1]+(.07+reach*.3)*k,AN[2]+.02+foot(m)],[.15*k,0,0]]});
  sitFin(p,t,s*.16);frillSet(p,t,.25*up-.12*dn,0);p.held=near;p.f=blink(mixF(CALM,face(eye(0,0,0,0,1.02),null,mouth({wide:1.05})),up),blinkAt(t));return p}
// ---- the sheet's faces (CH-32). r: his head's turn; up: his frills, 1 fanned to -1 hanging, or one number a side ----
const M=(f,r,up=0,x={})=>({f,r,up:Array.isArray(up)?up:[up,up],...x});
export const MOODS={
  neutral:M(CALM,Z),
  happy:M(face(eye(),null,mouth({open:.55,wide:.86})),[-.03,0,0],.35),
  delighted:M(face(eye(0,1),null,mouth({open:1,wide:1.0}),.45),[-.08,0,.02],1,{burst:1}),
  curious:M(face(eye(0,0,0,0,1.04),null,mouth({curve:.15,wide:.78}),0,.25),[.0,0,.26],[.45,.05]),
  sleepy:M(face(eye(1),null,mouth({wide:.85})),[.11,0,.02],-.75,{t:[0,-.04,.02]}),
  surprised:M(face(eye(0,0,0,0,1.06),null,mouth({o:1})),[-.05,0,0],.8,{t:[0,.03,-.03],start:1}),
  content:M(face(eye(0,1),null,mouth({wide:.85}),.20),[.02,0,.03],.10),
  affectionate:M(face(eye(),null,mouth({curve:.10,wide:.85}),.55),[.03,0,-.10],-.08),
  mischievous:M(face(eye(0,1),eye(),mouth({wide:.95}),.10),[.01,0,-.06],[-.10,.45]),
  determined:M(face(eye(.30,0,.42,1),null,mouth({wide:.85})),[.08,0,0],-.15,{t:[0,-.01,.04]}),
  bashful:M(face(eye(.34,0,-.34,1,.98),null,mouth({curve:.25,wide:.62,x:.02}),1,.35),[.16,.12,.06],-.50,{t:[0,-.03,.02],shy:1}),
  confused:M(face(eye(0,0,0,0,1.02),null,mouth({wob:1,wide:.9})),[.02,0,.20],[.40,-.35]),
  proud:M(face(eye(1,0,-.04),null,mouth({wide:.95}),.10),[-.16,0,0],.55,{t:[0,.03,-.02],c:1}),
  upset:M(face(eye(.34,0,-.40,1),null,mouth({curve:-1,wide:.95}),.25),[.10,0,0],-.85,{t:[0,-.03,.02]})};
export function mood(n,t,age=9){const m=MOODS[n],p=rest(t),spring=age>.16&&age<1.8?S((age-.16)*12)*Math.exp(-(age-.16)*4.2)*.42:0;p.f=blink(m.f,(m.f[0]<.5&&m.f[1]<.5?blinkAt(t+1.3):0)*.95);
  const b=m.burst?Math.abs(S(t*PI2*.72))*.05:m.start?bell(0,.11,.36,age)*.09:0;if(b)p.hips={t:[0,b,0],s:[1-b*.2,1+b*.6,1-b*.2]};if(m.c)p.chest={r:[-.10,0,0],s:[1.04,1.02,1.05]};plusTo(p,'head',{r:m.r,t:m.t||Z});const tuck=m.burst||m.start?bell(0,.08,.26,age):0;
  frills(p,(i,s)=>{const[f,g]=lift(m.up[s>0?0:1],i),[a,c]=ripple(t,i,s),q=m.burst||m.start?spring:0,D=lift(-1,i);return[[0,tuck*.25,f*(1-tuck)+D[0]*tuck*.5+a+q*.30],[0,tuck*.25,g*(1-tuck)+D[1]*tuck*.5+c+q*.5]]});
  sitFin(p,t,m.burst?S(t*PI2*.72)*.14:0);if(m.burst)p.bud=[.10+S(t*PI2*1.44)*.05,.10-S(t*PI2*1.44)*.05];paws(p,s=>m.shy&&s==='L'?[[.52,1.02,1.00],[-1.2,-.5,.1]]:[[WR[0],WR[1]+b*.25,WR[2]],Z],[AN,Z]);return p}
// a pat: a glad little shimmy; k runs 0 to 1
export const PAT=1.9;
export function lean(k){const e=hold(0,.28,.66,1,k),s=S(k*PI2*1.5)*S(PI*cl(k)),p={joy:e};p.hips={r:[0,0,s*.05],t:[-s*.03,0,0]};p.chest={r:[-.03*e,0,s*.03]};p.head={r:[-.08*e,s*.05,s*.13],t:[0,-.015*e,0]};frills(p,(i,m)=>[[0,-.06*e,.10*e+S(k*PI2*3-.6-i*.3)*e*.07*m],[0,-.06*e,.10*e+S(k*PI2*3-1.2)*e*.11*m]]);p.tail2={r:[0,s*.14,0]};p.tail3={r:[0,s*.16,0]};return p}
// mix two poses, and add one on top
const DB=[0,0],ODD=new Set(['f','yaw','air','joy','bud','held','wet','ripple','stone']),skip=n=>ODD.has(n),NS=[0,.22,1.16,0];
export function mix(a,b,k){if(k<=0)return a;if(k>=1)return b;const l=n=>lerp(a[n]||0,b[n]||0,k),o={yaw:l('yaw'),air:l('air'),held:l('held'),wet:l('wet'),ripple:l('ripple'),f:mixF(a.f,b.f,k),bud:mixF(a.bud||DB,b.bud||DB,k)};if(a.stone||b.stone){const s=b.stone||a.stone;o.stone=[s[0],s[1],s[2],s[3]*(b.stone?k:1-k)]}
  for(const n of new Set([...Object.keys(a),...Object.keys(b)])){if(skip(n))continue;const p=a[n]||{},q=b[n]||{};o[n]={r:eq(slerp(qe(p.r||Z),qe(q.r||Z),k)),t:mixF(p.t||Z,q.t||Z,k),s:mixF(p.s||O,q.s||O,k)}}return o}
const slerp=(a,b,k)=>{let d=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3];if(d<0){b=b.map(v=>-v);d=-d}if(d>.9995){const q=mixF(a,b,k),l=Math.hypot(...q);return q.map(v=>v/l)}const h=Math.acos(d),s=S(h);return a.map((v,i)=>(v*S((1-k)*h)+b[i]*S(k*h))/s)};
export function plus(a,b){if(b.joy)a.f=mixF(a.f,GLEE,cl(b.joy*1.6));const g=paw=>fk(a,paw),keep=['frontPaw.L','frontPaw.R','hindFoot.L','hindFoot.R'].map(n=>[n,g(n)]);for(const n in b)if(!skip(n))plusTo(a,n,b[n]);for(const[n,w]of keep)put(a,n[0]==='f',n.slice(-1),[w.x[0]*(n.endsWith('L')?1:-1),w.x[1],w.x[2]],(e=>[e[0],e[1]*(n.endsWith('L')?1:-1),e[2]*(n.endsWith('L')?1:-1)])(eq(w.q)));return a}
// getting up, lying down: the paws keep to where they stand and step across, never through the floor. Between two poses a paw that has to travel is picked up
export function blend(a,b,k){if(k<=0)return a;if(k>=1)return b;const ns=['frontPaw.L','frontPaw.R','hindFoot.L','hindFoot.R'],A=ns.map(n=>fk(a,n)),B=ns.map(n=>fk(b,n)),p=mix(a,b,k),[Ha,Hb,Hp]=[a,b,p].map(o=>fk(o,'hips')),round=Math.abs(Ha.q[0]*Hb.q[0]+Ha.q[1]*Hb.q[1]+Ha.q[2]*Hb.q[2]+Ha.q[3]*Hb.q[3])<.9;
  ns.forEach((n,i)=>{const w=[0,.5,.5,0][i]*.34,u=ez(w,w+.66,k),d=Math.hypot(B[i].x[0]-A[i].x[0],B[i].x[2]-A[i].x[2]),x=mixF(A[i].x,B[i].x,u),m=n.endsWith('L')?1:-1,e=eq(slerp(A[i].q,B[i].q,u));
    if(round&&i>1){const own=(H,f)=>qv(qi(H.q),sub(f,H.x)),y=add(Hp.x,qv(Hp.q,mixF(own(Ha,A[i].x),own(Hb,B[i].x),u)));x[0]=y[0];x[2]=y[2]}   // when his hips swing right round, as he curls up, his back feet go round with them
    x[1]+=Math.min(.16,d*.35)*S(PI*u);put(p,n[0]==='f',m>0?'L':'R',[x[0]*m,x[1],x[2]],[e[0],e[1]*m,e[2]*m])});return p}
export const places=p=>Object.fromEntries(['frontPaw.L','frontPaw.R','hindFoot.L','hindFoot.R','head','chest'].map(n=>[n,fk(p,n).x]));

// ---- joining them to the garden ----
// creaturePose() for him, with the Hatchling's inputs (felt.js) and some of his own: peek and flare, the seconds since he began to look round at his buds
// or to spread his frills; carry, 1 while he has something to hold; and paddle, the seconds he's been in the water. He hasn't a hop (no clip or studio pose
// shows one he can land), so what the Hatchling hops for, he beams and bobs for where he sits, with his frills flung wide.
export const ROCK=4.2,CHEER=2.35;
/** The garden's pebble, as half its width and how high its middle lies on the grass, in his units */
export const pebble=unit=>[.44*.23*unit,.15*.23*unit];
/** Where its middle is as his paws close on it (ahead of him, in metres); how long he takes to have it up, and to let it go; and how fast he goes with it */
export const LOAD={ahead:1.16,up:HELD+.3,down:OVER-LOWER+.1,pace:.20};
const waddled=go=>{const f=Math.max(1/1.3,go/.62);return{f,reach:go/f/4}};
const memory=new WeakMap(),during=(x,long,a,b)=>x==null||x<0||x>long?0:Math.min(ez(0,a,x),1-ez(long-b,long,x)),KEYS=['W','N','C','V','F','S','T','R','J'];
// how quickly each comes on and goes: W walking, N asleep, C carrying, V looking round, F spreading his frills, S in the water, T tucked up in bed, R wiggling, J beaming
const ON={W:2.8,N:.5,C:4,V:2,F:3,S:.9,T:.7,R:2,J:6.6},OFF={W:2.2,N:.7,C:2.5,V:1.3,F:3,S:.9,T:.7,R:1.7,J:2.9};
export function axolotlBudlingPose(B,s){
  const still=!!s.reduced,t=still?0:s.t,wig=still?0:cl(s.wiggle||0),sleep=!!s.asleep,going=!!s.moving&&!still&&!sleep,want=s.expression||null,much=cl(s.intensity??1),on=x=>x!=null&&x>=0;
  if(want&&!MOODS[want])throw RangeError('Unknown expression or intensity');
  fin(s.tail==='short'||s.tail==='curl'?s.tail:'sweep');
  const go0=going?(s.speed??1.4)*B.unit:0,free=!going&&!sleep,C0=s.carry&&!sleep?1:0,to0={W:going&&!C0?1:0,N:sleep?1:0,C:C0,V:on(s.peek)&&free&&!C0&&!still?1:0,F:on(s.flare)&&s.flare<FLARE&&free&&!C0&&!still?1:0,S:on(s.paddle)&&free?1:0,T:s.tucked?1:0,R:on(s.rock)&&s.rock<ROCK-.6&&!still&&!sleep?1:0,J:on(s.cheer)&&s.cheer<CHEER-.35&&!still&&!sleep?1:0};
  let K={...to0},together=paired(go0),vt=s.peek||0,ft=s.flare||0,rt=s.rock||0,jt=s.cheer||0,go=go0,ph=t*pace(go0).f,cp=t*waddled(go0).f,cu=3,cg=going&&C0?1:0,mood0=want,F=want?much:0,age=9,pat=wig>0?{k:t/PAT%1,e:wig}:null,yawn=null;
  if(s.trail&&!still){
    const m=memory.get(s.trail)||{t:s.t,K:{...to0},vt,ft,rt,jt,go,pair:together,ph:0,cp:0,cu:C0?cu:0,cg,mood:mood0,F,age,pat:null,wig:0,yawn,pull:0},dt=s.t-m.t,to=(a,b,r)=>a+Math.sign(b-a)*Math.min(Math.abs(b-a),dt*r);
    if(dt>=0&&dt<.5){
      // a pebble is picked up, kept as long as it's wanted and set down again; let go of too soon, he only puts it back the way it came
      if(C0){if(m.cu>HELD+.01)m.cu=m.cu>=LOWER?Math.max(0,HELD-(m.cu-LOWER)):HELD;m.cu=Math.min(HELD,m.cu+dt)}
      else if(m.cu>0){if(m.cu>=HELD-.01&&m.cu<LOWER)m.cu=LOWER;m.cu=m.cu>=LOWER?m.cu+dt:m.cu-dt;if(m.cu<=0||m.cu>OVER)m.cu=0}
      if(m.cu>0){for(const k of KEYS)to0[k]=k==='C'||to0[k]&&'NT'.includes(k)?1:0}
      if(!to0.N)to0.T=m.K.T;else if(m.K.N<=0)m.K.T=to0.T;   // he gets up from whichever way he was lying
      for(const k of KEYS)m.K[k]=to(m.K[k],to0[k],(k==='W'||k==='C')&&to0[k]&&m.K.V>0?1.5:k==='N'&&s.hurry&&!to0.N?2.6:(to0[k]?ON:OFF)[k]);   // looking back, he turns round before he hurries off
      m.vt=to0.V?vt:m.vt+dt;m.ft=to0.F?ft:m.ft+dt;m.rt=to0.R?rt:m.rt+dt;m.jt=to0.J?jt:m.jt+dt;if(m.K.W<.1&&going&&!C0){m.go=go0;m.pair=paired(go0)}else{m.go+=(go0-m.go)*Math.min(1,dt*9);if(going)m.pair=to(m.pair,paired(go0),1.6)}   // his paws come into step, and out of it, over a stride or two
      m.ph+=dt*pace(m.go).f;m.cg=to(m.cg,going&&C0?1:0,2.5);if(m.cg>0)m.cp+=dt*waddled(m.go).f;
      if(m.mood===want){m.F=to(m.F,want?much:0,3.6);m.age+=dt}else if((m.F=to(m.F,0,5))<=0){m.mood=want;m.age=0}   // one feeling fades before the next begins
      if(wig>.5&&wig>m.wig+.2&&!m.pat)m.pat={k:0,e:Math.min(1,wig/.8)};else if(m.pat&&(m.pat.k+=dt/PAT)>=1)m.pat=null;   // a pat plays right through
      if((s.stretch||0)>m.pull+.2)m.yawn=0;else if(m.yawn!=null&&m.K.N<.4&&(m.yawn+=dt)>STRETCH)m.yawn=null;
    }else Object.assign(m,{K:{...to0},vt,ft,rt,jt,go,pair:together,cu:C0?HELD:0,cg,mood:mood0,F,age,pat:null,yawn});
    m.t=s.t;m.wig=wig;m.pull=s.stretch||0;memory.set(s.trail,m);K=Object.fromEntries(KEYS.map(k=>[k,smooth(m.K[k])]));({vt,ft,rt,jt,go,ph,cp,cu,cg,age,pat,yawn}=m);together=m.pair;mood0=m.mood;F=smooth(m.F)}
  const{W,N,C:held,V,F:fl,S:wet,R:rock,J:hopK}=K,A=1-N,yk=yawn==null?0:during(yawn,STRETCH,.15,.2);
  const glad=want||hopK?0:smooth(cl(s.delight||0))*(pat?.4:1),busy=Math.max(F,glad,hopK,yk,rock,V,fl,held,wet);
  let p=look(t,still?1:smooth(Math.max(busy,W,N)));
  const wears=(g,k=1)=>{if(mood0&&F>0){g.f=mixF(g.f,MOODS[mood0].f,F);plusTo(g,'head',{r:MOODS[mood0].r.map(x=>x*.5*k*F)})}return g};   // busy with something, his face and the turn of his head stay with what he's feeling
  if(s.drowsy&&!want)p=mix(p,mood('sleepy',t),.5);
  if(mood0)p=mix(p,mood(mood0,t,age),F);
  if(glad>0)p=mix(p,mood('delighted',t),glad);
  if(rock)p=blend(p,wiggle(rt),rock);
  if(hopK)p=mix(p,mood('delighted',t,jt),hopK);
  if(fl)p=mix(p,flare(Math.min(ft,FLARE-.01)),fl);
  if(V)p=mix(p,peek(Math.min(vt,PEEK-.01)),V);
  if(yk)p=blend(p,stretch(yawn),yk);
  if(W>0)p=blend(p,wears(walk(ph,t,go,together),.4),W);
  if(held)p=blend(p,wears(carry(t,cu,{ph:cp,go:smooth(cg),reach:waddled(go).reach,stone:pebble(B.unit)}),.4),held);
  if(wet)p=mix(p,paddle(still?5.7:Math.max(0,s.paddle||0)),wet);
  if(N>0){const t=still?0:s.t,bed=K.T;p=bed>=1?mix(p,dozing(s.t,still),N):blend(p,bed>0?blend(nap(t),dozing(s.t,still),bed):nap(t),N)}
  if(pat)p=plus(p,scaled(lean(cl(pat.k)),pat.e*A*(1-W*.5)*(1-held)));
  // a flick of his frills on one side; and they and his fin settle a moment after he turns (makeTrail)
  const tr=still?null:s.trail;
  for(const[i,sd,m]of[[0,'L',1],[1,'R',-1]]){const e=cl(s.ears?.[i]||0,-.5,.6)*A;for(let j=1;j<4;j++){if(e||tr?.root)plusTo(p,`frill${j}.${sd}`,{r:[0,(tr?.root||0)*.6,m*e*.30]});if(e||tr?.tip)plusTo(p,`frill${j}Tip.${sd}`,{r:[0,((tr?.tip||0)-(tr?.root||0))*.6,m*e*.18]})}}
  if(tr?.tail){const k=1-N;plusTo(p,'tail1',{r:[0,tr.tail*k,0]});for(const n of['tail2','tail3','tail4'])plusTo(p,n,{r:[0,(tr.tailTip-tr.tail)/3*k,0]})}
  // what the others lean their whole bodies for, he does with his head, so his paws stay put
  if(s.nod)plusTo(p,'head',{r:[cl(s.nod[0],-.04,.18)*A,0,cl(s.nod[1],-.10,.10)*A]});
  // his eyes: closing for the game, they smile when he's glad and rest when he isn't. Heavy lids slope down and out
  const f=p.f.slice(),shut=cl((1-Math.min(s.eyes??1,tr?.eyes??1))/.88)*A,joy=Math.max(glad,pat?S(PI*cl(pat.k)):0,hopK);
  for(const o of[0,5]){if(f[o+1]<.4){const lid=Math.max(f[o],shut);f[o+1]=Math.max(f[o+1],lid*joy);f[o]=lid*(1-joy);if(shut>f[o+3])f[o+2]*=1-shut}
    if(s.drowsy&&!want){const half=A*(1-Math.abs(2*f[o]-1));f[o+2]-=.26*half;f[o+3]=Math.max(f[o+3],.8*half)}}
  const T={},D={},size={};
  for(const n in p){if(skip(n))continue;const o=p[n];T[n]=(o.r||Z).map(x=>x+0);D[n]=(o.t||Z).map(x=>x+0);if(o.s&&n!==B.chest)size[n]=o.s.slice()}
  T.root=[0,(T.root?.[1]||0)+p.yaw,0];for(const n of[...B.legs.map(l=>l[0]),...B.tail])T[n]??=[0,0,0];
  const has=held*(p.held||0);
  return{turns:T,shifts:D,sizes:size,face:f,air:0,walk:W*A,nap:N*(1-K.T),mouthWidth:1,smile:1,asleep:N,chest:(p[B.chest]?.s||O).slice(),eyes:1-.88*Math.max(f[0],f[1]),buds:p.bud.slice(),held:has,...(has>0&&p.stone?{stone:p.stone.slice(0,3)}:{}),wet:p.wet||0};
}
// a pose to add on top, by degrees
function scaled(p,k){const o={joy:(p.joy||0)*k};for(const n in p)if(!skip(n))o[n]={r:(p[n].r||Z).map(x=>x*k),t:(p[n].t||Z).map(x=>x*k)};return o}
// in bed he dozes sitting up, so the blanket fits
function dozing(t,still){const p=rest(still?0:t*.7),b=still?0:S(t*PI2/4.6);p.f=ASLEEP.slice();plusTo(p,'head',{r:[.13+b*.006,0,.05],t:[0,-.03+b*.008,.02]});frillSet(p,still?0:t,-.55,.1);return p}
