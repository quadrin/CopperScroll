// Check the expanded map on a loopback build. E.g. WIDTH=390 for touch.
'use strict';
const assert = require('node:assert/strict');
const {chromium} = require(process.env.PLAYWRIGHT_CORE_PATH || process.env.ATLAS_PLAYWRIGHT_MODULE || 'playwright-core');
const base = new URL(process.env.ATLAS_FULL_ORIGIN || process.env.ATLAS_TEST_ORIGIN);
assert.equal(base.protocol,'http:');
assert.equal(base.hostname,'127.0.0.1');
assert(!base.username && !base.password && base.pathname.endsWith('/'));
const width=Number(process.env.WIDTH || 1170), touch=width < 700;
const plans = [
  [16,'hyrcania-waterworks'], [21,'qumran-settlement'], [21,'qumran-reeder'], [21,'qumran-ilan'],
  [29,'jericho-early'], [29,'jericho-late'], [29,'jericho-ac'], [31,'doq-waterworks'],
  [57,'gerizim-precinct'], [55,'bethesda-pools'], [49,'siloam-receiver'], [9,'east-gate-warren'],
  [3,'temple-great-sea'], [51,'kidron-bene-hezir']
];
// These places are withheld, or known only as an area. Their models have no
// ground to stand on, so a link to one opens its plan.
const unplaced=['hyrcania-waterworks','doq-waterworks','kidron-bene-hezir'];
const walked='qumran-settlement';
// A generic fallback can render valid WebGL without the intended plan.
// Compare geometry with the source-based, unpruned Smooth draws.
const referenceVertices={
  "hyrcania-waterworks": 609281,
  "qumran-settlement": 553630,
  "qumran-reeder": 287232,
  "qumran-ilan": 476946,
  "jericho-early": 505252,
  "jericho-late": 437363,
  "jericho-ac": 276432,
  "doq-waterworks": 256166,
  "gerizim-precinct": 1313372,
  "bethesda-pools": 1365767,
  "siloam-receiver": 321948,
  "east-gate-warren": 621554,
  "temple-great-sea": 263676,
  "kidron-bene-hezir": 277338
};
const subset=process.argv.slice(2);
for (const name of subset) assert(plans.some(([,id])=>id===name),'Unknown plan '+name);
const chosen=plans.filter(([entry,id])=>!subset.length || id===walked || subset.includes(id));
const errors=[], blocked=new Set();
const use=target=>touch ? target.tap() : target.press('Enter');
const button=(p,name)=>p.getByRole('button',{name,exact:true});
const waitStatus=p=>p.locator('#page-progress').waitFor({state:'hidden'});
const targetUrl=hash=>{const url=new URL(base);url.hash=hash;return url.href};

// Fresh documents keep previous site frames, history and camera state from
// satisfying the next model's assertions. No new-page action reaches a provider.
async function inPage(context,hash,check) {
  const p=await context.newPage();
  p.setDefaultTimeout(22000);
  p.on('pageerror',e=>errors.push(hash+' '+e.message));
  p.on('response',r=>{
    const url=new URL(r.url());
    if(url.origin===base.origin && r.status()>=400)
      errors.push(hash+' '+r.status()+' '+url.pathname);
  });
  p.on('console',msg=>{
    if(msg.type()==='error' && /shader error|VALIDATE_STATUS|WebGL context lost/i.test(msg.text()))
      errors.push(hash+' '+msg.text().slice(0,210));
  });
  try {
    await p.emulateMedia({reducedMotion:hash==='home'?'no-preference':'reduce'});
    await p.goto(targetUrl(hash));
    await check(p);
  } catch(e) {
    const diagnostic=await p.evaluate(()=>({
      route:location.hash, frame:document.querySelector('.map-canvas')?.dataset.mapFrame,
      plan:document.querySelector('.map-surface')?.dataset.sitePlan,
      state:document.querySelector('.map-surface')?.dataset.siteState,
      routeError:!!document.querySelector('.atlas-route-error'),
      loading:document.querySelector('#page-progress:not([hidden])')?.textContent
    })).catch(()=>({hash}));
    console.error('During',diagnostic,errors.slice(-3));
    throw e;
  } finally {await p.close()}
}

