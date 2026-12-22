"use client";
import { defaultCandidate } from "./atlas-selection";
import SiloamNavigation from "./atlas-siloam-navigation";
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import AtlasMap from "./atlas-map";
import AtlasSiteNav, { type SearchTarget } from "./atlas-site-nav";
import ContextSheet from './atlas-context-sheet';
import {contextHash,type InspectionView} from './atlas-context-routes';
import data from "./atlas-data.json";
import { explorerFromHash, explorerHash, initialExplorer, archaeologyForPlace, plansForPlace, sitePlans, type ExplorerState, type Camera } from "./atlas-explorer-model";
import type { Entry, Place } from "./atlas-types";
const entries = data.entries as Entry[];
const places = data.places as Place[];
const visibleIds = places.map(p=>p.id);
const byPlace = Object.fromEntries(places.map(p=>[p.id,p]));
const primaryPlace = (id:string)=>defaultCandidate(entries.find(e=>e.id===id)?.candidates)?.placeId??null;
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
  const placeId=explicitPlace?routePlace:(saved?.entryId===entryId&&saved.mode==='dossier'&&byPlace[saved.placeId]?automaticSelection(saved).placeId:routePlace??primaryPlace(entryId));
  window.location.replace(contextHash(entryId,routeInspection??'dossier',placeId,routeRecord));
 },[legacyDossier,entryId,routePlace,explicitPlace,routeInspection,routeRecord]);
 if(legacyDossier)return <main className="atlas-startup" aria-live="polite">Opening site evidence…</main>;
 if(!route)return <main><AtlasSiteNav entry="25" active="map" missing/><section className="atlas-route-error"><h1>This atlas view is unavailable.</h1><p>The link does not match an entry, site plan or saved view. Choose a section above to continue.</p><a href="#entry-21/2d">Open map</a><a href="#entry-25/scroll">Open scroll</a></section></main>;
 return <Atlas/>;
}

function automaticSelection(state: HistoryState) {
 if (state.explicitPlace || !entries.find(e=>e.id===state.entryId)?.candidates.some(c=>c.placeId===state.placeId && c.status==="eliminated")) return state;
 return {...state,placeId:primaryPlace(state.entryId),planId:null,featureId:null,modelCamera:undefined};
}

