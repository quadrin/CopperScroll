"use client";
import SiloamNavigation from "./atlas-siloam-navigation";
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ChevronDown, ChevronLeft, ChevronRight, X } from "lucide-react";
import AtlasMap from "./atlas-map";
import AtlasSiteNav, { type SearchTarget } from "./atlas-site-nav";
import ContextSheet from './atlas-context-sheet';
import {contextHash,type InspectionView} from './atlas-context-routes';
import data from "./atlas-data.json";
import { explorerFromHash, explorerHash, initialExplorer, archaeologyForPlace, plansForPlace, sitePlans, type ExplorerState, type Camera } from "./atlas-explorer-model";
import type { Entry, Place } from "./atlas-types";
import "./atlas-revamp.css";
import "./atlas-unified.css";
import "./atlas-clean.css";
import "./atlas-map-cartography.css";
const entries = data.entries as Entry[];
const places = data.places as Place[];
const visibleIds = places.map(p=>p.id);
const byPlace = Object.fromEntries(places.map(p=>[p.id,p]));
const primaryPlace = (id:string)=>entries.find(e=>e.id===id)?.candidates[0]?.placeId??null;
const Workbench = lazy(()=>import("./atlas-workbench"));
type HistoryState = ExplorerState & { enlarged?: boolean };

// Keep the full site-plan route validator with the atlas chunk. The illustrated
// homepage needs neither the plan catalogue nor the map renderer to open.
export function AtlasRoute({hash}:{hash:string}){
 const route=explorerFromHash(hash,primaryPlace);
 const legacyDossier=route?.mode==='dossier'&&!route.workbench;
 const entryId=route?.entryId;
 const routePlace=route?.placeId;
 const routeInspection=route?.inspection,routeRecord=route?.recordId;
 const explicitPlace=new URLSearchParams(hash.split('?')[1]??'').has('place');
 useEffect(()=>{
  if(!legacyDossier||!entryId)return;
  const saved=window.history.state?.atlas;
  const placeId=explicitPlace?routePlace:(saved?.entryId===entryId&&saved.mode==='dossier'&&byPlace[saved.placeId]?saved.placeId:routePlace??primaryPlace(entryId));
  window.location.replace(contextHash(entryId,routeInspection??'dossier',placeId,routeRecord));
 },[legacyDossier,entryId,routePlace,explicitPlace,routeInspection,routeRecord]);
 if(legacyDossier)return <main className="atlas-startup" aria-live="polite">Opening site evidence…</main>;
 if(!route)return <main><AtlasSiteNav entry="25" active="map"/><section className="atlas-route-error"><h1>This atlas view is unavailable.</h1><p>The link does not match an entry, site plan or saved view. Choose a section above to continue.</p><a href="#entry-21/2d">Open map</a><a href="#entry-25/scroll">Open scroll</a></section></main>;
 return <Atlas/>;
}

