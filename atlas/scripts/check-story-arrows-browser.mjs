import assert from 'node:assert/strict';
import {createRequire} from 'node:module';

const {chromium}=createRequire(import.meta.url)(process.env.ATLAS_PLAYWRIGHT_MODULE||'playwright-core');
const browser=await chromium.launch({
 executablePath:process.env.ATLAS_CHROMIUM||'/usr/bin/chromium',
 args:['--no-sandbox','--disable-webgl'],
});
const url=(process.env.ATLAS_TEST_ORIGIN||'http://localhost:5173/')+'#what-is-the-copper-scroll';
try{
 const page=await browser.newPage({viewport:{width:1280,height:820},reducedMotion:'no-preference'});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.setDefaultTimeout(10000);
 await page.route('https://tiles.openfreemap.org/**',route=>route.abort());
 await page.goto(url,{waitUntil:'domcontentloaded'});
 await page.locator('.story-opening-fallback img').evaluate(img=>img.decode());
 const waitScene=i=>page.waitForFunction(i=>Number(document.querySelector('.story-guide')?.dataset.scene)===i,i);
 const position=()=>page.evaluate(()=>scrollY);
 await waitScene(-1);

 // Record painted states, including the camera phase, before sending the key.
 // Scene numbers change near the start of a move, well before the reading hold.
 async function opening(key,scene,plate,caption=scene){
  const trace=await page.locator('.story-opening').evaluateHandle(el=>{
   const record={samples:[],changed:performance.now()};
   function sample(){
    const p=Number(el.dataset.progress),last=record.samples.at(-1);
    if(last?.p!==p||last.y!==scrollY){
     record.samples.push({p,y:scrollY,phase:el.dataset.phase});
     record.changed=performance.now();
    }
    record.frame=requestAnimationFrame(sample);
   }
   sample();
   return record;
  });
  await page.keyboard.press(key);
  await waitScene(scene);
  await page.waitForFunction(({trace,plate,caption})=>{
   const el=document.querySelector('.story-opening');
   const img=el.querySelector('.story-opening-fallback img');
   const shown=Number(el.querySelector('.story-narration').dataset.displayedBeat);
   return img.currentSrc.endsWith(plate+'.webp')&&img.naturalWidth>0&&shown===caption
    &&performance.now()-trace.changed>300;
  },{trace,plate,caption});
  const samples=await trace.evaluate(record=>{
   cancelAnimationFrame(record.frame);
   return record.samples;
  });
  await trace.dispose();
  const values=samples.map(s=>s.p);
  const forward=key==='ArrowRight'||key==='ArrowDown';
  const [lo,hi]=forward?[values[0],values.at(-1)]:[values.at(-1),values[0]];
  assert(new Set(values.filter(p=>lo<p&&p<hi)).size>=2,key+' must animate to '+plate);
  if((forward&&scene===1)||(!forward&&scene===0)){
   assert(samples.some(s=>s.phase==='approach'),'the camera moves between the first two captions');
   assert(new Set(values.filter(p=>p>.24&&p<.356)).size>=2,'the approach has intermediate frames');
  }
  return samples.at(-1).y;
 }

 const desert=await opening('ArrowRight',0,'desert');
 const cliff=await opening('ArrowDown',1,'cliff');
 const cave=await opening('ArrowRight',2,'chamber',-1);
 await opening('ArrowDown',2,'rolls');
 assert.equal(await opening('ArrowLeft',2,'chamber',-1),cave);
 assert.equal(await opening('ArrowUp',1,'cliff'),cliff);
 assert.equal(await opening('ArrowLeft',0,'desert'),desert);

 // A wheel gesture must cancel the remaining keyboard motion.
 await page.mouse.move(600,400);
 await page.keyboard.press('ArrowRight');
 await page.waitForFunction(y=>scrollY>y+20,desert);
 await page.mouse.wheel(0,-120);
 await page.waitForTimeout(1500);
 assert(await position()<cliff-120,'keyboard travel resumed after manual scrolling');

 const menu=()=>page.locator('.story-contents').click();
 const chapterFour=()=>page.locator('.story-menu nav button').nth(3).click();
 await menu();
 const beforeDialog=await position();
 await page.keyboard.press('ArrowRight');
 await page.waitForTimeout(350);
 assert.equal(await position(),beforeDialog,'arrows must leave the story still behind the dialog');
 await chapterFour();
 async function entry(index){
  await waitScene(11+index);
  await page.waitForFunction(i=>{
   const el=document.querySelector('.entry-investigation');
   return el?.dataset.settled==='true'&&Number(el.dataset.captionIndex)===i;
  },index);
  return position();
 }
 const source=await entry(0);
 await page.keyboard.press('ArrowRight');
 const hebrew=await entry(1);
 await page.keyboard.press('ArrowDown');await entry(2);
 await page.keyboard.press('ArrowUp');assert.equal(await entry(1),hebrew);
 await page.keyboard.press('ArrowLeft');assert.equal(await entry(0),source);

 await page.emulateMedia({reducedMotion:'reduce'});
 await page.locator('.entry-investigation-static').waitFor();
 await menu();await chapterFour();await waitScene(11);
 for(const [key,index] of [['ArrowRight',1],['ArrowLeft',0]]){
  await page.keyboard.press(key);
  const immediate=await position();
  await waitScene(11+index);
  const article=await page.locator('.entry-investigation-static article').nth(index).boundingBox();
  assert(article.y>=0&&article.y<160,'reading mode lands at the chosen passage');
  assert.equal(await position(),immediate,'reading mode steps without a tween');
 }
 // Dispatch without a native selection change, which would leave the story.
 const beforeControl=await position();
 const handled=await page.locator('.intro-atlas-choose select').evaluate(select=>{
  select.focus({preventScroll:true});
  return ['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'].map(key=>
   select.dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true,cancelable:true})));
 });
 assert(handled.every(Boolean),'the entry selector keeps all four arrows');
 assert.equal(await position(),beforeControl);
 assert.deepEqual(errors,[]);
 console.log('PASS: animated arrow steps, camera approach, cave hold, reversal, wheel interruption, Entry 25, reduced motion and keyboard controls.');
}finally{await browser.close();}
