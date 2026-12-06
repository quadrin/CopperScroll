# Detection-rate follow-ups to Sprint 1: results

Plan: [DETECTION_FOLLOWUP_PLAN_v1.md](DETECTION_FOLLOWUP_PLAN_v1.md), sha256 38195d9f…, frozen 2026-12-06T02:39:28Z (`FREEZE.txt`). Run 6 December 2026. No grade, status, coordinate, `ratings.csv` row or frozen hash was changed.

## Result first

1. **Tombs in Jerusalem: the ASI records almost every tomb that Kloner & Zissu 2003 lists, but this is one survey seen twice.** 482 KZ grid points fall on ASI sheets 101/102/105/106. At 150 m, an ASI record coding a tomb is present at 452 of 459 KZ tombs (p_d 0.98, chance-corrected 0.978, 95% 0.962–0.991). Kokhim: 347 of 366 (corrected 0.934, 0.903–0.962). Chance alone gives 0.31 (tomb) and 0.21 (kokhim) at 150 m, so the correction matters little. **But the ASI Jerusalem sheets print the same grid references as KZ** (for example 106/42 "map ref. 17313 12946" = KZ 12946 17313), and the Survey of Jerusalem is Kloner's. These are not independent captures. The numbers are a ceiling for a dedicated survey by the same team, not a detection rate for ordinary out-of-corridor sheets. Sheet 101 (Feldstein et al. with the Survey of Jerusalem) gives the same answer (tomb 41/42, kokhim 33/34) and is not independent either.
2. **Columned porches: 7 of 9 described, and the two misses are famous.** Of 9 hand-verified KZ porch tombs, the ASI codes a porch at 6 (regex) and describes a pillar in the entrance at a seventh (106/42). It says nothing about the porches of **Jason's Tomb** (102/379) or the **Akeldama distyle façade** (102/481). Too few to estimate (p_d 0.78, Jeffreys 0.46–0.95). Even in the author's own survey, a porch can go unmentioned.
3. **E25 qualifiers: still 0 detected, and the data cannot get better from the ASI.** Of the 26 multi-opening ʿAtiqot 41 caves, **21 lie on no online ASI sheet** (Regions IV–VIII and XII–XIV fall between 83/12, 109/5 and the unpublished sheets). Of the 5 on a sheet, 3 match an ASI record only as `possible` (the Khallat ed-Dinnabiya laura record for II/2 and II/3; the four-cave record 109/5/108 for X/51), and 2 (III/3 and III/11, both with pillars) have no ASI cave record at all. No ASI record mentions a second opening or a pillar. With 2 Nikrot Tzurim pairs added (Gibeon press cave, Bitan Aharon cave 2), two-openings p_d = 0/7 (upper bound 0.29); pillar p_d = 0/2 (upper 0.67).
4. **E25's LR_upper is bounded between 1 and about 4, unless the Section B read correction holds.** With the qualifiers' upper detection bounds (best case), q* = 0.26 and LR_upper = 3.9. At the point estimates (0 qualifiers described), q* = 1 and LR_upper = 1. Sprint 1's 11.3 assumed that ASI silence about a qualifier means absence; that assumption is now shown to be unsupported, not just unmeasured. With Section B's read correction (1 of 16 rule hits holds), the best case rises to about 56, but that correction cannot be applied without knowing how many unread caves have unrecorded qualifiers, which is the same unknown.
5. **The Nikrot Tzurim volumes say the E25 qualifiers are common in man-made cave complexes, but give no ASI pairs.** NT 12–11 and NT 15 are Shephelah (Maresha, Beit Guvrin, Kh. Rafa, Kh. Tut) and NT 18 is Hebron hills, Negev and coast. **None of the Shephelah complexes lies on an online ASI sheet.** Among 32 coded complex-level units, 13 have two or more openings (8 stated, 5 probable), 5 have a rock pillar, and 2 have both (the Maresha water-cistern complex, stated; the Beer Rasak columbarium complex, probable). Stables with rows of pillars usually have one opening. This is a rough, publication-selected share, not a per-district rate.
6. **Tomb entries' q* barely moves.** Using the Jerusalem tomb p_d (0.978), E02/E27/E48 go from LR_upper 9.0 to 8.8, E51 from 67 to 66, E56 from 3.7 to 3.6 (q25 full+systematic). Because the p_d is a same-source ceiling, the real correction out of corridor is larger and unknown.

## A. Kloner & Zissu 2003 against ASI 101/102/105/106

- **Units.** 517 grid lines on PDF pp. 80–362 of the bucket OCR, merged to 482 distinct points; all 482 fall in the four sheet rectangles (102: 300; 106: 126; 101: 42; 105: 14). Regex coding: tomb 459, kokhim 366, porch candidate 11.
- **OCR check** (25 random units, seed 20261206, against the page images): 19 grid strips located; 16 exact, 2 off by one digit in the last place (10 m), 1 crop showed the neighbouring line; 6 could not be located automatically. Digit errors are far below the 150 m radius.
- **Porch hand check** ([kz_porch_handcheck.json](outputs/followup/kz_porch_handcheck.json)). 9 kept: Tombs of the Kings, Bene Ḥezir, 106/54 (square column in antis), 106/42 (pillar in the entrance), Akeldama distyle façade, Jason's Tomb (stylos in antis), the Sanhedriyya distyle tomb (102/221), the two-storey façade (102/231), Umm el-ʿAmed (102/162). Rejected 2: the "Cave of Ramban" quarry (two pillars inside), and a regex hit inside a run-on word. **Exploratory:** Nicanor's tomb (102/293) describes *distylos in antis* only in Latin and was missed by the frozen Hebrew regex; adding it gives porch 8/10.
- **Estimates at 150 m** ([kz_detection_estimates.csv](outputs/followup/kz_detection_estimates.csv); all pairs in [kz_asi_pairs.csv](outputs/followup/kz_asi_pairs.csv)):

