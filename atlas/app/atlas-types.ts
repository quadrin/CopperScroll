/** status "preferred" is the editors' current placement (statusBasis "editorial model"), not an evidence rating. */
export type Candidate = { placeId: string; status: string; confidence: string; statusBasis?: string };
export type Place = { locationStatus?: "public"|"regional"|"withheld"|"unresolved"|"historical"; id: string; name: string; shortName: string; lat: number | null; lon: number | null; precision: string; kind: string; region: string; note: string; source: string };
export type Entry = { id: string; title: string; hebrew: string; description: string; lines: string; status: string; confidence: string; region: string; regionBasis?: string; candidates: Candidate[]; evidence: string; caution: string; landmark: string; period: string; sources: string; featured: boolean };
