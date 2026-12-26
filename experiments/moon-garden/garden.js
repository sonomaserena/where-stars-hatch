import {pose,child} from './studio.js';

const {sin,cos,PI,pow,abs}=Math, rad=PI/180;
export const size={doll:1.7,hatchling:.6,rim:1.8,wall:.18,height:.4,outer:2.15,apron:1.2,
  middle:.45,proud:.05,bench:1.3,seat:.6,crest:1.12,plant:1.29};
const D=size,soil=D.height-.06,inside=D.rim-D.wall,rail=D.rim-D.wall/2,rear=D.rim+.17;
const ring=(a,r,y)=>pose(r*cos(a*rad),y,r*sin(a*rad),0,-a);
const dyeBook=['#E87E84','#A98AD1','#F4BE46','#82A9DC','#EE9868','#F4E6CE'];
// Sample planting days. Both branches inherit the same immutable dye.
const plant=(angle,moonSign)=>Object.freeze({angle,moonSign,color:dyeBook[moonSign%6]});
export const plots=[2,5,0,9,4,7,6,1,8,3,10,11].map((sign,i)=>plant(i*30,sign));
export const fills=[
  Array(12).fill(0),
  [0,0,3,0,0,1,0,2,0,0,3,0],
  [0,4,0,2,0,5,4,3,0,5,0,4],
  [4,5,4,4,5,4,5,4,5,4,4,5]
];
export const anchors={
  kneel:plots.map(({angle})=>ring(angle,D.outer+.28,0)),
  sit:[0,-.31,.31].map(z=>ring(z/rail/rad,rail+.06,D.seat)),
  swing:[0,-.31,.31].map(z=>ring(z/rail/rad,inside-.1,D.height+.03)),
  hatchling:pose(0,soil+D.proud,0),
  tiptoe:plots.map(({angle})=>[D.middle,inside].map(r=>ring(angle+15,r,soil+.035)))
};

