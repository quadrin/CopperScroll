let instance = 0;
// Keep the renderer off the navigation path. MapLibre starts requesting
// these tiles only at close scales. An unavailable worker leaves the usual
// physical basemap and local site patches in view.
export function addDrawing(lib, map, visible, before) {
  const scheme = "atlas-drawing-" + ++instance;
  const density = window.devicePixelRatio >= 1.5 ? 2 : 1;
  const pending = new Map();
  let worker,
    next = 0,
    disabled = false;
  function dispose() {
    var _worker;
    disabled = true;
    (_worker = worker) === null || _worker === void 0 || _worker.terminate();
    for (const finish of pending.values()) finish();
  }
  function painter() {
    if (!worker) {
      worker = new Worker(new URL("/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-drawn-relief-worker.ts.js", import.meta.url), {
        type: "module"
      });
      worker.onmessage = ({
        data: {
          id,
          image
        }
      }) => {
        const finish = pending.get(id);
        if (finish) finish(image);else image === null || image === void 0 || image.close();
      };
      worker.onerror = event => {
        event.preventDefault();
        dispose();
      };
      worker.onmessageerror = dispose;
    }
    return worker;
  }
  lib.addProtocol(scheme, async ({
    url
  }, {
    signal
  }) => {
    const match = /\/tiles\/(\d+)\/(\d+)\/(\d+)$/.exec(url);
    if (disabled || !match || signal.aborted) throw Error("Drawing unavailable");
    const [z, x, y] = match.slice(1).map(Number);
    if (z < 15 || z > 22 || x >= 2 ** z || y >= 2 ** z) throw Error("Invalid drawing tile");
    const active = painter(),
      id = ++next;
    const data = await new Promise((resolve, reject) => {
      const stop = () => {
        pending.delete(id);
        active.postMessage({
          id,
          cancel: true
        });
        reject(signal.reason);
      };
      pending.set(id, image => {
        signal.removeEventListener("abort", stop);
        pending.delete(id);
        if (image) resolve(image);else reject(Error("Relief unavailable"));
      });
      signal.addEventListener("abort", stop, {
        once: true
      });
      active.postMessage({
        id,
        x,
        y,
        z,
        density
      });
    });
    return {
      data
    };
  });
  map.once("remove", () => {
    dispose();
    lib.removeProtocol(scheme);
  });
  map.addSource("atlas-drawing", {
    type: "raster",
    tiles: [scheme + "://tiles/{z}/{x}/{y}"],
    minzoom: 15,
    maxzoom: 22,
    tileSize: 512 / density
  });
  map.addLayer({
    id: "drawn-ground",
    source: "atlas-drawing",
    type: "raster",
    minzoom: 15.5,
    layout: {
      visibility: visible ? "visible" : "none"
    },
    paint: {
      "raster-opacity": ["interpolate", ["linear"], ["zoom"], 15.5, 0, 16.7, .98],
      "raster-fade-duration": 180
    }
  }, before);
}
