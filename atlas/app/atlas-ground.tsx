"use client";

import { useEffect, useRef, useState } from "react";
import { ExternalLink, Eye, EyeOff, Maximize, Minus, Plus } from "lucide-react";
import sceneData from "./atlas-scenes.json";
import galleryData from "./atlas-site-gallery.json";
import type { Entry, Place } from "./atlas-types";

type Highlight = {id:string;label:string;points:string;x:number;y:number;note:string;entryIds:string[]};
type Scene = {placeId:string;src:string;sourceUrl:string;title:string;author:string;license:string;licenseUrl:string|null;width:number;height:number;alt:string;caption:string;highlights:Highlight[];thumb?:string;credit?:string;date?:string;kind?:string;relevance?:string};
// licenseUrl is null for the project owner's own photographs: shown with his permission, no open licence.
type GalleryItem = {id:string;placeId:string;kind:string;web:string;thumb:string;webWidth:number;webHeight:number;title:string;author:string;credit:string;license:string;licenseUrl:string|null;sourceUrl:string;date:string;alt:string;caption:string;relevance:string};
const annotated=sceneData as Scene[];
const gallery=(galleryData as GalleryItem[]).map(g=>({placeId:g.placeId,src:`dossiers/site-photos/gallery/${g.web}`,thumb:`dossiers/site-photos/gallery/${g.thumb}`,sourceUrl:g.sourceUrl,title:g.title,author:g.author,credit:g.credit,license:g.license,licenseUrl:g.licenseUrl,width:g.webWidth,height:g.webHeight,alt:g.alt,caption:g.caption,highlights:[],date:g.date,kind:g.kind,relevance:g.relevance}) as Scene);
const scenes=[...annotated,...gallery];
const photographedPlaces=[...new Set(scenes.map(s=>s.placeId))];
type Props={place:Place|null;entry:Entry;places:Place[];onPlace:(id:string)=>void};
type Point={x:number;y:number};
const clamp=(n:number,low:number,high:number)=>Math.min(high,Math.max(low,n));
const licence=(s:Scene)=>s.licenseUrl?<a className="at-link" href={s.licenseUrl} target="_blank" rel="noreferrer">{s.license}</a>:<span>{s.license}</span>;

