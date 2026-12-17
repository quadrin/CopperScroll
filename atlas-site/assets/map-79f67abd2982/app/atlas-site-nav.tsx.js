"use client";

var _ref, _env$VITE_WSRP_PHOTO_;
import options from "/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-view-options.json.js";
import { lazy, Suspense, useEffect, useRef, useState } from '/CopperScroll/atlas-site/assets/map-79f67abd2982/deps/react.js';
import { ArrowUpRight, ChevronDown, Menu, Search } from '/CopperScroll/atlas-site/assets/map-79f67abd2982/deps/icons.js';
import { useSiloamNavigation } from "/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-siloam-navigation.tsx.js";
import { entryHash } from '/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-navigation.ts.js';
import { contextHash } from '/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-context-routes.ts.js';



import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "/CopperScroll/atlas-site/assets/map-79f67abd2982/deps/react-jsx-runtime.js";
const AtlasFinder = lazy(() => import('/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-finder.tsx.js'));
const env = (_ref = {"BASE_URL":"/CopperScroll/atlas-site/","VITE_WSRP_PHOTO_SITE":"","PROD":true}) !== null && _ref !== void 0 ? _ref : {};
// Field notes live on the access-controlled site (Cloudflare Pages behind Cloudflare Access). The public build links there.
export const PROTECTED_BUILD = env.VITE_PROTECTED_BUILD === '1';
export const PHOTO_SITE = (_env$VITE_WSRP_PHOTO_ = env.VITE_WSRP_PHOTO_SITE) !== null && _env$VITE_WSRP_PHOTO_ !== void 0 ? _env$VITE_WSRP_PHOTO_ : 'https://copper-scroll-photos.pages.dev/';
export const FIELD_NOTES = options.reviewed || PROTECTED_BUILD || !PHOTO_SITE ? '#field-notes' : PHOTO_SITE + '#field-notes';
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
function SearchButton(props) {
  const [open, setOpen] = useState(false);
  const trigger = useRef(null);
  useEffect(() => {
    const shortcut = event => {
      var _event$target, _event$target$closest, _trigger$current;
      if (event.defaultPrevented || event.repeat || event.isComposing || event.altKey || event.shiftKey) return;
      if (event.key !== '/' && !(event.key.toLowerCase() === 'k' && (event.ctrlKey || event.metaKey))) return;
      if ((_event$target = event.target) !== null && _event$target !== void 0 && (_event$target$closest = _event$target.closest) !== null && _event$target$closest !== void 0 && _event$target$closest.call(_event$target, 'input,textarea,select,[contenteditable]') || document.querySelector('dialog[open],[aria-modal="true"],[data-walking="true"]')) return;
      event.preventDefault();
      (_trigger$current = trigger.current) === null || _trigger$current === void 0 || _trigger$current.focus();
      setOpen(true);
    };
    document.addEventListener('keydown', shortcut);
    return () => document.removeEventListener('keydown', shortcut);
  }, []);
  return /*#__PURE__*/_jsxs(_Fragment, {
    children: [/*#__PURE__*/_jsxs("button", {
      type: "button",
      ref: trigger,
      className: "atlas-search-trigger",
      "aria-label": "Search entries and places",
      "aria-keyshortcuts": "/ Control+k Meta+k",
      "aria-haspopup": "dialog",
      onClick: () => setOpen(true),
      children: [/*#__PURE__*/_jsx(Search, {
        "aria-hidden": true,
        size: 20
      }), /*#__PURE__*/_jsx("span", {
        children: props.active === 'map' ? 'Find entry or place' : 'Search'
      }), /*#__PURE__*/_jsx("kbd", {
        children: "/"
      })]
    }), open && /*#__PURE__*/_jsx(Suspense, {
      fallback: /*#__PURE__*/_jsx("span", {
        role: "status",
        className: "sr-only",
        children: "Opening search\u2026"
      }),
      children: /*#__PURE__*/_jsx(AtlasFinder, {
        ...props,
        onClose: () => setOpen(false)
      })
    })]
  });
}
export default function AtlasSiteNav({
  entry,
  active,
  record,
  place,
  onSelect
}) {
  var _env$BASE_URL, _env$BASE_URL2;
  const siloam = useSiloamNavigation();
  const routes = sectionRoutes(entry, place),
    menu = useRef(null);
  useEffect(() => {
    const close = event => {
      if (menu.current && !menu.current.contains(event.target)) menu.current.open = false;
    };
    const escape = event => {
      var _menu$current;
      if (event.key === 'Escape' && (_menu$current = menu.current) !== null && _menu$current !== void 0 && _menu$current.open) {
        var _menu$current$querySe;
        event.preventDefault();
        menu.current.open = false;
        (_menu$current$querySe = menu.current.querySelector('summary')) === null || _menu$current$querySe === void 0 || _menu$current$querySe.focus();
      }
    };
    document.addEventListener('pointerdown', close);
    document.addEventListener('focusin', close);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('focusin', close);
      document.removeEventListener('keydown', escape);
    };
  }, []);
  const tools = options.reviewed ? [['compare', 'Compare candidates'], ['assessment', 'Candidate assessment'], ['sources', 'Survey evidence and sources']] : [['graph', 'Connection graph'], ['tests', 'Saved tests'], ['impact', 'Change impact'], ['sources', 'Source catalogue'], ['names', 'Names & attestations']];
  const compact = active === 'map' && !!onSelect;
  const intro = /*#__PURE__*/_jsx("a", {
    className: "atlas-intro-link",
    href: routes.introduction,
    "aria-current": active === 'introduction' ? 'page' : undefined,
    children: "What is the Copper Scroll?"
  });
  const notes = options.reviewed ? /*#__PURE__*/_jsx("a", {
    className: "atlas-notes-link",
    href: ((_env$BASE_URL = env.BASE_URL) !== null && _env$BASE_URL !== void 0 ? _env$BASE_URL : "/") + "inventory.html",
    children: "Inventory"
  }) : /*#__PURE__*/_jsxs("a", {
    className: "atlas-notes-link",
    href: routes.notes,
    "aria-current": active === 'notes' ? 'page' : undefined,
    title: routes.notes.startsWith('#') ? undefined : 'Field notes require sign-in',
    children: ["Field notes", !routes.notes.startsWith('#') && /*#__PURE__*/_jsx(ArrowUpRight, {
      "aria-hidden": true,
      size: 14
    })]
  });
  return /*#__PURE__*/_jsxs("header", {
    className: 'atlas-site-nav' + (active === 'home' ? ' landing-header' : compact ? ' flow-header' : ''),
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
    }), compact ? /*#__PURE__*/_jsx(SearchButton, {
      active: active,
      entry: entry,
      place: place,
      onSelect: onSelect
    }) : /*#__PURE__*/_jsxs("nav", {
      "aria-label": "Atlas sections",
      children: [intro, ['map', 'scroll'].map(id => /*#__PURE__*/_jsx("a", {
        href: siloam !== null && siloam !== void 0 && siloam.reading ? id === 'map' ? siloam.mapHref : siloam.scrollHref : id === 'scroll' && active === 'home' ? entryHash('1', 'scroll') : routes[id],
        onClick: event => {
          if (!(siloam !== null && siloam !== void 0 && siloam.reading) || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
          event.preventDefault();
          if (id === 'map') siloam.inspect();else siloam.read();
        },
        "aria-current": active === id ? 'page' : undefined,
        children: id === 'map' ? 'Map' : 'Scroll'
      }, id)), notes]
    }), /*#__PURE__*/_jsxs("details", {
      ref: menu,
      className: "atlas-research-menu",
      children: [/*#__PURE__*/_jsxs("summary", {
        "aria-label": "Menu and research tools",
        children: [/*#__PURE__*/_jsx(Menu, {
          size: 22,
          "aria-hidden": true
        }), !compact && /*#__PURE__*/_jsxs(_Fragment, {
          children: [/*#__PURE__*/_jsx("span", {
            children: "Research tools"
          }), /*#__PURE__*/_jsx(ChevronDown, {
            size: 15,
            "aria-hidden": true
          })]
        })]
      }), /*#__PURE__*/_jsxs("div", {
        onClick: event => {
          if (menu.current && event.target.closest('a')) menu.current.open = false;
        },
        children: [/*#__PURE__*/_jsxs("div", {
          className: "atlas-menu-pages",
          children: [intro, notes, /*#__PURE__*/_jsx("strong", {
            children: "Research tools"
          })]
        }), !compact && tools.map(([view, label]) => /*#__PURE__*/_jsx("a", {
          href: contextHash(entry, view, place, view === 'impact' ? record : null, view === 'names' ? 'scroll' : active === 'scroll' ? 'scroll' : '2d'),
          children: label
        }, view)), !options.reviewed && /*#__PURE__*/_jsx("a", {
          href: '#workbench/relationships?entry=' + entry,
          children: "Feature workbench"
        }), /*#__PURE__*/_jsx("a", {
          href: ((_env$BASE_URL2 = env.BASE_URL) !== null && _env$BASE_URL2 !== void 0 ? _env$BASE_URL2 : "/") + "candidate-register.html",
          children: "Candidate register \xB7 v102"
        }), !options.reviewed && /*#__PURE__*/_jsx("a", {
          href: "#changelog",
          children: "Changelog"
        })]
      })]
    }), !compact && /*#__PURE__*/_jsx(SearchButton, {
      active: active,
      entry: entry,
      place: place,
      onSelect: onSelect
    })]
  });
}
