// The reader has one column selector and one number/title boundary per passage.
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.ATLAS_PLAYWRIGHT_MODULE||'playwright-core');
const origin=process.env.ATLAS_TEST_ORIGIN||'http://127.0.0.1:5174/CopperScroll/atlas-site/';
const shots=process.env.ATLAS_SCREENSHOT_DIR;
if(shots)mkdirSync(shots,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.ATLAS_CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});
try{
 for(const [name,viewport]of[['desktop',{width:1440,height:1000}],['mobile',{width:390,height:844}],['mobile-narrow',{width:320,height:844}]]){
  const page=await browser.newPage({viewport,reducedMotion:'reduce'}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(origin+'#entry-25/scroll');
  const reader=page.locator('.reading-desk');await reader.waitFor();
  assert.equal(await page.locator('.atlas-explorer-bar').count(),0,'Passage/site context bar does not duplicate the reader boundaries');
  const toolbar=reader.locator('.scroll-heading');
  assert.equal(await toolbar.locator('h2,.small-caps').count(),0,'No duplicate column h2 or micro edition overtitle');
  // Wide windows choose a column on the strip of the scroll, narrow ones in the toolbar. Never both.
  const chooser=toolbar.locator('.reader-column-choice'),road=page.getByRole('navigation',{name:'The scroll in reading order',exact:true});
  const wide=viewport.width>760,roman=['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'];
  assert.equal(await toolbar.getByRole('combobox',{name:'Select scroll column',exact:true}).count(),wide?0:1);
  assert.equal(await road.count(),wide?1:0);
  assert.equal(await (wide?road.locator('.strip-column'):chooser.locator('option')).count(),12);
  const inHand=()=>chooser.inputValue();
  const openColumn=i=>wide?road.getByRole('button',{name:new RegExp(`^Column ${roman[i]},`)}).click():chooser.selectOption(String(i));
  assert.equal(await inHand(),'5','Entry 25 starts in column VI');
  const headings=reader.locator('.scroll-entry');
  assert.equal(await headings.locator('.entry-text small,.register-confidence').count(),0,'Reader entry boundaries carry no candidate subtitles or None badges');
  // On wide windows the entry in hand is set as a page, in place of its heading and lines.
  const inPage=reader.locator('.entry-page h2'),selected=reader.locator(wide?'.entry-page .entry-number':'.scroll-entry.selected .entry-number');
  if(wide)assert.equal(await inPage.innerText(),'Cave of the Column','The entry in hand has its page');
  else assert.equal(await inPage.count(),0);
  assert.equal(await headings.filter({hasText:'Cave of the Column'}).count(),wide?0:1,'Entry title occurs once in the reader');
  assert.ok(await headings.filter({hasText:'The facing cave'}).count());
  if(viewport.width<640){
   const boxes=await toolbar.locator('select,button').evaluateAll(elements=>elements.map(e=>{const r=e.getBoundingClientRect();return {top:r.top,height:r.height,width:r.width,right:r.right};}));
   assert.ok(Math.max(...boxes.map(b=>b.top))-Math.min(...boxes.map(b=>b.top))<2,'Mobile reader controls fit one row');
   assert.ok(boxes.every(b=>b.height>=44&&b.width>=44&&b.right<=viewport.width),'Mobile controls remain 44px tall and inside viewport');
  }
  if(shots)await page.screenshot({path:`${shots}/reader-hierarchy-${name}.png`});
  await headings.filter({hasText:'The facing cave'}).click();
  await page.waitForURL(/#entry-26\/scroll$/);
  assert.equal(await selected.innerText(),'26');
  assert.equal(await page.getByRole('navigation',{name:'Atlas sections'}).getByRole('link',{name:'Map',exact:true}).getAttribute('href'),'#entry-26/2d?place=kh_qumran','Selecting a passage carries its candidate into the map');
  for(let i=0;i<12;i++){
   await openColumn(i);await page.waitForFunction(i=>document.querySelector('.reader-column-choice').value===i,String(i));
   assert.ok(await reader.locator('.scroll-row,.entry-page').count()>0,`Column ${i+1} has its text`);
  }
  await openColumn(5);
  if(!wide){
   await toolbar.getByRole('button',{name:'Next column',exact:true}).click();assert.equal(await inHand(),'6','Next steps to column VII');
   await toolbar.getByRole('button',{name:'Previous column',exact:true}).click();assert.equal(await inHand(),'5','Previous steps back to column VI');
  }
  // The translation stands beside the text on wide windows, and starts hidden on phones.
  const english=toolbar.getByRole('button',{name:'English translation',exact:true}),shown=reader.locator('.scroll-en:not([hidden])');
  assert.equal(await english.getAttribute('aria-pressed'),String(viewport.width>=900));
  if(viewport.width>=900){await english.click();assert.equal(await shown.count(),0,'The toggle hides the translation');}
  await english.click();await shown.first().waitFor();
  if(viewport.width<640){
   const boxes=await toolbar.locator('select,button').evaluateAll(elements=>elements.map(e=>{const r=e.getBoundingClientRect();return {top:r.top,right:r.right};}));
   assert.ok(Math.max(...boxes.map(b=>b.top))-Math.min(...boxes.map(b=>b.top))<2&&boxes.every(b=>b.right<=viewport.width),'English-on mobile toolbar stays in one row');
  }
  await reader.locator('.scroll-row .st-w').first().click();
  await page.getByRole('region',{name:'Word and readings',exact:true}).waitFor();
  await toolbar.getByRole('button',{name:'Image & sources',exact:true}).click();
  await page.getByRole('complementary',{name:'Original image and coverage',exact:true}).waitFor();
  assert.match(await page.locator('.reader-transcription-source').innerText(),/edition-based transcription/i,'Edition provenance remains in sources');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'No horizontal page overflow');
  assert.deepEqual(errors,[],`${name}: no browser errors`);
  console.log(`${name}: one column selector, clean passage boundaries, all twelve columns, passage selection/navigation, English/apparatus/sources passed`);
  await page.close();
 }
}finally{await browser.close();}
