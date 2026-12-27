# Evidence components: rubric

Frozen 15 October 2026 (Los Angeles), before any entry was rated. Ratings made under this rubric are in [ratings.json](ratings.json) and [ratings.csv](ratings.csv).

## Why

The atlas gave each entry and candidate one label (low / medium). That label did not say which part of the case was strong and which was weak, and most candidate labels were set by a default in `build_atlas.py` (preferred candidate inherits the entry label; four named pairs get "medium"; all others "low"). A placement is only as strong as its weakest link. This rubric splits the case into five parts and rates each from the evidence the repo records.

This is a description of the evidence, not a test. It identifies nothing and excludes nothing. It does not change the [outcome ledger](../../progress/outcome_ledger.json): identifications stay at 0.

## Unit

One row per atlas candidate (entry × candidate place), 91 rows, plus entry 41 (no candidate). The reading component is per entry and repeats on each of its candidates.

**Anchor words** are the words of the entry that the placement relies on: the place name and the landmark noun(s) used to choose this candidate. Name them in each row.

## Components

Each of R, P, F and D takes a level 0–3. Rate on the weakest anchor word or link. When the evidence is between two levels, take the lower.

### R — Reading: are the anchor words secure?

- **3** — Milik 1962, Puech 2015 and Lefkovits 2000 agree on the letters and on the kind of thing the word names; no plate-check finding against. Spelling variants that leave the word the same do not count against it (e.g. the engraved גויזין for Gerizim).
- **2** — The letters are agreed but the meaning is disputed in a way that changes the kind of landmark looked for (cairn vs dam); or one edition dissents on the letters while the others and any plate check agree.
- **1** — An anchor word depends on a restoration, a correction of the engraved letters, a minority reading, or a reading the plate check leans against.
- **0** — The anchor words are lost or unread.

### P — Place: does evidence outside this entry put the named place at the candidate?

- **3** — The name is attested in an ancient source (Bible, 1–2 Maccabees, Josephus, Mishnah, Eusebius) and its location is fixed independently: by the name surviving at the place, or by unambiguous geography (a named mountain, a named valley with a fixed course).
- **2** — The location rests on a late name survival only (Byzantine or later, Arabic), or on one editorial identification that most editors accept but that has a named alternative.
- **1** — The location is inferred from entry order or the scroll's own context, or from an editorial identification with live alternatives of similar weight.
- **0** — No place name, or the name is unlocated: the candidate was chosen on landscape grounds alone.

P rates the district the name points to. Whether the pin is the right spot inside that district belongs to F.

### F — Feature: is the entry's landmark reported at the candidate?

- **3** — A specific recorded feature has every element and relation the entry describes (kind, number, side, orientation, neighbour).
- **2** — A specific recorded feature has the landmark's kind plus at least one described relation or attribute; the others are unknown and none is contradicted.
- **1** — Only generic features of the kind are reported at the candidate or in its district (cisterns, caves, channels), with no specific one matching the relations.
- **0** — No feature of the kind is reported, or the reported features contradict the description.

A feature known only from a published reconstruction counts one level lower than an observed one.

### D — Date: was the feature there and usable in the window?

The window is the project's 50 BCE–70 CE, extended to 135 CE ([Koḥlit pre-registration](../../preregistration/kohlit_rarity_2026-10-08.md)).

- **3** — The specific feature rated under F is dated in the window by stratified finds or a dated construction phase.
- **2** — The site or complex containing the feature was occupied in the window; the feature's own date is unknown.
- **1** — Only the district shows occupation in the window, or the site's evidence for the window is thin or doubtful (a few surface sherds, an unstratified coin, a later tradition).
- **0** — The evidence puts the site or feature outside the window, or there is no evidence of date at all.

If F is 0 or 1, D rates the site and cannot exceed 2.

### U — Uniqueness: has the candidate been told apart from alternatives?

- **discriminates** — A registered test with controls supports this candidate over the alternatives. (None so far: the ledger has 0 identifications.)
- **not unique** — A documented alternative or control meets the same tested subset (a ledger nonunique comparison, or a named rival feature in the record, e.g. Twin Cave for IV/17, the Strouthion pools for Bethesda).
- **conditionally excluded** — A ledger conditional exclusion rejects a branch of this candidate (name the branch).
- **untested** — No comparison against controls or an inventory.

## Overall

**Weakest link** = min(R, P, F, D), named by the components that set it:

| min | Label |
|---|---|
| 3 | strong |
| 2 | partial |
| 1 | weak |
| 0 | none |

A candidate counts as an identification only with all four at 3 and U = discriminates. No row meets that.

## Rules for raters

- Use what the repo records: [atlas data](../../../atlas/app/atlas-data.json), [readings](../../../text/readings.json), [plate check](../../text/plate_check.md) and [table](../../../tables/plate_check.csv), [lexicon](../../../tables/landmark_lexicon_index.csv), [phase 5 index](../../../tables/phase5_archaeology_index.csv), [feature constraints](../../../tables/feature_constraints.csv), the [findings log](../../logs/findings_log.md), [open questions](../../OPEN_QUESTIONS.md), the assessments, regional rounds and site reviews. Cite a file and section or line for each level, and the edition or report page where the repo gives it.
- Background knowledge (BK) may be noted, marked BK. It can lower a level (by pointing to a contradiction to check) but cannot raise one.
- Record unknowns as unknown. Do not fill a gap with a guess; take the lower level.
- Rate the evidence for the candidate, not the plausibility of the scroll's account. Do not let a good feature raise a weak reading, or a secure name raise a missing feature.

