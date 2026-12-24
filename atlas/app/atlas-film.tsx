"use client";
import {useEffect,useRef} from 'react';
import AtlasSiteNav from './atlas-site-nav';
import './atlas-film.css';
const FILM=(import.meta.env?.BASE_URL??'/')+'film/';
const TITLE='What is the Copper Scroll?';

// The introduction is a film with a document of its own. It plays here, under the header.
export default function AtlasFilm(){
 const frame=useRef<HTMLIFrameElement>(null);
 useEffect(()=>{document.title=TITLE+' · Copper Scroll Atlas';return()=>{document.title='The Copper Scroll Atlas';};},[]);
 const ready=()=>{
  const film=frame.current?.contentWindow;
  if(!film)return;
  // The film takes the arrow keys, unless the reader is already in the header.
  if(document.activeElement===document.body)film.focus();
  // A press on the film closes an open menu, and the keys for search still open it.
  film.addEventListener('pointerdown',()=>document.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})));
  film.addEventListener('keydown',event=>{
   if(event.key!=='/'&&!(event.key.toLowerCase()==='k'&&(event.ctrlKey||event.metaKey)))return;
   const same=new KeyboardEvent('keydown',{key:event.key,ctrlKey:event.ctrlKey,metaKey:event.metaKey,altKey:event.altKey,shiftKey:event.shiftKey,repeat:event.repeat,cancelable:true,bubbles:true});
   document.dispatchEvent(same);
   if(same.defaultPrevented)event.preventDefault();
  });
 };
 return <div className="atlas-film">
  <AtlasSiteNav entry="25" active="introduction"/>
  <main><iframe ref={frame} src={FILM} title={TITLE} onLoad={ready}/></main>
 </div>;
}
