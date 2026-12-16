// The public mesh contains local voxel-face geometry and material indices only.
async function showModel(panel, key) {
  const encoded = JSON.parse(document.getElementById('meshes').textContent)[key];
  const compressed = Uint8Array.from(atob(encoded), character=>character.charCodeAt(0));
  const bytes = await new Response(new Blob([compressed]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const stride = 14, view = new DataView(bytes);
  const ratio = view.getFloat32(0, true), faces = [];
  if ((bytes.byteLength - 4) % stride !== 0) throw Error('Invalid mesh');
  let xmin=Infinity,xmax=-Infinity,ymin=Infinity,ymax=-Infinity,zmin=Infinity,zmax=-Infinity;
  for (let i=4;i<bytes.byteLength;i+=stride) {
    const material=view.getUint16(i,true), direction=view.getUint16(i+2,true)&7;
    const axis=direction>>1, plane=view.getUint16(i+4,true), u=view.getUint16(i+6,true), v=view.getUint16(i+8,true);
    const U=view.getUint16(i+10,true), V=view.getUint16(i+12,true);
    const points=[[u,v],[U,v],[U,V],[u,V]].map(([a,b])=>{
      const [x,h,z]=axis===0?[plane,b,a]:axis===1?[a,plane,b]:[a,b,plane];
      const y=h*ratio;
      xmin=Math.min(xmin,x);xmax=Math.max(xmax,x);ymin=Math.min(ymin,y);ymax=Math.max(ymax,y);zmin=Math.min(zmin,z);zmax=Math.max(zmax,z);
      return [x,y,z];
    });
    faces.push({material,axis,sign:direction%2?-1:1,points});
  }
  if(!panel.isConnected || panel.dataset.model!==key) return;
  const canvas=document.createElement('canvas');canvas.width=640;canvas.height=440;canvas.style.width='100%';
  canvas.setAttribute('aria-label','Rotatable reconstruction in the published plan frame');
  const context=canvas.getContext('2d');
  if(!context) throw Error('Canvas unavailable');
  const palette=['#fff','#aa9271','#a99a86','#dccdb5','#b69d7c','#e5d9c3','#9a7654','#c7ae8e','#85926d','#80684c','#91a373','#998e80'];
  const scale=410/Math.max(Math.hypot(xmax-xmin,zmax-zmin),ymax-ymin,1);
  let angle=Math.PI/4;
  function draw(){
    const sin=Math.sin(angle), cos=Math.cos(angle), visible=[];
    for(const f of faces){
      if([sin,0.8,cos][f.axis]*f.sign<=0)continue;
      let depth=0;
      const xy=f.points.map(([x,y,z])=>{
        x-=(xmin+xmax)/2;y-=(ymin+ymax)/2;z-=(zmin+zmax)/2;
        const d=x*sin+z*cos; depth+=0.8*d+0.6*y;
        return [320+scale*(x*cos-z*sin),220+scale*(0.6*d-0.8*y)];
      });
      visible.push({xy,depth,material:f.material,axis:f.axis});
    }
    visible.sort((a,b)=>a.depth-b.depth);
    context.fillStyle='#faf8f2';context.fillRect(0,0,640,440);
    for(const f of visible){
      context.fillStyle=palette[f.material]??'#bba88c';context.beginPath();
      f.xy.forEach(([x,y],i)=>i?context.lineTo(x,y):context.moveTo(x,y));context.closePath();context.fill();
      if(f.axis!==1){context.fillStyle=f.axis===0?'#0002':'#0003';context.fill();}
    }
  }
  draw();
  const controls=document.createElement('div');
  for(const [text,delta] of [['Rotate left',-1],['Rotate right',1]]){
    const button=document.createElement('button');button.textContent=text;
    button.onclick=()=>{angle+=delta*Math.PI/6;draw();};controls.append(button);
  }
  panel.querySelector('img')?.replaceWith(canvas);
  panel.querySelector('button')?.replaceWith(controls);
}
