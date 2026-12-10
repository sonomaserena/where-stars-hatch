import {readFileSync, realpathSync, statSync} from "node:fs";
import {resolve, relative, isAbsolute, sep} from "node:path";
import {createHash} from "node:crypto";
import {inspectGlb, checkRecord} from "./validators/core.mjs";
function read(p){return readFileSync(p)}
function evidence(root,p,hash){
  try{
    if(isAbsolute(p))return false;
    const target=realpathSync(resolve(root,p)),rel=relative(root,target);
    if(!rel||rel===".."||rel.startsWith(".."+sep)||isAbsolute(rel)||!statSync(target).isFile())return false;
    return !hash||createHash("sha256").update(read(target)).digest("hex")===hash;
  }catch{return false}
}
try{
  const [mode,input,stage,workspace="."]=process.argv.slice(2);
  let result;
  if(mode==="glb"&&input&&!stage)result=inspectGlb(read(input),b=>new TextDecoder("utf-8",{fatal:true}).decode(b));
  else if(mode==="record"&&input&&stage){
    const root=realpathSync(workspace),record=JSON.parse(read(input).toString("utf8"));
    result=checkRecord(record,stage,(p,h)=>evidence(root,p,h));
    if(stage==="accept"&&result.ok){
      const glb=inspectGlb(read(resolve(root,record.artifacts.runtime.path)),b=>new TextDecoder("utf-8",{fatal:true}).decode(b));
      result.runtimeInspection=glb;
      if(!glb.ok){result.ok=false;result.errors.push("Runtime GLB structural check failed")}
    }
  }else throw Error("Usage: node asset-foundry/validate.mjs glb FILE | record RECORD preflight|geometry|accept [WORKSPACE]");
  console.log(JSON.stringify(result,null,2));
  process.exitCode=result.ok?0:1;
}catch(e){console.error(JSON.stringify({ok:false,errors:[e.message]}));process.exitCode=2;}
