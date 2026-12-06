# Likelihood framework, Sprint 2 follow-up (a): Judaean documentary baseline for G1 — frozen plan v3a

Drafted 2026-12-06 in the thread "Check generator readings on Puech plates". Approved by Alex 2026-12-06 02:45Z with one change (Elephantine as a separate sensitivity stratum, §2.2), which is made here. **Status: frozen, not run.** The freeze is its SHA-256 and UTC time written to `analysis/likelihood/FREEZE.txt`, with this file committed alone on a branch before any extraction or script runs. No adopted rating, status, coordinate or existing frozen hash is changed by this plan.

Scope: G1a (roundness), G1b (myriads) and G1d (typological numbers) of LIKELIHOOD_PLAN_v2 §2.3, re-run with a documentary comparison class drawn from Judaea and its neighbours in Semitic scripts, in place of the Athenian-led Class A. Nothing else in v2 changes. Code goes in `analysis/likelihood/scripts/s3a_*.py`; outputs go in `analysis/likelihood/outputs/sprint2_followup_a/`.

## 0. Exposure disclosure

- I know every Sprint 2 G1 result (RESULTS_SPRINT2.md): roundness 14 of 35, 0 myriads of 42, typological share 8 of 41, log10 BF(a:b) 7.44, (a:c) 0.92, ŵ 0.14; the Class A and Class B beta parameters; the post-hoc capped figure of 2.4.
- I know the plate result of 2026-12-06 (§1.2 below): E45 = 12, E53 = 40, E57 = 60. By hand, adding these to the primary list gives roundness 16 of 38 and typological share 10 of 44. I have not computed any BF with them.
- I have **not** looked at any amount in the Idumean ostraca (TAO 1–4), DJD II, the Herodium ostraca or the Qumran ostraca for this purpose. I do not know their roundness, myriad or typological rates.
- Class A already contains one Judaean document: G_eleph, the Elephantine collection list for the temple of YHW (TAD C3.15). Its amounts are known from T08.

## 1. Scroll amounts

### 1.1 Lists

- **L-S2:** the Sprint 2 primary list exactly as run (`amount_list('primary')` in `s2_generator.py`). This is the regression list.
- **L-plate (new primary):** L-S2 plus E45 X 4 = 12, E53 XI 8 = 40, E57 XII 5 = 60, all ככ, weight amounts. These were dropped in Sprint 2 under v2 §1.2 because no source gave T08's 11, 41 and 61. On 2026-12-06 all three were read on the Puech 2006 plates and index (see the session note of that date). Puech, Lefkovits 2000 and SQE (with digits reversed) agree on 12, 40 and 60. Milik's DJD III drawing gives 11 at X 4, so X 4 also runs as **L-plate-Milik** (11 in place of 12).
- **B1, B2, B3:** as v2 §1.2, applied on top of L-plate.

### 1.2 How the lists are built

Alex approved the plate corrections on 2026-12-06 02:45Z. T08 `data/scroll_amounts.csv` now has E45 = 12, E53 = 40 and E57 = 60 (variant `Milik 1962: 11` on E45), in a commit separate from this plan. So:

- **L-plate** = `amount_list('primary')` run on the corrected file.
- **L-S2** = L-plate with E45, E53 and E57 removed. This is exactly the Sprint 2 primary list, because Sprint 2 dropped those three.
- **L-plate-Milik** = L-plate with E45 set to 11.

## 2. Comparison classes

### 2.1 Class AJ (new primary documentary class)

Documentary texts (accounts, lists, receipts, deeds and letters with sums) written in Aramaic, Hebrew or Nabataean, from Judaea, Idumaea and the Judaean Desert, 4th c. BCE to 135 CE. The Elephantine list (5th c. BCE, Egypt) is held as a separate sensitivity stratum only.

Held, in priority order (paths under `gs://copper-scroll-cog-1030/`; text layers present for TAO and DJD II, checked from the bucket manifests):