async function checkOverview(p) {
  await p.locator('.manuscript canvas').waitFor();
  const cue=p.locator('#page-progress');
  assert.equal(await cue.getAttribute('role'),'status');
  assert.equal(await p.locator('#paper-sound').count(),0);
  await p.evaluate(()=>{
    const cue=document.querySelector('#page-progress');
    const stats=window.transitionCheck={shown:false,turns:[]};
    new MutationObserver(()=>{
      if(!cue.hidden && getComputedStyle(cue).pointerEvents==='none')stats.shown=true;
    }).observe(cue,{attributes:true,attributeFilter:['hidden']});
    document.addEventListener('animationstart',e=>{
      if(e.animationName==='turn-sheet')
        stats.turns.push([document.querySelector('.map-canvas')?.dataset.mapFrame,cue.hidden]);
    });
  });
  await use(p.locator('.landing-header').getByRole('link',{name:'Map',exact:true}));
  await p.locator('.map-canvas[data-map-frame="ready"]:not([aria-hidden=true])').waitFor();
  await waitStatus(p);
  await p.waitForFunction(()=>window.transitionCheck.turns.length>0);
  await p.locator('.paper-turn').waitFor({state:'detached'});
  assert.deepEqual(await p.evaluate(()=>window.transitionCheck),{shown:true,turns:[['ready',true]]});
  const count=await p.locator('.map-canvas .site-marker.maplibregl-marker').count();
  assert.equal(count,28,'28 of the 41 places have a reviewed position.');
  await use(button(p,'Return to map overview'));
  await p.waitForFunction(()=>Number(document.querySelector('.map-canvas').dataset.mapZoom)<=12.01 &&
    document.querySelector('.site-cluster'));
  await p.waitForFunction(()=>{
    const groups=[...document.querySelectorAll('.site-cluster')];
    return groups.length>0 && groups.reduce((sum,g)=>sum+Number(g.textContent),0)===
      document.querySelectorAll('.site-marker[data-grouped]').length;
  });
  const result=await p.evaluate(()=>{
    const ids=[...document.querySelectorAll('.site-marker .site-pin')].map(n=>n.dataset.placeId);
    const groups=[...document.querySelectorAll('.site-cluster')];
    return {ids:new Set(ids).size,clusters:groups.length,
      total:groups.reduce((sum,g)=>sum+Number(g.textContent),0)+document.querySelectorAll('.site-marker:not([data-grouped])').length,
      groupedSelection:!!document.querySelector('.site-marker[data-grouped] .selected')};
  });
  assert.equal(result.ids,28);
  assert.equal(result.total,28);
  assert(!result.groupedSelection);
  console.log('PASS',width,'Map from header, real loading status, one post-ready roll and overview',result);
}

