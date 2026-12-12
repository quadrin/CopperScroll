"use client";
import {useEffect,useRef,useState} from 'react';
import {AnimatedWords} from './atlas-intro-words';
import {useStoryReducedMotion} from './atlas-story-mode';

type Stage='opening'|'inventory';
const clamp=(value:number)=>Math.max(0,Math.min(1,value));

// Each stop is inside a reading hold, after the illustration has resolved.
export const openingStops=[.16,.398,.744,.794,.844,.894,.944,.994];
export const inventoryStops=[.86/3,1.86/3,2.86/3];

// After a short scroll, finish only the current reveal. Never move the document
// or advance the narrative on a timer. A pause in the descent settles on the rolls.
function reveal(stage:Stage,p:number){
 if(stage==='inventory'){
  const i=Math.min(2,Math.floor(p*3));
  return {index:i,end:(i+.73)/3};
 }
 if(p<.24)return {index:0,end:p>.015?.073:0};
 if(p<.42)return {index:1,end:.372};
 if(p<.575)return {index:2,end:.53};
 const i=Math.max(0,Math.min(5,Math.floor((p-.70)*20)));
 return {index:3+i,end:.70+(i+.79)/20};
}

export function useScrollScene(stage:Stage='opening'){
 const ref=useRef<HTMLDivElement>(null);
 const [value,setValue]=useState(0);
 const reduced=useStoryReducedMotion();
 useEffect(()=>{
  const el=ref.current;
  if(!el||reduced)return;
  const sticky=el.querySelector<HTMLElement>(':scope > .story-sticky, :scope > .story-opening-sticky');
  let frame=0,tween=0,timer=0,last=-1,settled=-1,display=0;
  const update=()=>{
   frame=0;
   const rect=el.getBoundingClientRect(),height=sticky?.offsetHeight||document.documentElement.clientHeight;
   const p=clamp(-rect.top/Math.max(1,rect.height-height));
   if(stage==='inventory'){
    el.toggleAttribute('data-onstage',rect.top<=.5);
    if(rect.top>.5&&last<0)return;
   }
   if(last===p)return;
   const {index,end}=reveal(stage,p);
   const continuing=settled===index&&p>=last&&p<display;
   last=p;
   if(continuing)return;
   window.clearTimeout(timer);cancelAnimationFrame(tween);
   settled=-1;
   display=p;setValue(p);
   if(p>=end)return;
   timer=window.setTimeout(()=>{
    const from=performance.now();
    const duration=stage==='inventory'?455:index===1||index===2?900:545;
    settled=index;
    const finish=(now:number)=>{
     const t=clamp((now-from)/duration);
     display=p+(end-p)*t*t*(3-2*t);
     setValue(display);
     if(t<1)tween=requestAnimationFrame(finish);
    };
    tween=requestAnimationFrame(finish);
   },160);
  };
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(update);};
  schedule();window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);
  const observer=new ResizeObserver(schedule);observer.observe(el);
  return()=>{
   cancelAnimationFrame(frame);cancelAnimationFrame(tween);window.clearTimeout(timer);
   window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);observer.disconnect();
  };
 },[reduced,stage]);
 return {ref,value:reduced?1:value,reduced};
}
export function stepAt(value:number,count:number){return Math.min(count-1,Math.floor(value*count));}
// Each beat reserves its last third for reading the completed visual.
export function beatTiming(progress:number,count:number){
 const index=stepAt(progress,count),local=progress===1?1:(progress*count)%1;
 return {index,local,animation:Math.min(1,local/.65)};
}
export function Narration({lines,progress,reduced=false,readyAt=.65,visualReady}:{lines:string[];progress:number;reduced?:boolean;readyAt?:number;visualReady?:boolean}){
 const beat=beatTiming(progress,lines.length),ready=reduced||(visualReady??beat.local>=readyAt);
 // The illustration already completed its movement. Start the incoming
 // sentence on this frame, even after a fast multi-scene jump.
 const display=ready?beat.index:-1;
 return <div className="story-narration" data-static={reduced} data-beat={ready?beat.index:display} data-visual-beat={beat.index} data-visual-complete={ready} data-displayed-beat={display} data-transition={reduced?'steady':'in'} data-word-animation-complete={reduced||beat.animation===1}>{lines.map((line,i)=><p key={i} className={i===display?'story-line is-current':'story-line'} aria-hidden={!reduced&&i!==display}><AnimatedWords text={line} progress={display===beat.index?Math.max(0,Math.min(1,(beat.local-readyAt)/Math.max(.01,1-readyAt))):1} reduced={reduced}/></p>)}</div>;
}
