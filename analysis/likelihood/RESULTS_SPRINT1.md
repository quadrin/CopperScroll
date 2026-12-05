# Likelihood framework, Sprint 1 results (5 December 2026)

Plan: [LIKELIHOOD_PLAN_v1.md](LIKELIHOOD_PLAN_v1.md) (sha256 3e8187e7…, frozen 00:31:21Z) and [Amendment 1](LIKELIHOOD_PLAN_v1_AMENDMENT_1.md) (ceedddb9…, 00:37:54Z). Predictions: [PREDICTIONS_v1.md](PREDICTIONS_v1.md) (8dbf71ae…, 00:41:07Z). Hashes in [FREEZE.txt](FREEZE.txt). No rating, status, coordinate or atlas value is changed. Nothing here is a probability that an entry is at a place.

## Result first

1. **ASI silence about a miqveh is almost uninformative.** At 155 Adler 2011 bath sites on online ASI sheets, the ASI has a record within 300 m at 128 (83%) but names a ritual bath at only 21: p_d = 0.14 (95% 0.09–0.20). Silence multiplies the likelihood that a bath is present by 0.86. This is an upper bound on p_d, because some Adler rows come from ASI volumes.
2. **ASI records about a third of the caves that a dedicated cave survey finds.** For 117 ʿAtiqot 41 caves, p_d = 0.37 (0.28–0.46) at 300 m. It is very sensitive to position (0.08 at 150 m, 0.63 at 600 m), so much of the "miss" is point mismatch between the two surveys.
3. **The ASI almost never records the qualifiers that make E25 specific.** Two openings: 0 of 5 detected. Pillar: 0 of 2. Too few pairs to estimate, but the upper bounds (0.38 and 0.67) already say that ASI silence about a second opening or a pillar means little.
4. **Most codable entries match a random district by chance.** On out-of-corridor sheets surveyed fully or systematically, a random 2.5 km district holds an ASI record matching the entry's codable clauses for 23 of 35 codable entries more often than not. Cistern entries match 86% of districts, tomb entries 72%, cave entries 62% (91% after the detection correction), pool entries 60%. 26 entries have no ASI-codable landmark at all.
5. **The real scroll is not more specific than chance recombinations of itself.** Its mean false-match rate (0.52) sits inside the distribution from 1,000 shuffles of its own clause atoms (0.48–0.54; 18% of shuffles at or above it). Synthetic scrolls built from Mishnah phrases match even more (30.5 of 35 entries at q ≥ 0.5), because Mishnah landmark nouns almost never carry codable qualifiers.
6. **Only a few multi-clause sets are rare:** E51 (tomb + porch + pillar) 0.015, E03 (cistern + porch) 0.026, E25 (cave + pillar + two openings) 0.034, E58 (spring + mouth) 0.048, E55 (twin pools) 0.069, E02/E27/E48 (tomb + monument) 0.11.
7. **Of the 18 F2 rows, 6 sit at chance on their codable clauses.** E11 Tell es-Sultan, E16 Hyrcania, E26 cave X/35 (Cave 13), E29 Hyrcania and E29 Jericho palaces have LR_upper below 3, or a look-elsewhere p above 0.5, or both. Their F2 must then rest on relations the ASI cannot code. The highest LR_upper values are for E25 (11.2–11.5), E55 Bethesda (10.4) and E27/E48 (8.0). The E25 value is not trustworthy, because the qualifier detection it assumes is not supported (point 3).
8. **A double-entrance miqveh separates the corridor from elsewhere, but not one corridor district from another.** At 2.5 km, a random out-of-corridor district has a listed double or divided-entrance bath 1.1% of the time. A corridor district has one 23% of the time. So for the E25 Ḥorvat Geres branch, the clause carries LR ≈ 90 against an out-of-corridor background but at most ≈ 4.4 against a corridor background.
9. **Value of information.** The top items are Zissu 2001 *MYS* 10 (Kh. Samiya tomb positions), Hamilton 1935 (date of Gobat basin v, Re'em's W) and Avni & Zissu (Tombs of the Prophets date), then Reich 2013. **Dagan 1992 ranks last but one:** only 5.6% of ASI cave records cite a figure, and the printed text is the online text, so the print is unlikely to give 98/157's facing. The IAA archive file or a site visit would settle it.

