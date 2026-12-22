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
  assert.equal(tokens.filter(t=>t.gloss==='Translation unavailable').length,14);
});

test('Word and sentence translations remain distinct, even on shared lines',()=>{
  assert.equal(tokens[0].gloss,'In the ruin');
  // Only phrases found in the published sentence count as quotations.
  assert.deepEqual([tokens[0].quoted,tokens[15].quoted,tokens.at(-1).quoted],[true,false,false]);
  for(const t of tokens.filter(t=>t.quoted))assert(t.sentence.text.includes(t.gloss),t.gloss);
  assert.equal(tokens[0].sentence.end,14);
  assert.match(tokens[0].sentence.text,/seventeen talents\.$/);
  assert.equal(tokens[15].sentence,null);
  const sentences=new Set(tokens.map(t=>t.sentence).filter(Boolean));
  assert.equal(sentences.size,70);
  // Every sentence is the published English, signs, gaps and remarks included.
  const roman=['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'];
  const published=[...new Map(Object.values(edition.entries).flat().map(line=>[line.ref,line])).values()]
    .map(line=>[line.ref.split(' '),line.tr.map(s=>typeof s==='string'?s:s[0]).join('')])
    .sort(([a],[b])=>roman.indexOf(a[0])-roman.indexOf(b[0])||a[1]-b[1])
    .map(([,english])=>english.replace(/\.\s+[Α-Ω]+$/u,'.')).join(' ').replace(/-\s+-?/g,'');
  assert.equal([...sentences].map(s=>s.text).join(' '),published);
  for(const [ref,word] of [['I 6','בבור'],['I 11','פתחו'],['III 9','ביאתא'],['XII 1','ביאתו'],['XII 2','תחת']]){
    const t=tokens.find(t=>t.ref===ref&&t.shown===word);
    assert.equal(t.sentence.start,t.index,ref);
    assert.notEqual(t.sentence,tokens[t.index-1].sentence,ref);
  }
  // A word keeps the doubts and other senses of its glossary entry.
  const gloss=(ref,shown)=>tokens.find(t=>t.ref===ref&&t.shown===shown).gloss;
  assert.equal(gloss('X 12','יד'),"hand; a monument (as in 'Absalom's monument')");
  assert.equal(gloss('I 7','בחליא'),'in, at, with · meaning unclear (sand? a pebble fill?)');
  // Each word opens its own passage in the Scroll, even on the line two entries share.
  assert.equal(tokens[0].entry,'1');
  assert.deepEqual([...new Set(tokens.filter(t=>t.ref==='I 6').map(t=>t.entry))],['2','3']);
  for(const t of tokens)assert(edition.entries[t.entry].some(line=>line.ref===t.ref),t.ref);
  for(const t of tokens)assert.doesNotMatch(t.gloss+(t.sentence?.text??''),/[\u0590-\u05ff{}]/u);
});

test('Editorial restorations and signs never reach the copper',()=>{
  const restored=[];
  for(const entry of Object.values(edition.entries))for(const line of entry)for(const word of line.w)
    for(const [text,kind] of word.h)if(kind==='r'||kind==='c')restored.push([line.ref,text]);
  assert(restored.length>0);
  for(const t of tokens)assert.doesNotMatch(t.shown,/[\[\](){}<>◦…·•?\d]/u,t.ref);
  // A word that the editors supplied in full leaves bare metal.
  const cut=new Map(lines.map(l=>[l.column+' '+l.line,l.words.join(' ')]));
  const roman=['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'];
  for(const entry of Object.values(edition.entries))for(const line of entry)for(const word of line.w)
    if(word.h.length&&word.h.every(([,kind])=>kind==='r'||kind==='c'||kind==='x'||kind==='d')){
      const [id,n]=line.ref.split(' ');
      const letters=word.h.map(([text])=>text).join('');
      const elsewhere=line.w.some(w=>w!==word&&w.h.some(([text,kind])=>!'rcxd'.includes(kind||'-')&&text.includes(letters)));
      if(letters.length>2&&!elsewhere)assert(!cut.get((roman.indexOf(id)+1)+' '+n).includes(letters),line.ref+' '+letters);
    }
});
