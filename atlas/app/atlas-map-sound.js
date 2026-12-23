// The chime of the home page, softer, for the keys of the map: the site card,
// the strip of the scroll, the layers and the way back. The map itself is silent.
import {mountCopperSound} from './atlas-copper-sound.js';
import clips from './atlas-copper-sounds.json';

const LEVEL=.18;
const PANELS='.flow-dock,.scroll-road,.flow-back,.flow-layers,.research-layer-panel';
// A link that leaves the page is not a key. A label passes its click to its box.
const KEYS='button,summary,a[href^="#"],input[type=checkbox],input[type=radio]';

// Does this event press a key of the panels? A menu opens on the press, and the
// browser may send no click for it.
export function pressed({type,target}){
  if(!target.closest?.(PANELS))return false;
  if(type!=='click')return target.matches('select');
  const key=target.closest(KEYS);
  return Boolean(key)&&key.getAttribute('aria-disabled')!=='true';
}
export function mountMapSound(surface){
  const sound=mountCopperSound(clips,undefined,LEVEL);
  const press=event=>{if(pressed(event))sound.strike();};
  // Ahead of the page's own handlers, which may take the key away.
  const types=['click','mousedown','change'];
  for(const type of types)surface.addEventListener(type,press,{capture:true,passive:true});
  return ()=>{
    for(const type of types)surface.removeEventListener(type,press,{capture:true});
    sound.dispose();
  };
}
