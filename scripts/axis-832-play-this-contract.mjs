import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=f=>fs.readFileSync(f,'utf8');
const driver=read('prepare-832-play-this.mjs'),preparation=read('scripts/prepare-832-play-this-integration.mjs'),quality=read('docs/EXPERIENCE_QUALITY_STANDARD.md');
for(const t of ['prepare-832-release-identity.mjs','prepare-832-play-this-integration.mjs','prepare-832-governance-state.mjs','prepare-832-inherited-regressions.mjs'])assert.ok(driver.includes(t),'missing 8.35 admission '+t);
for(const t of ['legacy=eqAll().filter',"axis821FlowOpenRecorder('current',resolved)",'v8710-live-catalog.js','axis832CatalogCard','axis832CatalogItems','lib/axis-object-capabilities.mjs','lib/axis-metric-schema.mjs','lib/axis-flow.mjs','lib/axis-playable.mjs','compilePlayableSpec','axis832StartFlow','axis832StartObject','axis832Pending','__AXIS_831_PLAYABLE__','axis832ObjectGo','axis821FlowSurfaceStart(id)'])assert.ok(preparation.includes(t),'missing coordinator '+t);
for(const t of ['localStorage.setItem(','indexedDB.open(','state.active.events.push(','state.sessions.push(','fetch(','new WebSocket('])assert.equal(preparation.includes(t),false,'new store/fact/network owner '+t);
assert.ok(preparation.includes('if(axis832Pending)return false'),'synchronous double activation must be blocked');
assert.ok(preparation.includes('code=code.replace(bridgeAnchor,runtime'),'PLAY THIS must inject into the existing 8.31 app-owned bridge, not depend on a historical file tail');
assert.equal(preparation.includes('app closure drift'),false,'app tail assumptions are forbidden in the canonical compiled source');
assert.ok(preparation.includes('axis832Conflict()'),'Object must not steal Active/Flow');
for(const token of ["existing?.phase==='selected'",'existing.sourceRef===id','alreadySelected','pick(id,true)===true'])assert.ok(preparation.includes(token),'P08/P13 canonical same Object reentry guard missing '+token);
const visualA11y=read('scripts/axis-832d7-a11y-browser-smoke.mjs');
for(const token of ['keyboard Tab cannot reach','enlarged guide text overlaps Object cards','contrastRatio>=4.5','a11y-'])assert.ok(visualA11y.includes(token),'8.35d7 optical/a11y test guard missing '+token);
for(const token of ['accessibilityCss','v8710GuideHead{box-sizing:border-box','Browse without knowing the name','不知道名稱也可以'])assert.ok(preparation.includes(token),'8.35d7 layout/locale fix missing '+token);
const touchBrowser=read('scripts/axis-832d6-touch-repeat-browser-smoke.mjs');
for(const token of ['page.touchscreen.tap(x,y)','firstToSecondTouchMs','P11 rapid double touch manufactured','visual.owners','visual.recorders','cancellation after fast touch'])assert.ok(touchBrowser.includes(token),'P11 real touch rapid handoff guard missing '+token);
const staleTabBrowser=read('scripts/axis-832d5-stale-tabs-browser-smoke.mjs');
for(const token of ['context.newPage()','stale foreign tab accepted','foreign Flow action','aria-label','recovered?.id','active?.events'])assert.ok(staleTabBrowser.includes(token),'P12 same-owner cross-tab browser assertion absent '+token);
for(const token of ["axis832ReflectExternalFlow","axis_v60_state","axis832Copy('continue')"])assert.ok(preparation.includes(token),'P12 read-only stale-tab presentation guard missing '+token);
const offlineRecorder=read('scripts/axis-832d4-offline-recorder-browser-smoke.mjs');
for(const token of ['c.setOffline(true)','#saveScan','offline save did not survive reload','saved.id','axis_832'])assert.ok(offlineRecorder.includes(token),'P13 true original UI offline save contract missing '+token);
const visualBrowser=read('scripts/axis-832d3-visual-browser-smoke.mjs');
for(const token of ['context.setOffline(true)','return','data-axis832-object','focusWithinRecorder','cancel altered canonical Encounter'])assert.ok(visualBrowser.includes(token),'8.35d3 true Recorder visual loop guard missing '+token);
for(const token of ['axis832FocusRecorder();','focusedRef','matching.focus({preventScroll:true})'])assert.ok(preparation.includes(token),'accessible focus continuity source guard missing '+token);
for(const token of ['font-size:clamp(12px,calc(var(--axis-ui,15px)*.9),20px)','white-space:normal;overflow-wrap:anywhere'])assert.ok(preparation.includes(token),'P16 scaled label contract missing '+token);
const timingBrowser=read('scripts/axis-832d-timing-browser-smoke.mjs');
for(const token of ['preObjectTapVisual','layoutShiftBeforeTap','layoutShiftAddedDuringHandoff','tapShift<=0.05'])assert.ok(timingBrowser.includes(token),'P20 independent Object-tap shift attribution missing '+token);
for(const token of ['page.mouse.dblclick','warmActiveReload','axis-832d-p20-','__AXIS_LAYOUT_MEASURE__','flowRunId','ownerVisible'])assert.ok(timingBrowser.includes(token),'P11/P12/P20 factual browser timing guard missing '+token);
assert.ok(read('scripts/axis-832-local-gate.sh').includes('axis-832d-timing-browser-smoke')&&read('scripts/axis-832-local-gate.sh').includes('AXIS_GATE_REPORT_DIR'),'P20 measured report must remain in exact-head gate');
const focusBrowser=read('scripts/axis-832-play-this-browser-smoke.mjs');
for(const token of ['P19 keyboard focus failed to transfer to live practice','focused Object lost its keyboard position after catalog refresh','P16 enlarged label clipped'])assert.ok(focusBrowser.includes(token),'P16/P19 browser regression guard missing '+token);
const prospective=read('scripts/prepare-833-live-practice-object.mjs');
const pure=read('lib/axis-preplay-intent.mjs');
const live=read('runtime/axis-preplay-object.js');
assert.ok(driver.includes('prepare-833-live-practice-object.mjs'),'new prospective practice build integration missing');
for(const token of ['axisPreplayRead','axisPreplayWrite','axisPreplayTransition','axisPreplayConfirmRecorded','axis832StartObject(id)','axisPreplayOpen','axisPreplayHandle'])
 assert.ok(live.includes(token),'P1 real live practice runtime missing '+token);
