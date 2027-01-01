// The Bear Budling (CH-30, 2.12): the look Serena accepted in the studio, built in experiments/bear-budling and drawn here by src/render/felt.js
// with the cloth in src/render/budling-bear.js. He's the felt bear grown up, so his charts dress him with the Hatchling's own rules
// (felt-bear.js). What's his own is here: where his wool and his cream are, his two folded buds, and how he moves. Only the hosted
// game carries him; anywhere else, and if his file can't be fetched, the Hatchling stands in, a quarter bigger.
// The art leads; match CH-30, not this file. He sits on y = 0, faces +z, and his own left is +x.
import { readGlb } from './creatures.js';
import { prepareBear, curls as grow, stitches as sew, line, CURLS } from './felt-bear.js';
import { read, own } from './felt.js';
import { v, quatAxis, quatMul, smooth } from './math.js';

export const CREAM = [252, 218, 178];
// How much of the first person's own colour runs through his curls, and how much honey each of those soaks up. In the studio a .45 share
// soaking up .25 left him speckled, as Serena said; now there are fewer, and they're honey first with the colour showing through.
export const STRANDS = 0.34, SOAK = 0.62;
const SHEET = ['#ad94ea', '#98cc86'];   // the sheet's couple, worn until there are charts
// each star colour as the sheet's own felt leaves wear it, softer than the swatch
const LEAF = { '#ad94ea': [203, 163, 212], '#98cc86': [178, 174, 104], '#ffd866': [248, 200, 92], '#ff9f86': [240, 142, 108] };
const DYE = { '#ff9f86': [0.98, 0.95, 1.10], '#98cc86': [0.93, 1.08, 1.34], '#ffd866': [1, 1.06, 1], '#ad94ea': [0.99, 1.04, 1.50] };
/** One person's colour through his whole coat, the other's in his ears and on his front, as much as the studio page gave them */
export const dye = look => {
  const to = look?.coat?.[1] && own(look.coat[1]).map(x => x * 255), part = (c, k) => c.map((x, i) => (to ? (x + (to[i] - x) * k) / x : 1));
  return { base: DYE[look?.coat?.[0]?.toLowerCase()] || [1, 1, 1], inner: part([214, 112, 82], 0.30), belly: part(CREAM, 0.16) };
};

// ---------- his wool, and the cream it grows out of ----------
// A heart-shaped patch on his front, his soles, and his palms. Below 0 is cream. (The shader has a twin of this.) Zones as the Hatchling's: head,
// body, pom-pom, ears, lining, nose, the two stalks, muzzle, front legs, hind legs; and 11, the beans on the paw he raises.
export const patchFor = ({ sole: [sx, sy, srx, sry], palm: [px, pz, prx, prz] }) => (z, x, y, zz, ny) => {
  const ax = Math.abs(x);
  if (z === 1 && zz > 0) return ax - (y > 0.90 ? 0.360 * Math.sqrt(Math.max(0, 1 - ((y - 0.90) / 0.36) ** 2)) : 0.360 * (1 - Math.min(1, (0.90 - y) / 0.68) ** 1.9));
  if (z === 10 && zz > 0.80) return (Math.hypot((ax - sx) / srx, (y - sy) / sry) - 1) * 0.29;
  if (z === 9 && ny < -0.2 && y < 0.20) return (Math.hypot((ax - px) / prx, (zz - pz) / prz) - 1) * 0.14;
  return 1;
};
const GROW = [{ d: 1, len: 0.092, st: 0.008 }, { d: 1, len: 0.088, st: 0.008 }, { d: 0.55, len: 0.050, st: 0.02, pale: [255, 244, 224] }, { d: 0.95, len: 0.072, st: 0.006 }, { d: 0.7, len: 0.070, st: 0, pale: [244, 172, 136] }, { d: 0 },
  { d: 1, len: 0.10, st: 0.03 }, { d: 1, len: 0.10, st: 0.03 }, { d: 0.45, len: 0.050, st: 0, pale: [255, 238, 212] }, { d: 1.2, len: 0.088, st: 0.010 }, { d: 1.25, len: 0.088, st: 0.010 }, { d: 0 }];
