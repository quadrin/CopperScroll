# Amendment of 30 November 2026: evidence tiers applied to the frozen rules

Owner decision, 30 November 2026. Basis: [Evidence tiers](../EVIDENCE_TIERS.md). The frozen files below are not rewritten and their stored results are not changed. From this date their results are read under the rules in this amendment. A re-run under these rules is a separate step that needs the owner's approval.

## A. Direction words (soft evidence)

Replaces the hard quadrants in: `kohlit_rarity_2026-10-08.md` §4 (C1 45°–135°, C2 315°–45°, 1 km); `assessments/kohlit_chain/registration_protocol.md` (relation table, anchor A1); `entry25_iv17_rules/RULES.md` A5 and `rules.json`; `regional/water_systems/PLAN.md` entry 21 (N-side, F-flow) and `scripts/score.py` (`flow_clause`, `marker_side`).

Let δ be the angle between the measured bearing and the named cardinal direction, after the record's stated uncertainty.

| δ | Result | Meaning |
|---|---|---|
| 0°–45° | MATCH | the named quadrant |
| over 45° to 135° | UNKNOWN, noted "off-axis δ" | a side quadrant; not friction, not support |
| over 135° | FAIL | the opposite quadrant; friction with the scroll's own words |

- ASSUMPTION: the three classes and their edges. They are a project choice. Report δ itself with every result.
- A distance limit (1 km, 250 m, 10 m) no longer fails a feature. Beyond the limit the result is UNKNOWN, noted "far".
- Distance still carries information. Every re-run must record the raw distance in metres, with its uncertainty, for each feature and anchor. Do not collapse it into one class: a feature at 500 m and a feature at 30 km are not the same result, and the tables must let a reader tell them apart.
- A FAIL also depends on the anchor. If the anchor (tell, mouth, head) is itself a placement by an editor, state that dependency with the result.
- Entry 25: the widest declared sector (22.5°–157.5°) is the limit for "not east". The 45°–135° and 67.5°–112.5° sectors stay as descriptions.
- "Northern" (צפוני) at entry 25: the "faces north" sense returns as a retained branch. It was dropped on an inference, not on the letters.

## B. Dates from surface survey (soft evidence)

Replaces: date FAIL from survey period labels in `regional/columbaria/scripts/score.py` (`period`, code `L`), `regional/water_systems` (`date_code = out`), the Koḥlit rarity "L fails" rule, and the "other period" rank in the joint-entry composite screen (session folder, not in the repository).

- A period label from surface sherds, a survey list or an undated early report gives UNKNOWN, never FAIL.
- Only a stratified date for the feature itself (excavated contexts, dated construction) can FAIL a feature on date.
- An undated early sighting (SWP, Mandate file) is a lead. It does not count as a dated parallel.

## C. Places taken from editors (secondary hypotheses)

Applies to: the water lane's Sekakah column Q (Qumran, Wadi Qumran, Buqeiʿa), Kozeba = Wadi Qelt, the entry 29 Qidron/Cypros/Jericho columns, Beth ha-Kerem at Ramat Raḥel or ʿEin Karim, the fixed list of "great wadis", and its box (31.60–31.90 N, 35.12–35.56 E); the columbaria lane's N1 and N2 points and south lines; the hoard-match `R_region` component and its anchors; the composite screen's "leader" centres.

- The headline count of every lane is the branch with **no place clause**. Each editor's placement is a named model column beside it.
- A place FAIL is a statement about that model only. It is not a FAIL of the installation.
- A region box limits what was read. It does not limit where the entry can be. State this with every count.
- A score that rises with nearness to an atlas candidate measures agreement with the current model. Do not use it to rank a new candidate.
- At the script re-runs, remove leader proximity from the scores: the hoard-match `R_region` component and the composite screen's leader centres. Report distance to a current candidate as a separate descriptive column only.

## D. Entry order (soft evidence; a source of circular reasoning)

Applies to: `deep_analysis/features.py` blocks A–D and `hmm_fine.py` anchors (Secacah, Doq, Kozeba, Kidron); the `region` field and the `preferred` status in `atlas/app/atlas-data.json`; every evidence text that places an entry "by entry order" or "from the preceding entry" (at present entries 21, 39–45, 54, 56 and others).

- Blocks, regions and anchors are model inputs. A result from the sequence scripts holds only under those inputs.
- A placement that rests on entry order must name the entry it depends on and say that the dependency is unproven.
- Entry order gives no level in the evidence rubric (P). It is recorded as model metadata only.
- `preferred` in the atlas means "the current working model". It is not a reason to rate a rival lower.

## E. Reading branches

Applies to: Koḥlit branches RB-M, RB-P, RB-B, RB-L (`feature_workbench/relationships/model.json`, `assessments/kohlit_chain`).

- The editor's initial is a label. Define each branch by the letters and the sense it needs, and give the plate status of those letters.
- A branch is retained or dropped on the plate, not on which editor proposed it.

## Not changed by this amendment

Stored scores, the outcome ledger, atlas data, coordinates and all frozen scripts. Present effect of sections B–C on the stored lane tables: see [impact note](amendment_2026-11-30_impact.md).