async function checkModel(p,entry,id) {
  // A specific plan in the route resolves its own anchor even if a different
  // candidate is the entry default. Never substitute a different location.
  await p.locator('.map-canvas[data-map-frame="ready"]').waitFor();
  const surface=p.locator('.map-surface');
  assert.equal(await surface.getAttribute('data-site-plan'),id);
  const dock=p.locator('.flow-dock');
  await dock.waitFor();
  const labels=await dock.locator('.flow-title small').allTextContents();
  assert.equal(labels.length,2,id+' missing identification or uncertainty');
  assert.match(labels[0],/Proposed place|No candidate assigned|Excluded for this entry/);
  assert.match(labels[1],/^(Position known to about \S+ k?m|Shown only as an area, about \S+ km around|Location withheld)$/);
  assert.equal(await p.locator('.site-marker').count(),28);
  if(unplaced.includes(id)){
    assert.match(labels[1],id==='doq-waterworks'?/^Shown only as an area/:/^Location withheld$/);
    await waitStatus(p);
    assert.equal(await surface.getAttribute('data-site-state'),'unavailable');
    assert.equal(await p.locator('.flow-model').count(),0,'No key opens a model without ground');
    await p.locator('.flow-dock .site-stage svg[aria-label]').waitFor();
    await use(button(p,'Site'));
    await p.getByText('The map does not mark this place exactly, so its 3D model is not shown there.').waitFor();
    console.log('PLAN',id,labels.join(' / '));
    return;
  }
  await p.locator('.map-surface[data-site-state="ready"]').waitFor();
  await waitStatus(p);
  const canvas=p.locator('canvas[data-site-frames][data-site-meshes][data-site-build]');
  await canvas.waitFor();
  const info=await canvas.evaluate(c=>({
    style:c.dataset.siteBuild, frames:+c.dataset.siteFrames, meshes:+c.dataset.siteMeshes,
    vertices:+c.dataset.siteVertices, elevation:+c.dataset.siteElevation
  }));
  assert.equal(info.style,'smooth');
  assert.equal(info.vertices,referenceVertices[id],id+' unexpected geometry');
  assert(info.frames>0 && info.meshes>0 && info.vertices>0 && Number.isFinite(info.elevation),
    id+' did not draw geometry');
  console.log('DRAW',id,info.meshes,'meshes,',info.vertices,'vertices,',labels.join(' / '));
  if(id!==walked)return;
  await use(button(p,'Walk around this site'));
  await p.locator('.map-surface[data-walking=true]').waitFor();
  await p.waitForFunction(()=>{
    const c=document.querySelector('canvas[data-walk-position][data-walk-camera-error]');
    return c && Number(c.dataset.walkCameraError)<.55;
  });
  assert.match(await p.locator('.map-site-caption').innerText(),/image-aligned|outline-aligned|approximate alignment/i);
  await use(button(p,'Exit walk'));
  await p.locator('.map-surface[data-walking=false]').waitFor();
  await use(button(p,'Read entry '+entry));
  await p.locator('.reading-desk').waitFor();
  await waitStatus(p);
  assert.match(new URL(p.url()).hash,new RegExp('^#entry-'+entry+'/scroll\\b'));
  assert.equal(await p.locator('.map-canvas').getAttribute('aria-hidden'),'true');
  assert.equal(await p.locator('.paper-turn').count(),0);
  console.log('PASS model, walk camera, alignment, exit and the Scroll of entry',entry);
}

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||process.env.ATLAS_CHROMIUM,
    args:['--enable-unsafe-swiftshader','--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']});
  try {
    const context=await browser.newContext({viewport:{width,height:touch?812:820},
      hasTouch:touch,isMobile:touch,serviceWorkers:'block'});
    await context.route('**/*',r=>{
      const url=new URL(r.request().url());
      if(['blob:','data:'].includes(url.protocol))return r.continue();
      if(url.origin===base.origin && url.pathname.startsWith(base.pathname) && ['HEAD','GET'].includes(r.request().method()))return r.continue();
      blocked.add(url.hostname);
      return r.abort();
    });
    if(context.routeWebSocket)await context.routeWebSocket('**/*',s=>s.close());
    await inPage(context,'home',checkOverview);
    const failures=[];
    for(const [entry,id] of chosen) {
      try { await inPage(context,'entry-'+entry+'/site/'+id+'/model',p=>checkModel(p,entry,id)); }
      catch(e){failures.push(id+' '+e.message.slice(0,300));}
    }
    await context.close();
    console.log('Provider requests blocked offline:',[...blocked].join(', ')||'none');
    assert.deepEqual(errors,[]);
    assert.deepEqual(failures,[]);
    console.log('PASS',width,chosen.length,'expanded model draws');
  } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
