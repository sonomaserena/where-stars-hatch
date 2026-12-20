import { inspectGlb, checkRecord } from "../validators/core.mjs";
function runTests(inspectGlb, checkRecord) {
  let n=0;const check=(condition,label)=>{if(!condition)throw Error("FAIL "+label);n++};
  const encode=s=>Uint8Array.from([...s].map(c=>c.charCodeAt(0)));
  const decode=b=>String.fromCharCode(...b);
  const doc={asset:{version:"2.0"},buffers:[{byteLength:36}],bufferViews:[{buffer:0,byteLength:36}],accessors:[{bufferView:0,count:3,componentType:5126,type:"VEC3"}],meshes:[{primitives:[{attributes:{POSITION:0}}]}]};
  const fixture=d=>{let s=JSON.stringify(d);s=s.padEnd(Math.ceil(s.length/4)*4," ");const data=encode(s),b=new Uint8Array(12+8+data.length+8+36),v=new DataView(b.buffer);[0x46546c67,2,b.length,data.length,0x4e4f534a].forEach((x,i)=>v.setUint32(i*4,x,true));b.set(data,20);v.setUint32(20+data.length,36,true);v.setUint32(24+data.length,0x004e4942,true);return b};
  const good=fixture(doc);check(inspectGlb(good,decode).ok,"valid fixture");check(inspectGlb(good,decode).metrics.triangles===1,"triangle count");
  check(!inspectGlb(good.slice(0,-1),decode).ok,"truncation");const bad=good.slice();bad[0]=0;check(!inspectGlb(bad,decode).ok,"magic");
  check(!inspectGlb(fixture({...doc,bufferViews:[{buffer:0,byteLength:999}]}),decode).ok,"buffer bounds");
  check(!inspectGlb(fixture({...doc,images:[{uri:"outside.png"}]}),decode).ok,"external image");
  const meshopt={EXT_meshopt_compression:{fallback:true}};
  check(inspectGlb(fixture({...doc,buffers:[{byteLength:36},{byteLength:64,extensions:meshopt}]}),decode).ok,"packed model's fallback buffer (D-063)");
  check(!inspectGlb(fixture({...doc,buffers:[{byteLength:36},{byteLength:64}]}),decode).ok,"second buffer without data");  check(!inspectGlb(fixture({...doc,skins:[{joints:[99]}]}),decode).ok,"bad skin");
  check(!inspectGlb(fixture({...doc,meshes:[]}),decode).ok,"empty mesh");
  const pass={status:"pass",note:"reviewed",evidence:["e.json"]},hash="a".repeat(64);
  const record={assetId:"fixture",sourceRevision:"rev",route:"blender",gates:{preflight:pass,geometry:pass,articulation:{status:"not-applicable",note:"static"},runtime:pass},artifacts:{master:{path:"master.blend",sha256:hash},runtime:{path:"out.glb",sha256:hash}}};
  check(checkRecord(record,"accept",()=>true).ok,"complete static record");check(!checkRecord(record,"accept",()=>false).ok,"missing evidence");
  check(!checkRecord({...record,gates:{...record.gates,geometry:{status:"fail"}}},"geometry",()=>true).ok,"failed geometry");
  check(!checkRecord({...record,gates:{...record.gates,runtime:{status:"not-applicable",note:"skip"}}},"accept",()=>true).ok,"runtime cannot skip");
  check(!checkRecord({...record,artifacts:{}},"accept",()=>true).ok,"missing artifacts");
  check(checkRecord({...record,gates:{preflight:pass}},"preflight",()=>true).ok,"incremental gate");
  check(!checkRecord(record,"wrong",()=>true).ok,"unknown stage");
  check(!checkRecord(record,"accept",(p,h)=>!h).ok,"hash mismatch");
  return n;
}
console.log(`PASS ${runTests(inspectGlb, checkRecord)} assertions`);
