# Sprint 2 follow-up (a): Judaean documentary baseline for G1 — results

Run 2026-12-06 under frozen plan `LIKELIHOOD_PLAN_v3a_JUDAEAN_BASELINE.md` (hash in `FREEZE.txt`). Code: `scripts/s3a_run.py`, which imports `s2_generator.py` unchanged. Outputs: `outputs/sprint2_followup_a/`. No adopted rating, status, coordinate or frozen hash was changed.

## 1. Result in brief

1. **G1a+b (roundness and myriads):** a documentary generator (a) is still favoured over a literary list (b) when the baseline is Judaean. log10 BF(a:b) = 6.49 in R3 (Sprint 2: 7.44). The result is **robust**: R3, R4, R4e and R5 are all above 1, and the lowest is 2.02 (R5, with Class B's concentration capped).
2. **a:c is baseline-dependent.** log10 BF(a:c) is 1.14 in R3, 1.08 in R4e and 1.10 in R5, but 0.92 in R4 (A∪AJ). R4 flips it.
3. **G1d (typological numbers):** the Sprint 2 failure of (a) **stands**. AJ has 1 typological value in 36 (the 40 zuz of Mur 22). The pooled Jeffreys 95% interval is 0.003–0.123. The scroll's share is 0.227 (10 of 44, L-plate). That is outside the AJ interval and inside Class B's (0.095–0.241). The vote is (b), as in Sprint 2. The v2 vote table does not change.
4. **Notation check (R8):** BF(a:b) and BF(a:c) do not change sides. G1d does: the scroll's sign-numeral share (8 of 30, 0.267) is above both intervals, so R8 gives no G1d vote. G1d is therefore **notation-dependent**.
5. **The baseline is thin.** Only 9 AJ amounts are 10 or more, so the AJ roundness beta is a pooled Jeffreys fit (no document-level estimate is possible). Seven of those 9 are round, and 5 of the 9 are Bar Kokhba-period contract prices from DJD II. Most Idumaean ostraca record payments of 1–8 shekels or maahs, so they do not enter G1a at all.

## 2. Corpus (Class AJ)

Every included amount was checked on the printed page image. Full table: `outputs/sprint2_followup_a/aj_amounts.csv` (62 rows, 36 included). Dossiers: `aj_dossiers.csv`. The pooling key was written before extraction (`/mnt/project-files/plan-a-run-2026-12-06/aj_dossier_rule.md`).

| Code | Source | Included money amounts | Notes |
|---|---|---|---|
| AJ_idum | Porten & Yardeni, TAO 1–4 (bucket `pdf/Porten-Yardeni-2014-TAO-1-ec4f7b27/` etc.) | 31, from 20 texts | Deduplicated by ISAP number (A100.1 = A49.1, A103.3 = A20.8, A235.1 = A10.28). Excluded: A30.7 (the edition allows "four strokes"), A72.4 (maah reading uncertain), bracketed or partial numerals in C5.2, C8.2, C8.3, C8.4, C8.5 and C8.6. Values ≥ 10: 13 (A50.6), 10, 30, 10 (C8.1). |
| AJ_mur | DJD II (bucket `pdf/DJD-II-Benoit-Milik-de-Vaux-1961-…-3437716d/`) | 5 | Mur 22 (131 CE) p. 118, l. 2 "כסף זוזין … 50 טובין" and l. 4 "בכסף 40 זוז", both sign numerals. Mur 30 (134 CE) p. 145, l. 21: 88 zuz = 22 sela in words; the lead value is 22 sela, because 88 is partly restored. Mur 30, l. 27: 30 (sign), an annual payment whose unit is not written. Mur 32 p. 150, l. 3: מאה (100 zuz, word). |
| AJ_mur excluded | | | Mur 9 and 10A (decipherment "très hypothétique"). Mur 18, 20, 21, 23 and 31 (sums restored). Mur 24, 25 and 46 (sum lost). Mur 30 text I (hypothetical). Mur 32 l. 2: 200, first letter dotted. Mur 32 l. 4: 92, תשׂ[ע]ין partly restored. Note: the drachma sums are in **Mur 32**, not Mur 33 as the DJD II text-layer heading suggests; the Mur 33 heading starts lower on the same page. |
| AJ_herod | Porat 2023, SCI 42, pp. 57–63 | 0 | HR.38 is a deed fragment and HR.20 has a witness signature. Neither has a sum. |
| AJ_qum | Cross & Eshel 1997, IEJ 47, pp. 17–28 ([Drive](https://drive.google.com/file/d/1nWF2iC-Ahv2bisG_7yX-s1VumazQrUaM/view)) | 0 | KhQ1 is a deed of gift with no sum; "year two" is a date. KhQ2 is names only. |
| AJ_eleph (stratum E) | G_eleph from T08 | 4 (as T08) | Used only in R4e. Alone: round 0/3, typological 3/4. |

**Second pass (§3.8).** The draw was 8 of 39 documents, seed 20261206: A17.14, A30.7, A50.6, A100.1, A235.1, HR.38/HR.20, Mur 20 and Mur 22. Agreement on inclusion was 8 of 8 (1.00), and on value 3 of 3. One unit label was corrected: Mur 22 l. 2 is zuz, not denarius, and no numeral changed. **The second pass was not blind.** It was done in the same session as the first pass, so the coder knew the first-pass codes. See `second_pass.csv`.

**Coverage limits.** AJ holds 36 money amounts. The JDS 2/3 (Babatha, Salome Komaise), DJD XXVII, Masada I and DJD XXXVI documents named in plan §2.1 are not held, and they are the largest missing block of the right period and script.

## 3. Runs

Scroll lists: L-S2 (42 weight amounts), L-plate (45; E45 = 12, E53 = 40, E57 = 60), and L-plate-Milik (E45 = 11). The B classes are as in v2 (L_kelim, B_admin, L_bibchr), with B round beta (106.9, 16.2).

| Run | Scroll | Documentary class | round | log10 BF a:b | a:c | c:b | ŵ | Doc. round beta | Doc. typo 95% CI | Scroll typo | G1d vote |
|---|---|---|---|---|---|---|---|---|---|---|---|
| R0 | L-S2 | A | 14/35 | **7.441** | **0.922** | **6.519** | 0.138 | (2.33, 2.52) MoM | 0.017–0.039 | 0.195 | b |
| R1 | L-plate | A | 16/38 | 7.275 | 0.918 | 6.357 | 0.143 | (2.33, 2.52) MoM | 0.017–0.039 | 0.227 | b |
| R2 | L-S2 | AJ | 14/35 | 6.483 | 1.133 | 5.350 | 0.083 | (7.5, 2.5) pooled | 0.003–0.123 | 0.195 | b |
| **R3** | **L-plate** | **AJ** | 16/38 | **6.494** | **1.138** | **5.356** | 0.089 | (7.5, 2.5) pooled | 0.003–0.123 | 0.227 | **b** |
| R4 | L-plate | A∪AJ | 16/38 | 7.169 | 0.921 | 6.249 | 0.146 | (2.33, 2.52) MoM | 0.017–0.039 | 0.227 | b |
| R4e | L-plate | AJ+E | 16/38 | 7.169 | 1.080 | 6.089 | 0.097 | (7.5, 5.5) pooled | 0.035–0.220 | 0.227 | b |
| R5 | L-plate | AJ, B capped to AJ concentration | 16/38 | 2.020 | 1.098 | 0.923 | 0.120 | (7.5, 2.5) pooled; B (8.7, 1.3) | 0.003–0.123 | 0.227 | b |
| R6 | L-plate-Milik | AJ | 16/38 | 6.417 | 1.161 | 5.256 | 0.087 | (7.5, 2.5) pooled | 0.003–0.123 | 0.205 | b |
| R7 | — | AJ-com, AJ-all | not run: commodity and count amounts were not extracted | | | | | | | | |
| R8 | L-plate, sign only (31) | AJ sign only (32) | 6/26 | 7.830 | 1.161 | 6.669 | 0.069 | (6.5, 1.5) pooled | 0.003–0.137 | 0.267 | none (above both) |

R0 reproduces Sprint 2 exactly (7.441 / 0.922 / 6.519), so the regression gate passed. Full output: `g1_runs.json` and `g1_runs.csv`.

Rates by stratum:

| Stratum | Round | Myriads | Typological | Subunit |
|---|---|---|---|---|
| AJ | 7/9 | 0/36 | 1/36 | 7/36 |
| AJ sign only | 6/7 | 0/32 | 1/32 | 5/32 |
| E | 0/3 | 0/4 | 3/4 | 2/4 |
| A | 159/361 | 0/861 | 22/836 | 332/861 |
| B | 76/88 | 33/95 | 15/95 | 3/95 |

## 4. Decision rules (§4.3)

- **a:b:** ≥ 1 in R3, R4, R4e and R5, so **robust**. (b) stays disfavoured on G1a+b.
- **a:c:** ≥ 1 in R3, R4e and R5, but 0.92 in R4. It is **baseline-dependent**, and R4 is the flipping run. In Sprint 2 it was 0.92, below the threshold.
- **G1d:** the vote is (b) in R3, R4, R4e, R5 and R6, so it is robust across baselines. **The Sprint 2 failure of (a) stands.** R8 gives no vote (the scroll is above both intervals), so the G1d vote is **notation-dependent** under §4.4.
- **Vote table:** recomputed with the R3 G1d vote, it is unchanged: (a) fails G1d, (b) holds, (c) fails.

## 5. Predictions (§5)

- **P-a1** (AJ roundness < 0.48, so the BF falls): **failed** on the rate, which is 7/9 = 0.78. The BF fell anyway (7.27 → 6.49), because a 9-value pooled fit has a wide beta. The direction was right for the wrong reason.
- **P-a2** (no myriads): **holds**, 0/36.
- **P-a3** (AJ typological share above 0.026 and below 0.10, and (a) still fails G1d): **holds**, but only just: 1/36 = 0.028.

## 6. What this means

- **Round sums.** The scroll's round-number rate (16 of 38) is low for a literary list on any baseline tried. It is also below the few Judaean contract prices available. A Judaean baseline does not change that verdict. What drives it is Class B's very tight roundness (0.86). R5 shows that capping B's concentration still leaves BF(a:b) at about 2.
- **Typological numbers.** The scroll's rate of typological numbers (7, 12, 40, 70) is not ordinary for the Judaean and Idumaean documents held. Only one such value is in AJ: Mur 22's 40 zuz. This is the opposite of what P-a3's rationale expected ("12 and 40 are common lot sizes"). The result rests on 36 amounts, mostly small Idumaean payments that cannot be 12, 40 or 70. It is not yet a test against Judaean deposit or temple lists of comparable size.
- **The tie-breaker** is a larger AJ set with amounts of 10 or more. JDS 2/3 (the Babatha and Salome Komaise archives, Aramaic and Nabataean deeds with silver sums) and Masada I would roughly triple the eligible values. Plan §2.1 names both; neither is held.

## 7. Deviations from the frozen plan

1. R7 was not run, because no commodity amounts were extracted.
2. The second pass was not blind (§2).
3. Mur 30 l. 27 is included, although its unit (deniers) is supplied by the editors and not written. The numeral itself is intact. Dropping it changes AJ round from 7/9 to 6/8. That run was not done.
4. The plan's DJD II pooling rule separates Hebrew from Aramaic contracts, so the Aramaic dossier has 1 amount. No beta fit uses documents with fewer than 5 amounts as separate units, so this does not affect the fit.
