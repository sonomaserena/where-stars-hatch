import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, mkdtempSync, writeFileSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {contract, decode, format, reference, game} from '../validators/rig.mjs';

const bear = await decode(readFileSync(reference.bear));
const {NodeIO, Document} = game('@gltf-transform/core');

// Tiny real binary fixture with the family hierarchy and one triangle.
async function fixture(breakIt=()=>{}) {
  const d=new Document(), buf=d.createBuffer(), skin=d.createSkin(), scene=d.createScene();
  const acc=(type,array)=>d.createAccessor().setBuffer(buf).setType(type).setArray(array);
  const source=bear.listSkins()[0], original=source.listJoints();
  const nodes=original.map(n=>d.createNode(n.getName()).setTranslation(n.getTranslation()));
  nodes.forEach((n,i)=>{
    skin.addJoint(n);
    (nodes[original.indexOf(original[i].getParentNode())]||scene).addChild(n);
  });
  const ib=acc('MAT4',source.getInverseBindMatrices().getArray().slice());
  skin.setInverseBindMatrices(ib);
  const j=acc('VEC4',new Uint8Array(12));
  const w=acc('VEC4',new Float32Array([1,0,0,0,1,0,0,0,1,0,0,0]));
  const p=d.createPrimitive().setAttribute('JOINTS_0',j).setAttribute('WEIGHTS_0',w)
    .setAttribute('POSITION',acc('VEC3',new Float32Array([0,0,0,1,0,0,0,1,0])));
  scene.addChild(d.createNode().setMesh(d.createMesh().addPrimitive(p)).setSkin(skin));
  breakIt({ib,j,w,p,nodes});
  return new NodeIO().writeBinary(d);
}

test('family contract and malformed binary cases',async ()=>{
  const check=async change=>contract(await decode(await fixture(change)),bear,'bear');
  await check();
  for (const [change,reason] of [
    [({j})=>j.getArray()[3]=21,/joint index/],
    [({w})=>w.getArray()[0]=.5,/weights/],
    [({w})=>w.getArray()[0]=NaN,/weights/],
    [({ib})=>ib.getArray()[0]=Infinity,/invalid bind/],
    [({ib})=>ib.getArray()[0]=0,/invalid bind/],
    [({ib})=>ib.getArray()[12]=.1,/Bear bind/],
    [({nodes})=>nodes[1].setName('other'),/order/],
    [({nodes})=>nodes[0].addChild(nodes[2]),/hierarchy/],
    [({p,j,w})=>p.setAttribute('JOINTS_1',j).setAttribute('WEIGHTS_1',w),/four-influence/]
  ]) await assert.rejects(check(change),reason);
});

test('D-190 distinguishes valid and malformed bytes',async t=>{
  const good=await format(await fixture());
  if (good.unverified) return t.skip(good.unverified);
  assert.equal(good.errors,0);
  assert.ok((await format(await fixture(({w})=>w.getArray()[0]=.5))).errors>0);
});

function run(family,...args) {
  const cli=fileURLToPath(new URL('../rig.mjs',import.meta.url));
  const {status,stdout,stderr}=spawnSync(process.execPath,[cli,family,fileURLToPath(reference[family]),...args],{encoding:'utf8'});
  const report=JSON.parse(stdout);
  assert.ok(report.poses,stderr+stdout);
  return {status,report};
}

for (const family of ['bear','player']) test(family+' read-only qualification',()=>{
  const {report,status}=run(family);
  assert.equal(report.joints,family==='bear'?21:22);
  assert.deepEqual(report.poses.failures,[]);
  assert.deepEqual(report.poses.warnings,[]);
  assert.ok(report.poses[family==='bear'?'paw':'Plant'].extension>0);
  if (report.format.unverified) return assert.equal(status,2);
  assert.equal(report.format.errors,family==='bear'?0:1);
  if (family==='player') assert.equal(report.format.first.pointer,'/nodes/31/skin');
  assert.equal(status,report.format.errors);
});

test('impossible pair contact fails through adjacent frames',()=>{
  const dir=mkdtempSync(tmpdir()+'/contact-');
  try {
    const file=dir+'/pair.json';
    writeFileSync(file,JSON.stringify([{pose:'paw',vertices:[0,100],maxGap:.001}]));
    const {report,status}=run('bear',file);
    assert.equal(status,1);
    assert.equal(report.poses.failures.length,3);
  } finally { rmSync(dir,{recursive:true,force:true}); }
});

test('EXT_meshopt decodes actual weights and exposes bad sums',async ()=>{
  const {MeshoptEncoder}=game('meshoptimizer');
  const {EXTMeshoptCompression}=game('@gltf-transform/extensions');
  await MeshoptEncoder.ready;
  const io=new NodeIO().registerExtensions([EXTMeshoptCompression])
    .registerDependencies({'meshopt.encoder':MeshoptEncoder});
  const doc=await io.readBinary(await fixture());
  doc.createExtension(EXTMeshoptCompression).setRequired(true)
    .setEncoderOptions({method:EXTMeshoptCompression.EncoderMethod.QUANTIZE});
  const check=async ()=>contract(await decode(await io.writeBinary(doc)),bear,'bear');
  await check();
  doc.getRoot().listMeshes()[0].listPrimitives()[0].getAttribute('WEIGHTS_0').getArray()[0]=.25;
  await assert.rejects(check(),/weights/);
});

test('undecodable input cannot produce a pose pass',()=>{
  const cli=fileURLToPath(new URL('../rig.mjs',import.meta.url));
  const {status,stdout}=spawnSync(process.execPath,[cli,'bear',cli],{encoding:'utf8'});
  const report=JSON.parse(stdout);
  assert.notEqual(status,0);
  assert.match(report.unverified,/decode/);
  assert.match(report.skipped,/weights, poses/);
});
