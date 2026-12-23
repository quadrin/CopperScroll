// The sounds of the sheet: a punch on copper when a word is opened, and a
// quiet creak of thin metal while the sheet moves. Both are computed here, so
// there are no recordings to load or credit. Nothing sounds, and no audio is
// started, until the reader turns the sound on.
const KEY='atlas-copper-sound';
export const TAPS=5;
const TAP_LEVEL=.5,CREAK_LEVEL=.4;

// The same numbers each time, so every visit hears the same metal.
function dice(seed){
  return ()=>{
    seed=seed+0x6d2b79f5|0;
    let t=Math.imul(seed^seed>>>15,1|seed);
    t=t+Math.imul(t^t>>>7,61|t)^t;
    return ((t^t>>>14)>>>0)/4294967296;
  };
}
function level(samples,peak){
  let most=0;
  for(const value of samples)most=Math.max(most,Math.abs(value));
  for(let i=0;i<samples.length;i++)samples[i]*=peak/most;
  return samples;
}
// A resonance of the sheet: a two-pole filter that rings at one pitch and dies away.
function ring(input,output,rate,pitch,decay,gain){
  const r=Math.exp(-1/(decay*rate)),turn=2*Math.PI*pitch/rate;
  const a=2*r*Math.cos(turn),b=-r*r,feed=gain*Math.sin(turn);
  let one=0,two=0;
  for(let i=0;i<input.length;i++){
    const now=input[i]*feed+a*one+b*two;
    two=one;one=now;output[i]+=now;
  }
}

// One punch, struck into a thin sheet that lies on something soft. The ring of
// the sheet is damped within a few hundredths of a second.
export function tap(which,rate){
  const roll=dice(311+which*97),near=amount=>1+(roll()*2-1)*amount;
  const out=new Float32Array(Math.ceil(rate*.2)),pitch=near(.09);
  // The thud of the backing, then the tones of the sheet, each dying sooner than the last.
  for(const [hertz,decay,loud] of [[210,.014,.3],[1180,.017,.5],[1910,.014,.62],[2870,.010,.55],[4210,.007,.42],[6050,.004,.26]]){
    const turn=2*Math.PI*hertz*pitch*near(.035)/rate,fall=decay*near(.2)*rate,gain=loud*near(.3);
    for(let i=0;i<out.length;i++)out[i]+=gain*Math.sin(turn*i)*Math.exp(-i/fall);
  }
  // The point of the punch biting.
  const bite=rate*.0009*near(.3);
  let before=0;
  for(let i=0;i<bite*8;i++){
    const grit=roll()*2-1;
    out[i]+=.45*(grit-before*.6)*Math.exp(-i/bite);before=grit;
  }
  const rise=Math.round(rate*.0002),fade=Math.round(rate*.03);
  for(let i=0;i<rise;i++)out[i]*=i/rise;
  for(let i=0;i<fade;i++)out[out.length-1-i]*=i/fade;
  return level(out,1);
}

// Thin metal creaks by sticking and slipping. Each slip is a small knock, and
// their spacing wanders. The end is laid over the start, so it can repeat.
export function creak(rate,seconds=7){
  const roll=dice(1952),length=Math.round(rate*seconds),lap=Math.round(rate*.4);
  const slips=new Float32Array(length+lap),out=new Float32Array(length+lap);
  let gap=.014,force=.5;
  for(let at=0;at<slips.length;at+=Math.max(1,Math.round(gap*rate*(.88+.24*roll())))){
    gap=Math.min(.03,Math.max(.006,gap*(1+(roll()-.5)*.22)));
    force=Math.min(1,Math.max(.12,force+(roll()-.5)*.26));
    for(let i=0;i<rate*.00012&&at+i<slips.length;i++)slips[at+i]+=force*force*(.7+.6*roll());
  }
  // Under the slips, the faint rub of one surface on another.
  for(let i=0;i<slips.length;i++)slips[i]+=(roll()-.5)*.02;
  for(const [hertz,decay,gain] of [[690,.004,.3],[1320,.005,.5],[2140,.0045,.6],[3180,.0035,.5],[4600,.002,.32]])
    ring(slips,out,rate,hertz,decay,gain);
  const loop=out.slice(0,length);
  for(let i=0;i<lap;i++){
    const part=i/lap*Math.PI/2;
    loop[i]=out[i]*Math.sin(part)+out[length+i]*Math.cos(part);
  }
  return level(loop,1);
}

