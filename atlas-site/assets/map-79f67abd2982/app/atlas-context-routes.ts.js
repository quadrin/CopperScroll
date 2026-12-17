// Context is part of the selected map/scroll URL, never a separate evidence page.
export const inspectionViews = ['compare', 'assessment', 'record', 'readings', 'names', 'sources', 'dossier', 'graph', 'tests', 'impact'];
export const inspectionLabels = {
  compare: 'Compare locations',
  assessment: 'Assessment',
  record: 'Evidence record',
  readings: 'Reading alternatives',
  names: 'Names & attestations',
  sources: 'Passage sources',
  dossier: 'Site record',
  graph: 'Connection graph',
  tests: 'Saved tests',
  impact: 'Change impact'
};
export function isInspectionView(value) {
  return inspectionViews.includes(value);
}
export function contextHash(entry, view, place, record, surface = '2d') {
  const params = new URLSearchParams();
  if (place) params.set('place', place);
  params.set('inspect', view);
  if (record) params.set('record', record);
  return `#entry-${entry}/${surface}?${params}`;
}
export function legacyEvidenceTarget(hash) {
  var _hash$split$, _views$oldView;
  const p = new URLSearchParams((_hash$split$ = hash.split('?')[1]) !== null && _hash$split$ !== void 0 ? _hash$split$ : '');
  const entry = p.get('entry') || '25',
    oldView = p.get('view') || 'case';
  const views = {
    case: 'compare',
    requirements: 'tests',
    names: 'names',
    sources: 'sources',
    dossier: 'dossier',
    graph: 'graph',
    impact: 'impact'
  };
  let view = (_views$oldView = views[oldView]) !== null && _views$oldView !== void 0 ? _views$oldView : 'compare';
  const record = p.get('record');
  if (record && p.get('detail') !== '0' && view !== 'impact') view = 'record';
  const textContext = oldView === 'names' || view === 'record' && /^(reading|reading_set|translation|interpretation|occurrence|name)\//.test(record !== null && record !== void 0 ? record : '');
  return contextHash(entry, view, p.get('place'), record, textContext ? 'scroll' : '2d');
}