export default function Atlas(){
 const [state,setState] = useState<HistoryState>(()=>{if(typeof window==="undefined")return initialExplorer;const saved=window.history.state?.atlas;if(saved&&window.history.state.atlasVersion!==2&&["2d","3d"].includes(saved.mode))return archaeologyForPlace(saved.entryId,saved.placeId);return saved&&explorerHash(saved)===location.hash?saved:explorerFromHash(location.hash,primaryPlace)??initialExplorer});
 const current=useRef(state);
 const [depth,setDepth]=useState(()=>typeof window!=="undefined"&&window.history.state?.atlasVersion===2&&explorerHash(state)===location.hash?window.history.state.atlasDepth??0:0);
 const [mapRestore,setMapRestore]=useState<{camera?:Camera;nonce:number}>(()=>({camera:state.camera,nonce:0}));
 const [focusNonce,setFocusNonce]=useState(0);
 const [contextOpen,setContextOpen]=useState(false);
 const contextToggle=useRef<HTMLButtonElement>(null);
 useEffect(()=>{if(!contextOpen)return;const close=(e:PointerEvent)=>{if(!contextToggle.current?.closest(".atlas-explorer-bar")?.contains(e.target as Node))setContextOpen(false)};document.addEventListener("pointerdown",close);return()=>document.removeEventListener("pointerdown",close)},[contextOpen]);
 useEffect(()=>{function escape(event:KeyboardEvent){if(event.key!=="Escape"||!contextOpen)return;setContextOpen(false);contextToggle.current?.focus();}window.addEventListener("keydown",escape);return()=>window.removeEventListener("keydown",escape)},[contextOpen]);
 const entry=entries.find(e=>e.id===state.entryId)??entries[0];
 const place=state.placeId?byPlace[state.placeId]??null:null;
 const plan=sitePlans.find(p=>p.id===state.planId)??plansForPlace(state.placeId)[0];

 const saveSnapshot=useCallback((patch:Partial<HistoryState>)=>{
  current.current={...current.current,...patch};
  const h=window.history.state;
  if(h?.atlas)window.history.replaceState({...h,atlas:current.current,atlasVersion:2},"",location.href);
 },[]);
 const navigate=useCallback((patch:Partial<HistoryState>,replace=false)=>{
  const prev=current.current;
  const next={...prev,...patch};
  if(explorerHash(next)===explorerHash(prev)&&JSON.stringify(next)===JSON.stringify(prev))return;
  const h=window.history.state;
  window.history.replaceState({...h,atlas:prev,atlasDepth:h?.atlasDepth??0,atlasVersion:2},"",location.href);
  const nextDepth=replace?h?.atlasDepth??0:(h?.atlasDepth??0)+1;
  window.history[replace?"replaceState":"pushState"]({atlas:next,atlasDepth:nextDepth,atlasVersion:2},"",explorerHash(next));
  current.current=next;setState(next);setDepth(nextDepth);setContextOpen(false);
  if(next.entryId!==prev.entryId||next.placeId!==prev.placeId)setFocusNonce(n=>n+1);
  if(next.mode!==prev.mode||next.scrollPhoto!==prev.scrollPhoto||next.scroll3d!==prev.scroll3d)window.dispatchEvent(new Event("atlas:modechange"));
 },[]);
 useEffect(()=>{
  const existing=window.history.state;
  if(!existing?.atlas||existing.atlasVersion!==2||explorerHash(existing.atlas)!==location.hash)window.history.replaceState({atlas:current.current,atlasDepth:0,atlasVersion:2},"",explorerHash(current.current));
  function restore(){
   const h=window.history.state;
   const restored=h?.atlas&&explorerHash(h.atlas)===location.hash?h.atlas:explorerFromHash(location.hash,primaryPlace);
   if(!restored)return;
   if(!h?.atlas)window.history.replaceState({atlas:restored,atlasDepth:0,atlasVersion:2},"",location.href);
   current.current=restored;setState(restored);setDepth(h?.atlasDepth??0);setMapRestore(old=>({camera:restored.camera,nonce:old.nonce+1}));setContextOpen(false);
  }
  window.addEventListener("popstate",restore);window.addEventListener("hashchange",restore);
  return()=>{window.removeEventListener("popstate",restore);window.removeEventListener("hashchange",restore)};
 },[]);
 function back(){
  if((window.history.state?.atlasDepth??0)>0)window.history.back();
  else if(state.enlarged)navigate({enlarged:false},true);
  else if(state.siteView==="photo")navigate({siteView:"plan",highlightId:null},true);
  else if(state.featureId)navigate({featureId:null},true);
  else {navigate({mode:"2d",workbench:null,featureId:null},true);window.dispatchEvent(new Event("atlas:overview"));}
 }
 function changeMode(mode:string){navigate({mode,workbench:null,scrollPhoto:false,scroll3d:false,explicitPlace:mode==='scroll'?!!current.current.placeId:current.current.explicitPlace,inspection:null,recordId:null,enlarged:false})}
 function inspect(view:InspectionView,record?:string){
  const mode=state.mode==='scroll'&&['compare','assessment','dossier'].includes(view)?'2d':state.mode;
  navigate({mode,workbench:null,inspection:view,recordId:record??(view==='impact'?state.recordId:null),scrollPhoto:mode==='scroll'?state.scrollPhoto:false,scroll3d:mode==='scroll'?state.scroll3d:false});
 }
 // Search is also available over the photo, model, sources and workbench.
 // Start a clean selection there, preserving the previous view in history.
 function openResult({entryId,placeId,mode}:SearchTarget){
  const site=placeId??primaryPlace(entryId);
  navigate({
   ...initialExplorer,entryId,placeId:site,explicitPlace:!!placeId,mode,
   planId:mode==='2d'?plansForPlace(site)[0]?.id??null:null,
   inspection:null,scroll3d:false,scrollColumn:undefined,highlightId:null,
   siloamReading:undefined,siloamSubject:undefined,representation:undefined,
   enlarged:false,viewport:undefined,photoViewport:undefined,modelCamera:undefined,
  });
  if(mode==='scroll')window.dispatchEvent(new Event("atlas:modechange"));
 }
 function chooseEntry(id:string,placeId?:string){
  const e=entries.find(e=>e.id===id);if(!e)return;
  const focused=placeId??e.candidates[0]?.placeId??null;
  navigate({entryId:id,placeId:focused,mode:["2d","3d","scroll","landscape","dossier","ground","scene"].includes(state.mode)?state.mode:"site",workbench:null,planId:state.mode==="scroll"?null:plansForPlace(focused)[0]?.id??null,featureId:null,highlightId:null,recordId:null,inspection:state.inspection==='record'||state.inspection==='impact'?null:state.inspection,viewport:undefined,photoViewport:undefined,modelCamera:undefined,representation:"model",enlarged:false});
 }
 function choosePlace(id:string){const linked=entry.candidates.some(c=>c.placeId===id)?entry:entries.find(e=>e.candidates.some(c=>c.placeId===id));if(linked)chooseEntry(linked.id,id);}
 function exploreCandidate(id=state.placeId){const p=plansForPlace(id)[0];navigate({placeId:id,mode:"2d",planId:p?.id??null,featureId:null,highlightId:null,recordId:null,inspection:state.inspection==='record'||state.inspection==='impact'?null:state.inspection,viewport:undefined,photoViewport:undefined,modelCamera:undefined,representation:"model",siteView:"plan",workbench:null,enlarged:false});setFocusNonce(n=>n+1)}
 function selectScrollEntry(id:string){const e=entries.find(e=>e.id===id);if(!e)return;const same=e.candidates.some(c=>c.placeId===state.placeId);navigate({entryId:id,scrollColumn:undefined,inspection:null,recordId:null,...(same?{}:{placeId:primaryPlace(id),planId:null,featureId:null,highlightId:null})});}
 function read(id=entry.id){navigate({entryId:id,mode:"scroll",workbench:null,scrollPhoto:false,scroll3d:false,scrollColumn:undefined,explicitPlace:!!state.placeId,inspection:null,recordId:null,enlarged:false})}
 useEffect(()=>{
  const context=(document as Document & {modelContext?:{registerTool:(t:unknown,o:{signal:AbortSignal})=>void|Promise<void>}}).modelContext;
  if(!context?.registerTool)return;const controller=new AbortController();
  try{void Promise.resolve(context.registerTool({name:"navigate_scroll_entry",title:"Explore a Copper Scroll entry",description:"Select an entry and its candidate sites.",inputSchema:{type:"object",properties:{entryId:{type:"string",enum:entries.map(e=>e.id)}},required:["entryId"],additionalProperties:false},execute:async(input:{entryId:string})=>{const e=entries.find(e=>e.id===input.entryId);if(!e)throw Error("Unknown entry");navigate({entryId:e.id,placeId:primaryPlace(e.id),mode:"site",workbench:null,planId:plansForPlace(primaryPlace(e.id))[0]?.id??null,featureId:null});return {entryId:e.id,title:e.title};}},{signal:controller.signal})).catch(()=>{});}catch{}return()=>controller.abort();
 },[navigate]);
 const position=entries.indexOf(entry);
 const canBack=depth>0||!["2d","3d"].includes(state.mode)||!!state.featureId||!!state.workbench;
 return <SiloamNavigation state={state} navigate={navigate}><main className="atlas-shell unified-atlas" data-mode={state.mode}>
  <a className="skip-link" href="#explore-surface" onClick={event=>{event.preventDefault();document.getElementById("explore-surface")?.focus();}}>Skip to exploration</a>
  <AtlasSiteNav entry={entry.id} active={['scroll','scene'].includes(state.mode)?'scroll':'map'} record={state.recordId} place={state.placeId} onSelect={openResult}/>
  {state.mode!=="scroll"&&<div className="atlas-explorer-bar" aria-label="Current passage and place">
   <button className="atlas-back" aria-label="Back within atlas" disabled={!canBack} onClick={back}><ArrowLeft size={16}/><span>Back</span></button>
   <button ref={contextToggle} className="atlas-context-toggle" aria-label="Change passage, candidate or site plan" aria-expanded={contextOpen} aria-controls="atlas-context-panel" onClick={()=>setContextOpen(v=>!v)}><span><strong>Entry {entry.id} · {entry.title}</strong><small>{place?.shortName??'Location unresolved'}{plan?' · '+plan.label:''}</small></span><ChevronDown size={18}/></button>
   <div className="atlas-entry-steps">
    <button aria-label="Previous entry" disabled={!position} onClick={()=>chooseEntry(entries[position-1].id)}><ChevronLeft size={18}/></button>
    <button aria-label="Next entry" disabled={position===entries.length-1} onClick={()=>chooseEntry(entries[position+1].id)}><ChevronRight size={18}/></button>
   </div>
   <div id="atlas-context-panel" className="atlas-context-panel" data-expanded={contextOpen}>
    <div className="atlas-context-panel-head"><strong>Passage and place</strong><button aria-label="Close passage and place" onClick={()=>{setContextOpen(false);contextToggle.current?.focus()}}><X size={18}/></button></div>
   <label className="atlas-entry-picker">Passage<select aria-label="Selected passage" value={entry.id} onChange={e=>chooseEntry(e.target.value)}>{entries.map(e=><option key={e.id} value={e.id}>{e.id} · {e.title}</option>)}</select></label>
   <label>Candidate<select aria-label="Selected candidate" value={state.placeId??''} disabled={!entry.candidates.length} onChange={e=>chooseEntry(entry.id,e.target.value)}>{!entry.candidates.length&&<option value="">Location unresolved</option>}{place&&!entry.candidates.some(c=>c.placeId===place.id)&&<option value={place.id}>Context · {place.shortName}</option>}{entry.candidates.map(c=><option key={c.placeId} value={c.placeId}>{byPlace[c.placeId].shortName}</option>)}</select></label>
   <label className="atlas-plan-picker">Site plans<select aria-label="Browse all site plans" value={plan?.id??''} onChange={e=>{const chosen=sitePlans.find(p=>p.id===e.target.value);if(!chosen)return;const id=chosen.placeIds[0],linked=entry.candidates.some(c=>c.placeId===id)?entry:entries.find(e=>e.candidates.some(c=>c.placeId===id));if(linked)navigate({...archaeologyForPlace(linked.id,id),planId:chosen.id,representation:'model',modelCamera:undefined,viewport:undefined,photoViewport:undefined});}}><option value="">Choose a source plan…</option>{sitePlans.map(p=><option key={p.id} value={p.id}>{p.label}</option>)}</select></label>

   </div>
  </div>}
  <div id="explore-surface" tabIndex={-1} className="unified-surface">
   {state.workbench?<Suspense fallback={<p>Opening research tools…</p>}><Workbench moduleId={state.workbench} onModule={id=>navigate({workbench:id})} onClose={back}/></Suspense>:<>
    <AtlasMap representation={state.representation} planId={plan?.id} featureId={state.featureId} onFeature={id=>navigate({featureId:id})} onPlan={id=>navigate({planId:id,featureId:null})} entry={entry} places={places} entries={entries} focusId={state.placeId} focusNonce={focusNonce} visibleIds={visibleIds} mode={state.mode} onMode={changeMode} onPlace={choosePlace} onEntry={selectScrollEntry} mobileView="map" onText={()=>read()}
     onExploreSite={()=>exploreCandidate()} onCamera={camera=>saveSnapshot({camera})} restoreCamera={mapRestore.camera} restoreNonce={mapRestore.nonce}
     onRecord={id=>inspect('record',id)} recordId={state.recordId}
     inspection={state.inspection} onInspect={inspect}
     scrollPhoto={state.scrollPhoto} scrollColumn={state.scrollColumn} onScrollColumn={column=>navigate({scrollColumn:column})} onScrollPhoto={(show,id)=>navigate({scrollPhoto:show,scroll3d:false,entryId:id??entry.id})} scroll3d={state.scroll3d} onScroll3d={show=>navigate({scroll3d:show,scrollPhoto:false})}/>


   </>}
   {state.inspection&&<ContextSheet entryId={entry.id} entryTitle={entry.title} placeId={state.placeId} placeName={place?.shortName} view={state.inspection} record={state.recordId} onView={view=>inspect(view)} onRecord={key=>inspect('record',key)} onClose={()=>navigate({inspection:null,recordId:null})}/>}
  </div>
 </main></SiloamNavigation>;
}
