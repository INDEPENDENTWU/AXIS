import assert from 'node:assert/strict';
const {chromium,webkit}=await import('playwright');
const engine=process.env.AXIS_ENGINE||'chromium';
const browser=await (engine==='webkit'?webkit:chromium).launch({headless:true,...(engine==='chromium'?{args:['--no-sandbox'],...(process.env.CHROME_BIN?{executablePath:process.env.CHROME_BIN}:{})}: {})});
try{
 const context=await browser.newContext({viewport:{width:390,height:844},locale:'zh-TW',hasTouch:true,isMobile:engine==='webkit'});
 const page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(String(e)));
 await page.route('**/api/**',r=>r.fulfill({status:200,contentType:'application/json',body:'{}'}));
 const get=k=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)||'null'),k);
 const run=()=>get('axis_continuity_run_v1'),state=()=>get('axis_v60_state'),strength=()=>get('axis_play_strength_draft_v1');
 const click=selector=>page.locator(selector).click({timeout:8000});
 const fill=(selector,value)=>page.locator(selector).fill(String(value),{timeout:8000});
 const waitIndex=i=>page.waitForFunction(i=>JSON.parse(localStorage.getItem('axis_continuity_run_v1')||'{}').index===i,i,{timeout:8000});
 await page.goto(process.env.AXIS_URL||'http://127.0.0.1:4173',{waitUntil:'domcontentloaded'});
 await page.locator('#axisProgramPreview').waitFor();
 await click('#axisProgramPreview summary');
 // Change one upcoming session before it starts. These are intent, not actuals.
 await click('[data-program-edit=open]');
 await page.locator('[data-program-editor-step]').selectOption('A-04');
 await fill('[data-program-field=seconds]',25);
 await page.locator('[data-program-field=seconds]').press('Tab');
 await page.locator('[data-program-editor-step]').selectOption('A-08');
 await fill('[data-program-field=sets]',1);
 await page.locator('[data-program-field=sets]').press('Tab');
 await fill('[data-program-field=restSeconds]',45);
 await page.locator('[data-program-field=restSeconds]').press('Tab');
 await click('[data-program-edit=done]');
 assert.equal((await state()).sessions.length,0);
 await click('[data-program-start=start]');
 await page.locator('#axisStrengthSheet.show').waitFor();
 let p=await run();
 assert.equal(p.mode,'program');
 assert.equal(p.program.scope,'guided-session-v1');
 assert.equal(p.program.omitted.length,0);
 assert.equal(p.steps.length,13);
 assert.equal(p.steps[0],'treadmill');
 assert.equal(p.program.steps.filter(s=>s.objectId==='treadmill').length,2);
 assert.equal(await page.locator('#quickRecordSheet.show').count(),0);
 const planned=p.program.steps;
 assert.deepEqual(planned.find(s=>s.key==='doorway-stretch').target.seconds,[25,25]);
 assert.equal(planned.find(s=>s.key==='row').target.sets,1);
 assert.equal(planned.find(s=>s.key==='row').target.restSeconds,45);
 let recorded=0,guided=0;
 for(let index=0;index<planned.length;index++){
  p=await run();assert.equal(p.index,index);assert.equal(p.stage,'running');
  const step=planned[index],t=step.target;
  console.log('step',index,step.key,step.kind);
  if(step.kind==='cardio'){
   await click('#axisStrengthSheet [data-timed=finish]');
   await fill('#axisTimedMinutes',t.minutes);
   await page.locator('#axisTimedIntensity').selectOption('3');
   await click('#axisStrengthSheet [data-timed=save]');recorded++;
  }else if(step.kind==='strength'){
   const draft=await strength();
   assert.equal(draft.targetSets,t.sets);
   assert.equal(draft.restSeconds,t.restSeconds);
   assert.equal(await page.locator('.axisProgramRunTarget').count(),1);
   for(let n=0;n<t.sets;n++){
    await fill('#axisStrengthActualWeight',5);
    await fill('#axisStrengthActualReps',t.reps[0]);
    await click('#axisStrengthSheet [data-strength=confirm-set]');
    if(n+1<t.sets){
     assert.equal((await strength()).phase,'rest');
     await click('#axisStrengthSheet [data-strength=rest-done]');
     await page.waitForTimeout(520);
    }
   }
   assert.equal((await strength()).phase,'review');
   await click('#axisStrengthSheet [data-strength=save]');recorded++;
  }else{
   assert.equal(step.kind,'guide');
   assert.equal(await page.locator('.axisProgramGuideCue').count(),1);
   const sets=t.sets*(t.side==='each'?2:1);
   for(let n=0;n<sets;n++){
    const before=(await run()).guide;
    assert.equal(before.entries.length,n);
    await click('#axisStrengthSheet [data-continuity=guide-start]');
    if(index===1&&n===0){
     await click('#axisStrengthSheet [data-continuity=guide-pause]');
     await page.reload({waitUntil:'domcontentloaded'});
     assert.equal((await run()).guide.phase,'paused');
     const shown=await page.locator('#axisStrengthSheet.show').count();
     if(!shown)await click('#axisContinuityToday [data-continuity=resume]');
     await click('#axisStrengthSheet [data-continuity=guide-start]');
    }
    await click('#axisStrengthSheet [data-continuity=guide-review]');
    if(t.mode==='sets'){
     await fill('#axisGuideReps',t.reps[0]);
     await fill('#axisGuideWeight',t.trialKg?.[0]??0);
     if(t.holdSeconds)await fill('#axisGuideHold',t.holdSeconds);
    }else await fill('#axisGuideSeconds',t.seconds?.[0]??t.minutes*60);
    await click('#axisStrengthSheet [data-continuity=guide-confirm]');
    if(n+1<sets&&(await run()).guide.phase==='rest')await click('#axisStrengthSheet [data-continuity=guide-rest-done]');
   }
   guided++;
  }
  await waitIndex(index+1);
  if(index+1<planned.length)await click('#axisStrengthSheet [data-continuity=next]');
 }
 await click('#axisStrengthSheet [data-continuity=finish]');
 await page.waitForFunction(()=>JSON.parse(localStorage.getItem('axis_continuity_run_v1')||'{}').stage==='done',undefined,{timeout:10000});
 const final=await run(),saved=(await state()).sessions.find(s=>s.id===final.sessionId);
 assert.equal(saved.events.length,recorded);
 assert.equal(saved.program.guided.length,guided);
 assert.equal(saved.program.complete,true);
 assert.equal(saved.program.runId,final.id);
 assert.equal(new Set(saved.events.map(e=>e.id)).size,recorded);
 assert.equal(saved.events.filter(e=>e.equipmentId==='treadmill').length,2);
 const door=saved.program.guided.find(g=>saved.program.plan.steps[g.index].key==='doorway-stretch');
 assert.deepEqual(door.entries.map(e=>e.side),['left','right','left','right']);
 assert.ok(door.entries.every(e=>e.seconds===25&&e.reps===null&&e.weightKg===null));
 await click('#axisStrengthSheet [data-continuity=dismiss]');
 await page.locator('#axisProgramPreview').waitFor();
 assert.equal(await page.locator('#axisProgramPreview [role=progressbar]').getAttribute('aria-valuenow'),'1');
 assert.equal(await page.locator('#axisProgramPreview [data-program=session]').inputValue(),'1');
 await page.reload({waitUntil:'domcontentloaded'});
 await page.locator('#axisProgramPreview').waitFor();
 if(await page.locator('#axisProgramPreview').getAttribute('open')===null)await click('#axisProgramPreview summary');
 assert.equal(await page.locator('#axisProgramPreview [role=progressbar]').getAttribute('aria-valuenow'),'1');
 assert.equal(await page.locator('#axisProgramPreview [data-program=session]').inputValue(),'1');
 await click('[data-view="historyView"]');
 await click('[data-session="'+saved.id+'"]');
 const history=page.locator('#detail [data-program-history]');
 await history.waitFor({state:'visible'});
 assert.equal(await history.count(),1);
 const doorHistory=history.locator('[data-program-history-step="doorway-stretch"]');
 assert.equal(await doorHistory.locator('.axisProgramHistoryEntry').count(),4);
 assert.ok((await doorHistory.innerText()).includes('25'));
 assert.equal(await history.locator('[data-program-history-step="row"]').count(),0,'canonical machine results stay in the existing event list');
 assert.equal(await history.evaluate(e=>e.scrollWidth<=e.clientWidth+1),true);
 await click('#sessionReportBtn');
 const report=page.locator('#reportPreview [data-program-history]');
 await report.waitFor({state:'visible'});
 assert.equal(await report.count(),1);
 assert.equal(await report.locator('[data-program-history-step="doorway-stretch"] .axisProgramHistoryEntry').count(),4);
 await page.emulateMedia({media:'print'});
 assert.equal(await report.evaluate(e=>getComputedStyle(e).display!=='none'),true);
 await page.emulateMedia({media:'screen'});
 // Use the canonical binary backup in a disposable test context, never real user storage.
 await page.reload({waitUntil:'domcontentloaded'});
 await click('#settingsBtn');
 await page.locator('#settingsSheet').waitFor();
 await click('#storageBtn');
 await page.locator('#storageSheet').waitFor();
 await click('#backupBtn');
 await page.waitForFunction(()=>window.__AXIS_BACKUP_EXPORT_READY__?.file,undefined,{timeout:45000});
 await page.evaluate(async()=>{
  const file=window.__AXIS_BACKUP_EXPORT_READY__.file,api=window.__AXIS_PORTABLE_BACKUP__;
  await api.verifyFile(file);
  for(let i=localStorage.length-1;i>=0;i--){const k=localStorage.key(i);if(k?.startsWith('axis_'))localStorage.removeItem(k)}
  await window.__AXIS_MEDIA_STORE__.replaceAll([]);
  await api.restoreFile(file);
 });
 await page.waitForFunction(id=>JSON.parse(localStorage.getItem('axis_v60_state')||'{}').sessions?.some(s=>s.id===id),saved.id,{timeout:15000});
 const restored=(await state()).sessions.find(s=>s.id===saved.id);
 assert.deepEqual(restored.program,saved.program,'binary backup changed guided evidence or edited intent');
 await page.reload({waitUntil:'domcontentloaded'});
 await page.locator('#axisProgramPreview').waitFor();
 if(await page.locator('#axisProgramPreview').getAttribute('open')===null)await click('#axisProgramPreview summary');
 assert.equal(await page.locator('#axisProgramPreview [role=progressbar]').getAttribute('aria-valuenow'),'1');
 assert.deepEqual(errors,[]);
 console.log('PASS '+engine+' full program '+recorded+' Encounters + '+guided+' guided step results, explicit sides, pause/reload, archived proof, next slot, session detail and printable training report');
}finally{await browser.close()}
