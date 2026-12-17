import { shadeGround } from "/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-relief-shading.ts.js";
self.onmessage = event => {
  const pixels = shadeGround(event.data);
  self.postMessage(pixels, {
    transfer: [pixels.buffer]
  });
};