## 1. Step 2: detection probability for `m`

Outputs: [`outputs/detection_pairs.csv`](outputs/detection_pairs.csv) (every pair at 150/300/600 m), [`detection_estimates.csv`](outputs/detection_estimates.csv), [`detection_logit.csv`](outputs/detection_logit.csv), [`detection_unmatched.csv`](outputs/detection_unmatched.csv), [`negative_observations.csv`](outputs/negative_observations.csv). Script: `scripts/step2_detection.py`, `scripts/step2_logit.py`.

**Coding check.** All 153 sheets were coded with the Section B functions, copied unchanged. The copy reproduces `asi_records_coded.csv` exactly for all 18,127 out-of-corridor records (0 mismatches). The 12 corridor sheets classify as full 4, systematic 4, partial 2 and unknown 2.

**Pairs at 300 m (or by crosswalk identity): 313.**

| Feature | Reference source | Class | n | ASI record present | Feature named | p_d (95%) | Status | Pairs needed for ±0.10 |
|---|---|---|---|---|---|---|---|---|
| miqveh | Adler 2011 | full | 53 | 48 | 9 | 0.17 (0.09–0.29) | estimate | 55 |
| miqveh | Adler 2011 | systematic | 80 | 60 | 11 | 0.14 (0.08–0.23) | estimate | 46 |
| miqveh | Adler 2011 | partial | 13 | 12 | 1 | 0.08 (0.01–0.31) | estimate (n ≥ 10) | 28 |
| miqveh | Adler 2011 | unknown | 9 | 8 | 0 | 0 (0–0.24) | too few | 97 |
| miqveh | all | pooled | 155 | 128 | 21 | **0.14 (0.09–0.20)** | estimate | — |
| cave | ʿAtiqot 41 (+2 HA-ESI, 1 Shivtiel) | full | 70 | 20 | 19 | 0.27 (0.18–0.38) | estimate | 76 |
| cave | same | unknown | 48 | 27 | 24 | 0.50 (0.36–0.64) | estimate | 97 |
| cave | all | pooled | 120 | 48 | 44 | **0.37 (0.28–0.46)** | estimate | — |
| columned porch | Hachlili 2005 + Kloner & Zissu 2003 (ASI 102 crosswalk) | full | 8 | 8 | 6 | 0.75 (0.41–0.94) | too few | 73 |
| kokhim | same | full | 7 | 7 | 6 | 0.86 (0.50–0.98) | too few | 48 |
| rock-cut tomb | HA-ESI | full/systematic | 8 | 7 | 7 | 0.88 (0.55–0.99) | too few | 43 |
| cistern | HA-ESI | full/systematic | 8 | 7 | 4 | 0.50 (0.20–0.80) | too few | 97 |
| two openings | ʿAtiqot 41 | full/unknown | 5 | 2 | 0 | 0 (0–0.38) | too few | 97 |
| pillar | ʿAtiqot 41 | full | 2 | 0 | 0 | 0 (0–0.67) | too few | 97 |

"Pairs needed" is the total for a 95% half-width of 0.10 at the observed rate (at 0.5 when k is 0 or n).

