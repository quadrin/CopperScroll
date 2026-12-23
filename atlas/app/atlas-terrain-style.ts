import type { StyleSpecification } from "maplibre-gl";

// The regional locator shows physical geography. Archaeological geometry comes
// from the curated plans; contemporary urban tiles must not stand in for it.
export function terrainOnlyStyle(input: StyleSpecification): StyleSpecification {
 const style=structuredClone(input);
 style.layers=style.layers.filter(layer=>{
  const sourceLayer="source-layer" in layer?layer["source-layer"]??"":"";
  if(layer.type==="fill-extrusion")return false;
  if(/building|transportation|landuse|poi|aeroway|aerodrome|road|rail|boundary|housenumber/i.test(sourceLayer+" "+layer.id))return false;
  if(layer.type==="symbol")return /^(place|water_name|mountain_peak)$/.test(sourceLayer)&&!(sourceLayer==="place"&&(layer.minzoom??0)>=11.5);
  return layer.type==="background"||/water|landcover|hillshade|contour|earth|glacier/i.test(sourceLayer+" "+layer.id);
 });
 for(const layer of style.layers){
  if(layer.type==="background")layer.paint={...layer.paint,"background-color":"#e6d5b7"};
  if(layer.type==="fill")layer.paint={...layer.paint,"fill-color":/water/i.test(layer.id)?"#8fb9c1":"#d8c9a5"};
  if(layer.type==="line")layer.paint={...layer.paint,"line-color":/water/i.test(layer.id)?"#518596":"#a7977a"};
  if(layer.type==="symbol"){
   const place=(layer["source-layer"]??"")==="place";
   // Modern towns are for finding your way. They stay quieter than the sites,
   // and villages leave when the map comes close.
   if(place)layer.maxzoom=Math.min(layer.maxzoom??24,/city|town/.test(layer.id)?13.5:11.5);
   layer.paint={...layer.paint,"text-color":"#5a5745","text-halo-color":"#f3e7cf","text-halo-width":1.5};
   if(place){
    const {"text-anchor":anchor="center","text-offset":offset=[0,0],"text-font":font,...layout}=layer.layout??{};
    // The sites of Jerusalem cover the city's own dot, so its name stands beside them.
    const jerusalem=["==",["get","name:en"],"Jerusalem"];
    layer.layout={...layout,"text-field":["coalesce",["get","name:en"],["get","name_en"],["get","name:latin"],["get","name"]],
     "text-anchor":["case",jerusalem,"right",anchor],"text-offset":["case",jerusalem,["literal",[-1.5,.1]],["literal",offset]],
     ...(font?{"text-font":(font as string[]).map(name=>name.replace("Bold","Regular"))}:{})} as unknown as typeof layer.layout;
   }
  }
 }
 return style;
}
export const terrainFallback: StyleSpecification={version:8,sources:{},layers:[{id:"terrain-background",type:"background",paint:{"background-color":"#e6d5b7"}}]};
