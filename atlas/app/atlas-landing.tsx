"use client";

import {useEffect, useLayoutEffect, useRef, useState, type RefObject} from 'react';
import {X} from 'lucide-react';
import AtlasSiteNav from './atlas-site-nav';
import type {TextData} from './atlas-text';
import text from './atlas-text.json';
import {entryHash} from './atlas-navigation';
import {landingText} from './atlas-landing-text';
import {missing} from './atlas-landing-metal.js';
import {mountCopperPlate} from './atlas-landing-relief.js';
import {mountCopperSound} from './atlas-copper-sound.js';
import clips from './atlas-copper-sounds.json';
import './atlas-landing.css';

// The home route is lazy. Use the same complete edition as the Scroll route.
const {lines,tokens}=landingText(text as unknown as TextData,missing as Map<string,number[]>);
const columns=['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'];
type Reading={index:number;mode:'word'|'sentence'|'range';anchor?:number};
type Plate=ReturnType<typeof mountCopperPlate>;
type Sound=ReturnType<typeof mountCopperSound>;

const place=(ref:string)=>{const [column,line]=ref.split(' ');return `Column ${column}, line ${line}`;};

// What a selection covers, and what it says in English.
function read({index,mode,anchor=index}:Reading){
  const token=tokens[index],sentence=token.sentence;
  const left=Math.min(anchor,index),right=Math.max(anchor,index);
  const same=!!sentence&&tokens[left].sentence===sentence&&tokens[right].sentence===sentence;
  const full=!!sentence&&(mode==='sentence'||(mode==='range'&&same&&left===sentence.start&&right===sentence.end));
  return {token,full,quoted:full||token.quoted,english:full?sentence.text:mode==='range'?'':token.gloss,
    start:full?sentence.start:left,end:full?sentence.end:right};
}

// The signs of the edition stay in its English, explained where they occur.
const signs:[RegExp,string][]=[
  [/\[[^\]]*\p{L}/u,'Words in square brackets are restored by the editors.'],
  [/(^|[^(])…/,'… marks a gap.'], // “(…)” is the translation’s own sign.
  [/◦/,'◦ marks an illegible letter.']
];

// Quotation marks are kept for the translation itself, not dictionary senses.
function English({text,quoted}:{text:string;quoted:boolean}){
  const parts=text.split(/(\[[^\]]+\])/g).map((part,i)=>part.startsWith('[')?<em key={i}>{part}</em>:part);
  return quoted?<>“{parts}”</>:<>{parts}</>;
}

// The word as the edition prints it. Letters the editors restore, supply or
// strike out, and letters lost from the metal, stand back from those that survive.
function Original({letters}:{letters:[string,string][]}){
  const greek=letters.some(([part])=>/[\u0370-\u03ff]/.test(part));
  return <p className="original" translate="no" lang={greek?'grc':'he'} dir={greek?'ltr':'rtl'}>
    {letters.map(([part,kind],i)=>['r','c','x','d'].includes(kind)?<em key={i}>{part}</em>:part)}
  </p>;
}

