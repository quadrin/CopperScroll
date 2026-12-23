/* atlas-map-references.tsx */
import { Fragment, jsx, jsxs } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react-jsx-runtime.js";
import SurveyEvidence from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-survey-evidence.tsx.js";
import { useState } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react.js";
import LibraryReferences from "/CopperScroll/atlas-site/assets/ui-189351fbecaf/app/atlas-library-references.tsx.js";
import references from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-library-references.json.js";
import siteMedia from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-site-media.json.js";
const curatedVideos = siteMedia.videos;
const curatedModels = siteMedia.models;
export function MapVideoReferences({ placeId }) {
  const builtIn = placeId ? curatedVideos[placeId] ?? [] : [];
  const storageKey = `atlas-site-videos:${placeId ?? "unplaced"}`;
  const [custom, setCustom] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(storageKey) ?? "[]").filter((v) => typeof v.id === "string" && /^[-\w]{11}$/.test(v.id));
    } catch {
      return [];
    }
  }), [selected, setSelected] = useState(null), [url, setUrl] = useState(""), [error, setError] = useState("");
  function add() {
    try {
      const u = new URL(url);
      if (!["youtube.com", "www.youtube.com", "m.youtube.com", "youtu.be", "www.youtube-nocookie.com"].includes(u.hostname)) throw Error();
      const id = u.hostname === "youtu.be" ? u.pathname.slice(1) : u.searchParams.get("v") ?? u.pathname.match(/\/(?:embed|shorts)\/([\w-]+)/)?.[1];
      if (!id || !/^[-\w]{11}$/.test(id)) throw Error();
      if (![...builtIn, ...custom].some((v) => v.id === id)) {
        const next = [...custom, { id, title: "Added site video", note: "User-supplied reference; not a surveyed camera path or verified reconstruction." }];
        setCustom(next);
        try {
          localStorage.setItem(storageKey, JSON.stringify(next));
        } catch {
        }
      }
      setSelected(id);
      setUrl("");
      setError("");
    } catch {
      setError("Enter a YouTube video link.");
    }
  }
  const videos = [...builtIn, ...custom];
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsxs("section", { className: "map-media-references", "aria-label": "Site videos", children: [
      /* @__PURE__ */ jsx("h3", { children: "Site videos" }),
      videos.length > 0 ? /* @__PURE__ */ jsx("p", { children: "Videos are embedded from YouTube and remain their makers’ work. A video does not register the model’s position, date a feature or create a 360° capture." }) : /* @__PURE__ */ jsx("p", { children: "No curated walkthrough video is attached to this site yet." }),
      videos.map((video) => /* @__PURE__ */ jsxs("div", { className: "media-item", children: [
        /* @__PURE__ */ jsxs("button", { "aria-pressed": selected === video.id, onClick: () => setSelected(selected === video.id ? null : video.id), children: [
          /* @__PURE__ */ jsx("strong", { children: video.title }),
          video.channel && /* @__PURE__ */ jsx("span", { children: video.channel }),
          /* @__PURE__ */ jsx("small", { children: video.note })
        ] }),
        selected === video.id && /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsx("iframe", { title: "Site reference video", src: `https://www.youtube-nocookie.com/embed/${video.id}`, allow: "accelerometer; encrypted-media; gyroscope; picture-in-picture", allowFullScreen: true, referrerPolicy: "strict-origin-when-cross-origin" }),
          /* @__PURE__ */ jsxs("p", { className: "map-media-limit", children: [
            "If playback is unavailable, check the network connection or the video’s embedding permissions. ",
            /* @__PURE__ */ jsx("a", { className: "at-link", href: `https://www.youtube.com/watch?v=${video.id}`, target: "_blank", rel: "noreferrer", children: "Open on YouTube" })
          ] })
        ] })
      ] }, video.id)),
      /* @__PURE__ */ jsxs("form", { className: "media-add", noValidate: true, onSubmit: (event) => {
        event.preventDefault();
        add();
      }, children: [
        /* @__PURE__ */ jsxs("label", { children: [
          "YouTube link",
          /* @__PURE__ */ jsx("input", { className: "at-field", "aria-label": "YouTube site video URL", value: url, onChange: (e) => setUrl(e.target.value), type: "url" })
        ] }),
        /* @__PURE__ */ jsx("button", { className: "at-key", children: "Show video here" }),
        error && /* @__PURE__ */ jsx("p", { role: "alert", children: error })
      ] })
    ] }),
    /* @__PURE__ */ jsx(MapModelReferences, { placeId })
  ] });
}
export function MapModelReferences({ placeId }) {
  const models = placeId ? curatedModels[placeId] ?? [] : [];
  const [selected, setSelected] = useState(null);
  if (!models.length) return null;
  return /* @__PURE__ */ jsxs("section", { className: "map-media-references map-model-references", "aria-label": "3D models", children: [
    /* @__PURE__ */ jsx("h3", { children: "3D models" }),
    /* @__PURE__ */ jsx("p", { children: "Third-party photogrammetry and scans, shown in Sketchfab’s viewer. They are not georeferenced, not surveyed plans and not the atlas’s source-based models. Each stays under its maker’s licence." }),
    models.map((m) => /* @__PURE__ */ jsxs("div", { className: "media-item", children: [
      /* @__PURE__ */ jsxs("button", { "aria-pressed": selected === m.uid, onClick: () => setSelected(selected === m.uid ? null : m.uid), children: [
        /* @__PURE__ */ jsx("strong", { children: m.title }),
        /* @__PURE__ */ jsxs("span", { children: [
          m.author,
          " · ",
          m.license,
          m.downloadable ? " · downloadable" : ""
        ] }),
        m.note && /* @__PURE__ */ jsx("small", { children: m.note })
      ] }),
      selected === m.uid && /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx("iframe", { className: "map-model-embed", title: `3D model: ${m.title}`, src: `https://sketchfab.com/models/${m.uid}/embed?autostart=1&ui_infos=0&ui_watermark_link=1`, allow: "autoplay; fullscreen; xr-spatial-tracking", allowFullScreen: true, referrerPolicy: "strict-origin-when-cross-origin" }),
        /* @__PURE__ */ jsxs("p", { className: "map-media-limit", children: [
          "Model: ",
          /* @__PURE__ */ jsx("a", { className: "at-link", href: `https://sketchfab.com/3d-models/${m.uid}`, target: "_blank", rel: "noreferrer", children: m.title }),
          " by ",
          m.author,
          " on Sketchfab · ",
          m.license,
          ". Loading needs an internet connection."
        ] })
      ] })
    ] }, m.uid))
  ] });
}
export function MapSourceReferences({ plan, placeId, assumptions, entry }) {
  const [scan, setScan] = useState(null);
  const planRefs = references.planReferences;
  const files = references.sources;
  return /* @__PURE__ */ jsxs("div", { className: "map-media-references flow-sources", children: [
    plan && /* @__PURE__ */ jsxs("section", { "aria-label": "Site plan source", children: [
      /* @__PURE__ */ jsx("h3", { children: "Site plan" }),
      /* @__PURE__ */ jsxs("p", { children: [
        /* @__PURE__ */ jsx("strong", { children: plan.source }),
        ". ",
        plan.credit,
        plan.sourceUrl && /* @__PURE__ */ jsxs(Fragment, { children: [
          " ",
          /* @__PURE__ */ jsx("a", { className: "at-link", href: plan.sourceUrl, target: "_blank", rel: "noreferrer", children: "Original source" })
        ] }),
        plan.licenseUrl && /* @__PURE__ */ jsxs(Fragment, { children: [
          " ",
          /* @__PURE__ */ jsx("a", { className: "at-link", href: plan.licenseUrl, target: "_blank", rel: "noreferrer", children: "Licence" })
        ] })
      ] }),
      (planRefs[plan.id] ?? []).map((ref) => {
        const id = files[ref.sourceId].driveId;
        return /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("button", { className: "at-key", "aria-expanded": scan === id, onClick: () => setScan(scan === id ? null : id), children: "View library scan here" }),
          scan === id && /* @__PURE__ */ jsxs(Fragment, { children: [
            /* @__PURE__ */ jsx("iframe", { title: "Google Drive source scan", className: "map-drive-scan", src: `https://drive.google.com/file/d/${id}/preview`, allowFullScreen: true }),
            /* @__PURE__ */ jsx("p", { children: "Drive access follows your account’s permissions." })
          ] })
        ] }, ref.sourceId);
      }),
      /* @__PURE__ */ jsxs("details", { className: "at-group", children: [
        /* @__PURE__ */ jsx("summary", { children: "Alignment & scale" }),
        /* @__PURE__ */ jsx("p", { children: plan.limit })
      ] })
    ] }),
    assumptions.length > 0 && /* @__PURE__ */ jsxs("details", { className: "at-group", children: [
      /* @__PURE__ */ jsx("summary", { children: "Model sources and assumptions" }),
      /* @__PURE__ */ jsx("ul", { children: assumptions.map((a) => /* @__PURE__ */ jsx("li", { children: a }, a)) })
    ] }),
    /* @__PURE__ */ jsx(SurveyEvidence, { entryId: entry.id, placeId }),
    /* @__PURE__ */ jsx(LibraryReferences, { planIds: plan ? [plan.id] : [], placeId })
  ] });
}
