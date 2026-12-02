/* Partial guided program adapter. Unsupported modes never masquerade as recorded sets. */
import {GUIDE_SCOPE,axisGuideValidateStep} from './axis-program-guide.mjs';
const AXIS_PROGRAM_BINDINGS=Object.freeze({treadmill:'treadmill',row:'seated-row','chest-row':'chest-row','face-pull':'face-pull','chest-press':'chest','leg-press':'leg-press','glute-bridge':'glute-bridge','shoulder-press':'machine-shoulder','lateral-raise':'lateral','reverse-fly':'reverse-fly','goblet-squat':'goblet','leg-curl':'leg-curl','lat-pulldown':'lat-pulldown','straight-arm-pulldown':'straight-pulldown'});
const axisProgId=x=>typeof x==='string'&&x.length>0&&x.length<=128&&x.trim()===x;
const axisProgInt=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b;
const axisProgRange=(x,a,b)=>Array.isArray(x)&&x.length===2&&x.every(v=>typeof v==='number'&&Number.isFinite(v)&&v>=a&&v<=b)&&x[0]<=x[1];
export function axisProgramRecordable(program,sessionIndex,cycle,resolve,targetFor){
 if(!axisProgId(program?.id)||!axisProgInt(sessionIndex,0,program.sessions.length-1)||!axisProgInt(cycle,1,program.cycles)||typeof resolve!=='function'||typeof targetFor!=='function')throw Error('invalid program selection');
 const session=program.sessions[sessionIndex],steps=[],omitted=[];
 for(const step of session.steps){
  const id=AXIS_PROGRAM_BINDINGS[step.key],eq=id?resolve(id):null,t=targetFor(step,cycle);
  const kind=step.mode==='sets'&&!t.side&&!t.holdSeconds?'strength':step.mode==='timed'?'cardio':null;
  if(!kind||!eq||eq.id!==id||eq.type!==kind){omitted.push(step.id);continue}
  const target=kind==='strength'?{sets:t.sets,reps:t.reps,restSeconds:t.restSeconds,trialKg:t.trialKg??null,loadBasis:t.loadBasis||'total-or-machine'}:{minutes:t.minutes,effort:t.effort};
  steps.push({id:step.id,objectId:id,kind,stage:step.stage,target});
 }
 return axisProgramValidateIntent({programId:program.id,sessionId:session.id,cycle,steps,omitted});
}
export function axisProgramValidateIntent(p){
 if(!p||!axisProgId(p.programId)||!axisProgId(p.sessionId)||!axisProgInt(p.cycle,1,99)||!Array.isArray(p.steps)||p.steps.length<1||p.steps.length>32||!Array.isArray(p.omitted)||p.omitted.length>32)throw Error('invalid program intent');
 if(p.scope!==undefined&&p.scope!==GUIDE_SCOPE)throw Error('invalid program scope');
 if(p.scope===GUIDE_SCOPE&&p.omitted.length)throw Error('full guide cannot omit plan steps');
 const ids=[...p.steps.map(s=>s.id),...p.omitted];
 if(ids.length>32||ids.some(x=>!axisProgId(x))||new Set(ids).size!==ids.length)throw Error('invalid program step identity');
 for(const s of p.steps){
  if(!axisProgId(s.objectId)||!['strength','cardio',...(p.scope===GUIDE_SCOPE?['guide']:[])].includes(s.kind)||!['warmup','posture','activation','strength','cardio','cooldown'].includes(s.stage))throw Error('invalid program step');
  if(p.scope===GUIDE_SCOPE&&(!axisProgId(s.key)||!axisProgId(s.label)||typeof s.optional!=='boolean'))throw Error('invalid guide identity');
  if(s.kind==='guide'){axisGuideValidateStep(s);continue}
  const t=s.target;
  if(s.kind==='strength'){
   if(!t||!axisProgInt(t.sets,1,20)||!axisProgRange(t.reps,1,500)||!t.reps.every(Number.isInteger)||!axisProgInt(t.restSeconds,0,600)||!(t.trialKg===null||axisProgRange(t.trialKg,0,1000))||!['per-hand','total-or-machine'].includes(t.loadBasis))throw Error('invalid strength target');
  }else if(!t||!axisProgInt(t.minutes,1,180)||!['easy','moderate'].includes(t.effort))throw Error('invalid timed target');
 }
 return p;
}
export function axisProgramEvidence(run,event){
 const plan=axisProgramValidateIntent(run.program),step=plan.steps[run.index],meta=event?.playThis?.continuity?.program;
 return !!step&&event.kind===step.kind&&event.equipmentId===step.objectId&&meta?.programId===plan.programId&&meta?.sessionId===plan.sessionId&&meta?.cycle===plan.cycle&&meta?.stepId===step.id&&meta?.scope===(plan.scope||'recordable-part');
}
