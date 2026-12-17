export const atlasModes = ["2d", "3d", "ground", "scene", "scroll", "landscape", "dossier"];
const validEntryId = /^(?:[1-9]|[1-5]\d|60|12a)$/;
const modeAliases = {
  "2d": "2d",
  "3d": "3d",
  ground: "ground",
  photo: "ground",
  scene: "scene",
  scroll: "scroll",
  landscape: "landscape",
  dossier: "dossier",
  history: "2d"
};
export function entryHash(id, mode) {
  const suffix = mode === "2d" ? "/2d" : mode === "ground" ? "/photo" : `/${mode}`;
  return `#entry-${id}${suffix}`;
}
export function parseAtlasHash(hash) {
  const workbench = hash.match(/^#workbench(?:\/(relationships|inventory|states|coverage|decisions))?(?:\?entry=([\da-z]+))?$/);
  if (workbench) {
    var _workbench$, _workbench$2;
    if (workbench[2] && !validEntryId.test(workbench[2])) return null;
    return {
      workbench: (_workbench$ = workbench[1]) !== null && _workbench$ !== void 0 ? _workbench$ : "relationships",
      entryId: (_workbench$2 = workbench[2]) !== null && _workbench$2 !== void 0 ? _workbench$2 : null,
      mode: null
    };
  }
  if (!hash.startsWith("#") || hash.length < 2) return null;
  const parts = hash.slice(1).split("/");
  let entryId = null;
  if (parts[0].startsWith("entry-")) {
    entryId = parts.shift().slice("entry-".length);
    if (!validEntryId.test(entryId)) return null;
    if (!parts.length) return {
      workbench: null,
      entryId,
      mode: "2d"
    };
  }
  const mode = Object.hasOwn(modeAliases, parts[0]) ? modeAliases[parts[0]] : undefined;
  if (!mode) return null;
  // Only the scroll reader has subviews (photograph, 3D object). Extra suffixes
  // must not silently become a different valid view (for example, history/photo).
  if (parts.length > 1 && !(mode === "scroll" && parts.length === 2 && (parts[1] === "photo" || parts[1] === "3d"))) return null;
  return {
    workbench: null,
    entryId,
    mode
  };
}
