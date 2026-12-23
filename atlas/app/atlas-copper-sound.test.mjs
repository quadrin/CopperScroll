import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {onset,pick} from './atlas-copper-sound.js';

test('no clip follows itself',()=>{
  for(let last=0;last<5;last++)for(const chance of [0,.3,.6,.999]){
    const next=pick(5,last,chance);
    assert(next>=0&&next<5&&next!==last);
  }
  assert.equal(pick(5,-1,.999),4);
});
test('a clip starts at its sound',()=>{
  assert.equal(onset(Float32Array.of(0,.001,0,.9,.2)),3);
});
test('every clip is short and names its source',()=>{
  const {source,taps}=JSON.parse(readFileSync(new URL('./atlas-copper-sounds.json',import.meta.url),'utf8'));
  assert.match(source.licence,/creativecommons\.org\/publicdomain\/zero/);
  assert(taps.length>=4);
  for(const clip of taps){
    assert(clip.from);
    assert(clip.mp3.length<16000);
  }
});
