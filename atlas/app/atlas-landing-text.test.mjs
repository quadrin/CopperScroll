import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {landingText} from './atlas-landing-text.ts';

const edition=JSON.parse(readFileSync(new URL('./atlas-text.json',import.meta.url),'utf8'));
const {lines,tokens}=landingText(edition);

test('The illustration has every line once in column order, with matching word targets',()=>{
  assert.equal(lines.length,181);
  assert.equal(new Set(lines.map(l=>l.column)).size,12);
  for(const [i,line] of lines.entries()){
    const prev=lines[i-1];
    assert.equal(line.line,prev?.column===line.column?prev.line+1:1);
    if(prev)assert(line.column>=prev.column);
  }
  assert.equal(tokens.length,733);
  assert.deepEqual(lines.flatMap(l=>l.words.filter(w=>w.trim())),tokens.map(t=>t.shown));
  assert.equal(tokens.filter(t=>t.gloss==='Translation unavailable').length,25);
});

test('Word and sentence translations remain distinct, even on shared lines',()=>{
  assert.equal(tokens[0].gloss,'In the ruin');
  assert.equal(tokens[0].sentence.end,14);
  assert.match(tokens[0].sentence.text,/seventeen talents\.$/);
  assert.equal(tokens[15].sentence,null);
  const sentences=new Set(tokens.map(t=>t.sentence).filter(Boolean));
  assert.equal(sentences.size,70);
  for(const [ref,word] of [['I 6','בבור'],['I 11','פתחו'],['III 9','ביאתא'],['XII 1','ביאתו'],['XII 2','תחת']]){
    const t=tokens.find(t=>t.ref===ref&&t.shown===word);
    assert.equal(t.sentence.start,t.index,ref);
    assert.notEqual(t.sentence,tokens[t.index-1].sentence,ref);
  }
  for(const t of tokens)assert.doesNotMatch(t.gloss+(t.sentence?.text??''),/[\u0590-\u05ff{}]/u);
});
