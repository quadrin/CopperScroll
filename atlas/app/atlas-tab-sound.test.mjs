import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';

test('the clip of the tabs is short and names its source',()=>{
  const {source,rustle}=JSON.parse(readFileSync(new URL('./atlas-tab-sounds.json',import.meta.url),'utf8'));
  assert.match(source.licence,/creativecommons\.org\/publicdomain\/zero/);
  assert.equal(rustle.length,1,'every tab has the same sound');
  for(const clip of rustle)assert(clip.from&&clip.mp3.length<16000);
});
