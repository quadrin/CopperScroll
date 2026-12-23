import * as T from 'three';
import {MercatorCoordinate,type Map,type CustomLayerInterface} from 'maplibre-gl';
import {buildQumranPilot,fitQumranGround,PILOT_ACCURACY} from './atlas-qumran-pilot';
import {buildModel,type BuildOptions,type ModelGeometry} from './atlas-model-geometry';
import type {SitePlan} from './atlas-explorer-model';
import type {Place} from './atlas-types';
import {disposeSiteScene} from './atlas-site-materials';
import {createSiteSky} from './atlas-site-sky';
import {createWalkWorld,pullNearPlane,type WalkWorld} from './atlas-walk-physics';
import {createWalkAvatar,type WalkPose} from './atlas-walk-avatar';
import {applyMinecraftBuild,type MinecraftBuild} from './atlas-minecraft';
import {elevationAt} from './atlas-model-landscape';
import {blendBench,blendSiteGround,blendPilot,weatheredBank,type ModelRelief} from './atlas-model-relief';
import {createWalkSigns,walkSignItems,type WalkSigns} from './atlas-walk-signs';
import {createWalkMeasure,pickSurface,type WalkMeasure} from './atlas-walk-measure-overlay';
import type {MeasurePoint} from './atlas-walk-measure';
import type {Ink,InkSetting} from './atlas-ink';
import terrainPatches from './atlas-model-terrain.json';

export const SITE_LAYER_ID='source-site-detail';
export type MapSiteRuntime={model:ModelGeometry;style:'minecraft'|'smooth'|'drawn';span:number;anchor:[number,number];baseElevation:()=>number;collisionWorld:()=>WalkWorld;setWalker:(pose:WalkPose|null)=>void;setSigns:(on:boolean)=>void;location:(x:number,z:number)=>[number,number];local:(lng:number,lat:number)=>[number,number];focus:(featureId?:string)=>void;setFeature:(id:string|null)=>void;renderedFrames:number;meshCount:number;vertexCount:number;
 // The measuring tool and photo viewpoints at eye level: the drawn surface under a canvas point (from the last
 // frame drawn while walking), the measurement to draw, and the walkable ground under a point.
 pick:(clientX:number,clientY:number)=>MeasurePoint|null;setMeasure:(points:MeasurePoint[])=>void;groundAt:(x:number,z:number)=>number|null};
