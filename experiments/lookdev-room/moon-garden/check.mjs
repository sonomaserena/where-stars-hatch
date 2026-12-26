// Run through esbuild as in build.sh so this uses the room's exact PlayCanvas.
import assert from 'node:assert/strict';
import {anchors,fills,plots,size,garden} from './garden.js';
assert.equal(plots.length,12);
assert.equal(new Set(plots.map(p=>p.color)).size,6);
assert.ok(plots.every(Object.isFrozen));
assert.deepEqual(fills.map(row=>row.filter(Boolean).length),[0,4,7,12]);
const inner=size.rim-size.wall;
assert.ok(size.plant-.05>(inner+size.middle)/2 && size.plant+.05<inner);
assert.equal(anchors.kneel.length,12);
assert.equal(anchors.tiptoe.length,12);
assert.equal(anchors.sit.length,3);
assert.ok(Math.abs(size.outer+size.apron-3.35)<1e-6);
const counts=new Map(),soilColors=[],tints=new Map();
const model=garden({
  surface(rows,cols,point){
    for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++)
      assert.ok(point(i/rows,j/cols,i*(cols+1)+j).every(Number.isFinite));
    return {
      setColors(colors){
        assert.equal(colors.length,(rows+1)*(cols+1)*4);
        assert.ok(colors.every(Number.isFinite));
        soilColors.push(colors);
      },
      update(){},
      reshape(entries,fn){
        assert.equal(new Set(entries.map(e=>e.plot)).size,12);
        for(const e of entries)assert.ok(Number.isFinite(fn(e)));
      }
    };
  },
  batch(mesh,mat,capacity){
    let count=0;
    const add=m=>{assert.ok(m.data.every(Number.isFinite));assert.ok(++count<=capacity);};
    add.show=()=>{};
    add.flush=()=>{counts.set(mat,(counts.get(mat)||0)+count);count=0;};
    return add;
  },
  dye:color=>color,felt:{applyTint(mat,color){tints.set(mat,color);}}
});
// Season changes must restore the approved spring dyes and bare soil.
model.dress(0,false,false);
const spring=new Map(tints);
model.dress(2,false,false);
const amber=tints.get('#93a046');
model.dress(2,false,true);
assert.notEqual(tints.get('#93a046'),amber);
model.dress(3,false,true);
model.dress(3,false,false);
model.dress(0,false,false);
assert.deepEqual(tints,spring);
assert.equal(soilColors.length,2);
const [frost,bare]=soilColors;
assert.ok(frost.some((v,i)=>v>bare[i]));
assert.equal(counts.get('#A29864'),12);
assert.equal(counts.get('#805135'),24);
assert.equal(counts.get('#90705E'),32); // includes 8 path stones
for(const row of [...fills,...[1,2,3,4,5].map(s=>Array(12).fill(s))]){
  for(const motion of [0,1,2])for(const age of [0,.8,2]){
    counts.clear();
    model.grow(row,3,age,motion);
    for(const {color} of plots){
      const heads=row.reduce((n,s,i)=>n+(plots[i].color===color&&s>=3?(s===5&&motion!==2?2:1):0),0);
      assert.equal(counts.get(color),5*heads);
    }
  }
}

// Both LOD buffers must recover their original transforms after a pan,
// including after a winter prefix and an entirely empty growth stage.
import {visibility} from './visibility.js';
import {Mat4,Vec3,BoundingBox} from 'playcanvas';
const eye=new Vec3(),camera={
  camera:{fov:34,nearClip:.025,farClip:48,horizontalFov:true},
  getPosition:()=>eye,getWorldTransform:()=>new Mat4().setTranslate(eye.x,eye.y,eye.z)
};
let render;
const visible=visibility({on(event,fn){assert.equal(event,'prerender');render=fn;}},camera,
  {clientWidth:390,clientHeight:540});
const transforms=new Float32Array(48);
for(const [i,x,z] of [[0,0,-2],[1,0,-6],[2,10,-2]])
  transforms.set(new Mat4().setTranslate(x,0,z).data,i*16);
const target=()=>({data:new Float32Array(48),upload(n){this.count=n;}});
const normal=target(),close=target();
const refresh=visible.group({aabb:new BoundingBox()},transforms,normal,close);
function expect(x,n,far,near,first){
  eye.x=x;visible.move();
  if(n!==null)refresh(n);
  render();
  assert.deepEqual([normal.count,close.count],[far,near]);
  if(near)assert.equal(close.data[12],first);
}
expect(0,3,1,1,0);
expect(10,null,0,1,10);
expect(10,1,0,0);
expect(0,null,0,1,0);
expect(0,0,0,0);
expect(0,3,1,1,0);
