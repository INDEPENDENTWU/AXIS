import test from 'node:test';
import assert from 'node:assert/strict';
import {POSTURE_CONDITIONING as template,initialTarget,programEditableFields,programEditedTarget} from '../lib/axis-training-program-candidate.mjs';
const row=template.sessions[0].steps.find(s=>s.key==='row'),door=template.sessions[0].steps.find(s=>s.key==='doorway-stretch'),chin=template.sessions[0].steps.find(s=>s.key==='chin-tuck');
test('bounded target edits are prospective and never mutate template or change semantics',()=>{
 const t=programEditedTarget(row,1,{sets:1,reps:11,restSeconds:45,trialKg:12.5});
 assert.deepEqual(t,{...initialTarget(row,1),sets:1,reps:[11,11],restSeconds:45,trialKg:[12.5,12.5]});
 assert.equal(initialTarget(row,1).sets,2);
 assert.equal(programEditedTarget(door,1,{seconds:25}).side,'each');
 assert.deepEqual(programEditedTarget(door,1,{}),initialTarget(door,1));
});
test('reject non-finite, unknown, out of range or mode-changing overrides',()=>{
 for(const o of [{sets:3},{sets:0},{reps:Infinity},{trialKg:12.55},{restSeconds:301},{side:'left'},{mode:'timed'}])assert.throws(()=>programEditedTarget(row,1,o));
 assert.throws(()=>programEditedTarget(chin,1,{holdSeconds:6}));
 assert.throws(()=>programEditedTarget(door,1,{trialKg:10}));
 assert.ok(!programEditableFields(chin,1).some(f=>f.key==='trialKg'));
});