export default function GroundView({place,entry,places,onPlace}:Props){
  const placeScenes=scenes.filter(s=>s.placeId===place?.id);
  const [photoIndex,setPhotoIndex]=useState(0);
  const scene=placeScenes[photoIndex]??placeScenes[0];
  const base=import.meta.env?.BASE_URL??"/";
  const viewport=useRef<HTMLDivElement>(null),strip=useRef<HTMLDivElement>(null);
  const [size,setSize]=useState({width:360,height:270});
  const [zoom,setZoom]=useState(1);
  const [offset,setOffset]=useState({x:0,y:0});
  const [showHighlights,setShowHighlights]=useState(true);
  const [active,setActive]=useState(scene?.highlights[0]?.id??"");
  const [imageState,setImageState]=useState("loading");
  // Fingers or mouse on the photograph, with the zoom and offset they started from.
  const drag=useRef<{pointers:Map<number,Point>;start:Point;origin:Point;distance:number;zoom:number}|null>(null);
  const ratio=scene?scene.width/scene.height:1;
  const baseWidth=Math.max(size.width,size.height*ratio);
  const imageWidth=baseWidth*zoom,imageHeight=imageWidth/ratio;
  const maxX=Math.max(0,(imageWidth-size.width)/2),maxY=Math.max(0,(imageHeight-size.height)/2);
  const panX=clamp(offset.x,-maxX,maxX),panY=clamp(offset.y,-maxY,maxY);
  const minimumZoom=Math.min(1,size.width/baseWidth,size.height/(baseWidth/ratio));
  // Everything the photograph holds is in the frame, so a drag or wheel may scroll the sheet instead.
  // The frame's own rules take a pixel at each edge.
  const whole=maxX<=2&&maxY<=2;
  // An area has no spot to stand on in Street View.
  const streetUrl=place?.lat!=null&&place.lon!=null&&place.locationStatus!=="regional"?`https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${place.lat}%2C${place.lon}`:null;
  const image=(s:Scene,thumb=false)=>{const src=thumb?s.thumb??s.src:s.src;return /^https?:/.test(src)?src:`${base}${src}`;};

  useEffect(()=>{
    const element=viewport.current;if(!element)return;
    const observer=new ResizeObserver(([r])=>setSize({width:r.contentRect.width,height:r.contentRect.height}));
    observer.observe(element);return()=>observer.disconnect();
  },[scene]);
  // The photograph on show does not load a second time.
  function choosePhoto(index:number){setPhotoIndex(index);setZoom(1);setOffset({x:0,y:0});setActive(placeScenes[index]?.highlights[0]?.id??"");if(placeScenes[index]!==scene)setImageState("loading")}
  // Zoom about a point given from the middle of the frame, or about the middle.
  function changeZoom(value:number,at:Point={x:0,y:0}){const next=clamp(value,minimumZoom,4),k=next/zoom;setZoom(next);setOffset({x:(panX-at.x)*k+at.x,y:(panY-at.y)*k+at.y})}
  function reset(){setZoom(1);setOffset({x:0,y:0})}
  function selectFeature(h:Highlight){
    setActive(h.id);setShowHighlights(true);
    setOffset({x:clamp((50-h.x)/100*imageWidth,-maxX,maxX),y:clamp((50-h.y)/100*imageHeight,-maxY,maxY)});
  }
  const fromMiddle=(x:number,y:number):Point=>{const r=viewport.current!.getBoundingClientRect();return{x:x-r.left-r.width/2,y:y-r.top-r.height/2}};
  const wheel=useRef<(event:WheelEvent)=>void>(()=>{});
  wheel.current=event=>{
    if(whole&&!event.ctrlKey&&(event.deltaY>0||(viewport.current?.closest(".map-inline-body")?.scrollTop??0)>0))return;
    event.preventDefault();changeZoom(zoom*(event.deltaY<0?1.08:.92),fromMiddle(event.clientX,event.clientY));
  };
  useEffect(()=>{
    const element=viewport.current;if(!element)return;
    const turn=(event:WheelEvent)=>wheel.current(event);
    element.addEventListener("wheel",turn,{passive:false});return()=>element.removeEventListener("wheel",turn);
  },[!!scene]);
  function press(event:React.PointerEvent<HTMLDivElement>){
    if((event.target as Element).closest("button,a"))return;
    event.currentTarget.setPointerCapture(event.pointerId);event.currentTarget.classList.add("dragging");
    const point={x:event.clientX,y:event.clientY},pointers=drag.current?.pointers??new Map<number,Point>();
    pointers.set(event.pointerId,point);
    const [a,b]=[...pointers.values()];
    drag.current={pointers,start:point,origin:{x:panX,y:panY},distance:b?Math.hypot(a.x-b.x,a.y-b.y):0,zoom};
  }
  function move(event:React.PointerEvent<HTMLDivElement>){
    const d=drag.current;if(!d?.pointers.has(event.pointerId))return;
    d.pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
    const [a,b]=[...d.pointers.values()];
    if(b&&d.distance){changeZoom(d.zoom*Math.hypot(a.x-b.x,a.y-b.y)/d.distance,fromMiddle((a.x+b.x)/2,(a.y+b.y)/2));return;}
    setOffset({x:clamp(d.origin.x+event.clientX-d.start.x,-maxX,maxX),y:clamp(d.origin.y+event.clientY-d.start.y,-maxY,maxY)});
  }
  function release(event:React.PointerEvent<HTMLDivElement>){
    const d=drag.current;if(!d)return;
    d.pointers.delete(event.pointerId);
    const [left]=[...d.pointers.values()];
    if(left)drag.current={...d,start:left,origin:{x:panX,y:panY},distance:0};
    else{drag.current=null;event.currentTarget.classList.remove("dragging")}
  }
  // Left and right turn through the photographs once the strip has focus.
  function turnPhoto(event:React.KeyboardEvent<HTMLDivElement>){
    const step=event.key==="ArrowRight"?1:event.key==="ArrowLeft"?-1:0;if(!step)return;
    const next=clamp(photoIndex+step,0,placeScenes.length-1);event.preventDefault();
    if(next!==photoIndex)choosePhoto(next);
    (strip.current?.children[next] as HTMLElement|undefined)?.focus();
  }
  return <section className="ground-view" aria-label={`Photographs of ${place?.shortName??"this proposal"}`}>
    {scene?<>
      <div ref={viewport} className="photo-viewport" tabIndex={0} role="region" aria-label={`${scene.title}. Drag to pan; arrow keys to move; plus or minus to zoom.`} style={{aspectRatio:`${scene.width}/${scene.height}`,touchAction:whole?"pan-y":"none"}}
        onPointerDown={press} onPointerMove={move} onPointerUp={release} onPointerCancel={release}
        onKeyDown={event=>{const moves:Record<string,[number,number]>={ArrowLeft:[60,0],ArrowRight:[-60,0],ArrowUp:[0,60],ArrowDown:[0,-60]};if(moves[event.key]){event.preventDefault();setOffset({x:clamp(panX+moves[event.key][0],-maxX,maxX),y:clamp(panY+moves[event.key][1],-maxY,maxY)})}else if(event.key==="+"||event.key==="="){event.preventDefault();changeZoom(zoom*1.25)}else if(event.key==="-"){event.preventDefault();changeZoom(zoom/1.25)}}}>
        <div className="photo-sheet" style={{width:imageWidth,height:imageHeight,left:(size.width-imageWidth)/2+panX,top:(size.height-imageHeight)/2+panY}}>
          <img src={image(scene)} alt={scene.alt} draggable={false} onLoad={()=>setImageState("ready")} onError={()=>setImageState("error")}/>
          {showHighlights&&imageState==="ready"&&<><svg className="photo-regions" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">{scene.highlights.map(h=><polygon key={h.id} points={h.points} className={active===h.id?"active":""} vectorEffect="non-scaling-stroke"/>)}</svg>{scene.highlights.map((h,index)=><button className={`photo-hotspot ${active===h.id?"active":""}`} key={h.id} style={{left:`${h.x}%`,top:`${h.y}%`}} onClick={()=>selectFeature(h)} aria-label={h.label} title={h.label} aria-pressed={active===h.id}><span>{index+1}</span></button>)}</>}
        </div>
        <p className="photo-view-label">Photographic view · limited field of view</p>
        <div className="photo-controls at-set" role="group" aria-label="Photograph view">{scene.highlights.length>0&&<button aria-label={showHighlights?"Hide photographic highlights":"Show photographic highlights"} title={showHighlights?"Hide the marks":"Show the marks"} onClick={()=>setShowHighlights(v=>!v)}>{showHighlights?<Eye size={17}/>:<EyeOff size={17}/>}</button>}<button aria-label="Zoom out photograph" onClick={()=>changeZoom(zoom/1.25)} disabled={zoom<=minimumZoom+.001}><Minus size={17}/></button><button aria-label="Zoom in photograph" onClick={()=>changeZoom(zoom*1.25)} disabled={zoom>=4}><Plus size={17}/></button><button aria-label="Reset photograph view" title="Show the whole photograph" onClick={reset}><Maximize size={15}/></button></div>
        {imageState==="loading"&&<div className="photo-status" role="status">Opening the field photograph…</div>}
        {imageState==="error"&&<div className="photo-status" role="status">The photograph could not load. <a className="at-link" href={scene.sourceUrl} target="_blank" rel="noreferrer">View it at the source <ExternalLink size={13}/></a></div>}
      </div>
      {placeScenes.length>1&&<div ref={strip} className="photo-gallery-strip" role="listbox" aria-orientation="horizontal" aria-label={`${placeScenes.length} photographs of this place`} onKeyDown={turnPhoto}>{placeScenes.map((s,index)=><button key={s.src} role="option" aria-selected={s===scene} aria-label={`${index+1}. ${s.title}${s.date?`, ${s.date}`:""}`} onClick={()=>choosePhoto(index)}><img src={image(s,true)} alt="" loading="lazy" decoding="async" draggable={false}/></button>)}</div>}
      <div className="ground-notes">
        <p className="scene-caption">{(scene.kind||scene.date)&&<b>{[scene.kind,scene.date].filter(Boolean).join(", ")}</b>} {scene.caption}</p>
        {scene.relevance&&<p>{scene.relevance}</p>}
        <p className="photo-credit">{scene.credit?<>Photo: <a className="at-link" href={scene.sourceUrl} target="_blank" rel="noreferrer" title={scene.title}>{scene.credit.replace(/,?\s*(CC[\w .-]*|Public domain|No known restrictions[^,]*)$/i,"")}</a> · {licence(scene)}. Shown resized; framing changes as you pan.</>:<>Photo: <a className="at-link" href={scene.sourceUrl} target="_blank" rel="noreferrer">{scene.author}</a> · {licence(scene)}. Atlas overlays added; framing changes as you pan.</>}</p>
        <p className="scroll-comparison"><b>Entry {entry.id}</b> {entry.description}</p>
      </div>
      {scene.highlights.length>0&&<div className="feature-tabs" role="group" aria-label="Photograph highlights">{scene.highlights.map((h,index)=>{const open=active===h.id;return <div key={h.id}>
        <button aria-pressed={open} onClick={()=>selectFeature(h)}><span>{index+1}</span>{h.label}</button>
        {open&&<p className="feature-reading" aria-live="polite"><b>{h.entryIds.includes(entry.id)?`Compare with entry ${entry.id}`:"Visible landscape context"}</b> {h.note}</p>}
      </div>;})}</div>}
    </>:<div className="ground-empty"><p>This candidate has no photograph in the atlas yet.</p>{place?.lat==null&&<p>{place?.locationStatus==="withheld"?"The Atlas does not show where this place is.":"This proposal has no defensible coordinate for a Street View search."}</p>}</div>}
    {streetUrl&&<p className="street-view-link"><a className="at-link" href={streetUrl} target="_blank" rel="noreferrer">Open nearby Google Street View <ExternalLink size={13}/></a> <span>Coverage may be absent or some distance from the site.</span></p>}
    {!scene&&<div className="scene-shortcuts" role="group" aria-label="Places with photographs"><h3>Places with photographs</h3>{photographedPlaces.filter(id=>places.some(p=>p.id===id)).map(id=><button key={id} onClick={()=>onPlace(id)}>{places.find(p=>p.id===id)?.shortName}</button>)}</div>}
  </section>;
}
