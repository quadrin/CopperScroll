import type { Candidate } from "./atlas-types";

export function defaultCandidate<T extends Pick<Candidate, "placeId" | "status">>(
  candidates: readonly T[] = [], preferredId?: string | null
): T | undefined {
  const active = candidates.filter(candidate => candidate.status !== "eliminated");
  return active.find(candidate => candidate.placeId === preferredId) ?? active[0];
}
