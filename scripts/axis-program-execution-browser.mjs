import assert from 'node:assert/strict';
const {chromium,webkit}=await import('playwright');
const engine=process.env.AXIS_ENGINE||'chromium';
const browser=await (engine==='webkit'?webkit:chromium).launch({headless:true,...(engine==='chromium'?{args:['--no-sandbox']}: {})});
try{
 const context=await browser.newContext({viewport:{width:390,height:844},locale:'zh-TW',hasTouch:true,isMobile:engine==='webkit'});
 const page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(String(e)));
 await page.route('**/api/**',r=>r.fulfill({status:200,contentType:'application/json',body:'{}'}));
 const get=k=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)||'null'),k);
 const run=()=>get('axis_continuity_run_v1'),state=()=>get('axis_v60_state'),strength=()=>get('axis_play_strength_draft_v1');
 const click=selector=>page.locator(selector).click();
 await page.goto(process.env.AXIS_URL||'http://127.0.0.1:4173',{waitUntil:'domcontentloaded'});
 await page.locator('#axisProgramPreview').waitFor();
 await click('#axisProgramPreview summary');
 await click('[data-program-start]');
 await page.locator('#axisStrengthSheet.show').waitFor();
 let p=await run();
 assert.equal(p.mode,'program');
 assert.ok(p.program.omitted.length>0);
 assert.ok(p.steps.length>=5);
 assert.equal(p.steps[0],'treadmill');
 assert.equal(p.steps.at(-1),'treadmill');
 assert.equal(await page.locator('#quickRecordSheet.show').count(),0);
 assert.equal(await page.locator('.axisProgramRunTarget').count(),1);
 const planned=p.program.steps;
 for(let index=0;index<planned.length;index++){
  p=await run();assert.equal(p.index,index);assert.equal(p.stage,'running');
  const step=planned[index];
  if(step.kind==='cardio'){
   await click('#axisStrengthSheet [data-timed=finish]');
   await page.locator('#axisTimedMinutes').fill(String(step.target.minutes));
   await page.locator('#axisTimedIntensity').selectOption('3');
   await click('#axisStrengthSheet [data-timed=save]');
  }else{
   const draft=await strength();
   assert.equal(draft.targetSets,step.target.sets);
   assert.equal(draft.restSeconds,step.target.restSeconds);
   assert.equal(await page.locator('.axisProgramRunTarget').count(),1);
   for(let n=0;n<step.target.sets;n++){
    await page.locator('#axisStrengthActualWeight').fill('5');
    await page.locator('#axisStrengthActualReps').fill(String(step.target.reps[0]));
    await click('#axisStrengthSheet [data-strength=confirm-set]');
    if(n+1<step.target.sets){
     assert.equal((await strength()).phase,'rest');
     await click('#axisStrengthSheet [data-strength=rest-done]');
     await page.waitForTimeout(520);
    }
   }
   assert.equal((await strength()).phase,'review');
   await click('#axisStrengthSheet [data-strength=save]');
  }
  await page.waitForFunction(i=>JSON.parse(localStorage.getItem('axis_continuity_run_v1')||'{}').index===i+1,index);
  if(index===0){
   await page.reload({waitUntil:'domcontentloaded'});
   await page.locator('#axisStrengthSheet [data-continuity=next]').waitFor();
   assert.equal((await run()).facts.length,1);
   await click('#axisStrengthSheet [data-continuity=next]');
  }else if(index+1<planned.length)await click('#axisStrengthSheet [data-continuity=next]');
 }
 await click('#axisStrengthSheet [data-continuity=finish]');
 await page.waitForFunction(()=>JSON.parse(localStorage.getItem('axis_continuity_run_v1')||'{}').stage==='done');
 const final=await run(),saved=(await state()).sessions.find(s=>s.id===final.sessionId);
 assert.equal(saved.events.length,planned.length);
 assert.equal(new Set(saved.events.map(e=>e.id)).size,planned.length);
 for(let i=0;i<planned.length;i++){
  const e=saved.events.find(e=>e.playThis?.continuity?.stepIndex===i);
  assert.equal(e.playThis.continuity.program.stepId,planned[i].id);
  assert.equal(e.playThis.continuity.program.scope,'recordable-part');
 }
 assert.equal(saved.events.filter(e=>e.equipmentId==='treadmill').length,2);
 assert.equal(final.program.omitted.length,p.program.omitted.length);
 assert.deepEqual(errors,[]);
 console.log('PASS '+engine+' partial program '+planned.length+' real Encounters; reload, distinct warmup/cardio, planned rests, archived session, no complete-cycle claim');
}finally{await browser.close()}
