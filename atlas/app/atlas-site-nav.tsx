"use client";
import options from "./atlas-view-options.json";
import {lazy, Suspense, useEffect, useRef, useState, type CSSProperties} from 'react';
import {X} from 'lucide-react';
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
// Search opens from the menu, and on every page with / or Ctrl K. The sheet stands
// outside the menu, which is folded by then. The menu's key has the focus first,
// so it gets it back.
function useSearch({opening,front,...props}:FinderProps&{opening?:boolean;front:()=>void}){
 const [open,setOpen]=useState(()=>!opening&&early.search);
 const show=()=>{front();setOpen(true);};
 useEffect(()=>{early.search=!!opening&&open;},[open]);
 useEffect(()=>{
  const shortcut=(event:KeyboardEvent)=>{
   if(event.defaultPrevented || event.repeat || event.isComposing || event.altKey || event.shiftKey)return;
   if(event.key!=='/' && !(event.key.toLowerCase()==='k' && (event.ctrlKey || event.metaKey)))return;
   if((event.target as Element)?.closest?.('input,textarea,select,[contenteditable]') || document.querySelector('dialog[open],[aria-modal="true"],[data-walking="true"]'))return;
   event.preventDefault();
   show();
  };
  document.addEventListener('keydown',shortcut);
  return ()=>document.removeEventListener('keydown',shortcut);
 },[]);
 const sheet=open&&<Boundary fallback={<p className="atlas-search-failed" role="alert"><Reload>Search could not load.</Reload></p>}>
  <Suspense fallback={<span role="status" className="sr-only">Opening search…</span>}>
   <AtlasFinder {...props} onClose={()=>setOpen(false)}/>
  </Suspense>
 </Boundary>;
 return {show,sheet};
}

// The scroll seen from its end.
const Roll=()=><svg viewBox="0 0 34 32" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" aria-hidden>
 <path d="M16 16a2.5 2.5 0 0 1 5 0a5 5 0 0 1-10 0a7.5 7.5 0 0 1 15 0a10 10 0 0 1-20 0A12.5 12.5 0 0 1 18.5 3.5H32"/>
</svg>;
// The folded corner names the page, and is as wide as the name.
const tabs={home:['Menu','10.6rem'],introduction:['What is it?','13.9rem'],map:['Map','9.4rem'],scroll:['Scroll','10.7rem'],notes:['Field notes','14.3rem'],tool:['Research','12.6rem'],missing:['Menu','10.6rem']} as const;
// When the open sheet was last folded. The header of the next page goes on from there.
let folded=-Infinity;

// Each page brings its own header, and with the old one goes the link that was
// followed. Readers who use the keyboard go on from the corner that names the page they reached.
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
  bar.current?.querySelector<HTMLElement>(active==='home'?'.atlas-site-brand':'summary')?.focus({preventScroll:true});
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
 const [label,width]=tabs[missing?'missing':tool&&tool!=='compare'?'tool':active];
 const [listed,setListed]=useState(false);
 const [since]=useState(()=>typeof performance==='undefined'?Infinity:performance.now()-folded);
 const search=useSearch({active,entry,place,onSelect,opening,front:()=>{
  if(menu.current)menu.current.open=false;
  menu.current?.querySelector('summary')?.focus({preventScroll:true});
 }});
 return <header ref={bar} className={'atlas-site-nav'+(active==='home'?' landing-header':'')} style={{'--tab-rem':width} as CSSProperties}
  data-over={missing||opening&&active!=='home'?undefined:active==='introduction'?PROTECTED_BUILD?undefined:'film':active==='home'||active==='map'?active:undefined}>
  <a className="atlas-site-brand" href="#home" aria-label="Copper Scroll home">
   <Roll/>
   <span>Copper Scroll <span>Atlas</span></span>
  </a>
  <details ref={menu} className="atlas-research-menu" onToggle={event=>{
   const {open}=event.currentTarget;
   early.menu=!!opening&&open;
   if(!open)setListed(false);
  }}>
   <summary aria-label="Menu and research tools" aria-current={tool&&tool!=='compare'?'true':undefined}><span>{label}</span><Roll/><X className="atlas-menu-close" size={30} aria-hidden/></summary>
   <div data-tools={listed?'':undefined} onClick={event=>{if(menu.current&&(event.target as Element).closest('a')){folded=performance.now();menu.current.open=false;}}}>
    <nav aria-label="Atlas sections">
     <a className="atlas-intro-link" href={routes.introduction} title="What is the Copper Scroll?" aria-current={here(section==='introduction')}>What is it?</a>
     {(['map','scroll'] as const).map(id=><a key={id} href={siloam?.reading ? (id==='map' ? siloam.mapHref : siloam.scrollHref) : id==='scroll'&&active==='home' ? entryHash('1','scroll') : routes[id]} onClick={event=>{if(!siloam?.reading || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button!==0)return;event.preventDefault();if(id==='map')siloam.inspect();else siloam.read();}} aria-current={here(section===id)}>{id==='map'?'Map':'Scroll'}</a>)}
     <a className="atlas-notes-link" href={routes.notes} aria-current={here(section==='notes')}
      title={routes.notes.startsWith('#')?undefined:'Field notes require sign-in'}>Field notes</a>
    </nav>
    <div className="atlas-menu-big"><button type="button" className="atlas-search-trigger" aria-label="Search entries and places"
     aria-keyshortcuts="/ Control+k Meta+k" aria-haspopup="dialog" onClick={search.show}>Search</button></div>
    <button type="button" className="atlas-tools-key" aria-expanded={listed} onClick={()=>{setListed(true);requestAnimationFrame(()=>menu.current?.querySelector<HTMLElement>('.atlas-menu-tools a')?.focus({preventScroll:true}));}}>Research tools</button>
    <div className="atlas-menu-tools" hidden={!listed}>
     <strong>Research tools</strong>
     {tools.map(([view,label])=><a key={view} href={contextHash(entry,view,place,view==='impact'?record:null,view==='names'?'scroll':active==='scroll'?'scroll':'2d')} aria-current={here(tool===view)}>{label}</a>)}
     {!limited&&<a href={'#workbench/relationships?entry='+entry} aria-current={here(tool==='workbench')}>Feature workbench</a>}
     {!limited&&<a href="#changelog" aria-current={here(tool==='changelog')}>Changelog</a>}
     <button type="button" onClick={()=>{setListed(false);requestAnimationFrame(()=>menu.current?.querySelector<HTMLElement>('.atlas-tools-key')?.focus({preventScroll:true}));}}>Back to the menu</button>
    </div>
   </div>
  </details>
  <i className="atlas-corner" aria-hidden data-folding={since<550?'':undefined} style={since<550?{'--since':`${-Math.round(since)}ms`} as CSSProperties:undefined}/>
  {search.sheet}
 </header>;
}
