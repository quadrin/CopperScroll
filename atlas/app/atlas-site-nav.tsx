"use client";
import options from "./atlas-view-options.json";
import {lazy, Suspense, useEffect, useRef, useState} from 'react';
import {ArrowUpRight, ChevronDown, Menu, Search} from 'lucide-react';
import {useSiloamNavigation} from "./atlas-siloam-navigation";
import {entryHash} from './atlas-navigation';
import {contextHash,inspectionLabels,isInspectionView,type InspectionView} from './atlas-context-routes';
import Boundary,{Reload} from './atlas-boundary';
import './atlas-type.css';
import './atlas-system.css';
import './atlas-site-nav.css';

const AtlasFinder=lazy(()=>import('./atlas-finder'));
const env=(import.meta.env as unknown as Record<string,string|undefined>|undefined)??{};
// Field notes live on the access-controlled site (Cloudflare Pages behind Cloudflare Access). The public build links there.
export const PROTECTED_BUILD=env.VITE_PROTECTED_BUILD==='1';
export const PHOTO_SITE=env.VITE_WSRP_PHOTO_SITE||'https://copper-scroll-photos.pages.dev/';
// The film lives only on the public site.
export const FILM=PROTECTED_BUILD?'https://quadrin.github.io/CopperScroll/atlas-site/film/':(env.BASE_URL??'/')+'film/';
export const FIELD_NOTES=PROTECTED_BUILD?'#field-notes':PHOTO_SITE+'#field-notes';
export type AtlasSection='home'|'map'|'scroll'|'introduction'|'notes';
export function sectionRoutes(entry:string,place?:string|null){const query=place?'?'+new URLSearchParams({place}).toString():'';return {introduction:'#what-is-the-copper-scroll',map:entryHash(entry,'2d')+query,scroll:entryHash(entry,'scroll')+query,compare:contextHash(entry,'compare',place),notes:FIELD_NOTES};}

export type SearchTarget = { entryId:string; placeId?:string; mode:'2d'|'scroll' };
type FinderProps = {
 active?:AtlasSection; entry?:string; place?:string|null;
 onSelect?:(target:SearchTarget)=>void;
};
// While a page's code still arrives, the header stands alone. What the reader
// opens in it stays open in the header that the page brings.
const early={search:false,menu:false};
function SearchButton({opening,...props}:FinderProps&{opening?:boolean}){
 const [open,setOpen]=useState(()=>!opening&&early.search);
 const trigger=useRef<HTMLButtonElement>(null);
 useEffect(()=>{early.search=!!opening&&open;},[open]);
 useEffect(()=>{
  const shortcut=(event:KeyboardEvent)=>{
   if(event.defaultPrevented || event.repeat || event.isComposing || event.altKey || event.shiftKey)return;
   if(event.key!=='/' && !(event.key.toLowerCase()==='k' && (event.ctrlKey || event.metaKey)))return;
   if((event.target as Element)?.closest?.('input,textarea,select,[contenteditable]') || document.querySelector('dialog[open],[aria-modal="true"],[data-walking="true"]'))return;
   event.preventDefault();
   trigger.current?.focus();
   setOpen(true);
  };
  document.addEventListener('keydown',shortcut);
  return ()=>document.removeEventListener('keydown',shortcut);
 },[]);
 return <>
  <button type="button" ref={trigger} className="atlas-search-trigger"
   aria-label="Search entries and places" aria-keyshortcuts="/ Control+k Meta+k"
   aria-haspopup="dialog" onClick={()=>setOpen(true)}>
   <Search aria-hidden size={20}/><span>Search</span><kbd aria-hidden>/</kbd>
  </button>
  {open&&<Boundary fallback={<p className="atlas-search-failed" role="alert"><Reload>Search could not load.</Reload></p>}>
   <Suspense fallback={<span role="status" className="sr-only">Opening search…</span>}>
    <AtlasFinder {...props} onClose={()=>setOpen(false)}/>
   </Suspense>
  </Boundary>}
 </>;
}

// Each page brings its own header, and with the old one goes the link that was
// followed. Readers who use the keyboard go on from the link of the page they reached.
let byKey=false;
if(typeof document!=='undefined'){
 document.addEventListener('keydown',()=>{byKey=true;},true);
 document.addEventListener('pointerdown',()=>{byKey=false;},true);
}

