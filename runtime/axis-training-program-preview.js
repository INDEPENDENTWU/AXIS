/* Training Program preview: a presentation inside the existing Today owner.
 * It never launches, persists or records exercise. No second timer or writer.
 */
let axisProgramSessionIndex=0,axisProgramFirstCycle=true,axisProgramExpanded=false;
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
function axisProgramTargets(step,copy){
 const t=axisProgramModule.initialTarget(step,axisProgramFirstCycle?1:2);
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
 const session=program.sessions[axisProgramSessionIndex];
 const stages=['warmup','posture','activation','strength','cardio','cooldown'];
 const select='<label class="axisProgramField"><span>'+esc(c.session)+'</span><select data-program="session" aria-label="'+esc(c.session)+'">'+program.sessions.map((s,i)=>'<option value="'+i+'"'+(i===axisProgramSessionIndex?' selected':'')+'>'+String(i+1).padStart(2,'0')+' · '+esc(c.sessions[i])+'</option>').join('')+'</select></label>';
 const phase='<label class="axisProgramField"><span>'+esc(c.title)+'</span><select data-program="phase" aria-label="'+esc(c.title)+'"><option value="first"'+(axisProgramFirstCycle?' selected':'')+'>'+esc(c.first)+'</option><option value="regular"'+(!axisProgramFirstCycle?' selected':'')+'>'+esc(c.regular)+'</option></select></label>';
 const rows=stages.map((stage,index)=>{
  const steps=session.steps.filter(s=>s.stage===stage);
  if(!steps.length)return '';
  return '<section class="axisProgramStage"><h4>'+esc(c.stage[index])+'</h4>'+steps.map(step=>{
   const t=axisProgramTargets(step,c);
   return '<div class="axisProgramRow"><div class="axisProgramRowName">'+esc(axisProgramName(step,lang))+'</div><div class="axisProgramTarget">'+esc(t.main)+'</div>'+(t.detail?'<small>'+esc(t.detail)+'</small>':'')+'</div>';
  }).join('')+'</section>';
 }).join('');
 host.insertAdjacentHTML('beforeend','<details class="axisProgramPreview" id="axisProgramPreview"'+(axisProgramExpanded?' open':'')+'><summary><span><small>'+esc(c.title)+'</small><strong>'+esc(c.name)+'</strong><small>'+esc(c.meta)+'</small></span></summary><div class="axisProgramBody"><p class="axisProgramNotice">'+esc(c.pending)+'</p><div class="axisProgramFields">'+select+phase+'</div><div class="axisProgramStages">'+rows+'</div><p>'+esc(c.hint)+'</p></div></details>');
 const details=host.querySelector('#axisProgramPreview');
 details.addEventListener('toggle',()=>{if(details.isConnected)axisProgramExpanded=details.open});
 details.addEventListener('change',e=>{
  const key=e.target?.dataset?.program;
  if(key==='session'){
   const n=Number(e.target.value);
   if(!Number.isInteger(n)||n<0||n>=program.sessions.length)return;
   axisProgramSessionIndex=n;
  }else if(key==='phase'){axisProgramFirstCycle=e.target.value==='first'}else return;
  axisProgramExpanded=true;
  details.remove();
  axisProgramRenderPreview(host);
  host.querySelector('[data-program="'+key+'"]')?.focus({preventScroll:true});
 });
}
