// Development only. Resolve the game's locked tools without adding a runtime import.
import {createRequire} from 'node:module';
import {readFileSync, mkdtempSync, copyFileSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {inspectGlb} from './core.mjs';
import {sameBind} from '../../game/src/render/player-outfit.js';

export const game = createRequire(new URL('../../game/package.json', import.meta.url));
const {NodeIO} = game('@gltf-transform/core');
const {ALL_EXTENSIONS} = game('@gltf-transform/extensions');
const {MeshoptDecoder} = game('meshoptimizer');
const assets = new URL('../../assets/', import.meta.url);
export const reference = {
  player: new URL('residents/light/player-bare.glb', assets),
  bear: new URL('hatchlings/hatchling-bear-felt.glb', assets)
};

async function reader() {
  // As in player-outfit.test.js, the bundled decoder is CommonJS.
  const dir = mkdtempSync(tmpdir() + '/rig-');
  try {
    const decoder = ext => new URL('residents/draco/draco_decoder_gltf.' + ext, assets);
    copyFileSync(decoder('js'), dir + '/decoder.cjs');
    const draco = await game(dir + '/decoder.cjs')({wasmBinary: readFileSync(decoder('wasm'))});
    await MeshoptDecoder.ready;
    return new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
      'draco3d.decoder': draco, 'meshopt.decoder': MeshoptDecoder
    });
  } finally { rmSync(dir, {recursive:true, force:true}); }
}
const io = await reader();
export async function decode(bytes) {
  const check = inspectGlb(bytes, b => new TextDecoder('utf8',{fatal:true}).decode(b));
  if (!check.ok) throw Error(check.errors.join(', '));
  // Reject ambiguous parents before the document loader reparents nodes.
  const view = new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  const doc = JSON.parse(new TextDecoder().decode(bytes.subarray(20,20+view.getUint32(12,true))));
  const seen = new Map();
  for (const [parent,n] of (doc.nodes||[]).entries()) for (const child of n.children||[]) {
    if (seen.has(child)) throw Error('multiple parents at node '+child);
    for (let i=parent;i!==undefined;i=seen.get(i)) if (i===child) throw Error("node cycle");
    seen.set(child,parent);
  }
  for (const v of doc.bufferViews||[]) for (const key of Object.keys(v.extensions||{})) {
    if (key!=='EXT_meshopt_compression') throw Error('unsupported bufferView extension '+key);
  }
  return (await io.readBinary(new Uint8Array(bytes))).getRoot();
}

export async function format(bytes) {
  let validator;
  try { validator = game('gltf-validator'); }
  catch { return {unverified:'gltf-validator unavailable'}; }
  const {issues} = await validator.validateBytes(new Uint8Array(bytes), {maxIssues:0});
  const codes = severity => [...new Set(issues.messages.filter(m=>m.severity===severity).map(m=>m.code))];
  return {version:validator.version(), errors:issues.numErrors, warnings:issues.numWarnings,
    first:issues.messages.find(m=>!m.severity), warningCodes:codes(1),
    unsupported:issues.messages.filter(m=>m.code==='UNSUPPORTED_EXTENSION').map(m=>m.pointer)};
}

function requireCheck(ok, reason) { if (!ok) throw Error(reason); }
const rows = a => Array.from({length:a.getCount()}, (_,i)=>a.getElement(i,[]));
const close = (a,b) => a.every((x,i)=>Math.abs(x-b[i])<2e-4);
function affine(m) {
  const [a,b,c,d,e,f,g,h,i,j,k,l,,,,w] = m;
  return m.every(Number.isFinite) && d===0 && h===0 && l===0 && w===1 &&
    Math.abs(a*(f*k-g*j)-e*(b*k-c*j)+i*(b*g-c*f))>1e-12;
}

