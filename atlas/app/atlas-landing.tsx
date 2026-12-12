"use client";

import {useEffect, useRef, useState} from 'react';
import {ArrowUpRight, X} from 'lucide-react';
import {mountCopperPlate, openingLines} from './atlas-landing-plate';
import AtlasSiteNav, {sectionRoutes} from './atlas-site-nav';
import LandingInvestigation from './atlas-landing-investigation';
import translation from '../../text/translation_en.json';
import './atlas-landing.css';

const english = (['I 1', 'I 2', 'I 3', 'I 4'] as const).map(ref =>
  translation[ref].replace(/\{\{([^|}]+)\|[^}]+\}\}/g, '$1')
);

function CopperPlate(){
 const canvas=useRef<HTMLCanvasElement>(null);
 const group=useRef<HTMLDivElement>(null);
 const start=useRef<{x:number;y:number}|null>(null);
 const dragged=useRef(false);
 const [preview,setPreview]=useState<number|null>(null);
 const [pinned,setPinned]=useState<number|null>(null);
 const line=preview??pinned;
 useEffect(()=>{if(canvas.current)return mountCopperPlate(canvas.current);},[]);
 function clear(){
  setPreview(null);
  setPinned(null);
 }
 useEffect(()=>{
  if(pinned===null&&preview===null)return;
  const escape=(e:KeyboardEvent)=>{if(e.key==='Escape')clear();};
  const outside=(e:PointerEvent)=>{if(!group.current?.contains(e.target as Node))clear();};
  document.addEventListener('keydown',escape);
  document.addEventListener('pointerdown',outside);
  return ()=>{
   document.removeEventListener('keydown',escape);
   document.removeEventListener('pointerdown',outside);
  };
 },[pinned,preview]);

 return <div className="landing-inscription" ref={group} role="group" aria-label="Entry 1, column I, lines 1–4">
  <div className="landing-plate"
   onPointerDown={e=>{start.current={x:e.clientX,y:e.clientY};dragged.current=false;}}
   onPointerMove={e=>{
    if(start.current&&Math.hypot(start.current.x-e.clientX,start.current.y-e.clientY)>9)dragged.current=true;
   }}
   onPointerUp={()=>{start.current=null;}}
   onPointerCancel={()=>{start.current=null;dragged.current=true;}}
   onPointerLeave={()=>{start.current=null;setPreview(null);}}>
   <canvas ref={canvas} width="900" height="408" role="img" aria-label="Illustration of the opening four lines of the Copper Scroll engraved in copper, with changing light. This is a simulation, not a manuscript photograph."/>
   <div className="landing-engraving">
    {openingLines.map((hebrew,i)=>
     <button type="button" key={hebrew} aria-pressed={pinned===i} data-lit={line===i}
      onPointerEnter={e=>{if(e.pointerType!=='touch')setPreview(i);}}
      onPointerLeave={e=>{if(e.pointerType!=='touch')setPreview(null);}}
      onFocus={e=>{if(e.target.matches(':focus-visible'))setPreview(i);}}
      onBlur={()=>setPreview(null)}
      onClick={e=>{
       if(e.detail&&dragged.current)return;
       setPinned(pinned===i?null:i);setPreview(null);
      }}
      onKeyDown={e=>{
       if(e.key!=='ArrowUp'&&e.key!=='ArrowDown')return;
       e.preventDefault();
       const next=e.key==='ArrowUp'?e.currentTarget.previousElementSibling:e.currentTarget.nextElementSibling;
       if(next instanceof HTMLButtonElement)next.focus();
      }}>
      <span className="sr-only">Line {i+1}. <bdi lang="he" dir="rtl">{hebrew}</bdi> {english[i]}</span>
     </button>
    )}
   </div>
  </div>
  <div className="landing-shade"/>
  <div className="landing-gloss">
   {line===null?
    <p className="landing-instruction">
     <span className="landing-mouse-hint">Copper illustration · Hover over a line to translate</span>
     <span className="landing-touch-hint">Tap a line to translate<span className="landing-drag-hint"> · Drag to move the light</span></span>
    </p>:
    <p className="landing-translation"><span>I {line+1}</span>{english[line]}</p>}
   {pinned!==null&&<button type="button" aria-label="Close translation" onClick={clear}><X size={16} aria-hidden/></button>}
  </div>
 </div>;
}

export default function AtlasLanding({entry='21'}:{entry?:string}){
 const routes=sectionRoutes(entry);
 return <div className="atlas-landing">
  <a className="landing-skip" href="#landing-introduction" onClick={event=>{event.preventDefault();const introduction=document.getElementById('landing-introduction');introduction?.focus();introduction?.scrollIntoView();}}>Skip to introduction</a>
  <AtlasSiteNav active="home" entry={entry}/>
  <main>
   <section className="landing-hero" aria-labelledby="landing-title">
    <div className="landing-hero-text">
     <p className="landing-object-id">3Q15</p>
     <h1 id="landing-title">The Copper Scroll</h1>
     <p className="landing-question">An ancient manuscript gives directions to hidden gold and silver. <span>Can we still follow them?</span></p>
     <div className="landing-actions">
      <a className="landing-primary" href={routes.map}>Open atlas <ArrowUpRight size={18} aria-hidden="true"/></a>
      <a className="landing-story" href={routes.introduction}>What is the Copper Scroll?</a>
     </div>
    </div>
    <CopperPlate/>
   </section>
   <LandingInvestigation/>
  </main>
  <footer className="landing-footer"><p>Candidate locations are hypotheses. A landmark match does not establish a surviving deposit.</p><p>The copper illustration shows a simplified reading of <a href={sectionRoutes('1').scroll}>Entry 1, lines 1–4</a>. Surface adapted from <cite>Copper Scroll Experimental Approaches</cite>. Hebrew transcription by Martin G. Abegg Jr., James E. Bowley and Edward M. Cook, <a href="https://github.com/ETCBC/dss">ETCBC</a>, <a href="https://creativecommons.org/licenses/by-nc/4.0/">CC BY-NC 4.0</a>.</p></footer>
 </div>;
}
