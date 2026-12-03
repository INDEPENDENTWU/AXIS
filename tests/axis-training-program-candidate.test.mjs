import test from 'node:test';
import assert from 'node:assert/strict';
import {POSTURE_CONDITIONING as program,nextProgramSession,bindProgramSession,initialTarget} from '../lib/axis-training-program-candidate.mjs';

const keys=[...new Set(program.sessions.flatMap(s=>s.steps.map(x=>x.key)))];
const bindings=Object.fromEntries(keys.map(k=>[k,'object:'+k]));
const resolve=id=>({id});
test('five sessions, four cycles, bounded unique step IDs and repeated treadmill role',()=>{
 assert.equal(program.sessions.length,5);
 assert.equal(program.cycles,4);
 for(const s of program.sessions){
  assert.ok(s.steps.length<=32);
  assert.equal(new Set(s.steps.map(x=>x.id)).size,s.steps.length);
  assert.equal(s.steps.filter(x=>x.key==='treadmill').length,2);
 }
});
test('project next slot without date, duplicate or out-of-order completion inflation',()=>{
 assert.equal(nextProgramSession(program,[]).sessionId,'A');
 assert.deepEqual(nextProgramSession(program,[0,0,1,2,3,4]),{slot:5,cycle:2,sessionIndex:0,sessionId:'A',total:20});
 assert.equal(nextProgramSession(program,[1,2]).slot,0);
 assert.equal(nextProgramSession(program,Array.from({length:20},(_,i)=>i)),null);
 assert.throws(()=>nextProgramSession(program,[20]));
 assert.throws(()=>nextProgramSession(program,[-1]));
});
test('exact Object binding, missing and alias rejection; same object distinct steps',()=>{
 const session=bindProgramSession(program,0,bindings,resolve);
 assert.equal(session.steps.filter(x=>x.objectId==='object:treadmill').length,2);
 assert.throws(()=>bindProgramSession(program,0,{},resolve),/unresolved exact/);
 assert.throws(()=>bindProgramSession(program,0,bindings,()=>({id:'alias'})),/unresolved exact/);
 assert.throws(()=>bindProgramSession(program,20,bindings,resolve));
 assert.ok(Object.isFrozen(session.steps[0].target));
 assert.ok(Object.isFrozen(program.sessions[0].steps));
});
test('first cycle conservative strength target; no mutation or forced weight increases',()=>{
 const step=program.sessions[0].steps.find(s=>s.stage==='strength');
 const initial=initialTarget(step,1);
 assert.equal(initial.sets,2);
 assert.equal(initialTarget(step,2).sets,4);
 assert.deepEqual(initial.trialKg,step.target.trialKg);
 initial.trialKg[0]=999;
 assert.notEqual(step.target.trialKg[0],999);
 assert.throws(()=>initialTarget(step,0));
});
test('preserve hold, per-side and per-hand semantics as intent, not recorded facts',()=>{
 const steps=program.sessions.flatMap(s=>s.steps);
 assert.equal(steps.find(s=>s.key==='plank').mode,'hold');
 assert.equal(steps.find(s=>s.key==='side-plank').target.side,'each');
 assert.equal(steps.find(s=>s.key==='lateral-raise').target.loadBasis,'per-hand');
 assert.equal(steps.find(s=>s.key==='chin-tuck').target.holdSeconds,5);
 assert.equal(steps.find(s=>s.key==='leg-press').target.trialKg,null);
});