| Feature | Scope | n | ASI feature within 150 m | p_obs | p_chance | p_d corrected (95%) |
|---|---|---|---|---|---|---|
| tomb | 101 | 42 | 41 | 0.976 | 0.27 | 0.967 (0.90–1.0) |
| tomb | Kloner 102+105+106 | 417 | 411 | 0.986 | 0.32 | 0.979 (0.96–0.99) |
| tomb | pooled | 459 | 452 | 0.985 | 0.31 | **0.978 (0.962–0.991)** |
| kokhim | 101 | 34 | 33 | 0.971 | 0.18 | 0.964 (0.89–1.0) |
| kokhim | pooled | 366 | 347 | 0.948 | 0.21 | **0.934 (0.903–0.962)** |
| porch (porch atom) | pooled | 9 | 6 | 0.667 | 0.01 | 0.66 (0.32–0.89); too few |
| porch (porch or pillar atom) | pooled | 9 | 7 | 0.778 | 0.06 | 0.77 (0.41–1.0); too few |
| any ASI record | pooled | 482 | 475 | 0.985 | 0.44 | 0.974 |

At 75 m: tomb 0.917, kokhim 0.877. At 300 m chance rises to 0.64 (tomb) and the corrected values stay above 0.97.

## B. Caves

- **B1, ʿAtiqot 41** ([cave_handmatch.csv](outputs/followup/cave_handmatch.csv)). Above, point 3. The 2 secondary pillar caves (IV/11, VI/46) are on no sheet.
- **B2, Nikrot Tzurim** ([nt_units.csv](outputs/followup/nt_units.csv)). OCR: tesseract 5, heb+eng, 300 dpi, all 434 pages (NT 18: 128; NT 12–11: 115; NT 15: 191). **Deviation from the plan, disclosed:** units were coded at the level of a complex or article (not every cave), from OCR keyword windows for openings, pillars and periods plus targeted reading; plans and sections were **not** read on the page images for units the text leaves silent (they are `m`). Openings that the text describes as internal (between halls or into a cistern) were not counted. The Iron Age burial-cave list (NT 12–11 pp. 11–17) and the two survey lists (Kh. Rafa cave-opening survey; Beit Guvrin bell caves) were counted, not coded. Treat B2 as exploratory.
- **On-sheet NT pairs:** Bir el-Hasuta = 104/67 (`same`; one entrance; the ASI names the karst tunnel), Ein Yaron (104, not detected; one entrance), Gibeon press cave (101/55 tell aggregate, `possible`; two ceiling openings, not mentioned), Bitan Aharon cave 2 = 56/20 Kh. Esh-Sharaf (`same` at complex level; the ASI lists only the burial caves), Naḥal Yahel caves (146, not detected).
- **Base-rate route B3.4 is not computable:** the ʿAtiqot 41 preface gives counts (478 caves surveyed; ~165 with ancient human presence) but no surveyed area. As a share: 26 of 349 coded ʿAtiqot 41 caves have two or more openings (7.4%), 8 have a pillar, 6 have both (1.7%).

## B3. E25 bounds ([e25_bounds.csv](outputs/followup/e25_bounds.csv); columns there: point = q*, lo = p_joint, hi = LR_upper)

| Case | p_joint | q* (q25 = 0.0338) | LR_upper | with q/16 read correction: LR_upper |
|---|---|---|---|---|
| Sprint 1 rule (cave p_d 0.37 only) | 0.37 | 0.089 | 11.3 | 175 |
| Joint, point estimates (0/7, 0/2) | 0 | 1 | 1 | 1 |
| Joint, upper ends (0.46 × 0.38 × 0.67) | 0.116 | 0.256 | **3.9** | 56 |
| Cave point × qualifier upper ends | 0.094 | 0.307 | 3.3 | 45 |

## What this rules out, and what it opens

- **Rules out** carrying any qualifier-specific weight for E25 from ASI silence; and rules out using Jerusalem tomb detection (≈0.98) as a general ASI tomb p_d.
- **Rules out** the ASI as a route to a better qualifier p_d in the cave corridor: 21 of 26 multi-opening caves are on no online sheet, and the Shephelah complexes are off-sheet too.
- **Opens:** (a) the porch misses (Jason's Tomb, Akeldama) show description-stage loss even with a shared author, so a porch silence factor near 0.2–0.3 is the most the data allow. (b) A real independent tomb test needs a tomb catalogue *not* derived from the Survey of Jerusalem, matched to an out-of-corridor sheet, e.g. Avni, Dahari & Kloner 2008 (Bet Guvrin, IAA Reports 36; held in the bucket under `pdf/Avni-Dahari-Kloner-2008-…`) against the ASI sheet that covers Bet Guvrin, if one is online (none found here), or Zissu's rural tomb lists against sheets 104/105.
- **Single test that would break the E25 tie:** the printed ASI volume or IAA file for the sheet east of 83/12, which is not in the 4 Dec online snapshot (Regions IV–VIII lie there). If that sheet records the Qumran-cliff caves by number, the 21 off-sheet multi-opening caves become pairs and the qualifier p_d becomes estimable (21 pairs would give a ±0.2 interval).

## Files

`DETECTION_FOLLOWUP_PLAN_v1.md`, this file, `scripts/followup/{kz_units.py, kz_match.py, e25_bounds.py}`, `outputs/followup/{kz_units.csv, kz_asi_pairs.csv, kz_detection_estimates.csv, kz_porch_handcheck.json, cave_handmatch.csv, nt_units.csv, e25_bounds.csv, tomb_qstar_sensitivity.csv}`. Ids, codes and counts only; no ASI, KZ or NT text.