function skeleton(root) {
  const [skin] = root.listSkins();
  requireCheck(root.listSkins().length===1,'expected one skin');
  const joints = skin.listJoints(), ib = skin.getInverseBindMatrices();
  requireCheck(ib?.getType()==='MAT4' && ib.getComponentType()===5126 &&
    ib.getCount()===joints.length,'inverse bind layout');
  const inverseBindPose = rows(ib).map(data=>({data}));
  const bones = joints.map((n,i)=>{
    const parent = n.getParentNode(), up = joints.indexOf(parent);
    requireCheck(up<i,'joint cycle or forward parent');
    requireCheck(!parent || up>=0 || (i===0 && close(parent.getWorldMatrix(),[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1])),'unexpected joint wrapper');
    requireCheck(affine(n.getMatrix()) && affine(inverseBindPose[i].data) &&
      Math.abs(Math.hypot(...n.getRotation())-1)<2e-4,'invalid bind '+i);
    return {name:n.getName(),up,t:n.getTranslation(),q:n.getRotation(),s:n.getScale()};
  });
  return {bones, inverseBindPose, boneNames:bones.map(b=>b.name)};
}

export function contract(root, ref, family) {
  const a = skeleton(root), b = skeleton(ref);
  requireCheck(new Set(a.boneNames).size===a.bones.length,'duplicate joint');
  requireCheck(a.bones.length===(family==='player'?22:21),'joint count');
  a.bones.forEach(({name,up,t,q,s},i)=>{
    const r = b.bones[i];
    requireCheck(name===r.name && up===r.up,'joint order/hierarchy '+i);
    requireCheck(close(q,r.q) && close(s,r.s) && (family==='bear'||close(t,r.t)),'rest TRS '+name);
    if (family==='bear') {
      // Bear has translation-only rest nodes. A refit must still undo its own rest.
      const xyz = root.listSkins()[0].listJoints()[i].getWorldTranslation();
      const [x,y,z] = xyz;
      requireCheck(close(a.inverseBindPose[i].data,[1,0,0,0,0,1,0,0,0,0,1,0,-x,-y,-z,1]),'Bear bind '+name);
    }
  });
  if (family==='player') requireCheck(sameBind(a,b),'shared bind mismatch');
  const parts = [];
  for (const n of root.listNodes()) for (const p of n.getMesh()?.listPrimitives()||[]) {
    const attrs = p.listSemantics().filter(k=>/^(JOINTS|WEIGHTS)_/.test(k));
    if (!n.getSkin() && !attrs.length) continue;
    const j=p.getAttribute('JOINTS_0'), w=p.getAttribute('WEIGHTS_0'), pos=p.getAttribute('POSITION');
    requireCheck(n.getSkin() && attrs.length===2 && j && w,'expected one four-influence set');
    requireCheck([5121,5123].includes(j.getComponentType()) && !j.getNormalized() &&
      (w.getComponentType()===5126 ? !w.getNormalized() :
        [5121,5123].includes(w.getComponentType()) && w.getNormalized()) &&
      [j,w].every(v=>v.getType()==='VEC4' && v.getCount()===pos.getCount()),'skin attribute layout');
    const J=rows(j), W=rows(w);
    W.forEach((v,i)=>{
      requireCheck(J[i].every(x=>Number.isInteger(x)&&x>=0&&x<a.bones.length),'joint index at '+i);
      requireCheck(v.every(x=>x>=0&&x<=1) && Math.abs(v.reduce((s,x)=>s+x,0)-1)<1e-5,'weights at '+i);
    });
    requireCheck(p.getMode()===4 && pos.getType()==='VEC3','expected triangle surface');
    const V=rows(pos), F=Array.from(p.getIndices()?.getArray() || V.keys());
    requireCheck(V.every(v=>v.every(Number.isFinite)) && F.length && !(F.length%3) &&
      F.every(x=>Number.isInteger(x)&&x>=0&&x<V.length),'invalid surface');
    parts.push({V,F,J,W});
  }
  requireCheck(parts.length,'no skinned surface');
  return {parts,bones:a.bones,ib:a.inverseBindPose.map(m=>m.data)};
}
