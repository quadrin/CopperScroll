import assert from 'node:assert/strict';import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)(process.env.ATLAS_PLAYWRIGHT_MODULE||'playwright-core');const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});try{const p=await b.newPage({viewport:{width:1642,height:920}}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.addInitScript(()=>{const old=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return String(t).includes('webgl')?null:old.call(this,t,...a)}});await p.goto((process.env.ATLAS_TEST_ORIGIN||'http://localhost:5173/')+'#what-is-the-copper-scroll');await p.locator('.story-sequence-inventory').waitFor();await p.locator('.story-opening-copy .story-line').first().waitFor({state:'attached'});async function seek(selector,t){await p.locator(selector).evaluate((el,t)=>{const r=el.getBoundingClientRect(),sticky=el.querySelector(':scope > .story-sticky,:scope > .story-opening-sticky');scrollTo(0,scrollY+r.top+t*(r.height-sticky.offsetHeight))},t);await p.waitForFunction(({selector,t})=>Math.abs(Number(document.querySelector(selector).dataset.progress)-t)<.005,{selector,t});await p.waitForTimeout(450)}
const lines=await p.locator('.story-opening-copy .story-line').allTextContents();assert.equal(lines.length,8);assert.match(lines[0],/In 1952.*Judean Desert/);assert(!lines.some(s=>s.includes('directions for finding them')),'directions moves out of opening');assert.match(lines[4],/brittle/);assert.match(lines[6],/cut into 23 strips/);assert.match(lines[7],/twelve columns/);assert(lines.indexOf(lines[0])<lines.indexOf(lines[2]),'discovery precedes conservation');const inventory=await p.locator('.story-sequence-inventory .story-line').allTextContents();assert.equal(inventory.length,3);assert.match(inventory[1],/instructions for finding them/);assert.equal(inventory.filter(s=>s.includes('entries')).length,1);assert.match(inventory[0],/What did they say/);assert.match(inventory[2],/more than sixty entries/);
await seek('.story-opening',.11);assert.equal(await p.locator('.story-opening').getAttribute('data-opening-cue'),'discovery');assert.equal(await p.locator('.story-opening-contents [data-inventory-route]').count(),0);await seek('.story-sequence-inventory',1.9/3);assert.equal(await p.locator('.story-sequence-inventory [data-inventory-route]').getAttribute('stroke-dashoffset'),'0');assert.equal(await p.locator('.story-sequence-inventory [data-inventory-deposit]').count(),1);assert.match(await p.locator('.story-sequence-inventory .story-line.is-current').textContent(),/instructions for finding them/);
for(const [width,height] of [[1642,920],[1784,1120],[1200,900],[320,568],[390,844],[740,390]]){await p.setViewportSize({width,height});for(const t of [.9/3,1.9/3,2.9/3]){await seek('.story-sequence-inventory',t);const stage=p.locator('.story-sequence-inventory .story-visual-beat'),r=await stage.boundingBox(),text=await p.locator('.story-sequence-inventory .story-line.is-current').boundingBox();assert(r&&text&&r.y+r.height<=text.y-10,`art and text separated at ${width}: ${JSON.stringify({r,text})}`);if(t===2.9/3)await p.screenshot({path:`/tmp/entries-layout-${width}.png`});assert.equal(await stage.evaluate(n=>getComputedStyle(n).overflow),'hidden','art cannot paint into the reading row');const viewport=await stage.locator(':scope > svg').boundingBox();assert(viewport&&viewport.y+viewport.height<=r.y+r.height+2);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));if(t===2.9/3)await p.screenshot({path:`/tmp/entries-layout-${width}.png`})}}
// Follow the last diagram into the text on a short, landscape viewport.
const columns=p.locator('.story-sequence-inventory [data-writing-column]');
assert.equal(await columns.count(),12);
assert.ok(await columns.evaluateAll(groups=>groups[0].getBoundingClientRect().x>groups[11].getBoundingClientRect().x));
const brackets=p.locator('.story-sequence-inventory [data-entry-bracket]');
assert.equal(await brackets.evaluateAll(paths=>new Set(paths.map(n=>n.dataset.entryBracket)).size),61);
assert.equal(await columns.nth(5).locator('[data-line]').count(),14);
assert.equal(await columns.nth(5).locator('[data-entry-bracket]').first().getAttribute('data-entry-bracket'),'25');
assert.equal(await p.locator('.story-sequence-inventory [data-entry-bracket="28"]').count(),2);
const columnVI=await columns.nth(5).locator('text').boundingBox();
async function settled(cue) {
 await p.locator('.entry-investigation[data-onstage][data-settled="true"][data-cue="'+cue+'"]').waitFor();
}
await p.keyboard.press('ArrowRight');
await settled('source');
const selected=p.locator('.entry-investigation [data-writing-column="6"]');
assert.equal(await selected.locator('[data-selected-lines="1-6"]').count(),1);
const focus=await selected.locator('text').boundingBox();
assert.ok(Math.abs(columnVI.x-focus.x)<2&&Math.abs(columnVI.y-focus.y)<2,'Column VI stays in place');
await p.keyboard.press('ArrowRight');
await settled('hebrew');
const phrase=await p.locator('.story-phrase-anchor').innerText();
await p.keyboard.press('ArrowRight');
await p.locator('.investigation-art[data-carry-phrase=true] .story-phrase-anchor').waitFor();
await settled('pillar');
assert.equal(await p.locator('.investigation-hebrew').innerText(),phrase);
await p.keyboard.press('ArrowLeft');
await settled('hebrew');
assert.equal(await p.locator('.story-phrase-anchor').innerText(),phrase);
await p.emulateMedia({reducedMotion:'reduce'});await p.waitForFunction(()=>document.querySelector('.story-sequence-inventory').dataset.reduced==='true');assert.equal(await p.locator('.story-sequence-inventory .story-sequence-static>div').count(),3);assert.deepEqual(errors,[]);console.log('PASS: discovery first, cutting before contents, one entries introduction, image/text separation at six viewport sizes, reduced motion.');}finally{await b.close()}
