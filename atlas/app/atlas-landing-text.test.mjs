import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {landingText} from './atlas-landing-text.ts';

const edition=JSON.parse(readFileSync(new URL('./atlas-text.json',import.meta.url),'utf8'));
const app=name=>readFileSync(new URL('./'+name,import.meta.url),'utf8');
// Node reads the layout's JSON import only with an attribute.
const {layout,missing,reach}=await import('data:text/javascript,'+encodeURIComponent(
  app('atlas-landing-metal.js').replace(/^import letters from .*$/m,()=>'const letters='+app('atlas-letters.json')+';')));
const {lines,tokens}=landingText(edition,missing);

test('The illustration has every line once in column order, with matching word targets',()=>{
  assert.equal(lines.length,181);
  assert.equal(new Set(lines.map(l=>l.column)).size,12);
  for(const [i,line] of lines.entries()){
    const prev=lines[i-1];
    assert.equal(line.line,prev?.column===line.column?prev.line+1:1);
    if(prev)assert(line.column>=prev.column);
  }
  assert.equal(tokens.length,793);
  assert.deepEqual(lines.flatMap(l=>l.words),tokens.map(t=>t.shown));
  assert.deepEqual(lines.flatMap(l=>l.labels),tokens.map(t=>t.label));
  assert.equal(tokens.filter(t=>t.gloss==='Translation unavailable').length,14);
});

test('Word and sentence translations remain distinct, even on shared lines',()=>{
  assert.equal(tokens[0].gloss,'In the ruin');
  // Only phrases found in the published sentence count as quotations.
  assert.deepEqual([tokens[0].quoted,tokens[16].quoted,tokens.at(-1).quoted],[true,false,false]);
  for(const t of tokens.filter(t=>t.quoted))assert(t.sentence.text.includes(t.gloss),t.gloss);
  assert.equal(tokens[0].sentence.end,15);
  assert.match(tokens[0].sentence.text,/seventeen talents\.$/);
  assert.equal(tokens[16].sentence,null);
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

test('Every word of the edition, and every mark on the sheet, can be opened',()=>{
  for(const size of [{width:1440,height:900,roll:60},{width:390,height:844,roll:60}]){
    const view=layout(lines,size);
    assert.deepEqual(view.targets.map(t=>t.shown),tokens.map(t=>t.label));
    for(const t of view.targets)assert(t.right>t.left&&Number.isFinite(t.y+t.from+t.to),t.shown);
    for(const s of view.strokes){
      const x=s.points[0],y=s.points[1];
      assert(view.targets.some(t=>x>=t.from&&x<=t.to&&reach(t,x,y,view)<.01),'a mark that opens nothing');
    }
  }
  // Numbers and words the editors restore or strike out say what they are.
  const gloss=(ref,label)=>tokens.find(t=>t.ref===ref&&t.label===label).gloss;
  assert.equal(gloss('II 2','41'),'41 (20 + 20 + 1)');
  assert.equal(gloss('I 6','100'),'100');
  assert.equal(gloss('I 3','{ארוה}'),'Struck out by the editor as an engraver’s error');
  assert.equal(gloss('V 2','[האבן]'),'the · stone; lost here, restored by the editor');
  // The reading shows the word as printed, with the editors' letters marked.
  const original=(ref,label)=>tokens.find(t=>t.ref===ref&&t.label===label).letters.map(([part])=>part).join('');
  assert.equal(original('I 1','בחרובא'),'בחרובא');
  assert.equal(original('I 3','{ארוה}'),'{ארוה}');
  assert.equal(tokens.find(t=>t.ref==='VI 1').letters.map(([part])=>part).join(''),'[במ]ערת');
  assert.equal(original('II 2','41'),'');
  assert.equal(original('IX 12','מרחב'),'מרחב');
  assert.equal(original('IX 15','בצחיאת'),'בצחיאת');
  assert.equal(original('IX 15','גר'),'גר');
  assert.equal(original('X 8','◦◦◦'),'◦◦◦');
  assert.equal(original('X 8','המעינו'),'המעינו');
  assert.equal(original('X 17','\u2002\u2002\u2002ק'),'[צדו]ק');
  assert.equal(original('XI 15','אצלן'),'אצלן');
  assert.equal(original('XII 3','הכוך'),'הכוך');
  assert.equal(original('XII 8','הבזך'),'הבזך');
  // Letters lost from the metal stand in brackets, never in two pairs.
  assert.equal(original('I 3','ארבעין'),'ארב[ע]ין');
  assert.equal(original('IV 1','\u2002חלת'),'[כחלת]');
  assert.equal([...missing.values()].flat().length,152);
  for(const t of tokens){
    const plain=t.letters.map(([part])=>part).join('');
    assert.doesNotMatch(plain,/\]\[|\[[^\]]*[\[⟨{]/u,t.ref);
  }
  assert(tokens.every(t=>t.letters.length||/^\d+$/.test(t.label)));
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
