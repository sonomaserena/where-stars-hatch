// Dependency-free preliminary checks; not a full glTF spec or artistic validator.
export function inspectGlb(bytes, decode) {
  const errors=[], warnings=[];
  const fail=m=>({ok:false,errors:[...errors,m],warnings,metrics:{}});
  if (!(bytes instanceof Uint8Array)||bytes.byteLength<20) return fail("Truncated GLB");
  const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  if(v.getUint32(0,true)!==0x46546c67) return fail("Bad GLB magic");
  if(v.getUint32(4,true)!==2) return fail("Unsupported GLB version");
  if(v.getUint32(8,true)!==bytes.length) return fail("Declared length differs from actual length");
  let at=12, doc=null, bin=null, chunks=0;
  while(at<bytes.length){
    if(at+8>bytes.length) return fail("Truncated chunk header");
    const n=v.getUint32(at,true),type=v.getUint32(at+4,true);at+=8;
    if(n%4||at+n>bytes.length) return fail("Invalid chunk length/alignment");
    if(chunks===0&&type!==0x4e4f534a) return fail("First chunk must be JSON");
    if(type===0x4e4f534a){if(doc!==null||chunks!==0)return fail("Duplicate/misplaced JSON chunk");try{doc=JSON.parse(decode(bytes.subarray(at,at+n)))}catch(e){return fail("Invalid GLB JSON: "+e.message)}}
    else if(type===0x004e4942){if(bin!==null||chunks!==1)return fail("Duplicate/misplaced BIN chunk");bin=n;}
    else warnings.push("Unknown chunk type "+type);
    chunks++;at+=n;
  }
  if(!doc||typeof doc!=="object"||Array.isArray(doc)||doc.asset?.version!=="2.0")return fail("Missing glTF 2.0 asset declaration");
  const arrays={};for(const k of ["buffers","bufferViews","accessors","meshes","nodes","skins","animations","materials","images"]){if(doc[k]!==undefined&&!Array.isArray(doc[k]))errors.push(k+" must be an array");arrays[k]=Array.isArray(doc[k])?doc[k]:[];if(arrays[k].some(x=>!x||typeof x!=="object"||Array.isArray(x)))return fail("Invalid "+k+" entry");}
  const {buffers,bufferViews,accessors,meshes,nodes,skins,animations,materials,images}=arrays;
  const index=(x,a)=>Number.isInteger(x)&&x>=0&&x<a.length;
  const nat=x=>Number.isSafeInteger(x)&&x>=0;
  buffers.forEach((b,i)=>{if(!nat(b.byteLength))errors.push("Invalid buffer length "+i);const fallback=(b.extensions?.EXT_meshopt_compression??b.extensions?.KHR_meshopt_compression)?.fallback===true;/* a packed model's placeholder for decompressed data (D-063): no bytes of its own */if(fallback&&i>0&&b.uri===undefined)return;if(b.uri!==undefined)errors.push("External or data-URI buffer not permitted in self-contained GLB "+i);else if(i!==0||bin===null||b.byteLength>bin||bin-b.byteLength>3)errors.push("Missing or inconsistent BIN buffer "+i)});
  bufferViews.forEach((b,i)=>{if(!index(b.buffer,buffers)||!nat(b.byteOffset??0)||!nat(b.byteLength)||(b.byteOffset??0)+b.byteLength>(buffers[b.buffer]?.byteLength??-1))errors.push("Out-of-bounds bufferView "+i)});
  accessors.forEach((a,i)=>{if(!Number.isSafeInteger(a.count)||a.count<=0)errors.push("Invalid accessor count "+i);if(a.bufferView!==undefined&&!index(a.bufferView,bufferViews))errors.push("Invalid accessor bufferView "+i)});
  images.forEach((im,i)=>{if(im.uri!==undefined)errors.push("External or data-URI image not permitted in self-contained GLB "+i);if(!index(im.bufferView,bufferViews))errors.push("Missing image bufferView "+i)});
  let triangles=0;
  meshes.forEach((m,i)=>{if(!Array.isArray(m.primitives)||!m.primitives.length){errors.push("Empty mesh "+i);return}for(const p of m.primitives){if(!p||!index(p.attributes?.POSITION,accessors)){errors.push("Missing POSITION in mesh "+i);continue}if(p.indices!==undefined&&!index(p.indices,accessors)){errors.push("Invalid index accessor in mesh "+i);continue}const n=accessors[p.indices??p.attributes.POSITION].count;if(nat(n)){const mode=p.mode??4;if(mode===4){if(n%3)errors.push("Incomplete triangle primitive in mesh "+i);triangles+=Math.floor(n/3)}else if(mode===5||mode===6)triangles+=Math.max(0,n-2);}}});
  nodes.forEach((n,i)=>{if(n.mesh!==undefined&&!index(n.mesh,meshes))errors.push("Invalid mesh on node "+i);if(n.skin!==undefined&&!index(n.skin,skins))errors.push("Invalid skin on node "+i)});
  skins.forEach((s,i)=>{if(!Array.isArray(s.joints)||!s.joints.length||s.joints.some(j=>!index(j,nodes)))errors.push("Invalid skin joints "+i)});
  if(!meshes.length)errors.push("No meshes");
  return {ok:errors.length===0,errors,warnings,metrics:{bytes:bytes.length,meshes:meshes.length,triangles,nodes:nodes.length,skins:skins.length,animations:animations.length,materials:materials.length,images:images.length}};
}

export function checkRecord(r, stage, evidence) {
  const errors=[];
  const nonempty=x=>typeof x==="string"&&x.trim().length>0;
  if(!r||typeof r!=="object"||Array.isArray(r))return {ok:false,errors:["Record must be an object"]};
  if(!nonempty(r.assetId)||!nonempty(r.sourceRevision)||!nonempty(r.route))errors.push("assetId, sourceRevision and route are required");
  if(!["preflight","geometry","accept"].includes(stage))return {ok:false,errors:["Unknown stage"]};
  const keys=["preflight","geometry","articulation","runtime"];
  const count={preflight:1,geometry:2,accept:4}[stage];
  for(const key of keys.slice(0,count)){
    const gate=r.gates?.[key];
    if(!gate||!["pass","not-applicable"].includes(gate.status)){errors.push(key+": missing, failed or pending");continue}
    if(!nonempty(gate.note))errors.push(key+": missing note");
    if(gate.status==="not-applicable"){
      if(key==="preflight"||key==="geometry"||key==="runtime")errors.push(key+": cannot be not-applicable");
      if(!nonempty(gate.note))errors.push(key+": missing rationale");
    }else{
      if(!Array.isArray(gate.evidence)||!gate.evidence.length)errors.push(key+": evidence required");
      else for(const e of gate.evidence){if(!nonempty(e)||!evidence(e))errors.push(key+": missing or unsafe evidence path "+String(e))}
    }
  }
  if(stage==="accept"){
    for(const key of ["master","runtime"]){const item=r.artifacts?.[key];if(!item||!nonempty(item.path)||!/^[0-9a-f]{64}$/.test(item.sha256??"")||!evidence(item.path,item.sha256))errors.push("Missing or hash-mismatched "+key+" artifact");}
  }
  return {ok:errors.length===0,errors};
}
