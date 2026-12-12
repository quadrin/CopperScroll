"use client";
import {useLayoutEffect,useRef} from 'react';
import {INTRO_PRIVATE_IMAGES} from './atlas-intro-media';
import {ColumnDiagram} from './atlas-intro-inventory-art';
import {CaveArt} from './atlas-story-cave';

const base=import.meta.env.BASE_URL??'/';
const firstClue='מערת העמוד';
const lines=['[ה]פתחין צופא מזרח','[ב]פתח הצפוני חפור','[א]מות שלוש שמ קלל','בו ספר אחד תחתו','ככ 42'];
function ramp(t:number,a:number,b:number){
 const v=Math.min(1,Math.max(0,(t-a)/(b-a)));
 return v*v*(3-2*v);
}

function Manuscript({selection,zoom}:{selection:number;zoom:number}){
 return <div className="investigation-passage investigation-source" style={{opacity:1-ramp(zoom,.22,.74)}}>
  {INTRO_PRIVATE_IMAGES?<div className="investigation-radiographs">{['12g','12c','12d'].map(tag=>
   <img key={tag} src={base+'introduction/entry25-'+tag+'.jpeg'} alt={'Published column VI radiograph '+tag.toUpperCase()+'; Entry 25 region.'}/>
  )}</div>:<ColumnDiagram progress={1} groups={1} select={selection} zoom={zoom}/>}
 </div>;
}

// Align the phrase with its real caption slot. The two boxes change size
// independently when the source wraps or the device rotates.
function MovingPhrase({travel}:{travel:number}){
 const source=useRef<HTMLSpanElement>(null);
 const moving=travel>0;
 useLayoutEffect(()=>{
  const anchor=source.current;
  if(!moving||!anchor)return;
  const slot=anchor.closest('.investigation-sticky')?.querySelector<HTMLElement>('.investigation-hebrew');
  if(!slot)return;
  const place=()=>{
   const a=anchor.getBoundingClientRect(),b=slot.getBoundingClientRect();
   const dx=b.left+b.width/2-a.left-a.width/2;
   const dy=b.top+b.height/2-a.top-a.height/2;
   const scale=parseFloat(getComputedStyle(slot).fontSize)/parseFloat(getComputedStyle(anchor).fontSize);
   anchor.style.setProperty('--phrase-x',dx+'px');
   anchor.style.setProperty('--phrase-y',dy+'px');
   anchor.style.setProperty('--phrase-scale',String(scale-1));
  };
  place();
  const observer=new ResizeObserver(place);observer.observe(anchor);observer.observe(slot);
  return ()=>observer.disconnect();
 },[moving]);
 return <span ref={source} className="story-phrase-anchor"><span style={{
  transform:`translate(calc(var(--phrase-x,0px) * ${travel}),calc(var(--phrase-y,0px) * ${travel})) scale(calc(1 + var(--phrase-scale,0) * ${travel}))`
 }}>{firstClue}</span></span>;
}

function Transcription({zoom,light}:{zoom:number;light:number}){
 const appear=ramp(zoom,.38,.9);
 const travel=ramp(light,.17,.92),isolate=ramp(light,0,.39);
 return <div className="investigation-passage investigation-hebrew-source" style={{opacity:appear}}>
  <div className="investigation-passage-text">
   <span className="investigation-source-label" style={{opacity:1-isolate}}>VI 1–6 · Entry 25</span>
   <p lang="he" dir="rtl" style={{color:`color-mix(in srgb,#99613b ${isolate*100}%,#523b26)`}}>
    <span style={{opacity:1-isolate}}>[ב]</span><MovingPhrase travel={travel}/><span style={{opacity:1-isolate}}> של שני</span>
   </p>
   {lines.map((line,i)=><p key={i} lang="he" dir="rtl" style={{
    opacity:(1-isolate)*ramp(zoom,.4+i*.055,.73+i*.05),
    transform:`translateY(${(1-appear)*(i+1)*3}px)`
   }}>{line}</p>)}
  </div>
 </div>;
}

// A position of zero shows the locator, one the transcription, and two the
// illustrated pillar. The same path works in either direction.
export function StoryPassage({position,selection=1}:{position:number;selection?:number}){
 const zoom=Math.min(1,position),light=Math.max(0,position-1);
 return <div className="story-passage" data-passage-position={position.toFixed(3)}>
  {zoom<.74&&<Manuscript selection={selection} zoom={zoom}/>}
  {light>0&&<div className="story-pillar-reveal" style={{opacity:ramp(light,.36,.96)}}>
   <CaveArt action={0} progress={ramp(light,.25,1)}/>
  </div>}
  {zoom>.38&&<Transcription zoom={zoom} light={light}/>}
 </div>;
}
