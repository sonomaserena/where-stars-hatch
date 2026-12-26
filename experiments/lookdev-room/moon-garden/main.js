import * as pc from 'playcanvas';
import {RIG} from '../../../game/src/look/storybookRig.js';
import {studio} from './studio.js';
import {garden,fills} from './garden.js';

const canvas=document.querySelector('canvas'),loading=document.querySelector('#loading');
const controls={};
function choice(key,title,values,initial=0){
  const label=document.createElement('label'),select=document.createElement('select');
  label.textContent=title;
  values.forEach((v,i)=>select.add(new Option(v,i)));
  select.selectedIndex=initial;
  select.id=key;
  label.append(select);
  if(key==='view'){
    select.setAttribute('aria-label',title);
    document.querySelector('nav').append(select);
  }else document.querySelector('footer').append(label);
  controls[key]=select;
  return select;
}
function orbit(camera,device,app,scene){
  // Focus, azimuth, elevation and minimum picture width/height, in metres.
  const views=[
    [0,.39,0,-63,33,4.94], [0,.32,0,-90,89.99,5.05],
    [0,.42,0,95,23,5.2], [1.73,.46,.45,-18,28,1.45],
    [-1.18,.61,.34,-65,26,1.41]
  ];
  let x,y,z,yaw,pitch,width,zoom=1;
  function update(){
    app.renderNextFrame=true;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const a=yaw*Math.PI/180,b=pitch*Math.PI/180;
    const scale=controls.scale.value==='1' && +controls.view.value<3;
    const fov=34,span=scale?6.64:width;
    const dist=span*(w>h?Math.max(pitch>65?1:.73,h/w):1)*zoom/(2*Math.tan(fov*Math.PI/360));
    camera.camera.horizontalFov=w<h;
    camera.camera.fov=fov;
    camera.setPosition(x+dist*Math.sin(a)*Math.cos(b),y+dist*Math.sin(b),z+dist*Math.cos(a)*Math.cos(b));
    camera.lookAt(x,y,z);
    scene.clearView(camera.getPosition());
  }
  function reset(){
    [x,y,z,yaw,pitch,width]=views[+controls.view.value];
    zoom=1; update();
  }
  reset();
  new ResizeObserver(()=>{
    const k=Math.min(devicePixelRatio,2);
    device.resizeCanvas(Math.round(canvas.clientWidth*k),Math.round(canvas.clientHeight*k));update();
  }).observe(canvas);
  const pointers=new Map(),limit=(v,a,b)=>Math.min(b,Math.max(a,v));
  const span=()=>{const [a,b]=pointers.values();return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)||1;};
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e);};
  canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>pointers.delete(e.pointerId);
  canvas.onpointermove=e=>{
    const old=pointers.get(e.pointerId); if(!old)return;
    const d=pointers.size===2?span():0;
    pointers.set(e.pointerId,e);
    if(d)zoom=limit(zoom*d/span(),.28,1.65);
    else {yaw-=(e.clientX-old.clientX)*.4;pitch=limit(pitch+(e.clientY-old.clientY)*.35,4,89.99);}
    update();
  };
  canvas.onwheel=e=>{e.preventDefault();zoom=limit(zoom*Math.exp(e.deltaY*.001),.28,1.65);update();};
  return {reset,update};
}

function meter(app,gardenPrimitives){
  // Count submissions in the release engine, where the debug stats are stripped.
  const out=document.querySelector('output'),device=app.graphicsDevice,draw=device.draw;
  let tris=0,calls=0,local=0,draws=0,frames=0,start=performance.now(),fps=null;
  const audit=new URLSearchParams(location.search).has('audit');
  let parts={};
  device.draw=function(primitive,indices,instances,...rest){
    calls++;
    const count=primitive.type===pc.PRIMITIVE_TRIANGLES?primitive.count/3*(instances||1):0;
    tris+=count;
    const name=gardenPrimitives.get(primitive);
    if(name){local+=count;draws++;}
    if(audit){
      const row=parts[name||'Background']??={triangles:0,calls:0};
      row.triangles+=count;row.calls++;
    }
    return draw.call(this,primitive,indices,instances,...rest);
  };
  app.on('frameend',()=>{
    if(!calls)return;
    const now=performance.now();
    frames++;
    if(now-start>800){
      fps=frames>1?(frames*1000/(now-start)).toFixed(1):null;
      frames=0;start=now;
    }
    const line=(name,t,n)=>name+' '+t.toLocaleString('en-US')+' tris · '+n+' calls';
    const value=[line('LM',local,draws),line('All',tris,calls), (fps?fps+' fps':'still')].join('\n');
    if(value!==out.textContent)out.textContent=value;
    if(audit){
      console.table(parts);
      out.dataset.parts=JSON.stringify(parts);
      parts={};
    }
    calls=tris=local=draws=0;
  });
}