- **Intensity effect.** Logistic model on the five cells with n ≥ 10 (n = 264): the likelihood-ratio test for intensity class gives χ² = 7.3, df 3, p = 0.064. The only clear coefficient is caves on `unknown`-class sheets (odds ratio 2.7). But the cave pairs come from two sheets only (83/12 Wadi el-Makokh, "full", 69 pairs; 109/5 Kalia, "unknown", 47), so the class effect cannot be separated from the sheet. The intensity class does not predict detection in these data.
- **Two stages.** The miss is mostly at the description stage for miqvaʾot (site found 83%, bath named in 16% of found sites) and at the location stage for caves (site found 40%; cave named in 92% of found sites).
- **Not available.** The Ben-Shlomo 2017 and Tal 2019 units (Tel Hebron, Bad el-Banat, Kh. Shumeila) lie on no online ASI sheet, so they give 0 pairs (Amendment 1). Name matching found no unique ASI record for the 4 out-of-corridor Hachlili kokhim units or the 12 Shivtiel units. So there are 0 out-of-corridor tomb pairs.
- **Biases.** Adler rows taken from ASI volumes push miqveh p_d up, so 0.14 is an upper bound. The porch and kokhim pairs are famous Jerusalem tombs on one sheet (102), so they overstate detection for ordinary tombs.
- **What would raise n.** For tombs: the Kloner & Zissu 2003 catalogue, with its five-digit grids, against ASI sheets 101/102/105/106. That gives several hundred kokhim pairs. For openings and pillars: the 26 ʿAtiqot 41 caves with two or more openings, matched by hand rather than by radius.
- **Negative observations.** Eight are listed: the Gobat School excavation (Kagan 2013), Warren's Single/Double Gate passage probe in 1867–68, the 1960 Kidron clearances under K1 and in the Zechariah forecourt, Allegro's 1960 detectors, the 1964–66 Herodium dig, the 1946 Deir Hajla licence and the 1968 Zedekiah's Cave search. None of them estimates ASI detection. Only the two 1960 Kidron clearances are REACHED at bedrock, and even those fail the datum and finds-register gates.

**What this does to `m ≠ no`.** The rule is now quantified for two classes. ASI silence about a miqveh multiplies the likelihood by 0.86 (0.80–0.91). ASI silence about a cave at a known point multiplies it by 0.63 (0.55–0.72). For openings, pillars, facing and porches outside famous tombs, no factor below about 0.6 is supported.

## 2. Step 4: look-elsewhere calibration

Primary (Amendment 1): out-of-corridor records and land only, in [`outputs/a1_out_of_corridor/`](outputs/a1_out_of_corridor/). The v1 run on all 153 sheets is in [`outputs/v1_all_sheets/`](outputs/v1_all_sheets/). The two agree to within a few points everywhere. Scripts: `scripts/step4_lookelsewhere.py` (`SCOPE=out` for A1), `scripts/mishnah_phrases.py`, `scripts/step4_miqveh_table.py`.

**Clause sets.** The six Section B sets are used as written. The other entries take atoms from their lexicon terms by the plan's fixed map. 35 entries are codable. 26 are not: E01, E05, E12, E12a, E17, E20, E21, E23, E28, E31–E42, E44, E49, E50, E52, E59. Their landmarks (conduits, corners, steps, courts, towers, dovecotes, "the cleft", etc.) have no ASI-codable word in the Section B rules. Table: [`entry_clause_sets_background.csv`](outputs/a1_out_of_corridor/entry_clause_sets_background.csv) (q at R = 1, 2.5 and 5 km, by class, the Poisson value and a window-dated variant).

**False-match rate per entry type** (random 2.5 km district on full + systematic out-of-corridor land; [`false_match_by_entry_type.csv`](outputs/a1_out_of_corridor/false_match_by_entry_type.csv)):

| Type | Real entries | Real mean q | Synthetic (Mishnah) q | Synthetic 95% over scrolls | Detection-corrected q* |
|---|---|---|---|---|---|
| cistern | 12 | 0.76 | 0.86 | 0.86–0.86 | n/a (p_d not estimable) |
| tomb | 9 | 0.39 | 0.65 | 0.56–0.72 | n/a |
| pool (incl. E11/E60) | 7 | 0.50 | 0.60 | 0.60–0.60 | n/a |
| cave | 4 | 0.47 | 0.61 | 0.50–0.62 | 0.91 |
| spring | 2 | 0.11 | 0.44 | 0.44–0.44 | n/a |
| miqveh | 1 (E04) | 0.036 | 0.034 | 0.007–0.036 | 0.23 |

