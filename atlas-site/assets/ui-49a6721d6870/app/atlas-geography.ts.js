/* atlas-geography.ts */
export function precisionRadius(place) {
  const match = place.precision.match(/([\d.]+)\s*(km|m)/);
  return match ? Number(match[1]) * (match[2] === "km" ? 1e3 : 1) : 400;
}
export function candidateBounds(place) {
  if (place.lat === null || place.lon === null) return null;
  const radius = precisionRadius(place);
  const dy = radius / 111320, dx = dy / Math.cos(place.lat * Math.PI / 180);
  return [[place.lon - dx, place.lat - dy], [place.lon + dx, place.lat + dy]];
}
export function mappedPlaces(entry, places) {
  return entry.candidates.flatMap((c) => c.status === "eliminated" ? [] : places.filter((p) => p.id === c.placeId && p.lat !== null));
}
export function allSiteBounds(places) {
  const bounds = places.flatMap((place) => {
    const area = candidateBounds(place);
    return area ? [area] : [];
  });
  if (!bounds.length) return null;
  return [
    [Math.min(...bounds.map((b) => b[0][0])), Math.min(...bounds.map((b) => b[0][1]))],
    [Math.max(...bounds.map((b) => b[1][0])), Math.max(...bounds.map((b) => b[1][1]))]
  ];
}
export function rimOf(place, degrees) {
  const radius = precisionRadius(place) / 111320, angle = degrees * Math.PI / 180, lat = place.lat;
  return [place.lon + Math.cos(angle) * radius / Math.cos(lat * Math.PI / 180), lat + Math.sin(angle) * radius];
}
export function openTo([[w, s], [e, n]], km) {
  const y = (s + n) / 2, dy = Math.max(n - s, km / 111.32) / 2;
  const x = (w + e) / 2, dx = Math.max(e - w, km / 111.32 / Math.cos(y * Math.PI / 180)) / 2;
  return [[x - dx, y - dy], [x + dx, y + dy]];
}
export function landAround(place, places) {
  const away = (p) => Math.hypot((p.lon - place.lon) * Math.cos(place.lat * Math.PI / 180), p.lat - place.lat) * 111.32;
  const near = places.filter((p) => p.lat != null && p.locationStatus !== "regional" && p.id !== place.id).map(away).sort((a, b) => a - b);
  return Math.min(18, Math.max(8, 2.4 * (near[2] ?? 18)));
}
export function candidateAreas(entry, places, focusId) {
  return { type: "FeatureCollection", features: mappedPlaces(entry, places).map((p) => {
    const radius = precisionRadius(p), lat = p.lat, lon = p.lon;
    const ring = Array.from({ length: 65 }, (_, i) => {
      const angle = i / 64 * Math.PI * 2;
      return [lon + Math.cos(angle) * radius / (111320 * Math.cos(lat * Math.PI / 180)), lat + Math.sin(angle) * radius / 111320];
    });
    ring[64] = [...ring[0]];
    return { type: "Feature", properties: { placeId: p.id, selected: p.id === focusId }, geometry: { type: "Polygon", coordinates: [ring] } };
  }) };
}
