// Visit-only play. No garden, chart, save or discovery callbacks.
import { v, rotate, tangent, smooth, clamp } from './math.js';
import { DOCK, RADIUS, TREES, OBSTACLES, dist, onWalkway, groundRise } from './world.js';
import { walker, toward, turnToward } from './movement.js';
import { TREAD, TALL } from './budling-fox-pose.js';
import { TREAD as HER_TREAD, TALL as HER_TALL } from './budling-bunny-pose.js';
import { BUDLINGS } from './creatures.js';

const offset = (n, d, m) => v.norm(v.add(n, v.mul(d, m / RADIUS)));
const between = (a,b,k) => v.norm(v.lerp(a,b,k));
const foot = DOCK.at(DOCK.jetty.x,1.48), top = DOCK.at(DOCK.jetty.x,0.8);
const dry = n => !onWalkway(n) && groundRise(n) === 0 &&
  OBSTACLES.every(([q,r,,,soft]) => dist(n,q) > (soft ? 0.39 : r + 0.3));
function clear(a,b) {
  const count = Math.ceil(dist(a,b) / 0.12);
  for (let i=0; i<=count; i++) if (!dry(between(a,b,i/count))) return false;
  return true;
}

function hiding(p,h) {
  for (const [tree,{n,kind}] of TREES.entries()) {
    if (['nightcap','apple','willow','mitten'].includes(kind) || dist(p,n)<1.65 || dist(p,n)>3.2) continue;
    const out = tangent(p,n), side = v.cross(n,out);
    for (const sign of [1,-1]) {
      const edge = offset(n,side,0.86*sign), peek = offset(offset(n,out,-0.48),side,0.54*sign);
      const back = offset(n,out,-0.66);
      if (clear(h,edge) && clear(edge,peek) && clear(peek,back))
        return {tree,peek,edge,back,path:[edge,peek,back]};
    }
  }
}

// Staging for the disposable garden uses the same routes and landings as free play.
const rim=DOCK.at(DOCK.jetty.x,-1.33), water=DOCK.at(DOCK.jetty.x,-2);
function stage(kind) {
  if (kind==='pond') return {p:DOCK.at(0.96,0.11),h:DOCK.at(0.95,-0.66),aim:DOCK.at(1.95,-1.1)};
  if (kind==='hide') {
    for (const {n} of TREES) {
      const d = tangent([1,0,0],n), p = offset(n,d,2.2), h = offset(p,v.cross(n,d),0.93);
      if (dry(p) && hiding(p,h)) return {p,h,aim:n};
    }
    return;
  }
  if (kind==='copy' || kind==='stone') return {p:DOCK.at(2.1,2.8),h:DOCK.at(1.32,3.1),aim:DOCK.at(2.1,1.5)};
  return {p:DOCK.at(1.76,1.72),h:DOCK.at(1.12,2.32),aim:foot};
}

