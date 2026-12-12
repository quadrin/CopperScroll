"use client";

import {useEffect,useLayoutEffect,useRef,useState} from 'react';
import {ArrowDown, ArrowLeft, ArrowRight, BookOpen, Clapperboard, List, X} from 'lucide-react';
import {entryCues} from './atlas-entry-investigation';
import {openingStops,inventoryStops} from './atlas-intro-motion';
import {useStoryReducedMotion} from './atlas-story-mode';
import './atlas-story-guide.css';

const entryStart=openingStops.length+inventoryStops.length;
const sceneCount=entryStart+entryCues.length;
const entryScene=(id:string)=>entryStart+entryCues.findIndex(cue=>cue.id===id);
const chapters=[
 {title:'The discovery',start:0},
 {title:'Opening the scroll',start:3},
 {title:'The inventory',start:openingStops.length},
 {title:'The cave of the pillar',start:entryScene('source')},
 {title:'Whose treasure?',start:entryScene('mystery')},
 {title:'Where would you start?',start:entryScene('preserve-directions')},
];
function chapterOf(scene:number){
 return chapters.reduce((current,item,i)=>scene>=item.start?i:current,0);
}
const lastPlace='copper-scroll.story.scene.v1';
function bookmark(){
 try {
  const n=Number(localStorage.getItem(lastPlace));
  return Number.isInteger(n)&&n>0&&n<sceneCount?n:null;
 }catch{return null;}
}

// Use actual section boundaries. The reading view lays everything out in
// ordinary document flow, while the film reserves just one sticky stage.
function measure(reduced:boolean){
 const top=(el:Element)=>el.getBoundingClientRect().top+window.scrollY;
 const opening=document.querySelector('.story-opening');
 if(!opening)return null;
 if(reduced){
  const scenes=Array.from(document.querySelectorAll('.story-opening-static-copy .story-line,.story-sequence-static>div,.entry-investigation-static>article'));
  if(scenes.length!==sceneCount)return null;
  const stops=scenes.map(el=>Math.max(0,top(el)-Math.min(84,innerHeight*.13)));
  return {stops,starts:stops.map(y=>y-12)};
 }
 const inventory=document.querySelector('.story-sequence-inventory');
 const example=document.querySelector('.entry-investigation');
 if(!inventory||!example)return null;
 const at=(el:Element)=>{
  const from=top(el),length=el.getBoundingClientRect().height-(el.firstElementChild?.clientHeight||innerHeight);
  return (p:number)=>from+p*length;
 };
 const first=at(opening),second=at(inventory),third=at(example);
 const starts=[.016,.24,.42,.75,.80,.85,.90,.95].map(first);
 const stops=openingStops.map(first);
 inventoryStops.forEach((stop,i)=>{
  starts.push(second(i/inventoryStops.length));stops.push(second(stop));
 });
 entryCues.forEach((_,i)=>{
  starts.push(third(i/entryCues.length));stops.push(third((i+.4)/entryCues.length));
 });
 return {starts,stops,chamber:first(.55),study:first(.575)};
}

type Layout=NonNullable<ReturnType<typeof measure>>;
type Cue=number|'chamber';
function sceneAt(layout:Layout,y:number){
 const next=layout.starts.findIndex(start=>start>y+1);
 return next===-1?sceneCount-1:next-1;
}
function adjacent(layout:Layout,cue:Cue,forward:boolean):Cue{
 if(cue==='chamber')return forward?2:1;
 if(layout.chamber!==undefined&&cue===(forward?1:2))return 'chamber';
 return cue+(forward?1:-1);
}
const storyKeys=['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'];
const reserved='input,select,textarea,[contenteditable],[role="slider"],[role="listbox"],.atlas-site-nav,.intro-atlas-overview,.investigation-further,.story-sources,.story-links';

