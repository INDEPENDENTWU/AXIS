import assert from 'node:assert/strict';
const engine=process.env.AXIS_ENGINE||'chromium',url=process.env.AXIS_URL||'http://127.0.0.1:4173';
const mod=engine==='webkit'?await import('playwright'):await import('playwright-core');
const browser=await (engine==='webkit'?mod.webkit:mod.chromium).launch(
 engine==='webkit'?{headless:true}:{headless:true,executablePath:process.env.CHROME_BIN||undefined,args:['--no-sandbox']});
const context=await browser.newContext({viewport:{width:390,height:844},locale:'zh-CN',
 isMobile:engine==='webkit',hasTouch:true,deviceScaleFactor:2,colorScheme:'light'});
const page=await context.newPage(),errors=[];
page.on('pageerror',e=>errors.push(String(e)));
for(const [pattern,data] of [
 ['**/api/ai-status**',{available:false}],
 ['**/api/owner-config**',{error:'owner_lock_not_configured'}],
 ['**/api/analyze**',{available:false}],
 ['**/api/cloud-status**',{cloud:{configured:false,enabled:false}}],
 ['**/api/ai-capabilities**',{ai:{enabled:false,capabilities:{}}}]
])await context.route(pattern,r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(data)}));
const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('axis_v60_state')||'{}'));
const timed=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('axis_play_timed_draft_v1')||'null'));
const oldIntent=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('axis_preplay_intent_v1')||'null'));
const tap=locator=>engine==='webkit'?locator.tap():locator.click();
try{
 await page.goto(url,{waitUntil:'domcontentloaded',timeout:25000});
 await page.evaluate(()=>{
  localStorage.clear();
  localStorage.setItem('axis_v60_state',JSON.stringify({
   version:60,sessions:[],active:null,flows:[],flowRun:null,
   profile:{customEq:[{id:'p1-cardio-compat',name:'P1有氧測試',type:'cardio',pattern:'cardio',muscles:['心肺'],effect:'',custom:true,metricSchema:[{key:'duration',label:'時間',type:'duration',unit:'分鐘',min:0,step:1}],executionMode:'timed',recording:{version:2,metrics:['duration'],executionMode:'timed'}}],memories:[]},prefs:{scanSeconds:3}
  }));
  localStorage.setItem('axis_v8_meta',JSON.stringify({events:{},prefs:{}}));
  localStorage.setItem('axis_ui_theme_v1','light');
 });
 await page.reload({waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__AXIS_PREPLAY__&&window.__AXIS_832_PLAY_THIS__&&window.__AXIS_LIVE_TIMED__&&window.__AXIS_CORE_INTERACTIVE__,undefined,{timeout:22000});
 assert.equal(await page.evaluate(()=>window.__AXIS_PREPLAY__.newEncounterWriter),false);
 assert.equal(await page.evaluate(()=>window.__AXIS_LIVE_TIMED__.noEncounterWriter),true);
 await tap(page.locator('#quickRecordBtn'));
 await tap(page.locator('#quickRecordSheet #v8Other'));
 await page.locator('#eqSearch').fill('P1有氧測試');
 const start=page.locator('#v8710Cards .axis832ObjectGo[data-axis832-object="p1-cardio-compat"]').first();
 await start.waitFor({state:'visible'});
 await tap(start);
 await page.locator('#axisStrengthSheet.show [data-timed="pause"]').waitFor({state:'visible',timeout:8000});
 assert.equal(await page.locator('#scanSheet.show').count(),0,'PLAY THIS must never start in retrospective Recorder');
 assert.equal(await page.locator('#axisPreplaySheet.show').count(),0,'timed cardio must not fall back to retired P1 handoff');
 assert.equal(await oldIntent(),null);
 let i=await timed();
 assert.equal(i.objectId,'p1-cardio-compat');assert.equal(i.phase,'running');
 assert.equal((await state()).active?.events?.length||0,0,'starting live practice fabricated Encounter');
 assert.equal(Object.keys(JSON.parse(await page.evaluate(()=>localStorage.getItem('axis_v8_meta')||'{}')).events||{}).length,0,'starting practice fabricated canonical Active activity');
 const attempt=i.attemptId;
 assert.equal(await page.evaluate(()=>window.__AXIS_LIVE_TIMED__.start('p1-cardio-compat')),true);
 assert.equal((await timed()).attemptId,attempt,'repeat start created a second draft');
 assert.equal(await page.evaluate(()=>window.__AXIS_LIVE_TIMED__.start('treadmill')),false);
 assert.equal((await timed()).attemptId,attempt,'foreign object replaced current timer');
 await page.screenshot({path:'/tmp/axis-preplay-start-'+engine+'.png',fullPage:false});
 await tap(page.locator('#axisStrengthSheet [data-timed="pause"]'));
 i=await timed();assert.equal(i.phase,'paused');
 const paused=i.elapsedMs;
 await page.waitForTimeout(1200);
 assert.equal((await timed()).elapsedMs,paused,'paused clock advanced');
 await page.reload({waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>!!window.__AXIS_LIVE_TIMED__&&!!document.querySelector('#axisTimedResume')&&!document.querySelector('#axisTimedResume').hidden,undefined,{timeout:16000});
 assert.equal((await timed()).phase,'paused','reload lost paused prospective practice');
 await tap(page.locator('#axisTimedResume'));
 await tap(page.locator('#axisStrengthSheet [data-timed="resume"]'));
 assert.equal((await timed()).phase,'running');
 await tap(page.locator('#axisStrengthSheet [data-timed="finish"]'));
 assert.equal((await timed()).phase,'review');
 assert.equal((await state()).active?.events?.length||0,0,'finish intent prematurely recorded an Encounter');
 assert.equal(await page.locator('#scanSheet.show').count(),0);
 await page.locator('#axisTimedMinutes').fill('3.5');
 await page.locator('#axisTimedIntensity').selectOption('4');
 await page.screenshot({path:'/tmp/axis-preplay-review-'+engine+'.png',fullPage:false});
 await tap(page.locator('#axisStrengthSheet [data-timed="save"]'));
 await page.waitForFunction(()=>JSON.parse(localStorage.getItem('axis_v60_state')||'{}').active?.events?.length===1,undefined,{timeout:15000});
 const st=await state(),e=st.active.events[0];
 assert.equal(e.equipmentId,'p1-cardio-compat');
 assert.equal(e.duration,3.5);assert.equal(e.intensity,4);
 assert.equal(e.playThis.attemptId,attempt);assert.equal(e.playThis.actualDurationMinutes,3.5);
 assert.equal(await timed(),null,'saved Encounter must retire prospective draft');
 assert.equal(await oldIntent(),null);
 assert.equal(st.active.events.length,1,'unexpected double Encounter');
 assert.equal(await page.locator('#scanSheet.show').count(),0,'unexpected Recorder handoff');
 assert.equal(await page.evaluate(()=>window.__AXIS_LIVE_TIMED__.commit()),false,'duplicate save admitted');
 assert.equal((await state()).active.events.length,1);
 await page.screenshot({path:'/tmp/axis-preplay-committed-'+engine+'.png',fullPage:false});
 // A discarded new timer must never modify the one confirmed historical Encounter.
 const admitted=await page.evaluate(()=>window.__AXIS_LIVE_TIMED__.start('p1-cardio-compat'));
 if(admitted){
  assert.notEqual((await timed()).attemptId,attempt);
  page.once('dialog',dialog=>dialog.accept());
  await tap(page.locator('#axisStrengthSheet [data-timed="discard"]'));
  assert.equal(await timed(),null);
 }
 assert.equal((await state()).active.events.length,1);
 assert.deepEqual(errors,[],'uncaught browser errors');
 console.log('[AXIS direct custom cardio] PASS · exact selector ID, duplicate/foreign guard, pause/reload, reviewed actual minutes, one Encounter, no Recorder · '+engine);
}finally{await browser.close()}
