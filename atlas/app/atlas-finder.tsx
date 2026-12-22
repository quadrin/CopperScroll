"use client";
import { defaultCandidate } from "./atlas-selection";
import {useEffect, useRef, useState} from 'react';
import {X} from 'lucide-react';
import {plansForPlace} from "./atlas-explorer-model";
import models from "./atlas-public-models.json";
import data from './atlas-data.json';
import {entryHash} from './atlas-navigation';
import type {AtlasSection, SearchTarget} from './atlas-site-nav';
import type {Place} from './atlas-types';
import './atlas-finder.css';

const spots=new Set((data.places as Place[]).filter(p=>p.lat!==null&&p.locationStatus!=='regional').map(p=>p.id));
const regions = [
 ['jericho','Jericho & Qumran'], ['jerusalem','Jerusalem'],
 ['region','Judean hills & north'],
];
const regionNote='Regions follow the editors’ placements and entry order. They are a model, not evidence.';
const places = data.places.map(place=>({
 ...place, entries:data.entries.filter(e=>e.candidates.some(c=>c.placeId===place.id && c.status!=="eliminated")),
})).filter(p=>p.entries.length>0).sort((a,b)=>a.shortName.localeCompare(b.shortName));
const byPlace=Object.fromEntries(places.map(p=>[p.id,p]));
const locationNote=(p:(typeof places)[number])=>p.locationStatus==='historical'?'Historical estimate':p.locationStatus==='withheld'?'Location withheld':p.lat===null?'Location unresolved':p.locationStatus==='regional'?'Shown only as an area':'';
const normalize=(text:string)=>text.toLowerCase().normalize('NFD').replace(/\p{M}|['’ʿ]/gu,'').trim();

type Props = {
 active?:AtlasSection; entry?:string; place?:string|null;
 onSelect?:(target:SearchTarget)=>void;
 onClose:()=>void;
};
export default function AtlasFinder({active,entry,place,onSelect,onClose}:Props){
 const dialog=useRef<HTMLDialogElement>(null);
 const input=useRef<HTMLInputElement>(null);
 const results=useRef<HTMLElement>(null);
 const [query,setQuery]=useState('');
 const [region,setRegion]=useState('all');
 const [sites,setSites]=useState(false);
 const q=normalize(query);
 const number=q.match(/^(?:entry\s*|e|#)?(\d+a?)$/)?.[1];
 const includes=(text:string)=>normalize(text).includes(q);
 const inRegion=(id:string)=>region==='all'||region===id||(region==='jericho'&&id==='qumran');
 const allowed:Record<string,string[]>=models;
 // A model opens only at a place that the map marks as a spot.
 const stands=(id:string,key:string)=>spots.has(id)&&plansForPlace(id).some(plan=>plan.id===key);
 const eligible=(id:string,placeId?:string)=>region!=="models"||!!allowed[id]?.some(key=>placeId?stands(placeId,key):
  !!data.entries.find(e=>e.id===id)?.candidates.some(c=>stands(c.placeId,key)));
 const matchingPlaces=places.filter(p=>(region==="models"?p.entries.some(e=>eligible(e.id,p.id)):inRegion(p.region))&&includes(p.name+' '+p.shortName));
 const entries=data.entries.filter(e=>{
  if(region==="models"?!eligible(e.id):!inRegion(e.region))return false;
  if(number)return e.id.startsWith(number);
  return includes([e.title,e.hebrew,e.description,e.lines,...e.candidates.flatMap(c=>[byPlace[c.placeId]?.name,byPlace[c.placeId]?.shortName])].join(' '));
 });
 useEffect(()=>{
  const el=dialog.current!;
  el.showModal();
  input.current?.focus();
  return ()=>el.close();
 },[]);
 useEffect(()=>{results.current?.scrollTo(0,0);},[sites,q,region]);
 // The native close event arrives on a later frame, after a new shortcut can fire.
 function dismiss(){
  dialog.current?.close();
  onClose();
 }
 function select(target:SearchTarget){
  dismiss();
  if(onSelect)onSelect(target);
  else window.location.assign(entryHash(target.entryId,target.mode)+(target.placeId?'?'+new URLSearchParams({place:target.placeId}):''));
 }
 const count=sites?matchingPlaces.length:entries.length;
 // The header always carries an entry, but only these two pages show one as the reader's place.
 const here=active==='map'||active==='scroll';
 return <dialog ref={dialog} className="atlas-finder" aria-label="Find an entry or place"
  onCancel={event=>{event.preventDefault();dismiss();}}
  onKeyDown={event=>{if(event.key==='Escape')event.stopPropagation();}}
  onClick={event=>{
   if(event.target!==event.currentTarget)return;
   dismiss();
   // The header stays lit above the sheet, so a press on one of its links counts.
   document.elementFromPoint(event.clientX,event.clientY)?.closest('.atlas-site-nav a,.atlas-site-nav summary')
    ?.dispatchEvent(new MouseEvent('click',event.nativeEvent));
  }}>
  <div className="finder-inner">
   <div className="finder-input">
    <input ref={input} aria-label="Search entries and places" placeholder="Entry number, name or place…" value={query} onChange={e=>setQuery(e.target.value)}
     onKeyDown={e=>{
      if(e.nativeEvent.isComposing)return;
      const first=results.current?.querySelector<HTMLButtonElement>(':scope > button');
      if(e.key==='Enter'){e.preventDefault();first?.click();}
      if(e.key==='ArrowDown'){e.preventDefault();first?.focus();}
     }}/>
    <button className="at-key" aria-label="Close search" onClick={dismiss}><X size={20}/></button>
   </div>
   <div className="finder-controls">
    <div className="at-tabs">
     <button aria-pressed={!sites} onClick={()=>setSites(false)}>Entries <span>{entries.length}</span></button>
     <button aria-pressed={sites} onClick={()=>{setSites(true);if(region==='unplaced')setRegion('all');}}>Places <span>{matchingPlaces.length}</span></button>
    </div>
    <select aria-label={sites?'Filter places by region':'Filter by the editors’ region (a model, not evidence)'}
     title={sites?'Filter places by region':regionNote} data-filtered={region==='all'?undefined:''}
     value={region} onChange={e=>setRegion(e.target.value)}>
     <option value="all">All regions</option>
     <option value="models">With 3D views</option>
     <optgroup label={sites?'Regions':'Editors’ regions'}>
      {regions.map(([id,label])=><option key={id} value={id}>{label}</option>)}
     </optgroup>
     {!sites&&<option value="unplaced">Unplaced</option>}
    </select>
   </div>
   {!sites&&region!=='all'&&region!=='models'&&<p className="at-note finder-note">{regionNote}</p>}
   <span className="sr-only" role="status">{count} results</span>
   <nav ref={results} aria-label={sites?'Place results':'Entry results'} data-query={q?'':undefined} onKeyDown={e=>{
    if(e.key!=='ArrowUp'&&e.key!=='ArrowDown')return;
    e.preventDefault();
    const buttons=Array.from(e.currentTarget.querySelectorAll('button'));
    const next=buttons.indexOf(e.target as HTMLButtonElement)+(e.key==='ArrowUp'?-1:1);
    if(next<0)input.current?.focus();
    else buttons[next]?.focus();
   }}>
    {sites?matchingPlaces.map(p=>{
     const linked=p.entries.find(e=>eligible(e.id,p.id)&&e.id===entry)??p.entries.find(e=>eligible(e.id,p.id))??p.entries[0];
     const note=locationNote(p);
     return <button key={p.id} className="finder-place" aria-current={here&&p.id===place?'true':undefined} onClick={()=>select({entryId:linked.id,placeId:p.id,mode:'2d'})}>
      <strong>{p.shortName}</strong>
      <small>{note&&<span className="finder-where">{note}</span>} <span className="finder-lines">{p.entries.length>1?'Entries':'Entry'} {p.entries.map(e=>e.id).join(', ')}</span></small>
     </button>;
    }):entries.map(e=>{
     const match=q&&!number?e.candidates.find(c=>matchingPlaces.some(p=>p.id===c.placeId)):undefined;
     const candidate=defaultCandidate(e.candidates,region==="models"?e.candidates.find(c=>eligible(e.id,c.placeId))?.placeId:match?.placeId ?? place);
     const target=candidate?byPlace[candidate.placeId]:undefined;
     return <button key={e.id} className="finder-entry" aria-current={here&&e.id===entry?'true':undefined} onClick={()=>select({entryId:e.id,placeId:candidate?.placeId,mode:active==='map'?'2d':'scroll'})}>
      <span className="finder-number">{e.id}</span>
      <strong>{e.title}</strong>
      <small><span className="finder-lines">{e.lines}</span> <span className="finder-where">{target?.shortName??'Location unresolved'}</span></small>
     </button>;
    })}
    {!count&&<div className="finder-empty"><p>No matching {sites?'places':'entries'}.</p><button className="at-link" onClick={()=>{setQuery('');setRegion('all');input.current?.focus();}}>Clear search and filters</button></div>}
   </nav>
  </div>
 </dialog>;
}
