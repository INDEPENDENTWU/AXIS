/* Training Program preview: a presentation inside the existing Today owner.
 * It never launches, persists or records exercise. No second timer or writer.
 */
let axisProgramSessionIndex=0,axisProgramFirstCycle=true,axisProgramExpanded=false,axisProgramLastSlot=null;
let axisProgramEditId=null,axisProgramEdits=Object.create(null),axisRailReturnId=null;
const axisProgramCopy={
 'zh-Hant':{name:'體態與體能',title:'訓練計畫',meta:'5 次訓練 / 輪 · 4 輪 · 每次 90–120 分鐘',preview:'計畫預覽',pending:'完整連續執行尚未接入。此處可查看每次安排；不會建立訓練記錄。',session:'訓練',first:'第一輪適應',regular:'後續目標',stage:['熱身','體態矯正','輕量啟動','集中力量','有氧','放鬆'],sessions:['背部・厚度','核心・下半身','肩部','核心・穩定','背部・寬度'],set:'組',rep:'次',sec:'秒',min:'分鐘',rest:'休息',each:'每側',hand:'每手',body:'徒手',lowest:'器械最低阻力試做',trial:'試重',optional:'選做',easy:'輕鬆',moderate:'中等強度',hold:'每次維持',hint:'重量依動作品質及恢復調整，不必強制加重。'},
 'zh-Hans':{name:'体态与体能',title:'训练计划',meta:'5 次训练 / 轮 · 4 轮 · 每次 90–120 分钟',preview:'计划预览',pending:'完整连续执行尚未接入。此处可查看每次安排；不会建立训练记录。',session:'训练',first:'第一轮适应',regular:'后续目标',stage:['热身','体态矫正','轻量启动','集中力量','有氧','放松'],sessions:['背部・厚度','核心・下半身','肩部','核心・稳定','背部・宽度'],set:'组',rep:'次',sec:'秒',min:'分钟',rest:'休息',each:'每侧',hand:'每手',body:'徒手',lowest:'器械最低阻力试做',trial:'试重',optional:'选做',easy:'轻松',moderate:'中等强度',hold:'每次保持',hint:'重量依动作质量及恢复调整，不必强制加重。'},
 en:{name:'Posture & conditioning',title:'Training program',meta:'5 sessions / cycle · 4 cycles · 90–120 min each',preview:'Plan preview',pending:'Full guided execution is not connected yet. Preview sessions here; no workout is recorded.',session:'Session',first:'First cycle',regular:'Later target',stage:['Warm-up','Posture','Light activation','Strength','Cardio','Cool-down'],sessions:['Back · thickness','Core · lower body','Shoulders','Core · stability','Back · width'],set:'sets',rep:'reps',sec:'s',min:'min',rest:'Rest',each:'each side',hand:'per hand',body:'Bodyweight',lowest:'Trial at lowest machine resistance',trial:'Trial',optional:'Optional',easy:'Easy',moderate:'Moderate',hold:'Hold each',hint:'Adjust loads for form and recovery; increases are not mandatory.'}
};
const axisProgramNames={
 'treadmill':['跑步机','Treadmill'],'chin-tuck':['下巴内收','Chin tuck'],'thoracic-extension':['滚筒胸椎伸展','Foam roller thoracic extension'],'doorway-stretch':['门框胸肌伸展','Doorway chest stretch'],'wall-angel':['靠墙天使','Wall angel'],'band-row':['轻量弹力带划船','Light band row'],'prone-y':['俯卧 Y 字抬手','Prone Y raise'],'row':['坐姿划船','Seated row'],'chest-row':['胸部支撑划船','Chest-supported row'],'face-pull':['绳索面拉','Face pull'],'chest-press':['器械胸推','Chest press'],'leg-press':['腿推机','Leg press'],'glute-bridge':['臀桥','Glute bridge'],'dead-bug':['死虫式','Dead bug'],'plank':['平板支撑','Plank'],'shoulder-press':['器械肩推','Shoulder press'],'lateral-raise':['哑铃侧平举','Lateral raise'],'reverse-fly':['反向飞鸟','Reverse fly'],'goblet-squat':['高脚杯深蹲','Goblet squat'],'leg-curl':['腿后勾机','Leg curl'],'reverse-crunch':['反向卷腹','Reverse crunch'],'side-plank':['侧平板支撑','Side plank'],'pallof-press':['绳索抗旋转','Pallof press'],'lat-pulldown':['滑轮下拉','Lat pulldown'],'straight-arm-pulldown':['直臂下拉','Straight-arm pulldown'],'cooldown':['舒缓伸展','Gentle stretch']
};
function axisProgramLocale(){
 const lang=(D.documentElement.lang||'').toLowerCase();
 return lang.startsWith('en')?'en':/hant|tw|hk/.test(lang)?'zh-Hant':'zh-Hans';
}
function axisProgramName(step,lang){
 if(step.key==='treadmill'){
  if(step.stage==='warmup')return lang==='en'?'Treadmill warm-up':lang==='zh-Hant'?'跑步機熱身':'跑步机热身';
  return lang==='en'?'Incline walk':lang==='zh-Hant'?'坡度快走':'坡度快走';
 }
 return lang==='zh-Hant'?step.label:axisProgramNames[step.key]?.[lang==='en'?1:0]||step.label;
}
function axisProgramRange(a){return a[0]===a[1]?String(a[0]):a.join('–')}
function axisProgramEditCopy(){
 const lang=axisProgramLocale();
 return lang==='en'?{edit:'Adjust this session',done:'Done',reset:'Restore defaults',step:'Movement',hint:'Only this upcoming session. Targets are saved when you start. Actual results stay separate.',invalid:'Use a number within the displayed range.',fields:{sets:'Sets',reps:'Reps per set',seconds:'Hold seconds',minutes:'Minutes',holdSeconds:'Seconds per rep',restSeconds:'Rest seconds',trialKg:'Trial load (kg)'}}:
 lang==='zh-Hant'?{edit:'調整本次計畫',done:'完成調整',reset:'恢復預設',step:'動作',hint:'只調整下一次訓練，開始後保存目標；實際成果分開記錄。',invalid:'請輸入有效範圍內的數值。',fields:{sets:'組數',reps:'每組次數',seconds:'保持秒數',minutes:'分鐘',holdSeconds:'每次保持秒數',restSeconds:'休息秒數',trialKg:'試重（kg）'}}:
 {edit:'调整本次计划',done:'完成调整',reset:'恢复默认',step:'动作',hint:'仅调整下一次训练，开始后保存目标；实际成果分开记录。',invalid:'请输入有效范围内的数值。',fields:{sets:'组数',reps:'每组次数',seconds:'保持秒数',minutes:'分钟',holdSeconds:'每次保持秒数',restSeconds:'休息秒数',trialKg:'试重（kg）'}};
}
function axisProgramTargetFor(step,cycle){
 const next=axisProgramNextSlot().next;
 if(!next||next.cycle!==cycle||!axisProgramModule.POSTURE_CONDITIONING.sessions[next.sessionIndex].steps.some(s=>s.id===step.id))return axisProgramModule.initialTarget(step,cycle);
 return axisProgramModule.programEditedTarget(step,cycle,axisProgramEdits[step.id]||{});
}
function axisProgramEditMarkup(session,next,isNext,c){
 if(!isNext||!next)return '';
 const words=axisProgramEditCopy(),label=axisProgramLocale();
 const edit=axisProgramEditId!==null;
 const button=(action,text)=>'<button type="button" class="axisContinuityQuiet" data-program-edit="'+action+'">'+esc(text)+'</button>';
 if(!edit)return button('open',words.edit);
 const step=session.steps.find(s=>s.id===axisProgramEditId)||session.steps[0],t=axisProgramModule.initialTarget(step,next.cycle),o=axisProgramEdits[step.id]||{};
 const fields=axisProgramModule.programEditableFields(step,next.cycle).map(f=>{
  const value=Object.hasOwn(o,f.key)?String(o[f.key]):'';
  const original=Array.isArray(t[f.key])?axisProgramRange(t[f.key]):t[f.key]===null?c.lowest:String(t[f.key]);
  const unit=f.key==='trialKg'&&t.loadBasis==='per-hand'?' / '+c.hand:'';
  return '<label class="axisProgramField"><span>'+esc(words.fields[f.key]+unit)+'</span><input type="number" inputmode="'+(f.step===1?'numeric':'decimal')+'" data-program-field="'+f.key+'" min="'+f.min+'" max="'+f.max+'" step="'+f.step+'" placeholder="'+esc(original)+'" value="'+esc(value)+'"></label>';
 }).join('');
 return '<div class="axisProgramEditor"><label class="axisProgramField"><span>'+esc(words.step)+'</span><select data-program-editor-step>'+session.steps.map(s=>'<option value="'+esc(s.id)+'"'+(s.id===step.id?' selected':'')+'>'+esc(axisProgramName(s,label))+'</option>').join('')+'</select></label><div class="axisProgramFields">'+fields+'</div><p>'+esc(words.hint)+'</p><div class="axisProgramFields">'+button('reset',words.reset)+button('done',words.done)+'</div></div>';
}
function axisProgramTargets(step,copy,cycle,edited){
 const t=edited?axisProgramTargetFor(step,cycle):axisProgramModule.initialTarget(step,cycle);
 const main=t.minutes?t.minutes+' '+copy.min+' · '+(t.effort==='moderate'?copy.moderate:copy.easy):
  t.sets+' '+copy.set+' × '+axisProgramRange(t.reps||t.seconds)+' '+(t.reps?copy.rep:copy.sec)+(t.side?' / '+copy.each:'');
 const detail=[];
 if(Object.hasOwn(t,'trialKg'))detail.push(t.trialKg===null?copy.lowest:t.trialKg[1]===0?copy.body:copy.trial+' '+axisProgramRange(t.trialKg)+' kg'+(t.loadBasis==='per-hand'?' / '+copy.hand:''));
 if(t.holdSeconds)detail.push(copy.hold+' '+t.holdSeconds+' '+copy.sec);
 if(t.restSeconds)detail.push(copy.rest+' '+t.restSeconds+' '+copy.sec);
 if(t.trialInclinePercent)detail.push(axisProgramRange(t.trialInclinePercent)+'%');
 if(step.optional)detail.push(copy.optional);
 return {main,detail:detail.join(' · ')};
}
function axisProgramRenderPreview(host){
 if(!host||axisContinuityRead()||state.active||axisStrengthRead()||axisTimedRead()||axisPreplayRead()||axis832Conflict())return;
 const lang=axisProgramLocale(),c=axisProgramCopy[lang],program=axisProgramModule.POSTURE_CONDITIONING;
 const progress=axisProgramNextSlot(),next=progress.next,guideCopy=axisProgramGuideCopy(),slotKey=next?String(next.slot):'done';
 if(axisProgramLastSlot!==slotKey){axisProgramLastSlot=slotKey;axisProgramEditId=null;axisRailReturnId=null;axisProgramEdits=Object.create(null);if(next){axisProgramSessionIndex=next.sessionIndex;axisProgramFirstCycle=next.cycle===1}}
 const session=program.sessions[axisProgramSessionIndex],rail=axisRailWords();
 const stages=['warmup','posture','activation','strength','cardio','cooldown'];
 const copy=axisProgramRunCopy();
 let plan=null;
 try{plan=axisProgramRecordable(program,axisProgramSessionIndex,axisProgramFirstCycle?1:2,axis831ExactFlowEq,axisProgramModule.initialTarget)}catch{}
 const available=new Set(plan?.steps.map(s=>s.id)||[]);
 const isNext=!!next&&axisProgramSessionIndex===next.sessionIndex&&axisProgramFirstCycle===(next.cycle===1);
 const nextLabel=next?axisRailCycle(next.cycle,program.cycles)+' · '+c.sessions[next.sessionIndex]:guideCopy.done;
 const progressLabel=guideCopy.progress+' '+progress.completed+' / '+progress.total;
 const action=next?'<button type="button" class="axisProgramStart '+(isNext?'axisContinuityPrimary':'')+'" data-program-start="'+(isNext?'start':'next')+'">'+esc((isNext?guideCopy.startNext:guideCopy.viewNext)+' · '+nextLabel)+'</button>':'';

 const select='<label class="axisProgramField"><span>'+esc(c.session)+'</span><select data-program="session" aria-label="'+esc(c.session)+'">'+program.sessions.map((s,i)=>'<option value="'+i+'"'+(i===axisProgramSessionIndex?' selected':'')+'>'+String(i+1).padStart(2,'0')+' · '+esc(c.sessions[i])+'</option>').join('')+'</select></label>';
 const phase='<label class="axisProgramField"><span>'+esc(c.title)+'</span><select data-program="phase" aria-label="'+esc(c.title)+'"><option value="first"'+(axisProgramFirstCycle?' selected':'')+'>'+esc(c.first)+'</option><option value="regular"'+(!axisProgramFirstCycle?' selected':'')+'>'+esc(c.regular)+'</option></select></label>';
 const editor=axisProgramEditMarkup(session,next,isNext,c);
 const inline=isNext&&session.steps.some(step=>step.id===axisProgramEditId);
 const rows=stages.map((stage,index)=>{
  const steps=session.steps.filter(s=>s.stage===stage);
  if(!steps.length)return '';
  return '<section class="axisProgramStage" id="axis-rail-'+stage+'"><div class="axisRailHeading"><h4 tabindex="-1">'+esc(c.stage[index])+'</h4>'+
   '<button type="button" data-program-back="'+stage+'">'+esc(rail.back)+' <span aria-hidden="true">↑</span></button></div>'+steps.map(step=>{
   const t=axisProgramTargets(step,c,isNext?next.cycle:axisProgramFirstCycle?1:2,isNext);
   const name=axisProgramName(step,lang);
   const meta=[t.detail,available.has(step.id)?guideCopy.record:guideCopy.guide].filter(Boolean).join(' · ');
   const changed=isNext&&Object.keys(axisProgramEdits[step.id]||{}).length>0;
   const editing=inline&&axisProgramEditId===step.id;
   const content='<span class="axisProgramRowName">'+esc(name)+'</span><span class="axisProgramTarget">'+esc(t.main)+'</span>'+
    '<small>'+esc(meta)+'</small><span class="axisRailEditHint">'+esc((changed?rail.changes+' · ':'')+(isNext?editing?axisProgramEditCopy().done:rail.edit:''))+'</span>';
   const control=isNext?'<button type="button" class="axisRailRow" data-program-adjust="'+esc(step.id)+'" aria-expanded="'+editing+'">'+content+'</button>':
    '<div class="axisRailRow">'+content+'</div>';
   return '<div class="axisProgramRow" data-program-row="'+esc(step.id)+'">'+control+(editing?editor:'')+'</div>';
  }).join('')+'</section>';
 }).join('');
 host.insertAdjacentHTML('beforeend','<details class="axisProgramPreview" id="axisProgramPreview"'+(axisProgramExpanded?' open':'')+'><summary><span><small>'+esc(c.title)+'</small><strong>'+esc(c.name)+'</strong><small>'+esc(progressLabel+' · '+nextLabel)+'</small></span></summary><div class="axisProgramBody"><p class="axisProgramNotice">'+esc(guideCopy.notice)+'</p><p>'+esc(c.meta)+'</p><div class="axisProgramProgress" role="progressbar" aria-valuemin="0" aria-valuemax="'+progress.total+'" aria-valuenow="'+progress.completed+'" aria-label="'+esc(guideCopy.progress)+'"><i style="width:'+Math.round(progress.completed/progress.total*100)+'%"></i></div><div class="axisProgramFields">'+select+phase+'</div>'+action+(inline?'':editor)+'<div class="axisRailPlanTitle">'+esc(rail.plan)+' · '+session.steps.length+' '+esc(rail.count)+(isNext?'':' · '+esc(rail.view))+'</div>'+axisRailStageLinks(session,stages,c)+'<div class="axisProgramStages">'+rows+'</div><p>'+esc(c.hint)+'</p></div></details>');
 const details=host.querySelector('#axisProgramPreview');
 const redraw=(selector)=>{
  axisProgramExpanded=true;details.remove();axisProgramRenderPreview(host);
  if(selector)axisRailReveal(host.querySelector(selector));
 };
 details.addEventListener('click',e=>{
  const control=e.target.closest('button');
  if(!control||!details.isConnected||!details.contains(control))return;
  const {programJump:jump,programBack:back,programAdjust:adjust,programEdit:action}=control.dataset;
  if(jump||back){
   const stage=jump||back;
   if(stages.includes(stage))axisRailReveal(details.querySelector(jump?'#axis-rail-'+stage+' h4':'[data-program-jump="'+stage+'"]'));
   return;
  }
  if(!isNext)return;
  const done=()=>{
   const returnStep=axisRailReturnId;
   axisProgramEditId=null;axisRailReturnId=null;
   redraw(returnStep?'[data-program-adjust="'+returnStep+'"]':'[data-program-edit="open"]');
  };
  if(adjust&&session.steps.some(step=>step.id===adjust)){
   if(axisProgramEditId===adjust){done();return}
   axisProgramEditId=adjust;axisRailReturnId=adjust;
   redraw('[data-program-editor-step]');return;
  }
  if(action==='open'){axisRailReturnId=null;axisProgramEditId=session.steps[0].id;redraw('[data-program-editor-step]')}
  else if(action==='reset'){axisProgramEdits=Object.create(null);redraw('[data-program-edit="reset"]')}
  else if(action==='done')done();
 });
 details.addEventListener('change',e=>{
  if(!isNext)return;
  if(e.target.matches('[data-program-editor-step]')){
   if(session.steps.some(s=>s.id===e.target.value)){axisProgramEditId=e.target.value;redraw('[data-program-editor-step]')}
   return;
  }
  const field=e.target.dataset.programField;
  if(!field)return;
  const step=session.steps.find(s=>s.id===axisProgramEditId);
  if(!step)return;
  const nextOverride={...(axisProgramEdits[step.id]||{})};
  if(e.target.value.trim()==='')delete nextOverride[field];
  else nextOverride[field]=Number(e.target.value);
  try{
   axisProgramModule.programEditedTarget(step,next.cycle,nextOverride);
   axisProgramEdits[step.id]=nextOverride;
  }catch{
   toast(axisProgramEditCopy().invalid);
   e.target.value=Object.hasOwn(axisProgramEdits[step.id]||{},field)?String(axisProgramEdits[step.id][field]):'';
   return;
  }
  // Preserve focus and the next tap: updating a number must not replace the form.
  const row=Array.from(details.querySelectorAll('[data-program-row]')).find(el=>el.dataset.programRow===step.id);
  if(row){
   const t=axisProgramTargets(step,c,next.cycle,true);
   row.querySelector('.axisProgramTarget').textContent=t.main;
   row.querySelector('.axisRailEditHint').textContent=(Object.keys(nextOverride).length?rail.changes+' · ':'')+axisProgramEditCopy().done;
   row.querySelector('small').textContent=[t.detail,available.has(step.id)?guideCopy.record:guideCopy.guide].filter(Boolean).join(' · ');
  }
 });
 details.querySelector('[data-program-start]')?.addEventListener('click',e=>{
  const button=e.currentTarget;
  if(button.dataset.programStart==='next'&&next){axisProgramSessionIndex=next.sessionIndex;axisProgramFirstCycle=next.cycle===1;axisProgramExpanded=true;details.remove();axisProgramRenderPreview(host);host.querySelector('[data-program-start]')?.focus({preventScroll:true});return}
  button.disabled=true;
  if(!axisProgramStartNext()){
   toast(copy.failed);if(e.currentTarget.isConnected)e.currentTarget.disabled=false;
  }
 });
 details.addEventListener('toggle',()=>{if(details.isConnected)axisProgramExpanded=details.open});
 details.addEventListener('change',e=>{
  const key=e.target?.dataset?.program;
  if(key==='session'){
   const n=Number(e.target.value);
   if(!Number.isInteger(n)||n<0||n>=program.sessions.length)return;
   axisProgramSessionIndex=n;
  }else if(key==='phase'){axisProgramFirstCycle=e.target.value==='first'}else return;
  axisProgramExpanded=true;
  axisProgramEditId=null;axisRailReturnId=null;
  details.remove();
  axisProgramRenderPreview(host);
  host.querySelector('[data-program="'+key+'"]')?.focus({preventScroll:true});
 });
}

