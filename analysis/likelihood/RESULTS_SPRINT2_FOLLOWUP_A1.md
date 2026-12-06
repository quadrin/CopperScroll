# Plan v3a Amendment 1: Babatha / Naḥal Ḥever stratum — results

Run 2026-12-06 under the frozen amendment `LIKELIHOOD_PLAN_v3a_AMENDMENT_1_BABATHA_HEVER.md` (sha256 7e2447d0…8d5863, frozen 05:02:08Z, approved by Alex 05:01Z).

- Code: `scripts/s3a1_run.py`. It imports `s3a_run.py` and `s2_generator.py` unchanged.
- Outputs: `outputs/sprint2_followup_a1/`.

No adopted rating, status, coordinate or frozen hash was changed.

## 1. Result in brief

1. **The baseline is still thin.** Pooling the 36 AJ amounts with the 20 new BH amounts gives **22 amounts of 10 or more**. The amendment's floor is 30 (§4), so every G1a roundness result below is labelled **thin**, and no decision rule is applied to it.
2. **Round sums (G1a+b): no change.** log10 BF(a:b) = 5.90 in R3p, the primary run. Every sensitivity run stays above 1; the lowest is 2.57 (R5′, Class B capped). BH roundness is 10 of 13, so the new Babatha and Naḥal Ḥever sums are as round as the Bar Kokhba contract prices already in AJ.
3. **a:c depends on the baseline, as in v3a.** It is 1.23 in R3p, 1.16 in R3sem, 1.20 in R4e′ and 1.21 in R5′, but 0.90 in R4′ (A∪AJ∪BH).
4. **Typological numbers (G1d): the failure of (a) stands under the frozen rule, but only because of small amounts.**
   - **Full list:** the scroll's 10/44 (0.227) lies outside the AJ+BH interval (3/56; 0.015–0.136) and inside Class B's. The vote is (b).
   - **Slice of amounts ≥ 10:** the scroll's 8/38 (0.21) lies **inside** the AJ+BH interval (3/22; 0.040–0.321).

   The withdrawal rule (§5) needs both comparisons to agree, so the result stands. But the gap on the full list comes from small documentary amounts (1–9), which can be typological only by being 7. Among sums of 10 or more, the Judaean documents hold 12 (XḤev/Se 7), 40 (Mur 22) and 70 (XḤev/Se 25). Their rate of typological sums is not distinguishable from the scroll's. The ≥ 10 interval is wide (n = 22).
5. **Print check.** Eight BH amounts are graded P (read in the DJD XXVII scan), so the P + I repeat was run. It does not change any side of any threshold.

## 2. What was coded

Full table: `bh_amounts.csv` (20 included, 13 excluded with reasons). Dossier key, written before extraction: `bh_dossiers.csv`.

| Stratum | Included | Amounts ≥ 10 | Round / ≥ 10 | Typological, all | Typological, ≥ 10 |
|---|---|---|---|---|---|
| BH_grk (P.Babatha, P.Hever, Greek) | 9 | 5 | 5/5 | 0/9 | 0/5 |
| BH_sem (CAL: P.Yadin, XḤev/Se) | 11 | 8 | 5/8 | 2/11 | 2/8 |
| **BH** | **20** | **13** | **10/13** | **2/20** | **2/13** |
| BH, P-graded only | 8 | 5 | 2/5 | 2/8 | 2/5 |
| AJ (v3a) | 36 | 9 | 7/9 | 1/36 | 1/9 |
| **AJ+BH** | **56** | **22** | **17/22** | **3/56** | **3/22** |
| E (Elephantine, separate) | 4 | 3 | 0/3 | 3/4 | 2/3 |
| Scroll, L-plate | 45 | 38 | 16/38 | 10/44 | 8/38 |

### Included sums

**Greek:**
- P.Babatha 11: 60 denarii, flagged (see below).
- P.Babatha 16: 1, 3 and 8 melainai, each with lepta.
- P.Babatha 17: 300 denarii.
- P.Babatha 18: 200 and 300 denarii.
- P.Babatha 27: 6 denarii.
- P.Hever 69: 500 denarii, flagged, grade P.

