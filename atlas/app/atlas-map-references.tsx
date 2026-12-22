import SurveyEvidence from "./atlas-survey-evidence";
import {useState} from 'react';
import LibraryReferences from './atlas-library-references';
import references from './atlas-library-references.json';
import siteMedia from './atlas-site-media.json';
import type {SitePlan} from './atlas-explorer-model';
import type {Entry} from './atlas-types';
import type {ContextEvidenceView} from './atlas-context-evidence';
export type MapPanel="overview"|'plan'|'photos'|'sources'|'history'|'scholars'|'layers'|null;
type SiteVideo={id:string;title:string;channel?:string;note:string};
type SiteModel={uid:string;title:string;author:string;license:string;downloadable:boolean;faces:number;note:string};
const curatedVideos=siteMedia.videos as Record<string,SiteVideo[]>;
const curatedModels=siteMedia.models as Record<string,SiteModel[]>;
export function MapVideoReferences({placeId}:{placeId:string|null}){
 const builtIn=placeId?curatedVideos[placeId]??[]:[];
 const storageKey=`atlas-site-videos:${placeId??'unplaced'}`;
 const [custom,setCustom]=useState<SiteVideo[]>(()=>{try{return JSON.parse(localStorage.getItem(storageKey)??'[]').filter((v:{id?:string})=>typeof v.id==='string'&&/^[-\w]{11}$/.test(v.id));}catch{return[];}}),[selected,setSelected]=useState<string|null>(null),[url,setUrl]=useState(''),[error,setError]=useState('');
 function add(){try{const u=new URL(url);if(!['youtube.com','www.youtube.com','m.youtube.com','youtu.be','www.youtube-nocookie.com'].includes(u.hostname))throw Error();const id=u.hostname==='youtu.be'?u.pathname.slice(1):u.searchParams.get('v')??u.pathname.match(/\/(?:embed|shorts)\/([\w-]+)/)?.[1];if(!id||!/^[-\w]{11}$/.test(id))throw Error();if(![...builtIn,...custom].some(v=>v.id===id)){const next=[...custom,{id,title:'Added site video',note:'User-supplied reference; not a surveyed camera path or verified reconstruction.'}];setCustom(next);try{localStorage.setItem(storageKey,JSON.stringify(next));}catch{}}setSelected(id);setUrl('');setError('');}catch{setError('Enter a YouTube video link.');}}
 const videos=[...builtIn,...custom];
 return <><section className="map-media-references" aria-label="Site videos"><h3>Site videos</h3>
  {videos.length>0?<p>Videos are embedded from YouTube and remain their makers’ work. A video does not register the model’s position, date a feature or create a 360° capture.</p>:<p>No curated walkthrough video is attached to this site yet.</p>}
  {videos.map(video=><div key={video.id} className="media-item"><button aria-pressed={selected===video.id} onClick={()=>setSelected(selected===video.id?null:video.id)}><strong>{video.title}</strong>{video.channel&&<span>{video.channel}</span>}<small>{video.note}</small></button>
   {selected===video.id&&<><iframe title="Site reference video" src={`https://www.youtube-nocookie.com/embed/${video.id}`} allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/><p className="map-media-limit">If playback is unavailable, check the network connection or the video’s embedding permissions. <a className="at-link" href={`https://www.youtube.com/watch?v=${video.id}`} target="_blank" rel="noreferrer">Open on YouTube</a></p></>}</div>)}
  <form className="media-add" noValidate onSubmit={event=>{event.preventDefault();add();}}><label>YouTube link<input className="at-field" aria-label="YouTube site video URL" value={url} onChange={e=>setUrl(e.target.value)} type="url"/></label><button className="at-key">Show video here</button>{error&&<p role="alert">{error}</p>}</form>
 </section>
 <MapModelReferences placeId={placeId}/></>;
}
export function MapModelReferences({placeId}:{placeId:string|null}){
 const models=placeId?curatedModels[placeId]??[]:[];
 const [selected,setSelected]=useState<string|null>(null);
 if(!models.length)return null;
 return <section className="map-media-references map-model-references" aria-label="3D models"><h3>3D models</h3>
  <p>Third-party photogrammetry and scans, shown in Sketchfab’s viewer. They are not georeferenced, not surveyed plans and not the atlas’s source-based models. Each stays under its maker’s licence.</p>
  {models.map(m=><div key={m.uid} className="media-item"><button aria-pressed={selected===m.uid} onClick={()=>setSelected(selected===m.uid?null:m.uid)}><strong>{m.title}</strong><span>{m.author} · {m.license}{m.downloadable?' · downloadable':''}</span>{m.note&&<small>{m.note}</small>}</button>
   {selected===m.uid&&<><iframe className="map-model-embed" title={`3D model: ${m.title}`} src={`https://sketchfab.com/models/${m.uid}/embed?autostart=1&ui_infos=0&ui_watermark_link=1`} allow="autoplay; fullscreen; xr-spatial-tracking" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/><p className="map-media-limit">Model: <a className="at-link" href={`https://sketchfab.com/3d-models/${m.uid}`} target="_blank" rel="noreferrer">{m.title}</a> by {m.author} on Sketchfab · {m.license}. Loading needs an internet connection.</p></>}</div>)}
 </section>;
}
export function MapSourceReferences({plan,placeId,assumptions,entry}:{plan?:SitePlan;placeId:string|null;assumptions:string[];entry:Entry;onInspect?:(view:ContextEvidenceView,record?:string)=>void}){
 const [scan,setScan]=useState<string|null>(null);
 const planRefs:Record<string,{sourceId:string;locator:string}[]>=references.planReferences;
 const files:Record<string,{driveId:string;title:string}>=references.sources;
 return <div className="map-media-references flow-sources">
  {plan&&<section aria-label="Site plan source"><h3>Site plan</h3>
   <p><strong>{plan.source}</strong>. {plan.credit}{plan.sourceUrl&&<> <a className="at-link" href={plan.sourceUrl} target="_blank" rel="noreferrer">Original source</a></>}{plan.licenseUrl&&<> <a className="at-link" href={plan.licenseUrl} target="_blank" rel="noreferrer">Licence</a></>}</p>
   {(planRefs[plan.id]??[]).map(ref=>{const id=files[ref.sourceId].driveId;return <div key={ref.sourceId}><button className="at-key" aria-expanded={scan===id} onClick={()=>setScan(scan===id?null:id)}>View library scan here</button>{scan===id&&<><iframe title="Google Drive source scan" className="map-drive-scan" src={`https://drive.google.com/file/d/${id}/preview`} allowFullScreen/><p>Drive access follows your account’s permissions.</p></>}</div>;})}
   <details className="at-group"><summary>Alignment &amp; scale</summary><p>{plan.limit}</p></details>
  </section>}
  {assumptions.length>0&&<details className="at-group"><summary>Model sources and assumptions</summary><ul>{assumptions.map(a=><li key={a}>{a}</li>)}</ul></details>}
  <SurveyEvidence entryId={entry.id} placeId={placeId}/>
  <LibraryReferences planIds={plan?[plan.id]:[]} placeId={placeId}/>
 </div>;
}
