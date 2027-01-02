// How wide the gaps are between the cottage's furniture, today and in a rounder room (D-211). Read only: node game/tools/cottage-gaps.mjs
// An estimate on a 3 cm grid. A bigger room here means everything along the wall moves straight out with it, and the middle stays put.
import { PLAN } from '../src/core/cottagePlan.js';
import * as R from '../src/core/rooms.js';
const RAD = Math.PI / 180;
const rect=(s,x,z)=>{const dx=x-s.at[0],dz=z-s.at[2];if(!Array.isArray(s.foot))return Math.hypot(dx,dz)-s.foot;const a=Math.abs(dx*s.z[2]-dz*s.z[0])-s.foot[0],b=Math.abs(dx*s.z[0]+dz*s.z[2])-s.foot[1];return Math.hypot(Math.max(0,a),Math.max(0,b))+Math.min(0,Math.max(a,b))};
function field(stands,k=1){ // k grows the shell: wall-hugging things move out with it
 const wall=3.5*k,W=PLAN.wash,far=s=>Math.hypot(s.at[0],s.at[2])>2.35;stands=stands.filter(s=>s.at[1]<1.5&&s.foot).map(s=>{if(k===1||!far(s))return s;const r=Math.hypot(s.at[0],s.at[2]),e=3.5*(k-1);return {...s,at:[s.at[0]*(r+e)/r,s.at[1],s.at[2]*(r+e)/r]}});const e=3.5*(k-1),under=[];for(let s=0;s<=R.STAIRS.long;s+=.05){const p=R.STAIRS.at(s);if(p.y>.1&&p.y<1.75){const r=Math.hypot(p.x,p.z);under.push([p.x*(r+e)/r,p.z*(r+e)/r])}}
 return(x,z)=>{const r=Math.hypot(x,z);let d=wall-r,w='wall';const t=(v,n)=>{if(v<d){d=v;w=n}};for(const s of stands)t(rect(s,x,z),s.what+'@'+s.at[0].toFixed(1)+','+s.at[2].toFixed(1));for(const p of under)t(Math.hypot(p[0]-x,p[1]-z)-.40,'stairs');const hz=-PLAN.hearth.r+.62-e;{const a=Math.max(0,Math.abs(x)-PLAN.hearth.slab[0]/2),b=Math.max(0,z-hz);t(Math.hypot(a,b),'hearthstone')}
  const a=((Math.atan2(x,z)/RAD)%360+360)%360;if(a>W.from&&a<W.to)t(W.r+e-r,'washroom wall');return[d,w]}}
const H=.03,N=150,S=2*N+1;function widest(f,A,B){const g=[];for(let i=0;i<S*S;i++)g.push(f((i%S-N)*H,(Math.floor(i/S)-N)*H));const id=(p)=>{let b=0,m=9;for(let i=0;i<S*S;i++){if(g[i][0]<.13)continue;const d=Math.hypot((i%S-N)*H-p[0],(Math.floor(i/S)-N)*H-p[1]);if(d<m){m=d;b=i}}return b};const s=id(A),e=id(B);const order=[...new Set(g.map(v=>Math.round(v[0]*100)))].filter(v=>v>0).sort((a,b)=>b-a);for(const c of order){const ok=i=>g[i][0]*100>=c-.5;const lim=(i)=>ok(i)||Math.hypot(i%S-s%S,Math.floor(i/S)-Math.floor(s/S))<12||Math.hypot(i%S-e%S,Math.floor(i/S)-Math.floor(e/S))<12;const seen=new Uint8Array(S*S),q=[s];seen[s]=1;for(let h=0;h<q.length;h++){const i=q[h];if(i===e)return 2*c;for(const d of[1,-1,S,-S]){const j=i+d;if(j>=0&&j<S*S&&!seen[j]&&g[j][0]>.05&&lim(j)){seen[j]=1;q.push(j)}}}}return 0}
const pts={door:[0,2.75],kitchen:[-1.02,-1.05],fire:[0,-1.75],desk:[-2.3,-.02],bed:[1.0,1.5],stairs:R.STAIRS.foot,wash:[1.18,-1.28]};

const P = PLAN.stands;
for (const [name, k] of [['7 m, as built', 1], ['7.5 m', 7.5 / 7], ['8 m', 8 / 7], ['8.5 m', 8.5 / 7]]) {
  const f = field(P, k); let all = 0, roomy = 0;
  for (let x = -4.5; x < 4.5; x += .05) for (let z = -4.5; z < 4.5; z += .05) if (Math.hypot(x, z) < 3.5 * k) { all++; if (f(x, z)[0] >= .35) roomy++; }
  console.log(`${name}: ${(100 * roomy / all).toFixed(0)}% of the floor has 70 cm clear. Tightest gap on the best way, cm: ` +
    ['door>kitchen', 'door>fire', 'kitchen>desk', 'door>desk', 'door>stairs', 'door>bed'].map(w => { const [a, b] = w.split('>'); return `${w} ${widest(f, pts[a], pts[b])}`; }).join(', '));
}
