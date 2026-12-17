import { shadeGround } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-relief-shading.ts.js";
self.onmessage = event => {
  const pixels = shadeGround(event.data);
  self.postMessage(pixels, {
    transfer: [pixels.buffer]
  });
};