function axisProgramRunCopy(){
 const lang=axisProgramLocale();
 return lang==='en'?{partial:'Recordable portion only · not a completed program cycle',start:'Start recordable portion',notice:'Recordable items use existing timers and records. Remaining items are manual for now and do not count as completed.',failed:'Unable to start. Resume from Today if the run was retained.',recordable:'Recordable',manual:'Manual only',target:'Planned target'}:
 lang==='zh-Hant'?{partial:'可記錄部分 · 不計為完整計畫循環',start:'開始可記錄部分',notice:'可記錄項目使用現有計時與記錄；其餘動作目前需自行完成，不會計為已完成。',failed:'未能啟動；若安排已保留，請從 Today 繼續。',recordable:'可記錄',manual:'暫需自行完成',target:'本項目標'}:
 {partial:'可记录部分 · 不计为完整计划循环',start:'开始可记录部分',notice:'可记录项目使用现有计时与记录；其余动作目前需自行完成，不会计为已完成。',failed:'未能启动；若安排已保留，请从 Today 继续。',recordable:'可记录',manual:'暂需自行完成',target:'本项目标'};
}
function axisProgramDecorateRun(run){
 const body=$('#axisStrengthContent'),step=run.program.steps[run.index],c=axisProgramCopy[axisProgramLocale()],copy=axisProgramRunCopy();
 if(!body||!step||body.querySelector('.axisProgramRunTarget'))return;
 const t=step.target;
 const main=step.kind==='strength'?t.sets+' '+c.set+' × '+axisProgramRange(t.reps)+' '+c.rep+' · '+c.rest+' '+t.restSeconds+' '+c.sec:t.minutes+' '+c.min+' · '+(t.effort==='moderate'?c.moderate:c.easy);
 const load=step.kind==='strength'?(t.trialKg===null?c.lowest:t.trialKg[1]===0?c.body:c.trial+' '+axisProgramRange(t.trialKg)+' kg'+(t.loadBasis==='per-hand'?' / '+c.hand:'')):'';
 body.insertAdjacentHTML('afterbegin','<p class="axisProgramRunTarget"><strong>'+esc(copy.target)+'</strong> '+esc(main)+(load?' · '+esc(load):'')+'</p>');
}
