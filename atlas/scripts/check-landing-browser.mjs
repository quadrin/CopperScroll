// Exercise the built landing route, using the existing Playwright and browser.
import assert from 'node:assert/strict';
import {mkdirSync,readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {landingText} from '../app/atlas-landing-text.ts';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.ATLAS_PLAYWRIGHT_MODULE||'playwright-core');
const origin=process.env.ATLAS_TEST_ORIGIN||'http://127.0.0.1:5173/CopperScroll/atlas-site/';
const app=name=>readFileSync(new URL('../app/'+name,import.meta.url),'utf8');
// The layout decides where a word stands. Node reads its JSON import only with an attribute.
const {layout:place}=await import('data:text/javascript,'+encodeURIComponent(
  app('atlas-landing-metal.js').replace(/^import letters from .*$/m,()=>'const letters='+app('atlas-letters.json')+';')));
const {lines,tokens}=landingText(JSON.parse(app('atlas-text.json')));
// The middle of the first word, in window pixels.
const firstWord=(width,height,roll)=>{
  const view=place(lines,{width,height,roll}),word=view.targets[0],scale=width/view.W;
  return [(word.left+word.right)/2*scale,word.y*scale];
};
const browser=await chromium.launch({executablePath:process.env.ATLAS_CHROMIUM||'/usr/bin/chromium'});
// The first word opens by itself once in a session. Most of this check starts after that.
const returning=page=>page.addInitScript(()=>sessionStorage.setItem('atlas-opened','1'));
try{
  for(const [width,height] of [[1440,900],[761,844],[390,844],[320,640]]){
    const mobile=width<=640;
    const page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('**/*',r=>new URL(r.request().url()).origin===new URL(origin).origin?r.continue():r.abort());
    page.setDefaultTimeout(12000);
    await returning(page);
    await page.goto(origin+'#home');
    const plate=page.locator('.manuscript canvas');
    const header=page.locator('.landing-header');
    const card=page.locator('.manuscript .translation');
    const english=card.locator('.english');
    const button=name=>page.getByRole('button',{name,exact:true});
    await page.locator('#copper-plate[data-ready]').waitFor();
    await page.evaluate(()=>document.fonts.ready);
    const rect=await plate.boundingBox();
    assert.equal(rect.width,width);
    assert.equal(rect.y+rect.height,height);
    assert(await header.evaluate(h=>h.scrollWidth<=h.clientWidth));
    // The drawing says what it is before anyone touches it.
    assert(await page.locator('.copper-credit summary').isVisible());
    assert.equal(await page.locator('.copper-credit summary').innerText(),'Letters traced from the scroll');
    assert.equal(await page.locator('h1').count(),1);
    const layout=()=>page.evaluate(()=>[scrollY,document.documentElement.scrollHeight,document.documentElement.scrollWidth]);
    const geometry=await layout();
    assert.equal(geometry[2],width);
    assert(geometry[1]>height*5);
    // Clear of the card: it hangs under the first line, or along the bottom edge of a phone.
    const sample=()=>page.screenshot({clip:{x:Math.round(width*.67),y:Math.round(rect.y+rect.height*(width<700?.44:.75)),width:Math.floor(width*.25),height:30}});
    const before=await sample();
    const phone=width<700,roll=(await header.boundingBox()).height;
    const [x,y]=firstWord(width,height,roll);
    if(mobile)await page.touchscreen.tap(x,y);
    else await page.mouse.click(x,y);
    assert.equal(await english.innerText(),'“In the ruin”');
    assert.equal(await card.locator('.original[lang=he]').innerText(),'בחרובא');
    const box=await card.boundingBox();
    assert(box.x>=0&&box.x+box.width<=width+1&&box.y>=roll&&box.y+box.height<=height+1);
    if(phone)assert(Math.abs(box.y+box.height-height)<2,'A phone reads along its bottom edge');
    else assert(box.y>y&&box.y-y<width*.09,'A reading hangs under its word');
    assert(before.equals(await sample()),'A word gloss must leave other lines still');
    await button('Read the sentence').focus();
    await page.keyboard.press('Enter');
    assert.match(await english.innerText(),/seventeen talents\.”$/);
    assert.deepEqual(await layout(),geometry);
    assert(await button('Back to the word').evaluate(el=>el===document.activeElement),'Changing the reading must keep focus');
    await button('Back to the word').click();
    assert.equal(await english.innerText(),'“In the ruin”');
    await button('Close translation').click();
    assert(before.equals(await sample()));
    await plate.focus();
    await page.keyboard.press('ArrowLeft');
    while(!/^בחרובא/.test(await page.locator('.copper-reader>[role=status]').innerText()))await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Enter');
    assert.equal(await english.innerText(),'“In the ruin”');
    await page.keyboard.press('Shift+Enter');
    assert.match(await english.innerText(),/Valley of Achor/);
    await page.keyboard.press('Escape');
    await card.waitFor({state:'detached'});
    // The Hebrew, the meaning and the word belong together for every word, opened
    // one after another. A browser's translator may rewrap the panel's text on the way.
    const readings=await plate.evaluate(async(el,count)=>{
      const press=key=>el.dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true,cancelable:true}));
      const text=name=>document.querySelector('.translation '+name)?.textContent??'',seen=[];
      el.focus();
      for(let i=0;i<count;i++){
        if(i)press('ArrowLeft');
        press('Enter');
        await new Promise(done=>setTimeout(done,20));
        seen.push([text('.original'),text('.english').replace(/[“”]/g,''),document.querySelector('.copper-reader>[role=status]').textContent]);
        for(const part of document.querySelectorAll('.translation :is(.original,.english)'))for(const node of [...part.childNodes])if(node.nodeType===3){
          const wrap=document.createElement('font');wrap.textContent=node.data;node.replaceWith(wrap);
        }
      }
      return seen;
    },phone?60:tokens.length);
    for(const [i,[original,meaning,said]] of readings.entries()){
      const t=tokens[i];
      assert.deepEqual([original,meaning],[t.letters.map(([part])=>part).join(''),t.gloss.replace(/[“”]/g,'')],t.ref+' '+t.label);
      assert(said.startsWith(t.label),t.ref+' '+said);
    }
    await page.keyboard.press('Escape');
    await card.waitFor({state:'detached'});
    await button('Column I').click();
    await page.waitForFunction(()=>scrollY<innerHeight);
    await plate.focus();
    while(!/^בחרובא/.test(await page.locator('.copper-reader>[role=status]').innerText()))await page.keyboard.press('ArrowRight');
    // Several words can be copied, but only a whole sentence has a translation.
    await page.keyboard.press('Shift+ArrowLeft');
    await button('Copy').waitFor();
    assert.equal(await english.count(),0);
    await page.keyboard.press('Escape');
    await card.waitFor({state:'detached'});
    await button('Column VII').click();
    await page.locator('.copper-columns [aria-current=location]',{hasText:/^VII$/}).waitFor();
    assert(await page.evaluate(()=>scrollY>innerHeight));
    await button('Column I').click();
    await page.waitForFunction(()=>scrollY<innerHeight);
    // A held key repeats faster than the page is drawn. It must reach the same word as single presses.
    const walk=held=>plate.evaluate(async(el,held)=>{
      const frame=()=>new Promise(requestAnimationFrame);
      scrollTo({top:0,behavior:'instant'});el.blur();await frame();await frame();el.focus();
      for(let i=0;i<60;i++){
        el.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowLeft',bubbles:true,cancelable:true}));
        if(!held){await frame();await frame();}
        else if(i%3===2)await frame();
      }
      await new Promise(done=>setTimeout(done,200));
      return document.querySelector('.copper-reader>[role=status]').textContent;
    },held);
    const reached=await walk(false);
    assert.match(reached,/Column I, line \d+/);
    assert.equal(await walk(true),reached,'Held arrow keys must not skip words');
    // A reading opened while the sheet is still moving stays open, and closing it returns to its word.
    const status=page.locator('.copper-reader>[role=status]');
    await plate.evaluate(el=>{
      const press=(key,shiftKey=false)=>el.dispatchEvent(new KeyboardEvent('keydown',{key,shiftKey,bubbles:true,cancelable:true}));
      for(let i=0;i<40;i++)press('ArrowLeft');
      press('Enter');
    });
    await page.waitForTimeout(300);
    const place=/Column \w+, line \d+/,opened=(await status.innerText()).match(place)[0];
    assert.notEqual(opened,reached.match(place)[0]);
    await button('Close translation').focus();
    await page.keyboard.press('Enter');
    await card.waitFor({state:'detached'});
    assert.equal((await status.innerText()).match(place)[0],opened,'Closing a reading keeps the reader on its word');
    // A column chosen by keyboard is read from its first word.
    await button('Column IX').focus();
    await page.keyboard.press('Enter');
    assert.match(await status.innerText(),/Column IX, line 1\./);
    assert(await plate.evaluate(el=>el===document.activeElement));
    // The drawing says where its letters come from before it names its keys.
    assert.match(await plate.evaluate(el=>document.getElementById(el.getAttribute('aria-describedby').split(' ')[0]).textContent),/^Letters traced/);
    await button('Column I').click();
    await page.waitForFunction(()=>scrollY<innerHeight);
    await header.locator('summary').click();
    const sound=page.locator('#paper-sound');
    const pressed=await sound.getAttribute('aria-pressed');
    await sound.click();
    assert.notEqual(await sound.getAttribute('aria-pressed'),pressed,'Page sound can be turned off');
    await sound.click();
    const cue=page.locator('#page-progress');
    assert.equal(await cue.getAttribute('role'),'status');
    assert(await cue.isHidden());
    await page.evaluate(()=>{
      window.sheetTurns=0;
      document.addEventListener('animationstart',event=>{
        if(event.animationName==='turn-sheet')window.sheetTurns++;
      });
    });
    await page.keyboard.press('Escape');
    if(process.env.ATLAS_SCREENSHOT_DIR){
      mkdirSync(process.env.ATLAS_SCREENSHOT_DIR,{recursive:true});
      await page.screenshot({path:process.env.ATLAS_SCREENSHOT_DIR+'/landing-'+width+'.png'});
    }
    await plate.focus();
    await page.evaluate(async()=>{
      scrollTo(0,document.documentElement.scrollHeight);
      await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
    });
    assert(await page.evaluate(()=>scrollY>0));
    await page.keyboard.press('Enter');
    await english.waitFor();
    await page.evaluate(()=>scrollTo(0,0));
    await card.waitFor({state:'detached'});
    // The header stays in view while the code of the next page arrives.
    await page.evaluate(()=>{
      window.bare=0;
      const look=()=>{
        if(![...document.querySelectorAll('.atlas-site-nav')].some(nav=>nav.getBoundingClientRect().height>20))window.bare++;
        window.looking=requestAnimationFrame(look);
      };
      look();
    });
    await header.getByRole('link',{name:'Scroll',exact:true}).click();
    await page.waitForURL('**/#entry-1/scroll');
    await page.locator('.reading-desk').waitFor();
    await cue.waitFor({state:'hidden'});
    assert.equal(await page.evaluate(()=>{cancelAnimationFrame(window.looking);return window.bare;}),0,'The header stays while a page opens');
    assert.equal(await page.evaluate(()=>window.sheetTurns),0,'Reduced motion skips the roll');
    await page.goBack();
    await plate.waitFor();
    if(width<=920)await header.locator('summary').click();
    await header.getByRole('link',{name:'What is the Copper Scroll?',exact:true}).click();
    await page.waitForURL('**/#what-is-the-copper-scroll');
    await page.locator('.atlas-intro-link[aria-current=page]').first().waitFor({state:'attached'});
    await cue.waitFor({state:'hidden'});
    await page.emulateMedia({reducedMotion:'no-preference'});
    await page.getByRole('link',{name:'Copper Scroll home',exact:true}).press('Enter');
    await plate.waitFor();
    await page.waitForFunction(()=>window.sheetTurns===1);
    await page.locator('.paper-turn').waitFor({state:'detached'});
    assert(await cue.isHidden());
    const previous=await sample();
    await page.waitForTimeout(400);
    assert(!previous.equals(await sample()),'The spotlight should move');
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.waitForTimeout(100);
    const held=await sample();
    await page.waitForTimeout(300);
    assert(held.equals(await sample()),'Reduced motion holds the light still');
    assert.deepEqual(errors,[]);
    await page.close();
    console.log('PASS',width,'word, sentence, columns, fixed layout, navigation and light');
  }
  for(const webgl of [true,false]){
    const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    if(!webgl)await page.addInitScript(()=>{
      const real=HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext=function(kind,...rest){return /webgl/.test(kind)?null:real.call(this,kind,...rest);};
    });
    await page.goto(origin+'#home');
    const english=page.locator('.manuscript .translation .english');
    await english.waitFor({timeout:12000});
    assert.equal(await english.innerText(),'“In the ruin”','A first visit opens on the first word');
    assert.equal(await page.evaluate(()=>document.activeElement.tagName),'BODY','Opening it must not take focus');
    await page.reload();
    await page.locator('#copper-plate[data-ready]').waitFor();
    await page.waitForTimeout(1500);
    assert.equal(await english.count(),0,'It opens by itself once');
    await page.touchscreen.tap(...firstWord(390,844,(await page.locator('.landing-header').boundingBox()).height));
    assert.equal(await english.innerText(),'“In the ruin”');
    assert.deepEqual(errors,[]);
    await page.close();
    console.log('PASS first visit',webgl?'with':'without','WebGL');
  }
}finally{await browser.close();}
