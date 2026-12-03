/* Read-only projection of archived Program evidence. No new history owner.
 * Missing/deleted canonical Encounters remain missing; never reconstruct from targets. */
import {GUIDE_SCOPE,axisGuideValidateResult,axisProgramCompletedSlots} from './axis-program-guide.mjs';
export function axisProgramHistory(template,session){
 const p=session?.program;
 if(!p||p.schema!=='axis.program-session.v1'||p.scope!==GUIDE_SCOPE||p.programId!==template.id||
 !Number.isSafeInteger(p.cycle)||p.cycle<1||p.cycle>template.cycles||!Number.isFinite(session.end))return null;
 const sessionIndex=template.sessions.findIndex(s=>s.id===p.sessionId);
 if(sessionIndex<0)return null;
 const expected=template.sessions[sessionIndex].steps,steps=p.plan?.steps;
 if(p.plan?.scope!==GUIDE_SCOPE||p.plan.programId!==p.programId||p.plan.sessionId!==p.sessionId||p.plan.cycle!==p.cycle||
 !Array.isArray(steps)||steps.length!==expected.length||!Array.isArray(p.guided)||!Array.isArray(p.facts)||!Array.isArray(p.skipped)||!Array.isArray(session.events))return null;
 if(steps.some((s,i)=>!s||s.id!==expected[i].id||s.key!==expected[i].key||s.stage!==expected[i].stage||s.optional!==(expected[i].optional===true)||!['guide','strength','cardio'].includes(s.kind)))return null;
 const rows=steps.map((s,i)=>{
  const row={index:i,id:s.id,key:s.key,label:expected[i].label,stage:s.stage,kind:s.kind,optional:s.optional,status:'missing',entries:[]};
  const guides=p.guided.filter(g=>g?.index===i),facts=p.facts.filter(f=>f?.index===i),skip=p.skipped.includes(i);
  if(s.kind==='guide'){
   if(facts.length||guides.length>1)return row;
   if(guides.length===1){
    try{const g=axisGuideValidateResult(s,guides[0]);if(g.complete===skip)return row;
     row.entries=g.entries.map(e=>({set:e.set,side:e.side,reps:e.reps,seconds:e.seconds,weightKg:e.weightKg,holdSeconds:e.holdSeconds}));row.status=g.complete?'confirmed':'partial';return row;
    }catch{return row}
   }
  }else{
   if(guides.length||facts.length>1)return row;
   if(facts.length===1&&!skip){
    const f=facts[0],matches=session.events.filter(e=>e?.id===f.eventId),m=matches[0]?.playThis?.continuity,e=matches[0];
    if(matches.length===1&&p.facts.filter(x=>x?.eventId===f.eventId).length===1&&e.kind===s.kind&&e.equipmentId===s.objectId&&m?.runId===p.runId&&m.stepIndex===i&&m.program?.scope===GUIDE_SCOPE&&m.program?.stepId===s.id&&m.program?.programId===p.programId&&m.program?.sessionId===p.sessionId&&m.program?.cycle===p.cycle&&
     (e.kind==='strength'?Array.isArray(e.playThis.actualSets)&&e.playThis.actualSets.length>0:Number.isFinite(e.playThis.actualDurationMinutes)&&e.playThis.actualDurationMinutes>0))row.status='confirmed';
    return row;
   }
  }
  if(!facts.length&&!guides.length&&skip)row.status='skipped';
  return row;
 });
 return {programId:p.programId,cycle:p.cycle,sessionIndex,total:rows.length,confirmed:rows.filter(r=>r.status==='confirmed').length,complete:axisProgramCompletedSlots(template,[session]).length===1&&rows.every(r=>r.optional||r.status==='confirmed'),rows};
}
