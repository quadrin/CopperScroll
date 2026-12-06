# v3b Amendment 1: synonym map (the one change allowed by §3.2)

Dated 2026-12-06. Written after synonym-map check 1 and before any statistic. Committed alone; its SHA-256 and UTC time go in `FREEZE.txt` before check 2 is drawn.

## Why

Check 1 (100 mentions per source, seed 20261206, hand-coded from the context window):

| Source | Map assigned a feature | Hand-coded features | Correct | Precision | Recall |
|---|---|---|---|---|---|
| ONO | 4 | 4 | 4 | 1.00 | 1.00 |
| JOS | 4 | 6 | 3 | 0.75 | 0.50 |

JOS fails both thresholds (0.85). The errors:

- False positive: "well" as an adverb ("had not done well"). In the 100 pre-fix draw (discarded because of the extraction bugs listed below), 6 of 6 JOS map hits were this error ("as well as").
- Missed tomb: "buried at the pyramids" (Helena's monument). §3.2 gave "pyramid" only the `monumental` qualifier, and no burial verb.
- Missed tomb: bodies "deposited" at Alexandrium where the family's ancestors lay (borderline; recorded as such).
- Missed cave: "a certain vault under ground".

Extraction bugs fixed before check 1 was drawn (not map changes): Whiston's endnotes ("N (return) [ … ]") had leaked into JOS windows; the last ONO lemma ran into the book's site index; the ONO lemma regex missed numbers OCR'd with "l" for "1" in the column-page field.

## The change (replaces the listed rows of the §3.2 table; all other rows unchanged)

| Atom | Change |
|---|---|
| cistern | "well" counts only as a noun: "wells", "well of", or "well" directly after a/an/the/this/that/his/her/their/its/one/a number word/deep/great/old/dry. Bare "well" otherwise is ignored |
| tomb | add: buried, burial, bury (when the window also names the place), "pyramid(s)" (sets tomb as well as monumental) |
| cave | add: "vault(s)", "chamber(s)", "room(s)" within 4 words of "under ground", "underground", "subterranean" (unless within 6 words of water/fountain/spring, which stays spring_tunnel) |

"Deposited" is not added: it is too general, and the one hit was borderline.

## Check 2

A fresh 100 mentions per source, drawn with seed 20261207 from mentions not in check 1, hand-coded the same way. If either source is still below 0.85 on precision or recall, the map is **not** changed again (plan §3.2); the run goes ahead and the failure is reported beside every T4/T5 result, with T5 also reported on ONO alone.