export function createMapSiteLayer(map:Map,plan:SitePlan,place:Place,onReady:(runtime:MapSiteRuntime)=>void,onFailure:(message:string)=>void,build:MinecraftBuild|null=null,options:BuildOptions&{relief?:ModelRelief|null;ink?:((setting:InkSetting)=>Ink)|null}={}):CustomLayerInterface {
 const relief=!build&&options.relief?.id===place.id&&plan.placeIds.includes(place.id)?options.relief:null;
 const anchor:[number,number]=[place.lon!,place.lat!],origin=MercatorCoordinate.fromLngLat(anchor),scale=origin.meterInMercatorCoordinateUnits();
 const scene=new T.Scene(),camera=new T.Camera(),sky=createSiteSky(),avatar=createWalkAvatar(),lantern=new T.PointLight('#ffd9a0',22,16,1.6);let renderer:T.WebGLRenderer|undefined,model:ModelGeometry|undefined,runtime:MapSiteRuntime|undefined,world:WalkWorld|undefined,signs:WalkSigns|undefined,measure:WalkMeasure|undefined,ink:Ink|undefined,lastProjection:T.Matrix4|null=null;
 let collisionDirty=true;
 let terrainDirty=true,lastBase=NaN,lastCameraElevation=NaN;
 const terrainChanged=()=>{terrainDirty=true;map.triggerRepaint();};
 const terrainLoaded=(e:{sourceId?:string;isSourceLoaded?:boolean})=>{if(e.sourceId==='terrain'&&e.isSourceLoaded){baseElevation();terrainChanged();}};
 const location=(x:number,z:number):[number,number]=>{const p=new MercatorCoordinate(origin.x+x*scale,origin.y+z*scale).toLngLat();return[p.lng,p.lat];};
 const local=(lng:number,lat:number):[number,number]=>{const p=MercatorCoordinate.fromLngLat([lng,lat]);return[(p.x-origin.x)/scale,(p.y-origin.y)/scale];};
 const knownElevations=new globalThis.Map<string,number>();
 const terrainElevation=(at:[number,number],fallback=0)=>{
  const terrain=map.getTerrain();if(!terrain)return 0;
  const factor=terrain.exaggeration??1,key=at.join(','),value=map.queryTerrainElevation(at);
  // MapLibre returns zero for missing DEM coverage during a tile refresh. Keep
  // an already loaded sample rather than moving this fixed site to sea level.
  if(value!=null&&value!==0)knownElevations.set(key,value/factor);
  return knownElevations.has(key)?knownElevations.get(key)!*factor:fallback;
 };
 const baseElevation=()=>terrainElevation(anchor);
 return {id:SITE_LAYER_ID,type:'custom',renderingMode:'3d',
  onAdd(_map,gl){try{
   if(plan.id==='qumran-ilan'){
    const root=buildQumranPilot(relief?weatheredBank:undefined),markers=new globalThis.Map<string,T.Vector3>();
    for(const feature of plan.features)markers.set(feature.id,new T.Vector3((feature.x+120-381)*.2,2,(feature.y+1080-1240)*.2));
    model={root,markers,selectable:[],roof:new T.Group(),note:'Qumran aqueduct segment · published plan relationships',units:'relative',framing:new T.Box3(new T.Vector3(-48,0,-15),new T.Vector3(48,10,24)),landscape:{context:'Source-relative rock setting',credit:'Ilan–Amit 1989 p. 283 Fig. 1; Davey CJD979 (1974); geometry and placement illustrative',mapped:false},assumptions:[PILOT_ACCURACY.limit,'Channel and branch relationships follow Ilan–Amit 1989 p. 283 Fig. 1. The local frame is an approximate display alignment at the gazetteer anchor, not a registered survey.','Rock faces, masonry courses, tunnel cross-section and elevations are illustrative. This partial aqueduct model does not reconstruct the whole Qumran settlement.','Basin 2 and the dam proposed at point 4 follow Ilan–Amit 1989 Fig. 1. Ilan–Amit 2002 Fig. 1 (p. 381) draws a heavy dashed line from point 3 to point 4 across the basin’s east side, with the proposed dam discussed on pp. 381–382. No surviving dam remains are reported: copper marks a published reconstruction. Basin depth and dam height and width are illustrative.']};
    if(relief)blendPilot(model,relief);
   }else{
    model=buildModel(plan,{...options,placeId:place.id,blendBench:relief&&!options.terrain?blendBench:undefined});
    if(relief)blendSiteGround(model,relief);
   }
   // How far each feature reaches, taken before a block build replaces its parts.
   model.root.updateMatrixWorld(true);
   const extents=new globalThis.Map<string,T.Box3>(),reaches=new globalThis.Map<string,number>();
   model.root.traverse(o=>{
    const id=o.userData.featureId as string|undefined;if(!id)return;
    extents.set(id,(extents.get(id)??new T.Box3()).expandByObject(o));
   });
   for(const [id,box] of extents){const size=box.getSize(new T.Vector3());reaches.set(id,Math.max(size.x,size.z));}
   if(build){
    // The block build's ground was fitted once to this terrain patch when it was exported.
    const patch=(terrainPatches as Record<string,Parameters<typeof elevationAt>[0]>)[place.id];
    if(plan.id==='qumran-ilan')fitQumranGround(model.root,(x,z)=>patch?elevationAt(patch,x,z):0);
    applyMinecraftBuild(model,build,plan.id);
   }
   // Feature signs over the canvas while walking (atlas-walk-signs.ts).
   signs=createWalkSigns(map.getContainer(),walkSignItems(plan,model.markers,model.assumptions));measure=createWalkMeasure(map.getContainer());
   scene.add(model.root);scene.add(sky.mesh);
   // A walker carries a warm lantern, so that cave walls the sun cannot reach still show their shape.
   lantern.visible=false;scene.add(lantern);
   const span=Math.max(model.framing.getSize(new T.Vector3()).x,model.framing.getSize(new T.Vector3()).z);
   scene.add(new T.HemisphereLight('#dbe7ef','#756a52',1.15));
   const sun=new T.DirectionalLight('#fff1d8',3.1),middle=model.framing.getCenter(new T.Vector3());sun.position.set(middle.x-span*.8,span*1.3,middle.z+span*(relief?-.65:.65));sun.target.position.set(middle.x,0,middle.z);scene.add(sun.target);sun.castShadow=true;
   const reach=Math.max(35,span*.75);Object.assign(sun.shadow.camera,{left:-reach,right:reach,top:reach,bottom:-reach,near:.5,far:span*5});sun.shadow.camera.updateProjectionMatrix();
   sun.shadow.mapSize.setScalar(window.matchMedia('(max-width: 700px)').matches?1024:2048);sun.shadow.bias=-.00015;sun.shadow.normalBias=Math.max(.025,span/2500);sun.shadow.radius=2;scene.add(sun);
   renderer=new T.WebGLRenderer({canvas:map.getCanvas(),context:gl});renderer.autoClear=false;
   renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
   renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
   if(!build)ink=options.ink?.({map,renderer,scene,model,planId:plan.id,layer:options.layer});
   model.root.updateMatrixWorld(true);
   let meshCount=0,vertexCount=0;model.root.traverse(o=>{if(o instanceof T.Mesh){meshCount++;vertexCount+=o.geometry.getAttribute('position').count*(o instanceof T.InstancedMesh?o.count:1);}});
   runtime={model,style:build?'minecraft':ink?'drawn':'smooth',span,anchor,baseElevation,location,local,meshCount,vertexCount,renderedFrames:0,
    collisionWorld(){if(collisionDirty||!world){world=createWalkWorld(model!.root);collisionDirty=false;}return world;},
    setSigns(on){signs?.setEnabled(on);map.triggerRepaint();},
    pick(clientX,clientY){if(!lastProjection||!model)return null;const r=map.getCanvas().getBoundingClientRect();if(!r.width||!r.height)return null;const p=pickSurface(model.root,lastProjection,(clientX-r.left)/r.width*2-1,1-(clientY-r.top)/r.height*2);return p?[p.x,p.y,p.z]:null;},
    setMeasure(points){measure?.set(points);map.triggerRepaint();},
    groundAt(x,z){return runtime!.collisionWorld().floor(x,z,1000,-1000)?.height??null;},
    setWalker(pose){avatar.update(pose);lantern.visible=!!pose;if(pose)lantern.position.set(pose.feet[0],pose.feet[1]+1.5,pose.feet[2]);map.triggerRepaint();},
    focus(featureId){
     const point=featureId?model?.markers.get(featureId):undefined,frame=model?.framing.getCenter(new T.Vector3());
     const center=point?location(point.x,point.z):frame?location(frame.x,frame.z):anchor;
     // Fit what is asked for in the space left by the actual map controls. Only
     // the camera changes, and a feature stays at its precise center.
     const {clientWidth:w,clientHeight:h}=map.getContainer(),padding=map.getPadding() as Required<ReturnType<Map["getPadding"]>>;
     const zoom=Math.max(17,Math.min(21.2,21-Math.log2(Math.max(span,20)/40)));
     const view={center,zoom,pitch:55,bearing:map.getBearing(),padding};
     if(point){
      // Whole, with some ground around it. The tilt takes two fifths of its depth.
      const reach=Math.max(12,reaches.get(featureId!)??0);
      const pixels=.6*Math.min((w-padding.left-padding.right)/reach,(h-padding.top-padding.bottom)/(.6*reach));
      view.zoom=Math.max(15.7,Math.min(22,Math.log2(pixels/(512*scale))));
     }else if(model&&frame){
      const size=model.framing.getSize(new T.Vector3());
      const aqueduct=plan.id==='qumran-ilan';
      const fit=Math.min(1,(w-padding.left-padding.right)/(zoom>19?1150:900),aqueduct?1:(h-padding.top-padding.bottom)/655);
      const ratio=Math.min(1,Math.max(.62,size.x/(size.z||1)));
      if(plan.traced==='jericho-pools-complex'){
       // The pool court sits off-center in this registered plan.
       view.center=location(frame.x-24,frame.z-24);
       view.zoom+=w<=700?.25:.04;
      }
      if(model.root.userData.fitHilltop)view.zoom-=w<=700?.38:.2;
      if(!aqueduct&&w>700)view.zoom+=Math.log2(.92*ratio**.35);
      view.zoom=Math.max(15.7,view.zoom+Math.log2(Math.max(.16,fit)));
     }
     if(map.getTerrain()){map.stop();map.jumpTo({...view,elevation:baseElevation()});}
     else map.flyTo({...view,duration:window.matchMedia('(prefers-reduced-motion: reduce)').matches?0:1000});
    },
    setFeature(id){model?.root.traverse(o=>{const mesh=o as T.Mesh;if(!mesh.material)return;for(const m of Array.isArray(mesh.material)?mesh.material:[mesh.material]){const mat=m as T.MeshStandardMaterial;if(mat.emissive){mat.emissive.set(mesh.userData.featureId===id?'#aa6c31':'#000000');mat.emissiveIntensity=.2;}}});map.triggerRepaint();}
   };map.on('terrain',terrainChanged);map.on('sourcedata',terrainLoaded);onReady(runtime);map.triggerRepaint();
  }catch(e){onFailure(e instanceof Error?e.message:'Site geometry could not load.');}},
  render(_gl,args){if(!map.getCanvas().dataset.walkPosition){signs?.update(null);measure?.update(null);lastProjection=null;}if(!renderer||!model||!runtime||map.getZoom()<15.5||(!map.getCanvas().dataset.walkPosition&&map.getCanvas().dataset.archiveOverlay))return;
   const base=baseElevation(),o=MercatorCoordinate.fromLngLat(anchor,base+.2);
   // Terrain loading can update the camera after the current frame's matrix was
   // prepared. Draw a follow-up frame so the model and map use the same height.
   const cameraElevation=map.getCenterElevation();
   const baseChanged=!Number.isFinite(lastBase)||Math.abs(base-lastBase)>.02;
   if(baseChanged||!Number.isFinite(lastCameraElevation)||Math.abs(cameraElevation-lastCameraElevation)>.02){terrainDirty||=baseChanged;lastBase=base;lastCameraElevation=cameraElevation;map.triggerRepaint();}
   if(terrainDirty&&plan.id==='qumran-ilan'&&!build){
    fitQumranGround(model.root,(x,z)=>map.getTerrain()?terrainElevation(location(x,z),base)-base:0,relief&&map.getTerrain()?26:8);
    collisionDirty=true;
    renderer.shadowMap.needsUpdate=true;terrainDirty=false;
   }
   const matrix=new T.Matrix4().makeTranslation(o.x,o.y,o.z).scale(new T.Vector3(scale,-scale,scale)).multiply(new T.Matrix4().makeRotationX(Math.PI/2));
   camera.projectionMatrix.fromArray(args.defaultProjectionData.mainMatrix).multiply(matrix);
   const walking=map.getCanvas().dataset.walkPosition?.split(',').map(Number),eye=new T.Vector3();
   // About 5 cm at eye level: closer than the 0.3 m body radius and the head's ceiling margin.
   if(walking)pullNearPlane(camera.projectionMatrix,10);
   if(walking){
    // Recover the camera origin from the matrix actually drawing this frame.
    // The character/HUD state alone cannot detect a displaced map camera.
    const origin=new T.Vector4(0,0,1,0).applyMatrix4(camera.projectionMatrix.clone().invert());
    eye.set(origin.x/origin.w,origin.y/origin.w,origin.z/origin.w);
    const canvas=map.getCanvas();canvas.dataset.walkCameraPosition=eye.toArray().map(n=>n.toFixed(3)).join(',');canvas.dataset.walkCameraError=eye.distanceTo(new T.Vector3(...walking)).toFixed(3);
    signs?.update(camera.projectionMatrix,eye);lastProjection=camera.projectionMatrix.clone();measure?.update(lastProjection);
   }
   sky.update(camera.projectionMatrix,eye,!!walking&&!ink);
   renderer.resetState();renderer.clearDepth();if(ink)ink.render(camera,eye,!!walking);else{renderer.render(scene,camera);avatar.render(renderer,map.getCanvas().clientWidth/map.getCanvas().clientHeight);}renderer.resetState();runtime.renderedFrames++;
   const canvas=map.getCanvas();canvas.dataset.siteFrames=String(runtime.renderedFrames);canvas.dataset.siteMeshes=String(runtime.meshCount);canvas.dataset.siteVertices=String(runtime.vertexCount);canvas.dataset.siteBuild=build?.header.id??(ink?'drawn':'smooth');
   canvas.dataset.siteElevation=base.toFixed(2);canvas.dataset.siteAnchor=new T.Vector3().applyMatrix4(camera.projectionMatrix).toArray().map(n=>n.toFixed(4)).join(',');
  },
  onRemove(){ink?.dispose();signs?.dispose();measure?.dispose();map.off('terrain',terrainChanged);map.off('sourcedata',terrainLoaded);disposeSiteScene(scene);avatar.dispose();scene.traverse(o=>{if(o instanceof T.DirectionalLight)o.shadow.dispose();});renderer?.dispose();for(const key of ['siteFrames','siteMeshes','siteVertices','siteBuild','siteElevation','siteAnchor'])delete map.getCanvas().dataset[key];}
 };
}
