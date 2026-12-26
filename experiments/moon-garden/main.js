import * as pc from 'playcanvas';
import {RIG} from '../../game/src/look/storybookRig.js';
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
  document.querySelector('footer').append(label);
  controls[key]=select;
  return select;
}
function orbit(camera,device){
  // Focus, azimuth, elevation and minimum picture width/height, in metres.
  const views=[
    [0,.32,0,-50,33,5.15], [0,.32,0,-90,89.99,5.05],
    [0,.42,0,95,23,5.2], [1.73,.46,.45,-18,28,1.45],
    [-1.18,.61,.34,-42,20,1.47]
  ];
  let x,y,z,yaw,pitch,width,zoom=1;
  function update(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const a=yaw*Math.PI/180,b=pitch*Math.PI/180;
    const fov=32,dist=width*zoom/(2*Math.tan(fov*Math.PI/360));
    camera.camera.horizontalFov=w<h;
    camera.camera.fov=fov;
    camera.setPosition(x+dist*Math.sin(a)*Math.cos(b),y+dist*Math.sin(b),z+dist*Math.cos(a)*Math.cos(b));
    camera.lookAt(x,y,z);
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
  return reset;
}

function meter(app){
  // Count submissions in the release engine, where the debug stats are stripped.
  const out=document.querySelector('output'),device=app.graphicsDevice,draw=device.draw;
  let tris=0,calls=0,frames=0,start=performance.now(),fps='–';
  device.draw=function(primitive,indices,instances,...rest){
    calls++;
    if(primitive.type===pc.PRIMITIVE_TRIANGLES)tris+=primitive.count/3*(instances||1);
    return draw.call(this,primitive,indices,instances,...rest);
  };
  app.on('frameend',()=>{
    const now=performance.now();
    frames++;
    if(now-start>800){fps=(frames*1000/(now-start)).toFixed(1);frames=0;start=now;}
    const value=tris.toLocaleString('en-US')+' tris\n'+calls+' calls · '+fps+' fps';
    if(value!==out.textContent)out.textContent=value;
    calls=tris=0;
  });
}

async function start(){
  const room=await studio(canvas),{app,camera,rig}=room,model=garden(room);
  choice('view','View',['Hero ¾','Top-down','Behind bench','Macro join','Plot close-up']);
  choice('fill','Garden',['Empty','Sparse','Half full','Nearly full'],3);
  choice('stage','Growth',['Mixed','Just planted','Two leaves','Thread of colour','In bloom','Two on one stem']);
  choice('hour','Light',['Morning','Dusk','Night']);
  choice('season','Season',['Spring','Summer','Autumn','Winter snow']);
  choice('motion','Motion',['Still','Sway','Open bud']);
  choice('scale','Scale',['Garden only','Doll + hatchling']);
  const reset=orbit(camera,app.graphicsDevice);
  const lamp=new pc.Entity('Cottage lantern');
  lamp.addComponent('light',{type:'omni',color:new pc.Color(1,.52,.2),range:4});
  lamp.setPosition(2.24,1.42,.42);app.root.addChild(lamp);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let stages,motion,time=0,age=0;
  function change(key){
    const c=controls;
    if(key==='view'){reset();return;}
    if(key==='fill'){c.stage.value=0;c.motion.value=0;}
    if(key==='stage' || key==='motion'){
      if((+c.stage.value || +c.motion.value===2) && !+c.fill.value)c.fill.value=3;
      if(key==='stage' && +c.motion.value===2)c.motion.value=0;
      if(+c.motion.value===2)c.stage.value=3;
    }
    const cold=+c.season.value===3,hour=+c.hour.value;
    const light=[RIG,RIG.dusk,RIG.night][hour];
    rig.mood(1,cold,{...light,sky:cold?['#D2D9FF','#BCACED','#8492D7'][hour]:light.sky,
      fog:['#F4E6D0','#C48692','#181A42'][hour]});
    rig.sun.setEulerAngles([49,24,42][hour],[-38,115,-60][hour],0);
    lamp.light.intensity=[0,1.25,2.6][hour];
    model.dress(+c.season.value,+c.scale.value,hour===2);
    if(['scale','hour','season'].includes(key))return;
    motion=+c.motion.value;
    stages=fills[+c.fill.value].map(s=>s && (+c.stage.value||s));
    age=reduced && motion!==2?2:0;
    model.grow(stages,time,age,motion);
  }
  for(const [key,select] of Object.entries(controls))select.onchange=()=>change(key);
  change('init');
  meter(app);
  app.on('update',dt=>{
    time+=dt;
    if(motion===1||age<1.7){
      if(motion===2 && age+dt>=1.65){
        controls.stage.value=4;
        controls.motion.value=0;
        change('stage');
        return;
      }
      age+=dt;
      model.grow(stages,time,age,motion);
    }
  });
  loading.hidden=true;
  app.start();
}
start().catch(e=>{loading.textContent='The garden could not open. '+e.message;console.error(e);});
