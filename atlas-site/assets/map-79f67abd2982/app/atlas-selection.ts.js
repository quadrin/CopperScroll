export function defaultCandidate(candidates = [], preferredId) {
  var _active$find;
  const active = candidates.filter(candidate => candidate.status !== "eliminated");
  return (_active$find = active.find(candidate => candidate.placeId === preferredId)) !== null && _active$find !== void 0 ? _active$find : active[0];
}
