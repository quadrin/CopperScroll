"use client";

import { defaultCandidate } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-selection.ts.js";
import { useEffect, useRef, useState } from '/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react.js';
import { ArrowRight, BookOpen, MapPin, Search, X } from '/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/icons.js';
import { plansForPlace } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-explorer-model.ts.js";
import models from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-public-models.json.js";
import data from '/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-data.json.js';
import { entryHash } from '/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-navigation.ts.js';

import { jsx as _jsx, jsxs as _jsxs } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react-jsx-runtime.js";
const regions = [['jericho', 'Jericho & Qumran'], ['jerusalem', 'Jerusalem'], ['region', 'Judean hills & north']];
const places = data.places.map(place => ({
  ...place,
  entries: data.entries.filter(e => e.candidates.some(c => c.placeId === place.id && c.status !== "eliminated"))
})).filter(p => p.entries.length > 0).sort((a, b) => a.shortName.localeCompare(b.shortName));
const byPlace = Object.fromEntries(places.map(p => [p.id, p]));
const normalize = text => text.toLowerCase().normalize('NFD').replace(/\p{M}|['’ʿ]/gu, '').trim();
export default function AtlasFinder({
  active,
  entry,
  place,
  onSelect,
  onClose
}) {
  var _q$match;
  const dialog = useRef(null);
  const input = useRef(null);
  const results = useRef(null);
  const [query, setQuery] = useState('');
  const [region, setRegion] = useState('all');
  const [sites, setSites] = useState(false);
  const q = normalize(query);
  const number = (_q$match = q.match(/^(?:entry\s*|e|#)?(\d+a?)$/)) === null || _q$match === void 0 ? void 0 : _q$match[1];
  const includes = text => normalize(text).includes(q);
  const inRegion = id => region === 'all' || region === id || region === 'jericho' && id === 'qumran';
  const allowed = models;
  const eligible = (id, placeId) => {
    var _allowed$id;
    return region !== "models" || !!((_allowed$id = allowed[id]) !== null && _allowed$id !== void 0 && _allowed$id.some(key => !placeId || plansForPlace(placeId).some(plan => plan.id === key)));
  };
  const matchingPlaces = places.filter(p => (region === "models" ? p.entries.some(e => eligible(e.id, p.id)) : inRegion(p.region)) && includes(p.name + ' ' + p.shortName));
  const entries = data.entries.filter(e => {
    if (region === "models" ? !eligible(e.id) : !inRegion(e.region)) return false;
    if (number) return e.id.startsWith(number);
    return includes([e.title, e.hebrew, e.description, e.lines, ...e.candidates.flatMap(c => {
      var _byPlace$c$placeId, _byPlace$c$placeId2;
      return [(_byPlace$c$placeId = byPlace[c.placeId]) === null || _byPlace$c$placeId === void 0 ? void 0 : _byPlace$c$placeId.name, (_byPlace$c$placeId2 = byPlace[c.placeId]) === null || _byPlace$c$placeId2 === void 0 ? void 0 : _byPlace$c$placeId2.shortName];
    })].join(' '));
  });
  useEffect(() => {
    var _input$current;
    const el = dialog.current;
    el.showModal();
    (_input$current = input.current) === null || _input$current === void 0 || _input$current.focus();
    return () => el.close();
  }, []);
  useEffect(() => {
    var _results$current;
    (_results$current = results.current) === null || _results$current === void 0 || _results$current.scrollTo(0, 0);
  }, [sites, q, region]);
  // The native close event arrives on a later frame, after a new shortcut can fire.
  function dismiss() {
    var _dialog$current;
    (_dialog$current = dialog.current) === null || _dialog$current === void 0 || _dialog$current.close();
    onClose();
  }
  function select(target) {
    dismiss();
    if (onSelect) onSelect(target);else window.location.assign(entryHash(target.entryId, target.mode) + (target.placeId ? '?' + new URLSearchParams({
      place: target.placeId
    }) : ''));
  }
  const count = sites ? matchingPlaces.length : entries.length;
  const onMap = active === 'map';
  return /*#__PURE__*/_jsx("dialog", {
    ref: dialog,
    className: "atlas-finder",
    "aria-label": "Find an entry or place",
    onCancel: event => {
      event.preventDefault();
      dismiss();
    },
    onKeyDown: event => {
      if (event.key === 'Escape') event.stopPropagation();
    },
    onClick: event => {
      if (event.target === event.currentTarget) dismiss();
    },
    children: /*#__PURE__*/_jsxs("div", {
      className: "finder-inner",
      children: [/*#__PURE__*/_jsxs("div", {
        className: "finder-input",
        children: [/*#__PURE__*/_jsx(Search, {
          size: 21,
          "aria-hidden": true
        }), /*#__PURE__*/_jsx("input", {
          ref: input,
          "aria-label": "Search entries and places",
          placeholder: "Entry number, name or place\u2026",
          value: query,
          onChange: e => setQuery(e.target.value),
          onKeyDown: e => {
            var _results$current2;
            if (e.nativeEvent.isComposing) return;
            const first = (_results$current2 = results.current) === null || _results$current2 === void 0 ? void 0 : _results$current2.querySelector(':scope > button');
            if (e.key === 'Enter') {
              e.preventDefault();
              first === null || first === void 0 || first.click();
            }
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              first === null || first === void 0 || first.focus();
            }
          }
        }), /*#__PURE__*/_jsx("button", {
          "aria-label": "Close search",
          onClick: dismiss,
          children: /*#__PURE__*/_jsx(X, {
            size: 20
          })
        })]
      }), /*#__PURE__*/_jsxs("div", {
        className: "finder-controls",
        children: [/*#__PURE__*/_jsxs("button", {
          "aria-pressed": !sites,
          onClick: () => setSites(false),
          children: ["Entries ", /*#__PURE__*/_jsx("span", {
            children: entries.length
          })]
        }), /*#__PURE__*/_jsxs("button", {
          "aria-pressed": sites,
          onClick: () => {
            setSites(true);
            if (region === 'unplaced') setRegion('all');
          },
          children: ["Places ", /*#__PURE__*/_jsx("span", {
            children: matchingPlaces.length
          })]
        }), /*#__PURE__*/_jsxs("select", {
          "aria-label": sites ? 'Filter places by region' : 'Filter by the editors’ region (a model, not evidence)',
          title: sites ? 'Filter places by region' : 'Regions follow the editors’ placements and entry order. They are a model, not evidence.',
          value: region,
          onChange: e => setRegion(e.target.value),
          children: [/*#__PURE__*/_jsx("option", {
            value: "all",
            children: sites ? 'All regions' : 'All entries'
          }), /*#__PURE__*/_jsx("option", {
            value: "models",
            children: "With 3D views"
          }), /*#__PURE__*/_jsx("optgroup", {
            label: sites ? 'Regions' : 'Editors’ regions',
            children: regions.map(([id, label]) => /*#__PURE__*/_jsx("option", {
              value: id,
              children: label
            }, id))
          }), !sites && /*#__PURE__*/_jsx("option", {
            value: "unplaced",
            children: "Unplaced"
          })]
        })]
      }), /*#__PURE__*/_jsxs("span", {
        className: "sr-only",
        role: "status",
        children: [count, " results"]
      }), /*#__PURE__*/_jsxs("nav", {
        ref: results,
        "aria-label": sites ? 'Place results' : 'Entry results',
        onKeyDown: e => {
          var _input$current2, _buttons$next;
          if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
          e.preventDefault();
          const buttons = Array.from(e.currentTarget.querySelectorAll('button'));
          const next = buttons.indexOf(e.target) + (e.key === 'ArrowUp' ? -1 : 1);
          if (next < 0) (_input$current2 = input.current) === null || _input$current2 === void 0 || _input$current2.focus();else (_buttons$next = buttons[next]) === null || _buttons$next === void 0 || _buttons$next.focus();
        },
        children: [sites ? matchingPlaces.map(p => {
          var _ref, _p$entries$find;
          const linked = (_ref = (_p$entries$find = p.entries.find(e => eligible(e.id, p.id) && e.id === entry)) !== null && _p$entries$find !== void 0 ? _p$entries$find : p.entries.find(e => eligible(e.id, p.id))) !== null && _ref !== void 0 ? _ref : p.entries[0];
          return /*#__PURE__*/_jsxs("button", {
            onClick: () => select({
              entryId: linked.id,
              placeId: p.id,
              mode: '2d'
            }),
            children: [/*#__PURE__*/_jsx(MapPin, {
              size: 18
            }), /*#__PURE__*/_jsxs("span", {
              children: [/*#__PURE__*/_jsx("strong", {
                children: p.shortName
              }), /*#__PURE__*/_jsxs("small", {
                children: [p.locationStatus === 'historical' ? 'Historical estimate · ' : p.locationStatus === 'withheld' ? 'Location withheld · ' : p.lat === null ? 'Location unresolved · ' : p.locationStatus === 'regional' ? 'Regional locator · ' : '', p.entries.length > 1 ? 'Entries' : 'Entry', " ", p.entries.map(e => e.id).join(', ')]
              })]
            }), /*#__PURE__*/_jsx(ArrowRight, {
              size: 16
            })]
          }, p.id);
        }) : entries.map(e => {
          var _e$candidates$find, _match$placeId, _target$shortName;
          const match = q && !number ? e.candidates.find(c => matchingPlaces.some(p => p.id === c.placeId)) : undefined;
          const candidate = defaultCandidate(e.candidates, region === "models" ? (_e$candidates$find = e.candidates.find(c => eligible(e.id, c.placeId))) === null || _e$candidates$find === void 0 ? void 0 : _e$candidates$find.placeId : (_match$placeId = match === null || match === void 0 ? void 0 : match.placeId) !== null && _match$placeId !== void 0 ? _match$placeId : place);
          const target = candidate ? byPlace[candidate.placeId] : undefined;
          return /*#__PURE__*/_jsxs("button", {
            onClick: () => select({
              entryId: e.id,
              placeId: candidate === null || candidate === void 0 ? void 0 : candidate.placeId,
              mode: onMap ? '2d' : 'scroll'
            }),
            children: [/*#__PURE__*/_jsx("span", {
              className: "finder-number",
              children: e.id
            }), /*#__PURE__*/_jsxs("span", {
              children: [/*#__PURE__*/_jsx("strong", {
                children: e.title
              }), /*#__PURE__*/_jsxs("small", {
                children: [e.lines, " \xB7 ", (_target$shortName = target === null || target === void 0 ? void 0 : target.shortName) !== null && _target$shortName !== void 0 ? _target$shortName : 'Location unresolved']
              })]
            }), onMap ? /*#__PURE__*/_jsx(MapPin, {
              size: 17
            }) : /*#__PURE__*/_jsx(BookOpen, {
              size: 17
            })]
          }, e.id);
        }), !count && /*#__PURE__*/_jsxs("div", {
          className: "finder-empty",
          children: [/*#__PURE__*/_jsxs("p", {
            children: ["No matching ", sites ? 'places' : 'entries', "."]
          }), /*#__PURE__*/_jsx("button", {
            onClick: () => {
              var _input$current3;
              setQuery('');
              setRegion('all');
              (_input$current3 = input.current) === null || _input$current3 === void 0 || _input$current3.focus();
            },
            children: "Clear search and filters"
          })]
        })]
      })]
    })
  });
}
