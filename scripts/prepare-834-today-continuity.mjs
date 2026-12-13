import fs from 'node:fs';
const path='app.js',style='styles.css';
const read=p=>fs.readFileSync(p,'utf8'),write=(p,s)=>fs.writeFileSync(p,s);
const fail=m=>{throw Error('[AXIS Today continuity] '+m)};
let app=read(path);
const subst=(a,b)=>{
 if(app.split(a).length!==2)fail('exact code owner drift '+a.slice(0,100));
 app=app.replace(a,b);
};
const pure=read('lib/axis-program-guide.mjs').replace(/^export /gm,'')+'\n'+
 read('lib/axis-program-execution.mjs').replace(/^import \{GUIDE_SCOPE,axisGuideValidateStep\} from '.\/axis-program-guide\.mjs';\n/m,'').replace(/^export /gm,'')+'\n'+
 read('lib/axis-continuity-run.mjs').replace(/^import \{axisProgramValidateIntent,axisProgramEvidence\} from '.\/axis-program-execution\.mjs';\n/m,'').replace(/^import \{GUIDE_SCOPE,axisGuideCreate,axisGuideValidate,axisGuideAction,axisGuideConfirm,axisGuideValidateResult\} from '.\/axis-program-guide\.mjs';\n/m,'').replace(/^export /gm,'')+'\n'+
 read('lib/axis-live-timed.mjs').replace(/^export /gm,'')+'\n'+
 read('lib/axis-program-history.mjs').replace(/^import \{GUIDE_SCOPE,axisGuideValidateResult,axisProgramCompletedSlots\} from '.\/axis-program-guide\.mjs';\n/m,'').replace(/^export /gm,'');
const program='const axisProgramModule=(()=>{\n'+read('lib/axis-training-program-candidate.mjs').replace(/^export /gm,'')+'\nreturn {POSTURE_CONDITIONING,initialTarget,nextProgramSession,programEditableFields,programEditedTarget};})();\n';
const runtime=program+read('runtime/axis-practice-rail.js')+'\n'+read('runtime/axis-training-program-preview.js')+'\n'+read('runtime/axis-program-guide.js')+'\n'+read('runtime/axis-program-history.js')+'\n'+read('runtime/axis-live-timed.js')+'\n'+read('runtime/axis-today-continuity.js');
if(/^\s*(import|export)\s/m.test(pure)||/^\s*(import|export)\s/m.test(runtime))
 fail('Unexpected browser modules in canonical closure');
// Hook after the fully-built 8.32 + strength P2 runtime.
const owner='function axis832StartFlow(id){';
subst(owner,'\n/* AXIS Today → Run → Continue */\n'+pure+'\n'+runtime+'\n'+owner+"if(axisContinuityRead()&&axisContinuityRead().stage!=='done'){toast(axisContinuityText('conflict'));return false;}");
subst("if(!p){$('#axisStrengthSheet')?.classList.remove('show');return}",
 "if(!p){if(axisTimedRender())return;if(axisProgramGuideRender())return;if(axisContinuityRenderStage())return;$('#axisStrengthSheet')?.classList.remove('show');return}");
subst("$('#axisStrengthContent').innerHTML=markup;\n const setButton=",
 "$('#axisStrengthContent').innerHTML=markup;\n axisContinuityDecorateStrength(p);\n axisContinuityOfferStop(p);\n const setButton=");
subst("  // Do NOT use old saveScan or introduce another Encounter writer.\n  const committed=axis821CommitEncounter(e,eq);",
 "  // Tag only the matching run step. The Encounter owner remains unchanged.\n  axisContinuityTagEvent(e);\n  // Do NOT use old saveScan or introduce another Encounter writer.\n  const committed=axis821CommitEncounter(e,eq);");
subst("  localStorage.removeItem(AXIS_STRENGTH_KEY);\n  axisStrengthRender();render();toast(axisStrengthLabel('success'));",
 "  axisContinuityAfterSaved(e);\n  localStorage.removeItem(AXIS_STRENGTH_KEY);\n  axisStrengthRender();render();toast(axisStrengthLabel('success'));");
subst("if(strengthEq?.type==='strength')return axisLiveStrengthStart(id);",
 "if(strengthEq?.type==='strength')return axisLiveStrengthStart(id);if(strengthEq?.type==='cardio')return axisTimedStart(id);");
// Existing history and report owners, including the report print surface.
subst("openSheet('detailSheet');bindDynamic();hydrateThumbs();$('#sessionReportBtn')","axisProgramAppendHistory(ss);openSheet('detailSheet');bindDynamic();hydrateThumbs();$('#sessionReportBtn')");
subst("+'</section></article>'}","+'</section>'+axisProgramHistoryHtml(state.sessions.find(s=>String(s.id)===String(x.id)))+'</article>'}");
if(app.split('function axis821CommitEncounter(e,eq){').length!==2)
 fail('canonical Encounter writer disappeared');
try{new Function(app)}catch(e){fail('assembled runtime syntax '+e.message)}
write(path,app);
let css=read(style);
if(css.includes('AXIS Today / Continuity v1'))fail('duplicate Today styles');
css+='\n'+read('styles/axis-834-continuity.css');
write(style,css);
console.log('[AXIS Today] injected coherent Today → strength run → actual facts → next → same-sheet finish; original Recorder/Flow/Encounter owners remain');
