// node asset-foundry/rig.mjs player|bear candidate.glb
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {FAMILIES} from '../game/src/core/creatures.js';
import {bearPose} from '../game/src/core/felt-bear.js';

function windows(family, ref) {
  const result = {};
  if (family==='bear') {
    const B = FAMILIES.bear.bones;
    for (const [name,mid] of [['paw',.82],['stretch',2]]) {
      const trail = {};
      const sample = t => bearPose(B,{t,trail,...(name==='paw'?{paw:t}:{stretch:1})});
      for (let i=0;i<mid*60-1;i++) sample(i/60);
      result[name] = [-1,0,1].map(i=>{
        const p=sample(mid+i/60);
        return {turns:p.turns, shifts:p.shifts, spins:p.spins, sizes:{...p.sizes,[B.chest]:p.chest}};
      });
    }
  } else {
    // Replay the accepted player's clips even on candidates without embedded clips.
    for (const [name,mid] of [['Greeting',1],['Plant',1.2]]) {
      const clip=ref.listAnimations().find(c=>c.getName()===name);
      result[name]=[-1,0,1].map(i=>{
        const frame={};
        for (const c of clip.listChannels()) {
          const s=c.getSampler(), times=s.getInput().getArray(), t=mid+i/60;
          if (s.getInterpolation()!=='LINEAR') throw Error('unsupported clip interpolation');
          const end=times.findIndex(x=>x>=t), b=end<0?times.length-1:end, a=Math.max(0,b-1);
          const value=k=>s.getOutput().getElement(k,[]);
          (frame[c.getTargetNode().getName()]??={})[c.getTargetPath()]=
            [value(a),value(b),a===b?0:(t-times[a])/(times[b]-times[a])];
        }
        return frame;
      });
    }
  }
  return result;
}

const [family,path,contacts]=process.argv.slice(2);
const report={family,path,review:'Check silhouette, intentional overlaps, openings, holds and secondary attachments visually.'};
let stage='decode';
try {
  const {reference,format,decode,contract}=await import('./validators/rig.mjs');
  if (!['bear','player'].includes(family)||!path) throw Error('expected player|bear candidate.glb');
  const bytes=readFileSync(path);
  report.sha256=createHash('sha256').update(bytes).digest('hex');
  report.format=await format(bytes);
  const ref=await decode(readFileSync(reference[family])), root=await decode(bytes);
  stage='contract';
  const rig=contract(root,ref,family);
  report.joints=rig.bones.length;
  report.vertices=rig.parts.reduce((n,p)=>n+p.V.length,0);
  stage='poses';
  const frames=windows(family,ref);
  const probes=contacts ? JSON.parse(readFileSync(contacts,"utf8")) : [];
  for (const p of probes) if (!Object.hasOwn(frames,p.pose) || p.vertices?.length!==2 ||
    !p.vertices.every(Number.isInteger) || !Number.isFinite(p.maxGap) || p.maxGap<0) throw Error("invalid contact probe");
  report.probes=probes.length;
  const script=fileURLToPath(new URL('./validators/contacts.py',import.meta.url));
  const run=spawnSync('blender',['-b','--factory-startup','--disable-autoexec','--python-exit-code','1','-P',script],{
    input:JSON.stringify({...rig,frames,probes,family}),encoding:'utf8',timeout:120000
  });
  if (run.status!==0) throw run.error || Error((run.stdout+run.stderr).slice(-600));
  report.poses=JSON.parse(run.stdout.split('RIG_REPORT ')[1].split('\n')[0]);
  process.exitCode=report.format.errors||report.poses.failures.length?1:report.format.unverified?2:0;
} catch (e) {
  if (stage==='contract') report.failure=e.message;
  else report.unverified=stage+': '+e.message;
  if (stage!=='poses') report.skipped=stage==='decode'?'bind, weights, poses':'poses';
  process.exitCode=stage==='contract'||report.format?.errors?1:2;
}
console.log(JSON.stringify(report,null,2));
