import SurveyEvidence from "/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-survey-evidence.tsx.js";
import { useState } from '/CopperScroll/atlas-site/assets/map-79f67abd2982/deps/react.js';
import LibraryReferences from '/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-library-references.tsx.js';
import references from '/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-library-references.json.js';
import siteMedia from '/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-site-media.json.js';
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "/CopperScroll/atlas-site/assets/map-79f67abd2982/deps/react-jsx-runtime.js";
const curatedVideos = siteMedia.videos;
const curatedModels = siteMedia.models;
export function MapVideoReferences({
  placeId
}) {
  var _curatedVideos$placeI;
  const builtIn = placeId ? (_curatedVideos$placeI = curatedVideos[placeId]) !== null && _curatedVideos$placeI !== void 0 ? _curatedVideos$placeI : [] : [];
  const storageKey = `atlas-site-videos:${placeId !== null && placeId !== void 0 ? placeId : 'unplaced'}`;
  const [custom, setCustom] = useState(() => {
      try {
        var _localStorage$getItem;
        return JSON.parse((_localStorage$getItem = localStorage.getItem(storageKey)) !== null && _localStorage$getItem !== void 0 ? _localStorage$getItem : '[]').filter(v => typeof v.id === 'string' && /^[-\w]{11}$/.test(v.id));
      } catch {
        return [];
      }
    }),
    [selected, setSelected] = useState(null),
    [url, setUrl] = useState(''),
    [error, setError] = useState('');
  function add() {
    try {
      var _u$searchParams$get, _u$pathname$match;
      const u = new URL(url);
      if (!['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be', 'www.youtube-nocookie.com'].includes(u.hostname)) throw Error();
      const id = u.hostname === 'youtu.be' ? u.pathname.slice(1) : (_u$searchParams$get = u.searchParams.get('v')) !== null && _u$searchParams$get !== void 0 ? _u$searchParams$get : (_u$pathname$match = u.pathname.match(/\/(?:embed|shorts)\/([\w-]+)/)) === null || _u$pathname$match === void 0 ? void 0 : _u$pathname$match[1];
      if (!id || !/^[-\w]{11}$/.test(id)) throw Error();
      if (![...builtIn, ...custom].some(v => v.id === id)) {
        const next = [...custom, {
          id,
          title: 'Added site video',
          note: 'User-supplied reference; not a surveyed camera path or verified reconstruction.'
        }];
        setCustom(next);
        try {
          localStorage.setItem(storageKey, JSON.stringify(next));
        } catch {}
      }
      setSelected(id);
      setUrl('');
      setError('');
    } catch {
      setError('Enter a YouTube video link.');
    }
  }
  return /*#__PURE__*/_jsxs(_Fragment, {
    children: [/*#__PURE__*/_jsxs("div", {
      className: "map-media-references",
      children: [/*#__PURE__*/_jsx("h3", {
        children: "Site videos"
      }), /*#__PURE__*/_jsx("p", {
        children: "Watch references beside the map. Videos are embedded from YouTube and remain their makers\u2019 work. A video does not register the model\u2019s position, date a feature or create a 360\xB0 capture."
      }), [...builtIn, ...custom].map(video => /*#__PURE__*/_jsxs("button", {
        "aria-pressed": selected === video.id,
        onClick: () => setSelected(video.id),
        children: [/*#__PURE__*/_jsx("strong", {
          children: video.title
        }), video.channel && /*#__PURE__*/_jsx("small", {
          className: "map-media-channel",
          children: video.channel
        }), /*#__PURE__*/_jsx("small", {
          children: video.note
        })]
      }, video.id)), selected && /*#__PURE__*/_jsxs(_Fragment, {
        children: [/*#__PURE__*/_jsx("iframe", {
          title: "Site reference video",
          src: `https://www.youtube-nocookie.com/embed/${selected}`,
          allow: "accelerometer; encrypted-media; gyroscope; picture-in-picture",
          allowFullScreen: true,
          referrerPolicy: "strict-origin-when-cross-origin"
        }), /*#__PURE__*/_jsxs("p", {
          className: "map-media-limit",
          children: ["If playback is unavailable, check the network connection or the video\u2019s embedding permissions. ", /*#__PURE__*/_jsx("a", {
            href: `https://www.youtube.com/watch?v=${selected}`,
            target: "_blank",
            rel: "noreferrer",
            children: "Open on YouTube"
          })]
        })]
      }), /*#__PURE__*/_jsxs("label", {
        children: ["Add a walkthrough reference", /*#__PURE__*/_jsx("input", {
          "aria-label": "YouTube site video URL",
          value: url,
          onChange: e => setUrl(e.target.value),
          placeholder: "https://www.youtube.com/watch?v=\u2026",
          type: "url"
        })]
      }), /*#__PURE__*/_jsx("button", {
        onClick: add,
        children: "Show video here"
      }), error && /*#__PURE__*/_jsx("p", {
        role: "alert",
        children: error
      }), !builtIn.length && !custom.length && /*#__PURE__*/_jsx("p", {
        children: "No curated walkthrough video is attached to this site yet."
      })]
    }), /*#__PURE__*/_jsx(MapModelReferences, {
      placeId: placeId
    })]
  });
}
export function MapModelReferences({
  placeId
}) {
  var _curatedModels$placeI;
  const models = placeId ? (_curatedModels$placeI = curatedModels[placeId]) !== null && _curatedModels$placeI !== void 0 ? _curatedModels$placeI : [] : [];
  const [selected, setSelected] = useState(null);
  if (!models.length) return null;
  const active = models.find(m => m.uid === selected);
  return /*#__PURE__*/_jsxs("div", {
    className: "map-media-references map-model-references",
    children: [/*#__PURE__*/_jsx("h3", {
      children: "3D models"
    }), /*#__PURE__*/_jsx("p", {
      children: "Third-party photogrammetry and scans, shown in Sketchfab\u2019s viewer. They are not georeferenced, not surveyed plans and not the atlas\u2019s source-based models. Each stays under its maker\u2019s licence."
    }), models.map(m => /*#__PURE__*/_jsxs("button", {
      "aria-pressed": selected === m.uid,
      onClick: () => setSelected(m.uid),
      children: [/*#__PURE__*/_jsx("strong", {
        children: m.title
      }), /*#__PURE__*/_jsxs("small", {
        className: "map-media-channel",
        children: [m.author, " \xB7 ", m.license, m.downloadable ? ' · downloadable' : '']
      }), m.note && /*#__PURE__*/_jsx("small", {
        children: m.note
      })]
    }, m.uid)), active && /*#__PURE__*/_jsxs(_Fragment, {
      children: [/*#__PURE__*/_jsx("iframe", {
        className: "map-model-embed",
        title: `3D model: ${active.title}`,
        src: `https://sketchfab.com/models/${active.uid}/embed?autostart=1&ui_infos=0&ui_watermark_link=1`,
        allow: "autoplay; fullscreen; xr-spatial-tracking",
        allowFullScreen: true,
        referrerPolicy: "strict-origin-when-cross-origin"
      }), /*#__PURE__*/_jsxs("p", {
        className: "map-media-limit",
        children: ["Model: ", /*#__PURE__*/_jsx("a", {
          href: `https://sketchfab.com/3d-models/${active.uid}`,
          target: "_blank",
          rel: "noreferrer",
          children: active.title
        }), " by ", active.author, " on Sketchfab \xB7 ", active.license, ". Loading needs an internet connection."]
      })]
    })]
  });
}
export function MapSourceReferences({
  plan,
  placeId,
  assumptions,
  entry,
  onInspect
}) {
  var _planRefs$plan$id;
  const [scan, setScan] = useState(null);
  const planRefs = references.planReferences;
  const files = references.sources;
  return /*#__PURE__*/_jsxs("div", {
    className: "map-media-references flow-sources",
    children: [/*#__PURE__*/_jsx(LibraryReferences, {
      planIds: plan ? [plan.id] : [],
      placeId: placeId
    }), plan && /*#__PURE__*/_jsxs(_Fragment, {
      children: [/*#__PURE__*/_jsx("h3", {
        children: plan.source
      }), /*#__PURE__*/_jsxs("details", {
        children: [/*#__PURE__*/_jsx("summary", {
          children: "Plan credit and limits"
        }), /*#__PURE__*/_jsx("p", {
          children: plan.credit
        }), /*#__PURE__*/_jsx("p", {
          children: plan.limit
        })]
      }), ((_planRefs$plan$id = planRefs[plan.id]) !== null && _planRefs$plan$id !== void 0 ? _planRefs$plan$id : []).map(ref => /*#__PURE__*/_jsx("button", {
        onClick: () => setScan(files[ref.sourceId].driveId),
        children: "View library scan here"
      }, ref.sourceId))]
    }), scan && /*#__PURE__*/_jsxs(_Fragment, {
      children: [/*#__PURE__*/_jsx("iframe", {
        title: "Google Drive source scan",
        className: "map-drive-scan",
        src: `https://drive.google.com/file/d/${scan}/preview`,
        allowFullScreen: true
      }), /*#__PURE__*/_jsx("p", {
        children: "Drive access follows your account\u2019s permissions."
      })]
    }), assumptions.length > 0 && /*#__PURE__*/_jsxs("details", {
      children: [/*#__PURE__*/_jsx("summary", {
        children: "Model sources and assumptions"
      }), assumptions.map(a => /*#__PURE__*/_jsx("p", {
        children: a
      }, a))]
    }), /*#__PURE__*/_jsx(SurveyEvidence, {
      entryId: entry.id,
      placeId: placeId
    })]
  });
}
