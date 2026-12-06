import fs from 'node:fs';
const path='app.js',fail=m=>{throw Error('[AXIS video capture continuity] '+m)};
let src=fs.readFileSync(path,'utf8');
function once(a,b,label){const n=src.split(a).length-1;if(n!==1)fail(label+' anchor expected once, found '+n);src=src.replace(a,()=>b)}
function range(signature){
 const start=src.indexOf(signature);
 if(start<0||src.indexOf(signature,start+signature.length)>=0)fail('unique function missing '+signature);
 const open=src.indexOf('{',start+signature.length-1);
 let depth=0,quote='',escape=false,line=false,block=false;
 for(let i=open;i<src.length;i++){
  const ch=src[i],next=src[i+1]||'';
  if(line){if(ch==='\n')line=false;continue}
  if(block){if(ch==='*'&&next==='/'){block=false;i++}continue}
  if(quote){if(escape){escape=false;continue}if(ch==='\\'){escape=true;continue}if(ch===quote)quote='';continue}
  if(ch==='/'&&next==='/'){line=true;i++;continue}
  if(ch==='/'&&next==='*'){block=true;i++;continue}
  if(ch==='"'||ch==="'"||ch==='\u0060'){quote=ch;continue}
  if(ch==='{')depth++;
  if(ch==='}'&&--depth===0)return{start,end:i+1,text:src.slice(start,i+1)};
 }
 fail('unterminated function '+signature);
}
function update(signature,mutate){const x=range(signature),next=mutate(x.text);if(next===x.text)fail('unchanged '+signature);src=src.slice(0,x.start)+next+src.slice(x.end)}

// The recorder's state becomes inactive before its final dataavailable/onstop.
// Wait for that real boundary, including a second stop/finish click.
const stopHelpers=`
let axis8351StopDeadline=null;
function axis8351FailedVideoStop(rec){
 if(capture816Recorder!==rec)return;
 clearTimeout(axis8351StopDeadline);axis8351StopDeadline=null;
 clearTimeout(capture816StopTimer);capture816StopTimer=null;
 capture816Recorder=null;capture816Chunks=[];capture816Discard=false;
 try{if(rec.state!=='inactive')rec.stop()}catch{}
 try{axis818StopRecordPump()}catch{}
 capture816StopTick();
 capture816StopWaiters.splice(0).forEach(r=>r(false));
 capture816Notify();toast('视频未完成，请重试拍摄');
}
`;
update('function capture816StopVideo(discard)',()=>stopHelpers+`function capture816StopVideo(discard){
 const rec=capture816Recorder;
 if(!rec)return Promise.resolve(true);
 if(discard)capture816Discard=true;
 return new Promise(resolve=>{
  capture816StopWaiters.push(resolve);
  if(axis8351StopDeadline)return;
  axis8351StopDeadline=setTimeout(()=>axis8351FailedVideoStop(rec),8000);
  if(rec.state==='inactive')return;
  try{rec.stop()}catch{axis8351FailedVideoStop(rec)}
 });
}`);
update('async function capture816StartVideo()',fn=>{
 const head="if(capture816Recorder&&capture816Recorder.state==='recording')return true;";
 if(!fn.includes(head))fail('recorder start ownership drift');
 fn=fn.replace(head,"if(capture816Recorder){if(capture816Recorder.state==='recording')return true;await capture816StopVideo(false);return false;}");
 const onstop='rec.onstop=function(){';
 if(!fn.includes(onstop))fail('recorder finalization handler missing');
 fn=fn.replace(onstop,"rec.onstop=function(){if(capture816Recorder!==rec)return;clearTimeout(axis8351StopDeadline);axis8351StopDeadline=null;");
 const data="if(e.data&&e.data.size)capture816Chunks.push(e.data)";
 if(!fn.includes(data))fail('recorder chunk owner missing');
 fn=fn.replace(data,"if(capture816Recorder===rec&&e.data&&e.data.size)capture816Chunks.push(e.data)");
 if(!fn.includes('capture816StopWaiters.splice(0).forEach(r=>r())'))fail('recorder final waiters missing');
 return fn.replace('capture816StopWaiters.splice(0).forEach(r=>r())','capture816StopWaiters.splice(0).forEach(r=>r(!discard&&chunks.length>0))');
});
update('async function capture816Finish()',fn=>{
 const from="if(capture816Recorder&&capture816Recorder.state==='recording')await capture816StopVideo(false);";
 if(!fn.includes(from))fail('finish capture boundary missing');
 return fn.replace(from,"if(capture816Recorder&&!(await capture816StopVideo(false)))return false;");
});
update('function capture816AbortVideo(discard)',fn=>fn.replace("if(capture816Recorder&&capture816Recorder.state==='recording')","if(capture816Recorder)"));

