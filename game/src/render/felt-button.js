// Button's cloth, for the studio in felt.js (D-087): combed russet felt, cream wool with his marking in it,
// carved wood, and dark round eyes.
import { FACE_KIT, calmFace, faceUniforms } from './felt-face.js';
import { bunnyCloth } from './felt-bunny.js';
import { NF, DISC, EDGE, buttonWool, buttonYarn } from '../core/felt-button.js';

// combed wool: rows of short fat locks lying in V's like loose knitting, matted over with fine strands
function* draw(g, S, rnd, wrap) {
  for (let i = 0; i < 500; i++) { if (i === 250) yield; const r = 24 + rnd() * 44, l = rnd() < .5 ? 80 : 180; wrap(rnd() * S, rnd() * S, r, () => { const q = g.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, `rgba(${l},${l},${l},.14)`); q.addColorStop(1, `rgba(${l},${l},${l},0)`); g.fillStyle = q; g.fillRect(-r, -r, 2 * r, 2 * r); }); }
  yield;
  const cols = 14, rows = 12, w = S / cols, h = S / rows;
  for (let y = rows - 1; y >= 0; y--) for (let x = 0; x < cols; x++) {
    const m = x % 2 ? 1 : -1, cx = (x + .5) * w + (rnd() - .5) * w * .5, cy = (y + .5 + (x >> 1) % 2 * .5) * h + (rnd() - .5) * h * .45, a = m * (.42 + rnd() * .3), L = h * (.95 + rnd() * .5), W = w * (.40 + rnd() * .16);
    wrap(cx, cy, L * 1.2, () => { g.rotate(a); for (let s = 0; s < 7; s++) { const k = 1 - s / 7.6, l = Math.round(70 + 105 * Math.sin(s / 6 * 1.5)); g.fillStyle = `rgba(${l},${l},${l},.50)`; g.beginPath(); g.ellipse(0, 0, W * k, L * .62 * (k * .5 + .5), 0, 0, 7); g.fill(); }
      for (let s = 0; s < 9; s++) { const o = (rnd() - .5) * W * 1.7, l = rnd() < .55 ? 215 : 52; g.strokeStyle = `rgba(${l},${l},${l},.34)`; g.lineWidth = 1.2 + rnd() * 2; g.beginPath(); g.moveTo(o * .5, -L * .55); g.quadraticCurveTo(o * 1.5, 0, o * .4, L * .55); g.stroke(); } });
  }
  for (let i = 0; i < 4200; i++) { if (!(i % 700)) yield; const L = 26 + rnd() * 66, n = 7, st = L / n, l = rnd() < .5 ? 205 + rnd() * 50 : 34 + rnd() * 54, k = (rnd() - .5) * .8; let an = Math.PI / 2 + (rnd() - .5) * 2.6, px = 0, py = 0; const p = [[0, 0]]; for (let j = 0; j < n; j++) { an += k; px += Math.cos(an) * st; py += Math.sin(an) * st; p.push([px, py]); }
    const wd = 1 + rnd() * 1.9, al = .16 + rnd() * .22; wrap(rnd() * S, rnd() * S, L, () => { g.strokeStyle = `rgba(${l | 0},${l | 0},${l | 0},${al})`; g.lineWidth = wd; g.beginPath(); g.moveTo(0, 0); for (let j = 1; j < n; j++) g.quadraticCurveTo(p[j][0], p[j][1], (p[j][0] + p[j + 1][0]) / 2, (p[j][1] + p[j + 1][1]) / 2); g.stroke(); }); }
}
const LIGHT = { dim: '.86,.79,.76', bright: '1.05,1.045,1.03', under: '.90,.80,.76', crease: '.56,.36,.29', rim: '1.,.80,.68', edge: '.12' }, f3 = x => x.toFixed(3);
const MARK = `float cream(vec3 p){float th=atan(abs(p.x),p.z),d=(1.-length(vec2((th-${f3(DISC[0])})/${f3(DISC[2])},(p.y-${f3(DISC[1])})/${f3(DISC[3])})))*.5,e=${f3(EDGE[0][1])};
${EDGE.slice(1).map(([y, a], i) => ` e+=${f3(a - EDGE[i][1])}*clamp((p.y-${f3(EDGE[i][0])})/${f3(y - EDGE[i][0])},0.,1.);`).join('\n')}
 return max(d,min((e-th)*.95,1.86-p.y));}\n`;

