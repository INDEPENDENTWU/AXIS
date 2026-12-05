import assert from 'node:assert/strict';

// A provider preview URL is an authenticated diagnostic, not the public origin.
// Never treat 401 as verified content: it only classifies a blocked preview.
export function isRestrictedPreview(rootStatus,manifestStatus,manifestMatches){
 return rootStatus===401&&(manifestStatus===401||(manifestStatus===200&&manifestMatches===true));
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
  assert.ok(domain.api?.[path]?.customJson===true&&domain.api[path].customStatus>=200&&domain.api[path].customStatus<500,'official API evidence missing: '+path);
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
 const api=Object.fromEntries(['/api/ai-status','/api/ai-capabilities','/api/cloud-status','/api/owner-config','/api/analyze','/api/insight','/api/label'].map(path=>[path,{customJson:true,customStatus:200}]));
 const edge={sourceCommit:exact,projectId,deploymentId:'dp-test',manifestParity:true,runtimeMarker:true,error:''};
 const domain={baseUrl:'https://axis.juele.fun',sourceCommit:exact,manifestParity:true,runtimeMarker:true,hostnameStable:true,status:200,error:'',api};
 const evidence={exact,local:{sourceCommit:exact},edge,domain,provider:{sourceCommit:exact,target:'edgeone',edgeOne:{projectId}},target:'edgeone'};
 assertEdgeOnePublicEvidence(evidence);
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
