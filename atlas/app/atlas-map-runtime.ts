import type * as MapLibre from 'maplibre-gl';
import {terrainOnlyStyle,terrainFallback} from './atlas-terrain-style';
import {paintLand} from './atlas-land';

// Import the renderer and request the style in parallel. A navigation can
// start both before React has mounted the canvas. Never fetch on hover.
function startMap(){
 // One controller for both ends, leaving the page and running late:
 // AbortSignal.any is missing before Safari 17.4 and Firefox 124.
 const abort=new AbortController(),late=setTimeout(()=>abort.abort(),12000);
 const style=fetch("https://tiles.openfreemap.org/styles/liberty",{signal:abort.signal}).then(async response=>{
   if(!response.ok)throw Error("Basemap unavailable");
   return {style:paintLand(terrainOnlyStyle(await response.json())),fallback:false};
 }).catch(()=>({style:structuredClone(terrainFallback),fallback:true})).finally(()=>clearTimeout(late));
 const result=Promise.all([import("maplibre-gl"),style]);
 return {abort,result};
}
let pending:ReturnType<typeof startMap>|undefined;
export function warmAtlasMap(){
 if(pending)return;
 const task=pending=startMap();
 // A link can be interrupted before the map mounts. Limit the lifetime of
 // unclaimed warmups, and leave a fresh attempt possible on network errors.
 task.result.catch(()=>{if(pending===task)pending=undefined;});
 setTimeout(()=>{if(pending===task){pending=undefined;task.abort.abort();}},15000);
}
export function openAtlasMap(signal:AbortSignal){
 const task=pending??startMap();
 pending=undefined;
 signal.addEventListener("abort",()=>task.abort.abort(),{once:true});
 return task.result;
}

// Configure the shared worker pool before ANY map is constructed. Vite's hashed
// module directory does not contain MapLibre's default relative worker module.
export function configureAtlasMapWorkers(lib:Pick<typeof MapLibre,'setWorkerUrl'|'setWorkerCount'>){
 const base=import.meta.env.BASE_URL??'/';
 lib.setWorkerUrl(base+'maplibre/maplibre-gl-worker.mjs');
 lib.setWorkerCount(2);
}
