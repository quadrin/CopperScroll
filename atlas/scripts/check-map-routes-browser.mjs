// The map must follow the reader: the place in hand, its photographs and plan,
// and the way back out of the site model and the walk.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFile} from 'node:fs/promises';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.ATLAS_PLAYWRIGHT_MODULE||'playwright-core');
const origin=process.env.ATLAS_TEST_ORIGIN||'http://127.0.0.1:5174/CopperScroll/atlas-site/';
const {places,entries}=JSON.parse(await readFile(new URL('../app/atlas-data.json',import.meta.url),'utf8'));
const browser=await chromium.launch({executablePath:process.env.ATLAS_CHROMIUM||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{for(const mobile of [false,true]){
 const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'});
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 // None of this depends on the map services.
 await page.route(/^https:\/\//,route=>route.abort());
 page.setDefaultTimeout(30000);
 const button=name=>page.getByRole('button',{name,exact:true});
 const tab=name=>page.locator(`[data-tab="${name}"]`);
 const camera=()=>page.evaluate(()=>window.history.state?.atlas?.camera);
 // The camera is saved with the history entry when the map comes to rest.
 // An entry opens on all its places, so each lies in the open part of the map.
 const stands=async(id,what)=>{
  const {lon,lat}=places.find(p=>p.id===id);
  await page.waitForFunction(([lon,lat])=>{const c=window.history.state?.atlas?.camera;return c&&c.zoom>9.5&&Math.hypot(c.center[0]-lon,c.center[1]-lat)<Math.min(innerWidth,innerHeight)/2*360/(512*2**c.zoom);},[lon,lat])
   .catch(()=>assert.fail(`${what}: the map is not at ${id}`));
  return camera();
 };
 // Wide windows step through the entries on the strip, phones with the arrows.
 const next=async()=>{
  if(mobile)return button('Next entry').click();
  const at=await page.evaluate(()=>window.history.state.atlas.entryId),{id}=entries[entries.findIndex(e=>e.id===at)+1];
  const road=page.getByRole('navigation',{name:'The scroll in reading order'}),stop=road.getByRole('button',{name:new RegExp(`^Entry ${id},`)});
  if(!await stop.count())for(const column of await road.locator('.strip-column').all()){
   const [from,to]=(await column.getAttribute('aria-label')).match(/\d+/g).map(Number);
   if(from<=+id&&+id<=(to??from))await column.click();
  }
  await stop.click();
 };
 const open=async hash=>{await page.goto('about:blank');await page.goto(origin+hash,{waitUntil:'domcontentloaded'});await page.locator('.map-canvas[data-map-frame="ready"]').waitFor();};

 // One set of photographs, and always those of the place that is named.
 await open('#entry-19/2d');
 await tab('photos').click();
 for(let step=0;step<4;step++){
  const name=await page.locator('.flow-place strong').innerText();
  const shown=await page.locator('.ground-view').evaluateAll(views=>views.map(view=>view.getAttribute('aria-label')));
  assert.deepEqual(shown,[`Photographs of ${name}`],'Photographs belong to the place in hand');
  await next();
  await page.waitForFunction(before=>document.querySelector('.flow-place strong')?.innerText!==before||window.history.state.atlas.entryId!=='19',name);
 }

 // A place chosen while the map was out of sight, and the way back to the first view.
 await open('#entry-21/2d');
 const qumran=await stands('kh_qumran','Opening');
 await button('Read entry 21').click();
 await page.locator('.reading-desk').waitFor();
 await page.evaluate(()=>{location.hash='#entry-29/scroll';});
 await page.waitForFunction(()=>window.history.state?.atlas?.entryId==='29');
 await page.locator('.atlas-site-nav a',{hasText:/^Map$/}).first().click();
 await stands('jericho_palaces','Map after the Scroll');
 await page.goBack();await page.goBack();await page.goBack();
 await page.waitForFunction(()=>location.hash==='#entry-21/2d');
 assert.deepEqual(await camera(),qumran,'Back returns to the view that was left');
 // An address typed over a stepped entry.
 await next();
 await page.evaluate(()=>{location.hash='#entry-29/2d';});
 await stands('jericho_palaces','An address after a step');

 // A place without a position must not stay over the ground of the last one.
 await open('#entry-27/2d');
 await next();
 await page.waitForFunction(()=>window.history.state.atlas.placeId==='jordan_ford'&&window.history.state.atlas.camera?.zoom<11);

 // Another plan on the open sheet replaces the drawing and leaves the sheet.
 await open('#entry-29/2d');
 await tab('plan').click();
 const plans=page.getByLabel('Source plan');
 const other=await plans.locator('option:not(:checked)').first().getAttribute('value');
 await plans.selectOption(other);
 await page.waitForFunction(id=>window.history.state.atlas.planId===id,other);
 await page.waitForTimeout(400);
 assert.equal(await plans.inputValue(),other,'The Plan sheet stays open');

 // The model is asked for: nothing laid on the ground may hide it. Back returns
 // to the flat view that was left, also in the middle of a walk.
 await open('#entry-21/2d');
 const flat=await stands('kh_qumran','Before the model');
 await button('Map layers').click();
 await page.locator('summary',{hasText:'Site plan'}).click();
 await page.getByLabel('Plan overlay').selectOption({index:1});
 await page.locator('canvas[data-archive-overlay]').waitFor();
 await button('Close map layers').click();
 await page.evaluate(()=>{location.hash='#entry-21/2d?place=kh_qumran';});
 await page.getByRole('button',{name:'Return to map overview'}).click();
 await page.getByRole('link',{name:'View 3D site model'}).click();
 await page.waitForFunction(()=>location.hash.includes('/site/')&&document.querySelector('.map-surface[data-site-state="ready"]')&&!document.querySelector('canvas[data-archive-overlay]'))
  .catch(()=>assert.fail('An overlay hides the model'));
 await button('Back within atlas').click();
 await page.waitForFunction(()=>!location.hash.includes('/site/'));
 await open('#entry-21/2d');
 await stands('kh_qumran','Before the walk');
 await page.getByRole('link',{name:'View 3D site model'}).click();
 await button('Walk around this site').click();
 await page.locator('.map-surface[data-walking="true"]').waitFor();
 await page.goBack();
 await page.locator('.map-surface[data-walking="false"]').waitFor();
 assert.equal(await button('Exit walk').count(),0,'Back ends the walk');
 const after=await stands('kh_qumran','After the walk');
 assert.equal(after.zoom.toFixed(2),flat.zoom.toFixed(2));
 assert.equal(after.pitch,0);

 // The header of the page left takes the followed link with it. By keyboard, the
 // focus goes on from the link of the page reached.
 await page.goto('about:blank');await page.goto(origin+'#home',{waitUntil:'domcontentloaded'});
 const link=page.locator('.landing-header a',{hasText:/^Map$/}).first();
 await link.focus();await page.keyboard.press('Enter');
 await page.locator('.map-canvas[data-map-frame="ready"]').waitFor();
 assert.equal(await page.evaluate(()=>document.activeElement.getAttribute('aria-current')),'page','The keyboard focus stays in the header');

 assert.deepEqual(errors,[]);
 await page.close();
 console.log(`${mobile?'phone':'desktop'}: the map follows the reader`);
}}finally{await browser.close();}