function Translation({reading,control,select,copied,onCopied}:{
  reading:Reading;
  control:RefObject<Plate|null>;
  select:(next:Reading)=>void;
  copied:boolean;
  onCopied:()=>void;
}){
  const card=useRef<HTMLDivElement>(null);
  const {index,mode}=reading;
  const {token,full,quoted,english,start,end}=read(reading);
  const note=full?signs.filter(([sign])=>sign.test(english)).map(([,meaning])=>meaning).join(' '):'';

  useLayoutEffect(()=>{
    const el=card.current!;
    el.scrollTop=0;
    const reposition=()=>control.current?.present(el,index,start,end);
    reposition();
    const observer=new ResizeObserver(reposition);
    observer.observe(el);
    return ()=>observer.disconnect();
  },[control,index,start,end]);

  // Each word gets new elements. A translator or add-on in the browser may rewrap
  // the text of a panel, and text it has taken hold of no longer changes.
  return <div className={'translation'+(full?' complete':'')} ref={card} role="group" aria-label="Translation">
    {!full&&mode!=='range'&&token.letters.length>0&&<Original key={index} letters={token.letters}/>}
    {english&&<p key={`${mode} ${start} ${end}`} className="english"><English text={english} quoted={quoted}/></p>}
    {note&&<p className="translation-note">{note}</p>}
    <div className="translation-actions">
      {token.sentence&&<button type="button" className="mode"
        onClick={()=>select({index,mode:full?'word':'sentence'})}>{full?'Back to the word':'Read the sentence'}</button>}
      {mode==='range'&&!full&&<button type="button" onClick={async()=>{
        try {
          if(!control.current)return;
          await navigator.clipboard.writeText(control.current.copy());
          onCopied();
        }catch{} // The browser may refuse the clipboard.
      }}>{copied?'Copied':'Copy'}</button>}
      <a href={entryHash(token.entry,'scroll')}>{place(token.ref)}</a>
      <button type="button" className="dismiss" aria-label="Close translation"
        onClick={()=>control.current?.close(true)}><X size={20} aria-hidden/></button>
    </div>
  </div>;
}

// On until the reader turns it off. The choice is kept for the next visit.
function SoundKey({sound}:{sound:RefObject<Sound|null>}){
  const [on,setOn]=useState(true);
  useEffect(()=>{
    const made=mountCopperSound(clips,setOn as ()=>void);
    sound.current=made;setOn(made.on);
    return ()=>{made.dispose();sound.current=null;};
  },[sound]);
  return <button type="button" className="copper-sound" aria-label="Sound" aria-pressed={on}
    onClick={()=>{sound.current?.set(!on);}}>
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/>
      {on?<path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/>:<path d="m16 9.5 5 5m0-5-5 5"/>}
    </svg>
    <span>{on?'Sound on':'Sound off'}</span>
  </button>;
}

