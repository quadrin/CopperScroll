"use client";

import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, ChevronLeft, ChevronRight, Layers, Maximize, Minus, Plus, X } from "lucide-react";
import {installSiteRelief,loadTerrainPatch,surfacePatch} from "./atlas-relief";
import type { Map as LibreMap, Marker, GeoJSONSource } from "maplibre-gl";
import type { Entry, Place } from "./atlas-types";
import type { ContextEvidenceView } from "./atlas-context-evidence";
import { allSiteBounds, candidateAreas, candidateBounds } from "./atlas-geography";
import { addDrawing } from "./atlas-map-drawing";
import { groundDetail, imageryRequest, imagerySource, registerImagery } from "./atlas-imagery";
import ResearchLayers, {LayerGroup, fitResearchBounds, registeredPlansAt, researchExtent} from "./atlas-research-layers";
import imageSites from "./atlas-image-sites.json";
import { modelHash, plansForPlace, sitePlans } from "./atlas-explorer-model";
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
import "./atlas-map-surface.css";
import {groupSites} from "./atlas-site-groups";
import {configureAtlasMapWorkers,openAtlasMap} from "./atlas-map-runtime";
import type { Camera as MapCamera } from "./atlas-explorer-model";
import GroundView from "./atlas-ground";
import ScrollView from "./atlas-scroll";
import viewOptions from "./atlas-view-options.json";
import publicModels from "./atlas-public-models.json";
import SceneView from "./atlas-scene";
import Boundary,{Reload} from "./atlas-boundary";
const LandscapeView=lazy(()=>import("./atlas-landscape"));


