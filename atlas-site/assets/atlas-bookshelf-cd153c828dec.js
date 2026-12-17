const plates = [
  // A cave at the foot of the cliffs.
  '<circle cx="40" cy="40" r="35"/><path d="M6 46 17 32l6 3 10-15 17 22 8-10 16 14M7 51l10-7 11 3 8-9 11 9 14-5 12 8M12 59h56M26 60q2-15 9-15t10 15m-15 0q2-11 5-11t6 11M19 64h42"/><circle cx="53" cy="21" r="6"/>',
  // Compass rose.
  '<circle cx="40" cy="40" r="27"/><circle cx="40" cy="40" r="32" stroke-dasharray="1 4"/>'+
    [0,90,180,270].map(a=>`<g transform="rotate(${a} 40 40)"><path d="M40 40 19 19l16 11M40 1l7 32-7 7-7-7z"/><path fill="currentColor" d="M40 1v39l-7-7z"/></g>`).join('')+
    '<circle fill="var(--cloth)" cx="40" cy="40" r="5"/>',
  // Two rolled ends of a manuscript.
  '<g transform="rotate(-15 40 40)"><path d="M20 18h39q8 0 8 10v3H54M54 57V27q0-9 7-9M18 52V27q0-9 7-9M9 51h37q0 12 7 12H17q-8 0-8-12Zm37 1c0 15 13 15 13 0h-5M27 28h18m-18 6h18m-18 6h12"/></g>',
  '<path d="M11 65h57M14 61l44-44M24 50c-8-13 16-35 43-40l-3 13-9 5 7-1-7 12-12 4 6 1c-8 8-17 8-25 6Zm8-9 1-9m6 2 2-10M14 61l8-4"/>',
  '<circle cx="40" cy="16" r="6"/><path d="M39 10V4h2v6M36 21 17 69l10-12 13-29 13 29 10 12-19-48M13 40q27 17 54 0M13 36v8m54-8v8M40 37v22m-3-4h6M15 70h4m42 0h4"/>',
  '<circle cx="33" cy="32" r="23"/><circle cx="33" cy="32" r="18"/><path d="M20 32q1-10 12-13m14 33 5-5 6 6-5 5zM53 58l12 13q7 4 7-6L58 52z"/>'
];
const illustration = index => `<svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${plates[index]}</svg>`;
const volumes = ['I','II','III','IV','V','VI'];
const element = (tag, cls, text) => {
  const el = document.createElement(tag);
  el.className = cls;
  if (text) el.textContent = text;
  return el;
};


// The left edge of the front cover is the hinge. Start edge-on at the
// selected spine, turn the closed volume face-on, then swing it open.
function unfold(stage, face, local) {
  const i=Number(face.dataset.volume);
  const title=face.querySelector('.shelf-label').textContent;
  const r=face.getBoundingClientRect();
  const width=Math.min(innerWidth*.42,innerHeight*.46,380);
  const height=width*1.28, scale=r.height/height;
  const x=innerWidth/2-r.right, y=innerHeight/2-r.top-r.height/2;
  const book=element('div','flying-book binding-'+i);
  stage.style.setProperty('--page-width',width+'px');
  stage.style.setProperty('--page-height',height+'px');
  book.style.left=r.right+'px';
  book.style.top=(r.top+r.height/2-height/2)+'px';
  const spine=face.cloneNode(true);
  spine.style.cssText=`width:${r.width}px;height:${r.height}px;top:${(height-r.height)/2}px;font-size:${getComputedStyle(face).fontSize}`;
  const plate=()=> {
    const art=element('div','book-plate');
    art.innerHTML=illustration(i);
    return art;
  };
  const imprint=()=>element('small','','Copper Scroll Atlas');
  const name=()=>element('strong','',title);
  const pages=element('div','book-pages');
  const right=element('div','book-paper title-page');
  right.append(imprint(),name(),element('span','',volumes[i]));
  pages.append(right);
  const cover=element('div','book-cover');
  const cloth=element('div','book-cloth');
  cloth.append(imprint(),plate(),name());
  cover.append(cloth,element('div','book-paper verso'));
  book.append(spine,pages,cover);
  stage.append(book);

  const duration=local?1140:780;
  const move=(node,frames)=>node.animate(frames,{duration,fill:'both'});
  const ease='cubic-bezier(.32,.03,.23,1)';
  const pose=(dx,dy,pitch,yaw,s)=>`translate3d(${dx}px,${dy}px,0) perspective(1750px) rotateX(${pitch}deg) rotateY(${yaw}deg) scale3d(${s},${s},${s})`;
  const travel=move(book,[
    {transform:pose(0,0,0,90,scale),easing:'ease-out'},
    {offset:.16,transform:pose(x*.12,Math.min(73,innerHeight*.1),-7,87,scale*1.23),easing:ease},
    {offset:.36,transform:pose(x-width*.48,y,-4,8,.94),easing:'ease-in-out'},
    {offset:.46,transform:pose(x-width*.45,y,-3,0,.96),easing:ease},
    {offset:.78,transform:pose(x,y,0,0,1)},
    {transform:pose(x,y,0,0,1)}
  ]);
  const edge=depth=>`translateZ(-${depth}px) rotateY(-90deg) scale(${depth/r.width},${1/scale})`;
  move(spine,[{transform:edge(r.width/scale)},{offset:.16,transform:edge(r.width/scale),easing:ease},
    {offset:.38,transform:edge(7)},{transform:edge(7)}]);
  // Each sheet has a printed face and a separate reverse. Keep the sheets
  // stacked in depth order on both sides of the binding.
  function turn(node,start,end,layer,angle) {
    const hinge=degrees=>`rotateY(-${degrees}deg) translateZ(${layer}px)`;
    move(node,[{transform:hinge(0)},{offset:start,transform:hinge(0),easing:'cubic-bezier(.4,.08,.31,1)'},
      {offset:end,transform:hinge(angle)},{transform:hinge(angle)}]);
  }
  turn(cover,.425,.81,3,180);
  for (let j=0;j<2;j++) {
    const leaf=element('div','book-leaf');
    const recto=element('div','book-paper recto');
    const verso=element('div','book-paper verso');
    recto.append(j===0?plate():imprint());
    if(j===1)verso.append(plate());
    leaf.append(recto,verso);
    book.append(leaf);
    turn(leaf,.49+j*.082,.865+j*.089,2-j,178-j*2);
  }
  return {book,travel};
}

