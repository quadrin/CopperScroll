"use client";
import {Fragment,useEffect,useMemo,useRef,useState} from 'react';
import {ExternalLink,Maximize,Minus,Plus,X} from 'lucide-react';
import SiloamComparison from "./atlas-siloam-comparison";
import {useSiloamNavigation} from "./atlas-siloam-navigation";
import LibraryReferences from './atlas-library-references';
import {plansForPlace,type SiteFeature,type SitePlan,type Viewport} from './atlas-explorer-model';
import type {Place} from './atlas-types';
import EntryText from './atlas-text';
import './atlas-site-reference.css';

const base=import.meta.env?.BASE_URL??'/';
const fit:Viewport={x:0,y:0,zoom:1};
const clamp=(n:number)=>Math.max(1,Math.min(32,n));
type Point={x:number;y:number};
type Props={plan:SitePlan;place:Place|null;featureId:string|null;viewport:Viewport;restoreNonce:number;onViewport:(v:Viewport)=>void;onFeature:(id:string|null)=>void;onPlan:(id:string)=>void;onRead:(id:string)=>void;onOverlay?:()=>void};

// The opening phrase of the plan's own limit ("Placed by imagery", "No geographic registration"),
// for the closed disclosure that holds the rest. A longer statement is never cut short here.
const opening=(limit:string)=>{
 const first=limit.replace(/\b(Fig|Pl|No|pp?)\. /g,'$1.\u00a0').split(/[:;.] /)[0].replace(/\.$/,'');
 return first.length>36?null:first;
};

// Short lettering names a part of the drawing. It is set where the plan puts it or, when a mark, the
// north arrow or the edge of the sheet would cut it, in two lines or a few steps aside.
function letter(a:{x:number;y:number;text:string},plan:SitePlan,u:number,room:number[]){
 const {text}=a,n=plan.north,half=[...text].reduce((best,c,i)=>c===' '&&Math.abs(i-text.length/2)<Math.abs(best-text.length/2)?i:best,-99);
 const steps=[0,8,-8,16,-16,24,-24];
 let chosen={cost:Infinity,x:a.x,y:a.y,lines:[text]};
 for(const lines of half>0?[[text],[text.slice(0,half),text.slice(half+1)]]:[[text]])for(const dx of steps)for(const dy of steps){
  const x=a.x+dx*u,y=a.y+dy*u,right=x+Math.max(...lines.map(t=>t.length))*6.8*u,top=y-11*u,bottom=y+(4+16*(lines.length-1))*u;
  const meets=(l:number,r:number,t:number,b:number)=>r>x&&l<right&&b>top&&t<bottom;
  const marks=plan.features.filter((f,i)=>{const q=(room[i]/u>=25?13:6)*u;return meets(f.x-q,f.x+q,f.y-q,f.y+q);}).length;
  const arrow=n&&meets(Math.min(n.x,n.x+n.dx)-5*u,Math.max(n.x,n.x+n.dx)+20*u,Math.min(n.y,n.y+n.dy)-6*u,Math.max(n.y,n.y+n.dy)+4*u);
  const off=x<-6*u||right>plan.width+6*u||top<-8*u||bottom>plan.height+8*u;
  const cost=marks*60+(arrow?60:0)+(off?90:0)+(lines.length-1)*12+Math.abs(dx)+Math.abs(dy);
  if(cost<chosen.cost)chosen={cost,x,y,lines};
 }
 return chosen;
}

function Passage({entryId,onRead}:{entryId:string;onRead:(id:string)=>void}){
 const [open,setOpen]=useState(false),box=useRef<HTMLDetailsElement>(null);
 useEffect(()=>{
  const element=box.current;if(!open||!element)return;
  // The text arrives a moment after the line that names it: follow it into view, then let go.
  const observer=new ResizeObserver(()=>element.scrollIntoView({block:'nearest',behavior:'instant'}));observer.observe(element);
  const timer=setTimeout(()=>observer.disconnect(),1500);return()=>{clearTimeout(timer);observer.disconnect();};
 },[open]);
 return <details ref={box} className="reference-passage at-group" onToggle={event=>setOpen(event.currentTarget.open)}><summary>Scroll passage · Entry {entryId}</summary>{open&&<EntryText entryId={entryId} onOpenScroll={()=>onRead(entryId)}/>}</details>;
}
function FeatureNote({feature,onRead}:{feature:SiteFeature;onRead:(id:string)=>void}){
 return <article className="reference-feature-note" aria-label={`Details: ${feature.label}`}>
  <p><span className="reference-kind">{feature.kind}</span> {feature.description}</p>
  <details className="at-group"><summary>Interpretation &amp; sources</summary>
   <p>{feature.limit}</p>
   <ul>{feature.sources.map(source=><li key={source}>{source}</li>)}</ul>
   <a className="at-link" href={feature.sourceUrl} target="_blank" rel="noreferrer">Original evidence record <ExternalLink size={13}/></a>
  </details>
  {feature.entryIds.map(entryId=><Passage key={entryId} entryId={entryId} onRead={onRead}/>)}
 </article>;
}

