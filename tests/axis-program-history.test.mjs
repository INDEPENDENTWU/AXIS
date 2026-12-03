import test from 'node:test';
import assert from 'node:assert/strict';
import {POSTURE_CONDITIONING as template,initialTarget} from '../lib/axis-training-program-candidate.mjs';
import {axisProgramRecordable} from '../lib/axis-program-execution.mjs';
import {axisProgramGuidePlan,GUIDE_SCOPE} from '../lib/axis-program-guide.mjs';
import {axisProgramHistory} from '../lib/axis-program-history.mjs';
function fixture(){
 const p=axisProgramGuidePlan(template,0,1,axisProgramRecordable(template,0,1,id=>({id,type:id==='treadmill'?'cardio':'strength'}),initialTarget),initialTarget);
 const i=p.steps.findIndex(s=>s.key==='doorway-stretch'),s=p.steps[i];
 const entries=[{set:1,side:'left',at:100,elapsedMs:30000,reps:null,seconds:30,weightKg:null,holdSeconds:null}];
 const event={id:'e0',equipmentId:p.steps[0].objectId,kind:'cardio',playThis:{actualDurationMinutes:5,continuity:{runId:'r',stepIndex:0,program:{scope:GUIDE_SCOPE,programId:p.programId,sessionId:p.sessionId,cycle:1,stepId:p.steps[0].id}}}};
 return {id:'s',end:200,events:[event],program:{schema:'axis.program-session.v1',scope:GUIDE_SCOPE,runId:'r',programId:p.programId,sessionId:p.sessionId,cycle:1,plan:p,complete:false,guided:[{index:i,stepId:s.id,complete:false,entries}],facts:[{index:0,eventId:event.id}],skipped:p.steps.map((_,n)=>n).filter(n=>n!==0)}};
}
test('partial guided actuals retain side and seconds; no inferred records',()=>{
 const s=fixture(),h=axisProgramHistory(template,s),row=h.rows.find(r=>r.key==='doorway-stretch');
 assert.equal(h.confirmed,1);assert.equal(h.complete,false);assert.equal(row.status,'partial');assert.deepEqual(row.entries,[{set:1,side:'left',reps:null,seconds:30,weightKg:null,holdSeconds:null}]);
 assert.equal(h.rows.find(r=>r.key==='wall-angel').status,'skipped');
});
test('deleted Encounter and corrupt guide evidence remain missing',()=>{
 const s=fixture();s.events=[];s.program.guided[0].entries[0].side='right';
 const h=axisProgramHistory(template,s);assert.equal(h.rows[0].status,'missing');assert.equal(h.rows.find(r=>r.key==='doorway-stretch').status,'missing');assert.equal(h.confirmed,0);
});
test('legacy, wrong identity, mutated template order are not rendered',()=>{
 assert.equal(axisProgramHistory(template,{events:[]}),null);const s=fixture();s.program.plan.steps.reverse();assert.equal(axisProgramHistory(template,s),null);
});
