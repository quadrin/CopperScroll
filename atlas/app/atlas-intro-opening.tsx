"use client";
import {useEffect,useRef,useState} from 'react';
import * as T from 'three';
import {Narration,beatTiming,useScrollScene} from './atlas-intro-motion';
import {AnimatedWords} from './atlas-intro-words';
import {ColumnDiagram} from './atlas-intro-inventory-art';
import {sheetPoint,SHEET_LENGTH_M} from './atlas-scroll-3d-model';

type Grid={extent:number;size:number;elevations:number[];centreElevation:number};
type Terrain={anchor:{lat:number;lon:number};verticalExaggeration:number;regional:Grid;middle:Grid;local:Grid};
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const smooth=(v:number)=>{const t=clamp(v);return t*t*(3-2*t);};
const base=import.meta.env?.BASE_URL??'/';
const openingCues=['discovery','qumran-setting','two-rolls','hebrew-writing','corrosion','reading-question','cut-curved-strips','twelve-columns'];
const openingCount=openingCues.length;
// Geography captions accompany the flight. Roll study begins after framing.
function openingProgress(value:number){
 if(value<.24)return clamp(value/.24)/openingCount;
 if(value<.42)return (1+clamp((value-.24)/.18))/openingCount;
 return (2+clamp((value-.70)/.30)*(openingCount-2))/openingCount;
}
// Complete the establishing move, then hold the camera while the first line is read.
function openingCameraProgress(value:number){
 if(value<.06)return value;
 if(value<.24)return .06;
 if(value<.42)return .06+.316*smooth((value-.24)/.116);
 // Let the pair rest on the chamber floor before showing the study view.
 if(value<.53)return .376+.194*smooth((value-.42)/.11);
 if(value<.575)return .57;
 if(value<.62)return .57+(value-.575)*(.05/.045);
 return value;
}
// Posters come from this camera and the same strip 13 texture. They are
// also used while the elevation grid and the first WebGL frame are loading.
function OpeningStill({progress,beat,study,columns}:{progress:number;beat:number;study:number;columns:number}){
 const name=progress<.05?'relief':progress<.30?'desert':progress<.47?'cliff':progress<.62?'chamber':
  ['rolls','writing','patina','cut','strips'][Math.max(0,Math.min(4,beat-2))];
 const path=base+'introduction/stills/';
 return <picture className="story-opening-fallback" style={{opacity:1-columns,top:4*study+'%',bottom:30*study+'%'}}>
  <source media="(orientation:portrait)" srcSet={path+'narrow-'+name+'.webp'}/>
  <img src={path+'wide-'+name+'.webp'} alt="" style={{objectFit:progress<.62?'cover':'contain'}}/>
 </picture>;
}

const plates:Record<number,[string,string]>={
 2:['chamber','Illustration of the two coiled rolls on the cave floor'],
 3:['writing','A roll showing the engraved surface of the copper'],
 6:['strips','The 23 curved strips arranged side by side'],
};

function DiscoveryReading({lines}:{lines:string[]}){
 return <div className="story-opening-static-copy">
  <div className="story-narration" data-static="true">
   {lines.map((line,i)=><p key={line} className="story-line">
    {plates[i]&&<picture>
     <img src={base+'introduction/stills/wide-'+plates[i][0]+'.webp'}
      width="1440" height={i===2?900:594} alt={plates[i][1]} loading="lazy"/>
    </picture>}
    <AnimatedWords text={line} reduced/>
   </p>)}
  </div>
 </div>;
}

