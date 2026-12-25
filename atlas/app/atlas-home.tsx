"use client";
import {lazy,Suspense,useEffect,useState,type ReactNode} from 'react';
import {isKBRoute} from './atlas-kb-model';
import {installPageLoading} from './atlas-page-loading.js';
import './atlas-page-loading.css';
import {parseAtlasHash} from './atlas-navigation';
import AtlasSiteNav,{FIELD_NOTES,PROTECTED_BUILD} from './atlas-site-nav';
import Boundary,{Reload} from './atlas-boundary';
const Atlas=lazy(()=>import('./atlas').then(module=>({default:module.AtlasRoute})));
const Research=lazy(()=>import('./atlas-research-route').then(module=>({default:module.AtlasRoute})));
const LegacyEvidence=lazy(()=>import('./atlas-legacy-evidence'));
const Landing=lazy(()=>import('./atlas-landing'));
// The introduction is the film. The film is published with the public site only, so the sign-in site keeps the drawn story.
const Introduction=lazy(()=>PROTECTED_BUILD?import('./atlas-introduction'):import('./atlas-film'));
const FieldNotes=lazy(()=>import('./atlas-field-notes'));
const Changelog=lazy(()=>import('./atlas-changelog'));
const isHome=(hash:string)=>!hash||hash==='#'||hash==='#home';
// The header stays while a page's code arrives, and already marks the page it leads to.
function Opening({hash,failed,children='Opening the atlas…'}:{hash:string;failed?:boolean;children?:ReactNode}){
 const route=parseAtlasHash(hash.startsWith('#workbench')?hash:hash.split('?')[0]);
 const active=isHome(hash)?'home':hash==='#what-is-the-copper-scroll'?'introduction':hash==='#changelog'||hash==='#field-notes'?'notes'
  :route?.mode==='scroll'||route?.mode==='scene'?'scroll':'map';
 return <div className={'atlas-opening'+(active==='home'?' on-copper':'')}>
  <AtlasSiteNav entry={route?.entryId??'25'} active={active} opening/>
  <main className="atlas-startup" role={failed?'alert':undefined} aria-live="polite">{children}</main>
 </div>;
}
export default function AtlasHome(){
 // The loading slip is an extra. If it cannot start, the pages still open.
 useEffect(()=>{try{return installPageLoading();}catch{}},[]);
 // The tabs rustle like paper on every page. The sound outlives the header that was pressed.
 useEffect(()=>{
  let gone=false,stop:(()=>void)|undefined;
  void import('./atlas-tab-sound').then(({mountTabSound})=>{if(!gone)stop=mountTabSound();}).catch(()=>{});
  return()=>{gone=true;stop?.();};
 },[]);
 const [hash,setHash]=useState<string|null>(null);
 useEffect(()=>{const restore=()=>setHash(location.hash);restore();window.addEventListener('hashchange',restore);window.addEventListener('popstate',restore);return()=>{window.removeEventListener('hashchange',restore);window.removeEventListener('popstate',restore)};},[]);
 // The workbench bundle carries its own older copy of the map. Leaving the
 // workbench changes the address without an event, so watch for it and hand
 // the address to the current map.
 useEffect(()=>{
  if(!hash?.startsWith('#workbench/'))return;
  const {pushState,replaceState}=window.history;
  const watch=(method:typeof pushState):typeof pushState=>function(...args){method.apply(window.history,args);if(!location.hash.startsWith('#workbench/'))setHash(location.hash);};
  window.history.pushState=watch(pushState);window.history.replaceState=watch(replaceState);
  return()=>{window.history.pushState=pushState;window.history.replaceState=replaceState;};
 },[hash]);
 // On the public site, #field-notes opens the access-controlled version (sign-in required).
 useEffect(()=>{if(hash==='#field-notes'&&FIELD_NOTES!=='#field-notes')location.replace(FIELD_NOTES);},[hash]);
 if(hash===null)return <main className="atlas-startup" aria-live="polite">Opening the atlas…</main>;
 return <Boundary at={hash} fallback={<Opening hash={hash} failed><Reload>This page could not load.</Reload></Opening>}>
  <Suspense fallback={<Opening hash={hash}/>}>{hash==='#what-is-the-copper-scroll'?<Introduction/>:hash==='#field-notes'?(FIELD_NOTES==='#field-notes'?<FieldNotes/>:<Opening hash={hash}>Opening the field notes on the access-controlled site…</Opening>):hash==='#changelog'?<Changelog/>:isHome(hash)?<Landing/>:isKBRoute(hash)?<LegacyEvidence hash={hash}/>:hash.startsWith('#workbench/')?<Research hash={hash}/>:<Atlas hash={hash}/>}</Suspense>
 </Boundary>;
}
