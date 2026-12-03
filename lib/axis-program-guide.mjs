/* Guided steps use prospective continuity state. The only persistent history
 * is the canonical archived Session. These are explicit program measurements,
 * not fabricated Object Encounters. No separate storage or clock owner. */
export const GUIDE_SCOPE='guided-session-v1';
const guideId=x=>typeof x==='string'&&x.length>0&&x.length<=128&&x.trim()===x;
const guideInt=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b;
const guideNum=(x,a,b)=>typeof x==='number'&&Number.isFinite(x)&&x>=a&&x<=b;
const guideRange=(x,a,b)=>Array.isArray(x)&&x.length===2&&x.every(v=>guideInt(v,a,b))&&x[0]<=x[1];
const guideClone=x=>JSON.parse(JSON.stringify(x));
export function axisProgramGuidePlan(template,index,cycle,recordable,targetFor){
 if(!guideInt(index,0,template.sessions.length-1)||!guideInt(cycle,1,template.cycles)||recordable.programId!==template.id||recordable.sessionId!==template.sessions[index].id||recordable.cycle!==cycle)throw Error('guide selection drift');
 const session=template.sessions[index], known=new Map(recordable.steps.map(s=>[s.id,s]));
 const steps=session.steps.map(s=>{
  const entry=known.get(s.id);
  if(entry)return {...guideClone(entry),key:s.key,label:s.label,optional:s.optional===true};
  const t=targetFor(s,cycle),target={
   mode:s.mode,sets:t.sets??1,side:t.side==='each'?'each':null,
   reps:t.reps??null,seconds:t.seconds??null,minutes:t.minutes??null,
   holdSeconds:t.holdSeconds??null,restSeconds:t.restSeconds??0,
   trialKg:t.trialKg??null,loadBasis:t.loadBasis??null
  };
  // A guide reference is an intent-only step, never an Object identifier.
  return {id:s.id,objectId:'guide:'+s.id,kind:'guide',key:s.key,label:s.label,stage:s.stage,optional:s.optional===true,target,cue:s.cue||''};
 });
 if(known.size!==recordable.steps.length||known.size+recordable.omitted.length!==steps.length)throw Error('guide plan mismatch');
 return {programId:template.id,sessionId:session.id,cycle,scope:GUIDE_SCOPE,steps,omitted:[]};
}
export function axisGuideValidateStep(s){
 const t=s?.target;
 if(!s||s.kind!=='guide'||!guideId(s.id)||s.objectId!=='guide:'+s.id||!guideId(s.key)||!guideId(s.label)||!t||
 !['sets','hold','timed'].includes(t.mode)||!guideInt(t.sets,1,20)||![null,'each'].includes(t.side)||!guideInt(t.restSeconds,0,600)||
 !(t.trialKg===null||Array.isArray(t.trialKg)&&t.trialKg.length===2&&t.trialKg.every(x=>guideNum(x,0,1000))&&t.trialKg[0]<=t.trialKg[1]))throw Error('invalid guide target');
 if(t.mode==='sets'&&(!guideRange(t.reps,1,500)||!(t.holdSeconds===null||guideInt(t.holdSeconds,1,120))))throw Error('invalid guide repetitions');
 if(t.mode==='hold'&&!guideRange(t.seconds,1,600))throw Error('invalid guide hold');
 if(t.mode==='timed'&&(!guideInt(t.minutes,1,180)||t.sets!==1||t.side!==null))throw Error('invalid guide duration');
 return s;
}
export function axisGuideTotal(s){axisGuideValidateStep(s);return s.target.sets*(s.target.side==='each'?2:1)}
export function axisGuidePosition(s,index){
 const n=axisGuideTotal(s);if(!guideInt(index,0,n-1))throw Error('guide position');
 return {set:s.target.side==='each'?Math.floor(index/2)+1:index+1,side:s.target.side==='each'?(index%2?'right':'left'):null};
}
function axisGuideEntry(s,e,index){
 const pos=axisGuidePosition(s,index),t=s.target;
 if(!e||e.set!==pos.set||e.side!==pos.side||!guideInt(e.at,0,Number.MAX_SAFE_INTEGER)||!guideInt(e.elapsedMs,0,86400000))throw Error('invalid guide actual position');
 if(t.mode==='sets'){
  if(!guideInt(e.reps,1,500)||!guideNum(e.weightKg,0,1000)||!(t.holdSeconds===null?e.holdSeconds===null:guideInt(e.holdSeconds,1,120))||e.seconds!==null)throw Error('invalid guided actual repetitions');
 }else if(!guideInt(e.seconds,1,10800)||e.reps!==null||e.weightKg!==null||e.holdSeconds!==null)throw Error('invalid guided actual duration');
 return e;
}
export function axisGuideValidate(s,g){
 const n=axisGuideTotal(s);
 if(!g||g.stepId!==s.id||!['ready','running','paused','rest','review'].includes(g.phase)||!Array.isArray(g.entries)||g.entries.length>=n||
 !guideInt(g.elapsedMs,0,86400000)||!guideInt(g.revision,0,100000)||
 !(g.resumedAt===null||guideInt(g.resumedAt,0,Number.MAX_SAFE_INTEGER))||!(g.restUntil===null||guideInt(g.restUntil,0,Number.MAX_SAFE_INTEGER))||
 (g.phase==='running')!==(g.resumedAt!==null)||(g.phase==='rest')!==(g.restUntil!==null))throw Error('invalid guided draft');
 g.entries.forEach((e,i)=>axisGuideEntry(s,e,i));
 return g;
}
export function axisGuideCreate(s){axisGuideValidateStep(s);return axisGuideValidate(s,{stepId:s.id,phase:'ready',entries:[],elapsedMs:0,resumedAt:null,restUntil:null,revision:0})}
export function axisGuideElapsed(g,now){return g.elapsedMs+(g.phase==='running'?Math.max(0,now-g.resumedAt):0)}
export function axisGuideAction(s,g,action,now){
 axisGuideValidate(s,g);if(!guideInt(now,0,Number.MAX_SAFE_INTEGER))throw Error('invalid time');
 const r={...g,revision:g.revision+1};
 if(action==='start'&&['ready','paused'].includes(g.phase))return axisGuideValidate(s,{...r,phase:'running',resumedAt:now});
 if(action==='pause'&&g.phase==='running')return axisGuideValidate(s,{...r,phase:'paused',resumedAt:null,elapsedMs:axisGuideElapsed(g,now)});
 if(action==='review'&&['running','paused'].includes(g.phase))return axisGuideValidate(s,{...r,phase:'review',resumedAt:null,elapsedMs:axisGuideElapsed(g,now)});
 if(action==='back'&&g.phase==='review')return axisGuideValidate(s,{...r,phase:'paused',resumedAt:null});
 if(action==='rest-done'&&g.phase==='rest')return axisGuideValidate(s,{...r,phase:'ready',restUntil:null});
 throw Error('guided transition not admitted');
}
export function axisGuideConfirm(s,g,payload,now){
 axisGuideValidate(s,g);
 if(g.phase!=='review'||payload?.revision!==g.revision||!guideInt(now,0,Number.MAX_SAFE_INTEGER))throw Error('stale guided confirmation');
 const t=s.target,pos=axisGuidePosition(s,g.entries.length);
 const e={...pos,at:now,elapsedMs:g.elapsedMs,reps:null,seconds:null,holdSeconds:null,weightKg:null};
 if(t.mode==='sets'){e.reps=payload.reps;e.weightKg=payload.weightKg;e.holdSeconds=t.holdSeconds===null?null:payload.holdSeconds}
 else e.seconds=payload.seconds;
 axisGuideEntry(s,e,g.entries.length);
 const entries=[...g.entries,e];
 if(entries.length===axisGuideTotal(s))return {done:true,entries};
 // Rest only between complete sets; left and right are adjacent.
 const rest=t.side==='each'&&pos.side==='left'?0:t.restSeconds;
 return {done:false,guide:axisGuideValidate(s,{...g,entries,revision:g.revision+1,phase:rest?'rest':'ready',elapsedMs:0,resumedAt:null,restUntil:rest?now+rest*1000:null})};
}
export function axisGuideValidateResult(s,result){
 const n=axisGuideTotal(s);
 if(!result||result.stepId!==s.id||typeof result.complete!=='boolean'||!Array.isArray(result.entries)||result.entries.length<1||result.entries.length>n||result.complete!==(result.entries.length===n))throw Error('invalid guide result');
 result.entries.forEach((e,i)=>axisGuideEntry(s,e,i));
 return result;
}
export function axisProgramArchiveProof(run,events){
 if(run?.program?.scope!==GUIDE_SCOPE||run.stage!=='complete'||!Array.isArray(events))throw Error('cannot archive guided program');
 const plan=run.program,byId=new Map(events.map(e=>[e.id,e]));
 const facts=run.facts.map(f=>{
  const step=plan.steps[f.index],e=byId.get(f.eventId),meta=e?.playThis?.continuity;
  if(!step||step.kind==='guide'||!e||e.kind!==step.kind||e.equipmentId!==step.objectId||
   meta?.runId!==run.id||meta?.stepIndex!==f.index||meta?.program?.stepId!==step.id||
   meta.program.programId!==plan.programId||meta.program.sessionId!==plan.sessionId||meta.program.cycle!==plan.cycle||meta.program.scope!==GUIDE_SCOPE)throw Error('unverified Encounter reference');
  return {index:f.index,eventId:f.eventId};
 });
 const guided=(run.guided||[]).map(g=>{axisGuideValidateResult(plan.steps[g.index],g);return guideClone(g)});
 const completed=new Set([...facts.map(x=>x.index),...guided.filter(g=>g.complete).map(g=>g.index)]);
 const complete=plan.steps.every((s,i)=>s.optional||completed.has(i));
 return {schema:'axis.program-session.v1',runId:run.id,programId:plan.programId,sessionId:plan.sessionId,cycle:plan.cycle,scope:GUIDE_SCOPE,plan:guideClone(plan),facts,guided,skipped:[...run.skipped],complete};
}
export function axisProgramCompletedSlots(template,sessions){
 const slots=new Set();
 for(const session of Array.isArray(sessions)?sessions:[]){
  const p=session?.program;
  try{
   if(!p||p.schema!=='axis.program-session.v1'||p.programId!==template.id||p.scope!==GUIDE_SCOPE||p.complete!==true||!guideInt(p.cycle,1,template.cycles)||!guideInt(session.end,0,Number.MAX_SAFE_INTEGER))continue;
   const index=template.sessions.findIndex(s=>s.id===p.sessionId);if(index<0)continue;
   const expected=template.sessions[index].steps,actual=p.plan?.steps;
   if(p.plan?.scope!==GUIDE_SCOPE||p.plan.programId!==p.programId||p.plan.sessionId!==p.sessionId||p.plan.cycle!==p.cycle||!Array.isArray(actual)||actual.length!==expected.length||actual.some((s,i)=>s.id!==expected[i].id||s.key!==expected[i].key||s.stage!==expected[i].stage||s.optional!==(expected[i].optional===true)))continue;
   if(!Array.isArray(p.facts)||!Array.isArray(p.guided)||!Array.isArray(p.skipped)||!Array.isArray(session.events)||!guideId(p.runId))continue;
   const eventIds=new Set(),seen=new Set(),complete=new Set(),skipped=new Set(p.skipped);
   if(skipped.size!==p.skipped.length||p.skipped.some(i=>!guideInt(i,0,expected.length-1)))continue;
   for(const f of p.facts){
    if(!guideInt(f.index,0,expected.length-1)||seen.has(f.index)||eventIds.has(f.eventId)||skipped.has(f.index))throw Error('duplicate program evidence');
    const s=actual[f.index],e=session.events.find(e=>e.id===f.eventId),m=e?.playThis?.continuity;
    if(!e||!['strength','cardio'].includes(s.kind)||s.objectId!==e.equipmentId||e.kind!==s.kind||m?.runId!==p.runId||m.stepIndex!==f.index||m.program?.scope!==GUIDE_SCOPE||m.program?.stepId!==s.id||m.program?.programId!==p.programId||m.program?.sessionId!==p.sessionId||m.program?.cycle!==p.cycle||!(e.kind==='strength'?Array.isArray(e.playThis.actualSets)&&e.playThis.actualSets.length>0:guideNum(e.playThis.actualDurationMinutes,.1,600)))throw Error('missing factual event');
    seen.add(f.index);eventIds.add(f.eventId);complete.add(f.index);
   }
   for(const g of p.guided){
    if(!guideInt(g.index,0,expected.length-1)||seen.has(g.index))throw Error('duplicate guided result');
    axisGuideValidateResult(actual[g.index],g);
    if(g.complete===skipped.has(g.index))throw Error('guided result and skip drift');
    seen.add(g.index);if(g.complete)complete.add(g.index);
   }
   if(!eventIds.size||expected.some((s,i)=>!s.optional&&!complete.has(i)))continue;
   slots.add((p.cycle-1)*template.sessions.length+index);
  }catch{/* Corrupt or incomplete evidence never advances a program. */}
 }
 return [...slots].sort((a,b)=>a-b);
}
