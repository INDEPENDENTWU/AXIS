import assert from 'node:assert/strict';

// A provider preview URL is an authenticated diagnostic, not the public origin.
// Never treat 401 as verified content: it only classifies a blocked preview.
export function isRestrictedPreview(rootStatus,manifestStatus,manifestMatches){
 return rootStatus===401&&(manifestStatus===401||(manifestStatus===200&&manifestMatches===true));
}
// Exact intentionally locked owner endpoint is a degraded administrative
// capability, not a broken local-first product. No other 5xx is accepted.
export function classifyPublicApi(path,status,data){
 if(!data||typeof data!=='object'||Array.isArray(data))return 'invalid';
 if(path==='/api/owner-config'){
  if(status===503&&data.error==='owner_lock_not_configured'&&data.env==='AXIS_OWNER_TOKEN')return 'owner-lock-not-configured';
  if(status===401&&data.error==='unauthorized')return 'owner-auth-required';
  return 'invalid'; // Never accept an anonymously exposed owner endpoint.
 }
 return status>=200&&status<500?'json-contract':'invalid';
}
export function assertEdgeOnePublicEvidence({exact,local,edge,provider,domain,target}){
 assert.ok(['edgeone','dual'].includes(target));
 assert.match(exact,/^[a-f0-9]{40}$/);
 assert.equal(local.sourceCommit,exact);
 assert.equal(provider.sourceCommit,exact);
 assert.equal(provider.target,target);
 assert.equal(provider.edgeOne?.projectId,'makers-bxiu1vmyd0ba');
 assert.equal(edge.projectId,provider.edgeOne?.projectId);
 assert.equal(edge.sourceCommit,exact);
 assert.ok(typeof edge.deploymentId==='string'&&edge.deploymentId.length>0);
 assert.equal(domain.baseUrl,'https://axis.juele.fun');
 assert.equal(domain.sourceCommit,exact);
 assert.equal(domain.manifestParity,true);
 assert.equal(domain.runtimeMarker,true);
 assert.equal(domain.hostnameStable,true);
 assert.equal(domain.status,200);
 assert.equal(domain.error,'');
 for(const path of ['/api/ai-status','/api/ai-capabilities','/api/cloud-status','/api/owner-config','/api/analyze','/api/insight','/api/label']){
  const entry=domain.api?.[path];
  assert.ok(entry?.customJson===true,'official API evidence missing: '+path);
  if(path==='/api/owner-config'){
   assert.ok((entry.customStatus===503&&entry.contract==='owner-lock-not-configured')||(entry.customStatus===401&&entry.contract==='owner-auth-required'),'owner lock contract not verified');
  }else assert.ok(entry.customStatus>=200&&entry.customStatus<500&&entry.contract==='json-contract','official API contract not verified: '+path);
 }
 if(edge.previewAccessRestricted===true){
  assert.ok(isRestrictedPreview(edge.authenticatedStatus,edge.previewManifestStatus,edge.previewManifestMatches));
  assert.equal(edge.manifestParity,false);
  assert.equal(edge.runtimeMarker,false);
 }else{
  assert.equal(edge.manifestParity,true);
  assert.equal(edge.runtimeMarker,true);
  assert.equal(edge.error,'');
 }
}
if(process.argv.includes('--self-test')){
 const exact='a'.repeat(40),projectId='makers-bxiu1vmyd0ba';
 const api=Object.fromEntries(['/api/ai-status','/api/ai-capabilities','/api/cloud-status','/api/owner-config','/api/analyze','/api/insight','/api/label'].map(path=>[path,{customJson:true,customStatus:path==='/api/owner-config'?401:200,contract:path==='/api/owner-config'?'owner-auth-required':'json-contract'}]));
 const edge={sourceCommit:exact,projectId,deploymentId:'dp-test',manifestParity:true,runtimeMarker:true,error:''};
 const domain={baseUrl:'https://axis.juele.fun',sourceCommit:exact,manifestParity:true,runtimeMarker:true,hostnameStable:true,status:200,error:'',api};
 const evidence={exact,local:{sourceCommit:exact},edge,domain,provider:{sourceCommit:exact,target:'edgeone',edgeOne:{projectId}},target:'edgeone'};
 assertEdgeOnePublicEvidence(evidence);
 assert.equal(classifyPublicApi('/api/owner-config',503,{error:'owner_lock_not_configured',env:'AXIS_OWNER_TOKEN'}),'owner-lock-not-configured');
 assert.equal(classifyPublicApi('/api/owner-config',401,{error:'unauthorized'}),'owner-auth-required');
 for(const data of [{error:'upstream'},null,{error:'owner_lock_not_configured'}])assert.equal(classifyPublicApi('/api/owner-config',503,data),'invalid');
 assert.equal(classifyPublicApi('/api/owner-config',200,{available:true}),'invalid');
 assert.equal(classifyPublicApi('/api/ai-status',503,{error:'owner_lock_not_configured',env:'AXIS_OWNER_TOKEN'}),'invalid');
 const lockedApi={...api,'/api/owner-config':{customJson:true,customStatus:503,contract:'owner-lock-not-configured'}};
 assertEdgeOnePublicEvidence({...evidence,domain:{...domain,api:lockedApi}});
 assert.throws(()=>assertEdgeOnePublicEvidence({...evidence,domain:{...domain,api:{...lockedApi,'/api/owner-config':{customJson:true,customStatus:503,contract:'invalid'}}}}));
 const restricted={...edge,previewAccessRestricted:true,authenticatedStatus:401,previewManifestStatus:401,manifestParity:false,runtimeMarker:false};
 assertEdgeOnePublicEvidence({...evidence,edge:restricted});
 assertEdgeOnePublicEvidence({...evidence,edge:{...restricted,previewManifestStatus:200,previewManifestMatches:true}});
 for(const status of [403,404,410,424,500])assert.equal(isRestrictedPreview(status,401,false),false);
 assert.equal(isRestrictedPreview(401,200,false),false);
 assert.throws(()=>assertEdgeOnePublicEvidence({...evidence,edge:{...restricted,previewManifestStatus:200,previewManifestMatches:false}}));
 assert.throws(()=>assertEdgeOnePublicEvidence({...evidence,edge:restricted,domain:{...domain,manifestParity:false}}));
 assert.throws(()=>assertEdgeOnePublicEvidence({...evidence,edge:restricted,domain:{...domain,sourceCommit:'b'.repeat(40)}}));
 assert.throws(()=>assertEdgeOnePublicEvidence({...evidence,edge:restricted,domain:{...domain,hostnameStable:false}}));
 assert.throws(()=>assertEdgeOnePublicEvidence({...evidence,edge:{...restricted,deploymentId:null}}));
 assert.throws(()=>assertEdgeOnePublicEvidence({...evidence,edge:{...restricted,projectId:'wrong'}}));
 assert.throws(()=>assertEdgeOnePublicEvidence({...evidence,edge:restricted,domain:{...domain,api:{}}}));
 console.log('EdgeOne public evidence self-test PASS: restricted preview requires exact official-domain evidence and authentic existing deployment identity');
}
