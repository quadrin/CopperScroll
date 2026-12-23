import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {registerHooks} from 'node:module';
import test from 'node:test';

// The build turns JSON into a module; Node asks for an import attribute.
registerHooks({load(url,context,next){
  return url.endsWith('.json')?{format:'module',shortCircuit:true,source:'export default '+readFileSync(new URL(url),'utf8')}:next(url,context);
}});
const {pressed}=await import('./atlas-map-sound.js');

const at=({panel=true,key=null,select=false,off=null})=>({
  closest:selector=>selector.startsWith('.')?panel||null:key&&{getAttribute:()=>off},
  matches:()=>select,
});
test('the keys of the panels sound, and nothing else does',()=>{
  assert(pressed({type:'click',target:at({key:true})}));
  assert(!pressed({type:'click',target:at({})}),'plain text is silent');
  assert(!pressed({type:'click',target:at({key:true,panel:false})}),'the map is silent');
  assert(!pressed({type:'click',target:at({key:true,off:'true'})}),'a key at its end is silent');
});
test('a menu sounds on the press and on the choice, once each',()=>{
  const target=at({select:true});
  assert.deepEqual(['mousedown','click','change'].map(type=>pressed({type,target})),[true,false,true]);
  assert(!pressed({type:'mousedown',target:at({key:true})}),'a button waits for its click');
});
