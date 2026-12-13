import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import * as program from '../lib/axis-training-program-candidate.mjs';
import * as guides from '../lib/axis-program-guide.mjs';
import * as records from '../lib/axis-program-execution.mjs';
import * as continuity from '../lib/axis-continuity-run.mjs';
const read=p=>fs.readFileSync(p,'utf8');
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function present(lang='zh-Hant'){
 const events=[],writes=[],list={innerHTML:''},body={innerHTML:'',insertAdjacentHTML(_,html){this.innerHTML+=html},querySelector(){return null}};
 const listeners={};
 const details={isConnected:true,open:false,addEventListener(type,f){(listeners[type]??=[]).push(f)},querySelector(){return null},remove(){host.innerHTML='';listeners.click=[];listeners.change=[]}};
 const host={innerHTML:'',hidden:false,insertAdjacentHTML(_,html){this.innerHTML+=html},querySelector(s){return s==='#axisProgramPreview'?details:null}};
 const D={readyState:'loading',documentElement:{lang},body:{classList:{toggle(){},remove(){},add(){}}},addEventListener(){},querySelectorAll(){return []}};
 const catalog=[{id:'row',name:'R & <row>',type:'strength',muscles:['Back']},{id:'walk',name:'Fast WALK',type:'cardio',muscles:['心肺']}];
 const context={D,console,esc,events,catalog,writes,body,list,host,listeners,details,
  window:{addEventListener(){}},render(){},state:{sessions:[],active:null},
  localStorage:{getItem(){return null},setItem(k,v){writes.push([k,v])}},
  $:s=>({'#axisContinuityToday':host,'#axisContinuityStarterList':list,'#axisStrengthContent':body})[s]||null,
  axisProgramModule:program,...guides,...records,...continuity,
  axis832Catalog:()=>catalog,axis831ExactFlowEq:id=>catalog.find(x=>x.id===id)||{id,name:id,type:id==='treadmill'?'cardio':'strength'},
  axis832Conflict:()=>false,axisStrengthRead:()=>null,axisTimedRead:()=>null,axisPreplayRead:()=>null,allEvents:()=>events};
 vm.createContext(context);
 for(const name of ['practice-rail','training-program-preview','program-guide','today-continuity']){
  vm.runInContext(read('runtime/axis-'+name+'.js'),context);
 }
 return context;
}
test('Today: first use, returning practice, exact lookup and conflicting Active never write',()=>{
 for(const lang of ['zh-Hant','zh-Hans','en']){
  const c=present(lang);c.axisContinuityRenderToday();
  assert.match(c.host.innerHTML,/axisProgramPreview/);assert.match(c.list.innerHTML,/&lt;row&gt;/);
  assert.equal(c.axisRailMatches(c.catalog[1],'cardio','ｗＡＬＫ 心肺'),true);
  assert.equal(c.axisRailMatches(c.catalog[1],'strength','fast'),false);
  c.state.sessions=[{id:'old',events:[{equipmentId:'row',kind:'strength'}]}];
  c.axisContinuityRenderToday();
  assert.match(c.host.innerHTML,/data-continuity="more"/);
  assert.doesNotMatch(c.host.innerHTML,/data-continuity="start-short"/,'short mode must not duplicate a one-movement run');
  c.axisContinuityAction('more');assert.match(c.host.innerHTML,/id="axisContinuitySearch"/);
  c.axisContinuityAction('filter',{isConnected:true,dataset:{kind:'cardio'}});
  assert.match(c.list.innerHTML,/data-object-id="walk"/);
  assert.doesNotMatch(c.list.innerHTML,/data-object-id="row"/);
  c.state.active={id:'foreign'};c.axisContinuityRenderToday();assert.equal(c.host.hidden,true);
  assert.deepEqual(c.writes,[]);
 }
});
test('The current execution sheet distinguishes confirmed, partial, skipped, unresolved, now and planned',()=>{
 const c=present('en');
 const p={steps:['a','b','c','d','e','f'],index:4,stage:'between',mode:'program',program:{scope:c.GUIDE_SCOPE,steps:Array.from('abcdef',label=>({key:'test',label}))},
  skipped:[1,2],guided:[{index:1,complete:false,entries:[{}]}]};
 const facts=[{index:0}];const before=JSON.stringify(p);
 assert.deepEqual(Array.from(c.axisRailSteps(p,facts),s=>s.state),['actual','partial','missed','absent','next','later']);
 assert.equal(c.axisRailTransition(p,facts),'Unverified · Next');
 assert.equal(c.axisRailTransition({...p,index:3},facts),'Skipped · Next');
 assert.equal(c.axisRailTransition({...p,index:2},facts),'Partial · Next');
 assert.equal(c.axisRailTransition({...p,index:1},facts),'Saved · Up next');
 const view=c.axisPracticeRail({...p,stage:'running'},facts);
 assert.match(view,/aria-current="step"/);assert.match(view,/data-rail-state="now"/);
 assert.doesNotMatch(view,/data-continuity|<button|timer|data-strength/);
 assert.equal(JSON.stringify(p),before);assert.deepEqual(c.writes,[]);
});
test('Real continuity evidence only, no index-as-progress, no confirmation of a skipped exercise',()=>{
 const c=present('en');const raw=continuity.axisContinuityCreate({id:'test',objectIds:['row','walk'],now:1});
 const skipped=continuity.axisContinuitySkip(raw);
 c.axisContinuityRead=()=>skipped;c.axisContinuityRenderToday();
 assert.match(c.host.innerHTML,/Skipped · Next/);
 assert.match(c.host.innerHTML,/0 \/ 2 Confirmed/);assert.doesNotMatch(c.host.innerHTML,/Saved · Up next/);
 const event={id:'evt',equipmentId:'row',kind:'strength',playThis:{actualSets:[{}],continuity:{runId:'test',stepIndex:0}}};
 const real=continuity.axisContinuityRecorded(raw,event);
 c.axisContinuityRead=()=>real;c.axisContinuityRenderToday();assert.match(c.host.innerHTML,/Unverified · Next/);
 c.events.push(event);c.axisContinuityRenderToday();
 assert.match(c.host.innerHTML,/1 \/ 2 Confirmed/);assert.match(c.host.innerHTML,/Saved · Up next/);
 c.axisStrengthRead=()=>({objectId:'row',phase:'paused'});assert.equal(c.axisRailPhase(raw),'Paused');
 c.axisContinuityRead=()=>raw;c.axisContinuityRenderToday();
 assert.match(c.host.innerHTML,/Paused/);assert.doesNotMatch(c.host.innerHTML,/data-continuity="skip"/);
 assert.equal(c.axisRailPhase({...raw,steps:['walk']}),'Now');
 assert.deepEqual(c.writes,[]);
});
test('Stage shortcuts and in-place direct edit use one editor with no start or persistence',()=>{
 const c=present('en');c.axisProgramRenderPreview(c.host);
 assert.equal((c.host.innerHTML.match(/data-program-jump=/g)||[]).length,6);
 assert.equal((c.host.innerHTML.match(/data-program-adjust=/g)||[]).length,13);
 const button={dataset:{programAdjust:'A-08'}};c.details.contains=x=>x===button;
 c.listeners.click[0]({target:{closest:()=>button}});
 assert.match(c.host.innerHTML,/data-program-row="A-08"[^]*?<option value="A-08" selected/);
 assert.equal((c.host.innerHTML.match(/class="axisProgramEditor"/g)||[]).length,1);
 assert.equal((c.host.innerHTML.match(/data-program-start=/g)||[]).length,1);
 c.listeners.click[0]({target:{closest:()=>button}});assert.doesNotMatch(c.host.innerHTML,/class="axisProgramEditor"/);
 assert.deepEqual(c.writes,[]);
});
test('Presentation depends on no recorder, network, storage, timer or replacement active owner',()=>{
 const rail=read('runtime/axis-practice-rail.js');
 assert.doesNotMatch(rail,/localStorage|indexedDB|fetch\s*\(|setInterval|addEventListener|axis821CommitEncounter|axisContinuityWrite|state\.active\s*=/);
 assert.match(read('scripts/prepare-834-today-continuity.mjs'),/runtime\/axis-practice-rail\.js/);
});
