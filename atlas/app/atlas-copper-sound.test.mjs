import assert from 'node:assert/strict';
import test from 'node:test';
import {TAPS,creak,creakAt,tap} from './atlas-copper-sound.js';
const rate=48000;
const power=(samples,from,to)=>{let sum=0;for(let i=Math.round(from*rate);i<Math.round(to*rate);i++)sum+=samples[i]**2;return Math.sqrt(sum/((to-from)*rate));};

test('each tap is short, dry and different',()=>{
  const taps=Array.from({length:TAPS},(_,i)=>tap(i,rate));
  for(const [i,one] of taps.entries()){
    assert(one.every(value=>Number.isFinite(value)&&Math.abs(value)<=1.0001));
    assert(power(one,.1,.12)<power(one,0,.01)*.03,'A tap is over within a tenth of a second');
    assert.equal(Math.abs(one.at(-1)),0);
    for(const other of taps.slice(i+1))assert(one.some((value,k)=>Math.abs(value-other[k])>.1));
  }
});
test('the creak repeats without a click',()=>{
  const loop=creak(rate);
  assert(loop.every(value=>Number.isFinite(value)&&Math.abs(value)<=1.0001));
  let step=0;
  for(let i=1;i<loop.length;i++)step=Math.max(step,Math.abs(loop[i]-loop[i-1]));
  assert(Math.abs(loop[0]-loop.at(-1))<=step);
});
test('the creak follows the speed and stops with it',()=>{
  assert.equal(creakAt(0).gain,0);
  const speeds=[.1,.5,1,2,3].map(creakAt);
  for(let i=1;i<speeds.length;i++){
    assert(speeds[i].gain>speeds[i-1].gain);
    assert(speeds[i].rate>speeds[i-1].rate);
  }
  assert.deepEqual(creakAt(3.1),creakAt(40));
});
