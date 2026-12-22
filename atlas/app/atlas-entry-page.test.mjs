import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {EDITORS,entryPage,noteIndex,sharers,signed} from './atlas-entry-page-model.ts';

const data=JSON.parse(readFileSync(new URL('./atlas-text.json',import.meta.url),'utf8'));
const {notesFor}=noteIndex(data);
const ids=Object.keys(data.entries);
const pages=Object.fromEntries(ids.map(id=>[id,entryPage(data,id,notesFor)]));
const said=p=>[...EDITORS.flatMap(name=>p.seats[name]),...p.shared,...p.others,...p.project];
const text=segments=>segments.map(s=>typeof s==='string'?s:s[0]).join('');

test('Every stored reading stands on its page once, under the name it is stored under',()=>{
  let shown=0;
  for(const id of ids){
    const remarks=said(pages[id]).filter(r=>r.source!=='Reading notes');
    const stored=Object.entries(data.notes).filter(([,n])=>n.entry===id).flatMap(([note,n])=>(n.readings??[]).map(r=>({note,...r})));
    assert.equal(remarks.length,stored.length,`entry ${id}`);
    for(const r of stored){
      const at=remarks.findIndex(x=>x.note===r.note&&x.reading===r.reading&&r.meaning.startsWith(x.meaning)&&(!x.name||x.name.split(/, | and /).every(name=>name==='Other readers'||r.who.includes(name))));
      assert(at>=0,`entry ${id}: ${r.who} on ${r.note}`);
      remarks.splice(at,1);
      shown++;
    }
  }
  // Notes on words that recur are printed whole, on each page that has the word.
  const general=Object.entries(data.notes).filter(([,n])=>!ids.includes(n.entry));
  for(const [note] of general)assert(ids.some(id=>pages[id].general.includes(note)),note);
  shown+=general.reduce((sum,[,n])=>sum+(n.readings??[]).length,0);
  assert.equal(shown,612);
});

test('No editor is given another voice',()=>{
  for(const id of ids)for(const name of EDITORS)for(const r of pages[id].seats[name]){
    assert.equal(r.name,name);
    assert.doesNotMatch(r.meaning,/this pass/);
    if(/\bvia\b/.test(r.source))assert(r.secondHand,`entry ${id}: ${name}, ${r.source}`);
  }
  for(const id of ids)for(const r of pages[id].project)assert.equal(r.name,'');
});

test('An empty seat points to the remark its editor shares, so no page calls a quoted editor silent',()=>{
  const pointed=[];
  for(const id of ids)for(const name of EDITORS){
    const quoted=pages[id].shared.some(r=>r.name.includes(name));
    assert.equal(sharers(pages[id],name).length>0,quoted,`entry ${id}: ${name}`);
    if(quoted&&!pages[id].seats[name].length)pointed.push(`${id} ${name}`);
  }
  assert.deepEqual(pointed,['19 Milik','19 Puech','24 Lefkovits','27 Lefkovits']);
});

test('Each word of the scroll belongs to one page, and a shared line gives each entry its own words',()=>{
  const words=pages=>pages.flatMap(p=>p.lines.map(l=>signed(l.w.slice(l.from,l.to))));
  const lines=new Map(Object.values(data.entries).flat().map(l=>[l.ref,l.w.length]));
  assert.equal(Object.values(pages).flatMap(p=>p.lines).reduce((sum,l)=>sum+l.to-l.from,0),[...lines.values()].reduce((a,b)=>a+b,0));
  assert.deepEqual(words([pages['2']]).at(-1),'זהב 100');
  assert.deepEqual(words([pages['3']])[0],'בבור הגדול שבחצר');
  assert.match(text(pages['2'].english),/of gold, 100\.$/);
  assert.match(text(pages['3'].english),/^In the great cistern/);
  // Lines are numbered within their column, and the new column is named.
  assert.deepEqual(pages['28'].lines.map(l=>l.no),['14','VII 1','2']);
});

test('The running translation is the published one, with words broken at a line end made whole',()=>{
  for(const id of ids){
    const english=text(pages[id].english);
    assert.doesNotMatch(english,/-\s|\s-|\s\s/,id);
    assert.equal(english.replace(/[\s-]/g,''),pages[id].lines.map(l=>text(l.tr)).join('').replace(/[\s-]/g,''),id);
  }
  assert.match(text(pages['23'].english),/Trench of Solomon as far as/);
});

test('An image check keeps what it says about how it was made',()=>{
  const checks=ids.flatMap(id=>pages[id].checks);
  const stored=Object.values(data.notes).reduce((sum,n)=>sum+(n.note??'').split('Manuscript image, exploratory (').length-1,0);
  // Entry 41 has a second look, at the strip beside it, in the same note.
  assert.equal(checks.length,stored+1);
  assert.equal(pages['41'].checks.filter(check=>check.said.startsWith('CT16 left edge: ')).length,1);
  for(const check of checks){
    assert.match(check.how,/^\d+ \w+ \d{4}; /);assert(check.said.length>20);
    assert(check.how.startsWith(check.made));assert.match(check.made,/^\d+ \w+ \d{4}; WSRP 1988[^(]*$/);
    assert.doesNotMatch(check.said,/private study cop/);
  }
});

test('Each other reader is named once, with all their remarks together',()=>{
  for(const id of ids){
    const runs=pages[id].others.map(r=>r.name).filter((name,i,all)=>name!==all[i-1]);
    assert.equal(runs.length,new Set(runs).size,id);
  }
  assert.equal(pages['4'].others.filter(r=>r.name==='Eshel').length,3);
});