export default function DesertOpening(){
 const {ref:openingRef,value:progress,reduced}=useScrollScene('opening'),host=useRef<HTMLDivElement>(null),qumran=useRef<HTMLSpanElement>(null),caveLabel=useRef<HTMLSpanElement>(null);
 const runtime=useRef<{update:(value:number)=>void}|null>(null),current=useRef(0);
 const [failed,setFailed]=useState(false),[ready,setReady]=useState(false);
 const value=reduced?0:progress,cameraValue=openingCameraProgress(value);
 useEffect(()=>{
  const element=host.current;if(!element)return;const el:HTMLDivElement=element;let disposed=false,renderer:T.WebGLRenderer|undefined,observer:ResizeObserver|undefined,disposeScene:(()=>void)|undefined;
  const controller=new AbortController();
  async function mount(){
   try{
    const response=await fetch(`${base}introduction/opening-terrain.json`,{signal:controller.signal});if(!response.ok)throw Error('Terrain unavailable');const data=await response.json() as Terrain;if(disposed)return;
    renderer=new T.WebGLRenderer({antialias:true,logarithmicDepthBuffer:true,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;el.appendChild(renderer.domElement);
    const scene=new T.Scene(),camera=new T.PerspectiveCamera(43,1,.015,120000);
    const background=new T.Color('#f1ece2'),night=new T.Color('#181b15'),paper=new T.Color('#f7f5ef');scene.background=background;
    const fill=new T.DirectionalLight('#fffaf2',1.4);scene.add(fill);scene.add(fill.target);
    const ambient=new T.HemisphereLight('#fffdf7','#77776c',1.8);scene.add(ambient);
    const sun=new T.DirectionalLight('#fffaf3',3);sun.position.set(5800,7200,20000);scene.add(sun);
    const terrainMat=new T.MeshStandardMaterial({vertexColors:true,roughness:1,flatShading:false,transparent:true});
    // The DEM dissolves into paper at its extent. Haze tracks the camera,
    // so the distant ridges lose contrast first on the descent.
    const range={value:24000};
    terrainMat.onBeforeCompile=shader=>{
     shader.uniforms.range=range;
     shader.vertexShader=shader.vertexShader.replace('#include <common>',`#include <common>
      varying float boundary;`).replace('#include <begin_vertex>',`#include <begin_vertex>
      boundary=max(abs(position.x),abs(position.z))/${(data.regional.extent/2).toFixed(1)};`);
     shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
      varying float boundary;
      uniform float range;`).replace('#include <color_fragment>',`#include <color_fragment>
      float haze=smoothstep(.84,1.93,vViewPosition.z/range);
      diffuseColor.a*=(1.-haze)*(1.-smoothstep(.59,1.,boundary));`);
    };
    // World-space limestone grain in the illustrative chamber only. A
    // slightly deformed sediment bed breaks up the flat procedural bands.
    // Switch from cave light to the paper background after depth testing.
    // This keeps the far walls from showing through the floor on the dissolve.
    const paperMix={value:0};
    const limestone=(material:T.MeshStandardMaterial,isFloor=false,exterior=false)=>{
     material.onBeforeCompile=shader=>{
      shader.uniforms.paperMix=paperMix;
      shader.uniforms.sand={value:isFloor};
      shader.uniforms.sunlit={value:exterior};
      shader.vertexShader=shader.vertexShader.replace('#include <common>',`#include <common>
       varying vec3 stone;`).replace('#include <begin_vertex>',`#include <begin_vertex>
       stone=position;`);
      shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
       varying vec3 stone;
       uniform float paperMix;
       uniform bool sand;
       uniform bool sunlit;
       float hashStone(vec2 p){
        vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
        q+=dot(q,q.yzx+33.33);
        return fract((q.x+q.y)*q.z);
       }
       float calcite(vec2 p){
        vec2 i=floor(p),f=fract(p);
        f=f*f*(3.-2.*f);
        return mix(mix(hashStone(i),hashStone(i+vec2(1,0)),f.x),
                   mix(hashStone(i+vec2(0,1)),hashStone(i+1.),f.x),f.y);
       }
      `).replace('#include <color_fragment>',`#include <color_fragment>
       vec2 uvStone=sand?stone.xz:stone.xy+stone.z*vec2(.31,.19);
       // Filter out grain smaller than a screen pixel on approach.
       float scale=sand?125.:4.;
       vec2 st=uvStone*scale;
       float fleck=calcite(st);
       float grain=calcite(st*4.65);
       float dust=hashStone(floor(st*15.));
       float fine=1.-smoothstep(.2,1.7,length(fwidth(st)));
       float grit=.83+.24*fleck+fine*(.18*(grain-.5)+.115*(dust-.5));
       if(sand){
        float pebble=smoothstep(.76,.96,fleck);
        grit+=pebble*(grain-.55)*1.35;
        // Broad occlusion and a tighter contact line beneath each roll.
        vec2 front=uvStone-vec2(.01,-1.94),rear=uvStone-vec2(-.106,-2.13);
        vec2 a=vec2(max(abs(front.x)-.112,0.),front.y);
        vec2 b=vec2(max(abs(rear.x)-.112,0.),rear.y);
        float d=min(length(a),length(b));
        grit*=mix(.06,1.,smoothstep(.0,.105,d));
        grit*=.48+.52*smoothstep(.02,.21,d);
       }
       diffuseColor.rgb*=grit;
      `).replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
       if(!sand){
        vec3 facet=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));
        normal=normalize(mix(normal,facet,.37));
       }
      `).replace('#include <colorspace_fragment>',`#include <colorspace_fragment>
       // The same warm value steps as the illustrated limestone. The wash
       // follows the geometry so it stays registered during the fly-through.
       if(sunlit){
        vec2 bed=vec2(stone.x+.32*stone.y,stone.y-.09*stone.x);
        float planes=calcite(bed*vec2(.92,1.66));
        float chips=calcite(bed*vec2(2.6,5.3)+.92*planes);
        float shade=dot(gl_FragColor.rgb,vec3(.25,.60,.15));
        float v=shade+.20*(planes-.5)+.088*(chips-.5)+.022*(fleck-.5);
        vec3 ochre=mix(vec3(.19,.124,.09),vec3(.41,.27,.18),smoothstep(.19,.23,v));
        ochre=mix(ochre,vec3(.582,.415,.28),smoothstep(.355,.40,v));
        ochre=mix(ochre,vec3(.703,.54,.382),smoothstep(.51,.55,v));
        ochre=mix(ochre,vec3(.807,.655,.47),smoothstep(.635,.674,v));
        ochre=mix(ochre,vec3(.906,.77,.577),smoothstep(.756,.79,v));
        ochre=mix(ochre,vec3(.983,.872,.704),smoothstep(.855,.89,v));
        gl_FragColor.rgb=mix(gl_FragColor.rgb,ochre,.76)+.016*(grain-.5);
       }
       gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(247.,245.,239.)/255.,paperMix);`);
     };
    };
    const origin=data.local.centreElevation,exaggeration=data.verticalExaggeration;
    function sample(grid:Grid,x:number,z:number){
     const fx=clamp(x/grid.extent+.5)*(grid.size-1),fz=clamp(z/grid.extent+.5)*(grid.size-1),ix=Math.min(grid.size-2,Math.floor(fx)),iz=Math.min(grid.size-2,Math.floor(fz)),tx=fx-ix,tz=fz-iz;
     const at=(a:number,b:number)=>grid.elevations[b*grid.size+a];
     return T.MathUtils.lerp(T.MathUtils.lerp(at(ix,iz),at(ix+1,iz),tx),T.MathUtils.lerp(at(ix,iz+1),at(ix+1,iz+1),tx),tz);
    }
    // One nonuniform mesh, with denser vertices near the approach. Source DEM
    // resolutions blend in height, never as overlapping transparent surfaces.
    const n=innerWidth<760?385:513,terrainGeo=new T.PlaneGeometry(data.regional.extent,data.regional.extent,n-1,n-1);terrainGeo.rotateX(-Math.PI/2);
    const pos=terrainGeo.getAttribute('position') as T.BufferAttribute,colors=new Float32Array(n*n*3);
    const low=new T.Color('#e6d8bd'),high=new T.Color('#ccc0a8'),lake=new T.Color('#5c908f'),color=new T.Color();
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){
     const index=j*n+i,tx=i/(n-1)*2-1,tz=j/(n-1)*2-1,x=Math.sign(tx)*tx*tx*data.regional.extent/2,z=Math.sign(tz)*tz*tz*data.regional.extent/2,r=Math.max(Math.abs(x),Math.abs(z));
     let h=sample(data.regional,x,z);h=T.MathUtils.lerp(h,sample(data.middle,x,z),1-smooth((r-4500)/1200));h=T.MathUtils.lerp(h,sample(data.local,x,z),1-smooth((r-850)/350));
     pos.setXYZ(index,x,(h-origin)*exaggeration,z);color.copy(low).lerp(high,clamp((h+250)/1100)).lerp(lake,smooth((-h-390)/30)*.85);colors.set([color.r,color.g,color.b],index*3);
    }
    terrainGeo.setAttribute('color',new T.BufferAttribute(colors,3));pos.needsUpdate=true;terrainGeo.computeVertexNormals();const terrainMesh=new T.Mesh(terrainGeo,terrainMat);scene.add(terrainMesh);
    // Local architecture is illustrative. The DEM supplies geographical context,
    // not a surveyed cave mouth or the lost ancient cliff/chamber surfaces.
    const chamber=new T.Group();chamber.rotation.y=Math.PI/2;scene.add(chamber);
    const cliffMaterial=new T.MeshStandardMaterial({vertexColors:true,roughness:1,transparent:true,side:T.DoubleSide});
    limestone(cliffMaterial,false,true);
    // A contiguous, stratified rock surface around the opening avoids a box
    // or a ring of decorative boulders. All chamber detail remains illustrative.
    const rings=196,around=320,cliffPositions:number[]=[],cliffColors:number[]=[],cliffIndices:number[]=[];
    // Aperiodic fracture and bedding detail in the illustrative rock face.
    function fracture(x:number,y:number){
     const i=Math.floor(x),j=Math.floor(y),u=smooth(x-i),v=smooth(y-j);
     const hash=(a:number,b:number)=>{
      const n=Math.sin(19.31*a+173.41*b)*43758.545;
      return n-Math.floor(n)-.5;
     };
     return T.MathUtils.lerp(T.MathUtils.lerp(hash(i,j),hash(i+1,j),u),T.MathUtils.lerp(hash(i,j+1),hash(i+1,j+1),u),v);
    }
    const cliffColor=new T.Color(),chalk=new T.Color('#fff1d8');
    for(let r=0;r<=rings;r++)for(let i=0;i<=around;i++){
     const angle=i/around*Math.PI*2,t=(r/rings)**2,ca=Math.cos(angle),sa=Math.sin(angle);
     // A battered lintel, recessed threshold and a sloping weathered shelf.
     // The silhouette is shared by the cliff and the dark throat behind it.
     const unit=(v:number)=>Math.sign(v)*Math.pow(Math.abs(v),.72);
     const rim=1+.13*fracture(ca*3,sa*4)+.055*fracture(ca*11,sa*14);
     const innerX=2.32*unit(ca)*rim*(1-.24*sa)+.25*sa;
     const innerY=1.61*unit(sa)*rim+.14*ca+.08;
     const x=T.MathUtils.lerp(innerX,120*ca,t),y=T.MathUtils.lerp(innerY,70*sa,t);
     const distance=Math.hypot(x-innerX,y-innerY);
     const warp=fracture(.22*x,.17*y)+.33*fracture(.92*x,.82*y);
     const bed=y-.082*x+.5*warp;
     const seam=(height:number,width:number)=>smooth((bed-height)/width);
     const mass=1.7*fracture(x*.135,bed*.19)+.58*fracture(x*.5,bed*.8);
     const shelf=.78*(seam(-2.63,.79)-seam(-1.82,.29))*smooth((9- Math.abs(x+1))/6);
     const brow=.85*(seam(1.63,.39)-seam(2.42,1.35))*smooth((7-Math.abs(x-.7))/4);
     const corner=.46*(seam(-.7,.35)-seam(.73,.87))*smooth((Math.abs(x)-1.8)/2.)*smooth((5-Math.abs(x))/2);
     const bedding=.38*fracture(x*.6,bed*1.62)+.14*fracture(x*1.23,bed*3.7);
     const shape=1.22+mass+bedding+shelf+brow+corner+.045*fracture(x*5,bed*8);
     const depth=smooth(distance/(.85+warp*.55));
     const z=T.MathUtils.lerp(-.56+warp*.28,shape,Math.sqrt(depth));
     cliffPositions.push(x,y,z);
     const ao=(.22+.78*smooth(distance/.45))*(.85+.15*warp+.16*mass);
     cliffColor.set('#dbb98f').lerp(chalk,clamp(.24+.32*brow+.33*warp));
     cliffColor.multiplyScalar(ao);
     cliffColors.push(cliffColor.r,cliffColor.g,cliffColor.b);
     if(r<rings&&i<around){const a=r*(around+1)+i,c=a+around+1;cliffIndices.push(a,c,a+1,a+1,c,c+1);}
    }
    const cliffGeo=new T.BufferGeometry();cliffGeo.setAttribute('position',new T.Float32BufferAttribute(cliffPositions,3));cliffGeo.setAttribute('color',new T.Float32BufferAttribute(cliffColors,3));cliffGeo.setIndex(cliffIndices);cliffGeo.computeVertexNormals();
    const facade=new T.Mesh(cliffGeo,cliffMaterial);chamber.add(facade);
    const floorMat=new T.MeshStandardMaterial({color:'#978164',roughness:1,transparent:true,vertexColors:true});
    limestone(floorMat,true);
    const floorGeo=new T.PlaneGeometry(48,28,160,110);floorGeo.rotateX(-Math.PI/2);const floorVertices=floorGeo.getAttribute('position') as T.BufferAttribute;
    const floorColors=new Float32Array(floorVertices.count*4);
    for(let i=0;i<floorVertices.count;i++){
     const x=floorVertices.getX(i),z=floorVertices.getZ(i);
     const falloff=smooth((Math.hypot(x,z+2)-.25)/.45);
     floorVertices.setY(i,falloff*(.074*fracture(x*3,z*2)+.033*fracture(x*7,z*10)));
     const shade=(.25+.75*smooth((z+5)/4))*(1-.75*smooth((Math.abs(x)-.65)/1.2));
     const alpha=1-smooth((Math.max(Math.abs(x)/24,Math.abs(z)/14)-.6)/.4);
     floorColors.set([shade,shade,shade,alpha],i*4);
    }
    floorGeo.setAttribute('color',new T.BufferAttribute(floorColors,4));floorGeo.computeVertexNormals();
    const floor=new T.Mesh(floorGeo,floorMat);floor.position.set(0,-1.59,-2);chamber.add(floor);
    const interiorMat=new T.MeshStandardMaterial({color:'#78604a',roughness:1,flatShading:false,transparent:true,side:T.DoubleSide,vertexColors:true});
    limestone(interiorMat);
    const tunnel=new T.BufferGeometry(),tunnelPoints:number[]=[],tunnelIndices:number[]=[],tunnelColors:number[]=[];
    for(let j=0;j<=48;j++)for(let i=0;i<=around;i++){
     const t=j/48,angle=i/around*2*Math.PI,u=smooth(t/.53);
     const ca=Math.cos(angle),sa=Math.sin(angle);
     const wobble=.16*fracture(ca*4+sa*2,t*7)+.095*fracture(ca*13+sa*19,t*21);
     const x=T.MathUtils.lerp(cliffPositions[i*3],3.05*ca*(1+wobble),u);
     const y=T.MathUtils.lerp(cliffPositions[i*3+1],2.1*sa*(1+wobble),u);
     const z=T.MathUtils.lerp(cliffPositions[i*3+2],-6.7,t);
     const shade=.032+.20*smooth(t/.62);
     tunnelPoints.push(x,y,z);
     tunnelColors.push(shade,shade,shade);
     if(j<48&&i<around){const b=j*(around+1)+i,c=b+around+1;tunnelIndices.push(b,c,b+1,b+1,c,c+1);}
    }
    tunnel.setAttribute('position',new T.Float32BufferAttribute(tunnelPoints,3));
    tunnel.setAttribute('color',new T.Float32BufferAttribute(tunnelColors,3));
    tunnel.setIndex(tunnelIndices);tunnel.computeVertexNormals();chamber.add(new T.Mesh(tunnel,interiorMat));
    const rearGeo=new T.PlaneGeometry(8,6,80,60);
    const back=rearGeo.getAttribute('position');
    for(let i=0;i<back.count;i++){
     const x=back.getX(i),y=back.getY(i);
     back.setZ(i,.5+.63*fracture(x*1.6,y*2)+.27*fracture(x*3,y*5)+.11*fracture(x*5,y*12));
    }
    rearGeo.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(back.count*3).fill(.052),3));
    rearGeo.computeVertexNormals();const rear=new T.Mesh(rearGeo,interiorMat);rear.position.z=-6.7;chamber.add(rear);
    const light=new T.PointLight('#ffe2bd',10,8,2);light.position.set(-1.1,.15,-2.95);chamber.add(light);
    // Photographic inscription detail, reused as an illustrative repeating surface.
    // This preserves real Hebrew grooves; it is not a reconstruction of the columns.
    const loader=new T.TextureLoader();
    const [manuscript,grooves]=await Promise.all([
     loader.loadAsync(`${base}scroll/strip13.webp`),
     loader.loadAsync(`${base}scroll/strip13-grooves.webp`).catch(()=>null)
    ]);
    if(disposed){manuscript.dispose();grooves?.dispose();return;}
    // The existing image-derived groove mask modulates the raking light.
    // Its response is illustrative, not a measurement of the incision depths.
    const anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
    function surface(source:T.Texture){
     const canvas=document.createElement('canvas');
     canvas.width=896;canvas.height=1664;
     const image=source.image as HTMLImageElement,ctx=canvas.getContext('2d')!;
     ctx.imageSmoothingQuality='high';
     ctx.drawImage(image,image.width*.236,image.height*.057,image.width*.581,image.height*.759,0,0,canvas.width,canvas.height);
     const texture=new T.CanvasTexture(canvas);
     texture.wrapS=T.RepeatWrapping;texture.repeat.x=12;texture.anisotropy=anisotropy;
     source.dispose();
     return texture;
    }
    const writingTexture=surface(manuscript),incisions=grooves?surface(grooves):writingTexture;
    writingTexture.colorSpace=T.SRGBColorSpace;
    const copper=new T.MeshStandardMaterial({map:writingTexture,bumpMap:incisions,bumpScale:.0005,metalness:.33,roughness:.61,color:'#efdcc1',side:T.DoubleSide});
    // The innermost turns are in shadow while the object is coiled. Light
    // reaches all the curved sections once the cuts have separated them.
    const open={value:0};
    function coilShade(material:T.MeshStandardMaterial){
     material.onBeforeCompile=shader=>{
      shader.uniforms.openSheet=open;
      shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
       uniform float openSheet;`).replace('#include <map_fragment>',`#include <map_fragment>
       float inner=smoothstep(.5,3.8,vMapUv.x);
       diffuseColor.rgb*=1.-inner*.89*(1.-openSheet);`);
     };
    }
    coilShade(copper);
    const roll=new T.Group(),stripGeometries:T.BufferGeometry[]=[];const segments=42;
    for(let strip=0;strip<23;strip++){
     const geometry=new T.BufferGeometry(),positions=new Float32Array((segments+1)*6),uvs=new Float32Array((segments+1)*4),indices:number[]=[];
     for(let i=0;i<=segments;i++){const u=(strip+i/segments)/23;uvs.set([u,0,u,1],i*4);if(i<segments){const a=i*2;indices.push(a,a+1,a+2,a+1,a+3,a+2);}}
     geometry.setAttribute('position',new T.BufferAttribute(positions,3));geometry.setAttribute('uv',new T.BufferAttribute(uvs,2));geometry.setIndex(indices);stripGeometries.push(geometry);roll.add(new T.Mesh(geometry,copper));
    }
    // Build the coiled surface once. Cutting separates rigid curved pieces;
    // no frame interpolates the continuous sheet towards an unrolled shape.
    const stripCentres:T.Vector3[]=[];
    for(let strip=0;strip<23;strip++){
     const geometry=stripGeometries[strip],positions=geometry.getAttribute('position') as T.BufferAttribute;
     for(let i=0;i<=segments;i++){const u=(strip+i/segments)/23*SHEET_LENGTH_M,[x,z]=sheetPoint(u,0,SHEET_LENGTH_M);positions.setXYZ(i*2,x-SHEET_LENGTH_M/2,-.15,z);positions.setXYZ(i*2+1,x-SHEET_LENGTH_M/2,.15,z);}
     positions.needsUpdate=true;geometry.computeVertexNormals();geometry.computeBoundingBox();geometry.computeBoundingSphere();stripCentres.push(geometry.boundingBox!.getCenter(new T.Vector3()));
    }
    roll.position.set(0,-1.49,-4);roll.rotation.z=Math.PI/2;chamber.add(roll);
    const secondCopper=copper.clone();coilShade(secondCopper);secondCopper.transparent=true;
    // A different section of the same registered texture faces the viewer.
    const secondMap=writingTexture.clone(),secondGrooves=incisions.clone();
    secondMap.offset.x=secondGrooves.offset.x=.37;
    secondCopper.map=secondMap;secondCopper.bumpMap=secondGrooves;
    const second=roll.clone(true);second.traverse(child=>{if(child instanceof T.Mesh)child.material=secondCopper;});second.position.set(-.02,-1.49,-4.24);second.rotation.z=Math.PI/2+.08;chamber.add(second);
    // Trace actual strip boundaries while the sheet is still coiled. Each
    // guide stays attached to the edge of its own rigid curved section.
    const cutMaterial=new T.LineBasicMaterial({color:'#ffe1af',transparent:true,opacity:0,depthWrite:false,toneMapped:false});
    const cutGuides=stripGeometries.slice(1).map((geometry,i)=>{
     const p=geometry.getAttribute('position');
     const line=new T.BufferGeometry().setFromPoints([
      new T.Vector3(p.getX(0),p.getY(0),p.getZ(0)),
      new T.Vector3(p.getX(1),p.getY(1),p.getZ(1))
     ]);
     const guide=new T.LineSegments(line,cutMaterial);
     roll.children[i+1].add(guide);
     return guide;
    });
    copper.polygonOffset=true;copper.polygonOffsetFactor=1;copper.polygonOffsetUnits=1;
    // Small diffuse contact shadows, separate from the photographic surface.
    // Two individual pools of shade keep the rolls grounded as light changes.
    const shadeCanvas=document.createElement('canvas');
    shadeCanvas.width=shadeCanvas.height=128;
    const shadeCtx=shadeCanvas.getContext('2d')!;
    const shade=shadeCtx.createRadialGradient(64,64,0,64,64,64);
    shade.addColorStop(0,'rgba(28,16,6,.96)');shade.addColorStop(.45,'rgba(39,26,16,.5)');shade.addColorStop(1,'rgba(48,40,28,0)');
    shadeCtx.fillStyle=shade;shadeCtx.fillRect(0,0,128,128);
    const shadeMap=new T.CanvasTexture(shadeCanvas);shadeMap.colorSpace=T.SRGBColorSpace;
    function shadow(){
     const material=new T.MeshBasicMaterial({map:shadeMap,depthWrite:false,transparent:true,toneMapped:false});
     const mesh=new T.Mesh(new T.PlaneGeometry(1,1),material);
     mesh.rotation.x=-Math.PI/2;mesh.renderOrder=1;chamber.add(mesh);
     return mesh;
    }
    const firstShadow=shadow(),secondShadow=shadow();
    const render=()=>{if(!disposed)renderer!.render(scene,camera);};
    const q=new T.Vector3((35.45941-data.anchor.lon)*111320*Math.cos(data.anchor.lat*Math.PI/180),15,(data.anchor.lat-31.74183)*111320);
    function label(node:HTMLSpanElement|null,position:T.Vector3,opacity:number){
     if(!node)return;const projected=position.clone().project(camera),visible=Math.abs(projected.x)<.88&&Math.abs(projected.y)<.88&&projected.z<1;
     node.style.opacity=String(visible?opacity:0);node.style.left=`${(projected.x+1)*50}%`;node.style.top=`${(1-projected.y)*50}%`;
    }
    function update(value:number){
     const p=Math.min(1,value/.62),story=openingProgress(value),cue=(i:number)=>smooth((story*openingCount-i)/.65),pair=cue(2),detail=cue(3),corrosion=cue(4),question=cue(5),cut=cue(6);
     const separation=smooth((cut-.45)/.55);
     const inside=smooth((p-.61)/.12),handoff=smooth((p-.93)/.07);
     const compact=camera.aspect<1.45,perRow=compact?8:23;
     const closeDistance=Math.max(.62,(.63+.07*handoff)/camera.aspect);
     if(p<=.54){
      const u=p/.54;
      // Accelerate gently from the opening view without a sudden pivot.
      const travel=u*(.42+.58*u);
      const d=23800*Math.pow(180/23800,travel),angle=.68*(1-smooth(u));
      const offset=(1-smooth(p/.115))*(camera.aspect<.9?.12:.24);
      const x=-d*Math.sin(angle)*offset,z=d*Math.cos(angle)*offset;
      range.value=d;
      camera.position.set(x+d*Math.cos(angle),d*(.62-.12*u),z+d*Math.sin(angle));
      camera.lookAt(x,d*(.06-.12*smooth(p/.1))*(1-smooth(u)),z);
     }else if(p<=.76){
      const u=(p-.54)/.22,d=180*Math.pow(1.8/180,u+.94*u*(1-u));
      camera.position.set(d,d*.5*(1-smooth(u*1.9))-.62*u,.9*Math.sin(Math.PI*u));
      camera.lookAt(-4*smooth(u),-1.42*smooth(u)-.43*Math.sin(Math.PI*u),0);
     }else{
      const u=smooth((p-.76)/.17),distance=5.8*Math.pow(closeDistance/5.8,u);
      camera.position.set(-4+distance,-1.42+distance*(.138+.21*u),.18*u);
      camera.lookAt(-4,-1.42-.03*u,.02*u);
     }
     if(value>.62){
      const shrink=smooth((value-.62)/.08);
      const framedDistance=Math.max(.74,.72/camera.aspect);
      const openDistance=Math.max(compact?1.75:.9,perRow*.126/(2*Math.tan(43*Math.PI/360)*camera.aspect));
      const studyDistance=T.MathUtils.lerp(framedDistance,.612-.042*corrosion+.038*question,detail);
      const distance=T.MathUtils.lerp(T.MathUtils.lerp(closeDistance,studyDistance,shrink),openDistance,separation);
      const tilt=.35+.26*pair-.35*detail+.053*corrosion+.54*question-.68*separation;
      camera.position.set(-4+distance,-1.42+tilt*distance,.18*(1-shrink)+.025*detail*(1-separation));
      camera.lookAt(-4+.043*detail*(1-separation),-1.45+.025*shrink,.02*(1-shrink)+(.047*detail-.038*corrosion+.023*question)*(1-separation));
     }
     el.dataset.curvedStrips=String(stripGeometries.filter(({boundingBox:box})=>box&&box.max.z-box.min.z>.001).length);
     el.dataset.cutSeparation=separation.toFixed(3);
     roll.children.forEach((child,i)=>{
      const row=Math.floor(i/perRow),count=Math.min(23-row*perRow,perRow);
      child.position.x=separation*(((count-1)/2-i%perRow)*.109-stripCentres[i].x);
      child.position.y=separation*(compact?(1-row)*.365:0);
      child.position.z=-separation*stripCentres[i].z;
     });
     open.value=separation;
     cutMaterial.opacity=(.52*question+.48*smooth(cut/.24))*(1-smooth(separation/.63));
     cutGuides.forEach(line=>{line.visible=cutMaterial.opacity>.001;});
     terrainMat.opacity=1-smooth((p-.46)/.08);terrainMat.depthWrite=terrainMat.opacity>.98;terrainMesh.visible=terrainMat.opacity>.001;
     paperMix.value=handoff;
     const rockOpacity=p>=1?0:smooth((p-.43)/.11);cliffMaterial.opacity=rockOpacity;cliffMaterial.depthWrite=rockOpacity>.98;floorMat.opacity=rockOpacity*smooth((p-.64)/.08);interiorMat.opacity=rockOpacity;floorMat.depthWrite=floorMat.opacity>.98;interiorMat.depthWrite=rockOpacity>.98;
     facade.visible=rockOpacity>.001;chamber.children.forEach(child=>{if(child instanceof T.Mesh)child.visible=rockOpacity>.001;});floor.visible=floorMat.opacity>.001;
     secondCopper.opacity=1-detail;
     second.position.set(T.MathUtils.lerp(-.112,-.127,handoff)-detail*.38,T.MathUtils.lerp(-1.516,-1.42,handoff),T.MathUtils.lerp(-4.19,-4,handoff));second.rotation.z=(1-handoff)*Math.PI/2;second.rotation.y=.26*pair+.17*(1-handoff);
     second.visible=secondCopper.opacity>.001&&p>.695;
     roll.visible=p>.695;
     roll.position.x=.127*handoff*(1-detail);
     roll.rotation.y=(-.19*pair-.54*detail+.62*corrosion-.27*question)*(1-separation)-.12*(1-handoff);
     copper.bumpScale=.0005+.0006*detail+.00024*corrosion;copper.roughness=.57+.13*corrosion;
     copper.color.set('#efdcc1').lerp(new T.Color('#c8e5da'),corrosion*(.76-.35*separation));
     roll.rotation.z=(1-handoff)*Math.PI/2;roll.position.y=T.MathUtils.lerp(-1.516,-1.42,handoff);
     for(const [object,shade] of [[roll,firstShadow],[second,secondShadow]] as const){
      shade.visible=p>.6&&object.visible&&separation<1;
      shade.position.set(object.position.x+.012+Math.sin(object.rotation.y)*.074*handoff,-1.552-.022*handoff,object.position.z+.061);
      shade.scale.set(.63-.33*handoff,.27,1);
      shade.material.opacity=(.93-.53*handoff)*(1-separation)*(object===second?secondCopper.opacity:1);
     }
     const exterior=smooth((p-.46)/.1);
     ambient.intensity=.89+.34*exterior-1.04*inside+handoff*.89;
     sun.position.set(5800+6800*exterior,7200+5400*exterior,20000-6500*exterior);
     sun.intensity=3.35-.55*exterior-2.74*inside+handoff*2.4;
     const reveal=smooth((p-.71)/.166);
     light.intensity=(.2+4.65*reveal)*(1-handoff);
     light.position.set(-1.42+.89*reveal,-.16-.54*reveal,-2.2-.92*reveal);
     renderer!.toneMappingExposure=.94+.15*inside+.09*handoff;
     fill.position.set(-3.42,-1.1,-.88-.38*detail+1.65*corrosion-.66*question);
     fill.target.position.set(-4,-1.42,0);fill.intensity=handoff*(1.55+1.95*detail-1.15*corrosion-.8*separation);
     background.set('#f1ece2').lerp(night,inside).lerp(paper,handoff);camera.updateMatrixWorld();
     label(qumran.current,q,1-smooth((p-.25)/.12));label(caveLabel.current,new T.Vector3(0,2.8,0),smooth((p-.4)/.08)*(1-smooth((p-.58)/.08)));
     render();
    }
    runtime.current={update};observer=new ResizeObserver(()=>{if(!renderer)return;const w=el.clientWidth,h=el.clientHeight;renderer.setSize(w,h);camera.aspect=w/Math.max(1,h);camera.updateProjectionMatrix();update(current.current);});observer.observe(el);
    const contextLost=(event:Event)=>{event.preventDefault();setFailed(true);};renderer.domElement.addEventListener('webglcontextlost',contextLost);
    disposeScene=()=>{renderer?.domElement.removeEventListener('webglcontextlost',contextLost);terrainGeo.dispose();facade.geometry.dispose();floor.geometry.dispose();chamber.traverse(child=>{if(child instanceof T.Mesh&&!stripGeometries.includes(child.geometry)&&child!==facade&&child!==floor)child.geometry.dispose();});stripGeometries.forEach(g=>g.dispose());cutGuides.forEach(line=>line.geometry.dispose());cutMaterial.dispose();secondMap.dispose();secondGrooves.dispose();writingTexture.dispose();if(incisions!==writingTexture)incisions.dispose();shadeMap.dispose();firstShadow.material.dispose();secondShadow.material.dispose();[terrainMat,cliffMaterial,floorMat,interiorMat,copper,secondCopper].forEach(m=>m.dispose());};
    update(current.current);setReady(true);
   }catch{if(!disposed&&!controller.signal.aborted)setFailed(true);}
  }
  void mount();return()=>{disposed=true;controller.abort();observer?.disconnect();disposeScene?.();renderer?.dispose();el.replaceChildren();runtime.current=null;};
 },[]);
 useEffect(()=>{current.current=cameraValue;runtime.current?.update(cameraValue);},[cameraValue,ready]);
 const flight=Math.min(1,cameraValue/.62),story=openingProgress(value),phase=flight<.36?'desert':flight<.6?'approach':flight<.82?'cave':story<6/openingCount?'scroll':'cut-strips';
 const rawOpeningBeat=beatTiming(story,openingCount),openingBeat=rawOpeningBeat.index===0?{...rawOpeningBeat,animation:clamp(rawOpeningBeat.local/.25)}:rawOpeningBeat,cue=(i:number)=>smooth((story*openingCount-i)/.65),inventoryReveal=0,columnsReveal=cue(7);
 const study=smooth((value-.62)/.08);
 const horizon=smooth(value/.06)*(1-smooth((value-.24)/.1));
 const caveShade=smooth((value-.32)/.04)*(1-smooth((value-.42)/.05));
 const discoveryLines=['In 1952, excavators entered a cave in the Judean Desert.','It was near Qumran, above the Dead Sea.','Inside, they found two rolls of copper.','Someone had engraved Hebrew words into the metal.','But corrosion had made it too brittle to unroll.','How could they read it?','In 1955–56, the rolls were carefully cut into 23 strips.','The pieces revealed twelve columns of writing.'];
 return <div className="story-opening" ref={openingRef} style={{background:value>=.62?'#f7f5ef':undefined}} data-object-study={study===1} data-progress={value.toFixed(3)} data-phase={phase} data-opening-beat={openingBeat.index} data-opening-cue={openingCues[openingBeat.index]} data-visual-complete={(ready||failed)&&openingBeat.animation===1} data-ready={ready} data-object="cut-curved-scroll" data-conservation="cut-while-coiled" data-surface="photographic-hebrew" data-reduced={reduced}>
  <div className="story-opening-sticky">
   <div className="story-opening-canvas" style={{opacity:failed?0:1-Math.max(inventoryReveal,columnsReveal),top:4*study+'%',bottom:30*study+'%'}} ref={host} role="img" aria-label="Scroll-driven journey across relief terrain of the Judean Desert to Qumran Cave 3, then inside an illustrative cave to the rolled Copper Scroll."/>
   {(!ready||failed)&&<OpeningStill progress={value} beat={openingBeat.index} study={study} columns={columnsReveal}/>}
   <div className="story-opening-final-art story-opening-columns" style={{opacity:columnsReveal}} aria-hidden={columnsReveal<.5}><ColumnDiagram progress={columnsReveal}/></div>
   <div className="story-opening-wash" style={{opacity:1-smooth(flight/.13)}}/>
   <div className="story-opening-wash" style={{opacity:horizon,background:'linear-gradient(transparent 43%,#f7f5ef99 71%,#f7f5ef66)'}}/>
   <div className="story-opening-wash" style={{opacity:caveShade,background:'linear-gradient(transparent 47%,#241c18b5 71%,#241c1888)'}}/>
   <h1 aria-label="What is the Copper Scroll?" style={{opacity:1-smooth((value-.015)/.045),transform:`translateY(${-flight*80}px)`}}>What is the <br/><AnimatedWords text="Copper Scroll?" progress={smooth(flight/.12)} reduced={reduced}/></h1>
   <span className="story-opening-place" ref={qumran}>Qumran</span><span className="story-opening-place" ref={caveLabel} style={{color:"#392410",fontSize:"15px",textShadow:"0 1px 2px #fff5dd,0 0 7px #ffefcd"}}>Cave 3 · 3Q</span>
   {!reduced&&<div className="story-opening-copy" style={{opacity:smooth(value/.025),color:flight>.54&&value<.62?'#f7f5ef':undefined,textShadow:flight>.54&&value<.62?'0 1px 10px #181b15':undefined}} aria-hidden={value===0}><Narration lines={discoveryLines} progress={story} readyAt={openingBeat.index===0?.25:.65} visualReady={(ready||failed)&&openingBeat.animation===1} /></div>}
  </div>
  {reduced&&<DiscoveryReading lines={discoveryLines}/>}
 </div>;
}
