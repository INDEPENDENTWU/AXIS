/* AXIS 8.36 / practice rail. A read-only view inside Today and the existing
 * execution sheet. Decisions, timers, recordings and persistence remain upstream. */
function axisRailWords(){
 const locale=axisProgramLocale();
 if(locale==='en')return {
  today:'Today',practice:'Practice',all:'All',strength:'Strength',cardio:'Cardio',go:'Start',
  browse:'Find another movement',less:'Close search',query:'Movement or muscle',empty:'No matches. Try another movement or muscle.',clear:'Clear',
  plan:'Session outline',changes:'Adjusted',edit:'Adjust target',jump:'Jump to a stage',back:'Back to stages',list:'Movement order',
  now:'Now',next:'Next',later:'Planned',partial:'Partial',absent:'Unverified',summary:'Session review',remaining:'Remaining',
  short:'First 2 only',sets:'sets',min:'min',view:'Preview only',count:'movements',pick:'Start with one movement',choose:'Choose any movement. Starting alone does not create a result.'
 };
 if(locale==='zh-Hant')return {
  today:'今天',practice:'訓練',all:'全部',strength:'力量',cardio:'有氧',go:'開始',
  browse:'找其他動作',less:'收起搜尋',query:'輸入動作或肌群',empty:'找不到符合項目，試試其他動作或肌群。',clear:'清除',
  plan:'本次安排',changes:'已調整',edit:'調整目標',jump:'直達訓練階段',back:'回到階段',list:'動作順序',
  now:'目前',next:'接下來',later:'預定',partial:'部分完成',absent:'待核實',summary:'本次回顧',remaining:'尚餘',
  short:'只練前兩項',sets:'組',min:'分鐘',view:'僅供預覽',count:'項動作',pick:'先練哪個動作？',choose:'選一個就能開始。確認成果後，才會寫入紀錄。'
 };
 return {
  today:'今天',practice:'训练',all:'全部',strength:'力量',cardio:'有氧',go:'开始',
  browse:'找其他动作',less:'收起搜索',query:'输入动作或肌群',empty:'找不到符合项目，试试其他动作或肌群。',clear:'清除',
  plan:'本次安排',changes:'已调整',edit:'调整目标',jump:'直达训练阶段',back:'回到阶段',list:'动作顺序',
  now:'当前',next:'接下来',later:'预定',partial:'部分完成',absent:'待核实',summary:'本次回顾',remaining:'尚余',
  short:'只练前两项',sets:'组',min:'分钟',view:'仅供预览',count:'项动作',pick:'先练哪个动作？',choose:'选一个就能开始。确认成果后，才会写入记录。'
 };
}
function axisRailSteps(run,verified){
 const recorded=new Set(verified.map(f=>f.index)),skips=new Set(run.skipped);
 const full=axisProgramIsFull(run);
 const guided=new Map(full?run.guided.map(g=>[g.index,g]):[]);
 return run.steps.map((id,i)=>{
  const g=guided.get(i);
  const state=recorded.has(i)||g?.complete?'actual':
   skips.has(i)?(g?.entries?.length?'partial':'missed'):
   i<run.index?'absent':i===run.index?(run.stage==='between'?'next':'now'):'later';
  return {state,name:full?axisProgramGuideTitle(run.program.steps[i]):axisContinuityName(id)};
 });
}
function axisRailTransition(run,verified){
 const previous=axisRailSteps(run,verified)[run.index-1]?.state;
 const words=axisRailWords();
 // A skipped or partially reviewed movement must never announce "Saved".
 if(previous==='actual')return axisContinuityText('between');
 return (previous==='missed'?axisContinuityText('missed'):words[previous]||words.absent)+' · '+words.next;
}
function axisPracticeRail(run,verified=axisContinuityConfirmed(run)){
 const w=axisRailWords(),steps=axisRailSteps(run,verified);
 const label=k=>k==='actual'||k==='missed'?axisContinuityText(k):w[k];
 const current=run.stage==='running'?steps[run.index+1]:null;
 const title=current?w.next+' · '+current.name:run.index===steps.length?w.summary:w.list;
 const marks=steps.map(s=>'<i data-rail-state="'+s.state+'"></i>').join('');
 const items=steps.map((s,i)=>'<li data-rail-state="'+s.state+'"'+(i===run.index?' aria-current="step"':'')+'>'+
  '<span>'+String(i+1).padStart(2,'0')+'</span><b>'+esc(s.name)+'</b><small>'+esc(label(s.state))+'</small></li>').join('');
 return '<details class="axisPracticeRail"><summary><span>'+esc(title)+'</span>'+
  '<span class="axisRailMarks" aria-hidden="true">'+marks+'</span></summary>'+
  '<ol aria-label="'+esc(w.list)+'">'+items+'</ol></details>';
}
function axisRailAttach(run){
 const host=$('#axisStrengthContent');
 if(!host||host.querySelector('.axisPracticeRail'))return;
 // Place navigation after the working controls, never between a clock and its action.
 host.insertAdjacentHTML('beforeend',axisPracticeRail(run));
}
function axisRailStageLinks(session,stages,c){
 const w=axisRailWords();
 const links=stages.map((stage,i)=>{
  const steps=session.steps.filter(s=>s.stage===stage);
  if(!steps.length)return '';
  const marks=steps.map(()=>'<i></i>').join('');
  return '<button type="button" data-program-jump="'+stage+'" aria-controls="axis-rail-'+stage+'">'+
   '<span>'+esc(c.stage[i])+'</span><small>'+steps.length+'</small>'+
   '<span aria-hidden="true" class="axisRailMarks">'+marks+'</span></button>';
 }).join('');
 return '<nav class="axisProgramRailNav" aria-label="'+esc(w.jump)+'">'+links+'</nav>';
}
function axisRailReveal(node){
 if(!node)return;
 node.focus({preventScroll:true});
 node.scrollIntoView({behavior:'instant',block:'center',inline:'nearest'});
}
function axisRailMovementNames(text){
 return String(text??'').normalize('NFKC').toLocaleLowerCase().trim().split(/\s+/u).filter(Boolean);
}
function axisRailMatches(item,category,query){
 if(category!=='all'&&item.type!==category)return false;
 const terms=axisRailMovementNames(query);
 const haystack=axisRailMovementNames([item.name,...(Array.isArray(item.muscles)?item.muscles:[])].join(' ')).join(' ');
 return terms.every(term=>haystack.includes(term));
}

function axisRailPhase(run){
 const current=run.steps[run.index];
 const draft=axisStrengthRead()||axisTimedRead();
 const phase=run.guide?.phase||(draft?.objectId===current?draft.phase:null);
 const c=axisProgramGuideCopy();
 return phase==='paused'?c.paused:phase==='review'?c.reviewPhase:
  phase==='rest'?c.rest:phase==='ready'?c.ready:phase==='running'?axisContinuityText('doing'):axisRailWords().now;
}
function axisRailReturnToToday(){
 // React only to the existing live sheet's dismissal; never to clock ticks.
 if(!$('#axisContinuityToday')||!axisContinuityRaw())return;
 axisContinuityRenderToday();
 const owner=$('#axisContinuityToday [data-continuity="resume"]')||$('#axisContinuityToday .axisContinuityPrimary');
 owner?.focus();
}
function axisRailCycle(cycle,total){
 const lang=axisProgramLocale(),order=cycle+' / '+total;
 return lang==='en'?'Cycle '+order:'第 '+order+(lang==='zh-Hant'?' 輪':' 轮');
}
