import fs from 'node:fs';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
// Only source-specific product, artifact and deployment-policy quality gates.
// Branch hygiene is a destructive-ref maintenance workflow with push/PR-close
// triggers and shared cancellation. Its result is never product evidence.
export const REQUIRED_MAIN_GATES = Object.freeze([
  "AXIS 8.27 Reality Route Gate",
  "AXIS Object Metric Override Gate",
  "AXIS Cross-Platform Foundation Gate",
  "AXIS Version Authority",
  "AXIS 8.31 Playable Runtime Gate",
  "AXIS Deployment Policy Gate",
  "AXIS Active Home Stage Gate",
  "AXIS Repository Contract",
  "AXIS Active Home Visual Convergence Gate",
  "AXIS EdgeOne Production Mirror",
  "AXIS Training Report UI Gate",
  "AXIS Report Share Card Gate",
  "AXIS Metric Optical System Gate",
  "AXIS Universal Practice Object Gate",
  "AXIS Work Continuity Contract",
  "AXIS Report PDF Export Gate",
  "AXIS Runtime Gate",
  "AXIS Custom Domain Production Gate",
  "AXIS 8.28 Practice Loop Gate",
  "AXIS Report Range Truth Gate",
  "AXIS Flow Step Recording Intent Gate",
  "AXIS Deep Compatibility Gate",
  "AXIS Flow Step Execution Intent Gate",
  "AXIS Session Time Truth Gate",
  "AXIS Runtime Foundation Gate",
  "AXIS Today Continuity v1",
  "AXIS 8.32 PLAY THIS Gate",
  "AXIS Profile Session Truth Gate",
  "AXIS 8.29 Recording Friction Gate",
  "AXIS PLAY THIS Strength Complete P2",
  "AXIS 8.30 Object Identity Integrity Gate",
  "AXIS Current Release Gate",
  "AXIS Portable Backup & Origin Migration Gate"
]);
export function selectMainRuns(runs,sha){
 const latest=new Map();
 for(const run of runs){
  if(run.head_sha!==sha||run.event!=='push'||run.head_branch!=='main'||!REQUIRED_MAIN_GATES.includes(run.name))continue;
  const previous=latest.get(run.name);
  if(!previous||run.id>previous.id||(run.id===previous.id&&run.run_attempt>previous.run_attempt))latest.set(run.name,run);
 }
 return REQUIRED_MAIN_GATES.map(name=>{const run=latest.get(name);return run?{name,id:run.id,status:run.status,conclusion:run.conclusion,attempt:run.run_attempt}: {name,status:'missing'};});
}
export function verifyAutomatedAdmission(record,sha,version,runId){
 assert.equal(record.schema,'axis.release-automation.v1');
 assert.equal(record.sourceCommit,sha);assert.equal(record.version,version);
 assert.equal(String(record.workflowRunId),String(runId));
 assert.ok(runId);
 assert.equal(record.physicalCertification,false);
 assert.equal(record.prepublishChromium,true);assert.equal(record.prepublishWebKit,true);
 assert.deepEqual(record.mainRuns.map(r=>r.name),REQUIRED_MAIN_GATES);
 assert.ok(record.mainRuns.every(r=>Number.isSafeInteger(r.id)&&r.id>0&&r.status==='completed'&&r.conclusion==='success'));
}
if(process.argv[2]==='--self-test'){
 const sha='a'.repeat(40);
 const runs=REQUIRED_MAIN_GATES.map((name,i)=>({name,id:i+1,head_sha:sha,event:'push',head_branch:'main',status:'completed',conclusion:'success',run_attempt:1}));
 assert.equal(REQUIRED_MAIN_GATES.length,33);
 assert.equal(new Set(REQUIRED_MAIN_GATES).size,33);
 assert.ok(!REQUIRED_MAIN_GATES.includes('Branch hygiene'));
 const mainRuns=selectMainRuns(runs,sha);
 const record={schema:'axis.release-automation.v1',sourceCommit:sha,version:'8.35',workflowRunId:'1',physicalCertification:false,prepublishChromium:true,prepublishWebKit:true,mainRuns};
 verifyAutomatedAdmission(record,sha,'8.35','1');
 // A cancelled maintenance workflow must not veto a verified release.
 for(const conclusion of ['cancelled','failure','success']){
  const hygiene={...runs[0],name:'Branch hygiene',id:999,conclusion};
  verifyAutomatedAdmission({...record,mainRuns:selectMainRuns([...runs,hygiene],sha)},sha,'8.35','1');
 }
 for(const conclusion of ['cancelled','failure','skipped','timed_out']){
  assert.throws(()=>verifyAutomatedAdmission({...record,mainRuns:selectMainRuns([...runs,{...runs[0],run_attempt:2,conclusion}],sha)},sha,'8.35','1'));
 }
 assert.throws(()=>verifyAutomatedAdmission({...record,mainRuns:selectMainRuns(runs.map(r=>({...r,head_sha:'b'.repeat(40)})),sha)},sha,'8.35','1'));
 assert.throws(()=>verifyAutomatedAdmission({...record,mainRuns:selectMainRuns(runs.map(r=>({...r,event:'pull_request'})),sha)},sha,'8.35','1'));
 assert.throws(()=>verifyAutomatedAdmission({...record,mainRuns:selectMainRuns(runs.slice(1),sha)},sha,'8.35','1'));
 assert.throws(()=>verifyAutomatedAdmission({...record,mainRuns:selectMainRuns([...runs,{...runs[0],run_attempt:2,conclusion:'failure'}],sha)},sha,'8.35','1'));
 assert.throws(()=>verifyAutomatedAdmission(record,'b'.repeat(40),'8.35','1'));
 assert.throws(()=>verifyAutomatedAdmission({...record,physicalCertification:true},sha,'8.35','1'));
 console.log('Opt-in release admission self-test passed: all 33 required gates fail closed; branch maintenance excluded');
}else if(process.argv[2]==='--record'){
 const sha=process.env.AXIS_RELEASE_SHA,token=process.env.GITHUB_TOKEN;
 const version=JSON.parse(fs.readFileSync('axis-build.json','utf8')).version;
 assert.match(sha,/^[a-f0-9]{40}$/);
 assert.equal(process.env.GITHUB_REF,'refs/heads/main');
 assert.equal(process.env.GITHUB_SHA,sha);
 assert.equal(process.env.GITHUB_REPOSITORY,'INDEPENDENTWU/AXIS');
 assert.ok(token&&process.env.GITHUB_RUN_ID&&process.env.RUNNER_TEMP&&process.env.GITHUB_ENV);
 assert.equal(execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),sha);
 if(process.env.GITHUB_EVENT_NAME==='push'){
  const request=JSON.parse(fs.readFileSync('governance/release-request.json','utf8'));
  assert.equal(request.schema,'axis.release-request.v1');assert.equal(request.version,version);
  assert.match(request.requestId,/^[A-Za-z0-9._-]{8,100}$/);
 }else assert.equal(process.env.GITHUB_EVENT_NAME,'workflow_dispatch');
 let mainRuns;
 for(let attempt=0;attempt<90;attempt++){
  const remote=execFileSync('git',['ls-remote','origin','refs/heads/main'],{encoding:'utf8',timeout:25000}).trim().split(/\s+/)[0];
  assert.equal(remote,sha,'main moved; submit a new explicit release request');
  const response=await fetch('https://api.github.com/repos/INDEPENDENTWU/AXIS/actions/runs?event=push&per_page=100&head_sha='+sha,{headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json'},signal:AbortSignal.timeout(20000)});
  assert.ok(response.ok,'GitHub CI read failed: '+response.status);
  const data=await response.json();
  assert.ok(Array.isArray(data.workflow_runs)&&data.total_count<=100,'unexpected or paginated CI response');
  mainRuns=selectMainRuns(data.workflow_runs,sha);
  const bad=mainRuns.find(x=>x.status==='completed'&&x.conclusion!=='success');
  if(bad)throw Error('Required exact-main gate failed: '+bad.name+' '+bad.conclusion);
  if(mainRuns.every(x=>x.status==='completed'&&x.conclusion==='success'))break;
  console.log('Waiting for exact-main gates: '+mainRuns.filter(x=>x.conclusion!=='success').map(x=>x.name).join(', '));
  await new Promise(resolve=>setTimeout(resolve,20000));
 }
 const record={schema:'axis.release-automation.v1',sourceCommit:sha,version,workflowRunId:process.env.GITHUB_RUN_ID,physicalCertification:false,prepublishChromium:true,prepublishWebKit:true,mainRuns};
 verifyAutomatedAdmission(record,sha,version,process.env.GITHUB_RUN_ID);
 const file=process.env.RUNNER_TEMP+'/axis-release-admission.json';
 fs.writeFileSync(file,JSON.stringify(record,null,2)+'\n',{mode:0o600});
 fs.appendFileSync(process.env.GITHUB_ENV,'AXIS_EDGEONE_ADMISSION_FILE='+file+'\n');
 console.log('Exact-main automated release evidence recorded; no physical certification claimed.');
}
