/**
 * AXIS continuity plan v1 — only an intent/sequence, never a record of exercise.
 * Source exercises come from a real completed Encounter session; nothing invented.
 */
import {axisProgramValidateIntent,axisProgramEvidence} from './axis-program-execution.mjs';
import {GUIDE_SCOPE,axisGuideCreate,axisGuideValidate,axisGuideAction,axisGuideConfirm,axisGuideValidateResult} from './axis-program-guide.mjs';
export const AXIS_CONTINUITY_SCHEMA='axis.continuity-run.v1';
const idOK=x=>typeof x==='string'&&x.length>0&&x.length<=128;
const axisContInt=(n,lo,hi)=>Number.isSafeInteger(n)&&n>=lo&&n<=hi;
const stages=new Set(['running','between','complete','done']);
export function axisContinuityPlan(sessions,resolve){
 if(!Array.isArray(sessions))return null;
 for(const s of sessions){
  if(!s||!Array.isArray(s.events))continue;
  const seen=new Set(),ids=[];
  for(const e of s.events){
   if(!idOK(e?.equipmentId)||seen.has(e.equipmentId)||!['strength','cardio'].includes(e.kind))continue;
   if(resolve(e.equipmentId)?.type!==e.kind)continue;
   seen.add(e.equipmentId);ids.push(e.equipmentId);
   if(ids.length===5)break;
  }
  if(ids.length)return {sourceId:idOK(s.id)?s.id:null,sourceAt:s.end||s.start||0,objectIds:ids};
 }
 return null;
}
export function axisContinuityCreate({id,objectIds,mode='full',sourceId=null,now}){
 if(!idOK(id)||!Array.isArray(objectIds)||!['full','short'].includes(mode)||
  !axisContInt(now,0,Number.MAX_SAFE_INTEGER))throw Error('invalid continuity start');
 const all=objectIds.filter(idOK);
 if(all.length<1||all.length>5||new Set(all).size!==all.length)throw Error('invalid source plan');
 const steps=mode==='short'?all.slice(0,Math.min(all.length,2)):all;
 return axisContinuityValidate({schema:AXIS_CONTINUITY_SCHEMA,id,sourceId,createdAt:now,mode,
  steps,index:0,stage:'running',facts:[],skipped:[],sessionId:null});
}
export function axisContinuityCreateProgram({id,program,now}){
 axisProgramValidateIntent(program);
 return axisContinuityValidate({schema:AXIS_CONTINUITY_SCHEMA,id,sourceId:null,createdAt:now,mode:'program',
 steps:program.steps.map(s=>s.objectId),program:JSON.parse(JSON.stringify(program)),index:0,stage:'running',facts:[],skipped:[],sessionId:null,...(program.scope===GUIDE_SCOPE?{guide:null,guided:[]}: {})});
}
export function axisContinuityValidate(p){
 if(!p||p.schema!==AXIS_CONTINUITY_SCHEMA||!idOK(p.id)||
 !axisContInt(p.createdAt,0,Number.MAX_SAFE_INTEGER)||!['full','short','program'].includes(p.mode)||
 !Array.isArray(p.steps)||p.steps.length<1||p.steps.length>(p.mode==='program'?32:5)||
 p.steps.some(x=>!idOK(x))||(p.mode!=='program'&&new Set(p.steps).size!==p.steps.length)||
 !axisContInt(p.index,0,p.steps.length)||!stages.has(p.stage)||
 !Array.isArray(p.facts)||!Array.isArray(p.skipped)||p.facts.length>p.steps.length||
 p.skipped.length>p.steps.length||(p.sessionId!==null&&!idOK(p.sessionId)))
 throw Error('invalid continuity draft');
 if(p.mode==='program'){
  const plan=axisProgramValidateIntent(p.program);
  if(plan.steps.length!==p.steps.length||plan.steps.some((s,i)=>s.objectId!==p.steps[i]))throw Error('program Object drift');
 }else if(p.program!==undefined)throw Error('unexpected program metadata');
 const guided=p.program?.scope===GUIDE_SCOPE;
 if(guided){
  if(!Array.isArray(p.guided)||p.guided.length>p.steps.length)throw Error('invalid guided results');
  const seen=new Set();
  for(const g of p.guided){
   if(!axisContInt(g.index,0,p.steps.length-1)||g.index>=p.index||seen.has(g.index)||g.complete===p.skipped.includes(g.index))throw Error('invalid guided result index');
   axisGuideValidateResult(p.program.steps[g.index],g);seen.add(g.index);
  }
  if(p.guide!==null){if(p.stage!=='running'||p.program.steps[p.index]?.kind!=='guide')throw Error('guide outside current step');axisGuideValidate(p.program.steps[p.index],p.guide)}
  if(p.facts.some(f=>p.program.steps[f.index]?.kind==='guide'))throw Error('guide cannot own an Encounter');
 }else if(p.guide!==undefined||p.guided!==undefined)throw Error('unexpected guided state');
 const indexes=[...p.facts.map(x=>x.index),...p.skipped,...(guided?p.guided.filter(g=>g.complete).map(g=>g.index):[])];
 if(indexes.some(i=>!axisContInt(i,0,p.steps.length-1))||new Set(indexes).size!==indexes.length||new Set(p.facts.map(f=>f.eventId)).size!==p.facts.length||
 p.facts.some(x=>!idOK(x.eventId)||x.objectId!==p.steps[x.index]||!axisContInt(x.sets,0,99)))
 throw Error('invalid continuity facts');
 if(['complete','done'].includes(p.stage)&&p.index!==p.steps.length)throw Error('invalid completed index');
 if(p.stage==='running'&&p.index===p.steps.length)throw Error('invalid current index');
 if(guided&&(indexes.length!==p.index||indexes.some(i=>i>=p.index)))throw Error('guided progression gap');

 return p;
}
export function axisContinuityRecorded(p,event){
 axisContinuityValidate(p);
 const meta=event?.playThis?.continuity;
 if(p.stage!=='running'||meta?.runId!==p.id||meta?.stepIndex!==p.index||
 event.equipmentId!==p.steps[p.index]||!idOK(event.id)||(p.mode==='program'&&!axisProgramEvidence(p,event))||
 !((event.kind==='strength'&&Array.isArray(event.playThis?.actualSets)&&event.playThis.actualSets.length>0)||
   (event.kind==='cardio'&&Number.isFinite(Number(event.playThis?.actualDurationMinutes))&&Number(event.playThis.actualDurationMinutes)>0)))
 throw Error('nonmatching confirmed Encounter');
 if(p.facts.some(x=>x.eventId===event.id))throw Error('duplicate Encounter');
 const facts=[...p.facts,{index:p.index,objectId:event.equipmentId,eventId:event.id,sets:event.kind==='strength'?event.playThis.actualSets.length:0}];
 return axisContinuityValidate({...p,facts,stage:p.index+1===p.steps.length?'complete':'between',
  index:p.index+1});
}
export function axisContinuitySkip(p){
 axisContinuityValidate(p);
 if(p.stage!=='running')throw Error('cannot skip current step');
 const guideFields=p.program?.scope===GUIDE_SCOPE?{guide:null,guided:p.guide?.entries?.length?[...p.guided,{index:p.index,stepId:p.program.steps[p.index].id,complete:false,entries:p.guide.entries}]:p.guided}:{};
 return axisContinuityValidate({...p,...guideFields,skipped:[...p.skipped,p.index],
  index:p.index+1,stage:p.index+1===p.steps.length?'complete':'between'});
}
export function axisContinuityGuide(p,action,now,payload){
 axisContinuityValidate(p);
 const step=p.program?.steps[p.index];
 if(p.stage!=='running'||p.program?.scope!==GUIDE_SCOPE||step?.kind!=='guide')throw Error('not current guided step');
 if(action==='open')return p.guide?p:axisContinuityValidate({...p,guide:axisGuideCreate(step)});
 if(!p.guide)throw Error('guided draft missing');
 if(action==='confirm'){
  const out=axisGuideConfirm(step,p.guide,payload,now);
  if(!out.done)return axisContinuityValidate({...p,guide:out.guide});
  return axisContinuityValidate({...p,guide:null,guided:[...p.guided,{index:p.index,stepId:step.id,complete:true,entries:out.entries}],index:p.index+1,stage:p.index+1===p.steps.length?'complete':'between'});
 }
 return axisContinuityValidate({...p,guide:axisGuideAction(step,p.guide,action,now)});
}
export function axisContinuityNext(p){
 axisContinuityValidate(p);
 if(p.stage!=='between')throw Error('not between steps');
 return axisContinuityValidate({...p,stage:'running'});
}
export function axisContinuityDone(p,sessionId){
 axisContinuityValidate(p);
 if(p.stage!=='complete'||(sessionId!==null&&!idOK(sessionId)))throw Error('cannot finish');
 return axisContinuityValidate({...p,index:p.steps.length,stage:'done',sessionId});
}
