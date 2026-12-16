"use client";

import {useLayoutEffect, useRef, useState, type RefObject} from 'react';
import AtlasSiteNav from './atlas-site-nav';
import type {TextData} from './atlas-text';
import text from './atlas-text.json';
import {landingText} from './atlas-landing-text';
import {mountCopperPlate} from './atlas-landing-relief.js';
import './atlas-landing.css';

// The home route is lazy. Use the same complete edition as the Scroll route.
const {lines,tokens}=landingText(text as unknown as TextData);
type Reading={index:number;mode:'word'|'sentence'|'range';anchor?:number};
type Plate=ReturnType<typeof mountCopperPlate>;

function Translation({reading,control,select}:{
  reading:Reading;
  control:RefObject<Plate|null>;
  select:(next:Reading)=>void;
}){
  const card=useRef<HTMLDivElement>(null);
  const [copied,setCopied]=useState(false);
  const {index,mode,anchor=index}=reading;
  const token=tokens[index];
  const sentence=token.sentence;
  const range=mode==='range';
  const left=Math.min(anchor,index),right=Math.max(anchor,index);
  const same=sentence&&tokens[left].sentence===sentence&&tokens[right].sentence===sentence;
  const full=sentence&&(mode==='sentence'||(range&&same&&left===sentence.start&&right===sentence.end));
  const message=full?sentence.text:range?'':token.gloss;
  const start=full?sentence.start:left,end=full?sentence.end:right;

  useLayoutEffect(()=>{
    const el=card.current!;
    el.scrollTop=0;
    const reposition=()=>control.current?.present(el,index,start,end);
    reposition();
    const observer=new ResizeObserver(reposition);
    observer.observe(el);
    return ()=>observer.disconnect();
  },[control,index,start,end]);

  return <div className={'translation'+(full?' complete':'')} ref={card}
    role="group" aria-label="Translation">
    {message&&<div className="english" role="status" aria-live="polite">
      {message==='Translation unavailable'?message:
        ('"'+message+'"').split(/(\[[^\]]+\])/g).map((part,i)=>
          part.startsWith('[')?<em key={i}>{part.slice(1,-1)}</em>:part)}
    </div>}
    <div className="translation-actions">
      {range&&!full&&<button type="button" onClick={async()=>{
        try {
          if(!control.current)return;
          await navigator.clipboard.writeText(control.current.copy());
          setCopied(true);
        }catch{setCopied(false);}
      }}>{copied?'Copied':'Copy'}</button>}
      {same&&<button type="button" className="mode"
        onClick={()=>select({index,mode:full?'word':'sentence'})}>{full?'Word':'Sentence'}</button>}
      <button type="button" className="dismiss" aria-label="Close translation"
        onClick={()=>control.current?.close(true)}>
        <svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor"
          strokeWidth="1.7" strokeLinecap="round" aria-hidden><path d="M4 4L16 16M4 16L16 4"/></svg>
      </button>
    </div>
  </div>;
}

export default function AtlasLanding({entry='21'}:{entry?:string}){
  const canvas=useRef<HTMLCanvasElement>(null);
  const control=useRef<Plate|null>(null);
  const [selection,select]=useState<Reading|null>(null);

  useLayoutEffect(()=>{
    const el=canvas.current!;
    const main=el.closest('main')!;
    const header=main.parentElement!.querySelector<HTMLElement>('.atlas-site-nav')!;
    const size=()=>main.style.setProperty('--nav-height',header.offsetHeight+'px');
    const observer=new ResizeObserver(size);
    observer.observe(header);
    size();
    const plate=mountCopperPlate(el,lines,select);
    control.current=plate;
    return ()=>{observer.disconnect();plate.dispose();control.current=null;};
  },[]);

  return <div className="copper-reader">
    <a className="landing-skip" href="#copper-plate" onClick={event=>{
      event.preventDefault();canvas.current?.focus({preventScroll:true});
    }}>Skip to scroll</a>
    <AtlasSiteNav entry={entry} active="home"/>
    <main className="manuscript" aria-label="The Copper Scroll">
      <canvas id="copper-plate" ref={canvas} className="metal" tabIndex={0} role="group"
        aria-label="Illustrated Copper Scroll. Use the left and right arrows for words. Enter translates a word. Shift Enter translates its sentence. Escape closes the translation."
        aria-describedby="copper-credit"/>
      {selection&&<Translation key={selection.index+'-'+selection.anchor} reading={selection} control={control} select={select}/>}
    </main>
    <p className="sr-only" id="copper-credit">Modern illustration with approximate lettering and layout.
      Surface adapted from Copper Scroll Experimental Approaches. Reading adapted from Martin G. Abegg Jr.,
      James E. Bowley and Edward M. Cook, ETCBC DSS 2.0.1, CC BY-NC 4.0. Unreadable or supplied
      text and unverified numeral shapes appear as spaces. The Scroll section includes the edition and its notes.</p>
  </div>;
}