const trim = patch => (z, x, y, zz, ny, { eyeAt: [ex, ey], blush: [bx, by] }, spots) => {
  const ax = Math.abs(x); let near = 1, mute = 1;
  if (z === 0) {
    const e = zz > 0.2 ? Math.hypot((ax - ex) / 0.135, (y - ey) / 0.185) : 9, mz = zz > 0.45 ? Math.hypot(ax / 0.362, (y - 1.622) / 0.320) : 9; if (e < 1 || mz < 0.965) return;
    near = Math.min(1, 0.34 + 0.62 * Math.min(e - 1, (mz - 1) * 1.6 + 0.20)) * (ax < 0.035 && (y > 1.9 || zz < 0) ? 0.4 : 1);
    if (zz > 0.1) mute = Math.min(1, 0.20 + 0.80 * Math.max(0, Math.hypot((ax - bx) / 0.22, (y - by) / 0.17) - 0.5));
    if (zz > 0.3 && spots.some(s => (s[0] - x) ** 2 + (s[1] - y) ** 2 < s[3] * s[3])) return;
  } else if (z === 8) { if (Math.hypot(ax / 0.262, (y - 1.643) / 0.21) < 1 || y > 1.727 || zz < 0.9) return; }
  else if (z === 1 || z > 5) { if (y < 0.035 || (z === 1 && y > 1.20)) return; near = y < 0.2 ? 0.70 : z === 1 && ax < 0.035 ? 0.4 : 1; }
  const d = patch(z, x, y, zz, ny);   // cropped where honey meets cream
  if (z === 1 && d > -0.02 && d < 0.04) near *= 0.5;
  if (z === 10 && d < 0.05) { if (d < 0.03) return; near *= 0.5; }
  if (z === 9 && d < 0.02) return;
  return [near, mute];
};
export const curls = (P, count = CURLS, strands = STRANDS, soak = SOAK) => { const patch = patchFor(P.X); return grow(P, count, { GROW, patch, strands, soak, cream: CREAM, trim: trim(patch) }); };
export const stitches = P => sew(P, true);

// ---------- his two folded buds ----------
// One sewn felt leaf each, hung from his chest on a hinge of its own, with cream cord for its veins on both faces. The leaf is in his model;
// the cord is laid on it here. Returns one mesh with both in it: side 0 is his own left, 1 his right, and 2 more means cord.
function buds(g) {
  const { json } = g, B = json.extras.buds, prim = json.meshes[1].primitives[0], leaf = { pos: read(g, prim.attributes.POSITION, 3), nor: read(g, prim.attributes.NORMAL, 3), idx: read(g, prim.indices, 1) }, bend = B.L / B.K;
  const wide = s => B.W * (s > 0 && s < 1 ? Math.sin(Math.PI * Math.min(1, s ** 0.86)) ** 0.62 : 0) + 0.012;
  const on = (s, y, face, off) => { const w = wide(s), a = s * B.K, h = face * (B.T * Math.max(0, 1 - y * y) ** 0.55 * Math.min(1, (w / B.W) ** 0.6) + off); return [(bend + h) * Math.sin(a), y * w, h * Math.cos(a) - bend * (1 - Math.cos(a))]; };
  const cp = [], cn = [], ci = [], cord = (pts, r) => {
    const n = pts.length * 2, P = line(pts).points(n), b = cp.length / 3;
    for (let i = 0; i <= n; i++) { const d = v.norm(v.sub(P[Math.min(n, i + 1)], P[Math.max(0, i - 1)])), u = v.norm(v.cross(d, [0, 0, 1])), w = v.cross(d, u), e = Math.max(0.35, Math.sin(Math.PI * Math.min(0.5, Math.min(i, n - i) / n * 3)));
      for (let j = 0; j <= 7; j++) { const a = j / 7 * 2 * Math.PI, o = v.add(v.mul(u, Math.cos(a)), v.mul(w, Math.sin(a))); cp.push(...v.add(P[i], v.mul(o, r * e))); cn.push(...o); if (i < n && j < 7) { const k = b + i * 8 + j; ci.push(k, k + 1, k + 8, k + 1, k + 9, k + 8); } } } };
  for (const face of [1, -1]) { cord(Array.from({ length: 12 }, (_, i) => on(0.10 + 0.80 * i / 11, 0, face, 0.006)), 0.0200);
    for (const [s, l] of [[0.26, 0.15], [0.44, 0.17], [0.62, 0.14]]) for (const k of [1, -1]) cord(Array.from({ length: 6 }, (_, i) => on(s + l * i / 5, k * 0.66 * (i / 5) ** 0.9, face, 0.006)), 0.0155); }
  const pos = [], nor = [], side = [], idx = [];
  for (const [p, n, t, kind] of [[leaf.pos, leaf.nor, leaf.idx, 0], [cp, cn, ci, 2]]) for (const s of [0, 1]) { const b = pos.length / 3; for (const x of p) pos.push(x); for (const x of n) nor.push(x); for (let i = 0; i < p.length / 3; i++) side.push(s + kind); for (const i of t) idx.push(b + i); }
  const hinge = ['L', 'R'].map(s => { const n = json.nodes.find(x => x.name === 'bud.' + s), q = n.rotation; return { at: n.translation, q, up: 1 - 2 * (q[0] * q[0] + q[2] * q[2]) > 0 ? 1 : -1 }; });
  return { pos: new Float32Array(pos), nor: new Float32Array(nor), side: new Float32Array(side), idx, hinge };
}
/** How a bud stands on its hinge when it has swung `a` up from where it folds (radians) */
export const hung = ({ q, up }, a) => quatMul(quatMul(q, quatAxis([0, 1, 0], a > 0 ? -a * 0.9 : 0)), quatAxis([0, 0, 1], up * a * (a > 0 ? 0.55 : 1)));

