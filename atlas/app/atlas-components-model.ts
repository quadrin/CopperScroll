import components from "./atlas-components.json";
import type { Candidate, Entry } from "./atlas-types";

/** Evidence components (research/assessments/evidence_components/RUBRIC.md, amendment A1): reading, place, feature, date, uniqueness. */
type Level = 0 | 1 | 2 | 3;
type Key = "R" | "P" | "F" | "D";
export type ComponentRow = {
  /** null = open: the record is silent. It is not a level and it is not "none". */
  levels: Record<Key, Level | null>;
  open: Key[]; provisional: Key[];
  basis: Record<Key | "U", string>;
  /** "3 of 5", or empty where F is open. The margin and the rival are empty where no rival is scored. */
  fRelations: string; fMargin: string; fRival: string;
  u: string; weakest: Level | null; label: string; limitedBy: string[]; limitingWord: string; next: string;
};
const rows = components.rows as unknown as Record<string, ComponentRow>;
export const names = { R: "Reading", P: "Place", F: "Feature", D: "Date" } as const;
export const keys = ["R", "P", "F", "D"] as const;
export const componentLinks = { rubric: components.rubric, table: components.table };
/** Order of the labels. "open" (not enough observed) sits above "none" (a positive contradiction). */
const labelRank: Record<string, number> = { strong: 4, partial: 3, weak: 2, open: 1, none: 0 };

export function componentsFor(entryId: string, placeId: string | null | undefined): ComponentRow | null {
  return placeId ? rows[`${entryId}|${placeId}`] ?? null : null;
}

/** Sum of the components that have a level; open components add nothing. */
const levelSum = (row: ComponentRow) => keys.reduce((s, k) => s + (row.levels[k] ?? 0), 0);
const rowScore = (row: ComponentRow) => (labelRank[row.label] ?? 0) * 100 + levelSum(row);

/** The candidate with the highest label, then the highest sum of levels; ties keep atlas order. */
export function strongestCandidate(entry: Entry): { placeId: string; row: ComponentRow } | null {
  let best: { placeId: string; row: ComponentRow } | null = null;
  for (const c of entry.candidates) {
    const row = componentsFor(entry.id, c.placeId);
    if (row && (!best || rowScore(row) > rowScore(best.row))) best = { placeId: c.placeId, row };
  }
  return best;
}

/** Sort key: label first, then the sum of the levelled components. */
export function evidenceScore(entry: Entry): number {
  const best = strongestCandidate(entry);
  return best ? rowScore(best.row) : -1;
}

/** Candidate sort key within an entry. */
export function candidateScore(entryId: string, c: Candidate): number {
  const row = componentsFor(entryId, c.placeId);
  return row ? rowScore(row) : -1;
}
