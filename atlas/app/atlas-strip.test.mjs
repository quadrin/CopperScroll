import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {mappedPlaces} from './atlas-geography.ts';
import {LINES,ROMAN,stopsOf} from './atlas-strip-model.ts';

const read=name=>JSON.parse(readFileSync(new URL(name,import.meta.url),'utf8'));
const text=read('./atlas-text.json'),{entries,places}=read('./atlas-data.json');
const stops=stopsOf(entries,entry=>mappedPlaces(entry,places).length>0);
const at=ref=>{const [column,line]=ref.split(' ');return [ROMAN.indexOf(column),+line];};

test('The columns on the strip have the lines of the scroll',()=>{
  const last=Array(12).fill(0);
  for(const [column,line] of Object.values(text.entries).flat().map(l=>at(l.ref)))last[column]=Math.max(last[column],line);
  assert.deepEqual(LINES,last);
});

test('Every entry has its turn, in the order of the scroll, on the lines it takes',()=>{
  assert.deepEqual(stops.map(s=>s.id),entries.map(e=>e.id));
  assert.deepEqual(new Set(stops.map(s=>s.id)),new Set(Object.keys(text.entries)));
  for(const [i,s] of stops.entries()){
    const lines=text.entries[s.id].map(l=>at(l.ref)),own=lines.filter(([c])=>c===s.column);
    assert.deepEqual([s.first,s.last],[own[0][1],own.at(-1)[1]],`entry ${s.id}`);
    assert.equal(s.carried,lines.length-own.length,`entry ${s.id}`);
    if(i)assert(s.column>stops[i-1].column||s.first>=stops[i-1].first);
  }
  assert.deepEqual(stops.filter(s=>s.carried).map(s=>s.id),['28','44','50','56']);
});

test('An entry is on the map only if a place still proposed for it has a spot there',()=>{
  for(const s of stops){
    const entry=entries.find(e=>e.id===s.id);
    const spots=entry.candidates.filter(c=>c.status!=='eliminated'&&places.find(p=>p.id===c.placeId)?.lat!=null);
    assert.equal(s.mapped,spots.length>0,s.id);
  }
});
