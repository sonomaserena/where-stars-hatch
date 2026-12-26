// ARC-001 itself, at the room's across-the-garden weight. Reuse its paint
// and cloth settings for the foreground so both share the same light.
import * as pc from 'playcanvas';
import {cottage} from '../cottage-in-room.js';
import {readPack} from './pack.js';
import {nature} from '../nature.js';
import {flower,spray} from '../trees.js';


const seasons=['spring','summer','autumn','winter'];
export async function surroundings(app,make,rig,visible){
  const load=(file,type)=>new Promise((resolve,reject)=>{
    const asset=new pc.Asset(file,type,{url:new URL('../'+file,location.href).href});
    asset.once('load',()=>resolve(asset.resource));
    asset.once('error',reject);
    app.assets.add(asset);
    app.assets.load(asset);
  });
  const home=cottage({pc,app,make,sun:rig.sun,load});
  const [data]=await Promise.all([fetch('exterior.bin').then(r=>{
    if(!r.ok)throw Error('Could not load the cottage.');
    return r.arrayBuffer();
  }),home.ready()]);
  const house=home.backdrop(readPack(data));
  house.root.setPosition(8.6,0,-1.7);
  house.root.setEulerAngles(0,-78,0);
  const meadow=nature({pc,app,make,hill:()=>0});
  const field=new pc.Entity('Meadow');
  app.root.addChild(field);
  meadow.meadow(field,[[0,0,2.14],[8.6,-1.7,4.35],[4,0,.56]],
    {wide:6.1,most:930,light:true,lush:(x,z)=>Math.hypot(x,z)<3.36?-.07:.13});
  meadow.weigh(2);
  border(meadow,field,make);
  // The shared meadow selects a prefix of the grass in winter. Preserve
  // its original matrices so orbiting back always restores every blade.
  const grass=[];
  for(const node of field.children){
    const mi=node.render.meshInstances[0],vb=mi.instancingData.vertexBuffer;
    const src=new Float32Array(vb.lock()).slice(),data=new Float32Array(src.length);
    const refresh=visible.group(mi.mesh,src,{data,upload(n){
      mi.visible=n>0;
      mi.instancingCount=n;
      if(n)vb.setData(data.buffer);
    }});
    if(node.name==='grass')grass.push(()=>refresh(mi.instancingCount));
    else refresh(mi.instancingCount);
  }
  function set(i,hour){
    const season=seasons[i];
    house.show(season,hour!==0);
    // Let the moon and the cottage lantern supply the colour after dark.
    const tint=hour===2?[.72,.78,1.18]:[[1,1,1],[1.17,.97,.75],[1.29,.82,.86],[1,1,1]][i];
    meadow.season(season,tint);
    for(const refresh of grass)refresh();
  }
  function clearView(p){
    visible.move();
    // Never look through a wall when orbiting behind the east bench.
    house.root.enabled=!(p.x>3.6 && Math.abs(p.z+1.7)<5 && p.y<8);
  }
  return {set,clearView,cloths:house.cloths};
}

// Low banks of wildflowers outside the walking circle, using the same
// leaf sprays and cupped flowers as the look-dev room's garden shrubs.
function border(meadow,parent,make){
  let seed=427;
  const r=()=> (seed=seed*16807%2147483647)/2147483647;
  const lin=h=>[1,3,5].map(i=>(parseInt(h.slice(i,i+2),16)/255)**2.2);
  const cloth=make('MAT_FELT_BODY',{color:'#fdfdfd',vertexColor:true,tile:4,
    fuzz:.22,fleck:.35,capped:true,snow:.88});
  cloth.cull=pc.CULLFACE_NONE;cloth.update();
  const foliage=[],blooms=[[],[],[]];
  function place(list,x,y,z,size,tilt){
    const m=new pc.Mat4().setTRS(new pc.Vec3(x,y,z),new pc.Quat().setFromEulerAngles(tilt,r()*360,0),new pc.Vec3(size,size,size));
    list.push(...m.data);
  }
  for(let i=0;i<64;i++){
    const a=.26+i*.091;
    const d=3.82+r()*.52+Math.sin(a*7)*.13;
    const x=d*Math.cos(a),z=d*Math.sin(a);
    const h=.26+r()*.31;
    const hue=i%5===0?2:i%3===0?1:0;
    for(let j=0;j<3;j++){
      const dx=(r()-.5)*.49,dz=(r()-.5)*.5;
      const height=h*(.55+.45*r());
      place(foliage,x+dx,height*.34,z+dz,height*1.34,0);
      for(let k=0;k<3;k++)
        place(blooms[hue],x+dx+(r()-.5)*.25,height*(.78+.26*r()),z+dz+(r()-.5)*.24,.083+r()*.104,12+r()*40);
    }
  }
  const leaves=spray('broad',['#364425','#6A8836','#BAC356','#BCBC69'].map(lin),
    {ring:5,top:3,tilt:.54,long:.7,droop:.16});
  meadow.put('wild leaves',meadow.mesh(leaves),cloth,parent,{many:foliage,shade:false});
  const palette=[['#BF92E3','#803F87'],['#FFE5BA','#E59D5F'],['#FA9798','#B13C52']];
  blooms.forEach((many,i)=>{
    const shape=flower(...palette[i].map(lin),lin('#FFB223'),{cup:.19});
    meadow.put('wildflowers',meadow.mesh(shape),cloth,parent,{many,shade:false});
  });
}