export function garden({surface,dye,batch,felt}) {
  let seed=51;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  const soft=(x,n)=>Math.sign(x)*pow(abs(x),n);
  function puff(rows=8,cols=12,shape=(x,y,z)=>[x,y,z],power=1) {
    return surface(rows,cols,(u,v)=>{
      const a=(u-.5)*PI,b=v*2*PI,r=soft(cos(a),power);
      return shape(r*cos(b),soft(sin(a),power),r*sin(b));
    });
  }
  const ball=puff(7,10),small=puff(4,6),blade=puff(3,4);
  // Round the edges in section before bending the whole plank round the bed.
  function plank(depth,h,width,radius,bevel=.012,taper=0) {
    return surface(7,32,(u,v)=>{
      const i=Math.round(u*7),b=bevel;
      const y=[0,0,b*.3,b,h-b,h-b*.3,h,h][i];
      const inset=[b,b,b*.3,0,0,b*.3,b,b][i];
      const a=v*PI*2,k=(i===0||i===7)?.001:1-taper*(1-y/h);
      const x=k*soft(cos(a),.19)*(depth/2-inset),z=k*soft(sin(a),.55)*(width/2-inset);
      return radius?[(radius+x)*cos(z/radius),y,(radius+x)*sin(z/radius),z*2,y+x]:
        [x,y,z,z*3,y+x];
    });
  }
  const wood=dye('#997558','WOOD_PAINTED'),peg=dye('#805135','WOOD_PAINTED');
  const green=dye('#8F825E','WOOD_PAINTED'),gold=dye('#F3980E'),snow=dye('#fff7ed');
  const moss=dye('#906F11','MOSS_TERRAIN'),rock=dye('#90705E','STONE_COBBLE');
  const earth=dye('#7D4A2F','STONE_COBBLE',3),grass=dye('#98ad57','MOSS_TERRAIN',4);
  const batches=[],winter=[],moving=[],scale=[];
  function add(mesh,mat,n,list=batches,shadow=true){
    const draw=batch(mesh,mat,n,shadow);list.push(draw);return draw;
  }
  const disc=(r,h,wave=0)=>puff(12,48,(x,y,z)=>{
    const k=r*(1+wave*sin(8*x+2*z)*cos(7*z));
    return [k*x,h*y,k*z,x*r,z*r];
  },.16);
  add(disc(D.middle,D.proud+.026,.022),dye('#F0BCA1','STONE_COBBLE',2),1)(pose(0,soil-.026));
  add(disc(D.middle,.026,.024),snow,1,winter)(pose(0,soil+D.proud+.014));
  add(surface(30,96,(u,v)=>{
    const a=2*PI*v,r=(inside+.03)*(1-u),x=r*cos(a),z=r*sin(a);
    return [x,soil+.005*sin(x*17)*cos(z*12),z,x,z];
  }),earth,1)(pose());
  const crumbs=add(blade,earth,520,batches,false),dust=add(small,snow,120,winter,false);
  for(let i=0;i<520;i++){
    const a=rand()*360,r=.47+rand()*(inside-.49),s=.008+rand()*.026;
    crumbs(child(ring(a,r,soil-.005),0,0,0,0,0,0,s,s*.58,s*.8));
    if(i<120)dust(child(ring(a,r,soil+.004),0,0,0,0,0,0,s*1.8,.01,s));
  }
  rock.setParameter?.('uMottle',.92);
  earth.setParameter?.('uMottle',.85);
  const arc=rail*PI/6-.008;
  const rim=add(plank(D.wall,D.height,arc,rail,.018),wood,12);
  const cap=add(plank(D.wall,.043,arc,rail,.02),snow,12,winter);
  const dowel=add(puff(6,10,undefined,.45),peg,24);
  const cord=add(surface(10,72,(u,v)=>{
    const a=u*PI*2,r=.022+.0035*sin(a*3-v*PI*34);
    return [D.middle-.08+v*(inside-D.middle+.095),r*cos(a),r*sin(a),v,u*.24];
  }),dye('#A29864','YARN_BRAID',2),12);
  for(const {angle:a} of plots){
    rim(ring(a,0,0));cap(ring(a,0,D.height-.009));
    for(const s of [-1,1])dowel(child(ring(a+s*12,rail,D.height),0,0,0,0,0,0,.032,.017,.032));
    cord(ring(a+15,0,soil+.015));
  }
  const cobble=puff(10,14,(x,y,z)=>{
    const k=1+.053*sin(5*z+2*x)*cos(4*y+x);
    return [x*k,y*k,z*k];
  },.69);
  const stones=add(cobble,rock,22),flats=add(disc(.19,.102),rock,2);
  const patches=add(ball,moss,120),frost=add(ball,snow,24,winter);
  const footAngle=13.8;
  for(let i=0;i<24;i++){
    const flat=i===1||i===23,a=flat?(i===1?1:-1)*footAngle:i*15;
    const h=flat?.102:.119+.056*rand(),w=(D.outer-D.rim)/2+.014;
    const p=ring(a,rear,h-.014);
    if(flat)flats(child(p,0,0,0,0,0,0,1,1,1.34));
    else stones(child(p,0,0,0,0,rand()*20-10,0,w,h,.248+.037*rand()));
    const side=rand()-.5;
    if(!flat)for(let j=0;j<5;j++){
      const z=side*.2+(rand()-.5)*.16,x=rand()*.18-.09;
      patches(child(p,x,h*(.94-7*z*z-13*x*x),z,0,rand()*40,0,.076+rand()*.068,.033+rand()*.027,.092));
    }
    frost(child(p,0,h+(flat?0:.036),0,0,0,0,.17,.061,.223));
  }
  const leg=(start,r)=> {
    const draw=add(plank(.098,D.seat-.065-start,.1,0,.009,.22),green,2);
    for(const s of [-1,1])draw(ring(s*(r===rail?9:footAngle),r,start));
  };
  leg(D.height,rail);leg(.19,rear);
  const benchR=(rear+rail)/2;
  for(const r of [benchR-.107,benchR+.107]){
    add(plank(.202,.065,D.bench*r/benchR,r),green,1)(pose(0,D.seat-.065));
    add(plank(.2,.047,D.bench*r/benchR,r,.02),snow,1,winter)(pose(0,D.seat-.005));
  }
  const slat=add(plank(.063,1,.132,0,.012),green,9),wear=add(ball,wood,42);
  const crest=add(ball,snow,9,winter);
  for(let i=-4;i<=4;i++){
    const a=i*.14/rear/rad,h=D.crest-D.seat-.14*(i/4)**2;
    const p=ring(a,rear,D.seat);
    slat(child(p,0,0,0,0,0,0,1,h,1));
    crest(child(p,0,h,0,i*4,0,0,.049,.037,.09));
    for(let j=0;j<4;j++)wear(child(p,-.03,rand()*(h-.08)+.04,(j%2?1:-1)*.053,0,0,0,.003,.012+rand()*.027,.006));
  }
  const emblem=add(ball,gold,6),face=pose(rear-.045,D.seat+.27,0,0,-90);
  for(let i=0;i<5;i++)emblem(child(child(face,0,0,0,0,0,i*72),0,.077,0,0,0,0,.045,.068,.026));
  emblem(child(face,0,0,.024,0,0,0,.047,.047,.03));

  // Meadow with a clear walking circle, a few low stitched tufts and the path to the east.
  add(surface(30,30,(u,v)=>[32*v-16,0,32*u-16,u*24,v*24]),grass,1,batches,false)(pose());
  const tuft=add(blade,grass,1350,batches,false);
  for(let i=0;i<450;i++){
    const p=ring(rand()*360,D.outer+rand()*3.6,0);
    for(let j=-1;j<=1;j++)tuft(child(p,j*.024,.022,0,0,0,-j*36,.016,.028+rand()*.038,.019));
  }
  // The edge of the meadow is beyond the apron. Leave a gap for the path.
  const bank=add(small,grass,230,batches,false);
  const wild=[add(small,dye('#F3DAAA'),230,batches,false),add(small,dye('#C68397'),230,batches,false)];
  for(let i=0;i<230;i++){
    const p=ring(25+rand()*310,D.outer+D.apron+.36+rand()*1.6,0);
    const h=.08+rand()*.22;
    bank(child(p,0,0,0,0,rand()*180,0,.37,h,.3));
    for(let j=0;j<2;j++)wild[j](child(p,rand()*.17-.08,h*.93,rand()*.13,0,0,0,.043,.058,.044));
  }
  const path=add(disc(.32,.05,.07),rock,8);
  for(let i=0;i<8;i++)path(pose(D.outer+D.apron+.36+.5*i,0,1.3*sin(i*.51),0,i*43,0,1,1,1.27));
  const doll=add(ball,dye('#B46354'),7,scale),bunny=add(ball,dye('#F3D6B4'),6,scale);
  const person=ring(220,D.outer+.52,0),rabbit=anchors.hatchling;
  function proxy(draw,p,height,parts){
    const base=child(p,0,0,0,0,0,0,height,height,height);
    for(const [x,y,z,w,h,d] of parts)draw(child(base,x,y,z,0,0,0,w,h,d));
  }
  proxy(doll,person,D.doll,[[0,.82,0,.17,.18,.17],[0,.48,0,.17,.25,.15],
    ...[-1,1].flatMap(s=>[[0,.17,s*.076,.069,.17,.065],[0,.49,s*.18,.055,.16,.05]])]);
  proxy(bunny,rabbit,D.doll*D.hatchling,[[0,.28,0,.23,.28,.22],[0,.61,0,.24,.212,.22],
    ...[-1,1].flatMap(s=>[[0,.86,s*.1,.066,.14,.064],[-.14,.069,s*.15,.14,.069,.09]])]);
  const stars=add(blade,dye('#FFF5C4'),160,batches,false);
  for(let i=0;i<160;i++){
    const r=.015+.033*rand();
    stars(child(ring(360*rand(),12,rand()*8+1),0,0,0,0,0,0,r,r,r));
  }
  const stemDye=dye('#6E7F43'),thread=dye('#C8C67B');
  const mound=add(puff(10,16,(x,y,z)=>[x,y-.32*Math.exp(-22*(x*x+z*z)),z]),earth,12,moving);
  const stalk=add(puff(6,8,undefined,.28),stemDye,36,moving);
  const leaf=add(puff(7,10,(x,y,z)=>[x*(1-.21*y),y,z]),stemDye,48,moving);
  const vein=add(blade,thread,240,moving,false);
  const petal=puff(8,10,(x,y,z)=>[x*(1+.17*y),y,z>0?z*(1-.23*Math.exp(-24*x*x)):z]);
  const petals=Object.fromEntries(dyeBook.map(c=>[c,add(petal,dye(c),20,moving)]));
  const button=add(ball,gold,24,moving),stitch=add(small,dye('#FFD573'),144,moving,false);
  const bud=add(puff(10,12,(x,y,z)=>[x*(1-.32*y),y,z]),stemDye,12,moving);
  function flower(p,color,open){
    const draw=petals[color];
    if(open<1){
      const k=1-open;
      bud(child(p,0,0,0,0,0,0,.064*k,.098*k,.064*k));
    }
    for(let j=0;j<5;j++){
      const axis=child(p,0,0,0,0,0,j*72);
      draw(child(axis,0,.099*open,.092*(1-open),77*(1-open)+7,0,0,
        .021+.045*open,.035+.055*open,.021+.023*open));
    }
    if(open>.02){
      button(child(p,0,0,.04*open,0,0,0,.065*open,.065*open,.049*open));
      for(let i=0;i<6;i++)stitch(child(child(p,0,0,0,0,0,60*i),0,.032*open,.081*open,0,0,0,.005*open,.011*open,.005*open));
    }
  }
  function grow(stages,time,age,motion){
    plots.forEach(({angle,color},i)=>{
      const stage=stages[i];
      if(!stage)return;
      const p=ring(angle,D.plant+.049*sin(i*12),soil);
      mound(child(p,0,0,0,0,0,0,.144,.061+(stage===1?.021*Math.exp(-6*age):0),.14));
      if(stage===1)return;
      const sway=motion===1?4*sin(time*1.7+i*2.4):0;
      const root=child(p,0,.024,0,0,-49+angle+10*sin(i*7),sway);
      const t=Math.min(1,age/1.65),open=motion===2?t*t*(3-2*t):stage===3?0:1;
      const fork=stage===5 && motion!==2;
      const h=stage===2?.093:fork?.277:.352+.111*open+.034*sin(i*5);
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
        const arm=child(root,0,h-.015,0,0,0,-s*(s===1?49:35)),len=s===1?.265:.342;
        stalk(child(arm,0,len/2,0,0,0,0,.018,len+.006,.018));
        flower(child(arm,0,len,0,-47,s*9,s*41),color,1);
      }else flower(child(root,0,h,0,-90+open*43,0,i*17),color,open);
    });
    moving.forEach(b=>b.flush());
  }
  [...batches,...winter,...scale].forEach(b=>b.flush());
  function dress(season,show,night){
    stars.show(night);
    const cold=season===3;
    winter.forEach(b=>b.show(cold));
    scale.forEach(b=>b.show(show));
    felt.applyTint(grass,['#98AD57','#ABAA49','#C07C3C','#EBE7F1'][season]);
  }
  return {grow,dress};
}
