import assert from 'node:assert/strict';
const {chromium,webkit}=await import('playwright');
const engine=process.env.AXIS_ENGINE||'chromium';
const browser=await (engine==='webkit'?webkit:chromium).launch({headless:true,...(engine==='chromium'?{args:['--no-sandbox']}: {})});
try {
 for(const width of [320,360,390,430]){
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
  const jump=preview.locator('[data-program-jump=strength]');
  assert.ok((await jump.boundingBox()).height>=44);
  await jump.focus();await jump.press('Enter');
  assert.equal(await page.evaluate(()=>document.activeElement?.closest('.axisProgramStage')?.id),'axis-rail-strength');
  const target=preview.locator('[data-program-adjust=A-08]');
  await target.click();
  assert.equal(await preview.locator('[data-program-editor-step]').inputValue(),'A-08');
  assert.equal(await preview.locator('.axisProgramEditor').count(),1);
  assert.equal(await preview.locator('[data-program-row=A-08] .axisProgramEditor').count(),1);
  assert.equal(await preview.evaluate(e=>e.scrollWidth<=e.clientWidth+1),true,'rail overflow');
  await page.screenshot({path:'/tmp/axis-836-rail-'+engine+'-'+width+'.png'});
  await preview.locator('[data-program-edit=done]').click();
  assert.equal(await page.evaluate(()=>document.activeElement?.dataset.programAdjust),'A-08');
  await preview.locator('[data-program-back=strength]').click();
  assert.equal(await page.evaluate(()=>document.activeElement?.dataset.programJump),'strength');
  await preview.locator('[data-program-edit=open]').click();
  await preview.locator('[data-program-editor-step]').selectOption('A-08');
  const sets=preview.locator('[data-program-field=sets]');
  await sets.fill('1');await sets.press('Tab');
  assert.match(await preview.locator('[data-program-row=A-08] .axisProgramTarget').innerText(),/^1\s/);
  await sets.fill('99');await sets.press('Tab');
  assert.equal(await sets.inputValue(),'1','invalid set override must not replace prior valid target');
  assert.equal(await preview.evaluate(e=>e.scrollWidth<=e.clientWidth+1),true,'editor overflow');
  for(const el of await preview.locator('.axisProgramEditor input,.axisProgramEditor select,.axisProgramEditor button').all()){
   const box=await el.boundingBox();assert.ok(box&&box.height>=44,'editor touch target below 44px');
  }
  await preview.locator('[data-program-edit=reset]').click();
  assert.equal(await sets.inputValue(),'');
  assert.match(await preview.locator('[data-program-row=A-08] .axisProgramTarget').innerText(),/^2\s/);
  await preview.locator('[data-program-edit=done]').click();
  assert.equal(await preview.locator('.axisProgramEditor').count(),0);
  await preview.locator('[data-program=session]').selectOption('3');
  assert.equal(await preview.locator('.axisProgramRow').count(),12);
  assert.equal(await preview.locator('[data-program=session]').inputValue(),'3');
  assert.equal(await preview.getAttribute('open'),'');
  assert.equal(await preview.locator('[data-program-adjust]').count(),0,'read-only future session cannot edit');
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
 console.log('PASS '+engine+' preview/editor interactions 320/360/390/430');
} finally {await browser.close()}
