import test from 'node:test';
import assert from 'node:assert/strict';
import { routeFounder,chooseNext } from './founder-flow.mjs';
const pin='a'.repeat(40);
const hash='b'.repeat(64);
const art = {id:'art',label:'Grass sheets',scope:'art',active:true,visible:true,targets:[
  {id:'G01',label:'Meadow Grass',revision:hash},{id:'G02',label:'Tall Wild Grass',revision:'c'.repeat(64)},
  {id:'G03',label:'Golden Seedgrass',revision:'d'.repeat(64)}]};
const plan={id:'plan',label:'Reed plans',scope:'plan',active:true,visible:true,targets:[{id:'G04',revision:pin}]};
const jobs=[{id:'G04',plan:pin,stage:'inspect',candidate:hash,bytesVerified:true,authorized:true,reconciled:true}];
const r=(text,opts={},state={reviews:[art]})=>routeFounder({text,...opts},state);
test('Approved on the grass cards registers all exact images and no plan',()=>{
 assert.deepEqual(r('Approved 🤗',{replyTo:'art'},{reviews:[plan,art]}),{action:'register-exact',targets:art.targets});
});
test('one current card needs no ID or repeated approval',()=>assert.equal(r('Approved.').action,'register-exact'));
test('plan approval cannot register artwork',()=>assert.equal(r('Approved',{replyTo:'plan'},{reviews:[art,plan]}).action,'record-plan-approval'));
test('stale decision and unknown reply cannot select a newer batch',()=>{
 assert.equal(r('Approved',{replyTo:'art'},{reviews:[plan,{...art,active:false,alreadyRecorded:true}]}).text,'Already saved.');
 assert.equal(r('Approved',{replyTo:'missing'},{reviews:[plan]}).action,'recover-reply');
});
test('ambiguous approval asks one short question, not to reconstruct status',()=>{
 assert.deepEqual(r('Approved',{},{reviews:[art,plan]}).options,['Grass sheets','Reed plans']);
});
test('Redo this one touches only the selected sheet',()=>{
 assert.deepEqual(r('Redo this one',{replyTo:'art',sheet:'G02'}),{action:'repair-one',targets:[art.targets[1]]});
 assert.equal(r('Redo this one',{replyTo:'art'}).text,'Which one should I redo?');
});
test('What’s next is read-only and identifies the next known work',()=>{
 assert.deepEqual(r('What’s next?',{}, {jobs,reviews:[plan]}),{action:'summary',next:'inspect-existing',id:'G04'});
});
test('Continue recovers a saved image and never renders it again',()=>{
 assert.deepEqual(r('Continue',{},{jobs,reviews:[art]}),{action:'inspect-existing',id:'G04'});
});
test('Continue skips unresolved provider action and resumes independent work',()=>{
 const uncertain={id:'G00',plan:pin,stage:'render',planApproved:true,authorized:true,reconciled:true,attemptsLeft:2};
 assert.equal(chooseNext({jobs:[uncertain,...jobs]}).id,'G04');
 assert.notEqual(chooseNext({jobs:[uncertain]}).action,'render-next');
});
test('holds, active writers and overall pause survive interruption',()=>{
 assert.equal(r('Continue',{},{paused:true,jobs}).action,'paused');
 assert.equal(chooseNext({jobs:[{...jobs[0],held:true},{...jobs[0],activeWriter:true}],reviews:[]}).action,'wait');
});
test('art review asks one decision and takes the attachments first',()=>{
 assert.deepEqual(chooseNext({reviews:[art]}),{action:'show-review',id:'art',attachmentsFirst:true,text:'Keep these as concept art?'});
});
test('interrupted closeout registers only the exact already accepted candidate',()=>{
 const job={...jobs[0],stage:'register',founderAccepted:hash};
 assert.equal(chooseNext({jobs:[job]}).action,'register-exact');
 assert.equal(chooseNext({jobs:[{...job,founderAccepted:'c'.repeat(64)}]}).action,'wait');
});
