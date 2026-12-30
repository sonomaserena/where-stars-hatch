import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { cached, finishState, issue } from './check-results.mjs';

test('only a successful exit is passing evidence; timeout, termination and missing binary are unverified', () => {
  assert.equal(issue({ status: 0 }, 'Syntax'), null);
  assert.equal(issue({ status: 1 }, 'Tests').status, 'failed');
  for (const r of [{status:null,error:{code:'ETIMEDOUT'}}, {status:null,signal:'SIGKILL'}, {status:null,error:{code:'ENOENT'}}, {status:null}])
    assert.equal(issue(r,'Check').status,'unverified');
});
test('only an actual pass enters the pass cache; an old done entry is ambiguous', () => {
  assert.equal(cached({done:'a'},'a'), null);
  let { next } = finishState({},'a',{status:'passed'});
  assert.deepEqual(cached(next,'a'),{status:'passed'});
  assert.equal(cached(next,'b'),null);
  const halt = finishState(next,'b',{status:'unverified',message:'timed out'});
  assert.equal(halt.exit,0);
  assert.equal(halt.next.passed,null);
  assert.equal(cached(halt.next,'b').status,'unverified');
  assert.equal(cached(halt.next,'c'),null);
});
test('three repair turns maximum across changes; exhaustion is failed, never passed', () => {
  let state = {};
  for (let i=0;i<3;i++) {
    const x = finishState(state,'work'+i,{status:'failed',message:'failure'});
    assert.equal(x.exit,2);
    state=x.next;
  }
  const last=finishState(state,'work3',{status:'failed',message:'failure'});
  assert.equal(last.exit,0);
  assert.equal(last.next.passed,null);
  assert.equal(cached(last.next,'work3').status,'failed');
  assert.equal(finishState({},'x',{status:'failed',message:'bad'},false).exit,0);
});
test('rare verification-infrastructure edits get an explicit permission prompt without blocking ordinary test edits', () => {
  const {permissions, hooks}=JSON.parse(readFileSync(new URL('../settings.json',import.meta.url)));
  for (const p of ['Edit(/.claude/hooks/**)','Edit(/.claude/settings.json)','Edit(/.github/workflows/verify-harness.yml)','Edit(/.github/workflows/deploy.yml)'])
    assert.ok(permissions.ask.includes(p),p);
  assert.ok(permissions.deny.includes('Bash(git push *--force*)'));
  assert.ok(!permissions.ask.some(r=>/game\/test/.test(r)));
  assert.equal(hooks.Stop[0].hooks[0].timeout,240);
  assert.ok(hooks.Stop[0].hooks[0].args.includes('--stop'));
});

const folder = fileURLToPath(new URL('.',import.meta.url));
function fixture(t, install = true) {
  const temp = mkdtempSync(join(tmpdir(),'wsh-harness-fixture-'));
  t.after(()=>rmSync(temp,{recursive:true,force:true}));
  const root=join(temp,'repo'), marker=join(temp,'ran'), stateDir=join(temp,'state');
  for (const dir of ['.claude/hooks','game/src','game/test']) mkdirSync(join(root,dir),{recursive:true});
  mkdirSync(stateDir);
  if (install) mkdirSync(join(root,'game/node_modules'));
  for(const file of ['check-changes.mjs','check-results.mjs']) copyFileSync(join(folder,file),join(root,'.claude/hooks',file));
  const put=(p,s)=>writeFileSync(join(root,p),s);
  put('.gitignore','game/node_modules/\n');
  put('game/package.json','{"type":"module"}');
  put('game/src/sample.js','export const value=1;\n');
  const check = expected => "import test from 'node:test'; import assert from 'node:assert/strict'; import {appendFileSync} from 'node:fs'; import {value} from '../src/sample.js'; test('sample',()=>{appendFileSync(process.env.WSH_MARKER,'1');assert.equal(value,"+expected+");});\n";
  put('game/test/sample.test.js',check(1));
  const git=(...args)=>execFileSync('git',args,{cwd:root,stdio:'pipe'});
  git('init','-q'); git('add','-A'); git('-c','user.name=fixture','-c','user.email=fixture@example.invalid','commit','-qm','base');
  const env={...process.env,TMPDIR:stateDir,WSH_MARKER:marker};
  const call=(mode)=>spawnSync(process.execPath,[join(root,'.claude/hooks/check-changes.mjs'),...(mode?[mode]:[])],{cwd:root,encoding:'utf8',input:JSON.stringify({session_id:'test-session'}),env,timeout:15000});
  assert.equal(call('--start').status,0);
  const state=()=>JSON.parse(readFileSync(join(stateDir,readdirSync(stateDir).find(p=>p.endsWith('.json'))),'utf8'));
  return {root,env,put,check,call,state,marker,temp};
}

test('real hook blocks a failing focused test, then caches only passing unchanged work', t => {
  const f=fixture(t);
  f.put('game/src/sample.js','export const value=2;\n');
  assert.match(f.call('--list').stdout,/test\/sample\.test\.js/);
  const failure=f.call('--stop');
  assert.equal(failure.status,2,failure.stderr);
  assert.match(failure.stderr,/verification FAILED/);
  assert.equal(f.state().passed,null);
  // Deliberately change the fixture expectation to model an authorized behavior change.
  f.put('game/test/sample.test.js',f.check(2));
  const pass=f.call('--stop');
  assert.equal(pass.status,0,pass.stderr);
  assert.ok(f.state().passed);
  assert.equal(f.state().deferred,null);
  const before=readFileSync(f.marker,'utf8');
  assert.equal(f.call('--stop').status,0);
  assert.equal(readFileSync(f.marker,'utf8'),before,'a second Stop must not rerun passed work');
  f.put('game/src/sample.js','export const value=;\n');
  const syntax=f.call('--stop');
  assert.equal(syntax.status,2);
  assert.match(syntax.stderr,/verification FAILED/);
  assert.equal(f.state().passed,null);
});

test('installation failure is explicitly unverified, repeats warning, and manual check returns failure', t => {
  const f=fixture(t,false);
  const bin=join(f.temp,'bin'); mkdirSync(bin);
  writeFileSync(join(bin,'npm'),'#!/bin/sh\necho unavailable >&2\nexit 1\n',{mode:0o755});
  f.env.PATH=bin+':'+f.env.PATH;
  f.put('game/src/sample.js','export const value=2;\n');
  const blocked=f.call('--stop');
  assert.equal(blocked.status,0);
  assert.match(JSON.parse(blocked.stdout).stopReason,/verification UNVERIFIED/);
  assert.equal(f.state().passed,null);
  assert.equal(f.state().deferred.status,'unverified');
  const repeated=f.call('--stop');
  assert.match(JSON.parse(repeated.stdout).stopReason,/unchanged, not a pass/);
  const manual=f.call();
  assert.equal(manual.status,1);
  assert.match(manual.stderr,/Tests did not run/);
});
