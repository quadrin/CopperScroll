// Run on loopback. Set ATLAS_MAP_EDITION=expanded for the historical map.
// Only this test holds a terrain response.
const assert=require("node:assert/strict");
const {chromium}=require(process.env.PLAYWRIGHT_CORE_PATH||"playwright-core");
const base=new URL(process.env.ATLAS_TEST_ORIGIN||"http://127.0.0.1:43871/CopperScroll/atlas-site/");
assert.equal(base.hostname,"127.0.0.1");

async function check(browser,width,scenario){
  const touch=width<700,reduced=scenario==="reduced";
  const page=await browser.newPage({viewport:{width,height:touch?812:820},hasTouch:touch,isMobile:touch,
    reducedMotion:reduced?"reduce":"no-preference"});
  page.setDefaultTimeout(12000);
  const errors=[],requests=[];
  let resume;
  const held=new Promise(resolve=>{resume=resolve});
  const l=s=>page.locator(s),button=name=>page.getByRole("button",{name,exact:true});
  const use=loc=>touch?loc.tap():loc.press("Enter");
  const cue=l("#page-progress");
  page.on("pageerror",e=>errors.push(e.message));
  await page.route("**/*",async r=>{
    const url=r.request().url();
    requests.push(url);
    if(!url.startsWith(base.href)&&!/^(blob|data):/.test(url))return r.abort();
    if(url.endsWith("/terrain/kh_qumran.json")){
      await held;
      if(scenario==="missing")return r.fulfill({status:503,body:"Offline"});
    }
    return r.continue();
  });
  await page.addInitScript(()=>{
    window.turns=[];
    document.addEventListener("animationstart",event=>{
      if(event.animationName==="turn-sheet")window.turns.push(document.querySelector(".map-canvas")?.dataset.mapFrame);
    });
  });
  try{
    // A direct Scroll link must not start a map or request provider data.
    if(reduced){
      await page.goto(base.href+"#entry-21/scroll");
      await l(".reading-desk").waitFor();
      assert(!requests.some(url=>url.includes("openfreemap.org")||url.includes("mapterhorn.com")));
      await page.goto(base.href+"?reduced#home");
    }else await page.goto(base.href+"#home");
    await l(".manuscript canvas").waitFor();
    const map=page.getByRole("link",{name:"Map",exact:true});
    await map.focus();
    assert(!requests.some(url=>url.includes("openfreemap.org")));
    await use(map);
    await l('.map-canvas[data-map-frame="loading"] .site-pin.selected').waitFor();
    await cue.waitFor();
    assert.equal(await cue.getAttribute("role"),"status");
    assert.equal(await cue.evaluate(n=>getComputedStyle(n).pointerEvents),"none");
    if(reduced)assert.equal(await cue.locator("i").evaluate(n=>getComputedStyle(n).animationName),"none");
    assert.deepEqual(await page.evaluate(()=>window.turns),[]);
    assert.equal(requests.filter(u=>u.endsWith("/styles/liberty")).length,1);
    assert(!requests.some(u=>u.includes("atlas-map-site-layer")||/\/three(?:\.module)?(?:-|\.js)/.test(u)));
    if(scenario==="interrupt"){
      await use(button("Read entry 21"));
      await l(".reading-desk").waitFor();
      await cue.waitFor({state:"hidden"});
      resume();
      await l('[data-map-frame="ready"]').waitFor({state:"attached"});
      assert.deepEqual(await page.evaluate(()=>window.turns),[]);
    }else{
      resume();
      await l('.map-canvas[data-map-frame="ready"]').waitFor();
      await cue.waitFor({state:"hidden"});
      if(!reduced)await page.waitForFunction(()=>window.turns.length>0);
      await l(".paper-turn").waitFor({state:"detached"});
      assert.deepEqual(await page.evaluate(()=>window.turns),reduced?[]:["ready"]);
      assert.equal(requests.filter(u=>u.includes("/terrain/")).length,1);
      assert(await l(".flow-title small").evaluateAll(nodes=>nodes.every(n=>n.scrollWidth<=n.clientWidth)));
      if(touch){
        const dock=await l(".flow-dock").boundingBox();
        const credit=await l(".maplibregl-ctrl-attrib").boundingBox();
        assert(dock.y+dock.height<=credit.y,"The site card obscures the map attribution");
      }
      await use(button("Map layers"));
      const terrain=button("Terrain");
      await use(terrain);
      assert.equal(await terrain.getAttribute("aria-pressed"),"true");
      await use(button("Satellite"));
      await l('.map-canvas[data-basemap="satellite"]').waitFor();
      assert.equal(await terrain.getAttribute("aria-pressed"),"true");
      await use(terrain);
      assert.equal(await button("Satellite").getAttribute("aria-pressed"),"true");
      await use(button("Map"));
      await use(button("Close map layers"));
      await use(button("Return to map overview"));
      await l(".site-cluster").first().waitFor();
      await page.waitForFunction(()=>Number(document.querySelector(".map-canvas").dataset.mapZoom)<12);
      assert.equal(await l(".site-marker").count(),process.env.ATLAS_MAP_EDITION==="expanded"?41:28);
      assert.equal(await l(".site-marker[data-grouped] .selected").count(),0);
      const group=l(".site-cluster").first();
      const zoom=await l(".map-canvas").getAttribute("data-map-zoom");
      await use(group);
      await page.waitForFunction(z=>Number(document.querySelector(".map-canvas").dataset.mapZoom)>Number(z)+1,zoom);
    }
    assert.deepEqual(errors,[]);
    console.log("PASS",width,scenario);
  }catch(error){
    console.error("During",scenario,page.url(),errors,(await l("body").innerText()).slice(-200));
    throw error;
  }finally{resume();await page.close()}
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,args:["--enable-unsafe-swiftshader"]});
  try{
    for(const [width,scenario] of [[1170,"normal"],[319,"reduced"],[390,"interrupt"],[1170,"missing"]])
      await check(browser,width,scenario);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
