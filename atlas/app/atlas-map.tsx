"use client";

import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight, BookOpen, Layers, Map, MapPin, Maximize, Minus,
  Mountain, Plus, Satellite, SlidersHorizontal, X, ZoomIn,
} from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Map as LibreMap, Marker, StyleSpecification, GeoJSONSource } from "maplibre-gl";
import type { Entry, Place } from "./atlas-types";
import type { ContextEvidenceView } from "./atlas-context-evidence";
import { allSiteBounds, candidateAreas, candidateBounds } from "./atlas-geography";
import { imagerySource } from "./atlas-imagery";
import ResearchLayers, {fitResearchBounds, registeredPlansAt, researchExtent} from "./atlas-research-layers";
import imageSites from "./atlas-image-sites.json";
import { plansForPlace, sitePlans } from "./atlas-explorer-model";
import SiteReference from "./atlas-site-reference";
import { MapVideoReferences, MapSourceReferences, type MapPanel } from "./atlas-map-references";
import WalkReferences from "./atlas-walk-references";
import JerichoWalk from "./atlas-jericho-walk";
import WalkMeasureCard from "./atlas-walk-measure-card";
import WalkTouchControls from "./atlas-walk-touch";
import type { MeasurePoint } from "./atlas-walk-measure";
import { ancientGround, ancientGroundAssumption, ancientGroundCaption, ancientGroundPads, hasAncientGround } from "./atlas-ancient-ground";
import type { MapSiteRuntime } from "./atlas-map-site-layer";
import type { WalkController, WalkCamera } from "./atlas-map-walk";
import "./atlas-map-unified.css";
import { terrainOnlyStyle, terrainFallback } from "./atlas-terrain-style";
import {configureAtlasMapWorkers} from "./atlas-map-runtime";
import type { Camera as MapCamera } from "./atlas-explorer-model";
import "./atlas-explore.css";
import "./atlas-qumran-pilot.css";
import GroundView from "./atlas-ground";
import ScrollView from "./atlas-scroll";
import SceneView from "./atlas-scene";
const LandscapeView=lazy(()=>import("./atlas-landscape"));