// The frame is transparent in the middle. As the title spread dissolves,
// the actual routed page shows through, with its fold running down the centre.
function reveal(stage,book) {
  const frame=element('div','book-reveal');
  stage.prepend(frame);
  stage.classList.add('book-open');
  const timing={duration:465,fill:'both',easing:'cubic-bezier(.44,0,.24,1)'};
  const spread='calc(50% - var(--page-height)/2) calc(50% - var(--page-width))';
  book.animate([{opacity:1},{offset:.24,opacity:0},{opacity:0}],timing);
  return frame.animate([
    {inset:spread,opacity:1},
    {offset:.22,inset:spread,opacity:1},
    {offset:.72,opacity:1},
    {inset:'-10px',opacity:0}
  ],timing).finished;
}

let cancelPending;
export function chooseBook(event) {
  const target=event.target.closest('a,button,summary');
  if(target?.hasAttribute('data-shelf-transition')) return;
  cancelPending?.();
  const face=target?.querySelector(':scope > .shelf-spine');
  if(!face || event.defaultPrevented || event.button!==0 || event.altKey || event.ctrlKey ||
      event.metaKey || event.shiftKey || target.hasAttribute('download') ||
      (target.target && target.target!=='_self') ||
      (target.matches('summary') && target.parentElement.open) ||
      (target.matches('a') && target.href===location.href)) return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  if(reduced.matches || !Element.prototype.animate) return;
  const local=target.matches('a') && target.origin===location.origin &&
    target.pathname===location.pathname && target.search===location.search && !!target.hash;
  const stage=element('div','shelf-stage');
  stage.setAttribute('aria-hidden','true');
  document.body.append(stage);
  const before=location.href;
  const events=new AbortController();
  let entered=false, timer, frame;
  const listen=(node,name,fn)=>node.addEventListener(name,fn,{capture:true,signal:events.signal});
  function cancel() {
    if(events.signal.aborted)return;
    events.abort();
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    cancelPending=null;
    target.removeAttribute('data-departed');
    stage.remove();
  }
  function enter() {
    if(events.signal.aborted || entered)return;
    if(!target.isConnected || location.href!==before)return cancel();
    entered=true;
    target.setAttribute('data-shelf-transition','');
    try { target.click() } finally { target.removeAttribute('data-shelf-transition') }
  }
  function finish() {
    enter();
    cancel();
  }
  try {
    const {book,travel}=unfold(stage,face,local);
    const entrance=stage.getAnimations().find(a=>a.animationName==='book-entrance');
    if(!entrance)return cancel();
    target.setAttribute('data-departed','');
    cancelPending=cancel;
    for(const name of ['hashchange','popstate','atlas:modechange'])listen(window,name,()=>{if(!entered)cancel()});
    for(const name of ['pagehide','resize','wheel','pointerdown'])listen(window,name,cancel);
    listen(document,'visibilitychange',cancel);
    listen(window,'keydown',e=>{if(!entered && e.key==='Escape')e.preventDefault();cancel()});
    listen(reduced,'change',finish);
    timer=setTimeout(finish,2800);
    event.preventDefault();
    event.stopPropagation();

    // Navigate while the closed cover hides the old view. Preserve native
    // clicks for the Siloam reader, the tools disclosure and the search dialog.
    // Global reduced-motion CSS can cancel the cue before the media query
    // change fires. Keep the choice unless the user explicitly interrupted it.
    if(local)entrance.finished.then(enter,finish);
    travel.finished.then(()=>{
      if(!local)return finish();
      enter();
      if(events.signal.aborted)return;
      const deadline=performance.now()+450;
      function ready() {
        if(events.signal.aborted)return;
        // Respect the existing route readiness indicator. If terrain is slow,
        // uncover the normal loading UI instead of holding up navigation.
        if(document.querySelector('#page-progress:not([hidden])') && performance.now()<deadline) {
          frame=requestAnimationFrame(ready);
          return;
        }
        reveal(stage,book).then(cancel,cancel);
      }
      frame=requestAnimationFrame(ready);
    },finish);
  } catch { cancel() } // Leave the original activation available on setup failure.
}
