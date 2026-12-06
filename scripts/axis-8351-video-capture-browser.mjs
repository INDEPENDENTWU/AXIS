import assert from 'node:assert/strict';

const ENGINE=process.env.AXIS_ENGINE||'chromium';
const BASE=process.env.AXIS_URL||'http://127.0.0.1:4173';
const mod=ENGINE==='webkit'?await import('playwright'):await import('playwright-core');
const launcher=ENGINE==='webkit'?mod.webkit:mod.chromium;
const browser=await launcher.launch(ENGINE==='chromium'?{headless:true,executablePath:process.env.CHROME_BIN||undefined,args:['--no-sandbox']}:{headless:true});
const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:ENGINE==='webkit',hasTouch:true,locale:'zh-CN',reducedMotion:'no-preference'});
await context.addInitScript(()=>{
 const now=Date.now();
 localStorage.setItem('axis_v60_state',JSON.stringify({version:60,sessions:[],active:{id:'816-active',start:now-60000,events:[]},profile:{customEq:[]},prefs:{keepClip:false,scanSeconds:3,watermark:{photoMode:'raw',videoMode:'wm'}}}));
 localStorage.setItem('axis_v8_meta',JSON.stringify({events:{},prefs:{}}));
 try{Object.defineProperty(HTMLMediaElement.prototype,'play',{configurable:true,value:function(){if(String(this.src||'').startsWith('blob:'))return new Promise(()=>{});return Promise.resolve()}})}catch{}
 class Axis816Recorder{
  static isTypeSupported(){return true}
  constructor(stream,opts={}){this.stream=stream;this.mimeType=opts.mimeType||'video/webm';this.state='inactive';this.ondataavailable=null;this.onstop=null}
  start(){this.state='recording'}
  requestData(){if(this.state==='recording')this.ondataavailable?.({data:new Blob(['axis-816-video'],{type:this.mimeType})})}
  stop(){if(this.state==='inactive')return;this.requestData();this.state='inactive';setTimeout(()=>this.onstop?.(),300)}
 }
 try{Object.defineProperty(window,'MediaRecorder',{configurable:true,writable:true,value:Axis816Recorder})}catch{window.MediaRecorder=Axis816Recorder}
 const mediaDevices={getUserMedia:async()=>new MediaStream()};
 try{Object.defineProperty(navigator,'mediaDevices',{configurable:true,value:mediaDevices})}catch{try{navigator.mediaDevices.getUserMedia=mediaDevices.getUserMedia}catch{}}
});
const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e?.stack||e)));
const json=(r,obj)=>r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*','cache-control':'no-store'},body:JSON.stringify(obj)});
for(const [pattern,obj] of [['**/api/ai-status**',{available:false}],['**/api/owner-config**',{ok:true}],['**/api/analyze**',{available:false}],['**/api/insight**',{available:false}],['**/api/cloud-status**',{cloud:{configured:false,enabled:false}}],['**/api/ai-capabilities**',{ai:{enabled:false,capabilities:{}}}]])await page.route(pattern,r=>json(r,obj));
const tap=async l=>ENGINE==='webkit'?l.tap():l.click();
const svg=(name,text)=>({name,mimeType:'image/svg+xml',buffer:Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="360" height="480"><rect width="360" height="480" fill="#1b2028"/><text x="24" y="250" fill="white" font-family="sans-serif" font-size="38">${text}</text></svg>`)});
let evidenceNetwork=0,armed=false;page.on('request',r=>{if(armed&&/\/api\//.test(new URL(r.url()).pathname))evidenceNetwork++});

try{
 assert.ok((await page.goto(BASE,{waitUntil:'domcontentloaded',timeout:15000}))?.ok());
 await page.waitForFunction(()=>window.__AXIS_CORE_INTERACTIVE__===true,undefined,{timeout:15000});
 await tap(page.locator('#scanBtn'));
 await page.waitForFunction(()=>document.querySelector('#scanSheet')?.classList.contains('show')&&document.querySelector('#captureStage')?.dataset.axisCaptureSurface==='v816-capture-field');
 await tap(page.locator('#v816CaptureMode [data-v816-mode="video"]'));
 await tap(page.locator('#v816Shutter'));
 await page.waitForFunction(()=>window.__AXIS_CAPTURE__.draft().recording===true);
 const result=await page.evaluate(async()=>{
  const cap=window.__AXIS_CAPTURE__,stopping=cap.stopVideo(false),finishing=cap.finish();
  return {settled:await Promise.all([stopping,finishing]),draft:cap.draft()};
 });
 assert.equal(result.settled[1],true,'finish must await final onstop rather than reject an unfinished blob');
 assert.equal(result.draft.photos.length,0,'video-only regression must not use a photo as cover');
 assert.ok(result.draft.video,'final video missing');
 await page.waitForFunction(()=>!document.querySelector('#reviewStage')?.classList.contains('hidden'));
 assert.equal(await page.locator('#reviewStage #film img').count(),0);
 assert.equal(await page.locator('#reviewStage #film video').count(),1);
 await page.evaluate(()=>window.__AXIS_CAPTURE__.prepareQuick('row'));
 for(const el of await page.locator('#axis818MetricRecorder.show [data-axis818-metric]').all()){
  const key=await el.getAttribute('data-axis818-metric');
  if(['duration','weight','reps','sets','intensity'].includes(key))await el.fill(key==='weight'?'25':key==='duration'?'4':'8');
 }
 // Fake video playback never settles; saving must not invoke replay/transcode.
 await page.evaluate(()=>{const b=document.querySelector('#saveScan');b.click();b.click()});
 await page.waitForFunction(()=>JSON.parse(localStorage.getItem('axis_v60_state')||'{}').active?.events?.length===1,undefined,{timeout:6500});
 await page.waitForFunction(()=>!document.querySelector('#scanSheet')?.classList.contains('show'),undefined,{timeout:3500});
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('axis_v60_state')).active.events[0]);
 assert.equal(saved.equipmentId,'row');
 assert.deepEqual(saved.frameRefs,[]);
 assert.equal(saved.clipRef,'V-'+saved.id);
 assert.equal(saved.sourceClipRef,'SV-'+saved.id);
 assert.equal(saved.videoWatermarked,false);
 assert.equal(saved.presentation.videoDerivative,'on-export');
 for(const ref of [saved.clipRef,saved.sourceClipRef]){
  const bytes=await page.evaluate(async ref=>{const b=await window.__AXIS_MEDIA_STORE__.get(ref);return b?{size:b.size,text:await b.text()}:null},ref);
  assert.ok(bytes?.size>0);assert.ok(bytes.text.includes('axis-816-video'));
 }
 await page.waitForFunction(id=>JSON.parse(localStorage.getItem('axis_v8_meta')||'{}').events?.[id]?.activity?.status==='active',saved.id,{timeout:7000});
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('axis_v60_state')).active.events.length),1);
 assert.deepEqual(errors,[]);
 console.log('[AXIS video-only capture '+ENGINE+'] PASS · delayed final onstop · watermark enabled · raw evidence retained · one Encounter · actual active state');
}finally{await browser.close()}