## Calibration examples

Rated while writing the rubric; raters should match this severity.

- **57 / Mount Gerizim.** R 3, P 3. F 1. Magen’s fig. 267 places Cistern 2 at the east stairhead. Its identity as the upper pit remains unresolved. D 0. The required phase of use at this installation remains undocumented. U untested. **None — D.** [Reviewed source corrections D35–D36](../../sources/hexagon_registration_2026-11-11/edit_log_location_grades_and_image_statuses.md).
- **21 / Kh. Qumran.** R 1 ("stone" is restored; the word linking the conduit to Sekakah is lost). P 1 (Sekakah = Qumran rests on entry order and "from Jericho to Sekakah"; no name survives; Milik puts biblical Sekakah at Kh. es-Samra). F 2 (a specific aqueduct with an intake; the stone and the "north" relation unknown; the dam at the head is reconstructed). D 2 (aqueduct in use in the window; which part is the "head" is undecided, and Stacey's phasing makes the dam a later stage). U untested. **Weak — R, P.**
- **31 / Jebel Qarantal (Doq).** R 1 (the fortress needs "guard post"; Puech's "drying place" and the plate check lean the other way). P 3 (Doq in 1 Macc 16:15; the name survives at ʿAin Duk). F 2 (a Hasmonean fortress with corners, under the guard-post reading). D 1 (not shown rebuilt by Herod; first-century use not shown). U untested. **Weak — R, D.**

## Amendment A1 — 30 November 2026 (owner decision)

Basis: [Evidence tiers](../../EVIDENCE_TIERS.md). The text above is kept as the record of the rubric that the present ratings used. From this date new and revised ratings use the changes below. The present ratings are not changed by this amendment. A reviewed re-rating follows separately and needs the owner's approval.

**Open (u).** Every component can take the value **u**, "not observed". It is not a level. Use it when the record is silent. Level 0 now needs a positive observation.

- **R.** Rate R from the plate and the photographs only. Agreement between editions is not plate evidence and gives no level. Record each edition's reading in the row as metadata.
  - **3** — the anchor letters are clear on the plate or photographs, and the kind of thing the word names is not in dispute.
  - **2** — the letters are clear on the plate, but the meaning is disputed in a way that changes the kind of landmark looked for.
  - **1** — the plate is damaged or ambiguous at an anchor letter, or the reading needs a restoration or a correction of the engraved letters, or the plate check leans against it.
  - **0** — the anchor words are lost or unread on the plate.
  - **u (provisional)** — the reading has not been checked against the plate. Give the edition readings and mark the row "R provisional".
- **P.** Rate P from evidence that ties the name to the place independently of any editor.
  - Level 3 is unchanged.
  - Level 2 needs a late name survival at the place. "Most editors accept" no longer counts.
  - Level 1 is only for a tie in the entry's own words: the entry itself links the name to another named place or a stated route. Entry order is not such a tie.
  - Level 1 applies only when the linked anchor place itself has P 2 or P 3, that is, an independent location (for example Jericho). If the anchor is open (for example Koḥlit or Sekakah), the dependent candidate stays **u**. Record the dependency as metadata: name the anchor and say that its location is unproven.
  - Entry order never gives a P level, with or without a place name. Record a placement from entry order as model metadata: name the entry it depends on and say that the dependency is unproven.
  - An identification proposed by editors, with no surviving name and no independent tie, is **u**, whatever the number of editors. Record the editor and the page as metadata, not as a level.
  - If the entry names no place, or the name is not located anywhere, P is **u**.
- **F.** Level 0 only if a recorded feature contradicts the entry's own words. "No feature of the kind is reported" is **u**; add the reason (not surveyed, built over, unexcavated, cliff not searched) where the record gives one.
- **D.** Level 0 only if stratified evidence puts the feature outside the window. "No evidence of date" and dates from surface survey alone are **u**. An undated early sighting cannot raise D above 1.
- **Overall.** Weakest link = the minimum of the components that have a level. List the open components after the label, for example "weak — F; open R, P".
  - **Level 0 always wins.** Any component at 0 (a positive contradiction) gives the label "none". This overrides every rule below, including the rule for fewer than two levels.
  - A row with fewer than two levelled components, and no 0, has the label "open".
  - **"Weak"** does not need R or P. A row with R open and P open can be "weak" on its F and D levels, so that a dated ground feature is not merged with rows that have no evidence.
  - **"Partial"** needs both sides, the name and the ground: P 2 or higher, F 2 or higher and D 2 or higher, and no levelled component below 2. If P is open or F is open, the row cannot be above "weak".
  - **"Strong"** needs all four components at 3.
- Disagreement with an editor's placement, with a consensus or with the placement of a neighbouring entry never lowers a level.

## D date class — 2 December 2026 (owner decision)

D says how strong the date evidence is. `D_class` (stored as `D.date_class`) says what that evidence dates. It is descriptive and does not change D or the label. It keeps rows where the feature itself is dated apart from rows that rest only on a site or district being occupied.

- **A**: the feature (or the candidate building itself) is dated by stratified finds or a dated construction phase.
- **A-**: stratified dating exists, but for the last use or collapse of the feature, or for the complex or the area next to it, not for the feature's construction.
- **B**: the feature is dated by style, typology, plaster type or an author's phasing, with no stratified evidence.
- **C**: only the site or complex is shown occupied (excavation, survey sherds or a period label); the feature is undated.
- **E**: only the district or nearby features are dated.
- **N**: D is 0, or D is open with nothing dated in the window, or the row is unplaced.

A, A- and B are feature-level dates. C and E are occupation dates. A class is given for open (u) D too, to say what the record holds. At first assignment the 41 D2 rows split A 5, A- 4, B 8, C 23, E 1; the D1 rows B 1, C 3, E 32; the open D rows C 10, E 4, N 3. The audit behind it is in the session note `tell-mugheifir-bar-adon-42-aspect-d-grade-audit-and-zertal-vol5-screen-2026-12-02.md` (project knowledge folder); classes for rows changed by amendment A1 were rechecked against the current D basis.

## F relation count — 24 December 2026 (owner decision)

F 2 needs only one described relation, so one matched relation and four matched relations get the same grade. The relation count shows the difference: relations matched, of the relations described. It is stored as `F.relations` (`described`, `matched`, `contradicted`) and shown as `F_relations` in ratings.csv, for example "3 of 4". It is descriptive. It does not change F, the label or any other level.

- **Described** relations come from the entry's own words, as printed in [the translation](../../../text/translation_en.json): number, part, side, orientation, neighbour, or a stated size or distance of the landmark. The list is the same for every candidate of an entry. The kind of landmark, a place name (rated under P), the depth to dig, the contents and the sums are not counted.
- **Matched** means that the F basis records the relation for the feature it names. A relation that rests on a reconstruction or on an inferred identity is not matched. The one exception is "four sides" in entry 29, which is inferred from the printed pool dimensions.
- **Contradicted** relations are listed separately. A relation that is neither matched nor contradicted is silent.
- An open F has no count.
- The count does not weigh the relations. "Has a west side" is true of any freestanding monument, and a third course of any built one. A full count is not an F 3: "4 of 4" can still be held at 2 because the crosswalk is uncertain, the feature is built and undated, or the deposit point is unknown. The F basis gives the reason.

At first assignment 80 rows have an F level. The 15 rows at F 2 split: 6 match one relation, 3 match two, 3 match three and 3 match four (all entry 25). Of the 64 rows at F 1, 16 match one relation and 48 match none. The null-site control of 24 December 2026 ([session note](https://drive.google.com/file/d/1X4WFxw0hx79p8NizhEoPqHMrryYcbKv8/view)) is the reason for the count.

## F margin over the best rival — 24 December 2026 (owner decision)

A count alone does not show whether another place fits as well. For each row at F 2 or higher, the margin is the relations matched here minus the relations matched by the best rival. It is stored through `F.rival` (`name`, `candidate`, `matched`, `basis`) and shown as `F_margin` and `F_rival` in ratings.csv. It is descriptive. It does not change F, U, the label or any other level.

- **Rival**: the recorded feature, among the entry's other candidates, the rivals named in the U basis and any rival added later with a source, that matches the most of the same described relations. It is scored by the same standard as the candidate. It is the best-fitting rival, not the closest on the ground.
- **0 or less**: the entry's words do not separate the candidate from the rival. The row is unresolved on F.
- **Above 0**: the candidate leads the rivals recorded so far. A rival not yet found or not yet scored can remove the lead.
- **No rival scored**: the record names none. This is a gap, not a lead.
- Rows below F 2 have no margin.

At first assignment, of the 15 rows at F 2: 2 lead by one relation (27 `jer_tombs_kings`, 59 `jer_wall_drain_cisterns`), 10 are level, 2 are behind by one (25 `abu_saraj_iv17`, `el_masiya`) and 1 has no scored rival (2 `jer_kidron_mon`). Later on 24 December a rival was scored for 2 `jer_kidron_mon`, Herod's mausoleum at Herodium, and that row is level too, so 11 are level. Later the same day 16 `hyrcania` went from F 2 to F 1 and lost its margin, so 14 rows have one: 2 lead, 10 are level and 2 are behind. Both leads were thin: 27 is level under a looser name clause, and 59 rested on the word "great". On 27 December 59 went from F 2 to F 1 and lost its margin, so 13 rows have one: 1 leads, 10 are level and 2 are behind. The reason for the margin is the blind test of 24 December 2026 ([session note](https://drive.google.com/file/d/1IFxFRbJPBFRVpgB_iEdxpT2TMRpqUQkn/view)), in which wrong places usually also got the label "weak".
