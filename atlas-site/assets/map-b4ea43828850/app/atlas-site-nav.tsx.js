"use client";

var _ref;
import options from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-view-options.json.js";
import { lazy, Suspense, useEffect, useId, useRef, useState } from '/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react.js';
import { ArrowUpRight, ChevronDown } from '/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/icons.js';
import { useSiloamNavigation } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-siloam-navigation.tsx.js";
import { entryHash } from '/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-navigation.ts.js';
import { contextHash } from '/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-context-routes.ts.js';




import { chooseBook } from '/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-bookshelf.js.js';

import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react-jsx-runtime.js";
function Spine({
  volume,
  title
}) {
  return /*#__PURE__*/_jsxs("span", {
    className: 'shelf-spine binding-' + volume,
    "data-volume": volume,
    children: [/*#__PURE__*/_jsx("span", {
      className: "shelf-thread",
      "aria-hidden": "true"
    }), /*#__PURE__*/_jsx("span", {
      className: "shelf-label",
      children: title
    }), /*#__PURE__*/_jsx("span", {
      className: "shelf-number",
      "aria-hidden": "true",
      children: ['I', 'II', 'III', 'IV', 'V', 'VI'][volume]
    })]
  });
}
const AtlasFinder = lazy(() => import('/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-finder.tsx.js'));
const env = (_ref = ({"BASE_URL":"/CopperScroll/atlas-site/","PROD":true})) !== null && _ref !== void 0 ? _ref : {};
// Field notes live on the access-controlled site (Cloudflare Pages behind Cloudflare Access). The public build links there.
export const PROTECTED_BUILD = env.VITE_PROTECTED_BUILD === '1';
export const PHOTO_SITE = env.VITE_WSRP_PHOTO_SITE || 'https://copper-scroll-photos.pages.dev/';
export const FIELD_NOTES = PROTECTED_BUILD ? '#field-notes' : PHOTO_SITE + '#field-notes';
export function sectionRoutes(entry, place) {
  const query = place ? '?' + new URLSearchParams({
    place
  }).toString() : '';
  return {
    introduction: '#what-is-the-copper-scroll',
    map: entryHash(entry, '2d') + query,
    scroll: entryHash(entry, 'scroll') + query,
    compare: contextHash(entry, 'compare', place),
    notes: FIELD_NOTES
  };
}
export default function AtlasSiteNav({
  entry,
  active,
  record,
  place,
  onSelect
}) {
  const siloam = useSiloamNavigation();
  const routes = sectionRoutes(entry, place),
    menu = useRef(null);
  const id = useId();
  const [expanded, setExpanded] = useState(false);
  const [search, setSearch] = useState(false);
  const toggle = useRef(null);
  const drawer = useRef(null);
  function dismiss(restoreFocus = false) {
    var _toggle$current;
    if (menu.current) menu.current.open = false;
    setExpanded(false);
    if (restoreFocus) (_toggle$current = toggle.current) === null || _toggle$current === void 0 || _toggle$current.focus({
      preventScroll: true
    });
  }
  function find() {
    dismiss(true);
    setSearch(true);
  }
  useEffect(() => {
    const shortcut = event => {
      var _event$target, _event$target$closest;
      if (event.defaultPrevented || event.repeat || event.isComposing || event.altKey || event.shiftKey) return;
      if (event.key !== '/' && !(event.key.toLowerCase() === 'k' && (event.ctrlKey || event.metaKey))) return;
      if ((_event$target = event.target) !== null && _event$target !== void 0 && (_event$target$closest = _event$target.closest) !== null && _event$target$closest !== void 0 && _event$target$closest.call(_event$target, 'input,textarea,select,[contenteditable]') || document.querySelector('dialog[open],[aria-modal="true"],[data-walking="true"]')) return;
      event.preventDefault();
      find();
    };
    document.addEventListener('keydown', shortcut);
    return () => document.removeEventListener('keydown', shortcut);
  }, []);
  useEffect(() => {
    if (!expanded) return;
    const outside = event => {
      var _drawer$current, _toggle$current2;
      const target = event.target;
      if (!((_drawer$current = drawer.current) !== null && _drawer$current !== void 0 && _drawer$current.contains(target)) && !((_toggle$current2 = toggle.current) !== null && _toggle$current2 !== void 0 && _toggle$current2.contains(target))) dismiss();else if (menu.current && !menu.current.contains(target)) menu.current.open = false;
    };
    const escape = event => {
      var _menu$current;
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      if ((_menu$current = menu.current) !== null && _menu$current !== void 0 && _menu$current.open) {
        var _menu$current$querySe;
        menu.current.open = false;
        (_menu$current$querySe = menu.current.querySelector('summary')) === null || _menu$current$querySe === void 0 || _menu$current$querySe.focus();
      } else dismiss(true);
    };
    const route = () => dismiss();
    document.addEventListener('pointerdown', outside, true);
    document.addEventListener('focusin', outside, true);
    document.addEventListener('keydown', escape, true);
    window.addEventListener('hashchange', route);
    window.addEventListener('popstate', route);
    return () => {
      document.removeEventListener('pointerdown', outside, true);
      document.removeEventListener('focusin', outside, true);
      document.removeEventListener('keydown', escape, true);
      window.removeEventListener('hashchange', route);
      window.removeEventListener('popstate', route);
    };
  }, [expanded]);

  // Only isolated previews omit the legacy evidence, workbench and changelog modules.
  const limited = 'limitedTools' in options && options.limitedTools === true;
  const tools = limited ? [['compare', 'Compare candidates'], ['assessment', 'Candidate assessment'], ['sources', 'Survey evidence and sources']] : [['graph', 'Connection graph'], ['tests', 'Saved tests'], ['impact', 'Change impact'], ['sources', 'Source catalogue'], ['names', 'Names & attestations']];
  const intro = /*#__PURE__*/_jsx("a", {
    className: "atlas-intro-link",
    href: routes.introduction,
    "aria-current": active === 'introduction' ? 'page' : undefined,
    children: /*#__PURE__*/_jsx(Spine, {
      volume: 0,
      title: "What is the Copper Scroll?"
    })
  });
  const notes = /*#__PURE__*/_jsxs("a", {
    className: "atlas-notes-link",
    href: routes.notes,
    "aria-current": active === 'notes' ? 'page' : undefined,
    title: routes.notes.startsWith('#') ? undefined : 'Field notes require sign-in',
    children: [/*#__PURE__*/_jsx(Spine, {
      volume: 3,
      title: "Field notes"
    }), !routes.notes.startsWith('#') && /*#__PURE__*/_jsx(ArrowUpRight, {
      "aria-hidden": true,
      size: 14
    })]
  });
  return /*#__PURE__*/_jsxs("header", {
    className: 'atlas-site-nav atlas-shelf' + (active === 'home' ? ' landing-header' : ''),
    children: [/*#__PURE__*/_jsxs("a", {
      className: "atlas-site-brand",
      href: "#home",
      "aria-label": "Copper Scroll home",
      children: [/*#__PURE__*/_jsxs("svg", {
        viewBox: "0 0 42 42",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: "2",
        strokeLinecap: "round",
        strokeLinejoin: "round",
        "aria-hidden": true,
        children: [/*#__PURE__*/_jsx("path", {
          d: "M12.5 22.5c3.4-1.9 6.5 1.5 5.2 4.6-1.4 3.5-7.5 3.5-9-1.2-2-6.3 5.4-10 10.6-6.7 4 2.6 4.9 9 1.1 13.1-4.8 5.1-13.9 3-16.5-3.5-2-5.1-.2-10.9 4.8-14.1L24 5.3c5-3.1 12.1-.2 14.2 5.3 2.2 5.9-.1 10.9-4.8 13.9l-14.7 9.2"
        }), /*#__PURE__*/_jsx("path", {
          d: "m11.2 13.2 14.6-5.1M18.1 15.2l14.4-7.1M23.2 19l12.1-7.2M25 23.3l10.2-6.1"
        })]
      }), /*#__PURE__*/_jsxs("span", {
        children: ["Copper Scroll ", /*#__PURE__*/_jsx("span", {
          children: "Atlas"
        })]
      })]
    }), /*#__PURE__*/_jsx("button", {
      type: "button",
      className: "shelf-toggle",
      ref: toggle,
      "aria-controls": id,
      "aria-expanded": expanded,
      "aria-label": expanded ? 'Close navigation' : 'Open navigation',
      onClick: () => expanded ? dismiss(true) : setExpanded(true),
      children: /*#__PURE__*/_jsx("svg", {
        width: "26",
        height: "26",
        viewBox: "0 0 26 26",
        stroke: "currentColor",
        strokeWidth: "1.8",
        strokeLinecap: "round",
        "aria-hidden": "true",
        children: /*#__PURE__*/_jsx("path", {
          d: expanded ? 'M5 5L21 21M21 5L5 21' : 'M2 6H24M2 13H24M2 20H24'
        })
      })
    }), /*#__PURE__*/_jsxs("div", {
      className: "shelf-drawer",
      id: id,
      ref: drawer,
      hidden: !expanded,
      onClickCapture: chooseBook,
      onClick: event => {
        if (event.target.closest('a') && event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) dismiss(true);
      },
      children: [/*#__PURE__*/_jsxs("nav", {
        "aria-label": "Atlas sections",
        children: [intro, ['map', 'scroll'].map(id => /*#__PURE__*/_jsx("a", {
          href: siloam !== null && siloam !== void 0 && siloam.reading ? id === 'map' ? siloam.mapHref : siloam.scrollHref : id === 'scroll' && active === 'home' ? entryHash('1', 'scroll') : routes[id],
          onClick: event => {
            if (!(siloam !== null && siloam !== void 0 && siloam.reading) || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
            event.preventDefault();
            if (id === 'map') siloam.inspect();else siloam.read();
          },
          "aria-current": active === id ? 'page' : undefined,
          children: /*#__PURE__*/_jsx(Spine, {
            volume: id === 'map' ? 1 : 2,
            title: id === 'map' ? 'Map' : 'Scroll'
          })
        }, id)), notes]
      }), /*#__PURE__*/_jsxs("details", {
        ref: menu,
        className: "atlas-research-menu",
        children: [/*#__PURE__*/_jsxs("summary", {
          "aria-label": "Research tools",
          children: [/*#__PURE__*/_jsx(Spine, {
            volume: 4,
            title: "Research tools"
          }), /*#__PURE__*/_jsx(ChevronDown, {
            size: 15,
            "aria-hidden": true
          })]
        }), /*#__PURE__*/_jsxs("div", {
          children: [tools.map(([view, label]) => /*#__PURE__*/_jsx("a", {
            href: contextHash(entry, view, place, view === 'impact' ? record : null, view === 'names' ? 'scroll' : active === 'scroll' ? 'scroll' : '2d'),
            children: label
          }, view)), !limited && /*#__PURE__*/_jsxs(_Fragment, {
            children: [/*#__PURE__*/_jsx("a", {
              href: '#workbench/relationships?entry=' + entry,
              children: "Feature workbench"
            }), /*#__PURE__*/_jsx("a", {
              href: "#changelog",
              children: "Changelog"
            })]
          })]
        })]
      }), /*#__PURE__*/_jsx("button", {
        type: "button",
        className: "atlas-search-trigger",
        onClick: find,
        "aria-label": "Search entries and places",
        "aria-keyshortcuts": "/ Control+k Meta+k",
        "aria-haspopup": "dialog",
        children: /*#__PURE__*/_jsx(Spine, {
          volume: 5,
          title: "Search"
        })
      })]
    }), search && /*#__PURE__*/_jsx(Suspense, {
      fallback: /*#__PURE__*/_jsx("span", {
        role: "status",
        className: "sr-only",
        children: "Opening search\u2026"
      }),
      children: /*#__PURE__*/_jsx(AtlasFinder, {
        active: active,
        entry: entry,
        place: place,
        onSelect: onSelect,
        onClose: () => setSearch(false)
      })
    })]
  });
}