export function prepareBudling(bytes, spec, look, stage) {
  const ready = prepareBear(bytes, spec, look, stage), leaves = buds(readGlb(bytes)), colours = [0, 1].map(i => LEAF[look?.coat?.[i]?.toLowerCase()] || LEAF[SHEET[i]]);
  const parts = () => ({ ...ready.felt(), kind: 'budling-bear', leaves: { ...leaves, colours } });
  return { ...ready, buds: [], grip: grip(parts(), spec.bones), felt: parts };   // his buds are his own felt, so none are added
}
// Every bone's place in a pose, as [turn, x axis, y axis, z axis, where]: what render/felt.js does, for what has to be worked out without it
export function joints(bones, pose) {
  const out = []; for (const b of bones) {
    const r = pose.turns[b.name] || Z, t = pose.shifts?.[b.name] || Z, s = pose.sizes?.[b.name] || (b.name === 'chest' && pose.chest) || O, q = pose.spins?.[b.name] || quatMul(quatMul(quatAxis([0, 1, 0], r[1]), quatAxis([1, 0, 0], r[0])), quatAxis([0, 0, 1], r[2]));
    const turned = d => { const u = [q[0], q[1], q[2]], c = v.cross(u, d); return v.add(d, v.mul(v.add(v.mul(c, q[3]), v.cross(u, c)), 2)); }, axes = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map((d, i) => turned(v.mul(d, s[i]))), at = v.add(b.at, t), U = out[b.up], go = (M, d) => v.add(v.add(v.mul(M[0], d[0]), v.mul(M[1], d[1])), v.mul(M[2], d[2]));
    out.push(U ? [...axes.map(a => go(U, a)), v.add(U[3], go(U, at))] : [...axes, at]);
  } return out;
}
export const placed = ([x, y, z, p], d) => v.add(p, v.add(v.add(v.mul(x, d[0]), v.mul(y, d[1])), v.mul(z, d[2])));
// What he carries rests on the pads of both front paws, against his chest. Where that is from his own left one, and how far apart the pads are (in his units)
function grip(P, B) {
  const J = joints(P.bones, budlingPose(B, { t: 0, eyes: 1, carry: 1 })), i = P.bones.findIndex(b => b.name === 'frontPaw.L'), k = P.bones.findIndex(b => b.name === 'frontPaw.R'), [px, pz] = P.X.palm;
  const a = placed(J[i], v.sub([px, 0.03, pz], P.bones[i].rest)), b = placed(J[k], v.sub([-px, 0.03, pz], P.bones[k].rest)), d = v.sub(v.add(v.mul(v.add(a, b), 0.5), [0, 0.41, 0]), J[i][3]), [X, Y, Zx] = J[i];
  return { bone: 'frontPaw.L', p: [X, Y, Zx].map(x => v.dot(d, v.norm(x))), wide: v.len(v.sub(a, b)) };
}

