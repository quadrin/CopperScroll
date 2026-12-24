"use client";

import { ExternalLink } from "lucide-react";
import { componentLinks, componentsFor, keys, names, strongestCandidate, type ComponentRow } from "./atlas-components-model";
import type { Entry } from "./atlas-types";
import "./atlas-components.css";

export { componentsFor, strongestCandidate } from "./atlas-components-model";
type Level = ComponentRow["weakest"];

/** Dots for a level; an open component shows a dashed ring, so it cannot be read as level 0. */
function Pips({ level }: { level: Level }) {
  if (level === null) return <span className="ec-pips ec-pips-open" aria-hidden="true"><i /></span>;
  return <span className="ec-pips" aria-hidden="true">{[1, 2, 3].map(i => <i key={i} className={i <= level ? "on" : ""} />)}</span>;
}
const levelText = (level: Level) => level === null ? "open" : `${level} of 3`;
const levelShort = (level: Level) => level === null ? "open" : `${level}/3`;
const openNote = (row: ComponentRow) => row.open.length ? ` Open: ${row.open.map(k => names[k]).join(", ")}.` : "";
const labelText = (row: ComponentRow) => row.label === "open" ? "Open: too little observed to rate" : row.label === "none" ? "None: a recorded contradiction" : `Weakest link: ${row.label}`;

/** How many of the entry's relations the feature meets, and its lead over the best scored rival. Both only describe the F level. */
const relationsText = (row: ComponentRow) => row.fRelations ? `Relations matched: ${row.fRelations}.${row.fRival ? ` Margin over the best scored rival (${row.fRival}): ${row.fMargin.replace("-", "−")}.` : ""}` : "";

/** Compact strip for candidate lists: R2 P1 F2 D2 · weak (P). */
export function EvidenceChips({ entryId, placeId }: { entryId: string; placeId: string }) {
  const row = componentsFor(entryId, placeId);
  if (!row) return <small className="ec-missing">Not rated</small>;
  const limit = row.limitedBy.map(k => names[k as keyof typeof names]).join(", ");
  return <span className={`ec-strip ec-${row.label}`} aria-label={`Evidence: ${keys.map(k => `${names[k]} ${levelText(row.levels[k])}`).join(", ")}. ${labelText(row)}${limit ? `, set by ${limit}` : ""}.${openNote(row)} Uniqueness ${row.u}.`}>
    {keys.map(k => <span key={k} className={`ec-chip ${row.limitedBy.includes(k) ? "limit" : ""} ${row.levels[k] === null ? "open" : ""}`} title={`${names[k]} ${levelShort(row.levels[k])}: ${row.basis[k]}`}><b>{k}</b><Pips level={row.levels[k]} /></span>)}
    <span className="ec-label">{row.label}</span>
  </span>;
}

/** Short label for the scroll register: the weakest link of the strongest candidate. */
export function EvidenceLabel({ entry }: { entry: Entry }) {
  const best = strongestCandidate(entry);
  if (!best) return <span className="register-confidence unplaced">unplaced</span>;
  return <span className={`register-confidence ec-${best.row.label}`} title={`${labelText(best.row)}${best.row.limitedBy.length ? ` (${best.row.limitedBy.map(k => names[k as keyof typeof names]).join(", ")})` : ""}.${openNote(best.row)}`}>{best.row.label}</span>;
}

/** Full breakdown with the basis for each component. */
export function EvidenceComponents({ entryId, placeId }: { entryId: string; placeId: string | null | undefined }) {
  const row = componentsFor(entryId, placeId);
  if (!row) return <p className="unreviewed-note">This candidate has no evidence-component rating.</p>;
  return <section className="ec-panel" aria-label="Evidence components">
    <header><span className="small-caps">Evidence components</span><strong className={`ec-label ec-${row.label}`}>{labelText(row)}{row.limitedBy.length ? ` (${row.limitedBy.map(k => names[k as keyof typeof names].toLowerCase()).join(", ")})` : ""}</strong></header>
    <dl>
      {keys.map(k => <div key={k} className={`${row.limitedBy.includes(k) ? "limit" : ""} ${row.levels[k] === null ? "open" : ""}`}><dt>{names[k]}<span>{levelShort(row.levels[k])}{row.provisional.includes(k) ? " · provisional" : ""}<Pips level={row.levels[k]} /></span></dt><dd>{row.basis[k]}{k === "R" && row.limitingWord && <em> Limiting word: <span lang="he">{row.limitingWord}</span>.</em>}{k === "F" && relationsText(row) && <span className="ec-relations">{relationsText(row)}</span>}</dd></div>)}
      <div><dt>Uniqueness<span>{row.u}</span></dt><dd>{row.basis.U}</dd></div>
    </dl>
    {entryId === "57" && placeId === "gerizim" && <p className="ec-method"><a href="https://github.com/quadrin/CopperScroll/blob/main/research/sources/hexagon_registration_2026-11-11/edit_log_location_grades_and_image_statuses.md#L256-L257" target="_blank" rel="noreferrer">Source review of Magen’s plan and phases (D35–D36)<ExternalLink size={12} aria-hidden="true" /></a></p>}
    {row.next && <p className="ec-next"><strong>Would change it:</strong> {row.next}</p>}
    <p className="ec-method">Each part is rated 0–3 from the repository’s records, or left open when the record is silent. Open is not a level: it means not observed. “None” is used only for a recorded contradiction. The relations matched and the margin over a rival describe the feature grade; they do not set it. The weakest rated part sets the label; “partial” also needs place, feature and date at 2 or higher. An editor’s placement gives no level. Nothing counts as an identification without all four at 3 and a test against controls. <a href={componentLinks.rubric} target="_blank" rel="noreferrer">Rubric<ExternalLink size={12} aria-hidden="true" /></a> · <a href={componentLinks.table} target="_blank" rel="noreferrer">All ratings<ExternalLink size={12} aria-hidden="true" /></a></p>
  </section>;
}

/** One-line key for the chip strips. */
export function EvidenceLegend() {
  return <p className="ec-legend">R reading · P place · F feature · D date, each 0–3 dots. A dashed ring is open: not observed. Red marks the weakest rated part, which sets the label. <a href={componentLinks.rubric} target="_blank" rel="noreferrer">How it is rated</a></p>;
}
