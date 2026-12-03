import assert from 'node:assert/strict';
const {chromium,webkit}=await import('playwright');
const engine=process.env.AXIS_ENGINE||'chromium';
const browser=await (engine==='webkit'?webkit:chromium).launch({headless:true,...(engine==='chromium'?{args:['--no-sandbox'],...(process.env.CHROME_BIN?{executablePath:process.env.CHROME_BIN}:{})}:{})});
const base=process.env.AXIS_URL||'http://127.0.0.1:4173';
try{
 for(const variant of ['none','partial','complete']){
  const context=await browser.newContext({viewport:{width:390,height:844},locale:'zh-CN',hasTouch:true,isMobile:engine==='webkit'});
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  await page.route('**/api/**',r=>r.fulfill({status:200,contentType:'application/json',body:'{}'}));
  page.on('dialog',d=>d.accept());
  const get=k=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)||'null'),k);
  const run=()=>get('axis_continuity_run_v1'),state=()=>get('axis_v60_state');
  const click=s=>engine==='webkit'?page.locator(s).tap({timeout:8000}):page.locator(s).click({timeout:8000});
  await page.goto(base,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__AXIS_LIVE_TIMED__&&window.__AXIS_LIVE_STRENGTH__&&document.querySelector('#axisProgramPreview'));
  // Standalone timed draft excludes a hidden-sheet strength launch, and vice versa.
  assert.equal(await page.evaluate(()=>window.__AXIS_LIVE_TIMED__.start('treadmill')),true);
  const timed=await get('axis_play_timed_draft_v1');
  await click('#axisStrengthSheet [data-strength=hide]');
  assert.equal(await page.evaluate(()=>window.__AXIS_LIVE_STRENGTH__.start('chest')),false);
  assert.equal(await get('axis_play_strength_draft_v1'),null);
  assert.deepEqual(await get('axis_play_timed_draft_v1'),timed);
  await page.evaluate(()=>window.__AXIS_LIVE_TIMED__.start('treadmill'));
  await click('#axisStrengthSheet [data-timed=discard]');
  assert.equal(await page.evaluate(()=>window.__AXIS_LIVE_STRENGTH__.start('chest')),true);
  assert.equal(await page.evaluate(()=>window.__AXIS_LIVE_TIMED__.start('treadmill')),false);
  assert.equal(await get('axis_play_timed_draft_v1'),null);
  await click('#axisStrengthSheet [data-strength=abandon]');
  await page.reload({waitUntil:'domcontentloaded'});
  await page.locator('#axisProgramPreview').waitFor();
  await click('#axisProgramPreview summary');
  await click('[data-program-start=start]');
  await click('#axisStrengthSheet [data-timed=discard]');
  await click('#axisContinuityToday [data-continuity=skip]');
  await click('#axisStrengthSheet [data-continuity=next]');
  if(variant!=='none'){
   for(let n=0;n<(variant==='complete'?2:1);n++){
    await click('#axisStrengthSheet [data-continuity=guide-start]');
    await click('#axisStrengthSheet [data-continuity=guide-review]');
    await page.locator('#axisGuideReps').fill('12');
    await page.locator('#axisGuideWeight').fill('0');
    await page.locator('#axisGuideHold').fill('5');
    await click('#axisStrengthSheet [data-continuity=guide-confirm]');
    if(n===0&&variant==='complete')await click('#axisStrengthSheet [data-continuity=guide-rest-done]');
   }
  }
  assert.equal((await state()).active,null);
  await click('#axisStrengthSheet [data-continuity=stop]');
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem('axis_continuity_run_v1')||'{}').stage==='done');
  const p=await run(),s=await state();
  assert.equal(s.sessions.length,variant==='none'?0:1);
  if(variant==='none')assert.equal(p.sessionId,null);
  else{
   const saved=s.sessions[0];
   assert.equal(p.sessionId,saved.id);
   assert.equal(saved.events.length,0,'guide-only history must never fabricate an Encounter');
   assert.equal(saved.program.runId,p.id);
   assert.equal(saved.program.complete,false);
   assert.equal(saved.program.guided[0].complete,variant==='complete');
   assert.equal(saved.program.guided[0].entries.length,variant==='complete'?2:1);
   assert.equal(saved.program.guided[0].entries[0].reps,12);
   assert.equal(saved.program.guided[0].entries[0].holdSeconds,5);
   // Simulate loss of the final draft acknowledgement and retry after reload.
   await page.evaluate(p=>localStorage.setItem('axis_continuity_run_v1',JSON.stringify({...p,stage:'complete',sessionId:null})),p);
   await page.reload({waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>window.__AXIS_CONTINUITY__?.read()?.stage==='complete');
   assert.equal(await page.evaluate(()=>window.__AXIS_CONTINUITY__.finish()),true);
   assert.equal((await state()).sessions.length,1,'finish retry duplicated guide-only history');
  }
  await page.reload({waitUntil:'domcontentloaded'});
  if(await page.locator('#axisStrengthSheet.show').count())await click('#axisStrengthSheet [data-continuity=dismiss]');else await click('#axisContinuityToday [data-continuity=dismiss]');
  assert.equal(await run(),null);
  await page.locator('#axisProgramPreview').waitFor();
  if(await page.locator('#axisProgramPreview').getAttribute('open')===null)await click('#axisProgramPreview summary');
  assert.equal(await page.locator('#axisProgramPreview [role=progressbar]').getAttribute('aria-valuenow'),'0','partial guide-only session falsely advanced cycle');
  if(variant!=='none'){
   await click('[data-view=historyView]');
   await click('[data-session="'+p.sessionId+'"]');
   const row=page.locator('#detail [data-program-history-step=chin-tuck]');
   await row.waitFor({state:'visible'});
   assert.equal(await row.locator('.axisProgramHistoryEntry').count(),variant==='complete'?2:1);
  }
  assert.deepEqual(errors,[]);
  await context.close();
  console.log('PASS '+engine+' '+variant+' guide-only finish, retry, history and reciprocal draft exclusion');
 }
}finally{await browser.close()}