async function start(){
  const room=await studio(canvas),{app,camera,rig}=room,model=garden(room);
  choice('view','View',['Hero view','Top-down','Behind bench','Macro join','Plot close-up']);
  choice('fill','Garden',['Empty','Sparse','Half full','Nearly full'],3);
  choice('stage','Growth',['Mixed','Just planted','Two leaves','Thread of colour','In bloom','Two on one stem']);
  choice('hour','Light',['Morning','Dusk','Night']);
  choice('season','Season',['Spring','Summer','Autumn','Winter snow']);
  choice('motion','Motion',['Still','Sway','Open bud']);
  choice('scale','Scale',['Garden only','Doll + hatchling']);
  const {reset,update}=orbit(camera,app.graphicsDevice,app,room.scene);
  const recenter=document.createElement('button');
  recenter.textContent='↺';
  recenter.setAttribute('aria-label','Reset camera');
  recenter.onclick=reset;
  document.querySelector('nav').append(recenter);
  // The room's felt normally warms the shadows. Restore that exact tint at dawn.
  const shadow=app.graphicsDevice.scope.resolve('uShadowTint');
  const daylight=shadow.getValue();
  const moonlight={...RIG.night,sun:'#B8CEFF',sky:'#8B9FE1',ground:'#535D9B',intensity:.66};
  const lamp=new pc.Entity('Cottage lantern');
  lamp.addComponent('light',{type:'omni',color:new pc.Color(1,.52,.2),range:4});
  lamp.setPosition(2.24,1.42,.42);app.root.addChild(lamp);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let stages,motion,time=0,age=0;
  function change(key){
    app.renderNextFrame=true;
    const c=controls;
    if(key==='view'){reset();return;}
    if(key==='scale')update();
    if(key==='fill'){c.stage.value=0;c.motion.value=0;}
    if(key==='stage' || key==='motion'){
      if((+c.stage.value || +c.motion.value===2) && !+c.fill.value)c.fill.value=3;
      if(key==='stage' && +c.motion.value===2)c.motion.value=0;
      if(+c.motion.value===2)c.stage.value=3;
    }
    const cold=+c.season.value===3,hour=+c.hour.value;
    const light=[RIG,RIG.dusk,moonlight][hour];
    shadow.setValue(hour===2?[.12,.18,.43]:daylight);
    rig.mood(1,cold,{...light,sky:cold?['#D2D9FF','#BCACED','#8492D7'][hour]:light.sky,
      fog:[cold?'#DCD8EC':'#BBD4EF','#C48692','#181A42'][hour]});
    rig.sun.setEulerAngles([49,24,42][hour],[-38,115,-60][hour],0);
    lamp.light.range=hour===2?3.35:4;
    lamp.light.intensity=[0,1.25,2.1][hour];
    room.scene.set(+c.season.value,hour);
    room.felt.set({snow:cold?1:0});
    model.dress(+c.season.value,+c.scale.value,hour===2);
    if(['scale','hour','season'].includes(key))return;
    motion=+c.motion.value;
    stages=fills[+c.fill.value].map(s=>s && (+c.stage.value||s));
    age=motion===2||(!reduced && stages.includes(1))?0:2;
    model.grow(stages,time,age,motion);
  }
  for(const [key,select] of Object.entries(controls))select.onchange=()=>change(key);
  change('init');
  meter(app,room.gardenPrimitives);
  app.on('update',dt=>{
    time+=dt;
    if(motion===1||age<1.7){
      if(motion===2 && age+dt>=1.65){
        controls.stage.value=4;
        controls.motion.value=0;
        change('stage');
        return;
      }
      app.renderNextFrame=true;
      age+=dt;
      model.grow(stages,time,age,motion);
    }
  });
  loading.hidden=true;
  app.autoRender=false;
  app.start();
}
start().catch(e=>{loading.textContent='The garden could not open. '+e.message;console.error(e);});