type GuideProps={onMode:(reduced:boolean)=>void};
export default function StoryGuide({onMode}:GuideProps){
 const reduced=useStoryReducedMotion();
 const dialog=useRef<HTMLDialogElement>(null);
 const progress=useRef<HTMLDivElement>(null);
 const [scene,setScene]=useState(-1);
 const [resume,setResume]=useState(bookmark);
 const [credits,setCredits]=useState(false);
 const current=useRef(-1);
 const pending=useRef<number|null>(null);
 const travel=useRef<{frame:number;cue:Cue}|null>(null);
 const chapter=chapterOf(scene);
 const onCover=scene<0;

 function stopTravel(){
  if(travel.current)cancelAnimationFrame(travel.current.frame);
  travel.current=null;
 }

 function go(step:number){
  stopTravel();
  dialog.current?.close();
  pending.current=null;
  if(step<0){window.scrollTo({top:0,behavior:'instant'});return;}
  const layout=measure(reduced);
  if(!layout){pending.current=step;return;}
  window.scrollTo({top:layout.stops[step],behavior:'instant'});
 }

 function stepScene(forward:boolean){
  const layout=measure(reduced);
  if(!layout){if(forward)pending.current=0;return;}
  const y=window.scrollY;
  const scene=sceneAt(layout,y);
  const chamber=scene===2&&layout.study!==undefined&&y<layout.study;
  const from=travel.current?.cue??(chamber?'chamber':scene);
  const cue=adjacent(layout,from,forward);
  if(cue!=='chamber'&&(cue< -1||cue>=sceneCount))return;
  stopTravel();

  // Entry 25 already animates a complete illustration on every cue change.
  // Only the opening and inventory need to play through the intervening scroll.
  if(cue!=='chamber'&&(reduced||(scene>=entryStart&&cue>=entryStart))){
   go(cue);return;
  }
  const dest=cue==='chamber'?layout.chamber!:cue===-1?0:layout.stops[cue];
  // Skip the motionless part of the opening reading hold when setting off
  // for the cliff. The camera is stationary right up to this boundary.
  const start=scene===0&&cue===1?layout.starts[1]-1:y;
  const duration=cue==='chamber'||cue===1?1820:cue===2?1500:
   cue===entryStart?490:cue===openingStops.length?620:
   cue===6||cue===7||cue===9||cue===10?1210:
   Math.abs(dest-start)>innerHeight?1140:930;
  const play={frame:0,cue};
  let began:number|undefined;
  const frame=(now:number)=>{
   if(travel.current!==play)return;
   began??=now;
   const t=Math.min(1,(now-began)/duration);
   const ease=t*t*(3-2*t);
   window.scrollTo({top:start+(dest-start)*ease,behavior:'instant'});
   if(t<1)play.frame=requestAnimationFrame(frame);
   else travel.current=null;
  };
  travel.current=play;
  play.frame=requestAnimationFrame(frame);
 }
 function changeMode(){
  stopTravel();
  dialog.current?.close();
  pending.current=Math.max(0,current.current);
  onMode(!reduced);
 }
 function showSources(){
  stopTravel();
  dialog.current?.close();
  const notes=document.querySelector<HTMLDetailsElement>('.story-sources details');
  if(!notes)return;
  notes.open=true;
  notes.querySelector('summary')?.focus({preventScroll:true});
  notes.scrollIntoView({block:'start'});
 }
 useLayoutEffect(()=>{
  let layout=measure(reduced),frame=0;
  const track=()=>{
   frame=0;
   if(!layout)return;
   const y=window.scrollY;
   const {stops}=layout;
   const step=sceneAt(layout,y);
   const beyond=y>stops[sceneCount-1]+innerHeight*.45;
   if(step!==current.current){
    current.current=step;setScene(step);
    if(step>0&&!beyond){
     try{localStorage.setItem(lastPlace,String(step));}catch{/* Storage may be disabled. */}
     setResume(step);
    }
   }
   const fraction=Math.min(1,Math.max(0,y/stops[sceneCount-1]));
   if(progress.current)progress.current.style.transform='scaleX('+fraction+')';
   setCredits(beyond);
  };
  const refresh=()=>{
   layout=measure(reduced);
   if(!layout)return;
   if(pending.current!==null){
    const dest=layout.stops[pending.current];
    pending.current=null;
    window.scrollTo({top:dest,behavior:'instant'});
   }
   track();
  };
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(track);};
  const main=document.querySelector('.atlas-introduction main');
  const observer=new ResizeObserver(refresh);
  // Replacing Suspense can leave the overall height unchanged.
  const mounted=new MutationObserver(refresh);
  if(main){observer.observe(main);mounted.observe(main,{childList:true});}
  refresh();
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',refresh);
  return ()=>{
   observer.disconnect();mounted.disconnect();cancelAnimationFrame(frame);
   window.removeEventListener('scroll',schedule);window.removeEventListener('resize',refresh);
  };
 },[reduced]);

 useEffect(()=>{
  const interrupts=['wheel','touchstart','pointerdown','resize','blur'] as const;
  for(const event of interrupts)window.addEventListener(event,stopTravel,{passive:true});
  return ()=>{
   stopTravel();
   for(const event of interrupts)window.removeEventListener(event,stopTravel);
  };
 },[reduced]);

 useEffect(()=>{
  function keypress(e:KeyboardEvent){
   if(!storyKeys.includes(e.key)){
    if(!e.repeat)stopTravel();
    return;
   }
   if(e.defaultPrevented||e.altKey||e.metaKey||e.ctrlKey||e.shiftKey||e.isComposing)return;
   if(document.querySelector('dialog[open],[aria-modal="true"],.atlas-research-menu[open]'))return;
   if((e.target as Element)?.closest?.(reserved)||credits)return;
   const forward=e.key==='ArrowRight'||e.key==='ArrowDown';
   if(forward&&current.current===sceneCount-1&&!travel.current)return;
   e.preventDefault();
   if(!e.repeat)stepScene(forward);
  }
  window.addEventListener('keydown',keypress);
  return ()=>window.removeEventListener('keydown',keypress);
 });
 const modeText=reduced?'View with animation':'Read without animation';
 const ModeIcon=reduced?Clapperboard:BookOpen;
 return <>
  <div className="story-guide" data-cover={onCover} data-end={credits} data-scene={scene}>
   <div className="story-progress" aria-hidden="true"><div ref={progress}/></div>
   <div className="story-tools">
    {!onCover&&!credits&&<div className="story-arrows">
     <button type="button" aria-label="Previous scene" aria-keyshortcuts="ArrowLeft ArrowUp"
      title="Previous scene (← or ↑)" onClick={()=>stepScene(false)}><ArrowLeft size={16} aria-hidden/></button>
     <button type="button" aria-label="Next scene" aria-keyshortcuts="ArrowRight ArrowDown"
      title="Next scene (→ or ↓)" disabled={scene===sceneCount-1} onClick={()=>stepScene(true)}><ArrowRight size={16} aria-hidden/></button>
    </div>}
    <button type="button" className="story-contents" aria-label="Story chapters" aria-haspopup="dialog"
     onClick={()=>{stopTravel();dialog.current?.showModal();}}>
     <List size={17} aria-hidden/><span>Chapters</span>
    </button>
   </div>
   <nav aria-label="Jump to chapter" className="story-rail">
    {chapters.map(({title,start},i)=>
     <button key={title} aria-label={title} aria-current={chapter===i?'step':undefined}
       onClick={()=>go(start)}><span>{title}</span></button>
    )}
   </nav>
   <dialog className="story-menu" ref={dialog} aria-label="Story chapters"
    onClick={e=>{if(e.target===dialog.current)dialog.current.close();}}>
    <div>
     <header><h2>Chapters</h2><button type="button" aria-label="Close chapters" onClick={()=>dialog.current?.close()}><X size={20}/></button></header>
     <nav aria-label="Chapters">
      {chapters.map(({start,title},i)=><button type="button" key={start}
       aria-current={chapter===i?'step':undefined} onClick={()=>go(start)}>
       <span>0{i+1}</span>{title}{chapter===i&&<ArrowRight size={16} aria-hidden/>}
      </button>)}
     </nav>
     <button className="story-option" onClick={changeMode}><ModeIcon size={17} aria-hidden/>{modeText}</button>
     <button className="story-option" onClick={showSources}>Sources &amp; image credits</button>
     {!onCover&&<button className="story-option" onClick={()=>go(-1)}>Back to the beginning</button>}
     <p className="story-key-hint">Use → or ↓ for the next scene, ← or ↑ to go back.</p>
    </div>
   </dialog>
  </div>
  {onCover&&<div className="story-begin">
   <div>
    {resume!==null&&<button className="story-resume" onClick={()=>go(resume)}>
     <ArrowRight size={17} aria-hidden/>Continue from “{chapters[chapterOf(resume)].title}”
    </button>}
    <div className="story-start-actions">
     <button type="button" onClick={()=>stepScene(true)} aria-keyshortcuts="ArrowRight ArrowDown">
      <ArrowDown size={18} aria-hidden/>{reduced?'Begin reading':<span>Scroll<span className="story-key-start"> or press <kbd>→</kbd></span> to begin</span>}
     </button>
     <button type="button" onClick={changeMode}>{modeText}</button>
    </div>
   </div>
  </div>}
 </>;
}
