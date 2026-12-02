import assert from 'node:assert/strict';
const {chromium,webkit}=await import('playwright');
const engine=process.env.AXIS_ENGINE||'chromium';
const browser=await (engine==='webkit'?webkit:chromium).launch({headless:true,...(engine==='chromium'?{args:['--no-sandbox']}: {})});
try {
 for(const width of [320,390,430]){
  const context=await browser.newContext({viewport:{width,height:844},locale:'zh-TW',hasTouch:true,isMobile:engine==='webkit'});
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  await page.route('**/api/**',r=>r.fulfill({status:200,contentType:'application/json',body:'{}'}));
  await page.goto(process.env.AXIS_URL||'http://127.0.0.1:4173',{waitUntil:'domcontentloaded'});
  const preview=page.locator('#axisProgramPreview');
  await preview.waitFor({state:'visible'});
  const before=await page.evaluate(()=>Object.fromEntries(['axis_v60_state','axis_continuity_run_v1','axis_play_strength_draft_v1','axis_play_timed_draft_v1'].map(k=>[k,localStorage.getItem(k)])));
  await preview.locator('summary').click();
  assert.equal(await preview.getAttribute('open'),'');
  assert.equal(await preview.locator('.axisProgramRow').count(),13);
  await preview.locator('[data-program=session]').selectOption('3');
  assert.equal(await preview.locator('.axisProgramRow').count(),12);
  assert.equal(await preview.locator('[data-program=session]').inputValue(),'3');
  assert.equal(await preview.getAttribute('open'),'');
  const first=await preview.locator('.axisProgramStage').filter({has:page.locator('h4')}).allTextContents();
  await preview.locator('[data-program=phase]').selectOption('regular');
  const later=await preview.locator('.axisProgramStage').allTextContents();
  assert.notDeepEqual(first,later);
  const after=await page.evaluate(()=>Object.fromEntries(['axis_v60_state','axis_continuity_run_v1','axis_play_strength_draft_v1','axis_play_timed_draft_v1'].map(k=>[k,localStorage.getItem(k)])));
  assert.deepEqual(after,before,'preview must not write workout state');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'no horizontal page overflow');
  assert.equal(await preview.evaluate(e=>e.scrollWidth<=e.clientWidth+1),true,'no horizontal preview overflow');
  assert.deepEqual(errors,[]);
  await context.close();
 }
 console.log('PASS '+engine+' preview interactions 320/390/430');
} finally {await browser.close()}
