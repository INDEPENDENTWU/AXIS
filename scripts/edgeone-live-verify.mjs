import fs from 'node:fs';
import {classifyPublicApi} from './axis-edgeone-publication-evidence.mjs';
import {isRestrictedPreview} from './axis-edgeone-publication-evidence.mjs';

const proofPath='/tmp/axis-edgeone-deploy-proof.json';
const goldenBase=process.env.VERCEL_GOLDEN_URL||'https://axis-five-puce.vercel.app';
const local=JSON.parse(fs.readFileSync('axis-build.json','utf8'));
const standalone=process.env.AXIS_EDGEONE_STANDALONE==='1';
if(standalone&&(!/^[0-9a-f]{40}$/i.test(process.env.AXIS_RELEASE_SHA||'')||local.sourceCommit!==process.env.AXIS_RELEASE_SHA))throw new Error('[AXIS EdgeOne standalone] prebuilt artifact must match exact release SHA');
const result={baseUrl:'',runnerUnauthenticatedStatus:null,authenticatedStatus:null,manifestParity:false,runtimeMarker:false,convergenceAttempts:0,convergedAt:null,api:{},accessModel:'project-domain-region-dependent; durable mainland access requires custom domain/policy',error:'',verifiedAt:new Date().toISOString()};
let fatal=null;
const fail=msg=>{throw new Error(`[AXIS EdgeOne live] ${msg}`)};
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function request(url,{json=false,method='GET'}={}){const r=await fetch(url,{method,redirect:'follow',headers:{'Cache-Control':'no-cache','Pragma':'no-cache'},signal:AbortSignal.timeout(15000)});const text=await r.text();let data=null;if(json){try{data=JSON.parse(text)}catch{}}return{status:r.status,ok:r.ok,text,data,url:r.url}}
const parityFields=remote=>[['version',remote?.version,local.version],['baseVersion',remote?.baseVersion,local.baseVersion],['sourceCommit',remote?.sourceCommit,local.sourceCommit],['architecture',remote?.architecture,local.architecture],['core',remote?.assets?.core,local.assets?.core],['css',remote?.assets?.css,local.assets?.css],['runtimeHash',remote?.canonical?.runtimeHash,local.canonical?.runtimeHash],['initialJavascript',remote?.requests?.initialJavascript,local.requests?.initialJavascript],['dynamicJavascript',remote?.requests?.dynamicJavascript,local.requests?.dynamicJavascript]];
try{
  if(!fs.existsSync(proofPath))fail('EdgeOne exact-project deployment proof missing');
  const proof=JSON.parse(fs.readFileSync(proofPath,'utf8'));
  const preflight=JSON.parse(fs.readFileSync('/tmp/axis-provider-preflight.json','utf8'));
  if(proof.schema!=='axis.832.edgeone-deployment-proof.v1'||proof.sourceCommit!==local.sourceCommit||proof.projectId!==preflight.edgeOne?.projectId||proof.sourceCommit!==preflight.sourceCommit)fail('EdgeOne proof did not confirm the approved existing project and exact source');
  const deployUrl=new URL(proof.url),authParams=new URLSearchParams(deployUrl.search),baseUrl=deployUrl.origin;result.baseUrl=baseUrl;
  result.sourceCommit=proof.sourceCommit;
  result.projectId=proof.projectId;
  result.deploymentId=proof.deploymentId;
  const edgeUrl=(path,attempt=0)=>{const u=new URL(path,baseUrl);for(const [k,v] of authParams)u.searchParams.set(k,v);u.searchParams.set('_axis_verify',`${Date.now()}-${attempt}`);return u};
  try{result.runnerUnauthenticatedStatus=(await request(baseUrl)).status}catch{result.runnerUnauthenticatedStatus=0}

  let last='EdgeOne release not visible yet';
  const maxAttempts=30;
  for(let attempt=1;attempt<=maxAttempts;attempt++){
    result.convergenceAttempts=attempt;
    try{
      const [root,remoteManifest]=await Promise.all([request(edgeUrl('/',attempt)),request(edgeUrl('/axis-build.json',attempt),{json:true})]);
      result.authenticatedStatus=root.status;
      const escaped=String(local.version).replaceAll('.','\\.');
      const runtimeMarker=root.status===200&&(new RegExp(`data-axis-runtime=["']canonical-${escaped}["']`).test(root.text)||new RegExp(`data-axis-public-release=["']${escaped}["']`).test(root.text));
      const mismatches=remoteManifest.status===200&&remoteManifest.data?parityFields(remoteManifest.data).filter(([,a,b])=>a!==b):[['axis-build.json',remoteManifest.status,'200']];
      result.previewManifestStatus=remoteManifest.status;
      result.previewManifestMatches=remoteManifest.status===200&&mismatches.length===0;
      if(process.env.AXIS_EDGEONE_ALLOW_RESTRICTED_PREVIEW==='1'&&isRestrictedPreview(root.status,remoteManifest.status,result.previewManifestMatches)){
        result.previewAccessRestricted=true;
        console.log('[AXIS EdgeOne live] provider preview authentication restricted (401); no preview parity claimed; official domain evidence remains mandatory');
        break;
      }
      if(root.status===200&&runtimeMarker&&mismatches.length===0){
        result.runtimeMarker=true;
        result.manifestParity=true;
        result.standaloneSourceVerified=standalone;
        result.convergedAt=new Date().toISOString();
        break;
      }
      const mismatch=mismatches[0];
      last=root.status!==200?`authenticated root status ${root.status}`:!runtimeMarker?`canonical ${local.version} runtime marker not visible yet`:`manifest parity ${mismatch[0]}: ${mismatch[1]} != ${mismatch[2]}`;
    }catch(err){last=String(err?.message||err||'transient EdgeOne request failure')}
    if(attempt<maxAttempts){console.log(`[AXIS EdgeOne live] convergence ${attempt}/${maxAttempts} · ${last}`);await sleep(4000)}
  }
  if(result.previewAccessRestricted===true){
    fs.writeFileSync('/tmp/edgeone-live-result.json',JSON.stringify(result,null,2)+'\n');
    process.exit(0);
  }
  if(!result.manifestParity||!result.runtimeMarker)fail(`deployment did not converge to exact ${local.version} / ${local.sourceCommit} after ${result.convergenceAttempts} attempts · ${last}`);

  for(const path of ['/api/ai-status','/api/ai-capabilities','/api/cloud-status','/api/owner-config','/api/analyze','/api/insight','/api/label']){
  const edge=await request(edgeUrl(path,result.convergenceAttempts),{json:true});
  if(standalone){
    // If Vercel cannot deploy, the exact source manifest and EdgeOne's own JSON API are the authority.
    const contract=classifyPublicApi(path,edge.status,edge.data);
    result.api[path]={edgeStatus:edge.status,edgeJson:!!edge.data,vercelCompared:false,contract};
    if(contract==='invalid')fail(`${path} is not a live JSON API on EdgeOne (${edge.status})`);
  }else{
    const golden=await request(new URL(path,goldenBase),{json:true});
    result.api[path]={edgeStatus:edge.status,goldenStatus:golden.status,edgeJson:!!edge.data,goldenJson:!!golden.data,statusParity:edge.status===golden.status,jsonParity:(!!edge.data)===(!!golden.data)};
    if(edge.status!==golden.status)fail(`${path} status parity ${edge.status} != ${golden.status}`);
    if((!!edge.data)!==(!!golden.data))fail(`${path} JSON contract parity mismatch`);
  }
}
}catch(err){fatal=err;result.error=String(err?.message||err||'unknown live verification error').slice(0,1200)}
result.verifiedAt=new Date().toISOString();
fs.writeFileSync('/tmp/edgeone-live-result.json',JSON.stringify(result,null,2)+'\n');if(fatal)throw fatal;
console.log(`[AXIS EdgeOne live] ${standalone?'standalone exact-source':'Vercel-parity'} deployment converged and verified ${result.baseUrl} · attempts=${result.convergenceAttempts} · runner unauthenticated=${result.runnerUnauthenticatedStatus} · exact ${local.version} manifest/source parity · ${Object.keys(result.api).length} API contracts ${standalone?'verified directly':'match Vercel'}`);