| Code | Source | Bucket path | What it gives |
|---|---|---|---|
| AJ_idum | Porten & Yardeni, *Textbook of Aramaic Ostraca from Idumea* 1–4 (2014–2020) | `pdf/Porten-Yardeni-2014-TAO-1-ec4f7b27/`, `…-2016-TAO-2-509bdef0/`, `…-2018-TAO-3-93f0a551/`, `…-2020-TAO-4-b280c80d/` | c. 4th c. BCE commodity and silver accounts in Aramaic numeral signs, the sign system 3Q15 derives from |
| AJ_mur | Benoit, Milik & de Vaux, DJD II (1961) | `pdf/DJD-II-Benoit-Milik-de-Vaux-1961-Les-Grottes-de-Murabba-t-3437716d/` | Hebrew and Aramaic deeds and accounts (Mur 8–10, 18–30 and others), 1st–2nd c. CE |
| AJ_herod | Porat 2023, Legal ostraca from Herodium | `bibliographies/pdfs/Roi Porat/Porat 2023 – Legal Ostraca from Herodium.pdf` | 1st c. CE ostraca with sums |
| AJ_qum | Cross & Eshel 1997, Ostraca from Khirbet Qumran (IEJ 47) | Drive (catalogue row, read F2) | KhQ1 deed of gift and KhQ2 list |
| AJ_eleph | G_eleph from T08, unchanged | T08 `data/greek_amounts.csv` / handcoded | Already coded. **Sensitivity stratum only** (§2.2) |

Not held, named for acquisition (each would add documents of the right period and script; none is needed for the first run):

- Lewis 1989, *The Documents from the Bar Kokhba Period in the Cave of Letters: Greek Papyri*, and Yadin, Greenfield, Yardeni & Levine 2002, *… Hebrew, Aramaic and Nabatean-Aramaic Papyri* (JDS 2 and 3). Library or Israel Exploration Society. Gives the Babatha and Salome Komaise archives: Nabataean and Aramaic deeds with silver sums.
- Cotton & Yardeni 1997, DJD XXVII. Gives the Naḥal Ḥever and "Seiyal" documents.
- Yadin & Naveh 1989, *Masada I: The Aramaic and Hebrew Ostraca and Jar Inscriptions*. Gives the Masada lists and tags.
- Pfann et al. 2000, DJD XXXVI (4Q350–4Q361 accounts). Gives the only Qumran-library accounts.

### 2.2 Classes used in the run

- **AJ** = AJ_idum + AJ_mur + AJ_herod + AJ_qum (primary documentary class: Judaea, Idumaea and the Judaean Desert only).
- **AJ+E** = AJ + AJ_eleph. Elephantine is 5th-c. BCE Egypt, so it is a separate sensitivity stratum and never enters the primary class. Its own rates are also reported alone (stratum E), with its document count, so its pull on AJ+E can be seen.
- **A** = v2 Class A unchanged (Athenian + G_eleph). Run only for the regression and the 2×2 below.
- **A∪AJ** = sensitivity.
- **B** = v2 Class B unchanged (L_kelim, B_admin, L_bibchr). B_sens adds L_kanz as in v2. Class B is not changed, so that only one factor moves.

## 3. Coding rules for AJ (fixed now)

