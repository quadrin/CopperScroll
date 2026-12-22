import type {GeoJSONSource,Map as LibreMap,Marker,PaddingOptions} from "maplibre-gl";
import type {Place} from "./atlas-types";

// The 3D view opens from the air, after Heinrich Berann's panoramas: from above
// the Dead Sea, looking west over the two areas where most of the proposed
// places lie. Each is a wide patch, because the scroll gives no exact spot.

/** A panorama needs a wide window. In a narrow one the 3D view opens on the entry. */
export const AIR_WINDOW="(min-width: 900px) and (min-height: 560px)";
/** Closer than this the patches have faded, and the places show. */
export const AIR_ZOOM=12.2;
export const SKY={"sky-color":"#8fb4c4","horizon-color":"#f8e6cf","fog-color":"#e9dcc8","sky-horizon-blend":.75,"horizon-fog-blend":.6,"fog-ground-blend":.55} as const;

// The areas are the finder's regions, drawn as loosely as they are meant.
const areas=[
  {id:"jerusalem",name:"Jerusalem",regions:["jerusalem"],centre:[35.225,31.777],reach:[.042,.045],label:[35.2,31.777]},
  {id:"jericho",name:"Jericho & Qumran",regions:["jericho","qumran"],centre:[35.43,31.825],reach:[.07,.125],label:[35.43,31.825]},
] as const;
/** The area a place lies in. A place without a spot on the map lies in none. */
export function areaOf(place:(Pick<Place,"lat">&{region?:string})|null|undefined){
  return place?.lat==null?null:areas.find(area=>(area.regions as readonly string[]).includes(place.region??""))?.id??null;
}

export function lookFromAir(map:LibreMap,padding:PaddingOptions,duration:number){
  const zoom=11.05+Math.log2(map.getContainer().clientWidth/1440);
  const pose={center:[35.385,31.8] as [number,number],zoom:Math.max(10.3,Math.min(11.7,zoom)),pitch:77,bearing:-88,elevation:0};
  map.setPadding(padding);
  if(duration)map.easeTo({...pose,duration,essential:false});else map.jumpTo(pose);
}

/** Lays the two areas on the ground and names them. Returns the way to take them off again. */
export function drawAreas(map:LibreMap,chosen:string|null,entry:string,go:(area:string)=>void){
  let gone=false;const names:Marker[]=[];
  const data={type:"FeatureCollection" as const,features:areas.map(({id,centre:[x,y],reach:[rx,ry]})=>({type:"Feature" as const,properties:{chosen:id===chosen},
    geometry:{type:"Polygon" as const,coordinates:[Array.from({length:97},(_,i)=>{const a=i%96/48*Math.PI;return [x+Math.cos(a)*rx,y+Math.sin(a)*ry];})]}}))};
  const source=map.getSource("air") as GeoJSONSource|undefined;
  if(source)source.setData(data);
  else{
    map.addSource("air",{type:"geojson",data});
    map.addLayer({id:"air-patch",type:"fill",source:"air",paint:{"fill-color":["case",["get","chosen"],"#c9713a","#7e9e76"],"fill-opacity":["interpolate",["linear"],["zoom"],11.6,["case",["get","chosen"],.3,.5],AIR_ZOOM,0]}});
    map.addLayer({id:"air-edge",type:"line",source:"air",paint:{"line-color":["case",["get","chosen"],"#8a4018","#1f4c41"],"line-width":2.4,"line-dasharray":[3,2],"line-opacity":["interpolate",["linear"],["zoom"],11.6,1,AIR_ZOOM,0]}});
  }
  void import("maplibre-gl").then(({Marker})=>{
    if(gone)return;
    const name=(element:HTMLElement,text:string,at:readonly [number,number])=>{
      element.classList.add("air-name");element.append(text);
      names.push(new Marker({element,opacityWhenCovered:"1"}).setLngLat([...at]).addTo(map));
    };
    for(const area of areas){
      const key=document.createElement("button");key.type="button";key.dataset.chosen=String(area.id===chosen);
      key.setAttribute("aria-label",`Go down to ${area.name}${area.id===chosen?`, where entry ${entry} is placed`:""}`);key.addEventListener("click",()=>go(area.id));
      name(key,area.name,area.label);
    }
    const sea=document.createElement("div");sea.className="water";name(sea,"Dead Sea",[35.52,31.71]);
  });
  return ()=>{
    gone=true;for(const marker of names)marker.remove();
    for(const id of ["air-edge","air-patch"])if(map.getLayer(id))map.removeLayer(id);
    if(map.getSource("air"))map.removeSource("air");
  };
}
