import assert from 'node:assert/strict';
import test from 'node:test';
import {onSound,setSound,soundChoice,soundOn} from './atlas-sound-setting.js';

test('one choice covers every sound, and an older silence is kept',()=>{
  const kept=new Map();
  globalThis.localStorage={getItem:key=>kept.get(key)??null,setItem:(key,value)=>{kept.set(key,value);}};
  assert.equal(soundChoice(),null);
  assert(soundOn(),'Sound is on before any choice');
  kept.set('atlas-paper-sound','off');
  assert(!soundOn());
  const heard=[],stop=onSound(on=>heard.push(on));
  setSound(true);
  assert(soundOn(),'A new choice outranks the older one');
  setSound(false);stop();setSound(true);
  assert.deepEqual(heard,[true,false]);
  globalThis.localStorage={getItem(){throw Error('refused');},setItem(){throw Error('refused');}};
  setSound(false);
  assert(!soundOn(),'It works for the visit without storage');
});
