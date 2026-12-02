import test from 'node:test';
import assert from 'node:assert/strict';
import {POSTURE_CONDITIONING as program,initialTarget} from '../lib/axis-training-program-candidate.mjs';
import {axisProgramRecordable} from '../lib/axis-program-execution.mjs';
import {axisContinuityCreateProgram,axisContinuityRecorded,axisContinuityNext,axisContinuityValidate} from '../lib/axis-continuity-run.mjs';
const resolve=id=>({id,type:id==='treadmill'?'cardio':'strength'});
const plan=()=>axisProgramRecordable(program,0,1,resolve,initialTarget);
test('exact known native bindings, first cycle target, duplicate treadmill, omissions',()=>{
 const p=plan();assert.equal(p.steps[0].objectId,'treadmill');assert.equal(p.steps.at(-1).objectId,'treadmill');assert.notEqual(p.steps[0].id,p.steps.at(-1).id);
 assert.equal(p.steps.find(s=>s.kind==='strength').target.sets,2);
 assert.ok(p.omitted.length);assert.equal(p.steps.length+p.omitted.length,program.sessions[0].steps.length);
 assert.equal(axisProgramRecordable(program,1,1,resolve,initialTarget).steps.some(s=>s.objectId==='plank'),false);
 const missing=axisProgramRecordable(program,0,1,id=>id==='seated-row'?{id:'row',type:'strength'}:resolve(id),initialTarget);
 assert.ok(!missing.steps.some(s=>s.objectId==='seated-row'));
});
test('program run uses existing state and exact step evidence, fails closed on alias or replay',()=>{
 const p=plan(),run=axisContinuityCreateProgram({id:'r',program:p,now:1});
 assert.equal(run.mode,'program');assert.ok(run.steps.length>5);
 const e={id:'e',kind:'cardio',equipmentId:'treadmill',playThis:{actualDurationMinutes:5,continuity:{runId:'r',stepIndex:0,program:{programId:p.programId,sessionId:p.sessionId,cycle:p.cycle,stepId:p.steps[0].id,scope:'recordable-part'}}}};
 assert.throws(()=>axisContinuityRecorded(run,{...e,playThis:{...e.playThis,continuity:{runId:'r',stepIndex:0}}}));
 const next=axisContinuityNext(axisContinuityRecorded(run,e));
 assert.equal(next.index,1);assert.throws(()=>axisContinuityRecorded(next,e));
 assert.throws(()=>axisContinuityValidate({...run,steps:run.steps.slice(1)}));
});