export function gardenGames({h,p,cam,visit,caption,groundLift,reduced,family,grown=()=>false}) {
  const springy=()=>(typeof HOST === 'undefined' || HOST === 'web') && grown() && (family()==='fox' || family()==='bunny'), lop=()=>family()==='bunny';
  let g, next = 32, last, idle = 0;
  let owner;
  const offer = () => !owner && ({stone:'play:roll',copy:'play:watch'}[g?.kind] || NaN)===action()?.id ? g.token : null;
  const flairForFamily=()=>({bear:.7,fox:1.05,bunny:1.2,axolotl:.9}[family()] || 1);
  const amount=()=>flairForFamily()*(reduced ? .38 : 1);
  function reply(t) {
    const k=1-smooth(Math.min(1,t/1.1));
    const tilt=amount();
    return {k,spin:reduced?0:k*10,face:t<1?'surprised':'delighted',pitch:(t<1 ? .22 : -.12)*tilt,ears:.2,done:t>2.6};
  }
  // Copycat, t seconds into one turn: how far round you are, how far round it is, and how it's getting on. The first try stops short.
  function twirl(t,right) {
    const angle=reduced?1.2:Math.PI, big=grown(), long=big?1.3:0.88, late=long-0.88, mine=(t-0.48)/long;
    const k=x=>smooth(clamp(x,0,1));
    return {
      angle, you:k(t/0.88), me:k(mine)*angle*(right?1:0.45), stepping:big && mine>-0.1 && mine<0.9, copied:mine>=1,
      face:t<1.3?'determined':right?'delighted':'confused', roll:0.1*Math.sin(t*5)*amount(),
      again:!right && t>1.62+late, said:right && t>1.38+late
    };
  }
  // The same game up close. The two in the garden stay put, so the turns are only counted here. Nothing runs out while it's your go.
  function closeCopy() {
    let you=0, me=0, dir=1, lead=0, from=0;
    return {
      send(way,lean) {
        const again=g.phase==='check';
        // with reduced motion each turn is a small one, so the second goes back the way it came
        dir=way || (again && reduced ? -dir : dir);
        lead=lean*dir; from=you;
      },
      sample(dt) {
        const big=grown();
        // round to face you again, by the shorter way, or on round after getting it right
        const settle=()=>{ const left=Math.abs(me), by=Math.min(left,dt*7); me-=Math.sign(me)*by; return big && left>0.1; };
        if (g.phase==='watch' || g.phase==='check') {
          const stepping=settle();
          return {ready:true,phase:g.phase,you,me,stepping,face:g.phase==='watch'?'curious':'confused',roll:0.16*amount()};
        }
        const right=g.phase==='match', T=twirl(g.t+=dt,right);
        you=from+dir*(lead+(T.angle-lead)*T.you);
        let stepping=T.stepping;
        if (right && T.copied) {
          if (!g.round) { g.round=true; me=dir*(reduced?T.angle:T.angle-2*Math.PI); }
          stepping=settle();
        } else me=dir*T.me;
        if (T.again) beat('check');
        return {phase:g.phase,you,me,stepping,face:T.face,roll:T.roll,said:T.said,done:right && g.t>3.6};
      }
    };
  }
  function claim(token) {
    if (!token || token!==offer()) return;
    let sent=false;
    const copy=g.kind==='copy' && closeCopy();
    const valid=()=>owner===session && g?.token===token;
    const session={
      valid,
      kind:g.kind,
      send(way=0,lean=0) {
        const id=valid() && action()?.id;
        if (!id) return false;
        copy?.send?.(way,lean);
        respond(id,session);
        return sent=true;
      },
      sample(dt) {
        if (!valid()) throw Error('Offer ended');
        if (copy) return copy.sample(dt);
        if (!sent) return {ready:true,face:g.face,k:1,spin:reduced?0:10,pitch:h.poseTo.pitch,ears:h.poseTo.ears};
        return reply(g.t+=dt);
      },
      finish(leave=false) {
        if (!valid()) return;
        owner=null;
        if (sent) stop();
        else if (leave) { if (copy) stop(); else beat('shy','A shy little smile.'); }
      }
    };
    return owner=session;
  }
  function stop() {
    owner=null;
    if (!g) return;
    next = visit.time + 55;
    last = g.kind; idle = 0;
    if (h.jump?.mode==='play') h.jump = null;
    if (h.mode==='play') Object.assign(h,{mode:'follow',lift:groundLift(h.w.n),speed:0,hop:0});
    if (g.kneel != null && p.clip==='KneelDown') Object.assign(p,{clip:'Idle',rate:1,loop:true});
    g = null;
  }
  function beat(phase,line) {
    g.phase = phase; g.t = 0;
    if (line) caption(line);
  }
  // Grown, he fetches the pebble: up on his hind legs with it, a slow walk over, and down again. The fox and the bunny have their hop still, so they go up the tall step by themselves; for the others it waits.
  function start(kind) {
    if (grown() && kind==='step' && !springy()) return false;
    const a=p.w.n, b=h.w.n;
    let route;
    if (kind==='pond' && onWalkway(a) && onWalkway(b) && dist(a,rim)>0.7 && dist(a,rim)<2.1)
      route={path:[rim]};
    if (kind==='step' && dist(a,foot)<1.65 && dist(a,foot)>0.55 && clear(b,foot)) route={path:[foot]};
    if (kind==='hide') route=hiding(a,b);
    if (kind==='stone' || kind==='copy') {
      // Approach from one side, clear of the player's feet.
      for (const sign of [-1,1]) {
        const side=v.cross(a,cam.heading), corner=offset(a,side,sign*0.98);
        const spot=offset(corner,cam.heading,kind!=='stone'?0.55:grown()?1.5:1.25);
        if (dist(b,corner)<2.4 && clear(b,corner) && clear(corner,spot) && clear(spot,a)) {
          route={path:[corner,spot]}; break;
        }
      }
    }
    if (!route) return false;
    h.mode='play';
    g={kind,...route,anchor:a,time:0,face:'curious',token:{}};
    beat('go');
    return true;
  }
  function tryGame(kind) {
    const s=stage(kind);
    if (!s) return false;
    stop();
    p.w=walker(s.p,tangent(s.aim,s.p)); p.lift=groundLift(s.p);
    cam.heading=rotate(tangent(s.aim,s.p),s.p,kind==='hide'?0.25:kind==='step'?0.64:0);
    Object.assign(h,{w:walker(s.h,tangent(s.aim,s.h)),lift:groundLift(s.h),stretch:0});
    if (!start(kind)) return false;
    // Only the disposable comparison. Look from over open water so the
    // player, shore and willow cannot come between us and the reflection.
    if (kind==='pond') g.view={
      pos:v.mul(DOCK.at(1.68,-3.2),RADIUS+2.15),
      target:v.mul(DOCK.at(0.95,-1.62),RADIUS+0.26),up:rim
    };
    return true;
  }
  function action() {
    if (!g) return;
    const label = g.phase==='roll' && g.t>1.2 ? 'Roll it back' :
      g.phase==='watch' ? 'Turn round' : g.phase==='check' ? 'Turn again' :
      g.phase==='peek' ? 'Found you' : g.phase==='feet' && g.t>0.62 ? 'Give a little push' : null;
    if (label) return {id:'play:'+g.phase,label};
  }
  function respond(id,source) {
    if (owner && owner!==source) return;
    if (action()?.id!==id) return;
    if (g.phase==='roll') beat('return',source?null:'Back it comes.');
    else if (g.kind==='copy') {
      g.you=p.w.f; g.me=h.w.f;
      beat(g.phase==='watch'?'miss':'match');
    }
    else if (g.phase==='peek') { g.path=[g.edge]; beat('out','Out from behind the tree.'); }
    else { g.kneel=0; beat('up','A little push…'); }
  }
  function tick(dt,step,free) {
    if (owner) return true;
    if (!free || (g && (h.mode!=='play' || dist(p.w.n,g.anchor)>0.8 || (g.time+=dt)>(grown()?24:16)))) {
      idle=0; stop(); return false;
    }
    if (!g) {
      if (h.mode!=='follow' || h.jump || visit.time<next || dist(p.w.n,h.w.n)>2.15) { idle=0; return false; }
      idle+=dt;
      if (idle<2.6) return false;
      idle=0;
      if (!['pond','step','hide','stone','copy'].some(k=>k!==last && start(k))) return false;
    }
    if (h.jump) return false; // game.js owns the entire flight
    g.t+=dt;
    const flair=flairForFamily(), tilt=amount();
    function pose(face,pitch=0,roll=0,ears=0,tall=0) {
      g.face=face;
      Object.assign(h.poseTo,{pitch:pitch*tilt,roll:roll*tilt,ears,tall:tall*tilt});
    }
    const face = n=>turnToward(h.w,toward(h.w,n),dt*7);
    const hop = to=>{
      h.jump={t:0,from:h.w.n,to,h0:h.lift,h1:groundLift(to),face:toward(h.w,to),mode:'play',arc:reduced?0:0.23*flair};
    };
    const big=grown(), webbed=(typeof HOST === 'undefined' || HOST === 'web') && big && family()!=='bear', ahead=()=>offset(h.w.n,h.w.f,springy()?(lop()?0.336:0.272):webbed?0.305:0.34);   // as far out as their own paws close on it
    // big paws step round; they don't spin where they are
    const round = n=>{ if (face(n)>(big?0.1:0) && big) h.speed=0.32; };
    h.speed=0; h.hop=0; h.lift=groundLift(h.w.n);
    if (g.path.length) {
      const goal=g.path[0];
      if (dist(h.w.n,goal)>0.055) {
        if (g.t>6) { stop(); return false; }
        if (face(goal)<0.25) step(goal,1.65*flair,dt);
        return true;
      }
      g.path.shift(); g.t=0;
      if (g.path.length) return true;
      if (g.phase==='out') beat('found');
      else if (g.kind==='hide') beat('still','Somebody is hiding.');
      else if (g.kind==='pond') beat('tilt','Somebody in the pond.');
      else if (g.kind==='stone') {
        if (big) { beat('lift','A pebble, held in two paws.'); return true; }
        g.nose=offset(h.w.n,toward(h.w,p.w.n),{fox:0.42,bear:0.34,bunny:0.32,axolotl:0.38}[family()]);
        g.toes=offset(p.w.n,toward(p.w,h.w.n),0.33);
        beat('nose','A pebble. One little nudge.');
      } else if (g.kind==='copy') beat('watch','Somebody is watching your feet.');
      else beat('try','One very tall step.');
    }
    if (g.kind==='pond') {
      round(water);
      g.reflection=reduced?0:g.t*2;
      if (g.t<2.35) pose('curious',0.31,0.29*Math.sin(g.t*2.3));
      else if (g.t<3.6) {
        pose('surprised',-0.14,0,0.26);
        if (!reduced && !big) h.lift+=0.17*flair*Math.sin(Math.PI*Math.min(1,(g.t-2.35)*1.7));
      } else {
        if (!g.said) { caption('A little bow. Hello.'); g.said=true; }
        pose('happy',0.14+0.32*Math.max(0,Math.sin((g.t-3.6)*3.8)),0.06,0.12);
        if (g.t>5.9) stop();
      }
    } else if (g.kind==='stone' && ['lift','bring','lower'].includes(g.phase)) {
      const to=offset(p.w.n,toward(p.w,h.w.n),0.88);
      if (g.phase==='lift') {
        g.at??=ahead(); g.carry=g.t>0.45;
        pose('curious');
        if (g.t>(webbed?3.2:1.9)) beat('bring');
      } else if (g.phase==='bring') {
        pose('happy'); g.at=ahead();
        if (face(to)>0.12) h.speed=0.2;
        else step(to,webbed?0.2:0.26,dt);
        if (dist(h.w.n,to)<0.05) beat('lower');
      } else {
        face(p.w.n); g.at=ahead(); g.carry=g.t<0.35;
        pose('determined');
        if (g.t>(webbed?2.55:1.8)) { g.nose=g.at; g.toes=offset(p.w.n,toward(p.w,h.w.n),0.33); beat('nose',webbed?'Down it goes. Two paws open.':'Down it goes. One little pat.'); }
      }
      if (g.at) g.stone={n:g.at,spin:0};
    } else if (g.kind==='stone') {
      face(p.w.n);
      const returning=g.phase==='return', shy=g.phase==='shy';
      const back=returning && reply(g.t);
      const k=g.phase==='nose'?0:shy?1:returning?back.k:smooth(Math.min(1,g.t/1.1));
      g.stone={n:between(g.nose,g.toes,k),spin:reduced?0:k*10};
      if (g.phase==='nose') {
        pose('curious',0.52*clamp((g.t-0.36)*2,0,1));
        g.pat=big && !webbed?g.t:null;
        if (g.t>(webbed?0.3:big?0.82:1.1)) { g.patted=g.t; beat('roll'); }
      } else if (returning) {
        g.face=back.face; Object.assign(h.poseTo,{pitch:back.pitch,ears:back.ears,roll:0,tall:0});
        if (back.done) stop();
      } else if (shy) {
        pose('bashful',0.23,-0.14,-0.2);
        if (g.t>2.1) stop();
      } else {
        pose('happy',g.t<0.55?0.32:-0.19); g.pat=big && !webbed && g.t<1.7?g.patted+g.t:null;
        if (g.t>4.7) beat('shy','A shy little smile.');
      }
    } else if (g.kind==='copy') {
      if (['watch','check'].includes(g.phase)) {
        round(p.w.n); pose(g.phase==='watch'?'curious':'confused',0,0.16);
        if (g.t>3.6) stop();
      } else {
        const T=twirl(g.t,g.phase==='match');
        p.w.f=rotate(g.you,p.w.n,T.you*T.angle);
        h.w.f=rotate(g.me,h.w.n,T.me);
        if (T.stepping) h.speed=0.35;
        g.face=T.face; Object.assign(h.poseTo,{pitch:0,roll:T.roll,ears:0,tall:0});
        if (T.again) beat('check','Half a turn. Was that it?');
        if (T.said && !g.said) { caption('Just like you.'); g.said=true; }
        if (g.t>3) stop();
      }
    } else if (g.phase==='still') {
      round(p.w.n); pose('mischievous',0.1,0,-0.16);
      const wrong=v.dot(cam.heading,toward(p.w,h.w.n))<0.5;
      if (g.t>(wrong?0.55:2.2)) beat('peek',wrong?'A little peep behind you.':'A little peep.');
    } else if (g.phase==='peek') {
      if (big && !g.out && dist(h.w.n,g.peek)>0.05) { if (face(g.peek)<0.4) step(g.peek,0.95,dt); else h.speed=0.32; }
      else { g.out=true; if (!big) h.w.n=between(g.back,g.peek,smooth(Math.min(1,g.t*2))); round(p.w.n); }
      pose('curious',0,-0.21,0.18);
      if (g.t>3.6) { g.path=[g.edge]; beat('out'); }
    } else if (g.phase==='found') {
      round(p.w.n); pose('delighted',-0.15,0,0.22,0.08);
      if (!reduced && !big) h.lift+=0.23*flair*Math.max(0,Math.sin(Math.min(1,g.t*2)*Math.PI));
      if (g.t>1.65) stop();
    } else if (g.phase==='try' && springy()) {
      // grown: four high steps toward it, one paw at a time, then he gathers himself and springs
      const a=face(top); g.tall=reduced?null:g.t;
      if (a<0.1 && !reduced) h.w.n=offset(h.w.n,toward(h.w,top),(lop()?HER_TREAD:TREAD)/BUDLINGS[family()].bones.unit*dt);
      pose('determined');
      if (g.t>(reduced?1.2:lop()?HER_TALL:TALL)) { g.tall=null; hop(top); beat('proud','All the way up.'); }
    } else if (g.phase==='proud' && big) {
      if (g.t<2) { round(p.w.n); pose('proud',-0.1,0,0.2); }
      else { pose('happy'); if (face(foot)>0.1) h.speed=0.32; else { hop(foot); beat('down'); } }
    } else if (g.phase==='try') {
      face(top);
      const effort=smooth(clamp((g.t-0.6)/0.6,0,1))*(1-smooth(clamp((g.t-1.3)/0.55,0,1)));
      h.w.n=between(foot,top,0.37*effort);
      h.lift=0.16*effort*(reduced?0.3:1);
      pose('determined',0.21,0.11*Math.sin(g.t*12),-0.18);
      if (g.t>1.95) beat('feet','Down again. Four little feet.');
    } else if (g.phase==='feet') {
      pose(g.t<1?'upset':'determined',0.38,0.08,-0.2);
      if (g.t>2.8) beat('up');
    } else if (g.phase==='up') {
      if (g.kneel!=null) {
        turnToward(p.w,toward(p.w,h.w.n),dt*7);
        g.kneel=clamp(Math.min(g.t,2.45-g.t)/1.1,0,1);
      }
      pose('determined',0.12);
      if (!g.leapt && g.t>(g.kneel==null?0.35:1.1)) { hop(top); g.leapt=true; }
      else if (g.leapt && (g.kneel==null || g.t>2.45)) beat('proud','All the way up.');
    } else if (g.phase==='proud') {
      face(p.w.n); pose('proud',-0.22,0,0.2,0.12);
      if (g.t>2) { pose('happy'); hop(foot); beat('down'); }
    } else stop();
    return !!g;
  }
  return {offer,claim,tick,stop,tryGame,action,respond,get current(){return g;}};
}