// How loud and how fast the creak runs at a speed in pixels per millisecond.
export function creakAt(speed){
  const pull=Math.min(1,Math.max(0,speed-.02)/3);
  return {gain:CREAK_LEVEL*Math.pow(pull,.6),rate:.72+.5*pull};
}

export function mountCopperSound(){
  let on=false,audio=null,master=null,taps=[],loop=null,last=-1,gone=false;
  let voice=null,speed=0,place=0,time=0,quiet=0;
  try{on=localStorage.getItem(KEY)==='on';}catch{}

  // Browsers start audio only inside a click, a tap or a key press.
  function wake(){
    if(!on||gone)return null;
    try{
      if(!audio){
        const Context=window.AudioContext||window.webkitAudioContext;
        if(!Context)return null;
        audio=new Context();
        master=audio.createGain();master.connect(audio.destination);
        const keep=samples=>{
          const buffer=audio.createBuffer(1,samples.length,audio.sampleRate);
          buffer.getChannelData(0).set(samples);
          return buffer;
        };
        taps=Array.from({length:TAPS},(_,i)=>keep(tap(i,audio.sampleRate)));
        loop=keep(creak(audio.sampleRate));
      }
      return audio.state==='running'?Promise.resolve():audio.resume();
    }catch{return null;} // Without audio the page works as before.
  }
  function strike(){
    const ready=wake(),asked=performance.now();
    ready?.then(()=>{
      // A tap that comes late no longer belongs to its click.
      if(!on||gone||document.hidden||audio.state!=='running'||performance.now()-asked>400)return;
      // Never the same tap twice running.
      last=last<0?0:(last+1+Math.floor(Math.random()*(TAPS-1)))%TAPS;
      const source=audio.createBufferSource(),gain=audio.createGain();
      source.buffer=taps[last];
      source.playbackRate.value=.97+Math.random()*.06;
      gain.gain.value=TAP_LEVEL*(.85+Math.random()*.15);
      source.connect(gain).connect(master);
      source.onended=()=>{source.disconnect();gain.disconnect();};
      source.start();
    }).catch(()=>{});
  }

  function rest(){
    clearTimeout(quiet);speed=0;
    if(!voice)return;
    const {source,gain}=voice,now=audio.currentTime;
    voice=null;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setTargetAtTime(0,now,.035);
    source.onended=()=>{source.disconnect();gain.disconnect();};
    source.stop(now+.3);
  }
  function move(){
    const now=performance.now(),step=scrollY-place,since=now-time;
    place=scrollY;time=now;
    if(!on||audio?.state!=='running'||document.hidden)return;
    // The first step after a rest has no speed yet. A jump to another column
    // by keyboard passes over the sheet without moving along it.
    if(since>150||Math.abs(step)>innerHeight*.9)return;
    speed+=(Math.abs(step)/Math.max(4,since)-speed)*.35;
    const {gain:loud,rate}=creakAt(speed),at=audio.currentTime;
    if(!voice){
      const source=audio.createBufferSource(),gain=audio.createGain();
      source.buffer=loop;source.loop=true;
      source.playbackRate.value=rate;gain.gain.value=0;
      source.connect(gain).connect(master);
      source.start(at,Math.random()*loop.duration);
      voice={source,gain};
    }
    voice.gain.gain.setTargetAtTime(loud,at,.04);
    voice.source.playbackRate.setTargetAtTime(rate,at,.06);
    clearTimeout(quiet);quiet=setTimeout(rest,90);
  }
  function seen(){
    if(!audio)return;
    if(document.hidden){rest();audio.suspend().catch(()=>{});}
    else if(on)audio.resume().catch(()=>{});
  }
  const gesture=()=>{wake()?.catch(()=>{});};
  const events=[[window,'scroll',move],[document,'visibilitychange',seen],
    [window,'pointerup',gesture],[window,'touchend',gesture],[window,'keydown',gesture]];
  for(const [el,name,fn] of events)el.addEventListener(name,fn,{passive:true});
  place=scrollY;
  return {
    get on(){return on;},
    strike,
    // Turning the sound on answers with a tap, so the reader knows what to expect.
    set(next){
      on=next;
      try{localStorage.setItem(KEY,on?'on':'off');}catch{}
      if(on)strike();
      else{rest();audio?.suspend().catch(()=>{});}
    },
    dispose(){
      rest();gone=true;
      for(const [el,name,fn] of events)el.removeEventListener(name,fn);
      audio?.close().catch(()=>{});
    }
  };
}