export default function Atlas(){
 const [state,setState] = useState<HistoryState>(()=>{if(typeof window==="undefined")return initialExplorer;const saved=window.history.state?.atlas;if(saved&&window.history.state.atlasVersion!==2&&["2d","3d"].includes(saved.mode))return automaticSelection(archaeologyForPlace(saved.entryId,saved.placeId));return saved&&explorerHash(saved)===location.hash?automaticSelection(saved):explorerFromHash(location.hash,primaryPlace)??initialExplorer});
 const current=useRef(state);
 const [depth,setDepth]=useState(()=>typeof window!=="undefined"&&window.history.state?.atlasVersion===2&&explorerHash(state)===location.hash?window.history.state.atlasDepth??0:0);
 const steps=useRef(depth);
 const [mapRestore,setMapRestore]=useState<{camera?:Camera;nonce:number}>(()=>({camera:state.camera,nonce:0}));
 const [focusNonce,setFocusNonce]=useState(0);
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
  // Every step but the one that goes up comes down from the air.
  const next={...prev,air:undefined,...patch};
  // A camera belongs to the place it was set for.
  if(next.placeId!==prev.placeId&&!patch.camera)next.camera=undefined;
  if(explorerHash(next)===explorerHash(prev)&&JSON.stringify(next)===JSON.stringify(prev))return;
  const h=window.history.state;
  window.history.replaceState({...h,atlas:prev,atlasDepth:h?.atlasDepth??0,atlasVersion:2},"",location.href);
  const nextDepth=replace?h?.atlasDepth??0:(h?.atlasDepth??0)+1;
  window.history[replace?"replaceState":"pushState"]({atlas:next,atlasDepth:nextDepth,atlasVersion:2},"",explorerHash(next));
  current.current=next;setState(next);steps.current=nextDepth;setDepth(nextDepth);
  if(next.entryId!==prev.entryId||next.placeId!==prev.placeId)setFocusNonce(n=>n+1);
  if(next.mode!==prev.mode||next.scrollPhoto!==prev.scrollPhoto||next.scroll3d!==prev.scroll3d)window.dispatchEvent(new Event("atlas:modechange"));
 },[]);
 useEffect(()=>{
  const existing=window.history.state;
  if(!existing?.atlas||existing.atlasVersion!==2||explorerHash(existing.atlas)!==location.hash)window.history.replaceState({atlas:current.current,atlasDepth:0,atlasVersion:2},"",explorerHash(current.current));
  // One change of address arrives as two events. By the second, the map may have
  // saved the camera it is about to leave, which must not come back.
  let handled="";
  function restore(event:Event){
   if(event.type==="hashchange"&&handled===location.href){handled="";return;}
   handled=event.type==="popstate"?location.href:"";
   const h=window.history.state;
   const restored=h?.atlas&&explorerHash(h.atlas)===location.hash?automaticSelection(h.atlas):explorerFromHash(location.hash,primaryPlace);
   if(!restored)return;
   // A link followed inside the atlas is a step like any other: Back returns from it.
   steps.current=h?.atlas?h.atlasDepth??0:steps.current+1;
   if(!h?.atlas)window.history.replaceState({atlas:restored,atlasDepth:steps.current,atlasVersion:2},"",location.href);
   current.current=restored;setState(restored);setDepth(steps.current);setMapRestore(old=>({camera:restored.camera,nonce:old.nonce+1}));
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
 // The view from the air has its own place to stand, so it keeps no camera.
 function changeMode(mode:string,air=false){navigate({mode,...(air?{air,camera:undefined}:{}),workbench:null,scrollPhoto:false,scroll3d:false,explicitPlace:mode==='scroll'?!!current.current.placeId:current.current.explicitPlace,inspection:null,recordId:null,enlarged:false})}
 function inspect(view:InspectionView,record?:string){
  const mode=state.mode==='scroll'&&['compare','assessment','dossier'].includes(view)?'2d':state.mode;
  navigate({mode,workbench:null,inspection:view,recordId:record??(view==='impact'?state.recordId:null),scrollPhoto:mode==='scroll'?state.scrollPhoto:false,scroll3d:mode==='scroll'?state.scroll3d:false});
 }
 // Search is also available over the photo, model, sources and workbench.
 // Start a clean selection there, preserving the previous view in history.
 function openResult({entryId,placeId,mode}:SearchTarget){
  const site=placeId??primaryPlace(entryId);
  if(mode==="2d"&&entryId===state.entryId&&site===state.placeId)setFocusNonce(n=>n+1);
  window.dispatchEvent(new Event("atlas:found"));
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
  const focused=placeId??defaultCandidate(e.candidates)?.placeId??null;
  navigate({entryId:id,placeId:focused,explicitPlace:!!placeId,mode:state.mode==="scroll"?"scroll":state.mode==="3d"?"3d":"2d",workbench:null,planId:state.mode==="scroll"?null:plansForPlace(focused)[0]?.id??null,featureId:null,highlightId:null,recordId:null,inspection:state.inspection==='record'||state.inspection==='impact'?null:state.inspection,viewport:undefined,photoViewport:undefined,modelCamera:undefined,representation:"model",enlarged:false});
 }
 function choosePlace(id:string){const linked=entry.candidates.some(c=>c.placeId===id && c.status!=="eliminated")?entry:entries.find(e=>e.candidates.some(c=>c.placeId===id && c.status!=="eliminated"));if(linked)chooseEntry(linked.id,id);}
 function exploreCandidate(id=state.placeId){const p=plansForPlace(id)[0];navigate({placeId:id,mode:"2d",planId:p?.id??null,featureId:null,highlightId:null,recordId:null,inspection:state.inspection==='record'||state.inspection==='impact'?null:state.inspection,viewport:undefined,photoViewport:undefined,modelCamera:undefined,representation:"model",siteView:"plan",workbench:null,enlarged:false});setFocusNonce(n=>n+1)}
 function selectScrollEntry(id:string){const e=entries.find(e=>e.id===id);if(!e)return;const same=e.candidates.some(c=>c.placeId===state.placeId && c.status!=="eliminated");navigate({entryId:id,scrollColumn:undefined,inspection:null,recordId:null,...(same?{}:{placeId:primaryPlace(id),planId:null,featureId:null,highlightId:null})});}
 function read(id=entry.id){navigate({entryId:id,mode:"scroll",workbench:null,scrollPhoto:false,scroll3d:false,scrollColumn:undefined,explicitPlace:!!state.placeId,inspection:null,recordId:null,enlarged:false})}
 useEffect(()=>{
  const context=(document as Document & {modelContext?:{registerTool:(t:unknown,o:{signal:AbortSignal})=>void|Promise<void>}}).modelContext;
  if(!context?.registerTool)return;const controller=new AbortController();
  try{void Promise.resolve(context.registerTool({name:"navigate_scroll_entry",title:"Explore a Copper Scroll entry",description:"Select an entry and its candidate sites.",inputSchema:{type:"object",properties:{entryId:{type:"string",enum:entries.map(e=>e.id)}},required:["entryId"],additionalProperties:false},execute:async(input:{entryId:string})=>{const e=entries.find(e=>e.id===input.entryId);if(!e)throw Error("Unknown entry");navigate({entryId:e.id,placeId:primaryPlace(e.id),mode:"site",workbench:null,planId:plansForPlace(primaryPlace(e.id))[0]?.id??null,featureId:null});return {entryId:e.id,title:e.title};}},{signal:controller.signal})).catch(()=>{});}catch{}return()=>controller.abort();
 },[navigate]);
 const canBack=depth>0||!["2d","3d"].includes(state.mode)||!!state.featureId||!!state.workbench;
 return <SiloamNavigation state={state} navigate={navigate}><main className="atlas-shell unified-atlas" data-mode={state.mode}>
  <a className="skip-link" href="#explore-surface" onClick={event=>{event.preventDefault();document.getElementById("explore-surface")?.focus();}}>Skip to exploration</a>
  <AtlasSiteNav entry={entry.id} active={['scroll','scene'].includes(state.mode)?'scroll':'map'} record={state.recordId} place={state.placeId} onSelect={openResult}/>
  <div id="explore-surface" tabIndex={-1} className="unified-surface">
   <h1 className="sr-only">{state.workbench?'Feature workbench':['scroll','scene'].includes(state.mode)?'Scroll':'Map'}, entry {entry.id}</h1>
   {state.workbench?<Suspense fallback={<p>Opening research tools…</p>}><Workbench moduleId={state.workbench} onModule={id=>navigate({workbench:id})} onClose={back}/></Suspense>:<>
    <AtlasMap onChoose={chooseEntry} onBack={canBack?back:undefined} representation={state.representation} planId={plan?.id} featureId={state.featureId} onFeature={id=>navigate({featureId:id})} onPlan={id=>navigate({planId:id,featureId:null})} entry={entry} places={places} entries={entries} focusId={state.placeId} focusNonce={focusNonce} visibleIds={visibleIds} mode={state.mode} air={state.air} onMode={changeMode} onPlace={choosePlace} onEntry={selectScrollEntry} mobileView="map" onText={()=>read()}
     onExploreSite={()=>exploreCandidate()} onCamera={camera=>saveSnapshot({camera})} restoreCamera={mapRestore.camera} restoreNonce={mapRestore.nonce}
     onRecord={id=>inspect('record',id)} recordId={state.recordId}
     inspection={state.inspection} onInspect={inspect}
     scrollPhoto={state.scrollPhoto} scrollColumn={state.scrollColumn} onScrollColumn={column=>navigate({scrollColumn:column})} onScrollPhoto={(show,id)=>navigate({scrollPhoto:show,scroll3d:false,entryId:id??entry.id})} scroll3d={state.scroll3d} onScroll3d={show=>navigate({scroll3d:show,scrollPhoto:false})}/>


   </>}
   {state.inspection&&<ContextSheet entryId={entry.id} entryTitle={entry.title} placeId={state.placeId} placeName={place?.shortName} view={state.inspection} record={state.recordId} onView={view=>inspect(view)} onRecord={key=>inspect('record',key)} onClose={()=>navigate({inspection:null,recordId:null})}/>}
  </div>
 </main></SiloamNavigation>;
}