export default function AtlasSiteNav({entry,active,record,place,onSelect,opening,missing}:FinderProps & {
 entry:string;active:AtlasSection;record?:string|null;opening?:boolean;missing?:boolean;
}){
 const siloam=useSiloamNavigation();
 const routes=sectionRoutes(entry,place),menu=useRef<HTMLDetailsElement>(null),bar=useRef<HTMLElement>(null);
 useEffect(()=>{
  if(!opening&&early.menu&&menu.current){
   menu.current.open=true;
   if(byKey)menu.current.querySelector('summary')?.focus({preventScroll:true});
  }
  early.menu=false;
 },[]);
 useEffect(()=>{
  // The story takes the arrow keys from its page, so the focus stays there.
  if(!byKey||active==='introduction'||document.activeElement!==document.body)return;
  const links=bar.current?.querySelectorAll<HTMLElement>(active==='home'?'.atlas-site-brand':'[aria-current]')??[];
  [...links].find(link=>link.getClientRects().length)?.focus({preventScroll:true});
 },[]);
 useEffect(()=>{
  const close=(event:Event)=>{if(menu.current&&!menu.current.contains(event.target as Node))menu.current.open=false;};
  const escape=(event:KeyboardEvent)=>{if(event.key==='Escape'&&menu.current?.open){event.preventDefault();menu.current.open=false;menu.current.querySelector('summary')?.focus();}};
  document.addEventListener('pointerdown',close);document.addEventListener('focusin',close);document.addEventListener('keydown',escape);
  return()=>{document.removeEventListener('pointerdown',close);document.removeEventListener('focusin',close);document.removeEventListener('keydown',escape);};
 },[]);
 // One place is marked at a time. An open research tool is that place, whichever section it lies over.
 const hash=typeof location==='undefined'?'':location.hash;
 const tool=hash==='#changelog'?'changelog':hash.startsWith('#workbench')?'workbench':new URLSearchParams(hash.split('?')[1]).get('inspect');
 const section=missing||tool&&tool!=='compare'?null:active;
 const here=(is:boolean)=>is?'page' as const:undefined;
 // The window is named after the view, so tabs and the history can be told apart. The story and the changelog name their own.
 const view=tool==='workbench'?'Feature workbench':isInspectionView(tool)?inspectionLabels[tool]:active==='map'?'Map':'Scroll';
 const title=missing?'View unavailable · Copper Scroll Atlas':active==='home'?'The Copper Scroll Atlas':active==='map'||active==='scroll'?`${view}, entry ${entry} · Copper Scroll Atlas`:null;
 useEffect(()=>{if(title)document.title=title;},[title]);
 // Only isolated previews omit the evidence, workbench and changelog modules.
 const limited='limitedTools' in options&&options.limitedTools===true;
 const tools:[InspectionView,string][]=limited
   ? [['compare','Compare candidates'],['assessment','Candidate assessment'],['sources','Survey evidence and sources']]
   : [['graph','Connection graph'],['tests','Saved tests'],['impact','Change impact'],['sources','Source catalogue'],['names','Names & attestations']];
 const intro=<a className="atlas-intro-link" href={routes.introduction} aria-current={here(section==='introduction')}>What is the Copper Scroll?</a>;
 // The same introduction as a film, a page of its own beside the Atlas.
 const film=<a className="atlas-film-link" href={FILM}>Watch the film</a>;
 const notes=<a className="atlas-notes-link" href={routes.notes} aria-current={here(section==='notes')}
  title={routes.notes.startsWith('#')?undefined:'Field notes require sign-in'}>Field notes{!routes.notes.startsWith('#')&&<ArrowUpRight aria-hidden size={15}/>}</a>;
 return <header ref={bar} className={'atlas-site-nav'+(active==='home'?' landing-header':'')}>
  <a className="atlas-site-brand" href="#home" aria-label="Copper Scroll home">
   {/* The scroll seen from its end. */}
   <svg viewBox="0 0 34 32" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" aria-hidden>
    <path d="M16 16a2.5 2.5 0 0 1 5 0a5 5 0 0 1-10 0a7.5 7.5 0 0 1 15 0a10 10 0 0 1-20 0A12.5 12.5 0 0 1 18.5 3.5H32"/>
   </svg>
   <span>Copper Scroll <span>Atlas</span></span>
  </a>
  <nav aria-label="Atlas sections">
   {intro}{section==='introduction'&&film}
   {(['map','scroll'] as const).map(id=><a key={id} href={siloam?.reading ? (id==='map' ? siloam.mapHref : siloam.scrollHref) : id==='scroll'&&active==='home' ? entryHash('1','scroll') : routes[id]} onClick={event=>{if(!siloam?.reading || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button!==0)return;event.preventDefault();if(id==='map')siloam.inspect();else siloam.read();}} aria-current={here(section===id)}>{id==='map'?'Map':'Scroll'}</a>)}
   {notes}
  </nav>
  <details ref={menu} className="atlas-research-menu" onToggle={event=>{early.menu=!!opening&&event.currentTarget.open;}}>
   <summary aria-label="Menu and research tools" aria-current={tool&&tool!=='compare'?'true':undefined}><Menu size={24} aria-hidden/><span>Research tools</span><ChevronDown size={16} aria-hidden/></summary>
   <div onClick={event=>{if(menu.current&&(event.target as Element).closest('a'))menu.current.open=false;}}>
    <div className="atlas-menu-pages">{intro}{film}{notes}<strong>Research tools</strong></div>
    {tools.map(([view,label])=><a key={view} href={contextHash(entry,view,place,view==='impact'?record:null,view==='names'?'scroll':active==='scroll'?'scroll':'2d')} aria-current={here(tool===view)}>{label}</a>)}
    {!limited&&<a href={'#workbench/relationships?entry='+entry} aria-current={here(tool==='workbench')}>Feature workbench</a>}
    {!limited&&<a href="#changelog" aria-current={here(tool==='changelog')}>Changelog</a>}
   </div>
  </details>
  <SearchButton active={active} entry={entry} place={place} onSelect={onSelect} opening={opening}/>
 </header>;
}