- **Miqveh against the compilations** ([`miqveh_table_background.csv`](outputs/a1_out_of_corridor/miqveh_table_background.csv); Adler 850 + 11 Ben-Shlomo/Tal units). Any listed bath within 2.5 km: 0.145 out of corridor and 0.48 in corridor. A double or divided entrance: **0.011 out of corridor and 0.228 in corridor** (0.035 and 0.50 at 5 km). The compilation and the detection-corrected ASI agree within a factor of 2 for "any miqveh" out of corridor (0.145 vs 0.23).
- **Shuffled entries** ([`null1_shuffled_entries.csv`](outputs/a1_out_of_corridor/null1_shuffled_entries.csv)): the real mean is 0.521; the shuffles give 0.507 (95% 0.482–0.537); 17.7% are at or above the real mean. By type, real cistern entries are less specific than shuffles (3.5% of shuffles at or above), and real tomb entries more specific (95.6% at or above), because E02, E27, E48, E51 and E56 carry qualifiers.
- **Synthetic scrolls** ([`null2_synthetic_scrolls.csv`](outputs/a1_out_of_corridor/null2_synthetic_scrolls.csv), [`null2_synthetic_entries.csv`](outputs/a1_out_of_corridor/null2_synthetic_entries.csv)): 398 landmark phrases in 63 tractates (cistern 140, miqveh 76, tomb 65, spring 59, cave 55, pool 3). Only 15 carry a codable qualifier, so synthetic entries are nearly all bare nouns. Each synthetic scroll has 30.5 entries with q ≥ 0.5 (95% 28.5–32), against 23 for the real scroll. **Limit:** the Mishnah is a legal corpus and rarely describes a place with relations. A topographic corpus (Josephus, Temple Scroll, Eusebius's Onomasticon) would give harder synthetic entries. That belongs in Sprint 2's generator test.

**Where the F2 candidates sit** ([`candidates_vs_background.csv`](outputs/a1_out_of_corridor/candidates_vs_background.csv)). LR_upper = 1/q*: the most that a match on the codable clauses can be worth against a random district of the same survey class. p_LE uses N = the number of candidate rows for the entry.

| Row | Codable clauses | q (2.5 km) | q* | LR_upper | N | p_LE |
|---|---|---|---|---|---|---|
| E25 el_masiya, horvat_geres_miqveh | cave + pillar + two openings | 0.033 | 0.087 | 11.5 | 4 | 0.31 |
| E25 kh_qumran, abu_saraj_iv17 (no point; pooled) | same | 0.034 | 0.089 | 11.2 | 4 | 0.31 |
| E55 jer_bethesda | pool + twin pools | 0.096 | 0.096 | 10.4 | 1 | 0.10 |
| E27 jer_tombs_kings; E48 jer_kidron_mon | tomb + monument | 0.125 | 0.125 | 8.0 | 3; 1 | 0.33; 0.13 |
| E29 jericho_palaces | pool | 0.324 | 0.324 | 3.1 | 4 | 0.79 |
| E11 tell_es_sultan | (pool or cistern) + tomb | 0.524 | 0.524 | 1.9 | 1 | 0.52 |
| E26 x35_cave13 | cave | 0.344 | 0.570 | 1.75 | 2 | 0.82 |
| E16 hyrcania; E29 hyrcania | pool | 0.587 | 0.587 | 1.7 | 2; 4 | 0.83; 0.97 |
| E12, E12a (2), E21, E49, E59 | not codable | — | — | — | — | — |

- q* corrects only for detection of the feature atom (cave, miqveh). The tomb, pool and cistern rows are uncorrected because no p_d is estimable for them. If the ASI under-records them as it does caves, their real background is higher and their LR_upper lower.
- **E25 caution.** The 0.087 counts rule hits, and Section B found that only 1 of 16 out-of-corridor E25 rule hits holds on reading (which would lower q). But the ASI almost never records openings or pillars (Step 2, which would raise q). The two biases pull in opposite directions by unknown amounts. Read LR_upper 11 as "not measured", not as "about 11".
- **Look-elsewhere.** Every p_LE is a lower bound. N counts only the rows kept in `ratings.csv`, not every place the project and earlier scholars looked at.

## 3. Step 7: value of information

[`outputs/voi_ranking.csv`](outputs/voi_ranking.csv). Every input and its basis is in [`outputs/voi_inputs.csv`](outputs/voi_inputs.csv). Score = P(settle) × expected |Δ log10 LR| (bans).

| Rank | Item | Expected shift (bans) | P(settle) | Score | Score if uninformed p = 0.25 / 0.75 |
|---|---|---|---|---|---|
| 1 | Zissu 2001 *MYS* 10 (Kh. Samiya; E11/E60) | 0.95 | 0.5* | 0.48 | 0.24 / 0.71 |
| 2 | Hamilton 1935 (E10: date of basin v, Re'em's W) | 0.94 | 0.5* | 0.47 | 0.24 / 0.71 |
| 3 | Avni & Zissu 1999/2016 (E53 gallery tomb date; proposed row only) | 0.81 | 0.5* | 0.41 | 0.20 / 0.61 |
| 4 | Reich 2013 (E25 miqveh branch, facing) | 0.35 | 0.83 | 0.29 | 0.31 / 0.27 |
| 5 | Reich 1990 (redundant with Reich 2013) | 0.35 | 0.83 | 0.29 | 0.31 / 0.27 |
| 6 | Conder 1875 (E05/E03 Mount Zion baths' date basis) | 0.40 | 0.5* | 0.20 | 0.10 / 0.30 |
| 7 | Amit 1994 *MYS* 3 (out-of-corridor two-opening baths) | 0.18 | 0.5* | 0.09 | 0.03 / 0.19 |
| 8= | Schultz 2004 (Zion scarp digs; coverage) | 0.15 | 0.5* | 0.075 | 0.02 / 0.17 |
| 8= | Corbo 1989 pp. 29–30 (Herodium 1964–66 dig; coverage) | 0.15 | 0.5* | 0.075 | 0.02 / 0.17 |
| 10 | Dagan 1992 print (98/157 facing) | 0.09 | 0.056 | 0.005 | same |
| 11 | Gibson & Lewis 2019 (base rate only; no entry row) | 0 | — | 0 | 0 |

\* uninformed. Rank agreement under the sensitivity runs: Kendall's τ = 0.77 (uninformed at 0.25), 0.93 (uninformed at 0.75), 0.93 (exclusion cap at 2 bans).

The top three are date and exclusion questions. A date outside the window ends a branch, so their expected shifts are large. They are tied within noise, and their order depends on the uninformed P(settle). Reich 2013 is the most robust item, because its P(settle) is informed. Amit 1994 is the cheapest, because it is probably online in the Daat/JSRS archive. Dagan's print is a poor buy for the 98/157 question.

## 4. Pre-registered predictions

[PREDICTIONS_v1.md](PREDICTIONS_v1.md): 18 yes/no predictions with probabilities and baselines, frozen at 00:41:07Z, before any listed source arrived. They cover Dagan 1992 (P01–P04), Reich (P05–P08), Zissu *MYS* 10 (P09–P11), Corbo pp. 29–30 (P12–P14), Amit (P15), Hamilton (P16), Avni & Zissu (P17) and Conder (P18). They are scored by Brier score against their own baseline column.

## 5. Disagreements with adopted grades (for Alex's review; nothing applied)

[`outputs/a1_out_of_corridor/disagreements.csv`](outputs/a1_out_of_corridor/disagreements.csv).

| Row | Grade | Number | Rule | Test that would decide |
|---|---|---|---|---|
| E11 tell_es_sultan | F2, U not unique | LR_upper 1.9; p_LE 0.52 | 6.1, 6.2 | Code the non-ASI relation that makes it F2 (pool and tomb in the stated relation) and measure that relation's frequency in the Jericho cemetery report (Hachlili & Killebrew 1999) |
| E16 hyrcania | F2 | LR_upper 1.7; p_LE 0.83 | 6.1, 6.2 | As above, for the conduit relation of the pool |
| E26 x35_cave13 | F2, D3, U untested | LR_upper 1.75; p_LE 0.82; q* 0.57 | 6.1, 6.2, 6.3 | Count ʿAtiqot 41 caves within 2.5 km that meet the same described relations; U "untested" understates a background where 57% of districts have a cave |
| E29 jericho_palaces | F2 | p_LE 0.79 | 6.2 | As E16 |
| E29 hyrcania | F2 | LR_upper 1.7; p_LE 0.97 | 6.1, 6.2 | As E16 |
| E07 jer_temple | F1 D2 | basis text cites "no cave … is reported" | 6.4 | None needed if the sentence stays descriptive. Cave p_d upper bound is 0.46, so the silence carries a factor of at least 0.55 |
| E30 tell_el_qos (×2) | Fu Du | "no building, bath room or cave is reported" | 6.4 | Already open (u), as A1 requires. Listed only because the rule matched |
| E12, E12a (×2), E21, E49, E59 | F2 | not ASI-codable | — | Sprint 3 needs a non-ASI inventory for corners, conduits and drains |

No row falls under rule 6.3's other branch ("not unique" with q* < 0.05).

## 6. What this rules out, and what it opens

- **Rules out** using ASI silence as evidence against a miqveh, an opening, a pillar or a facing. It also rules out reading a bare-noun match (cistern, cave, tomb, pool) as support at district scale. Those clauses match most districts by chance.
- **Opens:**
  - Ranking entries by how specific their codable clauses are. E51, E03, E25, E58, E55, E02/E27/E48 and E56 are the entries where a ground match could carry weight. A Sprint 2 generator test should ask whether a real inventory would produce this mix of bare and qualified entries.
  - Using the double-entrance miqveh concentration: corridor 23% vs elsewhere 1.1% of districts. It is a regional signal, not a site signal.
- **Next single tests:**
  1. Kloner & Zissu 2003 grids against ASI 101/102/105/106, for a real tomb, kokhim and porch p_d. It is held, and it unlocks the tomb rows' q*.
  2. Hand-match the 26 multi-opening ʿAtiqot 41 caves to ASI records, for the qualifier p_d that the E25 LR needs.
  3. Check whether Adler lists the Ḥorvat Geres bath. Adler has 5 baths within 2.5 km of the candidate point and codes none as double-entrance.

## Files

```
analysis/likelihood/
  LIKELIHOOD_PLAN_v1.md, LIKELIHOOD_PLAN_v1_AMENDMENT_1.md, PREDICTIONS_v1.md, FREEZE.txt, RESULTS_SPRINT1.md
  scripts/   asi_common.py, asi_rules.py (Section B rules, unchanged), code_all_asi.py, step2_detection.py, step2_logit.py,
             mishnah_phrases.py, step4_lookelsewhere.py, step4_miqveh_table.py, step7_voi.py
  outputs/   ids, codes, counts and rates only; no ASI, Adler or Mishnah text
```

Run order: `code_all_asi.py` → `step2_detection.py` → `step2_logit.py` → `mishnah_phrases.py` → `step4_lookelsewhere.py` (and `SCOPE=out`) → `step4_miqveh_table.py` → `step7_voi.py`. Inputs are read from `/mnt/project-files/base-rate/` (set `BASE_RATE`), the Natural Earth land file (`NE_LAND`) and the Sefaria Mishnah export (`MISHNAH_DIR`).
