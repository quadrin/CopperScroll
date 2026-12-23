import type {Map as LibreMap,Marker,Point} from 'maplibre-gl';
import type {Place} from './atlas-types';
type Site={marker:Marker;button:HTMLButtonElement;place:Place};
type Pin={center:[number,number];point:Point;sites:Site[]};
type Position={x:number;y:number};
type Group={marker:Marker;button:HTMLButtonElement;sites:Site[];point:Position};

// Only Atlas candidate buttons participate. Keep the finder independent.
export function groupSites(map:LibreMap, markers:Site[], lib:typeof import('maplibre-gl')) {
  const canvas = map.getContainer();
  const surface = canvas.closest<HTMLElement>('.map-surface')??canvas;
  const groups:Group[] = [];
  let frame = 0;
  function clear() {
    for (const {marker, button} of groups) {
      button.onclick = null;
      marker.remove();
    }
    groups.length = 0;
    for (const {marker,button} of markers) {
      marker.getElement().removeAttribute('data-grouped');
      marker.getElement().removeAttribute('data-distant');
      delete button.dataset.overviewName;
      delete button.dataset.labelSide;
    }
  }

  function refresh() {
    frame = 0;
    const focus = groups.find(g => g.button === document.activeElement)?.sites[0];
    clear();
    if (canvas.inert || canvas.getAttribute('aria-hidden') === 'true' || surface?.dataset.walking === 'true') return;
    if (map.getZoom() >= 13) {
      // High pitches project distant markers into the strip of sky or
      // onto the model. Keep the local neighborhood and active pin.
      if(map.getPitch()>32 && map.getZoom()>15.5){
        const c=map.getCenter();
        const range=Math.max(1250,canvas.clientWidth*135000/2**map.getZoom());
        for(const {place,marker,button} of markers){
          if(button.getAttribute('aria-pressed')!=='true' && c.distanceTo(new lib.LngLat(place.lon!,place.lat!))>range)
            marker.getElement().dataset.distant='true';
        }
      }
      focus?.button.focus({preventScroll:true});
      return;
    }
    const pins:Pin[] = [], own:Point[] = [];
    let selected:Point|undefined;
    for (const site of markers) {
      if (site.marker.getElement().hidden) continue;
      // An area has no spot to stand on. It shows only as the ring of its own entry.
      if (site.place.locationStatus === 'regional' && site.button.dataset.mine !== 'true' && site.button.getAttribute('aria-pressed') !== 'true') continue;
      const center = site.marker.getLngLat().toArray() as [number,number];
      const point = map.project(center);
      if (site.button.getAttribute('aria-pressed') === 'true') selected = point;
      // The other places proposed for the entry in hand each keep a pin.
      else if (site.button.dataset.mine === 'true') own.push(point);
      else pins.push({center, point, sites:[site]});
    }
    // Merge nearby screen centres, recalculating after each merge to avoid
    // chaining a long line of sites into a single, distant button.
    for (let i = 0; i < pins.length; i++) {
      const pin = pins[i];
      const j = pins.findIndex((p,k) => k < i && pin.point.dist(p.point) < 38);
      if (j < 0) continue;
      const other = pins[j];
      const size = pin.sites.length + other.sites.length;
      pin.center = pin.center.map((x,k) => (x * pin.sites.length + other.center[k] * other.sites.length) / size) as [number,number];
      pin.point = map.project(pin.center);
      pin.sites.push(...other.sites);
      pins.splice(j,1);
      i -= 2;
    }

    // Counts are UI, not new coordinates. Keep their targets clear of
    // individual pins, the active label, and counts already placed.
    const occupied:Position[]=pins.filter(p=>p.sites.length===1).map(p=>p.point);
    if(selected)occupied.push(selected);
    occupied.push(...own);
    // The boxes of the names already on the ground: of the chosen place, and of
    // the entry's other places.
    const labels = markers.flatMap(({button,marker}) => {
      const text = button.querySelector<HTMLElement>('.pin-label');
      if (marker.getElement().hidden || !text?.offsetWidth || !(button.dataset.mine === 'true' || button.getAttribute('aria-pressed') === 'true')) return [];
      const {x,y} = map.project(marker.getLngLat()), w = text.offsetWidth;
      if (button.hasAttribute('data-rim')) return [{left:x-w/2, right:x+w/2, middle:y}];
      const above = button.hasAttribute('data-label-above'), below = button.hasAttribute('data-label-below');
      const left = above || below ? x-w/2 : button.hasAttribute('data-label-left') ? x-w-16 : x+16, middle = y+(above?-30:below?30:0);
      return [{left, right:left+w, middle}];
    });
    function freeOffset(point:Position):[number,number] {
      for(let r=0;r<=72;r+=6) {
        for(let a=0;a<24;a++) {
          const dx=Math.round(r*Math.cos(a*Math.PI/12)),dy=Math.round(r*Math.sin(a*Math.PI/12));
          const x=point.x+dx,y=point.y+dy;
          if (labels.some(l=>x>l.left-20 && x<l.right+20 && Math.abs(y-l.middle)<34))continue;
          if (occupied.some(p=>Math.hypot(x-p.x,y-p.y)<39))continue;
          if (point.y>=22 && point.y<canvas.clientHeight-22 && (y<22||y>canvas.clientHeight-22))continue;
          occupied.push({x,y});return [dx,dy];
        }
      }
      return [0,0];
    }
    for (const {sites, center, point} of pins) {
      if (sites.length < 2) continue;
      for (const site of sites) site.marker.getElement().dataset.grouped = 'true';
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'site-cluster';
      button.textContent = String(sites.length);
      button.title = 'Zoom to ' + sites.length + ' sites';
      button.setAttribute('aria-label', button.title + ': ' + sites.map(s => s.place.shortName).join(', '));
      button.onclick = event => {
        event.stopPropagation();
        map.easeTo({center, zoom:map.getZoom() + 2.4,
          duration:matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 340});
      };
      const offset=freeOffset(point);
      const marker = new lib.Marker({element:button, offset}).setLngLat(center).addTo(map);
      groups.push({marker,button,sites,point:{x:point.x+offset[0],y:point.y+offset[1]}});
    }
    if(map.getZoom()<12.9 && canvas.dataset.siteLabels!=='true'){
      const reserved=occupied.map(({x,y})=>[x-20,y-20,x+20,y+20]);
      for(const l of labels)reserved.push([l.left-4,l.middle-17,l.right+4,l.middle+17]);
      const box=canvas.getBoundingClientRect();
      for(const el of document.querySelectorAll('.flow-dock,.flow-layers,.flow-zoom,.flow-back,.map-site-caption,.map-inline-panel,.research-layer-panel,.atlas-context-sheet')){
        const b=el.getBoundingClientRect();
        reserved.push([b.left-box.left-4,b.top-box.top-4,b.right-box.left+4,b.bottom-box.top+4]);
      }
      const context=document.createElement('canvas').getContext('2d')!;
      context.font='500 14px Atlas,"Times New Roman",serif';
      function placeName(button:HTMLButtonElement,name:string,{x,y}:Position,sides=['right','left']){
        const width=Math.ceil(context.measureText(name).width)+16;
        for(const side of sides){
          const a=side==='right'?x+23:x-23-width,b=a+width;
          if(a<7||b>canvas.clientWidth-7||y<20||y>canvas.clientHeight-35||
              (b>canvas.clientWidth-65&&y>canvas.clientHeight-255))continue;
          if(reserved.some(([x1,y1,x2,y2])=>a<=x2&&b>=x1&&y+15>=y1&&y-15<=y2))continue;
          button.dataset.overviewName=name;
          button.dataset.labelSide=side;
          reserved.push([a-3,y-15,b+3,y+15]);
          break;
        }
      }
      // The background map writes Jerusalem itself, up to the scale where its towns end.
      const named=canvas.dataset.basemap!=='satellite'&&map.getZoom()<11.5&&!!map.getLayer('label_city');
      for(const {sites,button,point} of groups){
        const inRegion=(region:string)=>sites.filter(s=>s.place.region===region).length/sites.length;
        if(inRegion('jerusalem')>=.85){if(!named)placeName(button,'Jerusalem area',point);}
        else if(inRegion('jericho')>=.85 && sites.some(s=>s.place.id.startsWith('jericho_')))
          placeName(button,'Jericho area',point);
      }
      for(const {sites,point} of pins){
        if(sites.length!==1)continue;
        const {button,place}=sites[0];
        // The background map writes a town just to the right of Beth Shean.
        placeName(button,place.shortName.split(/ · | \/ /)[0],point,place.id==='beth_shean'?['left','right']:undefined);
      }
    }
    if (focus) (groups.find(g => g.sites.includes(focus))?.button ?? focus.button).focus({preventScroll:true});
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(refresh);
  }
  function zoom() {
    if (groups.length && map.getZoom() >= 13) schedule();
  }
  const observer = new MutationObserver(schedule);
  observer.observe(surface, {subtree:true, attributeFilter:['aria-pressed','data-mine','data-rim','data-every-site','hidden','aria-hidden','data-walking','data-site-labels']});
  map.on('moveend',schedule);
  map.on('resize',schedule);
  map.on('zoom',zoom);
  map.once('remove',() => {
    observer.disconnect();
    cancelAnimationFrame(frame);
    map.off('moveend',schedule);
    map.off('resize',schedule);
    map.off('zoom',zoom);
    clear();
  });
  schedule();
}