type Props = { onChoose:(entry:string,place?:string)=>void; onBack?:()=>void; inspection?:ContextEvidenceView|null; onInspect?:(view:ContextEvidenceView,record?:string)=>void; representation?: "model"|"source"|"walk"; planId?: string|null; featureId?: string|null; onFeature?: (id:string|null)=>void; onPlan?: (id:string)=>void; entry: Entry; places: Place[]; entries: Entry[]; focusId: string | null; focusNonce: number; visibleIds: string[]; mode: string; onMode: (mode: string) => void; onPlace: (id: string) => void; onEntry: (id: string) => void; mobileView: string; onText: () => void; onExploreSite?: () => void; onCamera?: (camera: MapCamera) => void; restoreCamera?: MapCamera; restoreNonce?: number; onRecord?: (id: string) => void; recordId?: string | null; scrollPhoto?: boolean; scrollColumn?: number; onScrollColumn?: (column: number) => void; onScrollPhoto?: (show: boolean, id?: string) => void; scroll3d?: boolean; onScroll3d?: (show: boolean) => void };
const INITIAL = { center: [35.367, 31.82] as [number,number], zoom: 10.3 };
const emptyCollection = { type: "FeatureCollection" as const, features: [] };
// Whether a point of the map shows a research observation, which opens its own record.
function onObservation(map:LibreMap,x:number,y:number){
  const layers=map.getStyle().layers.filter(layer=>"source" in layer&&layer.source==="atlas-research-observations").map(layer=>layer.id);
  return layers.length>0&&map.queryRenderedFeatures([x,y],{layers}).length>0;
}
// Places read on registered HEXAGON and CORONA images (research/sources/hexagon_registration_2026-11-11). A separate overlay: it changes no site pin.
type ImageSite={name:string;status:string;group:string;kind:string;errorM:number|null;source:string;image:string;note:string;altNames:string};
// The regional Terrarium tiles end at z13. Avoid the cascade of missing
// child requests, especially when both hillshading and Terrain are active.
const elevationSource = {type:"raster-dem",url:"https://tiles.mapterhorn.com/tilejson.json",maxzoom:13} as const;
const imageSiteLayers=["image-sites-halo","image-sites-points","image-sites-labels"];
const tabs=[["overview","Site"],["plan","Plan"],["photos","Photos"],["sources","Sources"]] as const;
// The sheet a route opens with.
function routePanel(mode:string,representation?:string):MapPanel{
  if(mode==="site")return representation==="model"||representation==="walk"?null:"plan";
  return mode==="ground"?"photos":mode==="dossier"?"sources":mode==="landscape"?"history":null;
}
function locationOf(place:Place|null){
  if(!place)return "No candidate assigned";
  if(place.locationStatus==="historical")return "Historical estimate · "+place.precision.split(/[;(]/)[0].trim();
  if(place.locationStatus==="withheld")return "Location withheld";
  if(place.lat==null)return "Location unresolved";
  return place.locationStatus==="regional"?"Regional locator · approximate":`Coordinate uncertainty ${place.precision}`;
}
export default function AtlasMap(props:Props) {
  const {entry,places,entries,focusId,focusNonce,visibleIds,mode,onMode,onPlace,onEntry,mobileView,onText}=props;
  const offMap=mode==="scroll"||mode==="scene";
  const selectedPlace=places.find(p=>p.id===focusId)??null;
  const plan=sitePlans.find(p=>p.id===props.planId)??plansForPlace(focusId)[0];
  const reviewedPlans: Record<string, string[]> = publicModels;
  const alternatives=plansForPlace(focusId).filter(p=>p.kind!=="survey-map"&&reviewedPlans[entry.id]?.includes(p.id));
  const modelAvailable = !!plan && plan.kind !== "survey-map" && selectedPlace?.lat != null &&
    plan.placeIds.includes(selectedPlace.id) && reviewedPlans[entry.id]?.includes(plan.id);
  const siteRepresentation=mode==="site"?props.representation:undefined;
  const surface=useRef<HTMLElement>(null);
  const container=useRef<HTMLDivElement>(null);
  const mapRef=useRef<LibreMap|null>(null);
  const markers=useRef<{marker:Marker;button:HTMLButtonElement;place:Place}[]>([]);
  const latest=useRef(props);latest.current=props;
  const [ready,setReady]=useState(false);
  const [mapFrame,setMapFrame]=useState<"loading"|"ready"|"unavailable">("loading");
  // Reading a passage directly need not start WebGL or fetch map tiles.
  // Once opened, retain the map and its camera across Map / Scroll changes.
  const [started,setStarted]=useState(!offMap);
  useEffect(()=>{if(!offMap)setStarted(true)},[offMap]);
  const [error,setError]=useState("");
  const [retry,setRetry]=useState(0);
  const [modernLayerCount,setModernLayerCount]=useState<number|null>(null);
  const [exaggeration,setExaggeration]=useState(1.5);
  const terrainCameraElevation=useRef<number|null>(null);
  const [terrainState,setTerrainState]=useState("loading");
  const [mapZoom,setMapZoom]=useState(10.3);
  const [basemap,setBasemap]=useState<"map"|"satellite">("map");
  const basemapRef=useRef(basemap);basemapRef.current=basemap;
  const [aerial,setAerial]=useState(false);
  const [drawingFailed,setDrawingFailed]=useState(false);
  const [imageSitesOn,setImageSitesOn]=useState(false);
  const imageSitesRef=useRef(imageSitesOn);imageSitesRef.current=imageSitesOn;
  const [imageSite,setImageSite]=useState<ImageSite|null>(null);
  const [backgroundUnavailable,setBackgroundUnavailable]=useState(false);
  const [imageryState,setImageryState]=useState("idle");
  const [panel,setPanel]=useState<MapPanel>(()=>routePanel(mode,siteRepresentation));
  const shown=useRef(panel);shown.current=panel;
  useEffect(()=>{if(props.inspection)setPanel(null);},[props.inspection]);
  const [activeSheet,setActiveSheet]=useState("");
  const [activePhoto,setActivePhoto]=useState("");
  // A plan or photograph laid on the ground would hide the site model.
  function uncover(){setActiveSheet("");setActivePhoto("");}
  useEffect(()=>{if(siteRepresentation==="model"||siteRepresentation==="walk")uncover();},[siteRepresentation,props.planId,props.restoreNonce]);
  const [overlays,setOverlays]=useState<string[]>([]);
  const openResearchLayers=useCallback(()=>setPanel("layers"),[]);
  useEffect(()=>{
    if(entry.id==="49"&&plan?.id==="siloam-receiver"&&siteRepresentation==="source")setActiveSheet("siloam-pool-excavation");
  },[entry.id,plan?.id,siteRepresentation]);
  const [siteState,setSiteState]=useState("idle");
  const siteRuntime=useRef<MapSiteRuntime|null>(null);
  const walker=useRef<WalkController|null>(null);
  const [walking,setWalking]=useState(false);
  const [walkPosition,setWalkPosition]=useState<[number,number,number]>([0,1.7,0]);
  const [dropMessage,setDropMessage]=useState("");
  // "minecraft" shows the site built in a Minecraft server and read back from its save.
  const [modelStyle,setModelStyle]=useState<"minecraft"|"smooth">(()=>{try{return typeof window!=="undefined"&&localStorage.getItem("atlas-model-style")==="minecraft"?"minecraft":"smooth";}catch{return "smooth";}});
  const [siteStyle,setSiteStyle]=useState<"minecraft"|"smooth"|null>(null),[siteRegistered,setSiteRegistered]=useState<false|"outlines"|"imagery">(false);
  const rejoinWalk=useRef(false);
  // The site layer is invisible below 15.5. Remember an explicit action
  // during loading, scoped to the selected plan and its geographic anchor.
  const siteKey=plan?.id+"@"+focusId;
  const [requested,setRequested]=useState<string|null>(null);
  const pendingSite=useRef<{key:string;action:"focus";feature?:string}|{key:string;action:"walk";at?:[number,number]}|null>(null);
  const needsSite=modelAvailable&&!offMap&&(
    mode==="site"||mapZoom>=15.5||walking||requested===siteKey||!!props.featureId
  );
  useEffect(()=>{if(needsSite)setRequested(siteKey)},[needsSite,siteKey]);
  useEffect(()=>()=>{pendingSite.current=null},[siteKey,offMap,modelAvailable]);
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
  const groundChoice=hasAncientGround(plan?.id),ancient=groundChoice&&(!viewOptions.modernContext||groundView==="ancient");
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
      map.setPadding(mapPadding(map));
      if(sheet)fitResearchBounds(map,researchExtent(sheet.corners));
    }
    const remember=()=>{
      const c=map.getCenter();siloamCamera.current={center:[c.lng,c.lat],zoom:map.getZoom(),bearing:map.getBearing(),pitch:map.getPitch()};
    };
    remember();map.on("moveend",remember);
    return ()=>{map.off("moveend",remember);};
  },[ready,viewingSiloamSource]);
  const reduced=useRef(false);
  function syncTerrainCamera(map:LibreMap){
    const terrain=map.getTerrain();if(!terrain||map.getCanvas().dataset.walkPosition)return;
    const factor=terrain.exaggeration??1,sample=map.queryTerrainElevation(map.getCenter());
    if(sample!=null&&sample!==0)terrainCameraElevation.current=sample/factor;
    if(terrainCameraElevation.current==null)return;
    const elevation=terrainCameraElevation.current*factor;
    if(Math.abs(map.getCenterElevation()-elevation)>.02)map.setCenterElevation(elevation);
  }
  useEffect(()=>{setLocalFeature(props.featureId??null);},[props.featureId,focusId]);
  useEffect(()=>{setPlanViewport({x:0,y:0,zoom:1});},[plan?.id]);
  const selection=useRef({chosen:"",view:"",plan:""});
  useEffect(()=>{
    const last=selection.current,now={chosen:entry.id+"@"+focusId,view:[mode,siteRepresentation,props.restoreNonce].join(),plan:plan?.id??""};
    selection.current=now;
    // Another plan picked on the open sheet replaces the drawing. The sheet stays.
    if(last.chosen===now.chosen&&last.view===now.view&&last.plan!==now.plan)return;
    // An open tab stays open while the reader steps through entries and places.
    const stepped=!!last.chosen&&last.chosen!==now.chosen;
    setPanel(open=>mode!=="2d"&&mode!=="3d"?routePanel(mode,siteRepresentation):open==="layers"?open:
      !stepped||open==="history"?null:open==="plan"&&!plan?"overview":open);
  },[mode,siteRepresentation,props.restoreNonce,entry.id,focusId,plan,modelAvailable]);
  useEffect(()=>{phaseCamera.current=null;setPoolPlanOpen(false);walker.current?.stop();walker.current=null;setWalking(false);},[focusId,plan?.id]);
  useEffect(()=>()=>{walker.current?.stop();walker.current=null;},[]);
  useEffect(()=>{
    if(!started)return;
    let gone=false;let observer:ResizeObserver;let timeout:ReturnType<typeof setTimeout>;
    setReady(false);setMapFrame("loading");setTerrainState("loading");setError("");setBackgroundUnavailable(false);setImageryState("idle");setDrawingFailed(false);
    reduced.current=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const abort=new AbortController();
    async function start(){
      try {
        const [lib,{style,fallback}]=await openAtlasMap(abort.signal);
        if(gone||!container.current)return;
        configureAtlasMapWorkers(lib);
        registerImagery(lib);
        setBackgroundUnavailable(fallback);
        const map=new lib.Map({container:container.current,style,...INITIAL,transformRequest:imageryRequest,canvasContextAttributes:{antialias:true},maxZoom:22,minZoom:6,maxPitch:85,attributionControl:false,renderWorldCopies:false});
        mapRef.current=map;
        map.addControl(new lib.AttributionControl({compact:true,customAttribution:"Modern relief · Mapterhorn"}),"bottom-right");
        // A control added later stands above: the scale sits on the credits.
        map.addControl(new lib.ScaleControl({maxWidth:100,unit:"metric"}),"bottom-right");
        map.on("rotate",()=>surface.current?.style.setProperty("--bearing",String(map.getBearing())));
        map.on("moveend",event=>{syncTerrainCamera(map);const p=map.getCenter();setMapZoom(map.getZoom());if(!map.getCanvas().dataset.walkPosition)latest.current.onCamera?.({center:[p.lng,p.lat],zoom:map.getZoom(),bearing:map.getBearing(),pitch:map.getPitch()});
          // Camera restoration and panel padding must not undo an explicit site choice.
          if(event.originalEvent&&map.getZoom()>=16&&!walker.current&&!map.getCanvas().dataset.archiveOverlay){
            const distance=(place:Place)=>place.lat==null||place.lon==null?Infinity:Math.hypot((place.lon-p.lng)*Math.cos(p.lat*Math.PI/180),place.lat-p.lat)*111320;
            const focused=places.find(place=>place.id===latest.current.focusId);
            if(!focused||distance(focused)>250){const nearby=places.filter(place=>plansForPlace(place.id).some(plan=>plan.kind!=="survey-map")).sort((a,b)=>distance(a)-distance(b))[0];if(nearby&&distance(nearby)<150&&nearby.id!==latest.current.focusId)latest.current.onPlace(nearby.id);}
          }
        });
        // One lost tile is a gap, not an outage. A source is reported when none
        // of its tiles arrive, or several fail in a row, until one arrives again.
        const arriving=new Map<string,number>();
        const report=(source:string,failed:boolean)=>{
          if(source==="terrain"||source==="hillshade"){if(failed)setTerrainState("unavailable");}
          else if(source==="atlas-drawing")setDrawingFailed(failed);
          else if(source==="satellite")setImageryState(failed?"unavailable":"ready");
          else if(source in style.sources)setBackgroundUnavailable(failed||fallback);
        };
        map.on("error",e=>{
          const {sourceId:source,tile}=e as unknown as {sourceId?:string;tile?:unknown};
          if(gone||!source)return;
          const lost=(arriving.get(source)??3)+1;
          arriving.set(source,lost);
          if(!tile||lost>3)report(source,true);
        });
        map.on("sourcedata",e=>{
          if(gone||!e.tile)return;
          if(arriving.get(e.sourceId)!==0){arriving.set(e.sourceId,0);report(e.sourceId,false);}
        });
        timeout=setTimeout(()=>{if(!gone){setMapFrame("unavailable");setError("Map tiles are taking longer than expected. Search is still available.")}},20000);
        // Source failures must not prevent the gazetteer and zoom controls loading.
        map.on("style.load",()=>{
          if(gone)return;
          setError("");
          const firstLayer=map.getStyle().layers.find(l=>l.type!=="background")?.id;
          map.addSource("satellite",imagerySource);
          map.addLayer({id:"satellite-imagery",type:"raster",source:"satellite",layout:{visibility:basemapRef.current==="satellite"?"visible":"none"},paint:{"raster-fade-duration":200}},firstLayer);
          map.addSource("hillshade",elevationSource);
          const firstSymbol=map.getStyle().layers.find(l=>l.type==="symbol")?.id;
          map.addLayer({id:"relief",type:"hillshade",source:"hillshade",paint:{"hillshade-exaggeration":.68,"hillshade-shadow-color":"#604128","hillshade-highlight-color":"#fff7dd","hillshade-accent-color":"#b28e60"}},firstSymbol);
          map.addLayer({...groundDetail,layout:{visibility:basemapRef.current==="map"&&aerial?"visible":"none"}},firstSymbol);
          addDrawing(lib,map,basemapRef.current==="map"&&!aerial,firstSymbol);
          // Modern water outlines must remain readable over the drawing.
          for(const layer of style.layers){
            if((layer.type==="fill"||layer.type==="line")&&/^water(way)?$/.test(layer["source-layer"]??""))map.moveLayer(layer.id,firstSymbol);
          }
          map.addSource("precision",{type:"geojson",data:emptyCollection});
          map.addLayer({id:"precision-fill",type:"fill",source:"precision",paint:{"fill-color":["case",["get","selected"],"#dfa16f","#1f4c41"],"fill-opacity":["interpolate",["linear"],["zoom"],10,.22,15,.045,18,.015]}});
          map.addLayer({id:"precision-halo",type:"line",source:"precision",filter:["==",["get","selected"],true],paint:{"line-color":"#ffffff","line-width":7,"line-opacity":.8}});
          map.addLayer({id:"precision-line",type:"line",source:"precision",paint:{"line-color":["case",["get","selected"],"#8a4018","#1f4c41"],"line-opacity":.95,"line-width":["case",["get","selected"],2.5,1.5],"line-dasharray":[3,2]}});
          map.addSource("image-sites",{type:"geojson",data:imageSites as unknown as Parameters<GeoJSONSource["setData"]>[0] & object});
          const imageSitesVisibility=imageSitesRef.current?"visible":"none";
          map.addLayer({id:"image-sites-halo",type:"circle",source:"image-sites",layout:{visibility:imageSitesVisibility},paint:{"circle-radius":["interpolate",["linear"],["zoom"],9,5,14,9],"circle-color":"#ffffff","circle-opacity":.9}});
          map.addLayer({id:"image-sites-points",type:"circle",source:"image-sites",layout:{visibility:imageSitesVisibility},paint:{"circle-radius":["interpolate",["linear"],["zoom"],9,3,14,6],"circle-color":["match",["get","group"],"checked","#1f6f54","#fafaf6"],"circle-stroke-color":["match",["get","group"],"checked","#1f6f54","probable","#b7791f","seen","#5b6f8c","#8a8f98"],"circle-stroke-width":["match",["get","group"],"probable",3,1.5]}});
          // Names show at close zoom only, and only when the basemap style has glyphs (the terrain fallback has none).
          if(map.getStyle().glyphs)map.addLayer({id:"image-sites-labels",type:"symbol",source:"image-sites",minzoom:11.5,layout:{visibility:imageSitesVisibility,"text-field":["get","name"],"text-font":["Noto Sans Regular"],"text-size":11,"text-anchor":"top","text-offset":[0,0.8],"text-max-width":9,"text-optional":true},paint:{"text-color":"#1d2b24","text-halo-color":"#fffcf5","text-halo-width":1.5}});
          map.on("click","image-sites-points",event=>{const p=event.features?.[0]?.properties;if(p)setImageSite({name:String(p.name),status:String(p.status),group:String(p.group),kind:String(p.kind),errorM:typeof p.errorM==="number"?p.errorM:null,source:String(p.source??""),image:String(p.image??""),note:String(p.note??""),altNames:String(p.altNames??"")})});
          map.on("mouseenter","image-sites-points",()=>{map.getCanvas().style.cursor="pointer"});
          map.on("mouseleave","image-sites-points",()=>{map.getCanvas().style.cursor=""});
          map.on("click","precision-fill",event=>{if(onObservation(map,event.point.x,event.point.y))return;const id=event.features?.[0]?.properties?.placeId;if(typeof id==="string")latest.current.onPlace(id)});
          map.on("mouseenter","precision-fill",()=>{map.getCanvas().style.cursor="pointer"});
          map.on("mouseleave","precision-fill",()=>{map.getCanvas().style.cursor=""});
          for(const place of places){
            if(place.lat===null||place.lon===null)continue;
            // MapLibre owns this outer element's positioning and terrain classes.
            // Keep interactive styling on a child so selection cannot erase them.
            const anchor=document.createElement("div");anchor.className="site-marker";
            const button=document.createElement("button");button.type="button";
            button.className="site-pin";button.setAttribute("aria-label",`Explore ${place.shortName}`);button.dataset.placeId=place.id;button.title=locationOf(place);if(place.locationStatus)button.dataset.location=place.locationStatus;
            const head=document.createElement("span");head.className="pin-head";
            const label=document.createElement("span");label.className="pin-label";label.textContent=place.shortName;
            button.appendChild(head);button.appendChild(label);button.addEventListener("click",event=>{event.stopPropagation();latest.current.onPlace(place.id)});
            anchor.appendChild(button);
            const marker=new lib.Marker({element:anchor,anchor:"center"}).setLngLat([place.lon,place.lat]).addTo(map);
            markers.current.push({marker,button,place});
          }
          map.on("sourcedata",e=>{
            if(e.sourceId==="terrain"&&e.isSourceLoaded){
              setTerrainState("ready");requestAnimationFrame(()=>{if(mapRef.current===map)syncTerrainCamera(map);});
            }
          });
          // MapLibre adds fitBounds padding to camera padding. Apply the UI
          // insets once so even a short phone can fit the whole gazetteer.
          map.setPadding(mapPadding(map));
          if(latest.current.restoreCamera)map.jumpTo(latest.current.restoreCamera);
          else if(modelAvailable&&selectedPlace?.lat!=null&&selectedPlace.lon!=null&&["2d","3d"].includes(mode)){
            const {clientWidth,clientHeight}=map.getContainer();
            const fit=Math.log2(Math.max(clientWidth,clientHeight)*1.04*34080000/(512*2400));
            map.jumpTo({center:[selectedPlace.lon,selectedPlace.lat],zoom:Math.min(15.45,Math.max(14.65,fit))});
          }
          else {const bounds=allSiteBounds(places);if(bounds)map.fitBounds(bounds,{padding:12,maxZoom:12,duration:0});}
          setModernLayerCount(map.getStyle().layers.filter(layer=>layer.type==="fill-extrusion"||/building|transportation|landuse|poi/i.test(("source-layer" in layer?layer["source-layer"]??"":"")+" "+layer.id)).length);
          groupSites(map,markers.current,lib);
          // Pins and controls are usable immediately. The separate page-turn
          // signal waits for the first drawn background, never for map idle,
          // an unrelated research overlay or an offscreen site model.
          let shadingReady=false;
          void installSiteRelief(map,places,lib.MercatorCoordinate).then(()=>{
            if(!gone){shadingReady=true;map.triggerRepaint()}
          });
          const sources=Object.keys(style.sources).filter(id=>style.layers.some(l=>"source" in l&&l.source===id));
          const rendered=()=>{
            if(gone||!shadingReady)return;
            const ids=basemapRef.current==="satellite"?["satellite"]:sources;
            if(ids.some(id=>map.getSource(id)&&!map.isSourceLoaded(id)))return;
            map.off("render",rendered);
            clearTimeout(timeout);
            setError("");setMapFrame("ready");
          };
          map.on("render",rendered);
          setReady(true);
        });
        const viewport=container.current;
        observer=new ResizeObserver(()=>map.resize());
        observer.observe(viewport);
      }catch{if(!gone){setMapFrame("unavailable");setError("This browser could not open the interactive map. Use Search to find entries and places.")}}
    }
    void start();
    return()=>{gone=true;walker.current?.stop();walker.current=null;abort.abort();clearTimeout(timeout);clearTimeout(credits.current.timer);observer?.disconnect();markers.current.forEach(m=>m.marker.remove());markers.current=[];mapRef.current?.remove();mapRef.current=null;};
  },[retry,places,started]);

  useEffect(()=>{
    if(!ready)return;
    for(const m of markers.current){
      const candidate=entry.candidates.find(c=>c.placeId===m.place.id);
      // The editors' "preferred" placement gets no pin style of its own (evidence tiers, 30 Nov 2026).
      const pinStatus=candidate?.status==="weak"?"weak":"possible";
      m.button.className=`site-pin ${pinStatus} ${focusId===m.place.id?"selected":""}`;
      // Searching entries must not silently remove other sites from the map.
      m.button.style.display="flex";
      // The finder exposes every site without 28 extra stops in the tab sequence.
      m.button.tabIndex=focusId===m.place.id?0:-1;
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
      const show=basemap==="map"&&(layer.id!=="map-ground-detail"||aerial)&&(layer.id!=="drawn-ground"||!aerial);
      map.setLayoutProperty(layer.id,"visibility",show?"visible":"none");
    }
    if(basemap==="satellite")setImageryState(value=>value==="idle"?"loading":value);
  },[basemap,ready,aerial]);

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
      // Keep separate hillshade and elevation sources for MapLibre. Only
      // create the second DEM source on the first terrain request.
      if(!map.getSource("terrain"))map.addSource("terrain",elevationSource);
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
  useEffect(()=>{const map=mapRef.current;if(ready&&mode==="3d"&&map?.getSource("terrain")){map.setTerrain({source:"terrain",exaggeration});syncTerrainCamera(map);}},[exaggeration,ready,mode]);
  // The view goes to the place in hand, also when that place was chosen in the
  // Scroll while the map was out of sight. A view that comes back from the
  // history keeps its own camera, and a site model frames itself.
  const framed=useRef({place:focusId,nonce:focusNonce,restored:props.restoreNonce});
  useEffect(()=>{
    const map=mapRef.current;if(!ready||!map)return;
    const last=framed.current,restored=last.restored!==props.restoreNonce&&!!props.restoreCamera;
    if(offMap&&!restored)return;
    framed.current={place:focusId,nonce:focusNonce,restored:props.restoreNonce};
    if(offMap||restored||viewingSiloamSource||mode==="site"||(last.place===focusId&&last.nonce===focusNonce))return;
    const p=places.find(p=>p.id===focusId);
    const bounds=p?candidateBounds(p):null,tilt=mode==="3d"?{pitch:60,bearing:-18}:{pitch:0,bearing:0};
    map.setPadding(mapPadding(map));
    if(bounds)map.fitBounds(bounds,{maxZoom:16.7,...tilt,duration:reduced.current?0:1100,essential:false});
    // A place without a position is not on the ground last seen. Show the whole map.
    else map.fitBounds(allSiteBounds(places)!,{maxZoom:12,...tilt,duration:reduced.current?0:900,essential:false});
  },[focusNonce,ready,focusId,places,offMap,mode,props.restoreNonce]);
  useEffect(()=>{
    // Back and Forward leave a walk.
    if(walker.current)stopWalk();
    const map=mapRef.current;if(!ready||!map||!props.restoreCamera)return;
    restoring.current=true;map.stop();map.jumpTo(props.restoreCamera);requestAnimationFrame(()=>{restoring.current=false});
  },[ready,props.restoreNonce]);
  useEffect(()=>{if(mobileView==="map")requestAnimationFrame(()=>mapRef.current?.resize())},[mobileView]);

  useEffect(()=>{
    const map=mapRef.current;if(!ready||!map)return;
    let cancelled=false;
    siteRuntime.current=null;
    if(map.getLayer("source-site-detail"))map.removeLayer("source-site-detail");
    if(!modelAvailable||offMap){setSiteState("unavailable");return;}
    if(!needsSite){setSiteState("idle");return}
    setSiteState("loading");setSiteStyle(null);setSiteRegistered(false);
    // The Ancient ground view draws the plan's bare build, made without today's mapped features; without one it is drawn smooth.
    const blocks=modelStyle==="minecraft"?import("./atlas-minecraft").then(m=>m.loadMinecraftBuild(plan.id,selectedPlace!.id,planLayer,ancient)).catch(()=>null):Promise.resolve(null);
    const terrain=plan.terrain==="wide"?loadTerrainPatch(selectedPlace!.id):Promise.resolve(null);
    const setting=viewOptions.modernContext&&plan.terrain==="wide"&&!ancient?import("./atlas-minecraft").then(m=>m.loadSiteContext(plan.id)).catch(()=>null):Promise.resolve(null);
    const surface=modelStyle==="smooth"?surfacePatch(selectedPlace!):Promise.resolve(null);
    void Promise.all([import("./atlas-map-site-layer"),blocks,terrain,setting,surface]).then(([{createMapSiteLayer},loaded,patch,context,relief])=>{
      if(cancelled||mapRef.current!==map)return;
      const ground=ancient?ancientGround(plan.id):null,pads=ground?ancientGroundPads(ground,patch?.centreElevation):null;
      // A bare build stands for the view only if it was built with the pads the view has now.
      const build=ancient&&loaded&&JSON.stringify(loaded.pads??null)!==JSON.stringify(pads)?null:loaded;
      map.addLayer(createMapSiteLayer(map,plan,selectedPlace!,runtime=>{
        if(ground){
          runtime.model.assumptions.unshift(ancientGroundAssumption(ground,!!pads));
          setAncientApplied(!!pads);
        }
        siteRuntime.current=runtime;
        setSiteState("ready");
        setSiteStyle(runtime.style);
        setSiteUnits(runtime.model.units);
        setSiteRegistered(runtime.model.landscape.registered?(runtime.model.landscape.registeredBy??"outlines"):false);
        const request=pendingSite.current;
        pendingSite.current=null;
        if(request?.key===siteKey){
          if(request.action==="walk")void enterWalk(request.at);
          else runtime.focus(request.feature);
        }else if((latest.current.mode==="site"&&latest.current.representation==="walk")||rejoinWalk.current){
          rejoinWalk.current=false;
          void enterWalk();
        }else if(!viewingSiloamSource&&!map.getCanvas().dataset.archiveOverlay&&latest.current.mode==="site"){
          runtime.focus();
        }
      },message=>modelFailed(message),build,{
        layer:planLayer,relief,terrain:patch??undefined,context:context??undefined,pads:pads??undefined
      }));
    }).catch(()=>{if(!cancelled)modelFailed("Source model could not load.")});
    return()=>{cancelled=true;if(walker.current)stopWalk();siteRuntime.current=null;if(mapRef.current===map&&map.getLayer("source-site-detail"))map.removeLayer("source-site-detail");};
  },[ready,plan?.id,focusId,modelAvailable,offMap,modelStyle,planLayer,ancient,siteRepresentation,needsSite]);
  function modelFailed(message:string){
    if(pendingSite.current||latest.current.mode==="site")setDropMessage("The site model is unavailable.");
    pendingSite.current=null;setSiteState(message);
  }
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

  // The credits open in full, and again when the ground under the map changes.
  // Where little of the map is open they fold to their key, but never before
  // there was time to read them.
  const credits=useRef<{until:number;timer?:ReturnType<typeof setTimeout>}>({until:0});
  function foldCredits(){
    clearTimeout(credits.current.timer);
    const wait=credits.current.until-performance.now();
    if(wait>0){credits.current.timer=setTimeout(foldCredits,wait);return;}
    const map=container.current,{left,right}=covered();
    if(map&&(map.clientWidth-left-right<640||map.clientHeight<=420))map.querySelector(".maplibregl-ctrl-attrib")?.classList.remove("maplibregl-compact-show");
  }
  useEffect(()=>{
    if(!ready)return;
    container.current?.querySelector(".maplibregl-ctrl-attrib.maplibregl-compact")?.classList.add("maplibregl-compact-show");
    credits.current.until=performance.now()+7000;
    foldCredits();
  },[ready,basemap,aerial]);
  // What the sheets cover, from the map's own edges.
  function sheets(){return [...surface.current?.parentElement?.querySelectorAll<HTMLElement>(".flow-dock,.research-layer-panel,.atlas-context-sheet")??[]];}
  function covered(){
    const width=surface.current?.clientWidth??0,height=surface.current?.clientHeight??0,edges={left:0,right:0,bottom:0};
    for(const sheet of sheets()){
      const {offsetLeft:x,offsetTop:y,offsetWidth:w,offsetHeight:h}=sheet;
      if(!h||getComputedStyle(sheet).visibility==="hidden")continue;
      if(w>=width-1)edges.bottom=Math.max(edges.bottom,height-y);
      else if(x>1)edges.right=Math.max(edges.right,width-x);
      else edges.left=Math.max(edges.left,w);
    }
    return edges;
  }
  // The view is centred in the open part of the map. A flight under way ends
  // first; a move that waits for a sheet to open or fold starts from the new centre.
  const nextMove=useRef<(()=>void)|null>(null);
  const sheetHeight=useRef(0);
  // On a phone the evidence sheet covers the whole map, which then takes no focus.
  const [buried,setBuried]=useState(false);
  function makeRoom(){
    const map=mapRef.current;if(!map||!ready||walking||offMap||map.getCanvas().dataset.walkPosition)return;
    if(!map.getContainer().clientWidth)return; // the page is being left
    const next=mapPadding(map),now=map.getPadding(),action=nextMove.current;
    const same=(["top","right","bottom","left"] as const).every(side=>Math.abs(next[side]-(now[side]??0))<2);
    if(!same&&!action&&map.isMoving()){afterMove(map,makeRoom);return;}
    nextMove.current=null;
    if(!same)map.easeTo({padding:next,duration:reduced.current?0:220});
    if(action){if(!same&&map.isMoving())afterMove(map,()=>{if(!map.isMoving())action();});else action();}
  }
  // A move can end because a newer one replaces it. MapLibre loses a frame if
  // another starts inside that moveend, so what waited looks again just after it.
  function afterMove(map:LibreMap,then:()=>void){map.once("moveend",()=>queueMicrotask(then));}
  useLayoutEffect(()=>{
    const root=surface.current;if(!root)return;
    const dock=root.querySelector<HTMLElement>(".flow-dock");
    function publish(){
      const edges=covered();
      sheetHeight.current=dock?.offsetHeight??0;
      setBuried(edges.bottom>0&&edges.bottom>=root!.clientHeight-1);
      for(const [edge,size] of Object.entries(edges))root!.style.setProperty("--covered-"+edge,size+"px");
      makeRoom();
    }
    if(panel||props.inspection||walking)foldCredits();
    // The sheet unrolls from its head, or rises from the bottom edge.
    const grown=(dock?.offsetHeight??0)-sheetHeight.current;
    if(dock&&sheetHeight.current&&grown>40&&!matchMedia("(prefers-reduced-motion: reduce)").matches)dock.animate(
      covered().bottom?{transform:[`translateY(${grown}px)`,"none"]}:{clipPath:[`inset(0 -60px ${grown}px 0)`,"inset(0 -60px -60px 0)"]},
      {duration:240,easing:"cubic-bezier(.2,.7,.2,1)"},
    );
    publish();
    const observer=new ResizeObserver(publish);
    for(const element of [root,...sheets()])observer.observe(element);
    return()=>observer.disconnect();
  },[panel,props.inspection,ready,walking,offMap]);
  useEffect(()=>{const close=(event:KeyboardEvent)=>{if(event.key!=="Escape"||event.defaultPrevented||document.querySelector("dialog[open]"))return;pendingSite.current=null;if(walker.current)stopWalk();else closePanel();};const reset=()=>{if(shown.current){nextMove.current=overview;setPanel(null);}else overview();};window.addEventListener("keydown",close);window.addEventListener("atlas:overview",reset);return()=>{window.removeEventListener("keydown",close);window.removeEventListener("atlas:overview",reset);};},[ready]);
  function selectFeature(id:string|null){setLocalFeature(id);props.onFeature?.(id);if(!walking&&modelAvailable)focusSite(id??undefined);}
  function stopWalk(){walker.current?.stop();walker.current=null;setWalking(false);setPoolPlanOpen(false);}
  function inspectEvidence(view:ContextEvidenceView){stopWalk();setPanel(null);props.onInspect?.(view);}
  function focusSite(feature?:string){
    if(siteRuntime.current){
      siteRuntime.current.focus(feature);
      return;
    }
    if(needsSite&&!["idle","loading","ready"].includes(siteState)){setDropMessage("The site model is unavailable.");return}
    pendingSite.current={key:siteKey,action:"focus",feature};
    setRequested(siteKey);
  }
  async function enterWalk(at?:[number,number]){
    if(modelAvailable&&!siteRuntime.current&&["idle","loading","ready"].includes(siteState)){
      pendingSite.current={key:siteKey,action:"walk",at};
      setRequested(siteKey);
      return;
    }
    const map=mapRef.current,site=siteRuntime.current;if(!map||!site){setDropMessage(selectedPlace?.lat==null?"This site has no established map location. Explore its source plan here, or select a mapped site such as Qumran to walk around.":"This site has no source-based 3D coverage yet. Explore its photos and references here.");return;}
    if(walker.current)stopWalk();
    const {startMapWalk}=await import("./atlas-map-walk");if(mapRef.current!==map||siteRuntime.current!==site||walker.current)return;
    const saved=phaseCamera.current;
    phaseCamera.current=null;
    setPanel(null);setDropMessage("");setWalking(true);try{walker.current=startMapWalk(map,site,setWalkPosition,at,{onPick:pickPoint,resume:saved?.plan===plan?.id?saved?.camera:undefined});}catch(error){setWalking(false);setDropMessage(error instanceof Error?error.message:"This spot has no clear standing space.");}
  }

  function mapPadding(map:LibreMap){
    const {clientWidth:width,clientHeight:height}=map.getContainer(),{left,right,bottom}=covered();
    // Clear of the tools on the right, the scale and credits, and a pin's own height.
    const padding=bottom?{top:bottom>height/2?20:64,right:60,bottom:bottom+48,left:36}:{top:44,right:right+72,bottom:52,left:left+44};
    // Leave space to fit a site even where the sheets take most of the window.
    padding.top=Math.min(padding.top,height*.2);
    padding.bottom=Math.min(padding.bottom,Math.max(0,height-padding.top-150));
    const over=padding.left+padding.right+150-width,side=right>left?"right":"left";
    if(over>0)padding[side]=Math.max(0,padding[side]-over);
    return padding;
  }
  // On a phone the open sheet hides most of the map: fold it, then move the camera.
  function showOnMap(action:()=>void){
    if(!shown.current||!covered().bottom){action();return;}
    nextMove.current=action;closePanel();
  }
  function overlayPlan(){
    const registered=registeredPlansAt(focusId),sheet=registered.find(item=>item.id===plan?.id)??registered[0];
    setActiveSheet(sheet.id);
    nextMove.current=()=>fitResearchBounds(mapRef.current,researchExtent(sheet.corners));
    openResearchLayers();
  }
  function resetNorth(){mapRef.current?.easeTo({bearing:0,pitch:0,duration:reduced.current?0:500});}
  function inspectSite(){
    const place=places.find(p=>p.id===focusId);
    if(place?.lat==null||place.lon==null)return;
    stopWalk();if(modelAvailable){uncover();focusSite();return;}
    // Leave context around the estimate and stay near the native aerial scale.
    mapRef.current?.flyTo({center:[place.lon,place.lat],zoom:17.25,pitch:mode==="3d"?65:0,duration:reduced.current?0:1000});
  }
  function overview(){
    pendingSite.current=null;
    stopWalk();
    const map=mapRef.current,bounds=allSiteBounds(places);
    if(!map||!bounds)return;
    map.setPadding(mapPadding(map));
    map.fitBounds(bounds,{pitch:0,bearing:0,maxZoom:12,duration:reduced.current?0:900});
  }
  function fitEntry(){
    const bounds=mappedCandidates.flatMap(c=>{const p=places.find(p=>p.id===c.placeId);const b=p?candidateBounds(p):null;return b?[b]:[]});
    if(!bounds.length)return;
    const map=mapRef.current;if(map)map.fitBounds([[Math.min(...bounds.map(b=>b[0][0])),Math.min(...bounds.map(b=>b[0][1]))],[Math.max(...bounds.map(b=>b[1][0])),Math.max(...bounds.map(b=>b[1][1]))]],{maxZoom:16.7,pitch:mode==="3d"?55:0,duration:reduced.current?0:800});
  }
  // Keep each name on the open part of the map, including after rotation and
  // resize: right of its pin, else left, else above. Very narrow maps always put
  // it above, which is where the grouping of pins expects it.
  useEffect(()=>{
    const map=mapRef.current;
    if(!map||!ready)return;
    function layout(){
      const width=map!.getContainer().clientWidth,{left,right}=covered();
      for(const {button,place} of markers.current){
        const x=map!.project([place.lon!,place.lat!]).x,name=place.shortName.length*8.6+16;
        const after=width-right-62-(x+17),before=x-17-left-6;
        const above=width<=365||(name>after&&name>before&&Math.min(x-left,width-right-x)>name/2);
        button.toggleAttribute("data-label-above",above);
        button.toggleAttribute("data-label-left",!above&&name>after&&before>after);
        // The name of a pin that lies under a sheet would stick out from the sheet's edge.
        button.toggleAttribute("data-covered",x<left||x>width-right);
        const reference=["beth_shean","gerizim","jer_bethesda","tell_es_sultan"].includes(place.id);
        button.toggleAttribute("data-reference",reference&&map!.getZoom()<10&&backgroundUnavailable);
      }
    }
    layout();map.on("moveend",layout);map.on("resize",layout);
    return ()=>{map.off("moveend",layout);map.off("resize",layout)};
  },[ready,backgroundUnavailable]);
  const position=entries.indexOf(entry);
  const step=(by:number)=>{const next=entries[position+by];if(next)props.onChoose(next.id);};
  const title=selectedPlace?.shortName??"Location unresolved";
  const candidate=entry.candidates.find(c=>c.placeId===focusId);
  const identification=!candidate?"No candidate assigned":candidate.status==="eliminated"?"Excluded for this entry":"Proposed identification"+(entry.candidates.length>1?" · "+candidate.status:"");
  const locationLabel=locationOf(selectedPlace);
  const mappedCandidates=entry.candidates.filter(c=>c.status!=="eliminated" && places.some(p=>p.id===c.placeId&&p.lat!=null));
  const docked=!offMap&&!walking&&!props.inspection;
  const openPanel=docked?panel:null,tab=openPanel==="layers"?null:openPanel;
  useLayoutEffect(()=>{
    const body=surface.current?.querySelector(".map-inline-body"),dock=surface.current?.querySelector(".flow-dock"),head=surface.current?.querySelector<HTMLElement>(".flow-dock>.map-inline-panel");
    if(body)body.scrollTop=0;
    // Where the whole sheet scrolls, its tabs keep their place and the new tab starts under them.
    if(dock&&head)dock.scrollTop=Math.min(dock.scrollTop,head.offsetTop);
  },[panel]);
  // Focus goes back to the control that opened a sheet, unless the reader has
  // moved on to the map. A sheet that was open on arrival does not take focus.
  const opener=useRef<string[]|null>(null),handBack=useRef(false),arrived=useRef(false);
  function closePanel(){handBack.current=true;setPanel(null);}
  function focusFirst(selectors:string[]){
    for(const selector of selectors){
      const control=surface.current?.querySelector<HTMLElement>(selector);
      if(control){control.focus({preventScroll:true});return;}
    }
  }
  useEffect(()=>{
    const lost=arrived.current&&(!document.activeElement||document.activeElement===document.body);
    arrived.current=true;
    if(props.inspection||walking){
      opener.current=walking?[".flow-walk",".flow-model",".flow-explore"]:[".flow-explore"];
      handBack.current=true;
    }else if(openPanel){
      opener.current=openPanel==="layers"||openPanel==="history"?[".flow-layers"]:[`[data-tab=${openPanel}]`];
      handBack.current=false;
      if(lost)focusFirst(openPanel==="layers"?[".research-layer-panel>header button"]:openPanel==="history"?[".flow-fold"]:opener.current);
    }else if(docked&&opener.current){
      if(handBack.current||lost)focusFirst(opener.current);
      opener.current=null;handBack.current=false;
    }
  },[openPanel,docked,walking,props.inspection]);
  // Close to a site, Walk takes the place of 3D view, and of its focus.
  const near=mapZoom>=15.5,towardModel=useRef(false);
  useEffect(()=>{
    if(!near||!towardModel.current)return;
    towardModel.current=false;
    if(document.activeElement===document.body)focusFirst([".flow-walk"]);
  },[near]);
  const pressed=useRef<{x:number;y:number}|null>(null);
  // A click on open ground folds the sheet. A drag, a pin or a credit does not.
  function foldFromMap(event:React.MouseEvent<HTMLDivElement>){
    const from=pressed.current,map=mapRef.current;
    if(!openPanel||!map||!from||Math.hypot(event.clientX-from.x,event.clientY-from.y)>5||(event.target as Element).closest("button,a,summary"))return;
    const box=event.currentTarget.getBoundingClientRect();
    if(!onObservation(map,event.clientX-box.left,event.clientY-box.top))setPanel(null);
  }
  // A pin reached with the keyboard comes out from under a sheet or the edge.
  function revealPin(event:React.FocusEvent<HTMLDivElement>){
    const map=mapRef.current,pin=event.target as HTMLElement;
    // Regrouping also moves focus, from nowhere, and must not move the map again.
    if(!map||!event.relatedTarget||!pin.matches(":is(.site-pin,.site-cluster):focus-visible"))return;
    const box=event.currentTarget.getBoundingClientRect(),at=pin.getBoundingClientRect(),{left,right,bottom}=covered();
    const x=at.x+at.width/2-box.x,y=at.y+at.height/2-box.y,edge=28;
    const across=Math.min(0,x-left-edge)+Math.max(0,x-(box.width-right-edge)),down=Math.min(0,y-edge)+Math.max(0,y-(box.height-bottom-edge));
    if(across||down)map.panBy([across,down],{duration:reduced.current?0:300});
  }
  useEffect(()=>{
    const found=()=>{setPanel(null);requestAnimationFrame(()=>focusFirst([".flow-explore"]));};
    window.addEventListener("atlas:found",found);
    return ()=>window.removeEventListener("atlas:found",found);
  },[]);
  const layersOn=[basemap==="satellite"?"Satellite":aerial&&"Aerial imagery at close zoom",mode==="3d"&&"Terrain",...overlays,imageSitesOn&&"Image-checked places"].filter(Boolean);
  const mapNotice=basemap==="map"&&backgroundUnavailable ? "Basemap unavailable"
    : basemap==="map"&&!aerial&&mapZoom>=15.5&&drawingFailed ? "Detailed relief unavailable"
    : imageryState!=="unavailable" ? ""
    : basemap==="satellite" ? "Satellite unavailable"
    : aerial&&mapZoom>=15.5 ? "Ground imagery unavailable" : "";
  const selectedFeature=plan?.features.find(feature=>feature.id===localFeature);
  const modelSettings=modelAvailable&&<details className="map-model-settings at-group"><summary>3D display settings</summary><p>{plan?.label} · {siteState!=="ready"?"Open the model to check alignment":siteRegistered==="imagery"?"registered to satellite imagery":siteRegistered?"registered to mapped outlines":"approximate alignment"}{siteStyle==="minecraft"?" · built in Minecraft":""}</p><div className="map-model-style" role="group" aria-label="Model style"><button aria-pressed={modelStyle==="minecraft"} onClick={()=>chooseStyle("minecraft")} title="The source model built block by block in a Minecraft server">Blocks</button><button aria-pressed={modelStyle==="smooth"} onClick={()=>chooseStyle("smooth")} title="The source model with smooth geometry">Smooth</button></div>{plan?.layers&&plan.layers.length>1&&<div className="map-model-style map-model-layer" role="group" aria-label="Remains or reconstruction">{plan.layers.map(l=><button key={l.id} aria-pressed={planLayer===l.id} onClick={()=>chooseLayer(l.id)} title={l.label}>{l.kind==="observed"?"Remains":l.label.replace(/\s*\(.*$/,"").replace(/,.*$/,"")}</button>)}</div>}{viewOptions.modernContext&&groundChoice&&<div className="map-model-style map-model-ground" role="group" aria-label="Ground"><button aria-pressed={!ancient} onClick={()=>chooseGround("today")} title="Today's terrain with today's mapped features (OpenStreetMap)">Today</button><button aria-pressed={ancient} onClick={()=>chooseGround("ancient")} title="Today's terrain without the modern mapped features">Ancient ground</button></div>}{ancient&&plan&&<small className="map-layer-note map-ground-note">{ancientGroundCaption(ancientGround(plan.id),ancientApplied)}{modelStyle==="minecraft"&&siteStyle==="smooth"?" Blocks include today’s features, so this view is drawn smooth.":""}</small>}{layerInfo?.kind==="published-reconstruction"&&<small className="map-layer-note">{layerInfo.label}: a published reconstruction. Pale parts with a dashed grid are drawn only by it; heights that no source gives are illustrative.</small>}</details>;

  return <section ref={surface} data-inspection={props.inspection??undefined} data-walking={walking} data-site-state={siteState} data-site-plan={plan?.id??""} className={`map-surface ${offMap?"ground-mode":""} ${mode==="scroll"?"scroll-mode":""} ${mode==="scene"?"scene-mode":""}`} onDragOver={e=>e.preventDefault()} aria-label={mode==="scroll"?"The text of the scroll":mode==="landscape"?"Historical landscapes":mode==="dossier"?"Place dossier":"Interactive candidate map"}>
    {docked&&<aside className="flow-dock" aria-label="Selected site" data-place={focusId??""} data-panel={tab??undefined}>
      <div className="flow-head">
        <div className="flow-choice">
          <span className="flow-entry">Entry {entry.id}</span>
          <div className="at-set">
            {/* At either end the key keeps the focus and does nothing. */}
            <button aria-label="Previous entry" aria-disabled={!position} onClick={()=>step(-1)}><ChevronLeft size={20}/></button>
            <button aria-label="Next entry" aria-disabled={position===entries.length-1} onClick={()=>step(1)}><ChevronRight size={20}/></button>
          </div>
        </div>
        <div className="flow-title" aria-live="polite" aria-atomic="true">
          <h2>{entry.title}</h2>
          <div className="flow-place" data-location={selectedPlace?.lat==null?"unmapped":selectedPlace.locationStatus} data-status={candidate?.status}>
            <span className="pin-head" aria-hidden/>
            <strong>{title}</strong>
            <p>{selectedPlace&&<small>{identification}</small>}<small>{locationLabel}</small></p>
          </div>
        </div>
        {entry.candidates.length>1&&<label className="flow-candidate">
          <span aria-hidden>{candidate?`${entry.candidates.indexOf(candidate)+1} of ${entry.candidates.length}`:`${entry.candidates.length} candidates`}</span><ChevronDown size={18}/>
          <select aria-label="Selected candidate" value={candidate?.placeId??""} onChange={e=>props.onChoose(entry.id,e.target.value)}>
            {!candidate&&<option value="" disabled>Choose a candidate</option>}
            {entry.candidates.map(c=><option key={c.placeId} value={c.placeId}>{places.find(p=>p.id===c.placeId)?.shortName} · {c.status}</option>)}
          </select>
        </label>}
      </div>
      <aside id={tab?"map-site-inspector":undefined} className={tab?`map-inline-panel map-panel-${tab}`:undefined} aria-label={tab?"Site reference panel":undefined}>
        <header>
          {tab==="history"?<strong>Historical maps</strong>:<nav className="at-tabs" aria-label="Site reference views">
            {tabs.map(([id,label])=><button key={id} data-tab={id} className={id==="overview"?"flow-explore":undefined} aria-pressed={tab===id} hidden={id==="plan"&&!plan} onClick={()=>tab===id?closePanel():setPanel(id)}>{label}</button>)}
          </nav>}
          {tab&&<button className="flow-fold" aria-label="Close site reference panel" onClick={closePanel}><X size={20}/></button>}
        </header>
        {tab&&<div className="map-inline-body">
          {tab!=="overview"&&tab!=="history"&&selectedFeature&&<output className="flow-feature" aria-label="Selected site feature">Selected · {selectedFeature.label}</output>}
          {tab==="overview"&&<section className="flow-details">
            <p>{identification}.</p>
            {selectedPlace?.locationStatus==="historical"&&<p>Earlier Atlas estimate ({selectedPlace.precision}). {selectedPlace.note}</p>}
            <ul className="flow-links">
              <li><button className="at-link" onClick={()=>inspectEvidence("compare")}>Compare candidates &amp; evidence</button></li>
              {mappedCandidates.length>1&&<li><button className="at-link" onClick={()=>showOnMap(fitEntry)}>Fit mapped candidates</button></li>}
              {!modelAvailable&&selectedPlace?.lat!=null&&<li><button className="at-link" onClick={()=>showOnMap(inspectSite)}>Focus on map</button></li>}
            </ul>
            <div className="flow-site">
              {modelAvailable&&plan?<>
                <h3>3D site view</h3>
                {alternatives.length>1&&<label>Site model
                  <select className="at-field" aria-label="Site model" value={plan.id} onChange={e=>{window.location.hash=modelHash(entry.id,alternatives[e.currentTarget.selectedIndex],focusId);}}>
                    {alternatives.map(p=><option key={p.id} value={p.id}>{p.label}</option>)}
                  </select>
                </label>}
                {plan.supplementary&&<p>Supplementary comparison. This plan does not establish the identification or its position.</p>}
                <p>{plan.source}</p>
                <p>{plan.limit}</p>
                {mapZoom<15.5?
                  <button className="at-key" disabled={!["ready","idle","loading"].includes(siteState)} onClick={()=>void enterWalk()}>Walk</button>:
                  <button className="at-key" onClick={()=>showOnMap(inspectSite)}>View model</button>}
              </>:<p>3D site view unavailable for this comparison.</p>}
              {sitePlans.some(p=>p.supplementary)&&<a className="at-link" href={(import.meta.env.BASE_URL??"/")+"models.html"}>Browse all site models</a>}
              {modelSettings}
            </div>
          </section>}
          {tab==="plan"&&plan&&<SiteReference onOverlay={registeredPlansAt(focusId).length?overlayPlan:undefined} place={selectedPlace} plan={plan} featureId={localFeature} restoreNonce={props.restoreNonce??0} viewport={planViewport} onViewport={setPlanViewport} onFeature={selectFeature} onPlan={id=>props.onPlan?.(id)} onRead={id=>{onEntry(id);onMode("scroll");}}/>}
          {tab==="photos"&&<><GroundView key={"photographs-"+focusId} place={selectedPlace} entry={entry} places={places} onPlace={onPlace}/><MapVideoReferences key={"videos-"+focusId} placeId={focusId}/></>}
          {tab==="sources"&&<MapSourceReferences key={plan?.id??focusId} plan={plan} placeId={focusId} assumptions={siteRuntime.current?.model.assumptions??[]} entry={entry} onInspect={props.onInspect?inspectEvidence:undefined}/>}
          {tab==="history"&&<Boundary fallback={<p role="alert"><Reload>Historical imagery could not load.</Reload></p>}><Suspense fallback={<p>Opening historical imagery…</p>}><LandscapeView entry={entry} place={selectedPlace} onDossier={()=>setPanel("sources")}/></Suspense></Boundary>}
        </div>}
      </aside>
      <div className="flow-actions">
        <button className="at-key-primary" onClick={onText} aria-label={`Read entry ${entry.id}`}>Read</button>
        {modelAvailable&&plan&&(mapZoom<15.5?
          <a className="flow-model at-key" href={modelHash(entry.id,plan,focusId)} onClick={event=>{towardModel.current=true;if(location.hash===event.currentTarget.hash){event.preventDefault();showOnMap(inspectSite)}}} aria-label="View 3D site model">3D view</a>:
          <button className="flow-walk at-key" disabled={!["ready","idle","loading"].includes(siteState)} onClick={()=>void enterWalk()} aria-label="Walk around this site">Walk</button>)}
      </div>
    </aside>}
    {docked&&props.onBack&&<button className="flow-back at-key" onClick={props.onBack} aria-label="Back within atlas"><ChevronLeft size={18}/>Back</button>}
    {docked&&openPanel!=="layers"&&<button className="flow-layers at-key" onClick={openResearchLayers} aria-label="Map layers" title={layersOn.join(" · ")||undefined}><Layers size={18}/>Layers{layersOn.length>0&&<span>{layersOn.length} on</span>}</button>}
    <ResearchLayers map={ready?mapRef.current:null} site={focusId} visible={openPanel==="layers"} plan={activeSheet} setPlan={setActiveSheet} photo={activePhoto} setPhoto={setActivePhoto} open={openResearchLayers} close={closePanel} onSources={()=>setPanel("sources")} onOverlays={setOverlays} more={<>
      {imageSites.features.length>0&&<LayerGroup name="Image-checked places" value={imageSitesOn?imageSites.features.length+" shown":null}>
        <label className="at-check"><input type="checkbox" checked={imageSitesOn} onChange={e=>setImageSitesOn(e.target.checked)}/>Image-checked places · {imageSites.features.length}</label>
        <p>Positions read on satellite images of 1967, 1974 and 1978. Green: checked. Amber: probable or possible. Blue-grey: seen. Grey: not confirmed. Names show at close zoom. These are not scroll candidates.</p>
      </LayerGroup>}
      <details className="at-group pin-key"><summary>What the pins show</summary><ul className="layer-group">
        <li><span className="pin-head" aria-hidden/>Coordinate, with its uncertainty stated</li>
        {places.some(p=>p.locationStatus==="historical")&&<li data-location="historical"><span className="pin-head" aria-hidden/>Historical estimate</li>}
        {places.some(p=>p.locationStatus==="regional")&&<li data-location="regional"><span className="pin-head" aria-hidden/>Regional locator · approximate</li>}
        <li data-status="weak"><span className="pin-head" aria-hidden/>Weak match for the entry</li>
        <li data-chosen><span className="pin-head" aria-hidden/>The place now chosen</li>
      </ul></details>
      <button type="button" className="layer-history" onClick={()=>{setPanel("history");onMode("landscape")}}>Historical maps<ChevronRight size={18}/></button>
    </>}>
      <div className="layer-base">
        <div className="at-set" role="group" aria-label="Base map">
          <button type="button" aria-pressed={basemap==="map"} onClick={()=>setBasemap("map")}>Map</button>
          <button type="button" aria-pressed={basemap==="satellite"} onClick={()=>setBasemap("satellite")}>Satellite</button>
        </div>
        <div className="at-set">
          <button type="button" aria-pressed={mode==="3d"} title="Toggle elevation on the current base map" onClick={()=>{stopWalk();onMode(mode==="3d"?"2d":"3d")}}>Terrain</button>
        </div>
        {mode==="3d"&&<label className="layer-range">Relief<output>{exaggeration.toFixed(1)}×</output><input aria-label="Terrain vertical exaggeration" type="range" min="1" max="3" step=".25" value={exaggeration} onChange={e=>setExaggeration(+e.target.value)}/></label>}
        {mode==="3d"&&terrainState==="unavailable"&&<p role="status">Elevation tiles are unavailable. Turn off Terrain or retry.</p>}
        {basemap==="map"&&<label className="at-check"><input type="checkbox" checked={aerial} onChange={e=>setAerial(e.target.checked)}/>Use aerial imagery at close zoom</label>}
        <p>{basemap==="map"&&!aerial?"Modern Mapterhorn relief with interpolated 5 m contours. The surface texture is illustrative.":"Modern Esri imagery. Dates and resolution vary by location. Site models have illustrative ground."}</p>
      </div>
    </ResearchLayers>
    {docked&&<div className="flow-zoom at-set" role="group" aria-label="Map view">
      <button disabled={!ready} aria-label="Zoom in" onClick={()=>mapRef.current?.zoomIn()}><Plus size={20}/></button>
      <button disabled={!ready} aria-label="Zoom out" onClick={()=>mapRef.current?.zoomOut()}><Minus size={20}/></button>
      <button disabled={!ready} aria-label="Return to map overview" title="Show all mapped sites" onClick={overview}><Maximize size={18}/></button>
      <button disabled={!ready} aria-label="Reset north" title="Reset north" onClick={resetNorth}><svg className="flow-north" viewBox="0 0 24 24" width="22" height="22" aria-hidden><path d="M12 2.5 15.6 12H8.4z" fill="currentColor"/><path d="M12 21.5 8.4 12h7.2z" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/></svg></button>
    </div>}
    <div ref={container} className="map-canvas" data-map-frame={mapFrame} data-terrain={mode==="3d"?terrainState:"off"} onPointerDownCapture={event=>{pressed.current={x:event.clientX,y:event.clientY}}} onClickCapture={foldFromMap} onFocus={revealPin} aria-hidden={offMap} inert={offMap||buried} data-basemap={basemap} data-drawing={basemap==="map"&&!aerial&&!drawingFailed?"on":"off"} data-model-place={modelAvailable && (siteState==="ready"||siteState==="loading") ? focusId : undefined} data-site-labels={mapZoom>=15} data-modern-layer-count={modernLayerCount??"loading"} data-map-zoom={mapZoom.toFixed(3)} aria-label="Geographic map of the Copper Scroll candidate sites" />
    {walking&&<div className="walk-head"><button className="walk-exit" onClick={stopWalk}><X size={18}/>Exit walk</button>{modelAvailable&&<div className="map-site-caption"><span>Eye level · {siteRegistered==="imagery"?"image-aligned":siteRegistered?"outline-aligned":"approximate alignment"}</span><button className="at-link" onClick={()=>{stopWalk();setPanel("sources")}}>Model &amp; sources</button></div>}{modelAvailable&&plan?.id==="jericho-late"&&<JerichoWalk layer={planLayer} onLayer={chooseLayer} open={poolPlanOpen} setOpen={setPoolPlanOpen}/>}</div>}
    {dropMessage&&!offMap&&<div className="map-drop-hint" role="status"><p>{dropMessage}</p><button aria-label="Dismiss walking message" onClick={()=>setDropMessage("")}><X size={18}/></button></div>}
    {walking&&<WalkReferences key={focusId??"none"} placeId={focusId} planId={plan?.id} {...walkTools}/>}
    {walking&&measureOn&&<WalkMeasureCard points={measurePoints} style={siteStyle} units={siteUnits} onClear={()=>setMeasurement({plan:null,points:[]})}/>}
    {walking&&<div className="map-walk-controls" role="group" aria-label="Walk controls">
      <div className="walk-options at-set"><button aria-pressed={signsOn} title="Show or hide the feature signs" onClick={()=>{setSignsOn(on=>!on);mapRef.current?.getCanvas().focus();}}>Signs</button><button aria-pressed={measureOn} title="Measure between two points on the display model (exploratory, not a test)" onClick={()=>{const on=!measureOn;setMeasureOn(on);if(!on)setMeasurement({plan:null,points:[]});mapRef.current?.getCanvas().focus();}}>Measure</button></div>
      <details className="flow-walk-help"><summary onMouseDown={e=>e.preventDefault()}>Drag to look, WASD or arrows to move</summary><dl className="walk-keyboard-help">
        <dt>Space</dt><dd>Jump; hold to repeat</dd>
        <dt>Ctrl, or W or S twice</dt><dd>Sprint</dd>
        <dt>Shift</dt><dd>Crouch</dd>
        <dt>Space twice</dt><dd>Fly: Space goes up, Shift down; twice again to drop</dd>
        <dt>Double-click</dt><dd>Look with the mouse; Esc releases it</dd>
        <dt>R</dt><dd>Return to the starting point</dd>
      </dl></details>
      <p className="walk-readout"><small>{walker.current?.stance().flying?"Flying":walker.current?.stance().grounded?"On ground":"Airborne"}{walker.current?.stance().sprinting?" · Sprinting":""}{walker.current?.stance().crouched?" · Crouching":""}</small><output aria-label="Walk camera position" aria-live="off" title={"Eye position from the origin of the model: "+(siteRegistered?"east or west, north or south, height":"x, height, z")}>{siteRegistered?`${Math.abs(walkPosition[0]).toFixed(1)} ${walkPosition[0]<0?"W":"E"}, ${Math.abs(walkPosition[2]).toFixed(1)} ${walkPosition[2]<0?"N":"S"}, ${walkPosition[1].toFixed(1)} up`:walkPosition.map(n=>n.toFixed(1)).join(", ")}</output></p>
    </div>}
    {walking&&<WalkTouchControls walker={()=>walker.current} flying={walker.current?.stance().flying??false} crouched={walker.current?.stance().crouched??false} sprintEnabled={walker.current?.stance().sprintEnabled??false}/>}
    {!offMap&&!walking&&imageSitesOn&&imageSite&&<aside className="map-image-site-card" aria-label="Image-checked place"><button aria-label="Close" onClick={()=>setImageSite(null)}><X size={18}/></button><strong>{imageSite.name}</strong><span className={`image-site-status ${imageSite.group}`}>{imageSite.status}</span><p>{imageSite.kind}{imageSite.errorM!=null?` · position error approximately ${imageSite.errorM} m`:""}</p>{imageSite.note&&<p>{imageSite.note}</p>}<small>Position: {imageSite.source}{imageSite.image?` · images ${imageSite.image}`:""}. Satellite image work of 11 November 2026; one reader. Not a scroll candidate.</small></aside>}
    {!offMap&&!ready&&!error&&<div className="map-status" role="status">Unfolding the map…</div>}
    {docked&&ready&&!(modelAvailable&&mapZoom>=15.5)&&mapNotice&&<div className="flow-notice" role="status">{mapNotice}</div>}
    {!offMap&&error&&<div className="map-status" role="status">{error}<button className="at-key" onClick={()=>{if(focusNonce)framed.current.nonce=-1;setRetry(v=>v+1);}}>Retry map</button></div>}
    {mode==="scene"&&<SceneView key={entry.id} entry={entry} placeId={focusId} onText={onText}/>}
    {mode==="scroll"&&<ScrollView entry={entry} entries={entries} places={Object.fromEntries(places.map(p=>[p.id,p]))} onEntry={onEntry} photograph={props.scrollPhoto} onPhotograph={props.onScrollPhoto} column={props.scrollColumn} onColumn={props.onScrollColumn} object3d={props.scroll3d} onObject3d={props.onScroll3d} onInspect={props.onInspect}/>}
  </section>;
}
