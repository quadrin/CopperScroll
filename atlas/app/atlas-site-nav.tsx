"use client";
import options from "./atlas-view-options.json";
import {lazy, Suspense, useEffect, useRef, useState} from 'react';
import {ArrowUpRight, ChevronDown, Menu, Search} from 'lucide-react';
import {useSiloamNavigation} from "./atlas-siloam-navigation";
import {entryHash} from './atlas-navigation';
import {contextHash,type InspectionView} from './atlas-context-routes';
import './atlas-site-nav.css';
import './atlas-mobile.css';
import './atlas-clean.css';

const AtlasFinder=lazy(()=>import('./atlas-finder'));
const env=(import.meta.env as unknown as Record<string,string|undefined>|undefined)??{};
// Field notes live on the access-controlled site (Cloudflare Pages behind Cloudflare Access). The public build links there.
export const PROTECTED_BUILD=env.VITE_PROTECTED_BUILD==='1';
export const PHOTO_SITE=env.VITE_WSRP_PHOTO_SITE??'https://copper-scroll-photos.pages.dev/';
export const FIELD_NOTES=options.reviewed||PROTECTED_BUILD||!PHOTO_SITE?'#field-notes':PHOTO_SITE+'#field-notes';
export type AtlasSection='home'|'map'|'scroll'|'introduction'|'notes';
export function sectionRoutes(entry:string,place?:string|null){const query=place?'?'+new URLSearchParams({place}).toString():'';return {introduction:'#what-is-the-copper-scroll',map:entryHash(entry,'2d')+query,scroll:entryHash(entry,'scroll')+query,compare:contextHash(entry,'compare',place),notes:FIELD_NOTES};}

export type SearchTarget = { entryId:string; placeId?:string; mode:'2d'|'scroll' };
type FinderProps = {
 active?:AtlasSection; entry?:string; place?:string|null;
 onSelect?:(target:SearchTarget)=>void;
};
function SearchButton(props:FinderProps){
 const [open,setOpen]=useState(false);
 const trigger=useRef<HTMLButtonElement>(null);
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
   <Search aria-hidden size={20}/><span>{props.active==='map'?'Find entry or place':'Search'}</span><kbd>/</kbd>
  </button>
  {open&&<Suspense fallback={<span role="status" className="sr-only">Opening search…</span>}>
   <AtlasFinder {...props} onClose={()=>setOpen(false)}/>
  </Suspense>}
 </>;
}

export default function AtlasSiteNav({entry,active,record,place,onSelect}:FinderProps & {
 entry:string;active:AtlasSection;record?:string|null;
}){
 const siloam=useSiloamNavigation();
 const routes=sectionRoutes(entry,place),menu=useRef<HTMLDetailsElement>(null);
 useEffect(()=>{
  const close=(event:Event)=>{if(menu.current&&!menu.current.contains(event.target as Node))menu.current.open=false;};
  const escape=(event:KeyboardEvent)=>{if(event.key==='Escape'&&menu.current?.open){event.preventDefault();menu.current.open=false;menu.current.querySelector('summary')?.focus();}};
  document.addEventListener('pointerdown',close);document.addEventListener('focusin',close);document.addEventListener('keydown',escape);
  return()=>{document.removeEventListener('pointerdown',close);document.removeEventListener('focusin',close);document.removeEventListener('keydown',escape);};
 },[]);
 const tools:[InspectionView,string][]=options.reviewed
   ? [['compare','Compare candidates'],['assessment','Candidate assessment'],['sources','Survey evidence and sources']]
   : [['graph','Connection graph'],['tests','Saved tests'],['impact','Change impact'],['sources','Source catalogue'],['names','Names & attestations']];
 const compact=active==='map'&&!!onSelect;
 const intro=<a className="atlas-intro-link" href={routes.introduction} aria-current={active==='introduction'?'page':undefined}>What is the Copper Scroll?</a>;
 const notes=options.reviewed?<a className="atlas-notes-link" href={(env.BASE_URL??"/")+"inventory.html"}>Inventory</a>:<a className="atlas-notes-link" href={routes.notes} aria-current={active==='notes'?'page':undefined}
  title={routes.notes.startsWith('#')?undefined:'Field notes require sign-in'}>Field notes{!routes.notes.startsWith('#')&&<ArrowUpRight aria-hidden size={14}/>}</a>;
 return <header className={'atlas-site-nav'+(active==='home'?' landing-header':compact?' flow-header':'')}>
  <a className="atlas-site-brand" href="#home" aria-label="Copper Scroll home">
   <svg viewBox="0 0 42 42" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M12.5 22.5c3.4-1.9 6.5 1.5 5.2 4.6-1.4 3.5-7.5 3.5-9-1.2-2-6.3 5.4-10 10.6-6.7 4 2.6 4.9 9 1.1 13.1-4.8 5.1-13.9 3-16.5-3.5-2-5.1-.2-10.9 4.8-14.1L24 5.3c5-3.1 12.1-.2 14.2 5.3 2.2 5.9-.1 10.9-4.8 13.9l-14.7 9.2"/>
    <path d="m11.2 13.2 14.6-5.1M18.1 15.2l14.4-7.1M23.2 19l12.1-7.2M25 23.3l10.2-6.1"/>
   </svg>
   <span>Copper Scroll <span>Atlas</span></span>
  </a>
  {compact?<SearchButton active={active} entry={entry} place={place} onSelect={onSelect}/>:<nav aria-label="Atlas sections">
   {intro}
   {(['map','scroll'] as const).map(id=><a key={id} href={siloam?.reading ? (id==='map' ? siloam.mapHref : siloam.scrollHref) : id==='scroll'&&active==='home' ? entryHash('1','scroll') : routes[id]} onClick={event=>{if(!siloam?.reading || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button!==0)return;event.preventDefault();if(id==='map')siloam.inspect();else siloam.read();}} aria-current={active===id?'page':undefined}>{id==='map'?'Map':'Scroll'}</a>)}
   {notes}
  </nav>}
  <details ref={menu} className="atlas-research-menu">
   <summary aria-label="Menu and research tools"><Menu size={22} aria-hidden/>{!compact&&<><span>Research tools</span><ChevronDown size={15} aria-hidden/></>}</summary>
   <div onClick={event=>{if(menu.current&&(event.target as Element).closest('a'))menu.current.open=false;}}>
    <div className="atlas-menu-pages">{intro}{notes}<strong>Research tools</strong></div>

    {!compact&&tools.map(([view,label])=><a key={view} href={contextHash(entry,view,place,view==='impact'?record:null,view==='names'?'scroll':active==='scroll'?'scroll':'2d')}>{label}</a>)}
    {!options.reviewed&&<a href={'#workbench/relationships?entry='+entry}>Feature workbench</a>}
    <a href={(env.BASE_URL ?? "/")+"candidate-register.html"}>Candidate register · v102</a>
    {!options.reviewed&&<a href="#changelog">Changelog</a>}
   </div>
  </details>
  {!compact&&<SearchButton active={active} entry={entry} place={place} onSelect={onSelect}/>}
 </header>;
}
