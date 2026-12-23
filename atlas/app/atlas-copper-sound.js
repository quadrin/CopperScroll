// The sound of the sheet: a soft chime of metal tines when a word is opened. The
// map has its own recordings and plays them from here too (atlas-map-sound.js). The
// clips are recordings (atlas-copper-sounds.json names the sources). Sound is on
// until the reader turns it off, but a browser lets none out before the first
// click, tap or key.
import {onSound,setSound,soundOn} from './atlas-sound-setting.js';

const LEVEL=.3;

// One of the clips, never the same one twice running.
export function pick(count,last,chance=Math.random()){
  return last<0||count<2?Math.floor(chance*count):(last+1+Math.floor(chance*(count-1)))%count;
}
// Compressed clips begin with a few silent hundredths of a second.
export function onset(samples){
  let peak=0;
  for(const value of samples)peak=Math.max(peak,Math.abs(value));
  const first=samples.findIndex(value=>Math.abs(value)>peak*.03);
  return Math.max(0,first);
}

// `changed` hears of a turn of the switch, here or in the menu.
export function mountCopperSound(clips,changed=()=>{},level=LEVEL){
  const sets={};
  let on=soundOn(),audio=null,gone=false;

  // Clips are made ready beforehand, so that the first click already sounds.
  async function decode(){
    const Offline=window.OfflineAudioContext||window.webkitOfflineAudioContext;
    const context=new Offline(1,1,44100);
    for(const [kind,list] of Object.entries(clips)){
      if(!Array.isArray(list))continue;
      const set=sets[kind]={clips:[],last:-1};
      for(const clip of list){
        const bytes=Uint8Array.from(atob(clip.mp3),letter=>letter.charCodeAt(0));
        const buffer=await context.decodeAudioData(bytes.buffer);
        set.clips.push({buffer,from:onset(buffer.getChannelData(0))/buffer.sampleRate});
      }
    }
  }
  const ready=decode().catch(()=>{}); // Without audio the page works as before.

  // Browsers start audio only inside a click, a tap or a key press.
  function wake(){
    if(!on||gone)return null;
    try{
      const Context=window.AudioContext||window.webkitAudioContext;
      if(!audio&&!Context)return null;
      audio??=new Context();
      return audio.state==='running'?Promise.resolve():audio.resume();
    }catch{return null;}
  }
  function play(kind){
    const set=sets[kind];
    if(!set?.clips.length||!on||gone||document.hidden||audio?.state!=='running')return;
    const {buffer,from}=set.clips[set.last=pick(set.clips.length,set.last)];
    const source=audio.createBufferSource(),gain=audio.createGain();
    source.buffer=buffer;
    gain.gain.value=level*(.88+Math.random()*.12);
    source.connect(gain).connect(audio.destination);
    source.onended=()=>{source.disconnect();gain.disconnect();};
    source.start(0,from);
  }
  function strike(kind='taps'){
    const running=wake(),asked=performance.now();
    if(!running)return;
    // A tap that comes late no longer belongs to its click.
    Promise.all([running,ready]).then(()=>{if(performance.now()-asked<400)play(kind);}).catch(()=>{});
  }
  function seen(){
    if(!audio)return;
    if(document.hidden)audio.suspend().catch(()=>{});
    else if(on)audio.resume().catch(()=>{});
  }
  const unfollow=onSound(next=>{
    on=next;
    if(!on)audio?.suspend().catch(()=>{});
    changed(on);
  });
  const gesture=()=>{wake()?.catch(()=>{});};
  const events=[[document,'visibilitychange',seen],
    [window,'pointerdown',gesture],[window,'pointerup',gesture],[window,'touchend',gesture],[window,'keydown',gesture]];
  for(const [el,name,fn] of events)el.addEventListener(name,fn,{passive:true});
  return {
    get on(){return on;},
    strike,
    set(next){
      setSound(next);
      if(next)strike(); // Answer with a chime, so the reader hears that it works.
    },
    dispose(){
      gone=true;unfollow();
      for(const [el,name,fn] of events)el.removeEventListener(name,fn);
      audio?.close().catch(()=>{});
    }
  };
}
