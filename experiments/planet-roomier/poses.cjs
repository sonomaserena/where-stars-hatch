// photographs of the astronaut turning a slow somersault, and playing
const fs=require('fs'),path=require('path'),http=require('http'),{chromium}=require('playwright');
const GAME='/home/claude/where-stars-hatch/game',SH=GAME+'/../assets/sky/shapes',SK=GAME+'/../assets/sky/garden',PBR=GAME+'/../assets/textures/pbr';
let src=fs.readFileSync(GAME+'/tools/faraway-photos.js','utf8');
src+=`
window.poses = async (n, ax) => { const plan={big:'jupiter',small:['mars','venus'],asleep:false,passing:'nothing',opens:false,mood:'easy',sky:'sky-fire-water'};
 const names=['far-sewn',plan.sky,'far-home-winter','far-jupiter','far-mars','far-venus','far-moon','far-astronaut','far-stars-easy'];
 const files=Object.fromEntries(await Promise.all(names.map(async n=>[n,await fetchFile(n)])));await set.hang(plan,'winter',[1,true],files);set.look(FAR);set.show(true);set.jump(0);set.live(0,false);const s=set.scene,out=[];
 s.sky.children.forEach(e=>{if(e.render)e.enabled=false});const g=s.groups.find(g=>g.file==='far-astronaut'&&g.index===0);for(const o of s.groups){show(o,false);if(o!==g)for(const e of o.h.children)if(e.render)e.render.enabled=false;}show(g,true);
 const base=g.h.getLocalRotation().clone(),mid=new pc.Vec3(-0.06,-2.72,0.32).mulScalar(g.size),home=g.h.getLocalPosition().clone(),C=base.transformVector(mid).clone().add(home);let c=null;
 for(let i=0;i<n;i++){const q=new pc.Quat().setFromAxisAngle(new pc.Vec3(...ax).normalize(),i*360/n);const Q=new pc.Quat().mul2(q,base);g.h.setLocalRotation(Q);const o=Q.transformVector(mid);g.h.setLocalPosition(C.x-o.x,C.y-o.y,C.z-o.z);const W=new pc.Vec3();g.h.parent.getWorldTransform().transformPoint(C,W);
  const b=box(g);if(!c)c=seen(W.x,W.y,W.z);const R=112,r=[Math.round(c[0])-R,Math.round(c[1])-R,2*R,2*R];const pic=await cut(r,FINE,FINE/KEEP);out.push({i,box:b,r,c,w:pic.w,h:pic.h,px:b64(pic.px)});}
 return out;};`;
fs.writeFileSync(GAME+'/tools/_poses.js',src);
(async()=>{const code=require(GAME+'/node_modules/esbuild').buildSync({entryPoints:[GAME+'/tools/_poses.js'],bundle:true,format:'iife',write:false,define:{HOST:'true'}}).outputFiles[0].text;fs.unlinkSync(GAME+'/tools/_poses.js');
const find=k=>k.startsWith('far-')?path.join(SH,k.slice(4)+'.bin'):k.startsWith('sky-')?path.join(SK,k+'.webp'):path.join(PBR,k.replace('cloth-','')+'.jpg');
const srv=http.createServer((q,r)=>{if(q.url==='/'){r.writeHead(200,{'content-type':'text/html'});return r.end('<body style="margin:0"><script src="/code.js"></script>')}if(q.url==='/code.js')return r.end(code);try{r.end(fs.readFileSync(find(decodeURIComponent(q.url.slice(6)))))}catch(e){console.error('no',q.url);r.end()}});await new Promise(r=>srv.listen(0,r));
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage();p.on('pageerror',e=>console.error('PE',e.stack.slice(0,500)));p.setDefaultTimeout(0);
await p.goto('http://localhost:'+srv.address().port+'/');await p.waitForFunction(()=>window.STATE==='ready');
const [n,name,...ax]=process.argv.slice(2);const got=await p.evaluate(([n,a])=>window.poses(n,a),[+n,ax.map(Number)]);
for(const o of got){fs.writeFileSync('/tmp/ast/'+name+'-'+o.i+'.rgba',Buffer.from(o.px,'base64'));console.log(o.i,o.box.join(),o.r.join(),o.c.map(x=>x.toFixed(1)).join(),o.w,o.h)}await b.close();srv.close()})().catch(e=>{console.error(e);process.exit(1)});