1. **Amount.** Any numeral in a documentary text that gives a quantity of silver, gold, coin, weight, or a commodity measure. Dates, regnal years, line numbers, ages, and numbers inside personal names are excluded.
2. **Unit groups.** `money` (sheqel, sela, zuz, denarius, drachma, tetradrachm, ma'ah, mina, talent, karsh, gerah, ʿšrt), `commodity` (kor, seah, qab, log, ardab, and Aramaic measure signs), `count` (heads, jars, items). **Primary = money + weight**, because the scroll's G1 amounts are weight amounts. Commodity and count run as sensitivity branches AJ-com and AJ-all.
3. **Lead value and sub-units.** T08 `scripts/analysis.py` rules, copied unchanged: the lead value is the number in the largest unit; a remainder in a smaller unit sets `has_subunit`.
4. **Exclusions.** Restored, partial or editor-supplied numerals are excluded (T08 rule). A numeral is excluded if the edition marks any of its signs as uncertain.
5. **Notation.** Each amount is coded `sign` (numeral signs) or `word` (spelled out). This is needed for §4.4.
6. **Document unit.** One ostracon, papyrus or tablet is one document. For the document-level beta fit (v2 `beta_params`, `min_n = 5`), documents with fewer than 5 qualifying amounts are pooled into **dossiers**: TAO by volume and the editors' text type (e.g. "commodity account", "list of names with quantities"); DJD II by the editors' archive or find-spot group. The pooling key is written before extraction and listed in `aj_dossiers.csv`.
7. **Extraction.** Numerals are found in the text layer by script, and **every** coded amount is then checked against the printed page image (edition transcription and translation), with page and text number recorded. Text-layer values are never used without the page check.
8. **Second pass.** A random 20% of documents (seed 20261206) are coded a second time from the page images without sight of the first pass. Agreement on value and inclusion is reported. If agreement on inclusion is below 0.90, the full corpus is re-checked before any statistic is computed.

## 4. Statistics, branches and decision rules

### 4.1 Statistics

G1a, G1b and G1d exactly as v2 §2.3, with v2's `is_round`, `ge10`, `TYPO` set {7, 12, 40, 70, 700, 7000, 12000, 70000}, beta-binomial document-level method of moments, Jeffreys fallback, Monte Carlo with `NMC` and seed as in `s2_generator.py`.

### 4.2 Runs

| Run | Scroll list | Documentary class | Purpose |
|---|---|---|---|
| R0 | L-S2 | A | Regression: must reproduce 7.441 / 0.922 / 6.519 to 2 decimals, else stop |
| R1 | L-plate | A | Effect of the plate readings alone |
| R2 | L-S2 | AJ | Effect of the baseline alone |
| **R3** | **L-plate** | **AJ** | **Primary** |
| R4 | L-plate | A∪AJ | Sensitivity |
| R4e | L-plate | AJ+E | Elephantine stratum added (sensitivity) |
| R5 | L-plate | AJ, Class B capped to AJ concentration | The v2 post-hoc check, now pre-registered |
| R6 | L-plate-Milik | AJ | X 4 = 11 |
| R7 | L-plate | AJ-com, AJ-all | Unit-group sensitivity |
| R8 | L-plate, sign-numeral amounts only | AJ sign-numeral amounts only | Notation-matched (§4.4) |

### 4.3 Decision rules (same thresholds as v2 §2.5)

- (b) is disfavoured on G1 if log10 BF(a:b) ≥ 1 in R3. (a) is disfavoured if log10 BF(a:b) ≤ −1. Likewise for a:c.
- **G1d:** (a) holds if the scroll's typological share lies inside the AJ pooled Jeffreys 95% interval; (b) holds if it lies inside the Class B interval; (c) holds if it lies strictly between the two and inside neither.
- The Sprint 2 G1d failure of (a) is **withdrawn** if R3 puts the scroll inside the AJ interval. It **stands** if R3 does not.
- A result is **robust** if R3, R4, R4e and R5 agree on the side of the ±1 threshold (or on the G1d vote). Otherwise it is **baseline-dependent**, and the runs that flip it are named.
- The vote table of v2 is recomputed with the R3 G1d vote. No other v2 test is re-run.

### 4.4 Notation check

T08 found that the scroll's word numerals are round 9 times in 11 and its sign numerals 5 in 28. If AJ is mostly sign numerals (the Idumean ostraca are), a scroll–AJ difference could be a writing-style effect. R8 compares sign numerals with sign numerals. If R3 and R8 fall on different sides of a threshold, the result is reported as notation-dependent.

## 5. Predictions, written before extraction

These are my expectations, stated so that they can fail. They do not enter any decision rule.

- P-a1. AJ money roundness will be lower than the Athenian document mean (0.48), because the Idumean ostraca record small transactions. If so, R3 log10 BF(a:b) falls below the Sprint 2 value.
- P-a2. AJ will contain no myriads.
- P-a3. AJ's typological share will be above Class A's 0.026, because 12 and 40 are common lot sizes in Semitic accounts, but below 0.10. If so, (a) still fails G1d at the scroll's 0.227 (L-plate).

## 6. What each outcome means

- If R3 keeps log10 BF(a:b) ≥ 1: a list that writes numbers like Judaean documents is still favoured over a literary list on roundness and myriads, now on a regional baseline.
- If R3 drops below 1: the Sprint 2 a:b result depended on the Athenian baseline, and the generator question is unresolved on G1.
- If the scroll falls inside the AJ typological interval: the high rate of 7, 12, 40 and 70 is ordinary for Judaean documents and is no evidence of literary composition.

## 7. Limits

- Most AJ documents are four or more centuries older (Idumea) or up to 65 years younger (Bar Kokhba period) than any proposed date of 3Q15. Script and number system are close; genre is not identical. None is a deposit list.
- The beta-binomial treats dossiers as exchangeable. Pooling small ostraca into dossiers hides within-dossier variation.
- Exposure (§0) is unchanged: the scroll's own counts were known before this plan.
