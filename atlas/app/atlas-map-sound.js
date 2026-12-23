// The map sounds like field instruments: a small switch for a button, a camera
// shutter when something opens, a second one when it closes, and a clock tick on
// the way to another entry or place. Moving the map and the zoom keys are silent.
import {mountCopperSound} from './atlas-copper-sound.js';
import clips from './atlas-map-sounds.json';

const LEVEL=.45;
const PANELS='.flow-dock,.scroll-road,.flow-back,.flow-layers,.research-layer-panel';
// A link that leaves the page is not a key. A label passes its click to its box.
const KEYS='button,summary,a[href^="#"],input[type=checkbox],input[type=radio]';
const PINS='.site-pin,.site-cluster';
const STEPS='.scroll-road li button,.flow-choice button';
const OPENS='.flow-layers,.flow-actions button,.flow-actions a';
const CLOSES='.flow-fold,.research-layer-panel>header button,.at-tabs [aria-pressed=true]';

// Which sound this event calls for, before the page has answered it, or null. A
// menu opens on the press, and the browser may send no click for it.
export function soundOf({type,target}){
  if(!target.closest)return null;
  if(type!=='click'){
    if(!target.matches('select')||!target.closest(PANELS))return null;
    return type==='change'?'open':'press';
  }
  if(target.closest(PINS))return 'step';
  const key=target.closest(PANELS)&&target.closest(KEYS);
  if(!key||key.getAttribute('aria-disabled')==='true')return null;
  if(key.matches(STEPS))return 'step';
  if(key.matches(CLOSES))return 'close';
  if(key.matches(OPENS))return 'open';
  if(key.matches('summary'))return key.parentElement.open?'close':'open';
  return 'press';
}
export function mountMapSound(surface){
  const sound=mountCopperSound(clips,undefined,LEVEL);
  const press=event=>{const kind=soundOf(event);if(kind)sound.strike(kind);};
  // Ahead of the page's own handlers, which may take the key away.
  const types=['click','mousedown','change'];
  for(const type of types)surface.addEventListener(type,press,{capture:true,passive:true});
  return ()=>{
    for(const type of types)surface.removeEventListener(type,press,{capture:true});
    sound.dispose();
  };
}
