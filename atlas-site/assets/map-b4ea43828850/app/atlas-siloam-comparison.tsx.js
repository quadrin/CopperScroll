"use client";

import { dossierSources, entryArguments } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-dossiers-data.ts.js";
import gallery from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-site-gallery.json.js";
import { useSiloamNavigation } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-siloam-navigation.tsx.js";
import { defaultSubject } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-siloam-reading.ts.js";

import { jsx as _jsx, jsxs as _jsxs } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react-jsx-runtime.js";
const features = {
  "tunnel-mouth": {
    label: "Tunnel outlet",
    observation: "Water emerges at the tunnel mouth into the smaller Silwan pool. Szanton proposes this pool as ancient Siloam.",
    unresolved: "Which dated trough or gutter lay at the outlet?",
    source: "siloam-names",
    photo: "jer_siloam-tunnel-outlet-2009"
  },
  "stepped-basin": {
    label: "Birket al-Hamra",
    observation: "The 2024 excavation plan records steps along the larger basin. Figure 6 reconstructs its full outline.",
    unresolved: "Can a contemporary pipe be joined to a bathing floor in this basin?",
    source: "siloam-2024",
    photo: "jer_siloam-steps-2017"
  },
  receiver: {
    label: "Small receiving basin",
    observation: "Greenhut and Mazor record a plastered floor inside the small receiver and interpret the basin as overflow storage.",
    unresolved: "What establishes bathing or another required use during the relevant phase?",
    source: "siloam-plan"
  },
  conduit: {
    label: "Conduit L103",
    observation: "L103 crosses wall W1. Its bottom stands 0.75 m above the small receiver floor. That measurement applies to this receiver alone.",
    unresolved: "Can the conduit fabric and the surface beneath it satisfy the selected reading in one phase?",
    source: "siloam-plan"
  }
};
export default function SiloamComparison() {
  var _entryArguments$find, _nav$subject, _import$meta$env$BASE, _import$meta$env;
  const nav = useSiloamNavigation();
  if (!(nav !== null && nav !== void 0 && nav.reading)) return null;
  const reading = (_entryArguments$find = entryArguments.find(entry => entry.entryId === "49")) === null || _entryArguments$find === void 0 ? void 0 : _entryArguments$find.branches.find(branch => branch.id === nav.reading);
  if (!reading) return null;
  const active = (_nav$subject = nav.subject) !== null && _nav$subject !== void 0 ? _nav$subject : defaultSubject[nav.reading];
  const feature = features[active];
  const source = dossierSources.find(item => item.id === feature.source);
  const photo = gallery.find(item => item.id === feature.photo);
  const imageRoot = ((_import$meta$env$BASE = (_import$meta$env = {"BASE_URL":"/CopperScroll/atlas-site/","VITE_WSRP_PHOTO_SITE":"","PROD":true}) === null || _import$meta$env === void 0 ? void 0 : _import$meta$env.BASE_URL) !== null && _import$meta$env$BASE !== void 0 ? _import$meta$env$BASE : "/") + "dossiers/site-photos/gallery/";
  const preferred = defaultSubject[nav.reading];
  const subjects = [preferred, ...Object.keys(features).filter(id => id !== preferred)];
  return /*#__PURE__*/_jsxs("section", {
    className: "siloam-comparison",
    "aria-label": "Entry 49 reading and feature",
    children: [/*#__PURE__*/_jsxs("header", {
      children: [/*#__PURE__*/_jsxs("div", {
        children: [/*#__PURE__*/_jsx("small", {
          children: "X 15\u201316 \xB7 Entry 49"
        }), /*#__PURE__*/_jsx("h3", {
          children: reading.label
        })]
      }), /*#__PURE__*/_jsx("button", {
        type: "button",
        onClick: nav.read,
        children: "Back to passage"
      })]
    }), /*#__PURE__*/_jsx("p", {
      children: reading.reading
    }), nav.reading === "water-closet-jehu" && /*#__PURE__*/_jsx("p", {
      children: "This reading leaves the locality open. These Siloam features serve as comparisons."
    }), /*#__PURE__*/_jsxs("label", {
      children: ["Compare a water feature", /*#__PURE__*/_jsx("select", {
        value: active,
        onChange: event => nav.inspect(event.target.value),
        children: subjects.map(id => /*#__PURE__*/_jsx("option", {
          value: id,
          children: features[id].label
        }, id))
      })]
    }), /*#__PURE__*/_jsxs("div", {
      "aria-live": "polite",
      children: [/*#__PURE__*/_jsx("p", {
        children: feature.observation
      }), /*#__PURE__*/_jsxs("p", {
        children: [/*#__PURE__*/_jsx("b", {
          children: "Open question"
        }), " ", feature.unresolved]
      }), source && /*#__PURE__*/_jsxs("a", {
        href: source.url,
        target: "_blank",
        rel: "noreferrer",
        children: [source.title, " \xB7 ", source.locator]
      })]
    }), photo && /*#__PURE__*/_jsxs("figure", {
      children: [/*#__PURE__*/_jsx("img", {
        src: imageRoot + photo.web,
        alt: photo.alt,
        loading: "lazy"
      }), /*#__PURE__*/_jsxs("figcaption", {
        children: [/*#__PURE__*/_jsxs("a", {
          href: photo.sourceUrl,
          target: "_blank",
          rel: "noreferrer",
          children: [photo.date, " \xB7 ", photo.author]
        }), " \xB7 ", photo.licenseUrl ? /*#__PURE__*/_jsx("a", {
          href: photo.licenseUrl,
          target: "_blank",
          rel: "noreferrer",
          children: photo.license
        }) : photo.license]
      })]
    }), /*#__PURE__*/_jsx("p", {
      className: "siloam-frame-note",
      children: "The map pin marks the pool complex. The plan below shows L103 and the small receiver in excavation coordinates."
    })]
  });
}
