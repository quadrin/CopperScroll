// Run against a local build only, with an existing Playwright and Chrome.
const assert = require("node:assert/strict");
const {chromium} = require(process.env.PLAYWRIGHT_CORE_PATH || "playwright-core");
const base = new URL(process.env.ATLAS_TEST_ORIGIN || "http://127.0.0.1:43871/CopperScroll/atlas-site/");
assert.equal(base.hostname, "127.0.0.1");
(async()=>{
  const browser = await chromium.launch({executablePath:process.env.CHROME_PATH,
    args:["--enable-unsafe-swiftshader"]});
  try {
    const page = await browser.newPage({viewport:{width:1440,height:920}});
    const errors=[];
    page.on("pageerror",error=>errors.push(error.message));
    page.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url())});
    await page.route("**/*",r=>r.request().url().startsWith(base.href)||/^(data|blob):/.test(r.request().url())?r.continue():r.abort());
    page.setDefaultTimeout(12000);
    const open = hash=>page.goto(base.href+"#entry-"+hash);
    await open("29/2d");
    await page.waitForSelector('.map-surface[data-site-state="idle"] .map-canvas[data-map-frame="ready"]');
    assert.equal(await page.locator('.site-marker.maplibregl-marker').count(),28);
    await page.locator(".flow-explore").click();
    await page.getByLabel("Site reference panel",{exact:true}).waitFor();
    assert.equal(await page.locator(".flow-dock").count(),0);
    await page.locator(".map-canvas").click({position:{x:130,y:170}});
    await page.locator(".flow-explore").waitFor();
    assert.equal(await page.locator("#map-site-inspector").count(),0);
    await page.locator(".flow-explore").click();
    await page.getByRole("button",{name:"Sources",exact:true}).click();
    await page.getByText(/Project register v102/).waitFor();
    await page.getByText("Report checks for this candidate").click();
    await page.getByText(/A report can recur/).waitFor();
    await page.getByLabel("Close site reference panel").click();
    await page.locator(".flow-layers").click();
    const sel=page.getByLabel("ASI sheet extent");
    assert.equal(await sel.locator("option").count(),19);
    await sel.selectOption("22");
    await page.getByText(/dashed outline/).waitFor();
    await sel.selectOption("");
    await page.getByLabel("Close map layers").click();
    await page.getByRole("button",{name:"Search entries and places"}).click();
    await page.locator('input[aria-label="Search entries and places"]').fill("16");
    await page.keyboard.press("Enter");
    await page.locator(".flow-title").getByText("Location withheld").waitFor();
    assert.equal(await page.locator(".flow-dock").getAttribute("data-place"),"hyrcania");
    await open("40/2d");
    await page.waitForSelector('.flow-dock[data-place="beth_horon"]');
    await open("41/2d");
    await page.locator(".flow-title").getByText("Location unresolved").waitFor();
    await open("25/2d");
    await page.locator(".flow-title").getByText("Location withheld").waitFor();
    assert.equal(await page.locator(".flow-model").count(),0);
    await open("21/2d?inspect=compare");
    assert.equal(await page.getByText(/Score disputed/).count(),0);
    for(const [entry,plan] of Object.entries({21:"qumran-settlement",29:"jericho-early",49:"siloam-receiver",55:"bethesda-pools",57:"gerizim-precinct"})){
      await open(entry+"/site/"+plan+"/model");
      const canvas=page.locator(`.map-surface[data-site-plan="${plan}"][data-site-state="ready"] canvas[data-site-frames][data-site-meshes]`);
      await canvas.waitFor();
      assert.ok(Number(await canvas.getAttribute("data-site-meshes"))>0);
      console.log(plan,await canvas.getAttribute("data-site-build"));
    }
    await open("29/scroll");
    await page.waitForSelector(".scroll-mode");
    await open("29/landscape");
    await page.locator(".landscape-layer-tools summary").first().click();
    await page.getByText(/1952 survey · locations withheld/).waitFor();
    await page.goto(base.href+"inventory.html?entry=25");
    assert.equal(await page.locator("#entry").inputValue(),"25");
    await page.locator("details").filter({hasText:"Coverage and gaps"}).locator("summary").click();
    await page.getByText(/Review the remaining/).click();
    assert.match(await page.locator("#count").innerText(),/^2057 records/);
    const key=k=>page.keyboard.press(k);
    const byName=name=>page.getByRole("button",{name,exact:true});
    const focus=locator=>locator.evaluate(e=>e===document.activeElement);
    for(const width of [390,1440]){
      await page.setViewportSize({width,height:width===390?844:920});
      await page.goto(base.href+"?card="+width+"#entry-25/2d?place=kh_qumran");
      const title=page.locator('.flow-dock[data-place="kh_qumran"] .flow-title');
      await title.getByText("Proposed identification",{exact:true}).waitFor();
      await title.getByText(/Coordinate uncertainty.*100 m/).waitFor();
      assert.ok(await title.locator("small").evaluateAll(rows=>rows.every(r=>r.scrollWidth<=r.clientWidth)));
      await page.goto(base.href+"?width="+width+"#entry-21/2d");
      await page.waitForSelector('.map-surface[data-site-state="idle"] .map-canvas[data-map-frame="ready"]');
      assert.ok(await page.locator(".flow-dock,.flow-layers,.flow-zoom,.flow-header")
        .evaluateAll(nodes=>nodes.every(node=>{
          const box=node.getBoundingClientRect();
          return box.left>=0 && box.right<=innerWidth && box.bottom<=innerHeight;
        })));

      await page.locator(".atlas-research-menu summary").click();
      await page.getByRole("link",{name:"Inventory",exact:true}).waitFor();
      await key("Escape");
      await key("/");
      await page.locator(".finder-controls select").selectOption("models");
      assert.equal(await page.locator(".atlas-finder nav button").count(),8);
      await page.locator(".finder-controls select").selectOption("all");
      await key("Escape");
      await page.locator("dialog").waitFor({state:"detached"});
      await key("/");
      const input=page.locator('input[aria-label="Search entries and places"]');
      await input.waitFor();assert.ok(await focus(input));
      await input.fill("E29");await key("ArrowDown");await key("Enter");
      await page.waitForSelector('.flow-dock[data-place="jericho_palaces"]');
      await page.waitForFunction(()=>document.activeElement.classList.contains("flow-explore"));
      await key("Enter");
      await byName("Site").waitFor();
      assert.ok(await focus(byName("Site")));
      await key("Tab");await key("Enter");
      await page.waitForSelector(".map-panel-plan");
      await byName("Photos").click();
      await page.waitForSelector(".map-panel-photos");
      await byName("Sources").click();await page.getByText(/Project register v102/).waitFor();

      await key("Escape");await page.locator(".flow-explore").waitFor();
      assert.ok(await focus(byName("Explore")));
      await key("Enter");
      await byName("Compare candidates & evidence").click();
      await page.locator(".atlas-context-sheet").waitFor();
      await page.getByText(/R .reading.*P .place.*F .feature.*D .date/).waitFor();
      await page.getByText("Model source and limits",{exact:true}).click();
      await page.getByText("Location review and survey limits",{exact:true}).click();
      await key("Escape");await page.locator(".flow-explore").waitFor();
      await byName("Map layers").click();await page.getByLabel("ASI sheet extent").selectOption("22");
      await page.getByText(/dashed outline/).waitFor();await page.getByLabel("ASI sheet extent").selectOption("");
      await key("Escape");await byName("Map layers").waitFor();assert.ok(await focus(byName("Map layers")));
      await byName("Read entry 29").click();await page.locator(".scroll-view").waitFor();
      await page.getByRole("link",{name:"Map",exact:true}).click();
      await page.waitForSelector('.flow-dock[data-place="jericho_palaces"]');
      await page.locator('.flow-model').click();
      await page.waitForSelector("canvas[data-site-frames]");

      await byName("Walk around this site").click();await page.waitForSelector('.map-surface[data-walking="true"]');await key("Escape");
      await page.waitForSelector('.map-surface[data-walking="false"]');
      console.log("workflow passed",width,errors);
    }
    assert.deepEqual(errors,[]);
    console.log("Reviewed Atlas navigation, sources, sheets, defaults and five model draws passed.");
  } finally {await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
