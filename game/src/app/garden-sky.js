// Paint only on a changed identity, camera mode, viewport or event. Opacity follows existing sky timing.
import { cosmosV1, skyEvent } from '../core/cosmos.mjs';
export function gardenSky(canvas, profile) {
  const sky = cosmosV1(profile);
  let previous = '';
  return function update(night, wide, time, fullMoon) {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    canvas.style.opacity = night.toFixed(2);
    const event = skyEvent(sky.seed,time);
    const visible = night > 0.25;
    const key = [w,h,wide,event,fullMoon,visible].join('/');
    if (key === previous) return;
    previous = key;
    canvas.setAttribute('aria-label', visible ? 'Symbolic garden sky' + (event ? ' with a ' + event : '') + (fullMoon ? '. Moon near full.' : '.') : 'Daylight over the garden');
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dot = (x,y,r,color) => { ctx.fillStyle=color; ctx.beginPath(); ctx.arc(x*w,y*h,r,0,2*Math.PI); ctx.fill(); };
    sky.clouds.forEach(({x,y,r},i) => {
      const wash = ctx.createRadialGradient(x*w,y*h,0,x*w,y*h,w*r);
      wash.addColorStop(0,sky.colors[i%2]+(wide?'48':'20')); wash.addColorStop(1,sky.colors[i%2]+'00');
      ctx.fillStyle=wash; ctx.fillRect(0,0,w,h);
    });
    for (const star of sky.stars.slice(0,wide?48:20)) dot(star.x,star.y,star.r,'#fff3dfb8');
    const {x,y} = sky.clouds[0], size = wide ? 0.055 : 0.026;
    const ends = [[x-size,y],[x+size,y]];
    ctx.strokeStyle=sky.colors[0]+'85'; ctx.lineWidth=0.9; ctx.beginPath();
    ctx.moveTo((x-size)*w,y*h);
    switch(sky.motif){
      case 'square': ctx.lineTo(x*w,y*h-size*w);ctx.lineTo((x+size)*w,y*h);ctx.lineTo(x*w,y*h+size*w);ctx.closePath();break;
      case 'trine': ctx.lineTo(x*w,y*h-size*w);ctx.lineTo((x+size)*w,y*h);ctx.closePath();break;
      case 'opposition': ctx.quadraticCurveTo(x*w,y*h+size*w,(x+size)*w,y*h);break;
      case 'conjunction': ctx.arc(x*w,y*h,size*w,Math.PI,Math.PI*3);break;
      default: ctx.quadraticCurveTo(x*w,y*h-size*w*0.45,(x+size)*w,y*h);
    }
    ctx.stroke(); ends.forEach(([a,b],i)=>dot(a,b,wide?2.2:1.5,sky.colors[i]));
    // The Moon itself remains in the telescope. The synthetic field has no astronomical coordinates.
    if (!event) return;
    ctx.beginPath();
    if(event==='aurora'){
      ctx.strokeStyle=sky.colors[1]+'65';ctx.lineWidth=5;
      ctx.moveTo(0,h*0.2);ctx.bezierCurveTo(w*0.3,h*0.03,w*0.6,h*0.32,w,h*0.09);
    }else{
      const comet=event==='comet';
      ctx.strokeStyle=comet?'#e8bd7799':'#fff3df99';ctx.lineWidth=comet?2:1;
      dot(0.62,0.19,comet?2.5:1.4,'#fff3df');
      // dot starts its own path; draw the tail after the head.
      ctx.beginPath();ctx.moveTo(w*0.62,h*0.19);ctx.quadraticCurveTo(w*0.68,h*0.17,w*0.72,h*(comet?0.16:0.13));
    }
    ctx.stroke();
  };
}
