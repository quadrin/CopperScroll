"use client";

import { createContext, useContext } from "/CopperScroll/atlas-site/assets/map-79f67abd2982/deps/react.js";
import { defaultSubject, subjectFeature } from "/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-siloam-reading.ts.js";
import { jsx as _jsx } from "/CopperScroll/atlas-site/assets/map-79f67abd2982/deps/react-jsx-runtime.js";
const SiloamContext = createContext(null);
export const useSiloamNavigation = () => useContext(SiloamContext);
export default function SiloamNavigation({
  state,
  navigate,
  children
}) {
  var _state$siloamReading, _state$siloamSubject, _state$featureId;
  const reading = (_state$siloamReading = state.siloamReading) !== null && _state$siloamReading !== void 0 ? _state$siloamReading : "outlet-siloam";
  const subject = (_state$siloamSubject = state.siloamSubject) !== null && _state$siloamSubject !== void 0 ? _state$siloamSubject : defaultSubject[reading];
  const params = new URLSearchParams({
    reading,
    subject
  });
  const feature = (_state$featureId = state.featureId) !== null && _state$featureId !== void 0 ? _state$featureId : subjectFeature[subject];
  const scrollParams = new URLSearchParams(params);
  if (state.featureId) scrollParams.set("feature", state.featureId);
  const context = {
    mapHref: `#entry-49/site/siloam-receiver/${feature ? feature + "/" : ""}source?${params}`,
    scrollHref: `#entry-49/scroll?${scrollParams}`,
    reading: state.siloamReading,
    subject,
    select(next) {
      if (next !== state.siloamReading) navigate({
        siloamReading: next,
        siloamSubject: defaultSubject[next],
        featureId: null
      }, true);
    },
    inspect(next = subject) {
      const unmodified = next === state.siloamSubject && state.featureId;
      navigate({
        mode: "site",
        entryId: "49",
        placeId: "jer_siloam",
        planId: "siloam-receiver",
        siteView: "plan",
        representation: "source",
        siloamReading: reading,
        siloamSubject: next,
        featureId: unmodified || subjectFeature[next],
        inspection: null,
        workbench: null,
        recordId: null,
        explicitPlace: false,
        scrollPhoto: false,
        scroll3d: false
      });
    },
    read() {
      navigate({
        mode: "scroll",
        entryId: "49",
        siloamReading: reading,
        siloamSubject: subject,
        scrollColumn: undefined,
        scrollPhoto: false,
        scroll3d: false,
        inspection: null,
        workbench: null,
        recordId: null
      });
    }
  };
  return /*#__PURE__*/_jsx(SiloamContext.Provider, {
    value: state.entryId === "49" ? context : null,
    children: children
  });
}
