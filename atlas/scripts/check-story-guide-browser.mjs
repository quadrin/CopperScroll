import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)(process.env.ATLAS_PLAYWRIGHT_MODULE||'playwright-core');
const browser=await chromium.launch({executablePath:process.env.ATLAS_CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox','--disable-webgl']});
const url=(process.env.ATLAS_TEST_ORIGIN||'http://localhost:5173/')+'#what-is-the-copper-scroll';
try{
 for(const [width,height] of [[1280,820],[390,844],[740,390],[320,568]]){
  const page=await browser.newPage({viewport:{width,height},hasTouch:width<800,isMobile:width<800});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(10000);
  const ready=()=>page.locator('.story-opening .story-opening-fallback img').evaluate(img=>img.decode());
  const waitScene=scene=>page.waitForFunction(scene=>Number(document.querySelector('.story-guide')?.dataset.scene)===scene,scene);
  const menu=()=>page.locator('.story-contents').click();
  const toggle=()=>page.locator('.story-menu .story-option').first().click();
  const fits=async()=>assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
  await page.goto(url,{waitUntil:'domcontentloaded'});
  await ready();
  await fits();
  await menu();
  assert.equal(await page.locator('.story-menu nav button').count(),6);
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('.story-menu[open]').count(),0);
  if(width===1280){
   await page.evaluate(()=>scrollTo(0,215));
   await page.waitForSelector('.story-opening .story-line.is-current');
   assert.match(await page.locator('.story-opening .is-current').textContent(),/1952/);
   assert.equal(await page.evaluate(()=>scrollY),215,'the caption resolves without moving the page');
   await page.keyboard.press('ArrowRight');await waitScene(1);
   await page.keyboard.press('ArrowRight');await waitScene(2);
   await page.waitForFunction(()=>document.querySelector('.story-opening-fallback img').currentSrc.endsWith('chamber.webp'));
   await page.keyboard.press('ArrowRight');
   await page.waitForFunction(()=>document.querySelector('.story-opening-fallback img').currentSrc.endsWith('rolls.webp'));
   await page.keyboard.press('ArrowLeft');
   await page.waitForFunction(()=>document.querySelector('.story-opening-fallback img').currentSrc.endsWith('chamber.webp'));
  }
  await menu();
  await page.locator('.story-menu nav button').nth(3).click();
  await waitScene(11);
  for(const i of [12,13,14]){await page.keyboard.press('ArrowRight');await waitScene(i);}
  await page.waitForFunction(()=>document.querySelector('.entry-investigation')?.dataset.captionIndex==='3');
  const cue=await page.locator('.entry-investigation').getAttribute('data-cue');
  await menu();await toggle();
  await page.waitForSelector('.entry-investigation-static');
  await waitScene(14);await fits();
  const article=page.locator('.entry-investigation-static article').nth(3);
  assert.equal(await article.getAttribute('data-cue'),cue);
  const rect=await article.boundingBox();
  assert(rect.y>0&&rect.y<height/3,'same passage near the top in reading mode');
  await menu();await toggle();await waitScene(14);
  await page.waitForFunction(()=>document.querySelector('.entry-investigation')?.dataset.captionIndex==='3');
  await page.reload({waitUntil:'domcontentloaded'});
  await ready();
  await waitScene(-1);
  await page.locator('.story-resume').click();
  await waitScene(14);
  await page.waitForFunction(()=>document.querySelector('.entry-investigation')?.dataset.captionIndex==='3');
  await menu();
  await page.locator('.story-menu .story-option').nth(1).click();
  await page.waitForSelector('.story-sources details[open]');
  await menu();
  await page.locator('.story-menu .story-option').last().click();
  await waitScene(-1);await fits();
  await page.locator('.story-begin').getByText('Read without animation').click();
  await page.waitForSelector('.story-opening-static-copy');
  await waitScene(0);
  assert.deepEqual(errors,[]);
  await page.close();
  console.log('PASS: chapter menu, keys, reading mode, saved place, notes and fallback at',width,height);
 }
}finally{await browser.close();}
