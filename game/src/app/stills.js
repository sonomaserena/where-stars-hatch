// Hosted Photo extras. Preview and JPEG use the same centred aperture and thread drawing.
import { v, tangent, signedAngle, clamp } from '../core/math.js';
import { pick, screenRay } from '../core/movement.js';

import { littleFilm } from './little-film.js';

const shapes = { Screen: null, Story: [9,16], Square: [1,1], Wide: [16,9] };
export function crop(w, h, shape) {
  const ratio = shapes[shape];
  if (!ratio) return [0, 0, w, h];
  const [a,b] = ratio, k = Math.floor(Math.min(w/a, h/b));
  return [Math.floor((w-a*k)/2), Math.floor((h-b*k)/2), a*k, b*k];
}

function stitch(g, w, h, { thread, mark }) {
  const u = Math.min(w,h) / 300;
  g.save();
  g.shadowColor = '#292443aa'; g.shadowBlur = 2*u; g.shadowOffsetY = u;
  g.lineCap = 'round'; g.lineWidth = 1.2*u;
  if (thread !== 'None') {
    g.strokeStyle = thread === 'Honey' ? '#ffdb89' : '#fff4da';
    g.setLineDash([4*u, 3*u]);
    g.strokeRect(8*u,8*u,w-16*u,h-16*u);
    if (thread === 'Starlight') for (const x of [16*u,w-16*u]) for (const y of [16*u,h-16*u]) {
      g.setLineDash([]); g.beginPath();
      g.moveTo(x-3*u,y); g.lineTo(x+3*u,y); g.moveTo(x,y-5*u); g.lineTo(x,y+5*u); g.stroke();
    }
  }
  if (mark) {
    g.fillStyle = '#fff4da'; g.font = 'italic '+11*u+'px Georgia,serif'; g.textAlign = 'right';
    g.fillText('Where Stars Hatch', w-24*u, h-18*u);
  }
  g.restore();
}

// Use the ordinary hit list when the depth pass is asleep. Indoors and on the tripod
// the player isn't an action target, so supply the two visible doll volumes.
export function personAt(S, aspect, x, y, targets, company) {
  const list = targets.slice(), p = S.drawn.player;
  if (!p.hidden && !list.some(t => t.id === 'player')) {
    for (const [high,radius] of [[1.2,.44],[.5,.36]]) list.push({ id:'player', centre:v.add(p.pos,v.mul(v.norm(p.pos),high)), radius, last:true });
  }
  for (const c of company) if (c.id === 'it' && !list.some(t => t.id === 'hatchling')) list.push({ id:'hatchling', centre:c.at, radius:c.r });
  const id = pick(screenRay(S.pose,S.pose.fov,aspect,x,y),list)?.id;
  const who = id === 'player' ? 'you' : id === 'hatchling' ? 'it' : id;
  return company.some(c => c.id === who) ? who : null;
}

// Local +Z is forward. The existing head channels take radians (residents use degrees).
export function glance({ pos, quat:[x,y,z,w] }, eye) {
  const up = v.norm(pos), forward = [2*(x*z+w*y),2*(y*z-w*x),1-2*(x*x+y*y)];
  return clamp(signedAngle(tangent(forward,up),tangent(v.sub(eye,pos),up),up),-.7,.7);
}

export function countdown(show, shoot) {
  let left = 3;
  show(left);
  const id = setInterval(() => {
    if (--left) show(left);
    else { clearInterval(id); shoot(); }
  }, 1000);
  return () => clearInterval(id);
}

