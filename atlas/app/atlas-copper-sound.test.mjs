import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {mover,onset,pick} from './atlas-copper-sound.js';

test('no clip follows itself',()=>{
  for(let last=0;last<5;last++)for(const chance of [0,.3,.6,.999]){
    const next=pick(5,last,chance);
    assert(next>=0&&next<5&&next!==last);
  }
  assert.equal(pick(5,-1,.999),4);
});
test('the sheet flexes by distance, not by time',()=>{
  const flex=mover();
  let rang=0;
  for(let i=0;i<200;i++)if(flex(1,i*16,.06,.5))rang++;
  assert.equal(rang,0,'A small nudge is silent');
  for(let i=200;i<400;i++)if(flex(20,i*16,1.25,.5))rang++;
  assert(rang>=8&&rang<=14,String(rang));
  for(let i=400;i<500;i++)assert.equal(flex(0,i*16,0,.5),0,'A sheet at rest is silent');
});
test('a clip starts at its sound',()=>{
  assert.equal(onset(Float32Array.of(0,.001,0,.9,.2)),3);
});
test('every clip is short and names its source',()=>{
  const {source,taps,flexes}=JSON.parse(readFileSync(new URL('./atlas-copper-sounds.json',import.meta.url),'utf8'));
  assert.match(source.licence,/creativecommons\.org\/publicdomain\/zero/);
  assert(taps.length>=4&&flexes.length>=3);
  for(const clip of [...taps,...flexes]){
    assert(clip.from);
    assert(clip.mp3.length<16000);
  }
});