// ---------- how he moves ----------
// Everything from here to "joining them to the garden" is the studio page's own (experiments/bear-budling/pose.js), number for number;
// budling-bear.test.js holds the two together. Only the walk's pace, and his feet as he carries something along, were made for the garden.
// A pose is a list of bones, each { r: turns about x, y, z; t: shifts; s: stretch; w: a turn about x made before the others }. f is his face, as
// the Hatchling's 24 numbers. bud is how far each folded leaf has swung up from its hinge, his own left first.
const S=Math.sin,C=Math.cos,PI2=Math.PI*2,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const ez=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*x*(x*(6*x-15)+10)},bell=(a,b,c,x)=>Math.min(ez(a,b,x),1-ez(b,c,x)),hold=(a,b,c,d,x)=>Math.min(ez(a,b,x),1-ez(c,d,x));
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
// His studio step takes a second and a half and carries him .80, so STROLL is the pace it was accepted at, and there this is that step
// exactly. The garden needs him up to twenty-five times quicker. He takes longer strides and more of them, and past a stroll his paws pair
// up, a front with the back one across from it. However fast he goes, a paw that's down travels back exactly as fast as he travels forward.
export const STROLL=.80/1.5;const REACH=.90;   // the furthest a paw travels while it's down, in his units
export const pace=u=>{const f=Math.min(1/1.5+.48*Math.max(0,u-STROLL),1.1+.25*u,4.2),stride=u/f,duty=Math.min(.70,REACH/Math.max(stride,.01));return{f,duty,reach:stride*duty/2}};   // strides a second; how much of one each paw is down; how far it reaches either way
// the slow deliberate step: a back paw lifts, the front paw on the same side follows just after, then the other side. ph counts strides
export const paired=go=>smooth(cl((go-2.6)/2.6));
export function walk(ph,t,go=STROLL,pair=paired(go)){const{duty,reach}=pace(go),SW=1-duty,p=allFours(t),u=((ph%1)+1)%1;
  const step=at=>{const k=((u-at)%1+1)%1,air=k<SW?S(k/SW*Math.PI):0,q=k<SW?-1+2*ez(0,1,k/SW):1-2*(k-SW)/(1-SW),land=k>SW?Math.exp(-(k-SW)*16):0;return{air,q,land,k}};
  const hl=step(0),fl=step(.20+.30*pair),hr=step(.5),fr=step(.70+.30*pair),dip=fl.land+fr.land,sh=S((u+.10)*PI2),sf=S((u-.10)*PI2);      // he rolls over the paws that are down
  p.hips.t[0]=-sh*.045;p.hips.t[1]-=(hl.land+hr.land)*.018;p.hips.r[2]=0;p.hips.r[1]=sh*.05;p.chest.r[2]=sf*.045;p.chest.t[0]=-sf*.02;p.chest.t[2]+=dip*.02;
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
// ph and go walk him along: the foot that's down goes back as he goes forward, and the other swings through. Standing still, it's the studio's own sway
export const carried=go=>{const f=Math.max(1/2.6,go/.72);return{f,reach:go/f/4}};
export function carry(t,ph=t/2.6,go=0){const{reach}=carried(go),s=S(ph*PI2),foot=m=>{const k=((ph+(m>0?0:.5))%1+1)%1;return k<.5?1-4*k:-1+2*ez(.5,1,k)},b=breathe(t),p=base(t);p.hips={r:[.06,0,0],t:[s*.05,.66,-.02]};p.trunk={s:[.95,1.04,.92+b*.006]};p.chest={r:[.02,0,-s*.03]};
  for(const[sd,m]of[['L',1],['R',-1]]){p['hindUpr.'+sd]={t:[-.20*m,.02,.16]};plant(p,0,sd,ANKLE+Math.max(0,-s*m)*(.05+reach*.35),-.04+foot(m)*reach)}
  two(p,'frontUpr',{r:[-.52,.06,0],s:[1,.92,.92]});two(p,'frontPaw',{r:[-.22,-.20,0]});p.head={r:[.04,S(t*.6)*.16,s*.02],t:[0,b*.010,.02]};p.tail1={r:[-.1,s*.10,0]};p.bud=[.08+s*.03,.08-s*.03];p.f=blink(CALM,blinkAt(t));p.held=1;return p}
// ---- the sheet's faces (CH-30). r: his head's turn; the ears stay round ----
const M=(f,r,x={})=>({f,r,...x});
const CHEEK={'frontUpr.L':{r:[-1.62,-.10,0],t:[.02,.08,.20],s:[1.1,.92,.92]},'frontPaw.L':{r:[1.45,-.35,0]}};     // his own left paw up by his chin
export const MOODS={
  neutral:M(CALM,Z),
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
  upset:M(face(eye(.42,0,-.34,1),null,mouth({curve:-.9,wide:.95}),{blush:.3}),[.10,0,0],{t:[0,-.03,.03]})};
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
export function rise(a,b,k,n){const p=mix(a,b,k),up=S(Math.PI*cl(k));if(k<=0||k>=1||!['walk','nap','paw','carry'].includes(n))return p;plusTo(p,'hips',{t:[0,({walk:.10,paw:.10,nap:.26,carry:.02})[n]*up,0]});
  if(n==='nap')for(const[s,m]of[['L',1],['R',-1]])plusTo(p,'hindUpr.'+s,{r:[0,.8*m*up,0],s:[1,1,1-.3*up]});   // his legs go out to the sides and tuck as they pass under him, clear of the ground
  return p}

// ---- joining them to the garden ----
// creaturePose() for him, with the Hatchling's inputs (felt-bear.js) and two of his own: peek, the seconds since he began to look round over
// his shoulder, and carry, 1 while he has something in his front paws. He hasn't a hop (no clip or studio pose shows one), so what the
// Hatchling hops for, he beams and bobs for where he sits.
export const ROCK=4.2,CHEER=2.35;
const memory=new WeakMap(),during=(x,long,a,b)=>x==null||x<0||x>long?0:Math.min(ez(0,a,x),1-ez(long-b,long,x)),KEYS=['W','N','L','P','C','V'];
// how quickly each comes on and goes: W walking, N asleep, L sitting back, P patting, C carrying, V looking round
const ON={W:2.8,N:.55,L:1.1,P:1.1,C:.9,V:2},OFF={W:2.2,N:.7,L:2.2,P:1.5,C:.9,V:2};
export function budlingPose(B,s){
  const still=!!s.reduced,t=still?0:s.t,wig=still?0:cl(s.wiggle||0),sleep=!!s.asleep,going=!!s.moving&&!still&&!sleep,want=s.expression||null,much=cl(s.intensity??1);
  if(want&&!MOODS[want])throw RangeError('Unknown expression or intensity');
  const go0=going?(s.speed??1.4)*B.unit:0,free=!going&&!sleep,C0=s.carry&&!sleep?1:0,to0={W:going&&!C0?1:0,N:sleep?1:0,L:s.lounge&&free&&!C0?1:0,P:s.paw>=0&&s.paw!=null&&free&&!C0?1:0,C:C0,V:s.peek>=0&&s.peek!=null&&free&&!C0&&!still?1:0};
  let K={...to0},together=paired(go0),pt=s.paw||0,vt=s.peek||0,go=go0,ph=t*pace(go0).f,cp=t*carried(go0).f,mood0=want,F=want?much:0,age=9,pat=wig>0?{k:t/PAT%1,e:wig}:null,yawn=null;
  if(s.trail&&!still){
    const m=memory.get(s.trail)||{t:s.t,K:{...to0},pt,vt,go,pair:together,ph:0,cp:0,mood:mood0,F,age,pat:null,wig:0,yawn,pull:0},dt=s.t-m.t,to=(a,b,r)=>a+Math.sign(b-a)*Math.min(Math.abs(b-a),dt*r);
    if(dt>=0&&dt<.5){
      for(const k of KEYS)m.K[k]=to(m.K[k],to0[k],k==='N'&&s.hurry&&!to0.N?2.6:(to0[k]?ON:OFF)[k]);
      m.pt=to0.P?pt:m.pt+dt;m.vt=to0.V?vt:m.vt+dt;if(m.K.W<.1&&going&&!C0){m.go=go0;m.pair=paired(go0)}else{m.go+=(go0-m.go)*Math.min(1,dt*9);if(going)m.pair=to(m.pair,paired(go0),1.6)}   // his paws come into step, and out of it, over a stride or two
      m.ph+=dt*pace(m.go).f;m.cp+=dt*carried(m.go).f;
      if(m.mood===want){m.F=to(m.F,want?much:0,3.6);m.age+=dt}else if((m.F=to(m.F,0,5))<=0){m.mood=want;m.age=0}   // one feeling fades before the next begins
      if(wig>.5&&wig>m.wig+.2&&!m.pat)m.pat={k:0,e:Math.min(1,wig/.8)};else if(m.pat&&(m.pat.k+=dt/PAT)>=1)m.pat=null;   // a pat plays right through, slow and glad
      if((s.stretch||0)>m.pull+.2)m.yawn=0;else if(m.yawn!=null&&m.K.N<.4&&(m.yawn+=dt)>STRETCH)m.yawn=null;
    }else Object.assign(m,{K:{...to0},pt,vt,go,pair:together,mood:mood0,F,age,pat:null,yawn});
    m.t=s.t;m.wig=wig;m.pull=s.stretch||0;memory.set(s.trail,m);K=Object.fromEntries(KEYS.map(k=>[k,smooth(m.K[k])]));({pt,vt,go,ph,cp,age,pat,yawn}=m);together=m.pair;mood0=m.mood;F=smooth(m.F)}
  const{W,N,L,P,C:held,V}=K,A=1-N,hopK=still?0:during(s.cheer,CHEER,.15,.35),rock=still?0:during(s.rock,ROCK,.5,.6),yk=yawn==null?0:during(yawn,STRETCH,.15,.2);
  const glad=want||hopK?0:smooth(cl(s.delight||0))*(pat?.4:1),busy=Math.max(F,glad,P,hopK,yk,rock,V,held);
  let p=look(t,still?1:smooth(Math.max(busy,W)));
  const wears=(g,k=1)=>{if(mood0&&F>0){g.f=mixF(g.f,MOODS[mood0].f,F);plusTo(g,'head',{r:MOODS[mood0].r.map(x=>x*.5*k*F)})}return g};   // busy with something, his face and the turn of his head stay with what he's feeling
  if(L)p=mix(p,belly(t),L);
  if(s.drowsy&&!want)p=mix(p,mood('sleepy',t),.5);
  if(mood0)p=mix(p,mood(mood0,t,age),F);
  if(glad>0)p=mix(p,mood('delighted',t),glad);
  if(rock)p=plus(p,scaled(lean(cl(s.rock/ROCK)),rock));
  if(hopK)p=mix(p,mood('delighted',t),hopK);
  if(V)p=mix(p,peek(Math.min(vt,PEEK-.01)),V);
  if(P)p=rise(p,wears(pawpat(still?.55:pt),.4),P,'paw');
  if(yk)p=mix(p,stretch(yawn),yk);
  if(W>0)p=rise(p,wears(walk(ph,t,go,together)),W,'walk');
  if(held)p=rise(p,wears(carry(t,cp,go*held),.4),held,'carry');
  if(N>0)p=s.tucked?mix(p,dozing(s.t,still),N):rise(p,nap(still?0:s.t),N,'nap');
  if(pat)p=plus(p,scaled(lean(cl(pat.k)),pat.e*A*(1-W*.5)));
  // his ears barely move: a flick, a small lift, a small droop. They and his tail settle a moment after he turns (makeTrail)
  const tr=still?null:s.trail,up=A*(1-W);
  for(const[i,sd,m]of[[0,'L',1],[1,'R',-1]]){const e=(s.ears?.[i]||0)*A,hi=Math.max(0,e),lo=cl(-e/.5,0,.8);if(e)plusTo(p,'ear2.'+sd,{r:[-hi*.12+lo*.10,0,-m*(hi*.16-lo*.18)]});if(tr?.root||tr?.tip){plusTo(p,'ear1.'+sd,{r:[0,(tr.root||0)*.25,0]});plusTo(p,'ear2.'+sd,{r:[0,(tr.tip||0)*.22,0]})}}
  if(s.tail==='sweep'&&!still)plusTo(p,'tail1',{r:[0,S(t*1.9)*.05*up,0]});
  if(tr?.tail){plusTo(p,'tail1',{r:[0,tr.tail,0]});plusTo(p,'tail2',{r:[0,tr.tailTip-tr.tail,0]})}
  // what the others lean their whole bodies for, he does with his head, so his paws stay put
  if(s.nod)plusTo(p,'head',{r:[cl(s.nod[0],-.04,.18)*A,0,cl(s.nod[1],-.10,.10)*A]});
  // his eyes: closing for the game, they smile when he's glad and rest when he isn't. Heavy lids slope down and out
  const f=p.f.slice(),shut=cl((1-Math.min(s.eyes??1,tr?.eyes??1))/.88)*A,joy=Math.max(glad,pat?S(Math.PI*cl(pat.k)):0,hopK);
  for(const o of[0,5]){if(f[o+1]<.4){const lid=Math.max(f[o],shut);f[o+1]=Math.max(f[o+1],lid*joy);f[o]=lid*(1-joy);if(shut>f[o+3])f[o+2]*=1-shut}
    if(s.drowsy&&!want){const half=A*(1-Math.abs(2*f[o]-1));f[o+2]-=.26*half;f[o+3]=Math.max(f[o+3],.8*half)}}
  const T={},D={},size={},Q={};
  for(const n in p){if(skip(n))continue;const o=p[n],r=(o.r||Z).map(x=>x+0);D[n]=(o.t||Z).map(x=>x+0);if(o.s&&n!==B.chest)size[n]=o.s.slice();if(o.w){Q[n]=quatMul(quatAxis([1,0,0],o.w),quatMul(quatMul(quatAxis([0,1,0],r[1]),quatAxis([1,0,0],r[0])),quatAxis([0,0,1],r[2])));r[0]+=o.w}T[n]=r}
  T.root=[0,(T.root?.[1]||0)+p.yaw,0];for(const n of[...B.legs.map(l=>l[0]),...B.tail])T[n]??=[0,0,0];
  return{turns:T,shifts:D,sizes:size,spins:Q,face:f,air:p.air,walk:Math.max(W,P)*A,nap:s.tucked?0:N,mouthWidth:1,smile:1,asleep:N,chest:(p[B.chest]?.s||O).slice(),eyes:1-.88*Math.max(f[0],f[1]),buds:p.bud.slice(),held:p.held||0};
}
// a pose to add on top, by degrees
function scaled(p,k){const o={joy:(p.joy||0)*k};for(const n in p)if(!skip(n))o[n]={r:(p[n].r||Z).map(x=>x*k),t:(p[n].t||Z).map(x=>x*k)};return o}
// in bed he dozes sitting up, so the blanket fits
function dozing(t,still){const p=base(still?0:t*.7),b=still?0:S(t*PI2/4.6);p.f=ASLEEP.slice();plusTo(p,'head',{r:[.13+b*.006,0,.05],t:[0,-.03+b*.008,.02]});return p}
