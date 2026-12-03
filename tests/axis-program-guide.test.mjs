import test from 'node:test';
import assert from 'node:assert/strict';
import {POSTURE_CONDITIONING as template,initialTarget,nextProgramSession} from '../lib/axis-training-program-candidate.mjs';
import {axisProgramRecordable,axisProgramValidateIntent} from '../lib/axis-program-execution.mjs';
import {GUIDE_SCOPE,axisProgramGuidePlan,axisGuideTotal,axisGuidePosition,axisProgramArchiveProof,axisProgramCompletedSlots} from '../lib/axis-program-guide.mjs';
import {axisContinuityCreateProgram,axisContinuityGuide,axisContinuityNext,axisContinuityRecorded,axisContinuitySkip,axisContinuityValidate} from '../lib/axis-continuity-run.mjs';

const resolve=id=>({id,type:id==='treadmill'?'cardio':'strength'});
const plan=(index,cycle)=>axisProgramValidateIntent(axisProgramGuidePlan(template,index,cycle,axisProgramRecordable(template,index,cycle,resolve,initialTarget),initialTarget));
function simulate(index,cycle,skip=()=>false){
 const p=plan(index,cycle);let run=axisContinuityCreateProgram({id:'run-'+cycle+'-'+index,program:p,now:100}),time=100;
 const events=[];
 for(let i=0;i<p.steps.length;i++){
  assert.equal(run.index,i);
  const step=p.steps[i];
  if(skip(step))run=axisContinuitySkip(run);
  else if(step.kind==='guide'){
   run=axisContinuityGuide(run,'open',++time);
   for(let n=0;n<axisGuideTotal(step);n++){
    const t=step.target;
    run=axisContinuityGuide(run,'start',++time);
    run=axisContinuityGuide(run,'review',time+=1000);
    const revision=run.guide.revision;
    assert.throws(()=>axisContinuityGuide(run,'confirm',time,{revision:revision-1,reps:1,weightKg:0,holdSeconds:1,seconds:1}));
    const payload={revision,reps:t.reps?.[0],weightKg:t.trialKg?.[0]??0,holdSeconds:t.holdSeconds,seconds:t.seconds?.[0]??(t.minutes?t.minutes*60:undefined)};
    run=axisContinuityGuide(run,'confirm',++time,payload);
    if(run.guide?.phase==='rest')run=axisContinuityGuide(run,'rest-done',++time);
    if(run.guide)run=axisContinuityValidate(JSON.parse(JSON.stringify(run)));
   }
  }else{
   const e={id:run.id+'-event-'+i,kind:step.kind,equipmentId:step.objectId,playThis:{...(step.kind==='strength'?{actualSets:[{weight:5,reps:10}]}:{actualDurationMinutes:5}),continuity:{runId:run.id,stepIndex:i,program:{scope:GUIDE_SCOPE,programId:p.programId,sessionId:p.sessionId,cycle:p.cycle,stepId:step.id}}}};
   events.push(e);run=axisContinuityRecorded(run,e);
  }
  if(i+1<p.steps.length)run=axisContinuityNext(run);
 }
 assert.equal(run.stage,'complete');
 return {run,session:{id:'session-'+cycle+'-'+index,end:time+100,events,program:axisProgramArchiveProof(run,events)}};
}
test('every planned step is represented, guide identities are not Objects',()=>{
 for(let i=0;i<5;i++){
  const p=plan(i,1);
  assert.deepEqual(p.steps.map(s=>s.id),template.sessions[i].steps.map(s=>s.id));
  assert.ok(p.steps.some(s=>s.kind==='guide'));assert.equal(p.omitted.length,0);
  assert.equal(p.steps.find(s=>s.key==='doorway-stretch').kind,'guide');
 }
});
test('bilateral hold has separate sides and per-rep hold is explicit',()=>{
 const s=plan(0,1).steps.find(s=>s.key==='doorway-stretch');
 assert.equal(axisGuideTotal(s),4);
 assert.deepEqual([0,1,2,3].map(i=>axisGuidePosition(s,i)),[{set:1,side:'left'},{set:1,side:'right'},{set:2,side:'left'},{set:2,side:'right'}]);
 const {session}=simulate(0,1);
 const chin=session.program.guided.find(g=>session.program.plan.steps[g.index].key==='chin-tuck');
 assert.ok(chin.entries.every(e=>e.holdSeconds===5&&e.seconds===null&&e.reps>0));
});
test('clock and draft alone never advance; stale and missing fields rejected',()=>{
 let r=axisContinuityCreateProgram({id:'one',program:plan(0,1),now:100});
 r=axisContinuityNext(axisContinuitySkip(r));
 r=axisContinuityGuide(r,'open',101);
 r=axisContinuityGuide(r,'start',102);
 assert.throws(()=>axisContinuityGuide(r,'confirm',100000,{revision:r.guide.revision,reps:10,weightKg:0,holdSeconds:5}));
 r=axisContinuityGuide(r,'pause',1002);
 assert.equal(r.guide.elapsedMs,900);
 r=axisContinuityGuide(r,'review',2000);
 assert.throws(()=>axisContinuityGuide(r,'confirm',2001,{revision:r.guide.revision,reps:10,weightKg:0}));
 assert.equal(r.index,1);assert.equal(r.guided.length,0);
});
test('all 20 sessions derive next slot from archived evidence; duplicates do not advance',()=>{
 const sessions=[];
 for(let slot=0;slot<20;slot++){
  const next=nextProgramSession(template,axisProgramCompletedSlots(template,sessions));assert.equal(next.slot,slot);
  const {session}=simulate(next.sessionIndex,next.cycle,s=>s.optional);
  assert.equal(session.program.complete,true);
  sessions.push(session,JSON.parse(JSON.stringify(session)));
 }
 assert.equal(nextProgramSession(template,axisProgramCompletedSlots(template,sessions)),null);
 assert.equal(axisProgramCompletedSlots(template,sessions).length,20);
});
test('missing required step, missing Encounter, duplicate event and corrupted result do not advance',()=>{
 const partial=simulate(0,1,s=>s.key==='chin-tuck').session;
 assert.equal(partial.program.complete,false);assert.deepEqual(axisProgramCompletedSlots(template,[partial]),[]);
 const good=simulate(0,1).session;assert.deepEqual(axisProgramCompletedSlots(template,[good]),[0]);
 const missing=structuredClone(good);missing.events.pop();assert.deepEqual(axisProgramCompletedSlots(template,[missing]),[]);
 const corrupt=structuredClone(good);corrupt.program.guided[0].entries[0].reps=null;assert.deepEqual(axisProgramCompletedSlots(template,[corrupt]),[]);
 const repeat=structuredClone(good);repeat.program.facts.push(repeat.program.facts[0]);assert.deepEqual(axisProgramCompletedSlots(template,[repeat]),[]);
});