**Semitic:**
- P.Yadin 1: 300 sela.
- P.Yadin 9: 20 Tyrian sela.
- P.Yadin 10: 100 Tyrian sela, which equals 400 zuz.
- P.Yadin 42: 650 zuz.
- **XḤev/Se, all checked on the DJD XXVII scan (grade P):**

  | Document | Sum | Equivalent | Scan pages |
  |---|---|---|---|
  | XḤev/Se 7 | 12 denarii | — | 51 |
  | XḤev/Se 8 | 9 sela | 36 zuz | 58 |
  | XḤev/Se 8a | 2 sela | 8 zuz | 66 |
  | XḤev/Se 10 | 5 sela | — | 84–85 |
  | XḤev/Se 21 | 15 sela | 60 zuz | 110, 112 |
  | XḤev/Se 25 | 70 zuz | — | 124 |
  | XḤev/Se 50 | 19 sela + 1 sheqel | 78 zuz | 158 |

**Main exclusions** (numerals with supplied, unclear or dotted characters):
- P.Babatha 5: 1120 and 710.
- P.Babatha 22: 20.
- P.Babatha 37 = P.Hever 65: 96.
- P.Hever 60: 4.
- P.Hever 67: 30.
- P.Yadin 1: 150.
- P.Yadin 2: 112.
- P.Yadin 3: 168.
- P.Yadin 8: 20 zuz and 5 sela.
- XḤev/Se 9: 28 zuz and 7 sela.

Rates and commodity measures were excluded under §3.3.

### Grades

- 8 amounts are P: P.Hever 69 and the seven XḤev/Se sums.
- 12 are T: JDS 2 and JDS 3 are not held, so the P.Babatha and P.Yadin values rest on the papyri.info and CAL transcriptions.
- None is I: the Leon Levy site could not be reached.

### Blind second pass (§3.8)

16 documents were drawn with seed 20261207 and coded by a separate session that had only the sources and the rulebook (`second_pass_blind.csv`). Agreement on inclusion was 16 of 16 documents, and on value 2 of 2 included sums:
- P.Babatha 27: 6.
- P.Yadin 1: 300.

Both passes excluded the same sums:
- P.Babatha 5: 1120, 710 and the partial Tyrian sum.
- P.Hever 67: 30.
- P.Yadin 1: 150.

The gate is 0.90, and agreement was 1.00, so the gate is passed.

## 3. Runs

| Run | Class | Doc. ≥ 10 | log10 BF a:b | a:c | c:b | a:b (round only) | Doc. typo, all (95% CI) | G1d vote | Typo among ≥ 10: doc (95% CI) | Scroll 8/38 inside? |
|---|---|---|---|---|---|---|---|---|---|---|
| R0′ | A, L-S2 | — | **7.441** | **0.922** | **6.519** | 6.08 | — | b | — | — |
| R3 v3a | AJ | 9 | **6.494** | **1.138** | **5.356** | 5.26 | 1/36 (0.003–0.123) | b | — | — |
| R3s | BH | 13 | 6.04 | 1.19 | 4.86 | 5.06 | 2/20 (0.021–0.284) | a and b | 2/13 (0.033–0.409) | yes |
| **R3p** | **AJ+BH** | 22 | **5.90** | **1.23** | **4.67** | 4.63 | 3/56 (0.015–0.136) | **b** | 3/22 (0.040–0.321) | **yes** |
| R3sem | AJ+BH_sem | 17 | 6.56 | 1.16 | 5.40 | 5.27 | 3/47 (0.018–0.161) | b | 3/17 (0.052–0.400) | yes |
| R4′ | A∪AJ∪BH | 383 | 7.18 | 0.90 | 6.28 | 5.86 | 25/892 (0.019–0.040) | b | 17/383 (0.027–0.069) | no |
| R4e′ | AJ+BH+E | 25 | 6.62 | 1.20 | 5.42 | 5.33 | 6/60 (0.043–0.195) | b | 5/25 (0.081–0.384) | yes |
| R5′ | AJ+BH, B capped | 22 | 2.57 | 1.21 | 1.37 | 1.41 | as R3p | b | as R3p | yes |
| R6′ | AJ+BH, X 4 = 11 | 22 | 5.74 | 1.22 | 4.52 | 4.58 | as R3p (scroll 9/44) | b | 3/22 (scroll 7/38) | yes |
| R8′ | sign numerals only | 7 | 7.87 | 1.19 | 6.68 | 6.79 | 1/32 (0.003–0.137) | none (above both) | 1/7 (scroll 6/26) | yes |
| R-PI R3s | BH, P only | 5 | 6.98 | 0.87 | 6.11 | 5.96 | 2/8 | a and b | 2/5 | yes |
| R-PI R3p | AJ + BH P only | 14 | 6.94 | 1.11 | 5.82 | 5.70 | 3/44 (0.020–0.171) | b | 3/14 (0.064–0.469) | yes |
| R-PI R3sem | AJ + BH_sem P only | 13 | 7.00 | 1.10 | 5.90 | 5.82 | 3/43 | b | 3/13 | yes |
| S-unit | AJ+BH, first-written unit | 23 | 5.54 | 1.23 | 4.31 | 4.51 | 3/56 | b | 3/23 | yes |

