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

// The spine faces the viewer. The two boards extend back into
// the shelf. Rotate the binding while swinging both boards about the hinge.
function unfold(stage, face, i, title) {
  const r=face.getBoundingClientRect(), w=r.width, h=r.height;
  const sheet=Math.min(innerWidth*.39,innerHeight*.46,305);
  const tall=sheet*1.27, scale=tall/h;
  const book=element('div','flying-book binding-'+i);
  book.style.cssText=`width:${w}px;height:${h}px;left:${r.left}px;top:${r.top}px;--leaf:${sheet}px;--paper-height:${tall}px`;
  // Keep the title upright while the spine narrows into the hinge.
  const binding=face.cloneNode(true);
  const box=getComputedStyle(face);
  binding.style.fontSize=box.fontSize;
  binding.style.height='100%';
  book.append(binding);
  const animations=[];
  const animate=(node,frames)=>animations.push(node.animate(frames,{duration:850,fill:'both',easing:'linear'}));
  const ease='cubic-bezier(.3,.02,.22,1)';
  for(const sign of [-1,1]) {
    const board=element('div','book-board '+(sign<0?'board-left':'board-right'));
    const cover=element('div','book-cloth');
    cover.innerHTML=illustration(i);
    const leaf=element('div','book-paper');
    if(sign>0) {
      leaf.innerHTML=illustration(i);
    } else {
      leaf.append(element('small','', 'Copper Scroll Atlas'),element('strong','',title),element('span','',volumes[i]));
    }
    board.append(cover,leaf);
    book.append(board);
    const swing=(x,deg)=>`translateY(-50%) translateX(${sign*x}px) rotateY(${sign*deg}deg) scale(${1/scale})`;
    animate(board,[
      {offset:0,transform:swing(w/2,90)}, {offset:.24,transform:swing(w/2,90),easing:'ease-in-out'}, {offset:.44,transform:swing(w*.095,90),easing:ease},
      {offset:.79,transform:swing(0,7)}, {offset:1,transform:swing(0,1)}
    ]);
  }
  animate(binding,[{transform:'scaleX(1)'},{offset:.24,transform:'scaleX(1)',easing:'ease-in-out'},{offset:.44,transform:'scaleX(.19)',easing:ease},{offset:.79,transform:'scaleX(.015)'},{transform:'scaleX(.015)'}]);
  const dx=innerWidth/2-r.x-w/2, dy=innerHeight/2-r.y-h/2;
  const lift=Math.min(100,innerHeight*.13);
  const pose=(x,y,z,tilt,turn,s)=>`translate3d(${x}px,${y}px,${z}px) rotateX(${tilt}deg) rotateY(${turn}deg) scale3d(${s},${s},${s})`;
  animate(book,[
    {offset:0,transform:pose(0,0,0,0,0,1),easing:'ease-out'},
    {offset:.24,transform:pose(dx*.09,lift,140,-9,-6,1.29),easing:'ease-in-out'},
    {offset:.49,transform:pose(dx*.92-sheet*.32,dy*.81,65,-6,-102,scale*.69),easing:ease},
    {offset:.78,transform:pose(dx,dy,0,1,-180,scale),easing:'ease-in'},
    {offset:1,transform:pose(dx,dy,20,0,-180,scale*1.19)}
  ]);
  stage.append(book);
  return animations;
}

// One in-flight choice across the SPA. The real anchor, summary or button
// handles activation, including the reader's custom Siloam navigation.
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
  const stage=element('div','shelf-stage');
  stage.setAttribute('aria-hidden','true');
  document.body.append(stage);
  const events=new AbortController();
  let animations=[], timer;
  const listen=(node,name,fn)=>node.addEventListener(name,fn,{capture:true,signal:events.signal});
  function cancel(){
    if(events.signal.aborted)return;
    events.abort();
    clearTimeout(timer);
    cancelPending=null;
    target.removeAttribute('data-departed');
    animations.forEach(a=>a.cancel());
    stage.remove();
  }
  const before=location.href;
  function enter(){
    if(events.signal.aborted) return;
    cancel();
    if(!target.isConnected || location.href!==before) return;
    target.setAttribute('data-shelf-transition','');
    try { target.click() } finally { target.removeAttribute('data-shelf-transition') }
  }
  try {
    animations=unfold(stage,face,Number(face.dataset.volume),face.querySelector('.shelf-label').textContent);
    target.setAttribute('data-departed','');
    cancelPending=cancel;
    for(const name of ['hashchange','popstate','pagehide','resize','wheel','pointerdown','atlas:modechange'])listen(window,name,cancel);
    listen(document,'visibilitychange',cancel);
    listen(window,'keydown',e=>{if(e.key==='Escape')e.preventDefault();cancel()});
    listen(reduced,'change',enter);
    timer=setTimeout(enter,1080);
    Promise.all(animations.map(a=>a.finished)).then(enter,enter);
    event.preventDefault();
    event.stopPropagation();
  } catch { cancel() } // Leave native navigation available if animation setup fails.
}