type Props = { inspection?:ContextEvidenceView|null; onInspect?:(view:ContextEvidenceView,record?:string)=>void; representation?: "model"|"source"|"walk"; planId?: string|null; featureId?: string|null; onFeature?: (id:string|null)=>void; onPlan?: (id:string)=>void; entry: Entry; places: Place[]; entries: Entry[]; focusId: string | null; focusNonce: number; visibleIds: string[]; mode: string; onMode: (mode: string) => void; onPlace: (id: string) => void; onEntry: (id: string) => void; mobileView: string; onText: () => void; onExploreSite?: () => void; onCamera?: (camera: MapCamera) => void; restoreCamera?: MapCamera; restoreNonce?: number; onRecord?: (id: string) => void; recordId?: string | null; scrollPhoto?: boolean; scrollColumn?: number; onScrollColumn?: (column: number) => void; onScrollPhoto?: (show: boolean, id?: string) => void; scroll3d?: boolean; onScroll3d?: (show: boolean) => void };
const INITIAL = { center: [35.367, 31.82] as [number,number], zoom: 10.3 };
const emptyCollection = { type: "FeatureCollection" as const, features: [] };
// Places read on registered HEXAGON and CORONA images (research/sources/hexagon_registration_2026-11-11). A separate overlay: it changes no site pin.
type ImageSite={name:string;status:string;group:string;kind:string;errorM:number|null;source:string;image:string;note:string;altNames:string};
function searchKey(value:string) {
  return value.normalize("NFD").replace(/\p{M}/gu, "").trim().toLowerCase();
}
const imageSiteLayers=["image-sites-halo","image-sites-points","image-sites-labels"];
function WalkingPerson({size=32}:{size?:number}){
  return <svg width={size} height={size} viewBox="0 0 28 36" aria-hidden="true" fill="#f5be24" stroke="#855512" strokeWidth="1.4" strokeLinejoin="round"><circle cx="14" cy="5" r="4"/><path d="M9 11h10l4 10-4 1-2-6v18h-4V23h-2v11H7V16l-2 6-4-1 5-10z"/></svg>;
}
export default function AtlasMap(props:Props) {
  const {entry,places,entries,focusId,focusNonce,visibleIds,mode,onMode,onPlace,onEntry,mobileView,onText}=props;
  const offMap=mode==="scroll"||mode==="scene";
  const selectedPlace=places.find(p=>p.id===focusId)??null;
  const plan=sitePlans.find(p=>p.id===props.planId)??plansForPlace(focusId)[0];
  const modelAvailable=!!plan&&plan.kind!=="survey-map"&&selectedPlace?.lat!=null;
  const siteRepresentation=mode==="site"?props.representation:undefined;
  const container=useRef<HTMLDivElement>(null);
  const mapRef=useRef<LibreMap|null>(null);
  const markers=useRef<{marker:Marker;button:HTMLButtonElement;place:Place}[]>([]);
  const latest=useRef(props);latest.current=props;
  const [ready,setReady]=useState(false);
  const [error,setError]=useState("");
  const [retry,setRetry]=useState(0);
  const [modernLayerCount,setModernLayerCount]=useState<number|null>(null);
  const [exaggeration,setExaggeration]=useState(1.5);
  const terrainCameraElevation=useRef<number|null>(null);
  const [terrainState,setTerrainState]=useState("loading");
  const [mapZoom,setMapZoom]=useState(10.3);
  const [basemap,setBasemap]=useState<"map"|"satellite">("map");
  const basemapRef=useRef(basemap);basemapRef.current=basemap;
  const [imageSitesOn,setImageSitesOn]=useState(false);
  const imageSitesRef=useRef(imageSitesOn);imageSitesRef.current=imageSitesOn;
  const [imageSite,setImageSite]=useState<ImageSite|null>(null);
  const [backgroundUnavailable,setBackgroundUnavailable]=useState(false);
  const [imageryState,setImageryState]=useState("idle");
  const [siteQuery,setSiteQuery]=useState("");
  const sitesRef=useRef<HTMLDetailsElement>(null);
  const optionsRef=useRef<HTMLDetailsElement>(null);
  const [panel,setPanel]=useState<MapPanel>(mode==="site"?"plan":null);
  useEffect(()=>{if(props.inspection)setPanel(null);},[props.inspection]);
  const [activeSheet,setActiveSheet]=useState("");
  const [layerSummary,setLayerSummary]=useState("");
  const openResearchLayers=useCallback(()=>setPanel("layers"),[]);
  useEffect(()=>{
    if(entry.id==="49"&&plan?.id==="siloam-receiver"&&siteRepresentation==="source")setActiveSheet("siloam-pool-excavation");
  },[entry.id,plan?.id,siteRepresentation]);
  const [siteState,setSiteState]=useState("loading");
  const siteRuntime=useRef<MapSiteRuntime|null>(null);
  const walker=useRef<WalkController|null>(null);
  const [walking,setWalking]=useState(false);
  const [walkPosition,setWalkPosition]=useState<[number,number,number]>([0,1.7,0]);
  const [dropMessage,setDropMessage]=useState("");
  // "minecraft" shows the site built in a Minecraft server and read back from its save.
  const [modelStyle,setModelStyle]=useState<"minecraft"|"smooth">(()=>{try{return typeof window!=="undefined"&&localStorage.getItem("atlas-model-style")==="smooth"?"smooth":"minecraft";}catch{return "minecraft";}});
  const [siteStyle,setSiteStyle]=useState<"minecraft"|"smooth"|null>(null),[siteRegistered,setSiteRegistered]=useState<false|"outlines"|"imagery">(false);
  const rejoinWalk=useRef(false);
  const [poolPlanOpen,setPoolPlanOpen]=useState(false);
  const phaseCamera=useRef<{plan:string;camera:WalkCamera}|null>(null);
  // Feature signs at eye level, on by default.
  const [signsOn,setSignsOn]=useState(true);
  // The measuring tool at eye level (atlas-walk-measure.ts), off by default. Points belong to the plan they were picked on.
  const [measureOn,setMeasureOn]=useState(false),[measurement,setMeasurement]=useState<{plan:string|null;points:MeasurePoint[]}>({plan:null,points:[]}),[siteUnits,setSiteUnits]=useState<"metres"|"relative"|null>(null);
  const measureState=useRef({on:false,plan:null as string|null,points:[] as MeasurePoint[]});
  // Stable getters for the photo viewpoints in the reference panel (atlas-photo-view.tsx).
  const [walkTools]=useState(()=>({walker:()=>walker.current,site:()=>siteRuntime.current,container:()=>mapRef.current?.getContainer()??null}));
  // "ancient" draws a plan in its mapped setting without today's mapped features (atlas-ancient-ground.ts).
  const [groundView,setGroundView]=useState<"today"|"ancient">("today"),[ancientApplied,setAncientApplied]=useState(false);
  const groundChoice=hasAncientGround(plan?.id),ancient=groundChoice&&groundView==="ancient";
  // Remains or a published reconstruction phase, chosen per traced plan.
  const [layerChoice,setLayerChoice]=useState<Record<string,string>>({});
  const planLayer=(plan&&layerChoice[plan.id])??plan?.layers?.[0]?.id??"remains",layerInfo=plan?.layers?.find(l=>l.id===planLayer);
  const [localFeature,setLocalFeature]=useState<string|null>(props.featureId??null);
  const [planViewport,setPlanViewport]=useState<{x:number;y:number;zoom:number}>({x:0,y:0,zoom:1});
  const restoring=useRef(false);
  const siloamCamera=useRef<MapCamera|null>(null);
  const viewingSiloamSource=entry.id==="49"&&plan?.id==="siloam-receiver"&&siteRepresentation==="source";
  useEffect(()=>{
    const map=mapRef.current;
    if(!ready||!viewingSiloamSource||!map)return;
    if(props.restoreCamera)map.jumpTo(props.restoreCamera);
    else if(siloamCamera.current)map.jumpTo(siloamCamera.current);
    else{
      const sheet=registeredPlansAt("jer_siloam").find(p=>p.id==="siloam-pool-excavation");
      if(sheet)fitResearchBounds(map,researchExtent(sheet.corners));
    }
    const remember=()=>{
      const c=map.getCenter();siloamCamera.current={center:[c.lng,c.lat],zoom:map.getZoom(),bearing:map.getBearing(),pitch:map.getPitch()};
    };
    remember();map.on("moveend",remember);
    return ()=>{map.off("moveend",remember);};
  },[ready,viewingSiloamSource]);
  const [coordinates,setCoordinates]=useState("31.820° N · 35.367° E");
  const reduced=useRef(false);
  function syncTerrainCamera(map:LibreMap){
    const terrain=map.getTerrain();if(!terrain||map.getCanvas().dataset.walkPosition)return;
    const factor=terrain.exaggeration??1,sample=map.queryTerrainElevation(map.getCenter());
    if(sample!=null&&sample!==0)terrainCameraElevation.current=sample/factor;
    if(terrainCameraElevation.current==null)return;
    const elevation=terrainCameraElevation.current*factor;
    if(Math.abs(map.getCenterElevation()-elevation)>.02)map.setCenterElevation(elevation);
  }
  useEffect(()=>{optionsRef.current?.removeAttribute("open");},[focusId,mode]);
  useEffect(()=>{setLocalFeature(props.featureId??null);},[props.featureId,focusId]);
  useEffect(()=>{setPlanViewport({x:0,y:0,zoom:1});},[plan?.id]);
  useEffect(()=>{
    if(mode==="site")setPanel(plan&&!modelAvailable?"plan":siteRepresentation==="model"||siteRepresentation==="walk"?null:"plan");
    else if(mode==="ground")setPanel("photos");else if(mode==="dossier")setPanel("sources");else if(mode==="landscape")setPanel("history");
    else if(mode==="2d"||mode==="3d")setPanel(plan&&!modelAvailable?"plan":null);
  },[mode,siteRepresentation,props.restoreNonce,focusId,plan,modelAvailable]);
  useEffect(()=>{phaseCamera.current=null;setPoolPlanOpen(false);walker.current?.stop();walker.current=null;setWalking(false);},[focusId,plan?.id]);
  useEffect(()=>()=>{walker.current?.stop();walker.current=null;},[]);
  useEffect(()=>{
    const close=(e:PointerEvent)=>{for(const panel of [optionsRef.current,sitesRef.current])if(!panel?.contains(e.target as Node))panel?.removeAttribute("open");};
    const escape=(e:KeyboardEvent)=>{if(e.key!=="Escape")return;for(const panel of [optionsRef.current,sitesRef.current])if(panel?.open){e.stopPropagation();panel.removeAttribute("open");panel.querySelector("summary")?.focus();}};
    document.addEventListener("pointerdown",close);document.addEventListener("keydown",escape);
    return()=>{document.removeEventListener("pointerdown",close);document.removeEventListener("keydown",escape);};
  },[]);

  useEffect(()=>{
    let gone=false;let observer:ResizeObserver;let timeout:ReturnType<typeof setTimeout>;
    setReady(false);setError("");setBackgroundUnavailable(false);setImageryState("idle");
    reduced.current=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const abort=new AbortController();
    async function start(){
      try {
        const lib=await import("maplibre-gl");
        if(gone||!container.current)return;
        configureAtlasMapWorkers(lib);
        let style:StyleSpecification;
        try {
          const res=await fetch("https://tiles.openfreemap.org/styles/liberty",{signal:AbortSignal.any([abort.signal,AbortSignal.timeout(12000)])});
          if(!res.ok)throw Error("Basemap unavailable");
          style=terrainOnlyStyle(await res.json());
        }catch(e){
          if(abort.signal.aborted)return;
          style=structuredClone(terrainFallback);
          setBackgroundUnavailable(true);
        }
        if(gone||!container.current)return;
        const map=new lib.Map({container:container.current,style,...INITIAL,maxZoom:22,minZoom:6,maxPitch:85,attributionControl:false,renderWorldCopies:false});
        mapRef.current=map;
        map.addControl(new lib.AttributionControl({compact:true}),"bottom-right");
        map.addControl(new lib.ScaleControl({maxWidth:100,unit:"metric"}),"bottom-left");
        map.on("moveend",event=>{syncTerrainCamera(map);const p=map.getCenter();setCoordinates(`${p.lat.toFixed(3)}° N · ${p.lng.toFixed(3)}° E`);setMapZoom(map.getZoom());if(!map.getCanvas().dataset.walkPosition)latest.current.onCamera?.({center:[p.lng,p.lat],zoom:map.getZoom(),bearing:map.getBearing(),pitch:map.getPitch()});
          // Camera restoration and panel padding must not undo an explicit site choice.
          if(event.originalEvent&&map.getZoom()>=16&&!walker.current&&!map.getCanvas().dataset.archiveOverlay){
            const distance=(place:Place)=>place.lat==null||place.lon==null?Infinity:Math.hypot((place.lon-p.lng)*Math.cos(p.lat*Math.PI/180),place.lat-p.lat)*111320;
            const focused=places.find(place=>place.id===latest.current.focusId);
            if(!focused||distance(focused)>250){const nearby=places.filter(place=>plansForPlace(place.id).some(plan=>plan.kind!=="survey-map")).sort((a,b)=>distance(a)-distance(b))[0];if(nearby&&distance(nearby)<150&&nearby.id!==latest.current.focusId)latest.current.onPlace(nearby.id);}
          }
        });
        map.on("error",e=>{
          if(gone)return;
          const source=(e as unknown as {sourceId?:string}).sourceId;
          if(source==="terrain" || source==="hillshade")setTerrainState("unavailable");
          if(source==="satellite")setImageryState("unavailable");
          if(source&&!source.startsWith("atlas-research-")&&source!=="terrain"&&source!=="hillshade"&&source!=="satellite"&&source!=="precision")setBackgroundUnavailable(true);
        });
        timeout=setTimeout(()=>{if(!gone&&!map.loaded())setError("Map tiles are taking longer than expected. The place register remains available.")},20000);
        // Source failures must not prevent the gazetteer and zoom controls loading.
        map.on("style.load",()=>{
          if(gone)return;
          clearTimeout(timeout);setError("");
          const firstLayer=map.getStyle().layers.find(l=>l.type!=="background")?.id;
          map.addSource("satellite",imagerySource);
          map.addLayer({id:"satellite-imagery",type:"raster",source:"satellite",layout:{visibility:basemapRef.current==="satellite"?"visible":"none"},paint:{"raster-fade-duration":200}},firstLayer);
          map.addSource("terrain",{type:"raster-dem",url:"https://tiles.mapterhorn.com/tilejson.json"});
          map.addSource("hillshade",{type:"raster-dem",url:"https://tiles.mapterhorn.com/tilejson.json"});
          const firstSymbol=map.getStyle().layers.find(l=>l.type==="symbol")?.id;
          map.addLayer({id:"relief",type:"hillshade",source:"hillshade",paint:{"hillshade-exaggeration":.42,"hillshade-shadow-color":"#6f817a","hillshade-highlight-color":"#ffffff","hillshade-accent-color":"#bbc8bf"}},firstSymbol);
          map.addSource("precision",{type:"geojson",data:emptyCollection});
          map.addLayer({id:"precision-fill",type:"fill",source:"precision",paint:{"fill-color":["case",["get","selected"],"#bf6339","#567e67"],"fill-opacity":["interpolate",["linear"],["zoom"],10,.22,15,.045,18,.015]}});
          map.addLayer({id:"precision-halo",type:"line",source:"precision",filter:["==",["get","selected"],true],paint:{"line-color":"#ffffff","line-width":7,"line-opacity":.8}});
          map.addLayer({id:"precision-line",type:"line",source:"precision",paint:{"line-color":["case",["get","selected"],"#984923","#3d5e4d"],"line-opacity":.95,"line-width":["case",["get","selected"],2.5,1.5],"line-dasharray":[3,2]}});
          map.addSource("image-sites",{type:"geojson",data:imageSites as unknown as Parameters<GeoJSONSource["setData"]>[0] & object});
          const imageSitesVisibility=imageSitesRef.current?"visible":"none";
          map.addLayer({id:"image-sites-halo",type:"circle",source:"image-sites",layout:{visibility:imageSitesVisibility},paint:{"circle-radius":["interpolate",["linear"],["zoom"],9,5,14,9],"circle-color":"#ffffff","circle-opacity":.9}});
          map.addLayer({id:"image-sites-points",type:"circle",source:"image-sites",layout:{visibility:imageSitesVisibility},paint:{"circle-radius":["interpolate",["linear"],["zoom"],9,3,14,6],"circle-color":["match",["get","group"],"checked","#1f6f54","probable","#b7791f","seen","#5b6f8c","#8a8f98"],"circle-stroke-color":"#1d2b24","circle-stroke-width":1}});
          // Names show at close zoom only, and only when the basemap style has glyphs (the terrain fallback has none).
          if(map.getStyle().glyphs)map.addLayer({id:"image-sites-labels",type:"symbol",source:"image-sites",minzoom:11.5,layout:{visibility:imageSitesVisibility,"text-field":["get","name"],"text-font":["Noto Sans Regular"],"text-size":11,"text-anchor":"top","text-offset":[0,0.8],"text-max-width":9,"text-optional":true},paint:{"text-color":"#1d2b24","text-halo-color":"#fffcf5","text-halo-width":1.5}});
          map.on("click","image-sites-points",event=>{const p=event.features?.[0]?.properties;if(p)setImageSite({name:String(p.name),status:String(p.status),group:String(p.group),kind:String(p.kind),errorM:typeof p.errorM==="number"?p.errorM:null,source:String(p.source??""),image:String(p.image??""),note:String(p.note??""),altNames:String(p.altNames??"")})});
          map.on("mouseenter","image-sites-points",()=>{map.getCanvas().style.cursor="pointer"});
          map.on("mouseleave","image-sites-points",()=>{map.getCanvas().style.cursor=""});
          map.on("click","precision-fill",event=>{const research=map.getStyle().layers.filter(l=>"source" in l&&l.source==="atlas-research-observations").map(l=>l.id);if(research.length&&map.queryRenderedFeatures(event.point,{layers:research}).length)return;const id=event.features?.[0]?.properties?.placeId;if(typeof id==="string")latest.current.onPlace(id)});
          map.on("mouseenter","precision-fill",()=>{map.getCanvas().style.cursor="pointer"});
          map.on("mouseleave","precision-fill",()=>{map.getCanvas().style.cursor=""});
          for(const place of places){
            if(place.lat===null||place.lon===null)continue;
            // MapLibre owns this outer element's positioning and terrain classes.
            // Keep interactive styling on a child so selection cannot erase them.
            const anchor=document.createElement("div");anchor.className="site-marker";
            const button=document.createElement("button");button.type="button";
            button.className="site-pin";button.setAttribute("aria-label",`Explore ${place.shortName}`);button.dataset.placeId=place.id;
            const head=document.createElement("span");head.className="pin-head";
            const label=document.createElement("span");label.className="pin-label";label.textContent=place.shortName;
            button.appendChild(head);button.appendChild(label);button.addEventListener("click",event=>{event.stopPropagation();latest.current.onPlace(place.id)});
            anchor.appendChild(button);
            const marker=new lib.Marker({element:anchor,anchor:"center"}).setLngLat([place.lon,place.lat]).addTo(map);
            markers.current.push({marker,button,place});
          }
          map.on("sourcedata",e=>{if(e.sourceId==="terrain"&&e.isSourceLoaded){setTerrainState("ready");requestAnimationFrame(()=>{if(mapRef.current===map)syncTerrainCamera(map);});}if(e.sourceId==="satellite"&&e.isSourceLoaded&&e.sourceDataType==="content")setImageryState("ready")});
          // MapLibre adds fitBounds padding to camera padding. Apply the UI
          // insets once so even a short phone can fit the whole gazetteer.
          map.setPadding(mapPadding(map));
          if(latest.current.restoreCamera)map.jumpTo(latest.current.restoreCamera);
          else {const bounds=allSiteBounds(places);if(bounds)map.fitBounds(bounds,{maxZoom:12,duration:0});}
          setModernLayerCount(map.getStyle().layers.filter(layer=>layer.type==="fill-extrusion"||/building|transportation|landuse|poi/i.test(("source-layer" in layer?layer["source-layer"]??"":"")+" "+layer.id)).length);
          setReady(true);
        });
        observer=new ResizeObserver(()=>map.resize());observer.observe(container.current);
      }catch{if(!gone)setError("This browser could not open the interactive map. You can still explore every entry and candidate in the register.")}
    }
    void start();
    return()=>{gone=true;walker.current?.stop();walker.current=null;abort.abort();clearTimeout(timeout);observer?.disconnect();markers.current.forEach(m=>m.marker.remove());markers.current=[];mapRef.current?.remove();mapRef.current=null;};
  },[retry,places]);

  useEffect(()=>{
    if(!ready)return;
    for(const m of markers.current){
      const candidate=entry.candidates.find(c=>c.placeId===m.place.id);
      // The editors' "preferred" placement gets no pin style of its own (evidence tiers, 30 Nov 2026).
      const pinStatus=candidate?.status==="weak"?"weak":"possible";
      m.button.className=`site-pin ${pinStatus} ${focusId===m.place.id?"selected":""}`;
      // Searching entries must not silently remove other sites from the map.
      m.button.style.display="flex";
      m.button.setAttribute("aria-pressed",String(focusId===m.place.id));
      m.marker.getElement().hidden=walking||(siteState==="ready"&&mapZoom>=15.5&&focusId===m.place.id);
    }
    (mapRef.current?.getSource("precision") as GeoJSONSource|undefined)?.setData(candidateAreas(entry,places,focusId));
  },[ready,entry,focusId,visibleIds,places,entries,walking,siteState,mapZoom]);

  useEffect(()=>{
    const map=mapRef.current;if(!ready||!map)return;
    map.setLayoutProperty("satellite-imagery","visibility",basemap==="satellite"?"visible":"none");
    for(const layer of map.getStyle().layers){
      if(layer.id.startsWith("atlas-research-")||["satellite-imagery","precision-fill","precision-halo","precision-line","source-site-detail",...imageSiteLayers].includes(layer.id)||layer.type==="background")continue;
      map.setLayoutProperty(layer.id,"visibility",basemap==="satellite"?"none":"visible");
    }
    if(basemap==="satellite")setImageryState(value=>value==="idle"?"loading":value);
  },[basemap,ready]);

  useEffect(()=>{
    const map=mapRef.current;if(!ready||!map)return;
    for(const id of imageSiteLayers)if(map.getLayer(id))map.setLayoutProperty(id,"visibility",imageSitesOn?"visible":"none");
    if(!imageSitesOn)setImageSite(null);
  },[imageSitesOn,ready]);

  useEffect(()=>{
    const map=mapRef.current;if(!ready||!map)return;
    if(offMap){map.stop();return;}
    if(restoring.current){restoring.current=false;return;}
    requestAnimationFrame(()=>map.resize());
    if(mode==="3d"){
      map.stop();
      map.setTerrain({source:"terrain",exaggeration});
      map.setCenterClampedToGround(false);
      // Keep the selected scale while terrain below sea level loads. An eased
      // elevation transition can recalculate the zoom back to a regional view.
      map.jumpTo({pitch:60,bearing:map.getBearing()||-18,elevation:map.queryTerrainElevation(map.getCenter())??0});
      syncTerrainCamera(map);
    }else{
      map.setCenterClampedToGround(true);
      map.setTerrain(null);map.easeTo({pitch:0,bearing:0,duration:reduced.current?0:700});
    }
  },[mode,ready,offMap]);
  useEffect(()=>{const map=mapRef.current;if(ready&&mode==="3d"&&map){map.setTerrain({source:"terrain",exaggeration});syncTerrainCamera(map);}},[exaggeration,ready,mode]);
  useEffect(()=>{
    const map=mapRef.current;if(!ready||!map||focusNonce===0||offMap||viewingSiloamSource)return;
    const p=places.find(p=>p.id===focusId);
    const bounds=p?candidateBounds(p):null;
    if(bounds){
      map.fitBounds(bounds,{maxZoom:16.7,pitch:mode==="3d"?60:0,bearing:mode==="3d"?-18:0,duration:reduced.current?0:1100,essential:false});
    }
  },[focusNonce,ready,focusId,places]);
  useEffect(()=>{const map=mapRef.current;if(ready&&map&&props.restoreCamera){restoring.current=true;map.stop();map.jumpTo(props.restoreCamera);requestAnimationFrame(()=>{restoring.current=false})}},[ready,props.restoreNonce]);
  useEffect(()=>{if(mobileView==="map")requestAnimationFrame(()=>mapRef.current?.resize())},[mobileView]);

  useEffect(()=>{
    const map=mapRef.current;if(!ready||!map)return;let cancelled=false;siteRuntime.current=null;
    if(map.getLayer("source-site-detail"))map.removeLayer("source-site-detail");
    if(!modelAvailable||offMap){setSiteState("unavailable");return;}
    setSiteState("loading");setSiteStyle(null);setSiteRegistered(false);
    // The Ancient ground view draws the plan's bare build, made without today's mapped features; without one it is drawn smooth.
    const blocks=modelStyle==="minecraft"?import("./atlas-minecraft").then(m=>m.loadMinecraftBuild(plan.id,selectedPlace!.id,planLayer,ancient)).catch(()=>null):Promise.resolve(null);
    const terrain=plan.terrain==="wide"?import("./atlas-minecraft").then(m=>m.loadTerrainPatch(selectedPlace!.id)).catch(()=>null):Promise.resolve(null);
    const setting=plan.terrain==="wide"&&!ancient?import("./atlas-minecraft").then(m=>m.loadSiteContext(plan.id)).catch(()=>null):Promise.resolve(null);
    void Promise.all([import("./atlas-map-site-layer"),blocks,terrain,setting]).then(([{createMapSiteLayer},loaded,patch,context])=>{
      if(cancelled||mapRef.current!==map)return;
      const ground=ancient?ancientGround(plan.id):null,pads=ground?ancientGroundPads(ground,patch?.centreElevation):null;
      // A bare build stands for the view only if it was built with the pads the view has now.
      const build=ancient&&loaded&&JSON.stringify(loaded.pads??null)!==JSON.stringify(pads)?null:loaded;
      map.addLayer(createMapSiteLayer(map,plan,selectedPlace!,runtime=>{if(ground){runtime.model.assumptions.unshift(ancientGroundAssumption(ground,!!pads));setAncientApplied(!!pads);}siteRuntime.current=runtime;setSiteState("ready");setSiteStyle(runtime.style);setSiteUnits(runtime.model.units);setSiteRegistered(runtime.model.landscape.registered?(runtime.model.landscape.registeredBy??"outlines"):false);if(latest.current.representation==="walk"||rejoinWalk.current){rejoinWalk.current=false;void enterWalk();}else if(!viewingSiloamSource&&!map.getCanvas().dataset.archiveOverlay&&(latest.current.focusNonce>0||latest.current.mode==="site"))runtime.focus();},message=>setSiteState(message),build,{layer:planLayer,terrain:patch??undefined,context:context??undefined,pads:pads??undefined}));
    }).catch(()=>{if(!cancelled)setSiteState("Source model could not load.");});
    return()=>{cancelled=true;walker.current?.stop();walker.current=null;siteRuntime.current=null;if(mapRef.current===map&&map.getLayer("source-site-detail"))map.removeLayer("source-site-detail");};
  },[ready,plan?.id,focusId,modelAvailable,offMap,modelStyle,planLayer,ancient]);
  function chooseLayer(id:string){
    if(!plan||id===planLayer)return;
    phaseCamera.current=plan.id==="jericho-late"&&walker.current?{plan:plan.id,camera:walker.current.camera()}:null;
    rejoinWalk.current=!!walker.current;setWalking(false);setLayerChoice(choice=>({...choice,[plan.id]:id}));
  }
  function chooseStyle(style:"minecraft"|"smooth"){
    if(style===modelStyle)return;
    // Rebuilding the layer ends a walk; come back to eye level in the other style.
    rejoinWalk.current=!!walker.current;setWalking(false);setModelStyle(style);
    try{localStorage.setItem("atlas-model-style",style);}catch{}
  }
  function chooseGround(view:"today"|"ancient"){
    if(view===groundView)return;
    rejoinWalk.current=!!walker.current;setWalking(false);setGroundView(view);
  }
  useEffect(()=>{siteRuntime.current?.setFeature(localFeature);},[localFeature,siteState]);
  useEffect(()=>{siteRuntime.current?.setSigns(signsOn);},[signsOn,siteState]);
  const measurePoints=useMemo(()=>measurement.plan!==null&&measurement.plan===(plan?.id??null)?measurement.points:[],[measurement,plan?.id]);
  useEffect(()=>{measureState.current={on:measureOn,plan:plan?.id??null,points:measurePoints};siteRuntime.current?.setMeasure(walking&&measureOn?measurePoints:[]);},[measureOn,measurePoints,walking,siteState,plan?.id]);
  // Esc clears a measurement before it leaves a photo view or the walk; with the mouse captured it releases the mouse.
  useEffect(()=>{const escape=(e:KeyboardEvent)=>{const s=measureState.current;if(e.key!=="Escape"||document.pointerLockElement||!s.on||!s.points.length)return;e.stopPropagation();e.preventDefault();measureState.current={...s,points:[]};setMeasurement({plan:s.plan,points:[]});};window.addEventListener("keydown",escape,true);return()=>window.removeEventListener("keydown",escape,true);},[]);
  // A click or tap at eye level picks a point on what is drawn; a third one starts again.
  function pickPoint(x:number,y:number){
    const s=measureState.current;if(!s.on)return false;
    const p=siteRuntime.current?.pick(x,y);if(!p)return true;
    const points=s.points.length>=2?[p]:[...s.points,p];measureState.current={...s,points};setMeasurement({plan:s.plan,points});return true;
  }

  useEffect(()=>{
    const map=mapRef.current;if(!ready||!map||walking)return;
    const padding=mapPadding(map),width=map.getContainer().clientWidth,height=map.getContainer().clientHeight;
    if(props.inspection){
      if(width<=700||["compare","tests"].includes(props.inspection))padding.bottom=Math.min(height*.8,height-180);
      else padding.right=Math.min(644,width*.52+24);
    }else if(panel){if(width>700)padding.right=Math.min(384,width*.36+24);else padding.bottom=Math.min(height*.47,height-180);}
    map.easeTo({padding,duration:reduced.current?0:220});
  },[panel,props.inspection,ready,walking]);
  useEffect(()=>{const close=(event:KeyboardEvent)=>{if(event.key!=="Escape")return;if(walker.current)stopWalk();else setPanel(null);};const reset=()=>overview();window.addEventListener("keydown",close);window.addEventListener("atlas:overview",reset);return()=>{window.removeEventListener("keydown",close);window.removeEventListener("atlas:overview",reset);};},[ready]);
  function selectFeature(id:string|null){setLocalFeature(id);props.onFeature?.(id);if(!walking)siteRuntime.current?.focus(id??undefined);}
  function stopWalk(){walker.current?.stop();walker.current=null;setWalking(false);setPoolPlanOpen(false);}
  function inspectEvidence(view:ContextEvidenceView){stopWalk();setPanel(null);optionsRef.current?.removeAttribute("open");props.onInspect?.(view);}
  async function enterWalk(at?:[number,number]){
    const map=mapRef.current,site=siteRuntime.current;if(!map||!site){setDropMessage(selectedPlace?.lat==null?"This site has no established map location. Explore its source plan here, or select a mapped site such as Qumran to walk around.":"This site has no source-based 3D coverage yet. Explore its photos and references here.");return;}
    if(walker.current)stopWalk();
    const {startMapWalk}=await import("./atlas-map-walk");if(mapRef.current!==map||siteRuntime.current!==site)return;
    const saved=phaseCamera.current;
    phaseCamera.current=null;
    setPanel(null);setDropMessage("");setWalking(true);try{walker.current=startMapWalk(map,site,setWalkPosition,at,{onPick:pickPoint,resume:saved?.plan===plan?.id?saved?.camera:undefined});}catch(error){setWalking(false);setDropMessage(error instanceof Error?error.message:"This spot has no clear standing space.");}
  }

  function mapPadding(map:LibreMap){
    const {clientWidth,clientHeight}=map.getContainer();
    // On narrow displays the selected site and scale span the map center.
    const narrow=clientWidth<=1000&&clientHeight>=420;
    return {
      top:Math.min(84,clientHeight*.3),
      bottom:narrow?Math.min(220,clientHeight*.42):Math.min(128,clientHeight*.24),
      left:Math.min(55,clientWidth*.12),
      right:Math.min(65,clientWidth*.15),
    };
  }
  function inspectSite(){
    const place=places.find(p=>p.id===focusId);
    if(place?.lat==null||place.lon==null)return;
    stopWalk();if(siteRuntime.current){siteRuntime.current.focus();return;}
    mapRef.current?.flyTo({center:[place.lon,place.lat],zoom:18,pitch:mode==="3d"?65:0,duration:reduced.current?0:1000});
  }
  function overview(){
    stopWalk();
    setPanel(null);
    const map=mapRef.current,bounds=allSiteBounds(places);
    if(!map||!bounds)return;
    map.setPadding(mapPadding(map));
    map.fitBounds(bounds,{pitch:0,bearing:0,maxZoom:12,duration:reduced.current?0:900});
  }
  function fitEntry(){
    const bounds=entry.candidates.flatMap(c=>{const p=places.find(p=>p.id===c.placeId);const b=p?candidateBounds(p):null;return b?[b]:[]});
    if(!bounds.length)return;
    const map=mapRef.current;if(map)map.fitBounds([[Math.min(...bounds.map(b=>b[0][0])),Math.min(...bounds.map(b=>b[0][1]))],[Math.max(...bounds.map(b=>b[1][0])),Math.max(...bounds.map(b=>b[1][1]))]],{maxZoom:16.7,pitch:mode==="3d"?55:0,duration:reduced.current?0:800});
  }
  const mappedPlaces=places.filter(p=>p.lat!==null&&p.lon!==null);
  const siteKey=searchKey(siteQuery);
  const matchingSites=useMemo(()=>places
    .filter(p=>!siteKey||searchKey(`${p.name} ${p.shortName}`).includes(siteKey))
    .sort((a,b)=>a.shortName.localeCompare(b.shortName,"en")), [places,siteKey]);
  const hasPlan=plansForPlace(focusId).length>0;
  const selectedFeature=plan?.features.find(feature=>feature.id===localFeature);
  const modelSettings=modelAvailable&&<details className="map-model-settings"><summary>3D display settings</summary><p>{plan?.label} · {siteRegistered==="imagery"?"registered to satellite imagery":siteRegistered?"registered to mapped outlines":"approximate alignment"}{siteStyle==="minecraft"?" · built in Minecraft":""}</p><div className="map-model-style" role="group" aria-label="Model style"><button aria-pressed={modelStyle==="minecraft"} onClick={()=>chooseStyle("minecraft")} title="The source model built block by block in a Minecraft server">Blocks</button><button aria-pressed={modelStyle==="smooth"} onClick={()=>chooseStyle("smooth")} title="The source model with smooth geometry">Smooth</button></div>{plan?.layers&&plan.layers.length>1&&<div className="map-model-style map-model-layer" role="group" aria-label="Remains or reconstruction">{plan.layers.map(l=><button key={l.id} aria-pressed={planLayer===l.id} onClick={()=>chooseLayer(l.id)} title={l.label}>{l.kind==="observed"?"Remains":l.label.replace(/\s*\(.*$/,"").replace(/,.*$/,"")}</button>)}</div>}{groundChoice&&<div className="map-model-style map-model-ground" role="group" aria-label="Ground"><button aria-pressed={!ancient} onClick={()=>chooseGround("today")} title="Today's terrain with today's mapped features (OpenStreetMap)">Today</button><button aria-pressed={ancient} onClick={()=>chooseGround("ancient")} title="Today's terrain without the modern mapped features">Ancient ground</button></div>}{ancient&&plan&&<small className="map-layer-note map-ground-note">{ancientGroundCaption(ancientGround(plan.id),ancientApplied)}{modelStyle==="minecraft"&&siteStyle==="smooth"?" Blocks include today’s features, so this view is drawn smooth.":""}</small>}{layerInfo?.kind==="published-reconstruction"&&<small className="map-layer-note">{layerInfo.label}: a published reconstruction. Pale parts with a dashed grid are drawn only by it; heights that no source gives are illustrative.</small>}</details>;

  return <section data-inspection={props.inspection??undefined} data-walking={walking} data-site-state={siteState} data-site-plan={plan?.id??""} className={`map-surface ${offMap?"ground-mode":""} ${mode==="scroll"?"scroll-mode":""} ${mode==="scene"?"scene-mode":""}`} onDragOver={e=>e.preventDefault()} aria-label={mode==="scroll"?"The text of the scroll":mode==="landscape"?"Historical landscapes":mode==="dossier"?"Place dossier":"Interactive candidate map"}>
    <div ref={container} className="map-canvas" aria-hidden={offMap} inert={offMap} data-basemap={basemap} data-site-labels={mapZoom>=15} data-modern-layer-count={modernLayerCount??"loading"} data-map-zoom={mapZoom.toFixed(3)} data-map-center={coordinates} aria-label="Geographic map of the Copper Scroll candidate sites" />
    <div className="map-paper-overlay" />
    {!offMap&&modelAvailable&&(!layerSummary||walking)&&(mapZoom>=15.5||walking)&&<div className="map-site-caption"><span>{walking?"Eye level":"3D site"} · {siteRegistered==="imagery"?"image-aligned":siteRegistered?"outline-aligned":"approximate alignment"}</span><button onClick={()=>setPanel("sources")}>Model &amp; sources</button>{walking&&plan?.id==="jericho-late"&&<JerichoWalk layer={planLayer} onLayer={chooseLayer} open={poolPlanOpen} setOpen={setPoolPlanOpen}/>}</div>}
    {!offMap&&<div className="map-coordinate-readout" aria-label="Map center coordinates">{coordinates}</div>}
    {!offMap&&<div className="map-toolbar">
      <Tabs value={mode==="3d"?"3d":basemap==="satellite"?"satellite":"2d"} onValueChange={value=>{stopWalk();if(value!=="3d")setBasemap(value==="satellite"?"satellite":"map");onMode(value==="3d"?"3d":"2d")}} className="map-mode">
        <TabsList aria-label="Map display">
          <TabsTrigger value="2d"><Map size={16} aria-hidden="true"/>Map</TabsTrigger>
          <TabsTrigger value="satellite"><Satellite size={16} aria-hidden="true"/>Satellite</TabsTrigger>
          <TabsTrigger value="3d"><Mountain size={16} aria-hidden="true"/>Terrain</TabsTrigger>
        </TabsList>
      </Tabs>
      <div className="map-toolbar-menus">
        <button className="map-layers-trigger" aria-expanded={panel==="layers"} onClick={()=>setPanel(panel==="layers"?null:"layers")}><Layers size={16} aria-hidden="true"/>Layers</button>
        <details ref={sitesRef} name="map-tools" className="map-options map-sites">
          <summary aria-label="Browse all sites"><MapPin size={16} aria-hidden="true"/>Sites <span>{places.length}</span></summary>
          <div>
            <label className="map-site-search">
              Find a site
              <input aria-label="Search map sites" type="search" placeholder="Qumran, Siloam…" value={siteQuery} onChange={e=>setSiteQuery(e.target.value)}/>
            </label>
            <button disabled={!ready} onClick={()=>{overview();sitesRef.current?.removeAttribute("open")}}>Show all {mappedPlaces.length} mapped sites</button>
            {!siteKey&&<p className="map-sites-note">{places.length-mappedPlaces.length} more sites have no established coordinates.</p>}
            <nav aria-label="Map sites">
              {matchingSites.map(p=><button key={p.id} aria-current={p.id===focusId?"location":undefined} onClick={()=>{
                setPanel(null);
                onPlace(p.id);
                sitesRef.current?.removeAttribute("open");
                if(p.id===focusId)inspectSite();
              }}>
                <strong>{p.shortName}</strong>
                {siteKey&&!searchKey(p.shortName).includes(siteKey)&&<small>{p.name}</small>}
                <small>{p.lat===null?"Location unresolved":plansForPlace(p.id).length?"Mapped · detailed plan available":"Mapped · imagery & evidence"}</small>
              </button>)}
            </nav>
            {matchingSites.length===0&&<p role="status" className="map-sites-note">No matching site. Try another name.</p>}
          </div>
        </details>
        <details ref={optionsRef} name="map-tools" className="map-options">
          <summary><SlidersHorizontal size={16} aria-hidden="true"/>Options</summary>
          <div>
            <button disabled={!ready} onClick={()=>{fitEntry();optionsRef.current?.removeAttribute("open")}}>Fit candidate area</button>
            <button disabled={!ready} onClick={()=>{mapRef.current?.easeTo({bearing:0,duration:reduced.current?0:500});optionsRef.current?.removeAttribute("open")}}>Reset north</button>
            <button disabled={!ready} onClick={()=>{overview();optionsRef.current?.removeAttribute("open")}}>Show all sites</button>
            <button onClick={()=>{openResearchLayers();optionsRef.current?.removeAttribute("open")}}>Plans &amp; aerial imagery</button>
            <button onClick={()=>{onMode("landscape");optionsRef.current?.removeAttribute("open")}}>Historical maps</button>
            {props.onInspect&&<><button onClick={()=>inspectEvidence("assessment")}>Assessment</button><button onClick={()=>inspectEvidence("compare")}>Compare locations</button></>}
            <label className="pilot-option image-sites-option"><input type="checkbox" checked={imageSitesOn} onChange={e=>setImageSitesOn(e.target.checked)}/>Image-checked places · {imageSites.features.length}<small>Positions read on satellite images of 1967, 1974 and 1978. Green: checked. Amber: probable. Grey: not confirmed. Names show at close zoom. These are not scroll candidates.</small></label>
            {mode==="3d"&&<label className="relief-option">Relief <span>{exaggeration.toFixed(1)}×</span><input aria-label="Terrain vertical exaggeration" type="range" min="1" max="3" step=".25" value={exaggeration} onChange={e=>setExaggeration(+e.target.value)}/></label>}
            {mode==="3d"&&terrainState==="unavailable"&&<p role="status">Elevation tiles are unavailable. Switch to Map or retry.</p>}
          </div>
        </details>
      </div>
    </div>}
    {!offMap&&!walking&&<div className="zoom-controls">
      <button disabled={!ready} className="tool-button" aria-label="Zoom in" onClick={()=>mapRef.current?.zoomIn()}><Plus size={18}/></button>
      <button disabled={!ready} className="tool-button" aria-label="Zoom out" onClick={()=>mapRef.current?.zoomOut()}><Minus size={18}/></button>
      <button disabled={!ready} className="tool-button map-overview" aria-label="Return to map overview" title="Show all mapped sites" onClick={overview}><Maximize size={16}/></button>
    </div>}
    {!offMap&&<button className={`map-person ${walking?"active":""}`} aria-label={walking?"Back to map":"Walk around this site"} aria-pressed={walking} title={walking?"Click to return to the map":"Click to enter the 3D site at eye level"} disabled={!ready} onClick={()=>{if(walking)stopWalk();else void enterWalk();}}><WalkingPerson/><span>{walking?"Exit":"Walk"}</span></button>}
    {dropMessage&&!offMap&&<div className="map-drop-hint" role="status">{dropMessage}<button aria-label="Dismiss walking message" onClick={()=>setDropMessage("")}><X size={14}/></button></div>}
    {walking&&<WalkReferences key={focusId??"none"} placeId={focusId} planId={plan?.id} {...walkTools}/>}
    {walking&&measureOn&&<WalkMeasureCard points={measurePoints} style={siteStyle} units={siteUnits} onClear={()=>setMeasurement({plan:null,points:[]})}/>}
    {walking&&<div className="map-walk-controls" aria-label="Walk controls">
      <span>Drag to look · WASD / arrows to move</span>
      <small className="walk-keyboard-help">Space jump (hold to repeat) · Ctrl / double-tap W/S sprint · Shift crouch<br/>Double-tap Space to fly: Space up · Shift down · double-tap again to drop<br/>Double-click for mouse look · Esc releases · R resets position</small>
      <div className="walk-options"><button aria-pressed={signsOn} title="Show or hide the feature signs" onClick={()=>{setSignsOn(on=>!on);mapRef.current?.getCanvas().focus();}}>Signs</button><button aria-pressed={measureOn} title="Measure between two points on the display model (exploratory, not a test)" onClick={()=>{const on=!measureOn;setMeasureOn(on);if(!on)setMeasurement({plan:null,points:[]});mapRef.current?.getCanvas().focus();}}>Measure</button></div>
      <small>{walker.current?.stance().flying?"Flying":walker.current?.stance().grounded?"On ground":"Airborne"}{walker.current?.stance().sprinting?" · Sprinting":""}{walker.current?.stance().crouched?" · Crouching":""}</small><output aria-label="Walk camera position">{walkPosition.map(n=>n.toFixed(1)).join(", ")}</output>
    </div>}
    {walking&&<WalkTouchControls walker={()=>walker.current} flying={walker.current?.stance().flying??false} crouched={walker.current?.stance().crouched??false} sprintEnabled={walker.current?.stance().sprintEnabled??false}/>}
    {!offMap&&!walking&&!props.inspection&&<aside className="map-place-panel" aria-label="Selected site">
      <div className="map-place-summary">
        <div className="map-place-title">
          <strong>{selectedPlace?.shortName??"Location unresolved"}</strong>
          <span>{selectedPlace?.lat==null?"No mapped coordinate":`Location uncertainty · ${selectedPlace.precision}`}</span>
          {selectedFeature&&<output className="map-selected-feature" aria-label="Selected site feature">{selectedFeature.label}</output>}
        </div>
        <button className="map-read-entry" onClick={onText}><BookOpen size={16} aria-hidden="true"/>Read entry {entry.id}</button>
      </div>
      <nav className="map-place-actions" aria-label="Explore selected site">
        <button disabled={!ready||selectedPlace?.lat==null} onClick={inspectSite}><ZoomIn size={16} aria-hidden="true"/>Zoom to site</button>
        <button className="map-primary-action" aria-expanded={!!panel} aria-controls="map-site-inspector" onClick={()=>setPanel(hasPlan?"plan":"sources")}>Inspect site<ArrowRight size={16} aria-hidden="true"/></button>
      </nav>
      {focusId==="jericho_palaces"&&<a className="jericho-walk-link" href="#entry-29/site/jericho-late/walk">Walk the northern pool channel</a>}
      {layerSummary&&<button className="map-active-layer-note" onClick={openResearchLayers}>{layerSummary}</button>}
      {!layerSummary&&basemap==="satellite"&&<p className="map-imagery-note">Modern satellite imagery · resolution varies{mapZoom>19?" · enlarged beyond native tile detail":""}. Site pins show approximate locations.</p>}
    </aside>}
    {!offMap&&!walking&&imageSitesOn&&imageSite&&<aside className="map-image-site-card" aria-label="Image-checked place"><button aria-label="Close" onClick={()=>setImageSite(null)}><X size={14}/></button><strong>{imageSite.name}</strong><span className={`image-site-status ${imageSite.group}`}>{imageSite.status}</span><p>{imageSite.kind}{imageSite.errorM!=null?` · position error approximately ${imageSite.errorM} m`:""}</p>{imageSite.note&&<p>{imageSite.note}</p>}<small>Position: {imageSite.source}{imageSite.image?` · images ${imageSite.image}`:""}. Satellite image work of 11 November 2026; one reader. Not a scroll candidate.</small></aside>}
    {!offMap&&!ready&&!error&&<div className="map-status" role="status">Unfolding the map…</div>}
    {!offMap&&ready&&((basemap==="satellite"&&imageryState==="unavailable")||(basemap==="map"&&backgroundUnavailable))&&<div className="map-status" role="status">{basemap==="satellite"?"Satellite imagery could not load. Try Map, or open the site plan and photos.":"The map background could not load. Site pins and plans remain available."}</div>}
    {!offMap&&error&&<div className="map-status" role="status">{error}<button onClick={()=>setRetry(v=>v+1)}>Retry map</button></div>}
    <ResearchLayers map={ready?mapRef.current:null} site={focusId} visible={!offMap&&!walking&&!props.inspection&&panel==="layers"} plan={activeSheet} setPlan={setActiveSheet} open={openResearchLayers} close={()=>setPanel(null)} onSummary={setLayerSummary}/>
    {!offMap&&panel&&panel!=="layers"&&!props.inspection&&<aside id="map-site-inspector" className={`map-inline-panel map-panel-${panel}`} aria-label="Site reference panel"><header>{panel==="history"?<strong>Historical maps</strong>:<nav aria-label="Site reference views">{([['plan','Plan'],['photos','Photos'],['sources','Sources']] as const).map(([id,label])=><button key={id} aria-pressed={panel===id} onClick={()=>setPanel(id)} disabled={id==='plan'&&!plan}>{label}</button>)}</nav>}<button aria-label="Close site reference panel" onClick={()=>setPanel(null)}><X size={19}/></button></header><div className="map-inspector-context"><strong>{selectedPlace?.shortName??"Unplaced locality"}</strong><span>{selectedPlace?.lat==null?"Location unestablished":`Location uncertainty · ${selectedPlace.precision}`}</span>{selectedFeature&&<output aria-label="Selected site feature">Selected · {selectedFeature.label}</output>}{props.onInspect&&<nav className="map-context-actions" aria-label="Passage evidence"><button onClick={()=>inspectEvidence("assessment")}>Assessment</button><button onClick={()=>inspectEvidence("compare")}>Compare locations</button></nav>}</div><div className="map-inline-body">
      {panel==="plan"&&registeredPlansAt(focusId).length>0&&<button className="map-plan-overlay-button" onClick={()=>{
        const sheets=registeredPlansAt(focusId);
        const sheet=sheets.find(item=>item.id===plan?.id)??sheets[0];
        setActiveSheet(sheet.id);openResearchLayers();
        fitResearchBounds(mapRef.current,researchExtent(sheet.corners));
      }}>Overlay site plan on map</button>}
      {panel==="plan"&&plan&&<SiteReference place={selectedPlace} plan={plan} featureId={localFeature} restoreNonce={props.restoreNonce??0} viewport={planViewport} onViewport={setPlanViewport} onFeature={selectFeature} onPlan={id=>props.onPlan?.(id)} onRead={id=>{onEntry(id);onMode("scroll");}}/>}
      {panel==="photos"&&<><GroundView key={focusId} place={selectedPlace} entry={entry} places={places} onPlace={onPlace}/><MapVideoReferences key={focusId} placeId={focusId}/></>}
      {panel==="sources"&&<>{modelSettings}<MapSourceReferences key={plan?.id??focusId} plan={plan} placeId={focusId} assumptions={siteRuntime.current?.model.assumptions??[]} entry={entry} onInspect={props.onInspect?inspectEvidence:undefined}/></>}
      {panel==="history"&&<Suspense fallback={<p>Opening historical imagery…</p>}><LandscapeView entry={entry} place={selectedPlace} onDossier={()=>setPanel("sources")}/></Suspense>}
    </div></aside>}
    {mode==="scene"&&<SceneView key={entry.id} entry={entry} onEntry={onEntry} onText={onText}/>}
    {mode==="scroll"&&<ScrollView entry={entry} entries={entries} places={Object.fromEntries(places.map(p=>[p.id,p]))} onEntry={onEntry} photograph={props.scrollPhoto} onPhotograph={props.onScrollPhoto} column={props.scrollColumn} onColumn={props.onScrollColumn} object3d={props.scroll3d} onObject3d={props.onScroll3d} onInspect={props.onInspect}/>}
  </section>;
}
