// Optional stills for phones and browsers without a working WebGL context.
// Capture just the terrain/objects. Titles, captions and labels stay in HTML.
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import {mkdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const {chromium}=createRequire(import.meta.url)(process.env.ATLAS_PLAYWRIGHT_MODULE||'playwright-core');
const output=fileURLToPath(new URL('../public/introduction/stills/',import.meta.url));
mkdirSync(output,{recursive:true});
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:[
  '--no-sandbox','--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'
]});
try {
  const page=await browser.newPage();
  await page.goto((process.env.ATLAS_TEST_ORIGIN||'http://localhost:5173/')+'#what-is-the-copper-scroll',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>document.querySelector('.story-opening')?.dataset.ready==='true',null,{timeout:60000});
  await page.addStyleTag({content:'.story-guide, .story-begin, .story-opening-sticky > :not(.story-opening-canvas) { visibility:hidden!important }'});
  for(const [kind,width,height] of [['wide',1440,900],['narrow',680,1250]]) {
    await page.setViewportSize({width,height});
    const times={relief:0,desert:.16,cliff:.398,chamber:.55,rolls:.744,writing:.794,patina:.844,cut:.894,strips:.944};
    for(const [name,t] of Object.entries(times)){
      await page.locator('.story-opening').evaluate((el,t)=>{
        const r=el.getBoundingClientRect();
        scrollTo(0,scrollY+r.top+t*(r.height-el.querySelector('.story-opening-sticky').offsetHeight));
      },t);
      await page.waitForFunction(t=>Math.abs(Number(document.querySelector('.story-opening').dataset.progress)-t)<.001,t);
      await page.waitForTimeout(240);
      const frame=await page.locator('.story-opening-canvas canvas').screenshot();
      execFileSync('convert',['png:-','-strip','-quality','82',output+kind+'-'+name+'.webp'],{input:frame});
      console.log(kind,name);
    }
  }
} finally {await browser.close();}