// Source information belongs to the atlas panel. This component has no route,
// viewer switch, independent model canvas or mobile inspector drawer.
export default function SiteReference(p:Props){
 const siloam=useSiloamNavigation();
 const {plan,place,featureId}=p,feature=plan.features.find(f=>f.id===featureId);
 function selectFeature(id:string) {
  if(siloam?.reading && (id==="L102" || id==="L103")) siloam.inspect(id==="L102" ? "receiver" : "conduit");
  else p.onFeature(id);
 }
 const stage=useRef<HTMLDivElement>(null),svg=useRef<SVGSVGElement>(null),row=useRef<HTMLButtonElement>(null),note=useRef<HTMLDivElement>(null);
 const [camera,setCamera]=useState(p.viewport),[imageError,setImageError]=useState(false),[size,setSize]=useState({width:360,height:320}),[near,setNear]=useState<string|null>(null);
 const current=useRef(camera);current.current=camera;
 const drag=useRef<{pointers:Map<number,Point>;origin:Viewport;start:Point;distance:number;held:boolean}|null>(null);
 const lastFeature=useRef<string|null>(null);
 const {width,height}=plan,alternatives=plansForPlace(place?.id??null),fitScale=Math.max(.01,Math.min(size.width/width,size.height/height));
 // Plan units in one screen pixel: marks and lettering keep their size at every zoom.
 const u=1/(camera.zoom*fitScale);
 // Distance from each feature to its nearest neighbour. Where numbers would collide, a dot stands until there is room.
 const room=useMemo(()=>plan.features.map(f=>Math.min(...plan.features.filter(g=>g!==f).map(g=>Math.hypot(f.x-g.x,f.y-g.y)),1e6)),[plan]);
 // The index keeps the plan's own order and names each kind of evidence once, above the features it covers.
 const groups=useMemo(()=>{
  const list:{kind:string;items:{f:SiteFeature;i:number}[]}[]=[];
  plan.features.forEach((f,i)=>{if(list[list.length-1]?.kind!==f.kind)list.push({kind:f.kind,items:[]});list[list.length-1].items.push({f,i});});
  return list;
 },[plan]);
 // Long lettering on a drawing is a note about it, and reads better in the caption.
 // A plan that is not placed on the map does not speak of its place there.
 const notes=plan.annotations?.filter(a=>a.text.length>27&&!(place?.locationStatus==="withheld"&&a.text.startsWith("Registered")))??[];
 const labels=plan.annotations?.filter(a=>a.text.length<=27).map(a=>letter(a,plan,u,room))??[];
 const pair=plan.features.length>12&&plan.features.every(f=>f.label.length<=18);

 function update(value:Viewport){const next={...value,zoom:clamp(value.zoom)};current.current=next;setCamera(next);p.onViewport(next);}
 // Zoom about a point of the stage (in plan units, from its top left), or about the middle.
 // All the way out, the whole drawing is back in its frame.
 function zoom(factor:number,at?:Point){
  const c=current.current,next=clamp(c.zoom*factor),k=1/next-1/c.zoom;
  update(next>1?{zoom:next,x:c.x+(at?(at.x-width/2)*k:0),y:c.y+(at?(at.y-height/2)*k:0)}:fit);
 }
 function local(clientX:number,clientY:number):Point{
  const rect=svg.current?.getBoundingClientRect();if(!rect)return{x:0,y:0};
  const scale=Math.min(rect.width/width,rect.height/height);
  return{x:(clientX-rect.left-(rect.width-width*scale)/2)/scale,y:(clientY-rect.top-(rect.height-height*scale)/2)/scale};
 }
 useEffect(()=>{const element=stage.current;if(!element)return;const observer=new ResizeObserver(([r])=>setSize({width:r.contentRect.width,height:r.contentRect.height}));observer.observe(element);return()=>observer.disconnect();},[]);
 useEffect(()=>{current.current=p.viewport;setCamera(p.viewport);},[p.viewport,p.restoreNonce]);
 useEffect(()=>{setImageError(false);lastFeature.current=null;},[plan.id]);
 useEffect(()=>{
  if(!feature||feature.id===lastFeature.current)return;
  lastFeature.current=feature.id;
  update({zoom:Math.max(current.current.zoom,2.4),x:width/2-feature.x,y:height/2-feature.y});
  if(siloam?.reading)return;
  note.current?.scrollIntoView({block:'nearest',behavior:'instant'});row.current?.scrollIntoView({block:'nearest',behavior:'instant'});
 },[featureId,plan.id,p.restoreNonce]);
 const wheel=useRef(zoom);wheel.current=zoom;
 useEffect(()=>{
  const element=stage.current;if(!element)return;
  // The whole drawing is showing: a wheel that scrolls the sheet goes on scrolling it. Otherwise the wheel zooms.
  const turn=(event:WheelEvent)=>{
   if(current.current.zoom<=1&&!event.ctrlKey&&(event.deltaY>0||(element.closest('.map-inline-body')?.scrollTop??0)>0))return;
   event.preventDefault();wheel.current(event.deltaY<0?1.1:.9,local(event.clientX,event.clientY));
  };
  element.addEventListener('wheel',turn,{passive:false});return()=>element.removeEventListener('wheel',turn);
 },[plan]);
 function press(event:React.PointerEvent<HTMLDivElement>){
  const target=event.target as Element;if(target.closest('.site-zoom-controls,a'))return;
  const point=local(event.clientX,event.clientY);
  // A press on a feature stays a press until the pointer moves; then it drags the drawing.
  if(!drag.current)drag.current={pointers:new Map(),origin:current.current,start:point,distance:0,held:!!target.closest('[role=button]')};
  const d=drag.current;d.pointers.set(event.pointerId,point);
  if(d.pointers.size===2){const[a,b]=[...d.pointers.values()];d.distance=Math.hypot(a.x-b.x,a.y-b.y);d.origin=current.current;d.held=false;}
  if(!d.held)for(const id of d.pointers.keys())event.currentTarget.setPointerCapture(id);
 }
 function move(event:React.PointerEvent<HTMLDivElement>){
  const d=drag.current;if(!d?.pointers.has(event.pointerId))return;
  if(!event.buttons)return release(event); // Let go outside the plan.
  const point=local(event.clientX,event.clientY);d.pointers.set(event.pointerId,point);
  // The whole drawing is showing: one finger on it scrolls the sheet.
  if(d.pointers.size===1&&d.origin.zoom<=1&&event.pointerType!=='mouse')return;
  if(d.held){if(Math.hypot(point.x-d.start.x,point.y-d.start.y)*fitScale<5)return;d.held=false;event.currentTarget.setPointerCapture(event.pointerId);}
  if(d.pointers.size===2){const[a,b]=[...d.pointers.values()];zoom(d.origin.zoom*Math.hypot(a.x-b.x,a.y-b.y)/Math.max(1,d.distance)/current.current.zoom);}
  else update({...d.origin,x:d.origin.x+(point.x-d.start.x)/d.origin.zoom,y:d.origin.y+(point.y-d.start.y)/d.origin.zoom});
 }
 function release(event:React.PointerEvent<HTMLDivElement>){const d=drag.current;if(!d)return;d.pointers.delete(event.pointerId);if(!d.pointers.size)drag.current=null;else{const point=[...d.pointers.values()][0];drag.current={...d,origin:current.current,start:point,distance:0};}}

 // The name beside a feature, on the side where it covers fewer marks and has more room.
 function name(f:SiteFeature){
  const x=size.width/2+(f.x-width/2+camera.x)/u,long=f.label.length*7.6+28;
  const covered=(side:number)=>plan.features.filter(g=>g!==f&&Math.abs(g.y-f.y)<18*u&&(g.x-f.x)*side>0&&(g.x-f.x)*side<long*u).length;
  const cost=(side:number)=>covered(side)+(((side<0?x:size.width-x)<long)?10:0)-(side<0?x:size.width-x)/1e4;
  const left=cost(-1)<cost(1),letters=Math.max(8,Math.floor(((left?x:size.width-x)-28)/7.6));
  return <text key={f.id} className="site-object-label" x={f.x+(left?-17:17)*u} y={f.y+5*u} fontSize={15*u} textAnchor={left?'end':'start'}>{f.label.length>letters?f.label.slice(0,letters-1).trimEnd()+'…':f.label}</text>;
 }
 const named=plan.features.filter(f=>f.id===featureId||f.id===near||camera.zoom>3.5);

 return <section className="site-reference" aria-label={`${place?.shortName??plan.label} plan and features`}>
  {plan.id==="siloam-receiver" && <SiloamComparison/>}
  {(place?.lat==null||place.locationStatus==="regional")&&<p className="reference-location-note">{place?.locationStatus==="withheld"?"The Atlas does not show where this place is.":place?.locationStatus==="regional"?"The map shows this place only as an area.":"Location not established; no map position is assigned."}</p>}
  <div ref={stage} className="site-stage" tabIndex={0} role="region" aria-label="Interactive site plan: drag to pan, plus or minus to zoom" data-zoom={camera.zoom.toFixed(3)} data-pan={`${camera.x.toFixed(2)},${camera.y.toFixed(2)}`} style={{aspectRatio:`${width}/${height}`,touchAction:camera.zoom>1?'none':'pan-y'}}
   onKeyDown={event=>{if(event.target!==event.currentTarget)return;const moves:Record<string,[number,number]>={ArrowLeft:[30,0],ArrowRight:[-30,0],ArrowUp:[0,30],ArrowDown:[0,-30]};if(moves[event.key]){event.preventDefault();update({...camera,x:camera.x+moves[event.key][0]/camera.zoom,y:camera.y+moves[event.key][1]/camera.zoom});}else if(['+','='].includes(event.key)){event.preventDefault();zoom(1.25);}else if(event.key==='-'){event.preventDefault();zoom(.8);}}}
   onPointerDown={press} onPointerMove={move} onPointerUp={release} onPointerCancel={release}>
   <svg ref={svg} viewBox={`0 0 ${width} ${height}`} aria-label={plan.label}>
    <g transform={`translate(${width/2} ${height/2}) scale(${camera.zoom}) translate(${-width/2+camera.x} ${-height/2+camera.y})`}>
     {plan.image?<image href={`${base}${plan.image}`} width={width} height={height} onError={()=>setImageError(true)}/>:<g transform={plan.transform}>{plan.shapes?.map((shape,i)=><path key={i} d={shape.d} className={`site-shape site-shape-${shape.kind}`} vectorEffect="non-scaling-stroke"/>)}</g>}
     <g className="site-plan-annotations" aria-hidden="true">
      {labels.map(a=><text key={a.lines.join(" ")} fontSize={14*u}>{a.lines.map((line,i)=><tspan key={i} x={a.x} y={a.y+16*i*u}>{line}</tspan>)}</text>)}
      {plan.north&&<g transform={`translate(${plan.north.x} ${plan.north.y})`}><path d={`M0 0 l${plan.north.dx} ${plan.north.dy}`} vectorEffect="non-scaling-stroke"/><path className="site-north-head" d="M-4 7 L0 -4 L4 7Z" transform={`translate(${plan.north.dx} ${plan.north.dy}) rotate(${Math.atan2(plan.north.dy,plan.north.dx)*180/Math.PI+90}) scale(${u})`}/><text x={plan.north.dx+(plan.north.dx<0?-18:8)*u} y={plan.north.dy+4*u} fontSize={14*u}>N</text></g>}
      {plan.scale&&<g><path d={`M${plan.scale.x} ${plan.scale.y-5} v10 m0 -5 h${plan.scale.length} m0 -5 v10`} vectorEffect="non-scaling-stroke"/><text x={plan.scale.x} y={plan.scale.y+5+15*u} fontSize={14*u}>{plan.scale.label}</text></g>}
     </g>
     {plan.features.map((f,i)=>{const active=f.id===featureId,open=active||room[i]/u>=25;return <g key={f.id} role="button" tabIndex={0} aria-label={`Inspect ${f.label}`} aria-pressed={active} className={`site-object${active?' active':''}`} onClick={()=>selectFeature(f.id)} onKeyDown={event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();selectFeature(f.id);}}} onPointerEnter={event=>{if(event.pointerType==='mouse')setNear(f.id);}} onPointerLeave={()=>setNear(null)} onFocus={()=>setNear(f.id)} onBlur={()=>setNear(null)}>
      <circle className="site-touch-target" cx={f.x} cy={f.y} r={Math.max(12,Math.min(22,room[i]/u/2))*u}/>{f.path&&<path d={f.path} className="site-feature-outline" vectorEffect="non-scaling-stroke"/>}
      <circle cx={f.x} cy={f.y} r={(open?15:9)*u} className="site-object-halo" vectorEffect="non-scaling-stroke"/><circle cx={f.x} cy={f.y} r={(open?11:4.5)*u} className="site-object-dot" vectorEffect="non-scaling-stroke"/>{open&&<text x={f.x} y={f.y+4.6*u} fontSize={14*u} textAnchor="middle">{i+1}</text>}
     </g>;})}
     <g aria-hidden="true">{named.map(name)}</g>
    </g>
   </svg>
   {imageError&&<p className="reference-image-error">The source image could not load. <a className="at-link" href={`${base}${plan.image}`} target="_blank" rel="noreferrer">Open the original figure</a></p>}
   <div className="site-zoom-controls at-set" role="group" aria-label="Plan view"><button aria-label="Zoom out site view" onClick={()=>zoom(1/1.3)} aria-disabled={camera.zoom<=1}><Minus size={17}/></button><button aria-label="Zoom in site view" onClick={()=>zoom(1.3)} aria-disabled={camera.zoom>=32}><Plus size={17}/></button><button aria-label="Fit site view" title="Show the whole plan" onClick={()=>update(fit)}><Maximize size={15}/></button></div>
  </div>
  <footer className="reference-plan-source">
   {p.onOverlay&&<button className="map-plan-overlay-button at-key" onClick={p.onOverlay}>Overlay site plan on map</button>}
   {alternatives.length>1&&<select className="at-field" aria-label="Source plan" value={plan.id} onChange={event=>p.onPlan(event.target.value)}>{alternatives.map(item=><option key={item.id} value={item.id}>{item.label}</option>)}</select>}
   {notes.length>0&&<p>{notes.map(a=>a.text).join('. ')}.</p>}
   <p><strong>{plan.source}</strong>. {plan.credit}{plan.sourceUrl&&<> <a className="at-link" href={plan.sourceUrl} target="_blank" rel="noreferrer">Original source</a></>}{plan.licenseUrl&&<> <a className="at-link" href={plan.licenseUrl} target="_blank" rel="noreferrer">Licence</a></>}</p>
   <LibraryReferences planIds={[plan.id]} compact/>
   <details className="at-group"><summary><span>Alignment &amp; scale</span>{place?.locationStatus!=="withheld"&&opening(plan.limit)&&<span className="at-value">{opening(plan.limit)}</span>}</summary>{place?.locationStatus==="withheld"&&/plac|register/i.test(plan.limit)&&!/^No geographic/.test(plan.limit)&&<p>The source’s own alignment, as it was drawn. The Atlas does not place this plan on the map.</p>}<p>{plan.limit}</p></details>
  </footer>
  <div className={`site-feature-list${pair?' site-feature-pairs':''}`} role="group" aria-label="Site structures">
   {groups.map(group=><div key={group.items[0].i} className="site-feature-group"><h3>{group.kind}</h3>
    {group.items.map(({f,i})=>{const active=f.id===featureId;return <Fragment key={f.id}>
     <button ref={active?row:undefined} aria-pressed={active} onClick={()=>{if(!active)return selectFeature(f.id);lastFeature.current=null;p.onFeature(null);}}><span>{i+1}</span>{f.label}{active&&<X size={15}/>}</button>
     {active&&<div className="reference-selected" ref={note}><FeatureNote feature={f} onRead={p.onRead}/></div>}
    </Fragment>;})}
   </div>)}
  </div>
 </section>;
}
