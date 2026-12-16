// Navigation remains native. Give feedback while a destination loads, then
// animate the first ready view. No extra timers gate the route change.
function installPageTurns(){
  const root=document.getElementById('root')||document.body;
  const control=document.createElement('button');
  control.type='button';
  control.id='paper-sound';
  control.setAttribute('aria-label','Page sound');
  const progress=document.createElement('div');
  progress.id='page-progress';
  progress.setAttribute('role','status');
  progress.hidden=true;
  const paper=document.createElement('i');
  paper.setAttribute('aria-hidden','true');
  progress.append(paper,'Opening page…');
  document.body.append(progress);

  function placeControl(){
    const menu=root.querySelector('.atlas-site-nav .atlas-research-menu>div');
    const parent=menu||document.body;
    control.hidden=!menu;
    if(control.parentElement!==parent)parent.append(control);
  }
  const routes=new MutationObserver(placeControl);
  routes.observe(root,{childList:true});
  placeControl();

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let sound = true, audio, pending;
  try { sound = localStorage.getItem('atlas-paper-sound') !== 'off'; } catch {}
  function updateControl() {
    control.textContent = sound ? 'Sound on' : 'Sound off';
    control.setAttribute('aria-pressed',String(sound));
    control.title = sound ? 'Mute page turns' : 'Enable page-turn sound';
  }
  updateControl();
  control.addEventListener('click',()=>{
    sound=!sound;
    try {localStorage.setItem('atlas-paper-sound',sound?'on':'off');} catch {}
    updateControl();
  });
  // A short filtered noise sweep makes the paper sound locally, without a recording.
  function rustle() {
    if(!sound || !window.AudioContext) return;
    audio ??= new AudioContext();
    audio.resume().catch(()=>{});
    const length=.19, buffer=audio.createBuffer(1,Math.ceil(audio.sampleRate*length),audio.sampleRate);
    const samples=buffer.getChannelData(0);
    for(let i=0;i<samples.length;i++) samples[i]=Math.random()*2-1;
    const source=audio.createBufferSource(), filter=audio.createBiquadFilter(), gain=audio.createGain();
    const now=audio.currentTime;
    filter.type='bandpass';
    filter.frequency.setValueAtTime(2500,now);
    filter.frequency.exponentialRampToValueAtTime(750,now+length);
    gain.gain.setValueAtTime(.001,now);
    gain.gain.exponentialRampToValueAtTime(.065,now+.04);
    gain.gain.exponentialRampToValueAtTime(.001,now+length);
    source.buffer=buffer;
    source.connect(filter).connect(gain).connect(audio.destination);
    source.onended=()=>{source.disconnect();filter.disconnect();gain.disconnect();};
    source.start();
  }
  function finish(turn=false) {
    if(!pending) return;
    pending.observer.disconnect();
    clearTimeout(pending.timeout);
    pending=null;
    progress.hidden=true;
    if(turn && !reduced.matches){
      root.classList.remove('paper-turn');
      void root.offsetWidth;
      root.classList.add('paper-turn');
    }
  }
  const events=new AbortController();
  root.addEventListener('animationend',e=>{if(e.target===root)root.classList.remove('paper-turn');},{signal:events.signal});
  document.addEventListener('click',e=>{
    const anchor=e.target.closest?.('.atlas-site-nav a');
    if(e.defaultPrevented || !anchor || e.button || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || anchor.target==='_blank') return;
    const url=new URL(anchor.href);
    if(url.origin!==location.origin || url.pathname!==location.pathname || url.hash===location.hash) return;
    finish();
    progress.hidden=false;
    try { rustle(); } catch { /* Audio is optional. */ }
    // The original link and router navigate immediately. Wait only to reveal the settled view.
    const observer=new MutationObserver(()=>{
      if(location.hash===url.hash && !root.querySelector('.atlas-startup')) finish(true);
    });
    observer.observe(root,{subtree:true,childList:true,attributes:true});
    pending={observer,timeout:setTimeout(()=>finish(),2500)};
  },{capture:true,signal:events.signal});
  window.addEventListener('pagehide',()=>finish(),{signal:events.signal});

  return ()=>{
    finish();
    events.abort();
    routes.disconnect();
    root.classList.remove('paper-turn');
    control.remove();
    progress.remove();
    if(audio)void audio.close().catch(()=>{});
  };
}

installPageTurns();
