import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {registerHooks} from 'node:module';
import test from 'node:test';

// The build turns JSON into a module; Node asks for an import attribute.
registerHooks({load(url,context,next){
  return url.endsWith('.json')?{format:'module',shortCircuit:true,source:'export default '+readFileSync(new URL(url),'utf8')}:next(url,context);
}});
const {soundOf}=await import('./atlas-map-sound.js');

// An element that answers to the given class or tag names, and to nothing else.
const at=(names,{off=null,open=false}={})=>{
  const is=selector=>names.some(name=>selector.split(',').some(part=>part.trim()===name));
  const node={matches:is,closest:selector=>is(selector)?node:null,getAttribute:()=>off,parentElement:{open}};
  return node;
};
const click=(names,more)=>soundOf({type:'click',target:at(names,more)});

test('each key has its own sound, and the map has none',()=>{
  assert.equal(click(['.flow-dock','button']),'press');
  assert.equal(click(['.scroll-road','button','.scroll-road li button']),'step');
  assert.equal(click(['.site-pin']),'step');
  assert.equal(click(['.flow-layers','button']),'open');
  assert.equal(click(['.flow-dock','button','.flow-fold']),'close');
  assert.equal(click(['.flow-dock','summary']),'open');
  assert.equal(click(['.flow-dock','summary'],{open:true}),'close');
  assert.equal(click(['button']),null,'a zoom key is silent');
  assert.equal(click(['.flow-dock']),null,'plain text is silent');
  assert.equal(click(['.flow-dock','button'],{off:'true'}),null,'a key at its end is silent');
});
test('a menu sounds on the press and on the choice, once each',()=>{
  const target=at(['.flow-dock','select']);
  assert.deepEqual(['mousedown','click','change'].map(type=>soundOf({type,target})),['press',null,'open']);
  assert.equal(soundOf({type:'mousedown',target:at(['.flow-dock','button'])}),null,'a button waits for its click');
});
test('every clip of the map is short and names its source',()=>{
  const {source,...kinds}=JSON.parse(readFileSync(new URL('./atlas-map-sounds.json',import.meta.url),'utf8'));
  assert.match(source.licence,/creativecommons\.org\/publicdomain\/zero/);
  assert.deepEqual(Object.keys(kinds).sort(),['close','open','press','step']);
  for(const clip of Object.values(kinds).flat())assert(clip.from&&clip.mp3.length<16000);
});