// Keep the existing canonical S/SV + F/V media pointers and sole Encounter
// writer. A video is evidence, not a prerequisite for replay/transcoding.
// The two writes remain inside the existing pre-commit error/cleanup boundary.
update('async function saveScan()',fn=>{
 const transcode="let vb=raw;if((state.prefs.watermark.videoMode||'wm')==='wm')vb=await watermarkVideoBlob(vb,e,eq);";
 const watermark="e.videoWatermarked=(state.prefs.watermark.videoMode||'wm')==='wm';";
 if(!fn.includes(transcode)||!fn.includes(watermark)||!fn.includes("sourceClipRef='SV-'+e.id")||!fn.includes("e.clipRef='V-'+e.id"))fail('canonical video persistence shape drift');
 return fn.replace(transcode,"const vb=raw;").replace(watermark,"e.videoWatermarked=false;e.presentation.videoDerivative=e.presentation.watermark.videoMode==='wm'?'on-export':'raw';");
});

// Preserve watermark export as an explicitly invoked derivative, not a second
// training-state writer. Never label a raw fallback as watermarked.
const renderHelpers=`
async function axis8351VideoForExport(e,blob){
 if(!blob||e.videoWatermarked||e.presentation?.videoDerivative!=='on-export')return blob;
 toast('正在生成视频水印，原片已保存');
 const out=await watermarkVideoBlob(blob,e,eventEq(e),true);
 if(out===blob)toast('水印生成失败，本次保存原片');
 return out;
}
`;
update('async function watermarkVideoBlob(blob,e,eq)',()=>renderHelpers+`async function watermarkVideoBlob(blob,e,eq,force=false){
 if(!force&&(state.prefs.watermark.videoMode||'wm')==='raw')return blob;
 const painter=window.__AXIS_WATERMARK_RENDER__;
 if(!HTMLCanvasElement.prototype.captureStream||!window.MediaRecorder||!painter?.paint)return blob;
 const u=URL.createObjectURL(blob),v=D.createElement('video');
 v.muted=true;v.playsInline=true;v.preload='auto';
 let out=blob,stream=null,rec=null,raf=0,frame=0,alive=true;
 const timers=new Set(),listeners=[];
 const wait=(promise,ms)=>new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>{timers.delete(timer);reject(new Error('video derivative timeout'))},ms);timers.add(timer);
  Promise.resolve(promise).then(x=>{clearTimeout(timer);timers.delete(timer);resolve(x)},e=>{clearTimeout(timer);timers.delete(timer);reject(e)});
 });
 const listen=(target,event,fn)=>{target.addEventListener(event,fn,{once:true});listeners.push([target,event,fn])};
 const event=(target,name)=>new Promise((resolve,reject)=>{
  listen(target,name,resolve);listen(target,'error',()=>reject(new Error('video derivative media error')));
 });
 try{
  const ready=event(v,'loadedmetadata');v.src=u;await wait(ready,5000);
  if(!v.videoWidth||!v.videoHeight)throw Error('missing video dimensions');
  const scale=Math.min(1,1080/Math.max(v.videoWidth,v.videoHeight)),cv=D.createElement('canvas');
  cv.width=Math.max(2,Math.round(v.videoWidth*scale));cv.height=Math.max(2,Math.round(v.videoHeight*scale));
  const c=cv.getContext('2d',{alpha:false,desynchronized:true});c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  stream=cv.captureStream(30);
  const mt=mediaMime(),opts=mt?{mimeType:mt,videoBitsPerSecond:6000000}:{videoBitsPerSecond:6000000};
  try{rec=new MediaRecorder(stream,opts)}catch{rec=new MediaRecorder(stream,mt?{mimeType:mt}:undefined)}
  const chunks=[],shot=painter.snapshot?.(e)||null;
  rec.ondataavailable=x=>{if(x.data?.size)chunks.push(x.data)};
  const ended=event(v,'ended');
  // Attach a rejection handler immediately; playback can fail before this await.
  ended.catch(()=>{});
  const stopped=event(rec,'stop');stopped.catch(()=>{});
  const draw=()=>{if(!alive)return;try{c.drawImage(v,0,0,cv.width,cv.height);painter.paint(c,cv.width,cv.height,e,e.time+(Number(v.currentTime)||0)*1000,shot)}catch{}if(v.requestVideoFrameCallback)frame=v.requestVideoFrameCallback(draw);else raf=requestAnimationFrame(draw)};
  rec.start(500);await wait(v.play(),5000);draw();
  const length=Number.isFinite(v.duration)?Math.max(0,v.duration*1000):60000;
  await wait(ended,Math.min(70000,Math.max(5000,length+6000)));
  alive=false;rec.stop();await wait(stopped,5000);
  if(chunks.length)out=new Blob(chunks,{type:rec.mimeType||blob.type});
 }catch(err){console.warn('[AXIS video export] watermark unavailable; original retained',err)}
 finally{
  alive=false;for(const timer of timers)clearTimeout(timer);
  for(const [target,event,fn] of listeners)target.removeEventListener(event,fn);
  if(raf)cancelAnimationFrame(raf);if(frame)v.cancelVideoFrameCallback?.(frame);
  try{if(rec&&rec.state!=='inactive')rec.stop()}catch{}
  try{v.pause();v.removeAttribute('src');v.load()}catch{}
  try{stream?.getTracks().forEach(t=>t.stop())}catch{}
  URL.revokeObjectURL(u);
 }
 return out;
}`);
update("async function axis818Files(e,kind='all',source=false)",fn=>{
 const from="b=await get(ref);if(b)out.push(new File([b],'AXIS-'+e.name+'.'";
 if(!fn.includes(from))fail('video export owner drift');
 return fn.replace(from,"raw=await get(ref),b=source?raw:await axis8351VideoForExport(e,raw);if(b)out.push(new File([b],'AXIS-'+e.name+'.'");
});
update('async function openEvent(id)',fn=>{
 const from="const b=await getMedia(e.clipRef);if(b)shareBlob(b,";
 // Some compiled detail surfaces delegate to axis818Files instead of an inline
 // video action. In that case the shared export owner above already handles it.
 if(!fn.includes(from)){
  if(!fn.includes('axis818Files(e,kind,false)'))fail('detail video export owner unknown');
  return fn.replace("e.videoWatermarked?'带水印':'原片'","e.videoWatermarked?'带水印':e.presentation?.videoDerivative==='on-export'?'原片 · 保存时加水印':'原片'");
 }
 return fn.replace(from,"const b=await axis8351VideoForExport(e,await getMedia(e.clipRef));if(b)shareBlob(b,").replace("e.videoWatermarked?'带水印':'原片'","e.videoWatermarked?'带水印':e.presentation?.videoDerivative==='on-export'?'原片 · 保存时加水印':'原片'");
});
if(range('async function saveScan()').text.includes('await watermarkVideoBlob'))fail('transcode still blocks Encounter save');
try{new Function(src)}catch(e){fail('compiled app syntax '+e.message)}
fs.writeFileSync(path,src);
console.log('[AXIS video capture continuity] PASS · wait for final recorder event · persist raw before canonical Encounter commit · watermark only on explicit export');
