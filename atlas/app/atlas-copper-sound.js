// The sounds of the sheet: metal tapped when a word is opened, and now and then
// a small flex of thin metal while the sheet moves. Every one is a recording
// (atlas-copper-sounds.json names the sources). Sound is on until the reader
// turns it off, but a browser lets none out before the first click, tap or key.
const KEY='atlas-copper-sound';
const TAP=.5,FLEX=.2;

// One of the clips, never the same one twice running.
export function pick(count,last,chance=Math.random()){
  return last<0||count<2?Math.floor(chance*count):(last+1+Math.floor(chance*(count-1)))%count;
}
// The sheet flexes once every so many pixels, so slow reading stays nearly
// silent, and a stop is a stop: no sound is held.
export function mover(){
  let gone=0,next=240,rang=-1e4;
  return (step,now,speed,chance=Math.random())=>{
    gone+=Math.abs(step);
    if(gone<next||now-rang<170)return 0;
    gone=0;next=260+240*chance;rang=now;
    return FLEX*(.35+.65*Math.min(1,speed/3));
  };
}
// Compressed clips begin with a few silent hundredths of a second.
export function onset(samples){
  let peak=0;
  for(const value of samples)peak=Math.max(peak,Math.abs(value));
  const first=samples.findIndex(value=>Math.abs(value)>peak*.03);
  return Math.max(0,first);
}

export function mountCopperSound(clips){
  let on=true,audio=null,gone=false,place=scrollY,time=0;
  const sets={taps:[],flexes:[]},last={taps:-1,flexes:-1};
  let flex=mover();
  try{on=localStorage.getItem(KEY)!=='off';}catch{}

  // Clips are made ready beforehand, so that the first click already sounds.
  async function decode(){
    const Offline=window.OfflineAudioContext||window.webkitOfflineAudioContext;
    const context=new Offline(1,1,44100);
    for(const name of Object.keys(sets))for(const clip of clips[name]){
      const bytes=Uint8Array.from(atob(clip.mp3),letter=>letter.charCodeAt(0));
      const buffer=await context.decodeAudioData(bytes.buffer);
      sets[name].push({buffer,from:onset(buffer.getChannelData(0))/buffer.sampleRate});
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
  function play(name,loud){
    const set=sets[name];
    if(!set.length||!on||gone||document.hidden||audio?.state!=='running')return;
    const {buffer,from}=set[last[name]=pick(set.length,last[name])];
    const source=audio.createBufferSource(),gain=audio.createGain();
    source.buffer=buffer;
    gain.gain.value=loud*(.88+Math.random()*.12);
    source.connect(gain).connect(audio.destination);
    source.onended=()=>{source.disconnect();gain.disconnect();};
    source.start(0,from);
  }
  function strike(){
    const running=wake(),asked=performance.now();
    if(!running)return;
    // A tap that comes late no longer belongs to its click.
    Promise.all([running,ready]).then(()=>{if(performance.now()-asked<400)play('taps',TAP);}).catch(()=>{});
  }
  function move(){
    const now=performance.now(),step=scrollY-place,since=now-time;
    place=scrollY;time=now;
    // A jump to another column by keyboard does not move along the sheet.
    if(!on||since>150||Math.abs(step)>innerHeight*.9)return;
    const loud=flex(step,now,Math.abs(step)/Math.max(4,since));
    if(loud)play('flexes',loud);
  }
  function seen(){
    if(!audio)return;
    if(document.hidden)audio.suspend().catch(()=>{});
    else if(on)audio.resume().catch(()=>{});
  }
  const gesture=()=>{wake()?.catch(()=>{});};
  const events=[[window,'scroll',move],[document,'visibilitychange',seen],
    [window,'pointerdown',gesture],[window,'pointerup',gesture],[window,'touchend',gesture],[window,'keydown',gesture]];
  for(const [el,name,fn] of events)el.addEventListener(name,fn,{passive:true});
  return {
    get on(){return on;},
    strike,
    set(next){
      on=next;
      try{localStorage.setItem(KEY,on?'on':'off');}catch{}
      if(on)strike(); // Answer with a tap, so the reader hears that it works.
      else audio?.suspend().catch(()=>{});
    },
    dispose(){
      gone=true;
      for(const [el,name,fn] of events)el.removeEventListener(name,fn);
      audio?.close().catch(()=>{});
    }
  };
}
