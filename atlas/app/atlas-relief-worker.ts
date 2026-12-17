import {shadeGround} from "./atlas-relief-shading";
self.onmessage=event=>{
 const pixels=shadeGround(event.data);
 self.postMessage(pixels,{transfer:[pixels.buffer]});
};