export function stills({ S, api, drawer, pause, game, indoors, ...film }) {
  const $ = id => document.getElementById(id), mask = document.createElement('canvas');
  mask.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
  mask.setAttribute('aria-hidden','true'); mask.hidden = true;
  $('scene').after(mask);
  $('adjust').insertAdjacentHTML('beforeend', `<div>
    <button id="moment">Hold moment</button><button id="timer" aria-label="Start three-second shutter timer">3 s timer</button>
    <button id="framing" aria-expanded="false" aria-controls="frames">Frame</button>
    <button id="glance" aria-label="Ask the selected subject to look here" hidden>Look here</button></div>`);
  $('adjust').insertAdjacentHTML('afterend', `<div id="frames" class="drawer" hidden>
    <div role="group" aria-label="Picture shape">${Object.keys(shapes).map(s=>'<button data-shape="'+s+'">'+s+'</button>').join('')}</div>
    <div role="group" aria-label="Stitched frame">${['None','Honey','Starlight'].map(s=>'<button data-thread="'+s+'">'+s+'</button>').join('')}</div>
    <div><button id="mark">Where Stars Hatch mark</button><button id="frame-back">Back</button></div></div>`);
  const style = document.createElement('style');
  style.textContent = '#game.frozen #action,#game.frozen #stick,#game.frozen #look-btn{display:none}#game.counting #shutter{flex-basis:100px}#game.photo #photo .drawer{max-height:48vh;overflow:auto}#game.photo #photo .drawer>div{flex-shrink:0}@media(max-height:480px){#game.photo #photo .drawer{flex-direction:column}}';
  $('photo').append(style);
  const defaults = { shape:'Screen', thread:'None', mark:false }, options = { ...defaults };
  function preview() {
    mask.hidden = !S.on || options.shape==='Screen' && options.thread==='None' && !options.mark;
    if (mask.hidden) { mask.width = mask.height = 0; return; }
    const k = Math.min(2,1200/Math.max(innerWidth,innerHeight));
    const w = mask.width = Math.round(innerWidth*k), h = mask.height = Math.round(innerHeight*k);
    const g = mask.getContext('2d'), [x,y,a,b] = crop(w,h,options.shape);
    g.fillStyle = '#19172ce6'; g.fillRect(0,0,w,h); g.clearRect(x,y,a,b);
    g.translate(x,y); stitch(g,a,b,options);
  }
  addEventListener('resize',preview);
  const pressed = (b,on) => b.setAttribute('aria-pressed',!!on);
  function refresh() {
    pressed($('moment'),S.frozen); pressed($('mark'),options.mark);
    $('moment').textContent = S.frozen ? 'Release' : 'Hold moment';
    $('timer').disabled = S.frozen; $('glance').disabled = S.frozen;
    for (const key of ['shape','thread']) for (const b of document.querySelectorAll('#frames [data-'+key+']')) {
      pressed(b,b.dataset[key]===options[key]);
      b.onclick = () => { options[key]=b.dataset[key]; refresh(); };
    }
    preview();
  }
  let timer, autoTripod;
  function cancel() {
    if (!timer) return;
    timer(); timer = null;
    $('game').classList.remove('counting');
    $('shutter').innerHTML='<i></i>'; $('shutter').setAttribute('aria-label','Take a picture');
    $('clean-btn').disabled = $('adjust-btn').disabled = false;
    if (autoTripod) api.hold(false);
  }
  function freeze(on) {
    if (!!S.frozen === on) return;
    S.frozen = on; pause(on); $('game').classList.toggle('frozen',on);
    refresh();
  }
  $('moment').onclick = () => { freeze(!S.frozen); drawer(null); };
  $('mark').onclick = () => { options.mark = !options.mark; refresh(); };
  $('framing').onclick = () => drawer('frames');
  $('frame-back').onclick = () => drawer('adjust');
  $('glance').onclick = () => { S.gazing = S.gazing ? null : S.picked; pressed($('glance'),S.gazing); drawer(null); };
  $('shutter').setAttribute('aria-live','polite');
  $('shutter').onclick = () => timer ? cancel() : api.shoot();
  $('timer').onclick = () => {
    if (S.busy || S.frozen || timer) return;
    autoTripod = !S.tripod; if (autoTripod) api.hold(true);
    drawer(null); $('game').classList.add('counting');
    $('clean-btn').disabled = $('adjust-btn').disabled = true;
    timer = countdown(seconds => {
      $('shutter').textContent = 'Cancel · '+seconds;
      $('shutter').setAttribute('aria-label','Cancel timer, '+seconds+' seconds');
    }, () => {
      if (!document.hidden && S.on) api.shoot();
      cancel();
    });
    $('shutter').focus();
  };
  document.addEventListener('visibilitychange',()=> { if (document.hidden) cancel(); });
  addEventListener('pagehide',cancel);
  const controls = {
    frame() {
      const settings = { ...options };
      return {
        crop: (w,h) => crop(w,h,settings.shape),
        decorate: (g,w,h) => stitch(g,w,h,settings),
      };
    },
    reset() {
      closeFilm(); cancel(); freeze(false); S.gazing = null; $('glance').hidden = true;
      const held = !indoors() && game()?.held;
      S.picked = held === 'hatchling' ? 'it' : held || null;
      Object.assign(options,defaults); refresh();
    },
    offer(company) {
      const b = $('glance'), show = S.picked && S.picked!=='you' && company.some(c=>c.id===S.picked);
      if (!show || S.gazing !== S.picked) S.gazing = null;
      if (b.hidden === !!show) b.hidden = !show;
      if (b.getAttribute('aria-pressed') !== String(!!S.gazing)) pressed(b,S.gazing);
    }
  };
  const closeFilm = littleFilm({ ...film, indoors, S, drawer, frame: controls.frame });
  return controls;
}
