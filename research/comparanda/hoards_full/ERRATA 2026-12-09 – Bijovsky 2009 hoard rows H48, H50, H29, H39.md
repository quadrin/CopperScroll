# Erratum 2026-12-09: four hoard rows checked against Bijovsky 2009

Approved by Alex, 9 Dec 2026, 03:44 UTC. Edit log D102.

**Neither `hoards.csv` is edited.** Both are frozen baselines:
- `research/agent_review_2026-10-07/wave1/T02_hoard_match/hoards.csv` (sha256 e0f92232…d2577ae), the T02 precedent table;
- `research/comparanda/hoards_full/hoards.csv` (sha256 211bef3c…d5eb1), the 204-row catalogue frozen in `PLAN.md` and used unchanged by `PLAN_AMENDMENT_PHASE4_2026-10-12.md`.

Any later run should apply `hoard_errata_2026-12-09_bijovsky2009.csv` on top of these tables. Runs under the frozen plans keep the old values.

Source: G. Bijovsky 2009, "A Burning Testimony: Two Bronze Hoards from the Time of the First Jewish Revolt", *Israel Numismatic Research* 4: 73–81, Pls. 16–17. Drive file `17NQep6wskPk0uq5HV44JZdPpC9mqafjY`; text layer read, catalogue tables and Pl. 16 checked on the page images. Project note: `e25-comparanda-zissu-klein-bijovsky-2026-12-09/` in project files.

## Changes

| Row | Field | Old | Corrected | Basis |
|---|---|---|---|---|
| **H48** (CHRE 7695, Robinson's Arch Hoard A) | `container` (T02); `container` (hoards_full) | `pot` / "cooking pot; bronze juglet" | **none stated**; the pot and juglet become associated finds | p. 74: the 34 coins lay on the floor of vault room L6098 "together with" an intact cooking pot and a bronze juglet with chain. Nothing says the coins were in the pot. |
| **H50** (CHRE 7703, Western Wall shops) | note on `count` | 192 | count left at 192; note "192 CHRE / 193 IAA 82503–82695 / 195 Bijovsky 2009 n. 1" | p. 74 n. 1 breaks the hoard down as 2 + 3 + 153 + 31 + 4 + 2 = 195, and the text also says 195. |
| **H29** (CHRE 8044, Herodium 1969) | `findspot`, `cues` (T02) | `fortress;threshold` / `threshold` | `fortress` / empty | p. 76, after Foerster 1969: 124: 19 Year 4 bronzes "found among the ashes in an entrance room leading to a corridor". No threshold is stated. The hoards_full row (placement `floor_surface`, landmark `none_stated`) already has no threshold and is not changed. |
| **H39** (CHRE 7609, Jewish Quarter pool) | note | none | "12 rebel bronzes in the same small pool are associated finds, not part of the hoard"; count stays 13 | p. 73. |

## Limits
- H29: the row's other source, Ahipaz et al. 2017 pp. 127–129, was not rechecked. If it names a threshold, that would restore the old cue.
- H49 (`setting` = `street` in T02) is also loose: Bijovsky puts Hoard B in L6095, "bounded by" the street and vault room L6032. Not part of this approval, so not corrected here. The hoards_full coding (`structure`, `not_stated`) is already right.
- Source misprints noted, not corrections to project data: the A32–A34 heading says "quarter" for TJC 214 (text and Table 1: "eighth"); n. 6 cites "Plates 14–15" for Pls. 16–17; Pl. 16 shows A34, not the starred A30.

## Effect
- No rating, status or coordinate changes. No score is re-run.
- For any concealment model: H48, H49 and H50 are floor or threshold deposits in buildings burnt in 70 CE. They are emergency or destruction deposits, not planned burials in a cave, cistern or pit. H48 should not be counted as a "coins in a pot" precedent.
