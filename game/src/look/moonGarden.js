// What the Moon Garden is made of (LM-01, D-144): the bed Serena approved on her phone in the look-dev room, shape for shape and cloth for cloth, from
// experiments/lookdev-room/moon-garden at c8c8f43 on lookdev-pbr. The room's own ground, hedge, path, stars and size dolls stayed there, since the garden
// has real ones. Where its plots are is core/moonGarden.js, and standing it on the planet and drawing it is render/moon-garden.js.
import {SIZE,PLOTS,DYE_BOOK as dyeBook,SOIL as soil,INSIDE as inside,RAIL as rail,REAR as rear} from '../core/moonGarden.js';

export const MOON_GARDEN_CLOTHS=['MAT_FELT_BODY','MAT_WOOD_PAINTED','MAT_MOSS_TERRAIN','MAT_YARN_BRAID'];
const {sin,cos,PI,pow,abs}=Math, rad=PI/180;
const D=SIZE,plots=PLOTS;

/** Everything here is written with the engine handed in. */
export function moonGardenKit(pc){
const V=(...p)=>new pc.Vec3(...p);
const pose=(x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1)=>
  new pc.Mat4().setTRS(V(x,y,z),new pc.Quat().setFromEulerAngles(rx,ry,rz),V(sx,sy,sz));
const child=(parent,...args)=>new pc.Mat4().mul2(parent,pose(...args));
const ring=(a,r,y)=>pose(r*cos(a*rad),y,r*sin(a*rad),0,-a);

/** Makes it a piece at a time, so a phone can take a breath between them. It hands back { grow, dress }. */
function* moonGarden({surface,dye,batch,applyTint}) {
  let seed=51;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  const soft=(x,n)=>Math.sign(x)*pow(abs(x),n);
  function puff(rows=8,cols=12,shape=(x,y,z)=>[x,y,z],power=1,fibres=false) {
    return surface(rows,cols,(u,v)=>{
      const a=(u-.5)*PI,b=v*2*PI,r=soft(cos(a),power);
      return shape(r*cos(b),soft(sin(a),power),r*sin(b),u,v);
    },fibres,false,true);
  }
  const blade=puff(2,4);
  // Only the upper dome breaks the surface. Smooth normals meet at the tip.
  const tuft=(shape)=>surface(1,4,(u,v)=>{
    const a=v*PI*2;
    return shape((1-u)*cos(a),u,(1-u)*sin(a),.5+.5*u,v);
  },false,false,'dome');
  // Round the edges in section before bending the whole plank round the bed.
  function plank(depth,h,width,radius,bevel=.012,taper=0,shadow=false) {
    return surface(shadow?3:7,shadow?(radius?8:4):(radius?20:12),(u,v)=>{
      const i=shadow?[0,2,5,7][Math.round(u*3)]:Math.round(u*7),b=bevel;
      const y=[0,0,b*.3,b,h-b,h-b*.3,h,h][i];
      const inset=[b,b,b*.3,0,0,b*.3,b,b][i];
      const a=v*PI*2,k=(i===0||i===7)?.001:1-taper*(1-y/h);
      const x=k*soft(cos(a),.19)*(depth/2-inset),z=k*soft(sin(a),.55)*(width/2-inset);
      const edge=.76+.24*Math.min(1,(width/2-abs(z))*28);
      return radius?[(radius+x)*cos(z/radius),y,(radius+x)*sin(z/radius),z,y+x,edge*(.64+.36*y/h)]:
        [x,y,z,y,z+x,edge];
    });
  }
  const wood=dye('#997558','WOOD_PAINTED'),peg=dye('#805135','WOOD_PAINTED');
  const green=dye('#8F825E','WOOD_PAINTED'),gold=dye('#F3980E'),snow=dye('#fff7ed');
  const moss=dye('#906F11','MOSS_TERRAIN'),rock=dye('#90705E','STONE_COBBLE');
  const earth=dye('#7D4A2F','STONE_COBBLE',3);
  const batches=[],winter=[],moving=[];
  let part='Centre stone';
  function detail(mesh,close){mesh.detail=close;return mesh;}
  // too small to see from across the garden, so left out there
  function little(mesh){mesh.little=true;return mesh;}
  function add(mesh,mat,n,list=batches,shadow=true){
    const draw=batch(mesh,mat,n,shadow,list===winter?'Snow caps':part);list.push(draw);return draw;
  }
  const disc=(r,h,wave=0,rows=6,cols=r>.2?24:12)=>puff(rows,cols,(x,y,z,u,v)=>{
    const k=r*(1+wave*sin(8*x+2*z)*cos(7*z));
    return [k*x,h*y,k*z,x*r+.04*y,z*r+.03*y,.7+.30*y];
  },.4);
  add(disc(D.middle,D.proud+.026,.022),dye('#F0BCA1','STONE_COBBLE',2),1)(pose(0,soil-.026));
  add(disc(D.middle,.026,.024),snow,1,winter)(pose(0,soil+D.proud+.014));
  // A mound is a deformation of the soil itself. Cache only nearby vertices
  // and keep the same crumb noise, colour, UVs and normals across its edge.
  yield;
  part='Soil';
  const roots=plots.map(({angle},i)=>ring(angle+1.9*cos(i*7),D.plant+.089*sin(i*11),soil));
  const hills=[],bare=[],frosted=[];
  let frozen=false;
  const bed=surface(54,192,(u,v,index)=>{
    const a=2*PI*v,r=(inside+.03)*(1-u),x=r*cos(a),z=r*sin(a);
    const side=abs(sin(a*6)),contact=Math.min(1,Math.max(0,Math.min(r-D.middle,inside-r))*9);
    const grain=.8+.18*rand();
    const y=soil+.005*sin(x*17)*cos(z*12)+.009*(rand()-.5);
    const plot=Math.round(v*12)%12,center=roots[plot].data;
    const d2=((x-center[12])**2+(z-center[14])**2)/.193**2;
    if(d2<1)hills.push({index,plot,y,rise:(1-d2)**3,dimple:.022*Math.exp(-27*d2)});
    const shade=grain*(.45+.55*contact)*(.54+.46*Math.min(1,side*3));
    // Catch a little frost on the existing soil grain at the rim and cord seams.
    const edge=Math.min(abs(inside-r),r*side/6);
    const ice=grain*grain*Math.exp(-edge*edge/.005);
    bare.push(shade,shade,shade,1);
    frosted.push(shade+.14*ice,shade+.42*ice,shade+.96*ice,1);
    return [x,y,z,x,z,shade];
  },false,true);
  add(bed,earth,1,batches,false)(pose());
  const crumbs=add(little(tuft((x,y,z)=>[x,y,z])),earth,520,batches,false);
  for(let i=0;i<520;i++){
    const a=rand()*360,r=.47+rand()*(inside-.49),s=.008+rand()*.026;
    crumbs(child(ring(a,r,soil-.005),0,0,0,0,0,0,s,s*.58,s*.8));
  }
  rock.setParameter?.('uMottle',.92);
  earth.setParameter?.('uMottle',.85);
  yield;
  part='Rim and dowels';
  const arc=rail*PI/6-.008;
  const rim=add(plank(D.wall,D.height,arc,rail,.018),wood,12,batches,
    plank(D.wall,D.height,arc,rail,.018,0,true));
  const cap=add(plank(D.wall,.043,arc,rail,.02),snow,12,winter,
    plank(D.wall,.043,arc,rail,.02,0,true));
  const dowel=add(detail(puff(4,8,undefined,.45),puff(6,12,undefined,.45)),peg,24,batches,false);
  yield;
  part='Cords';
  const rope=(u,v)=>{
    const a=(u-.5)*PI*1.5,r=.027+.0045*sin(a*3-v*PI*28);
    return [D.middle-.08+v*(inside-D.middle+.095),r*cos(a)-.039*Math.max(0,1-v*9),r*sin(a),v,u*.18,.82+.18*sin(a*3-v*PI*28)];
  };
  const cord=add(detail(surface(5,23,rope),surface(6,38,rope)),dye('#A29864','YARN_BRAID',2),12,batches,false);
  for(const {angle:a} of plots){
    rim(ring(a,0,0));cap(ring(a,0,D.height-.009));
    for(const s of [-1,1])dowel(child(ring(a+s*12,rail,D.height),0,0,0,0,0,0,.032,.017,.032));
    cord(ring(a+15,0,soil+.015));
  }
  // Each moss crown follows its stone. Break its hem into scallops
  // and sprout tiny loops along its silhouette.
  yield;
  part='Fieldstones';
  const stoneShape=(x,y,z,u,v)=>{
    const k=1+.065*sin(5*z+2*x)*cos(4*y+x)+.024*sin(10*z-9*y);
    return [x*k,y*k,z*k,u*.52,v,.66+.27*y+.09*cos(7*x+4*z)];
  };
  const cobble=detail(puff(6,12,stoneShape,.74),puff(9,16,stoneShape,.74));
  const stones=add(cobble,rock,22,batches,puff(4,8,stoneShape,.74)),flats=add(disc(.19,.102),rock,2);
  yield;
  part='Moss';
  const crownShape=(u,v)=>{
    const a=v*PI*2,r=(1-u)*(.84+.085*cos(a*5)+.061*sin(a*9));
    const x=r*cos(a),z=r*sin(a),y=pow(1-pow(r,2/.74),.37);
    const fleck=sin(13*x+7*z)*cos(17*z-3*x);
    return [x,y+.083+.041*fleck-.27*pow(1-u,17),z,x*.15,z*.15,
      (.73+.21*fleck+.17*cos(7*x))*(.38+.62*Math.min(1,u*6))];
  };
  const blanket=add(detail(surface(4,16,crownShape),surface(8,24,crownShape)),moss,22,batches,false);
  const loop=(x,y,z,u,v)=>[x,y,z,.03*u,.07*v,.71+.29*y];
  const fuzz=add(little(detail(tuft(loop),puff(3,4,loop))),moss,2200,batches,false),frost=add(detail(puff(6,12),puff(8,12)),snow,24,winter,puff(3,8));
  const footAngle=13.8;
  for(let i=0;i<24;i++){
    const flat=i===1||i===23,a=flat?(i===1?1:-1)*footAngle:i*15;
    const h=flat?.102:.127+.052*rand(),w=(D.outer-D.rim)/2+.014;
    const p=ring(a,rear,h-.014);
    if(flat)flats(child(p,0,0,0,0,0,0,1,1,1.34));
    else {
      const stone=child(p,0,0,0,0,rand()*24-12,0,w,h,.244+.042*rand());
      stones(stone);
      const reach=.86+rand()*.21;
      const patch=child(stone,0,0,0,rand()*24-12,rand()*360,rand()*24-12,reach,1,reach);
      blanket(patch);
      for(let j=0;j<96;j++){
        const a=2*PI*rand(),r=Math.sqrt(rand())*(.8+.085*cos(a*5)+.061*sin(a*9));
        const x=r*cos(a),z=r*sin(a);
        const y=pow(1-pow(r,2/.74),.37)+.079+.041*sin(13*x+7*z)*cos(17*z-3*x);
        const k=.035+.051*rand();
        fuzz(child(patch,x,y,z,rand()*35,rand()*360,rand()*32,k,k*1.21,k*.86));
      }
    }
    frost(child(p,0,h+(flat?0:.034),0,0,0,0,.181,.083,.228));
  }
  yield;
  part='Bench';
  const leg=(start,r)=> {
    const draw=add(plank(.098,D.seat-.065-start,.1,0,.009,.22),green,2,batches,plank(.098,D.seat-.065-start,.1,0,.009,.22,true));
    for(const s of [-1,1])draw(ring(s*(r===rail?9:footAngle),r,start));
  };
  leg(D.height,rail);leg(.19,rear);
  const benchR=(rear+rail)/2;
  for(const r of [benchR-.107,benchR+.107]){
    add(plank(.202,.065,D.bench*r/benchR,r),green,1)(pose(0,D.seat-.065));
    add(plank(.2,.047,D.bench*r/benchR,r,.02),snow,1,winter)(pose(0,D.seat-.005));
  }
  // Round the back as one arch, leaving the saw cuts open.
  const slat=add(plank(.063,1,.132,0,.012),green,9,batches,plank(.063,1,.132,0,.012,0,true)),wear=add(little(puff(2,4)),wood,36,batches,false);
  const crown=(u,v,snowy)=>{
    const z=(u-.5)*1.29,a=-v*2*PI;
    const y=D.crest-.157*(z/.645)**2;
    const r=rear+soft(cos(a),.58)*(snowy?.055:.046);
    return [r*cos(z/rear),y+(snowy?.038:0)+soft(sin(a),.58)*.032,r*sin(z/rear),z,.06*v];
  };
  add(surface(32,12,(u,v)=>crown(u,v,false)),wood,1)(pose());
  add(surface(32,12,(u,v)=>crown(u,v,true)),snow,1,winter)(pose());

  for(let i=-4;i<=4;i++){
    const a=i*.14/rear/rad,h=D.crest-D.seat-.12*(i/4)**2;
    const p=ring(a,rear,D.seat);
    slat(child(p,0,0,0,0,0,0,1,h,1));

    for(let j=0;j<4;j++)wear(child(p,-.03,rand()*(h-.08)+.04,(j%2?1:-1)*.053,0,0,0,.003,.012+rand()*.027,.006));
  }
  const emblem=add(puff(6,12),gold,6,batches,false),face=pose(rear-.045,D.seat+.27,0,0,-90);
  for(let i=0;i<5;i++)emblem(child(child(face,0,0,0,0,0,i*72),0,.077,0,0,0,0,.045,.068,.026));
  emblem(child(face,0,0,.024,0,0,0,.047,.047,.03));

  const stemDye=dye('#6E7F43'),thread=dye('#C8C67B');
  let lastBed='';
  yield;
  part='Stems';
  const stalk=add(puff(3,7,undefined,.28),stemDye,36,moving);
  yield;
  part='Leaves';
  const leafShape=(x,y,z,u,v)=>[x*(1-.24*y),y,z+.31*x*x,u*.27,v*.37,.81+.19*y];
  const leaf=add(detail(puff(4,8,leafShape),puff(6,10,leafShape)),stemDye,48,moving,false);
  const vein=add(little(blade),thread,240,moving,false);
  // Cup the tips toward the light. A pinched fold runs from the
  // gathered root into the petal, fading out before its round end.
  yield;
  part='Flowers';
  const petal=(fold,rows,cols,fibres=true)=>puff(rows,cols,(x,y,z,u,v)=>{
    const crease=Math.exp(-32*x*x)*Math.max(0,z)*(.85-.53*y);
    const edge=1+.035*sin(9*x+y*3)+.024*cos(7*y+z);
    return [x*(1+.23*y)*edge,y+.027*sin(5*x)*z,
      z-.42*fold*crease+.32*y*y+.14*x*x,u*.29,v*.58,
      (.84+.17*y-.26*fold*crease+.04*sin(11*y+7*z))];
  },.88,fibres);
  const wool=fold=>detail(petal(fold,5,10),petal(fold,9,16));
  const plush=wool(1),ivory=wool(.37);
  // Opaque wool casts the same silhouette in every dye. One sun-only
  // batch follows the same transforms as all six visible petal colours.
  const silhouette=add(petal(.65,3,6,false),gold,120,moving,'only');
  const petals=Object.fromEntries(dyeBook.map(c=>[c,add(c==='#F4E6CE'?ivory:plush,dye(c),120,moving,false)]));
  const buttonShape=(x,y,z,u,v)=>[x,y,z+.05*cos(x*11)*cos(y*12),u*.22,v*.33,.85+.15*z];
  const button=add(detail(puff(4,8,buttonShape),puff(7,12,buttonShape)),gold,24,moving,false);
  const stitch=add(little(puff(2,4)),dye('#FFD573'),384,moving,false);
  const bud=add(puff(5,10,(x,y,z)=>[x*(1-.32*y),y,z]),stemDye,24,moving);
  function flower(p,color,open){
    const draw=petals[color];
    if(open<1){
      const k=1-open;
      bud(child(p,0,0,0,0,0,0,.064*k,.098*k,.064*k));
    }
    for(let j=0;j<5;j++){
      const axis=child(p,0,0,0,0,0,j*72+2*sin(j*4));
      const transform=child(axis,0,.107*open,.09*(1-open),78*(1-open)+4*cos(j*3),0,0,
        .021+.059*open,.035+(.062+.005*cos(j))*open,.021+.028*open);
      draw(transform);silhouette(transform);
    }
    if(open>.02){
      button(child(p,0,0,.046*open,0,0,0,.072*open,.072*open,.052*open));
      for(let i=0;i<16;i++){
        const d=Math.sqrt(i/16)*.061;
        stitch(child(child(p,0,0,0,0,0,137.5*i),0,d*open,
          (.046+.052*Math.sqrt(1-(d/.072)**2))*open,-25,0,23,.004*open,.009*open,.004*open));
      }
    }
  }
  /** stages: 0 to 5, plot by plot. ages: seconds since each was planted or began to open. opening: which are opening now. sway: 0 still, 1 a little air */
  function grow(stages,time,ages,opening,sway,dyes){
    const settle=stages.map((s,i)=>s===1&&ages[i]<1?.021*Math.exp(-6*ages[i]):0);
    const now=stages.join()+'|'+settle.join();
    if(lastBed!==now){
      bed.reshape(hills,h=>{
        const stage=stages[h.plot];
        if(!stage)return h.y;
        return h.y+(stage===1?(.055+settle[h.plot])*h.rise-h.dimple:.042*h.rise);
      });
      lastBed=now;
    }
    plots.forEach(({angle,color},i)=>{
      color=dyes?.[i]??color;
      const stage=stages[i];
      if(!stage)return;
      const p=roots[i];
      if(stage===1)return;
      const root=child(p,0,.024,0,0,-58+angle+22*sin(i*7),sway*4*sin(time*1.7+i*2.4));
      const t=Math.min(1,ages[i]/1.65),open=opening[i]?t*t*(3-2*t):stage===3?0:1;
      const fork=stage===5;
      const h=stage===2?.093:fork?.223+.037*sin(i*4):.29+.089*open+.057*sin(i*5);
      stalk(child(root,0,h/2,0,0,0,0,.022,h/2+.01,.022));
      for(const s of [-1,1])for(let j=0;j<(stage===2?1:2);j++){
        const base=child(root,0,(stage===2?.065:.093+j*.129)+s*.009,0,0,j?30:-12,s*57);
        leaf(child(base,0,.094,0,0,0,0,.059,.111,.029));
        vein(child(base,0,.093,.028,0,0,0,.004,.088,.004));
        for(const side of [-1,1])for(const v of [.078,.122])
          vein(child(base,side*.021,v,.025,0,0,-side*53,.003,.027,.003));
      }
      if(stage===2)return;
      if(fork)for(const s of [-1,1]){
        const angle=s*(s===1?52:34),arm=child(root,0,h-.015,0,0,0,-angle),len=s===1?.263:.367;
        stalk(child(arm,0,len/2,0,0,0,0,.018,len/2+.006,.018));
        const head=child(root,len*sin(angle*rad),h-.015+len*cos(angle*rad),0,-46+s*6,s*9);
        flower(child(head,0,0,0,0,0,i*31+s*17),color,open);
      }else flower(child(child(root,0,h,0,-90+open*(43+6*cos(i*5))),0,0,0,0,0,i*17),color,open);
    });
    moving.forEach(b=>b.flush());
  }
  [...batches,...winter].forEach(b=>b.flush());
  // Winter only adds: the caps go on, and a little frost on the soil. The flowers' own dyes are never touched
  function dress(season,night){
    const cold=season===3;
    winter.forEach(b=>b.show(cold));
    if(cold!==frozen){
      bed.setColors(cold?frosted:bare);
      bed.update();
      frozen=cold;
    }
    const autumn=season===2;
    applyTint(moss,autumn?(night?'#686743':'#827536'):'#906F11');
  }
  dress(0,false);
  return {grow,dress};
}

/** One patch of cloth at a time. point(u,v,index) gives a place, a spot on the cloth, and how much light reaches it. */
function shaper(device){
  // A rectangular patch. The first tangent crossed with the second faces out.
  function surface(rows,cols,point,fibres=false,editable=false,round=false) {
    const p=[],uv=[],idx=[],colors=[],mesh=new pc.Mesh(device);
    for(let i=0;i<=rows;i++) for(let j=0;j<=cols;j++){
      const u=i/rows,v=j/cols,k=p.length/3,l=k+cols+1;
      const [x,y,z,s=u,t=v,shade=1]=point(u,v,k);
      p.push(x,y,z); uv.push(s,t); colors.push(shade,shade,shade,1);
      if(i<rows && j<cols){
        // One triangle per sector at a pole. The other has zero area.
        if(!round||i<rows-1)idx.push(k,l,l+1);
        if(round!==true||i>0)idx.push(k,l+1,k+1);
      }
    }
    const normals=Array.from(pc.calculateNormals(p,idx));
    if(round){
      // Share normals across the UV cut and every copy of each pole.
      const sum=V(),normal=V();
      for(let i=0;i<=rows;i++){
        const k=i*(cols+1),end=k+cols;
        const step=(i===rows||(i===0&&round===true))?1:cols;
        sum.set(0,0,0);
        for(let j=k;j<=end;j+=step){
          sum.add(normal.set(normals[3*j],normals[3*j+1],normals[3*j+2]));
        }
        sum.normalize();
        for(let j=k;j<=end;j+=step){
          normals[j*3]=sum.x;normals[j*3+1]=sum.y;normals[j*3+2]=sum.z;
        }
      }
    }
    // Short wisps share the petal mesh and its instance transform. Follow
    // the surface tangent so the threads catch light along the silhouette.
    if(fibres){
      for(let i=0;i<6;i++){
        const u=.09+.82*((i*.6180339)%1),v=(i*.33497)%1;
        const [x,y,z,s,t]=point(u,v),[a,b,c]=point(u+.023,v+.007*Math.cos(i));
        const k=p.length/3,sign=i%2?1:-1;
        const j=3*(Math.round(u*rows)*(cols+1)+Math.round(v*cols));
        const nx=normals[j],ny=normals[j+1],nz=normals[j+2];
        p.push(x,y,z,x+.014*sign,y+.013,z-.013,
          a+.065*nx,b+.042*ny,c+.065*nz);
        for(let m=0;m<3;m++){
          normals.push(nx,ny,nz);uv.push(s,t);colors.push(1.15,1.12,1.04,1);
        }
        idx.push(k,k+1,k+2,k+2,k+1,k);
      }
    }
    mesh.setPositions(p); mesh.setNormals(normals);
    mesh.setUvs(0,uv); mesh.setUvs(1,uv);mesh.setColors(colors);
    // Keep the original samples and smooth normals around the roots. Skip
    // covered rings under the centre stone and coarsen only the draw grid.
    const draw=[];
    if(editable){
      for(let i=0;i<42;i+=2)for(let j=0;j<cols;j+=2){
        const a=i*(cols+1)+j,b=a+2*(cols+1);
        draw.push(a,b,b+2,a,b+2,a+2);
      }
    }
    mesh.setIndices(editable?draw:idx); mesh.update();
    if(editable)mesh.reshape=(entries,height)=>{
      for(const entry of entries)p[entry.index*3+1]=height(entry);
      mesh.setPositions(p);
      mesh.setNormals(pc.calculateNormals(p,idx));
      mesh.update();
    };
    return mesh;
  }
  return surface;
}

// The diagonal yarn painting from the Nest (ARC-018).
const seeded=s=>()=> (s=s*16807%2147483647)/2147483647, RAD=Math.PI/180;
  const wool = (g, n) => { const r = seeded(31); g.fillStyle = '#e2d6c8'; g.fillRect(0, 0, n, n); g.lineCap = 'round'; for (let i = 0; i < 9000; i++) { const x = r() * n, y = r() * n, l = n * (0.03 + 0.09 * r()), a = (45 + 26 * (r() - 0.5)) * RAD, k = r(); g.strokeStyle = k < 0.42 ? `rgba(120,82,56,${0.14 + 0.30 * r()})` : k < 0.86 ? `rgba(255,240,214,${0.2 + 0.4 * r()})` : `rgba(255,248,226,${0.2 + 0.5 * r()})`; g.lineWidth = n * (0.0010 + 0.0022 * r()); for (const [u, v] of [[0, 0], [n, 0], [-n, 0], [0, n], [0, -n]]) { if (x + u > n * 1.1 || x + u < -n * 0.1 || y + v > n * 1.1 || y + v < -n * 0.1) continue; g.beginPath(); g.moveTo(x + u, y + v); g.lineTo(x + u + Math.cos(a) * l, y + v + Math.sin(a) * l); g.stroke(); } } };

/** The dyes, out of the cottage's own cloths. recipes: { sage, wood, stone, rose }, each [cloth, how the cottage made it]. */
function dyer(device,make,recipes){
  const c=document.createElement('canvas');
  c.width=c.height=1024; wool(c.getContext('2d'),1024);
  const yarn=new pc.Texture(device,{width:1024,height:1024,format:pc.PIXELFORMAT_SRGBA8,anisotropy:4});
  yarn.setSource(c);
  const woven={tile:1.55,paint:{map:yarn,tiling:new pc.Vec2(1.55,1.55)}};
  const painted=document.createElement('canvas');
  painted.width=painted.height=512;
  const g=painted.getContext('2d');
  g.fillStyle='#fff';g.fillRect(0,0,512,512);
  g.globalAlpha=.29;
  g.drawImage(recipes.sage[1].paint.map.getSource(),0,0);
  const sage=new pc.Texture(device,{width:512,height:512,format:pc.PIXELFORMAT_SRGBA8,anisotropy:4});
  sage.setSource(painted);
  return (color,type='FELT_BODY',tile=1)=>{
    const timber=type==='WOOD_PAINTED',stone=type==='STONE_COBBLE',cord=type==='YARN_BRAID';
    const key=timber?(color==='#8F825E'?'sage':'wood'):stone?'stone':type==='FELT_BODY'?'rose':null;
    const [id,opts]=key?recipes[key]:['MAT_'+type,cord?woven:{tile}];
    const m=make(id,{...opts,color,snow:0,vertexColor:true});
    // The garden outside tints some cloths by the season too. These flowers keep their colour, so nothing here takes it.
    m.setParameter('uSeasonTint',[1,1,1]);
    if(color==='#F4E6CE'){
      // The dark rose fibres are much stronger against undyed wool.
      m.diffuseMap=null;
      m.setParameter('uFleck',.46);
      m.setParameter('uGrainTake',1.15);
    }
    if(cord)m.bumpiness=1.25;
    // The paint is cool over the warm, dark wood. Let the cut ends
    // show through without multiplying the entire seat by brown.
    if(key==='sage'){
      m.diffuseMap=sage;
      m.setParameter('uCrevice',.26);
      m.bumpiness=.58;
      m.diffuse.r*=1.03;
      m.diffuse.b*=1.42;
      m.diffuse.g*=1.18;
    }
    if(stone)m.bumpiness*=3.6;
    if(key==='rose')m.bumpiness*=color==='#F4E6CE'?1.55:2.4;
    m.gloss=Math.max(.88,m.folk.roughness)/m.folk.mean;
    // Instanced scales differ along the three axes. Transform normals
    // with the inverse transpose so flattened petals light like cloth.
    const chunks=m.getShaderChunks(pc.SHADERLANGUAGE_GLSL);
    chunks.set('normalVS',`
      mat3 dNormalMatrix;
      vec3 getNormal(){
        dNormalMatrix=transpose(inverse(mat3(dModelMatrix)));
        return normalize(dNormalMatrix * getLocalNormal(vertex_normal));
      }`);
    m.update();
    return m;
  };
}
return {moonGarden,shaper,dyer};
}