export function buttonCloth({ VERT, skin, air }) {
  const AIR = air(LIGHT), FACE_U = faceUniforms(NF), base = bunnyCloth({ VERT, skin, air });   // the bunny's way of placing felt, curls and yarn; the look is his own
  const COAT_FS = blush => `uniform sampler2D uTex;\nuniform vec3 view_position;\n${FACE_U}varying vec3 vP;varying vec3 vN;varying vec3 vW;varying vec4 vC;varying float vZ;varying vec3 m0;varying vec3 m1;varying vec3 m2;\n${AIR}${MARK}
void main(){vec3 n=normalize(vN),b=pow(abs(n),vec3(4.));b/=b.x+b.y+b.z;float body=1.-step(.5,vZ),foot=step(1.5,vZ)*step(vZ,2.5),wood=step(2.5,vZ)*step(vZ,3.5),maw=step(3.5,vZ)*step(vZ,4.5),hard=max(foot,max(wood,maw));
 vec3 q=vP*.52;vec3 tx=texture2D(uTex,q.zy).xyz,ty=texture2D(uTex,q.xz+.37).xyz,tz=texture2D(uTex,q.xy+.71).xyz;
 vec3 g=(vec3(0.,tx.y-.5,tx.x-.5)*b.x+vec3(ty.x-.5,0.,ty.y-.5)*b.y+vec3(tz.x-.5,tz.y-.5,0.)*b.z)*2.;float h1=(tx.z*b.x+ty.z*b.y+tz.z*b.z)-.5;
 vec3 q2=q*2.3+.13;float h2=(texture2D(uTex,q2.zy).z*b.x+texture2D(uTex,q2.xz).z*b.y+texture2D(uTex,q2.xy).z*b.z)-.5;
 float cr=body*smoothstep(-.022,.022,cream(vP)+h1*.10+h2*.05);
 vec3 c=mix(vC.rgb,mix(vec3(.985,.880,.745),vec3(.955,.815,.660),smoothstep(1.5,.35,vP.y)*.6),cr);
 vec3 dk=mix(vec3(.60,.46,.44),vec3(.86,.70,.52),cr),li=mix(vec3(.93,.60,.47),vec3(1.,.955,.88),cr);float nn_=1.;float k=(h1*1.05+h2*.45)*(1.-hard);
 c=k<0.?mix(c,c*dk,clamp(-k*3.0,0.,1.)*.95):mix(c,li,clamp(k*2.2,0.,1.)*mix(.34,.55,cr));
 vec3 e=(vec3(abs(vP.x),vP.yz)-vec3(${blush.map(f3).join(',')},.62))/vec3(.165,.145,.5);float bl=body*exp(-dot(e,e)*1.25)*step(.0,vP.z);c=mix(c,vec3(.925,.540,.500)*(1.+k*.35),bl*(.72+.20*uF[10]));
 {float m=body*step(.5,vP.z)*smoothstep(1.,.90,abs(vP.x)/.175+abs(vP.y-1.838)/.150)*smoothstep(.04,.14,uF[11]);c=mix(c,vec3(.40,.13,.11),m);nn_=1.-m;}
 float grain=texture2D(uTex,vec2(vP.x*2.6+vP.y*.8,vP.z*.32)).z-.5+.5*(texture2D(uTex,vec2(vP.y*3.4+vP.x,vP.z*.22+.4)).z-.5);
 c=mix(c,c*(1.+grain*.62),wood);c=mix(c,c*(1.+h2*.35),foot);
 vec3 nn=normalize(n+(g-n*dot(g,n))*mix(mix(1.7,1.5,cr),.10,hard)*nn_);vec3 v=normalize(view_position-vW),N=normalize(mat3(m0,m1,m2)*nn);
 vec3 o=lit(c,N,vC.a,v);vec3 H=normalize(uLight+v);o+=vec3(1.,.90,.72)*pow(max(dot(N,H),0.),22.)*(wood*.16+foot*.10);o=mix(o,c*(.75+.25*vC.a),maw);
 gl_FragColor=vec4(air(vW)*o,1.);}`;
  const EYE_VS = (n, head) => `attribute vec3 aPos;attribute vec3 aNor;attribute vec2 aUv;\nuniform float uE;\n${FACE_U}varying vec2 vU;varying vec3 vW;\n${VERT}${skin(n)}
void main(){vU=aUv;float cl=uE>0.?max(uF[0],uF[1]):max(uF[5],uF[6]);vec3 q=aPos+aNor*(.014+.040*(1.-cl)*sqrt(max(0.,1.-dot(aUv/vec2(.105,.150),aUv/vec2(.105,.150)))));vec4 w=matrix_model*vec4(rest((uB[${head}]*vec4(q,1.)).xyz),1.);vW=w.xyz;gl_Position=matrix_viewProjection*w;}`;
  // round and nearly black, with one soft light; shut, it's a stitched curve. He has no brows, so nothing slants.
  const EYE_FS = `uniform sampler2D uTex;\nuniform float uE;\n${FACE_U}varying vec2 vU;varying vec3 vW;\n${AIR}${FACE_KIT}const vec3 THREAD=vec3(.235,.150,.105);
void main(){float top=uE>0.?uF[0]:uF[5],bot=uE>0.?uF[1]:uF[6],sz=uF[4];vec2 r=vec2(.088,.132)*sz,p=vU/r;float x=p.x,cl=max(top,bot),bend=mix(-.25,.42,smoothstep(.80,1.,top)),low=smoothstep(.3,1.,bot);
 float yT=mix(mix(1.3,-.30,top)+x*x*bend,.25-.45*x*x,low),yB=mix(mix(-1.4,.12-.45*x*x,bot),yT,smoothstep(.62,1.,top)),e=(length(p)-1.)*min(r.x,r.y),in_=max(e,max((p.y-yT)*r.y*.85,(yB-p.y)*r.y*.85)),open=1.-smoothstep(.75,1.,cl);vec4 o=vec4(0.);
 float w=texture2D(uTex,vU*2.1+.2).z-.5;vec3 c=mix(vec3(.270,.185,.120),vec3(.115,.078,.055),smoothstep(-1.,.15,p.y+.25*abs(x)))*(1.+w*.5);
 vec2 h=(vec2(vU.x*uE,vU.y)/r-vec2(.14,.46))/vec2(.27,.21);c=mix(c,vec3(1.,.965,.92),smoothstep(1.10,.86,length(h))*smoothstep(.75,.45,cl));vec2 h2=(p-vec2(-.25*uE,-.50))/vec2(.22,.12);c=mix(c,vec3(.62,.46,.33),smoothstep(1.3,.4,length(h2))*.40);
 o=lay(o,vec3(.62,.42,.30),smoothstep(.024,.0,in_)*.35*open);o=lay(o,c,aa(in_)*open);
 float on=smoothstep(.55,.88,cl),hl=mix(.95,1.22,smoothstep(.5,1.,cl)),xc=clamp(x,-hl,hl),yy=mix(mix(1.3,-.30,top)+xc*xc*bend,.25-.45*xc*xc,low),sl=2.*xc*mix(bend,-.45,low)*r.y/r.x,d=length(vec2((x-xc)*r.x,(p.y-yy)*r.y/sqrt(1.+sl*sl))),th=.0150*(1.-.45*smoothstep(.55,1.,abs(xc)/hl));
 o=lay(o,THREAD*(.9+.3*sin((vU.x+vU.y)*260.)),aa(d-th)*on);if(o.a<.004)discard;gl_FragColor=vec4(o.rgb*air(vW),o.a);}`;
  // the lilac shadow under him on every drawing
  const SHADE_FS = `uniform vec3 uSky;\nuniform float uAir;\nvarying vec2 v;void main(){float r=length(v),A=1.-uAir*.7;float a=pow(max(0.,1.-r),1.2)*.42+smoothstep(.60,.15,r)*.22*A;gl_FragColor=vec4(vec3(.46,.30,.40)*uSky,a*mix(.5,.9,A));}`;
  return {
    ...base, tile: draw, bends: 4, wool: buttonWool, yarn: buttonYarn, COAT_FS: P => COAT_FS(P.X.blush), SHADE_FS, start: { uAir: 0 },
    WOOL_VS: n => base.WOOL_VS(n).split(base.AIR).join(AIR).replace('.0052+.0026', '.0066+.0036').replace('.30+.50*', '.45+.50*'), YARN_FS: base.YARN_FS.split(base.AIR).join(AIR),
    face(P, { shape, draw: put, material, set, shade }) {
      const patch = P.X.eye, { nx, ny } = patch, head = P.bones.findIndex(b => b.name === 'head'), calm = calmFace(NF);
      for (const s of [1, -1]) {
        const pos = [], nor = [], uv = [], idx = []; patch.p.forEach((p, i) => { pos.push(p[0] * s, p[1], p[2]); nor.push(patch.n[i][0] * s, patch.n[i][1], patch.n[i][2]); uv.push(...patch.uv[i]); });
        for (let y = 0; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++) { const o = y * nx + x; idx.push(o, o + 1, o + nx, o + 1, o + nx + 1, o + nx); }
        const m = shape([['aPos', new Float32Array(pos), 3], ['aNor', new Float32Array(nor), 3], ['aUv', new Float32Array(uv), 2]], pos.length / 3, idx), mat = material('eye', EYE_VS(P.bones.length, head), EYE_FS, m.at, { blend: true }); mat.setParameter('uE', s); put('eye', m.mesh, mat, undefined, -0.04);
      }
      return more => { const a = more.air || 0, k = 1 - a * 0.10; set('uF[0]', more.face ? Float32Array.from(more.face) : calm); set('uAir', a); shade.e.enabled = more.shade !== false; const at = more.shifts?.root || [0, 0, 0]; shade.e.setLocalPosition(at[0], 0.02, at[2] - 0.04); shade.e.setLocalScale(1.45 * k, 1, 1.25 * k); };
    },
  };
}
