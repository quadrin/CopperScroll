import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdirSync} from 'node:fs';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.ATLAS_PLAYWRIGHT_MODULE||'playwright-core');
const browser=await chromium.launch({executablePath:process.env.ATLAS_CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});
const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
const origin=process.env.ATLAS_TEST_ORIGIN||'http://127.0.0.1:5173/CopperScroll/atlas-site/';
const url=origin+'#home';
const errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.goto(url);await page.locator('.landing-plate canvas').waitFor();
assert.equal(await page.getByRole('heading',{level:1}).innerText(),'The Copper Scroll');
assert.equal(await page.getByRole('link',{name:'Open atlas',exact:true}).count(),1);
assert.equal(await page.getByRole('link',{name:'Open atlas',exact:true}).getAttribute('href'),'#entry-21/2d','Open atlas starts on a geographically placed site');
assert.match(await page.locator('.landing-passage blockquote').innerText(),/42 talents\./);
await page.locator('.landing-source-plan img').evaluate(img=>img.decode());
const pixels=async()=>createHash('sha256').update(await page.locator('.landing-plate canvas').evaluate(c=>c.toDataURL())).digest('hex');
const first=await pixels();await page.waitForTimeout(400);assert.equal(await pixels(),first,'reduced motion plate remains static');
const lines=page.locator('.landing-engraving button');
const gloss=page.locator('.landing-translation');
assert.equal(await lines.count(),4);
assert.equal(await page.locator('.landing-story').getAttribute('href'),'#what-is-the-copper-scroll');
for(const [i,match] of [/Valley of Achor/,/toward the east/,/forty cubits/,/seventeen talents/].entries()){
 await lines.nth(i).hover();
 assert.match(await gloss.innerText(),match);
}
await lines.nth(2).click();
await page.mouse.move(0,0);
assert.match(await gloss.innerText(),/forty cubits/);
await page.keyboard.press('Escape');
await gloss.waitFor({state:'hidden'});
await lines.nth(0).focus();
await page.keyboard.press('ArrowDown');
assert.match(await gloss.innerText(),/toward the east/);
const clues=page.locator('.landing-clue');
for(const [i,key] of ['pillar','openings','openings','east','north','cubits'].entries()){
 await clues.nth(i).hover();
 await page.locator('.landing-plan-link svg[data-clue="'+key+'"]').waitFor();
}
assert.match(await page.locator('#landing-reading').innerText(),/1.2–1.8 m/);
await clues.last().click();
await page.mouse.move(0,0);
await page.keyboard.press('Escape');
assert.equal(await page.locator('.landing-plan-link svg').count(),0);
const phone=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
await phone.goto(origin);
const touchLine=phone.locator('.landing-engraving button').first();
await touchLine.tap();
assert.match(await phone.locator('.landing-translation').innerText(),/Valley of Achor/);
await phone.getByRole('button',{name:'Close translation'}).tap();
await phone.locator('.landing-translation').waitFor({state:'hidden'});
await phone.locator('.landing-clue').first().tap();
await phone.locator('.landing-plan-link svg[data-clue="pillar"]').waitFor();
await phone.locator('.landing-story').tap();
await phone.locator('.story-opening').waitFor();
assert.equal(await phone.evaluate(()=>location.hash),'#what-is-the-copper-scroll');
await phone.close();
console.log('PASS: four line translations, keyboard and touch, plan highlights, scale and story link.');
await page.locator('.landing-skip').focus();await page.keyboard.press('Enter');assert.equal(await page.evaluate(()=>location.hash),'#home');assert.equal(await page.evaluate(()=>document.activeElement?.id),'landing-introduction');
assert.equal(await page.locator('.landing-header a',{hasText:'Evidence'}).count(),0);
await page.locator('.landing-header').getByRole('link',{name:'Scroll',exact:true}).click();await page.locator('.copper-reader').waitFor();
for(const viewport of [{width:320,height:640},{width:740,height:390}]){
 await page.setViewportSize(viewport);
 assert(await page.getByRole('link',{name:'Copper Scroll home',exact:true}).isVisible(),'Home remains accessible on narrow and landscape screens');
 assert(await page.locator('.atlas-site-nav').evaluate(nav=>nav.scrollWidth<=nav.clientWidth),'Shared navigation fits the viewport');
}
await page.setViewportSize({width:1440,height:900});
await page.goto(url);await page.locator('.landing-plate canvas').waitFor();
await page.emulateMedia({reducedMotion:'no-preference'});await page.evaluate(()=>scrollTo(0,0));await page.waitForTimeout(300);
const animated=await pixels();await page.waitForTimeout(600);assert.notEqual(await pixels(),animated,'normal-motion lighting changes');
await page.setViewportSize({width:1440,height:600});await page.evaluate(()=>scrollTo(0,document.documentElement.scrollHeight));await page.waitForTimeout(200);const stopped=await pixels();await page.waitForTimeout(500);assert.equal(await pixels(),stopped,'offscreen animation pauses');
await page.evaluate(()=>scrollTo(0,0));await page.waitForTimeout(250);assert.notEqual(await pixels(),stopped,'onscreen animation resumes');
await page.emulateMedia({reducedMotion:'reduce'});await page.waitForTimeout(100);const reduced=await pixels();await page.waitForTimeout(400);assert.equal(await pixels(),reduced,'live reduced-motion preference pauses animation');
console.log('PASS: static reduced motion, normal animation, offscreen pause/resume, live media change, keyboard skip without route change, scroll navigation.');
await page.goto(origin+'#not-a-real-route');
await page.getByRole('heading',{name:'This atlas view is unavailable.'}).waitFor();
await page.getByRole('link',{name:'Copper Scroll home',exact:true}).click();
await page.locator('.landing-plate canvas').waitFor();
if(process.env.ATLAS_SCREENSHOT_DIR){
 mkdirSync(process.env.ATLAS_SCREENSHOT_DIR,{recursive:true});
 await page.setViewportSize({width:1440,height:1000});
 await page.screenshot({path:process.env.ATLAS_SCREENSHOT_DIR+'/landing-desktop.png',fullPage:true});
 await page.setViewportSize({width:390,height:844});
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Homepage must fit phone width');
 await page.screenshot({path:process.env.ATLAS_SCREENSHOT_DIR+'/landing-mobile.png',fullPage:true});
}
for(const width of [1440,761,390]){
 await page.setViewportSize({width,height:844});
 const header=page.locator('.landing-header');
 await page.evaluate(()=>document.fonts.ready);
 assert(await header.evaluate(nav=>nav.scrollWidth<=nav.clientWidth),'Header fits at '+width);
 if(width===390)await header.getByLabel('Menu and research tools').click();
 await header.getByRole('link',{name:'What is the Copper Scroll?',exact:true}).click();
 await page.getByRole('heading',{name:'What is the Copper Scroll?',level:1}).waitFor();
 assert.equal(await page.evaluate(()=>location.hash),'#what-is-the-copper-scroll');
 await page.getByRole('link',{name:'Copper Scroll home',exact:true}).click();
 await page.getByRole('heading',{name:'The Copper Scroll',level:1}).waitFor();
}
assert.deepEqual(errors,[],'No browser errors');
await browser.close();