export default function AtlasLanding({entry='21'}:{entry?:string}){
  const canvas=useRef<HTMLCanvasElement>(null);
  const control=useRef<Plate|null>(null);
  const sound=useRef<Sound|null>(null);
  const [selection,setSelection]=useState<Reading|null>(null);
  const [column,setColumn]=useState(1);
  const [focused,setFocused]=useState<number|null>(null);
  const [copied,setCopied]=useState(false);
  const greeted=useRef(false);

  function select(next:Reading|null){setSelection(next);setCopied(false);}

  useLayoutEffect(()=>{
    let opening=0;
    const plate=mountCopperPlate(canvas.current!,lines,{
      select:(next:Reading|null)=>{if(!next)greeted.current=true;select(next);if(next)setFocused(null);},
      focus:(index:number)=>setFocused(index),
      copied:()=>setCopied(true),
      struck:()=>sound.current?.strike(),
      column:setColumn,
      // Show what a touch does: the first visit opens on the scroll's first word.
      ready:()=>{
        try{if(sessionStorage.getItem('atlas-opened'))return;sessionStorage.setItem('atlas-opened','1');}catch{}
        opening=window.setTimeout(()=>{if(scrollY<8&&!greeted.current)plate.open(0);},900);
      }
    });
    control.current=plate;
    document.documentElement.classList.remove('opening-home');
    return ()=>{window.clearTimeout(opening);plate.dispose();control.current=null;};
  },[]);
  // Any earlier gesture means the visitor has already found their way.
  useEffect(()=>{
    const begun=()=>{greeted.current=true;};
    const events=['pointerdown','keydown','wheel'] as const;
    for(const name of events)window.addEventListener(name,begun,{passive:true,once:true});
    return ()=>{for(const name of events)window.removeEventListener(name,begun);};
  },[]);

  // Like the translation, the note folds away on Escape or a press elsewhere.
  const credit=useRef<HTMLDetailsElement>(null);
  useEffect(()=>{
    const fold=(event:Event)=>{
      const note=credit.current;
      if(!note?.open||(event instanceof KeyboardEvent?event.key!=='Escape':note.contains(event.target as Node)))return;
      note.open=false;
    };
    window.addEventListener('keydown',fold);window.addEventListener('pointerdown',fold);
    return ()=>{window.removeEventListener('keydown',fold);window.removeEventListener('pointerdown',fold);};
  },[]);

  const spoken=selection?read(selection):focused==null?null:{token:tokens[focused],english:'',quoted:false,start:focused,end:focused};
  return <div className="copper-reader">
    <a className="landing-skip" href="#copper-plate" onClick={event=>{
      event.preventDefault();canvas.current?.focus({preventScroll:true});
    }}>Skip to scroll</a>
    <AtlasSiteNav entry={entry} active="home"/>
    <main className="manuscript" aria-label="The Copper Scroll">
      <h1 className="sr-only">The Copper Scroll</h1>
      <canvas id="copper-plate" ref={canvas} className="metal" tabIndex={0} role="application"
        aria-label="The text of the Copper Scroll, word by word"
        aria-describedby="copper-note copper-keys"/>
      {selection&&<Translation reading={selection} control={control} select={select}
        copied={copied} onCopied={()=>setCopied(true)}/>}
      <nav className="copper-columns" aria-label="Columns of the scroll">
        {columns.map((name,i)=><button type="button" key={name} aria-label={'Column '+name}
          aria-current={column===i+1?'location':undefined}
          onClick={event=>control.current?.go(i+1,event.detail===0)}>{name}</button>)}
      </nav>
      <SoundKey sound={sound}/>
      <details className="copper-credit" ref={credit}>
        <summary id="copper-note">Letters traced from the scroll</summary>
        <p>The letters follow the scroll's own strokes in all twelve columns. They were traced from photographs and
          X-rays of the scroll. Of 2,791 letters, 2,360 are read on the metal and 185 are finished by hand from strokes
          that survive there. Another 93 survive only on the electrotype copy, and 55 of those are finished by hand. The
          other 153 are lost. Dots stand for them and for the letters and numbers the editors restore, and are not traced from the metal. Holes, cracks and saw cuts
          follow the X-rays taken after treatment. The columns stand one below the other here on a single sheet; on the scroll they run side by side. The cut segments of
          columns I, XI and XII are drawn closed up, and worn outer edges are filled in. The copper is a modern illustration.
          Readings adapted from Martin G. Abegg Jr., James E. Bowley and Edward M. Cook, ETCBC DSS 2.0.1,
          CC BY-NC 4.0. At IX 12 two words follow Puech’s letters, “at a wide place(?) by their mouth”, without the letter added to give “on the east”. At IX 15 two words follow the letters on the metal, “in the rocky ground of the limestone(?)”, in place of “at the outlet of the Valley”. At IX 6 the first letter of “and a half” is an editors’ correction of ר. At X 17 two words differ from their text and follow Puech’s reading, “in the court of Zadok”. At X 8 a valley’s name is left unread, though its three signs are drawn, and “beside its(?) spring” follows an alternative that Puech lists. At XII 3 and XII 8 three words end in a long final letter, ך, and follow Puech’s letters: “the burial niche(?)” twice and “the Bezek(?)” once, in place of “the cistern”. At XI 15 one word ends in ן, “beside them”, as on the metal and in Milik’s drawing, not in ם; the sense is the same. Where one word ends and the next begins is approximate.
          Sentences give the Atlas translation, single words their entry in its glossary.
          The Scroll section includes the edition and its notes.</p>
      </details>
    </main>
    <p className="sr-only" id="copper-keys">Left and right arrows move between words. Enter translates a word.
      Shift and Enter translate its sentence. Shift and an arrow select several words. The copy shortcut copies the Hebrew that is lit.
      Escape closes the translation.</p>
    <p className="sr-only" role="status">{copied?'Copied.':spoken&&<>
      <span lang="he" dir="rtl">{tokens.slice(spoken.start,spoken.end+1).map(t=>t.label).join(' ')}</span>
      {spoken.english&&<>: <English text={spoken.english} quoted={spoken.quoted}/></>} {place(spoken.token.ref)}.
    </>}</p>
  </div>;
}
