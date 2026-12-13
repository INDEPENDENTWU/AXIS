/* Same PLAY THIS sheet, same existing timed tick, same continuity draft.
 * Guide entries are reviewed actual Session evidence, not Object Encounters. */
function axisProgramIsFull(run){return run?.mode==='program'&&run.program?.scope===GUIDE_SCOPE}
function axisProgramNextSlot(){
 const template=axisProgramModule.POSTURE_CONDITIONING;
 const completed=axisProgramCompletedSlots(template,state.sessions);
 return {next:axisProgramModule.nextProgramSession(template,completed),completed:completed.length,total:template.cycles*template.sessions.length};
}
function axisProgramGuideCopy(){
 const l=axisProgramLocale(),en=l==='en',h=l==='zh-Hant';
 return en?{guided:'Guided movement',archive:'Actual guide measurements are saved in the session, not as machine records.',start:'Start set',resume:'Resume',pause:'Pause',review:'Review this set',confirm:'Confirm actual result',back:'Back to set',rest:'Rest',next:'Next set',ready:'Ready',running:'In progress',paused:'Paused',reviewPhase:'Review actual result',set:'Set',left:'Left',right:'Right',reps:'Actual reps',weight:'Actual additional load (kg)',hold:'Actual seconds per rep',seconds:'Actual seconds',skip:'Skip this movement',invalid:'Enter actual values before confirming.',partial:'Partial session · the required movements were not all confirmed.',complete:'All required movements confirmed.',progress:'Sessions completed',cycle:'Cycle',startNext:'Start next session',viewNext:'Show next session',done:'Program complete',notice:'One guided session. Machine results use the usual workout records; mobility and hold results are saved in this session.',record:'Workout record',guide:'Guided result',safety:'Stay within a comfortable range. Stop if pain, dizziness or numbness occurs.'}:
 h?{guided:'引導動作',archive:'實際引導成果儲存在本次訓練中，不會虛構器械紀錄。',start:'開始本組',resume:'繼續',pause:'暫停',review:'確認本組成果',confirm:'確認實際成果',back:'返回本組',rest:'組間休息',next:'下一組',ready:'準備開始',running:'進行中',paused:'已暫停',reviewPhase:'確認實際成果',set:'第',left:'左側',right:'右側',reps:'實際次數',weight:'實際額外負重（kg）',hold:'每次實際保持秒數',seconds:'實際秒數',skip:'略過此動作',invalid:'請填寫實際成果再確認。',partial:'部分完成 · 尚有必做動作未確認。',complete:'全部必做動作已確認。',progress:'已完成訓練',cycle:'第幾輪',startNext:'開始下一次訓練',viewNext:'查看下一次訓練',done:'計畫已完成',notice:'整場連續引導。器械成果沿用原有訓練記錄；伸展、保持等實際成果保存於本次訓練。',record:'訓練記錄',guide:'引導成果',safety:'在舒適範圍內動作。如出現疼痛、頭暈或麻木，請停止。'}:
 {guided:'引导动作',archive:'实际引导成果保存在本次训练中，不会虚构器械记录。',start:'开始本组',resume:'继续',pause:'暂停',review:'确认本组成果',confirm:'确认实际成果',back:'返回本组',rest:'组间休息',next:'下一组',ready:'准备开始',running:'进行中',paused:'已暂停',reviewPhase:'确认实际成果',set:'第',left:'左侧',right:'右侧',reps:'实际次数',weight:'实际额外负重（kg）',hold:'每次实际保持秒数',seconds:'实际秒数',skip:'略过此动作',invalid:'请填写实际成果再确认。',partial:'部分完成 · 尚有必做动作未确认。',complete:'全部必做动作已确认。',progress:'已完成训练',cycle:'第几轮',startNext:'开始下一次训练',viewNext:'查看下一次训练',done:'计划已完成',notice:'整场连续引导。器械成果沿用原有训练记录；伸展、保持等实际成果保存于本次训练。',record:'训练记录',guide:'引导成果',safety:'在舒适范围内动作。如出现疼痛、头晕或麻木，请停止。'};
}
const axisGuideCues={
 'chin-tuck':['眼睛平视，头部水平后移，不低头或仰头。','眼睛平視，頭部水平後移，不低頭或仰頭。','Keep eyes level and glide the head back without tilting.'],
 'thoracic-extension':['滚筒置于上背，双手托头，避免过度拱腰。','滾筒置於上背，雙手托頭，避免過度拱腰。','Support the head; extend the upper back without arching the lower back.'],
 'doorway-stretch':['前臂扶门框，缓慢向前，保持舒适拉伸。','前臂扶門框，緩慢向前，保持舒適拉伸。','Use the doorway for a gentle chest stretch.'],
 'wall-angel':['缓慢向上滑动手臂，不耸肩或强迫贴墙。','緩慢向上滑動手臂，不聳肩或強迫貼牆。','Slide arms upward without shrugging or forcing wall contact.'],
 'band-row':['轻阻力，手肘向后，肩颈放松。','輕阻力，手肘向後，肩頸放鬆。','Use light resistance; pull elbows back without shrugging.'],
 'prone-y':['拇指向上，轻抬手臂，颈部自然。','拇指向上，輕抬手臂，頸部自然。','Thumbs up; gently raise arms while keeping neck neutral.'],
 'dead-bug':['对侧手脚缓慢伸展，腰背保持稳定。','對側手腳緩慢伸展，腰背保持穩定。','Slowly extend opposite arm and leg while stabilizing your trunk.'],
 'plank':['身体自然成直线，保持呼吸。','身體自然成直線，保持呼吸。','Maintain a comfortable straight line and breathe.'],
 'side-plank':['肘在肩下，髋部稳定，可屈膝降低难度。','肘在肩下，髖部穩定，可屈膝降低難度。','Elbow under shoulder; keep hips stable. Bend knees to make it easier.'],
 'reverse-crunch':['缓慢卷起骨盆，不用惯性摆腿。','緩慢捲起骨盆，不用慣性擺腿。','Curl the pelvis gently without swinging the legs.'],
 'pallof-press':['躯干保持稳定，抵抗绳索旋转。','軀幹保持穩定，抵抗繩索旋轉。','Press forward while resisting rotation.'],
 'cooldown':['放慢呼吸，温和伸展胸、肩及腿部。','放慢呼吸，溫和伸展胸、肩及腿部。','Breathe slowly and gently stretch the chest, shoulders and legs.']
};
function axisProgramGuideTitle(step){return axisProgramName(step,axisProgramLocale())}
function axisProgramRunName(run){
 const step=run?.program?.steps?.[run.index];
 return axisProgramIsFull(run)&&step?axisProgramGuideTitle(step):axisContinuityName(run.steps[run.index]);
}
function axisProgramConfirmedCount(run){
 return axisContinuityConfirmed(run).length+(axisProgramIsFull(run)?run.guided.filter(g=>g.complete).length:0);
}
function axisProgramSessionMessage(run){
 const c=axisProgramGuideCopy();
 if(!axisProgramIsFull(run))return axisProgramRunCopy().partial;
 const slot=run.program.cycle,idx=axisProgramModule.POSTURE_CONDITIONING.sessions.findIndex(s=>s.id===run.program.sessionId);
 const name=axisProgramCopy[axisProgramLocale()].sessions[idx]||run.program.sessionId;
 const cycle=axisRailCycle(slot,axisProgramModule.POSTURE_CONDITIONING.cycles);
 let text=cycle+' · '+name;
 if(['complete','done'].includes(run.stage)){
  const complete=run.program.steps.every((s,i)=>s.optional||!run.skipped.includes(i));
  text+=' · '+(complete?c.complete:c.partial);
 }
 return text;
}
function axisProgramGuideClock(g,step,now){
 if(g.phase==='rest')return axisTimedFormat(Math.max(0,g.restUntil-now)+999);
 // Elapsed time remains available on repetition work; countdown for fixed durations.
 const target=step.target.mode==='hold'?step.target.seconds[0]*1000:step.target.mode==='timed'?step.target.minutes*60000:null;
 const elapsed=axisGuideElapsed(g,now);
 return axisTimedFormat(target===null?elapsed:Math.max(0,target-elapsed)+(target>elapsed?999:0));
}
function axisProgramGuideTick(){
 const p=axisContinuityRaw(),step=p?.program?.steps?.[p.index],g=p?.guide;
 if(!axisProgramIsFull(p)||p.stage!=='running'||step?.kind!=='guide'||!g||!$('#axisStrengthSheet')?.classList.contains('show'))return;
 const now=Date.now();
 // Clock expiry never confirms a movement.
 if(g.phase==='rest'&&now>=g.restUntil){axisProgramGuideHandle('rest-done');return}
 const el=$('#axisStrengthClockValue');if(el)el.textContent=axisProgramGuideClock(g,step,now);
}
function axisProgramGuideRender(open=false){
 const p=axisContinuityRead(),step=p?.program?.steps?.[p.index],g=p?.guide;
 if(!axisProgramIsFull(p)||p.stage!=='running'||step?.kind!=='guide'||!g||axisStrengthRead()||axisTimedRead())return false;
 axisTimedHost();axisStrengthHost();
 const c=axisProgramGuideCopy(),copy=axisProgramCopy[axisProgramLocale()],t=step.target;
 const pos=axisGuidePosition(step,g.entries.length);
 const group=axisProgramLocale()==='en'?c.set+' '+pos.set+' / '+t.sets:'第 '+pos.set+' / '+t.sets+' 組';
 setText('#axisStrengthKicker','PLAY THIS · '+(p.index+1)+' / '+p.steps.length);
 setText('#axisStrengthName',axisProgramGuideTitle(step));
 setText('#axisStrengthPhase',group+(pos.side?' · '+c[pos.side]:'')+' · '+c[g.phase==='review'?'reviewPhase':g.phase]);
 setText('#axisStrengthTimeLabel',g.phase==='rest'?c.rest:(t.mode==='sets'?axisStrengthLabel('elapsed'):c.seconds));
 setText('#axisStrengthClockValue',axisProgramGuideClock(g,step,Date.now()));
 const btn=(action,label,cls='')=>'<button type="button" class="'+cls+'" data-continuity="guide-'+action+'" data-guide-revision="'+g.revision+'">'+esc(label)+'</button>';
 const target=t.mode==='sets'?axisProgramRange(t.reps)+' '+copy.rep+(t.holdSeconds?' · '+copy.hold+' '+t.holdSeconds+' '+copy.sec:''):t.mode==='hold'?axisProgramRange(t.seconds)+' '+copy.sec:t.minutes+' '+copy.min;
 const cue=axisGuideCues[step.key]?.[['zh-Hans','zh-Hant','en'].indexOf(axisProgramLocale())]||c.safety;
 const load=t.trialKg&&t.trialKg[1]>0?' · '+copy.trial+' '+axisProgramRange(t.trialKg)+' kg'+(t.loadBasis==='per-hand'?' / '+copy.hand:''):'';
 let html='<p class="axisProgramRunTarget"><strong>'+esc(axisProgramRunCopy().target)+'</strong> '+esc(target+load)+'</p><p class="axisProgramGuideCue">'+esc(cue)+'</p>';
 if(g.phase==='review'){
  const field=(id,label,placeholder,min,max,step='1',value='')=>'<label>'+esc(label)+'<input id="'+id+'" type="number" inputmode="'+(step==='1'?'numeric':'decimal')+'" min="'+min+'" max="'+max+'" step="'+step+'" placeholder="'+esc(placeholder)+'" value="'+esc(value)+'"></label>';
  if(t.mode==='sets'){
   html+='<div class="axisTimedReview">'+field('axisGuideReps',c.reps,axisProgramRange(t.reps),1,500)+field('axisGuideWeight',c.weight,'kg',0,1000,'.1',t.trialKg&&t.trialKg[1]>0?'':'0')+(t.holdSeconds?field('axisGuideHold',c.hold,String(t.holdSeconds),1,120):'')+'</div>';
  }else html+='<div class="axisTimedReview">'+field('axisGuideSeconds',c.seconds,t.mode==='hold'?axisProgramRange(t.seconds):String(t.minutes*60),1,10800,'1',g.elapsedMs>=1000?String(Math.min(10800,Math.floor(g.elapsedMs/1000))):'')+'</div>';
  html+=btn('confirm',c.confirm,'axisStrengthPrimary')+btn('back',c.back);
 }else if(g.phase==='rest')html+=btn('rest-done',c.next,'axisStrengthPrimary');
 else if(g.phase==='ready')html+=btn('start',c.start,'axisStrengthPrimary');
 else if(g.phase==='running')html+=btn('review',c.review,'axisStrengthPrimary')+btn('pause',c.pause);
 else html+=btn('start',c.resume,'axisStrengthPrimary')+btn('review',c.review);
 if(g.entries.length){
  html+='<div class="axisStrengthConfirmed">'+g.entries.map(e=>'<div class="axisStrengthSetRow"><b>'+e.set+(e.side?' · '+esc(c[e.side]):'')+'</b><span>'+esc(e.seconds!==null?e.seconds+' '+copy.sec:e.reps+' '+copy.rep+' · '+e.weightKg+' kg'+(e.holdSeconds!==null?' · '+e.holdSeconds+' '+copy.sec+'/'+copy.rep:''))+'</span></div>').join('')+'</div>';
 }
 html+='<p class="axisTimedNote">'+esc(c.archive)+'</p>'+btn('skip',c.skip,'axisStrengthQuiet')+'<button type="button" data-continuity="stop" class="axisStrengthQuiet">'+esc(axisContinuityText('stop'))+'</button>';
 $('#axisStrengthContent').innerHTML=html;
 axisRailAttach(p);
 if(open)$('#axisStrengthSheet').classList.add('show');
 return true;
}
function axisProgramGuideOpen(){
 const p=axisContinuityRead();
 if(!axisProgramIsFull(p)||p.stage!=='running'||p.program.steps[p.index]?.kind!=='guide'||axisStrengthRead()||axisTimedRead()||axisPreplayRead()||axis832Conflict())return false;
 try{if(!p.guide&&!axisContinuityWrite(axisContinuityGuide(p,'open',Date.now())))return false;
  const ok=axisProgramGuideRender(true);axisContinuityRenderToday();return ok;
 }catch(err){console.warn('[AXIS guided open]',err);return false}
}
function axisProgramGuideHandle(action,button){
 const p=axisContinuityRead(),step=p?.program?.steps?.[p.index],g=p?.guide;
 if(!axisProgramIsFull(p)||p.stage!=='running'||step?.kind!=='guide'||!g)return false;
 if(button&&Number(button.dataset.guideRevision)!==g.revision)return false;
 try{
  if(action==='skip'){
   if(!confirm(axisProgramGuideCopy().skip+'?'))return false;
   if(!axisContinuityWrite(axisContinuitySkip(p)))return false;
   return axisContinuityRenderStage();
  }
  const read=id=>{const value=$('#'+id)?.value?.trim();return value?Number(value):null};
  const payload=action==='confirm'?{revision:g.revision,reps:read('axisGuideReps'),weightKg:read('axisGuideWeight'),holdSeconds:read('axisGuideHold'),seconds:read('axisGuideSeconds')}:undefined;
  const next=axisContinuityGuide(p,action,Date.now(),payload);
  if(!axisContinuityWrite(next))return false;
  if(next.stage==='running')axisProgramGuideRender();
  else axisContinuityRenderStage();
  axisContinuityRenderToday();
  return true;
 }catch(e){console.warn('[AXIS guided action]',e);toast(axisProgramGuideCopy().invalid);return false}
}
