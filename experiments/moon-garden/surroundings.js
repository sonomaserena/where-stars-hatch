// ARC-001 itself, at the room's across-the-garden weight. Reuse its paint
// and cloth settings for the foreground so both share the same light.
import * as pc from 'playcanvas';
import {cottageHouse} from '../../game/src/look/cottageHouse.js';
import {cottagePack} from '../../game/src/look/cottagePack.js';
import {nature} from '../lookdev-room/nature.js';
import {flower,spray} from '../lookdev-room/trees.js';


const bytes=name=>Uint8Array.from(atob(scenery[name]),c=>c.charCodeAt(0)).buffer;
const seasons=['spring','summer','autumn','winter'];
export async function surroundings(app,make,maps,rig,camera){
  const shapes=cottagePack(bytes('cottage'));
  const file=new pc.Asset('Starpost','container',{url:'starpost.glb',contents:bytes('starpost')});
  await new Promise((resolve,reject)=>{
    file.once('load',resolve);file.once('error',reject);
    app.assets.add(file);app.assets.load(file);
  });
  const from=file.resource.instantiateRenderEntity(),pieces={},at={};
  for(const r of from.findComponents('render')){
    pieces[r.entity.name]=r.meshInstances[0].mesh;
    const p=r.entity.getLocalPosition();
    at[r.entity.name]=[p.x,p.y,p.z];
  }
  const shade=new pc.Layer({name:'Cottage silhouette'});
  app.scene.layers.push(shade);
  rig.sun.light.layers=[...rig.sun.light.layers,shade.id];
  const house=cottageHouse({pc,app,make,shapes,shade,parent:app.root,
    sculpt:{from,pieces,at,picture:maps.starpost}});
  house.weight(2);
  for(const _ of house.build()){}
  house.root.setPosition(8.6,0,-1.7);
  house.root.setEulerAngles(0,-78,0);
  const meadow=nature({pc,app,make,hill:()=>0});
  meadow.meadow(app.root,[[0,0,2.14],[8.6,-1.7,4.35],[4,0,.56]],
    {wide:6.1,most:930,light:true,lush:(x,z)=>Math.hypot(x,z)<3.36?-.07:.13});
  meadow.weigh(1);
  border(meadow,app.root,make);
  function set(i,hour){
    const season=seasons[i];
    if(!shapes.grown(season))shapes.season(season,bytes('cottage-'+season));
    house.show({state:hour?'twilight':'day',season});
    house.step(0,camera,true,true);
    meadow.season(season,[[1,1,1],[1.17,.97,.75],[1.8,.65,.36],[1,1,1]][i]);
  }
  function clearView(p){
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
