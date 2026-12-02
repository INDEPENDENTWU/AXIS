/* Shared read-only history for the existing Session detail and Training Report.
 * Printable markup uses the same projection, not a second report data owner. */
function axisProgramHistoryHtml(session){
 const h=axisProgramHistory(axisProgramModule.POSTURE_CONDITIONING,session);
 if(!h)return '';
 const lang=axisProgramLocale(),c=axisProgramCopy[lang],g=axisProgramGuideCopy();
 const words=lang==='en'?{heading:'Training program',confirmed:'Confirmed',partial:'Partial result',skipped:'Skipped',missing:'Result unavailable',cycle:'Cycle',guided:'Guided measurements',complete:'Required movements confirmed',incomplete:'Incomplete or missing evidence',unit:'set',body:'Bodyweight'}:lang==='zh-Hant'?{heading:'訓練計畫',confirmed:'已確認',partial:'部分成果',skipped:'已略過',missing:'成果無法核對',cycle:'循環',guided:'引導動作成果',complete:'必做動作已確認',incomplete:'未完整完成或缺少成果',unit:'組',body:'徒手'}:{heading:'训练计划',confirmed:'已确认',partial:'部分成果',skipped:'已略过',missing:'成果无法核对',cycle:'循环',guided:'引导动作成果',complete:'必做动作已确认',incomplete:'未完整完成或缺少成果',unit:'组',body:'徒手'};
 const label=words.cycle+' '+h.cycle+' · '+c.sessions[h.sessionIndex];
 const rows=h.rows.filter(r=>r.kind==='guide'||r.status!=='confirmed').map(r=>{
  const result=r.entries.map(e=>{
   const pos=String(e.set)+' '+words.unit+(e.side?' · '+g[e.side]:'');
   const actual=e.seconds!==null?e.seconds+' '+c.sec:e.reps+' '+c.rep+(e.weightKg===0?' · '+words.body:' · '+e.weightKg+' kg')+(e.holdSeconds===null?'':' · '+c.hold+' '+e.holdSeconds+' '+c.sec);
   return '<div class="axisProgramHistoryEntry"><span>'+esc(pos)+'</span><b>'+esc(actual)+'</b></div>';
  }).join('');
  return '<div class="axisProgramHistoryMovement" data-program-history-step="'+esc(r.key)+'"><div class="axisProgramHistoryName"><b>'+esc(axisProgramName(r,lang))+'</b><small>'+esc(words[r.status])+'</small></div>'+result+'</div>';
 }).join('');
 return '<section class="axisProgramHistory" data-program-history><h3>'+esc(words.heading)+'</h3><div class="axisProgramHistoryHead"><strong>'+esc(label)+'</strong><span>'+h.confirmed+' / '+h.total+' · '+esc(words.confirmed)+'</span></div><p>'+esc(h.complete?words.complete:words.incomplete)+'</p>'+(rows?'<div class="axisProgramHistoryRows"><h4>'+esc(words.guided)+'</h4>'+rows+'</div>':'')+'</section>';
}
function axisProgramAppendHistory(session){
 const host=$('#detail');
 if(!host||host.querySelector('[data-program-history]'))return;
 const html=axisProgramHistoryHtml(session);
 if(!html)return;
 const actions=host.querySelector('.detailActions');
 if(actions)actions.insertAdjacentHTML('beforebegin',html);else host.insertAdjacentHTML('beforeend',html);
}
