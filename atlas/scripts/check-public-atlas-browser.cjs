const assert = require("node:assert/strict");
const { createServer } = require("node:http");
const { readFile } = require("node:fs/promises");
const { resolve, sep } = require("node:path");
const { chromium } = require(process.env.PLAYWRIGHT_CORE_PATH || "playwright-core");

async function check() {
  const root = resolve(process.argv[2] || "dist-public");
  const server = createServer(async (request, response) => {
    const path = resolve(root, "." + new URL(request.url, "http://localhost").pathname);
    if (!path.startsWith(root + sep)) return response.writeHead(404).end();
    try {
      const bytes = await readFile(path);
      response.writeHead(200, {"Content-Type": path.endsWith(".png") ? "image/png" : "text/html; charset=utf-8"}).end(bytes);
    } catch { response.writeHead(404).end(); }
  });
  await new Promise((ok, fail) => server.once("error", fail).listen(0, "127.0.0.1", ok));
  let browser;
  try {
    browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
    const base = "http://127.0.0.1:" + server.address().port;
    for (const width of [390, 1280]) {
      const page = await browser.newPage({viewport:{width,height:840}});
      const errors = [];
      page.on("pageerror", e => errors.push(e.message));
      await page.goto(base + "/index.html#entry-16/2d");
      const entry = page.locator("#entry"), place = page.locator("#place");
      assert.equal(await place.inputValue(), "hyrcania");
      assert.match(await page.locator("#location").innerText(), /withheld/i);
      await page.locator("#sheet").selectOption("102");
      assert.equal(await page.locator("#map rect").count(),1);
      assert.match(await page.locator("#method").innerText(), /catalogue envelope/);
      await entry.selectOption("40");
      assert.equal(await place.inputValue(), "beth_horon");
      assert.match(await page.locator("#location").innerText(), /Regional locator/);
      await entry.selectOption("41");
      assert.equal(await place.isDisabled(), true);
      assert.match(await page.locator("#location").innerText(), /unresolved/i);
      await entry.selectOption("25");
      assert.match(await page.locator("#survey").innerText(), /36 of 210/);
      assert.match(await page.locator("#model").innerText(), /unavailable/i);
      await entry.selectOption("12a");
      assert.match(await page.locator("#note").innerText(), /F1.*F2/);
      await entry.selectOption("29");
      assert.equal(await place.inputValue(), "jericho_palaces");
      await page.waitForFunction(()=>document.querySelector("#model img")?.naturalWidth > 0);
      assert.match(await page.locator("#model").innerText(), /Trümper 2018/);
      await page.getByText("Open rotatable 3D view", {exact:true}).click();
      await page.locator("#model canvas").waitFor();
      const before = await page.locator("canvas").evaluate(el=>el.toDataURL());
      await page.getByText("Rotate right", {exact:true}).click();
      assert.notEqual(await page.locator("canvas").evaluate(el=>el.toDataURL()), before);
      await page.locator("#inventory").click();
      assert.equal(await page.locator("#entry").inputValue(), "29");
      await page.locator("#entry").selectOption("");
      await page.locator("#family").selectOption("1952 numbered catalogue");
      assert.match(await page.locator("#count").innerText(), /^40 records/);
      await page.goBack();
      await page.locator("#entry").selectOption("29");
      await page.locator("#register").click();
      assert.equal(new URL(page.url()).hash, "#E29");
      await page.close();
      assert.deepEqual(errors, []);
    }
    const offline=await browser.newPage();
    await offline.goto(require("node:url").pathToFileURL(resolve(root,"reviewed-map.html")).href+"#E29");
    await offline.getByText("Open rotatable 3D view", {exact:true}).click();
    await offline.locator("#model canvas").waitFor();
    await offline.close();
    for (const path of ["/minecraft/index.json","/research/","/terrain/","/atlas/app/atlas-data.json"]) {
      assert.equal((await fetch(base + path)).status, 404);
    }
    console.log("Desktop and mobile public Atlas tests passed.");
  } finally {
    if (browser) await browser.close();
    await new Promise(ok=>server.close(ok));
  }
}
check().catch(e=>{console.error(e); process.exitCode=1;});