Notes on the table:
- **Regression.** R0′ reproduces Sprint 2 exactly, and v3a's R3 is reproduced exactly.
- **Call order.** The Monte Carlo stream is shared across calls, so R1 and R2 of v3a are called first, in the original order. Called out of order, v3a's R3 gives 6.439 / 1.140 / 5.298. That gap is the Monte Carlo noise in these BF values, about ±0.05.
- **R8′.** BH has no sign numerals (every BH sum is spelled out), so R8′ is AJ's sign numerals only.
- **Typo interval.** "Doc. typo" is the pooled Jeffreys interval.

## 4. Decision rules (§5)

- **Size flag.** AJ+BH has 22 amounts ≥ 10, below the floor of 30, so **G1a is thin**. No decision is drawn from the BF. For the record, every run places a:b above +1.
- **a:c is baseline-dependent.** R4′ flips it (0.90).
- **G1d.** On the full list, the vote is (b) in R3p, R3sem, R4′, R4e′ and R5′, so the vote is robust. **The withdrawal test fails**: 10/44 is outside the AJ+BH interval, although 8/38 is inside the ≥ 10 interval. **The failure of (a) stands.**
- **Other dependencies.** G1d is still **notation-dependent**: R8′ gives no vote. It is **not transcription-dependent**: R-PI R3p also votes (b).

## 5. Predictions (§6)

- **P-am1:** BH roundness among amounts ≥ 10 is at least 0.6, and BF(a:b) stays at or above 1. **Holds** (10/13 = 0.77; BF 5.90).
- **P-am2:** no myriads. **Holds** (0/20).
- **P-am3:** BH typological share among amounts ≥ 10 below 0.10, and the scroll's 8/38 outside the AJ+BH ≥ 10 interval. **Fails on both parts.** BH has 2/13 = 0.15: the sums are 12 denarii (XḤev/Se 7) and 70 zuz (XḤev/Se 25). The scroll's 8/38 is inside the AJ+BH ≥ 10 interval.

## 6. What this means

- **G1d.** The Sprint 2 and v3a G1d result ("the scroll's 7/12/40/70 rate is literary, not documentary") is weaker than it looked. Most of the contrast came from comparing every scroll amount with documentary lists full of 1–9 sums. Among sums of 10 or more, the Judaean and Naḥal Ḥever documents have 12, 40 and 70 at a rate (3/22) that does not differ detectably from the scroll's (8/38). The frozen rule keeps the failure of (a), and this file reports that. But the ≥ 10 slice is the fairer comparison for a list whose amounts are mostly large. The note on it should travel with the result.
- **G1a.** Documentary sums of 10 or more are almost all round: 17/22 pooled. The scroll's 16/38 is less round than both the documents and the literary class. The a:b BF is driven by the literary class's tight 0.86, as before (R5′).
- **What would move the result.** The next block of amounts ≥ 10 would come from:
  - the Masada ostraca and Ketef Jericho in the CAL set;
  - Hebrew documents such as XḤev/Se 49, P.Yadin 44–46 and the Mur Hebrew deeds.

  The CAL set is already held; the Hebrew documents need the printed volumes. Together they could cross the floor of 30. That would be a further amendment.

## 7. Deviations and limits

1. **Equivalence sums.** In P.Babatha 11 and P.Hever 69, the largest-unit numeral (15 and 125 staters) is not intact, but the denarius figure is (60 and 500). Both are coded at the denarius value and flagged. The frozen rules do not cover this case. A post-hoc run without the two flagged amounts gives log10 BF(a:b) 6.12 and a:c 1.19, with the same G1d vote.
2. **XḤev/Se 49.** This is a Hebrew promissory note in the now-held DJD XXVII. It gives 4 zuz = 1 sela, and is not coded because §2.1 limits BH_sem to CAL. It would add one amount below 10.
3. **R7′ was not run**, because no commodity amounts were extracted.
4. **XḤev/Se 25 = 70 zuz.** The numeral word is intact, but a trace and a gap follow it, so a longer number (70 + x) cannot be ruled out. Without it, BH typological among ≥ 10 falls to 1/12.
5. **Licences.** CAL texts are © Hebrew Union College, so the repo holds only short quotations of coded words, not the texts.