assert.ok(prospective.includes('function axis821FlowAfterCanonicalCommit(e,intent){')&&prospective.includes('confirmRecorded(e)')&&
 !prospective.includes('app.replace(old,old+"window.__AXIS_PREPLAY__'),
 'prospective closure must extend only the existing canonical postcommit callback');
assert.ok(pure.includes('axis.preplay-intent.v1')&&!pure.includes('axis_v60_state')&&!pure.includes('axis_v8_meta'),
 'prospective draft cannot become a saved factual owner');
for(const token of ["#axisStrengthSheet.show","legacy Recorder","axis_play_strength_draft_v1"])
 assert.ok(focusBrowser.includes(token),'real Object start must verify Live and no immediate Recorder: '+token);
assert.ok(preparation.includes("run?.status==='active'"),'existing Flow conflict required');
assert.ok(preparation.includes("run&&run.status!=='complete'"),'only completed runs may be restarted');
assert.ok(preparation.includes("run?.status==='complete'?api.launch(id)"),'P18 repeat must use existing Flow owner');
assert.ok(preparation.includes("canonicalRun?.status==='active'&&canonicalRun.flowRef===id")&&preparation.includes('return axis832Current();'),'P04 transient handoff must recover using canonical existing FlowRun');
assert.ok(read('scripts/axis-832-play-this-browser-smoke.mjs').includes('P04 user cannot reach the real owner within two actions'),'P04 real owner fallback assertion absent');
assert.ok(read('scripts/axis-832-local-gate.sh').includes('axis-832-real-world-browser-smoke'),'P13/P18 must be in exact-head local gate');
assert.ok(preparation.includes("bridge.dispatch(spec,attemptId,cmd).status==='accepted'"),'must respect existing owner acknowledgement');
assert.ok(quality.includes('One visual hierarchy'),'presentation quality contract lost');
const version=JSON.parse(read('governance/version-decision.json'));
if(Number.isInteger(version.sequence)&&version.sequence>=35)assert.deepEqual([version.base_release,version.release,version.decision,version.change_class],['8.35','8.35','confirm','infrastructure']);
else assert.deepEqual([version.sequence,version.base_release,version.release,version.decision,version.change_class],[34,'8.31','8.35','bump','product-runtime']);
const regression=read('scripts/prepare-832-inherited-regressions.mjs');
for(const token of ['axis-826-active-continuity-smoke.mjs','axis-882-smoke.mjs','lat-pulldown','foreignStatus'])assert.ok(regression.includes(token),'8.35 inherited regression adapter missing '+token);
console.log('[AXIS 8.35 source contract] PASS · pure source compiler reuse · one app presentation owner · local user action and no second factual writer');
