# Plan v3a Amendment 2 results: Masada, Ketef Jericho and Hebrew deeds (stratum MKH)

Run 2026-12-06. Plan: `LIKELIHOOD_PLAN_v3a_AMENDMENT_2_MASADA_JERICHO_HEBREW.md`, frozen 2026-12-06T05:34:59Z, sha256 c6fd34a9…935da (FREEZE.txt). Alex approved it at 05:34Z with both defaults: Q1, 4Q342–359 excluded; Q2, Masada letters in and Bar Kosiba letters out (so Mur 42–44 are out). No adopted rating, status or coordinate changed.

Code: `scripts/s3a2_run.py`. Outputs: `outputs/sprint2_followup_a2/`.

## Headline

1. **The floor was not reached.** MKH adds **no** money sum of 10 or more. AJ+BH+MKH still has 22 sums ≥ 10, below the floor of 30, so every G1a result stays **thin**. P-am4 failed.
2. **MKH adds two small sums**, both below 10: Masada 554 (5 zuz) and XḤev/Se 49 (1 sela).
3. **Nothing moves.**
   - a:b is robust. R3q gives 5.85, and the cap run R5″ still gives 2.64.
   - a:c is still baseline-dependent. R3q gives 1.21; R4″ gives 0.90 and flips it.
4. **The G1d split persists (P-am7 held).**
   - Full list: 10/44 is **outside** AJ+BH+MKH's 3/58 interval (0.015–0.132), so the G1d failure of (a) stands.
   - ≥ 10 slice: 8/38 is **inside** 3/22 (0.040–0.321).
   - Per A2 §5 this reads "fails on the full list, fits among sums ≥ 10".
5. **The blind second pass agreed on 17 of 19 documents (0.895), below the 0.90 bar.** So everything was re-coded before any statistic was computed (§2.3). Both disagreements fell on Ketef Jericho texts that are held as transcriptions only, and neither touched a sum ≥ 10 after reconciliation.

## 1. What the sources held

| Sub-stratum | Documents screened | Money sums included | ≥ 10 | Why so few |
|---|---|---|---|---|
| MKH_mas (CAL Masada 391–698, 514–515, letters 554–556) | 79 | 1 (Masada 554: לכספא זוזין חמשה, 5 zuz, word, T) | 0 | The ostraca are name tags, letter marks and bread-issue slips. Numbers next to names have no unit, and the bread ostraca 558–583 give dates and loaf counts. |
| MKH_kj (CAL Ketef Jericho) | 8 | 0 after reconciliation | 0 | See §2.3 for doc 001. The other documents: doc 007's zuz sum has its larger-unit part lost; doc 012's 100 zuz is dotted throughout; doc 003's "בשער 20" is a rate; docs 002 and 008 are damaged. |
| MKH_heb27 (DJD XXVII Hebrew) | XḤev/Se 49; XḤev/Se 8's Hebrew copy is deduped to BH | 1 (XḤev/Se 49 l.6–7: כסף זוזין ארבעה סלע אחת, read on pdf p.152 image; lead 1 sela; P) | 0 | — |
| MKH_heb2 (DJD II Hebrew deeds not in AJ) | Mur 7, 24 (re-screen), 29, 36, 37–40 | 0 | 0 | Mur 29's price clause is lost; Mur 24's rents are in kor and seah of wheat (commodity); Mur 7 and 36–40 are fragments and signatures. |

The commodity and count numbers (Masada bread issues: 100, 155, 26, 16, 70 …; Mur 24 rents) were not extracted. So R7″ was not run.

**Pre-70 slice:** Masada 554 only (5 zuz). It has no sum ≥ 10 and gives no rate.

## 2. Runs (`g1_runs.csv`)

R0″ regression: **OK.**
- R0′ = 7.441 / 0.922 / 6.519.
- v3a R3 = 6.494 / 1.138 / 5.356.
- A1 R3p = 5.902 / 1.234 / 4.668.
- All three ran in the original call order.

The table columns:
- **Full-list interval:** the documentary typological share among all integer amounts, with its 95% interval.
- **≥ 10 interval:** the same share among amounts of 10 or more.

| Run | Class | log10 BF a:b | a:c | c:b | Full-list typological share (95% interval) | ≥ 10 typological share (95% interval) | Docs ≥ 10 | Scroll 8/38 in ≥ 10 interval |
|---|---|---|---|---|---|---|---|---|
| R3q (primary) | AJ+BH+MKH | 5.851 | 1.209 | 4.643 | 3/58 (0.015–0.132) | 3/22 (0.040–0.321) | 22 thin | yes |
| R3qsem | AJ+BH_sem+MKH | 6.462 | 1.178 | 5.284 | 3/49 (0.018–0.155) | 3/17 (0.052–0.400) | 17 thin | yes |
| R4″ | A∪AJ∪BH∪MKH | 7.197 | **0.902** | 6.295 | 25/894 (0.019–0.040) | 17/383 (0.027–0.069) | 383 | **no** |
| R4e″ | +Elephantine | 6.633 | 1.189 | 5.444 | 6/62 (0.041–0.189) | 5/25 (0.081–0.384) | 25 thin | yes |
| R5″ | B capped | 2.642 | 1.226 | 1.416 | 3/58 | 3/22 | 22 thin | yes |
| R6″ | L-plate-Milik | 5.819 | 1.204 | 4.614 | 3/58 (scroll 9/44) | 3/22 (scroll 7/38) | 22 thin | yes |
| R8″ | sign only | 7.765 | 1.191 | 6.574 | 1/32 | 1/7 | 7 thin | yes (G1d vote none) |
| R-PI (R3q) | P + I only | 6.939 | 1.123 | 5.816 | 3/45 | 3/14 | 14 thin | yes |
| R-PI (R3qsem) | P + I only | 6.956 | 1.107 | 5.849 | 3/44 | 3/13 | 13 thin | yes |
| S-unit″ | first-written unit | 5.693 | 1.240 | 4.453 | 3/58 | 3/23 | 23 thin | yes |
| SENS KJ001 items as money | §2.3 | 5.865 | 1.199 | 4.666 | 3/79 (0.011–0.098) | 3/22 | 22 thin | yes |
| SENS first-pass coding (items + total 21) | §2.3 | 6.177 | 1.213 | 4.964 | 3/80 | 3/23 | 23 thin | yes |

R3m (MKH alone) was not computed as a G1a/G1b run, because MKH has no amount ≥ 10. Its rates are in `g1_runs.json` → strata: 0/2 typological on the full list, 0/0 among sums ≥ 10.

**Decision rules (A2 §5), applied to R3q but thin, so reported, not applied:**
- **a:b robust.** It is positive in every run.
- **a:c baseline-dependent.** R4″ flips it, as R4 did in v3a and R4′ did in A1.
- **Not notation-dependent.** R8″ agrees on the sign of both.
- **Not transcription-dependent.** R-PI agrees.
- **G1d failure of (a) stands on the full list.** 10/44 = 0.227 is outside 0.015–0.132. Among sums ≥ 10 it fits, so the reading is "fails on the full list, fits among sums ≥ 10".

### 2.3 Blind second pass and reconciliation

A separate session drew a 20% sample with seed 20261208: 19 of 95 MKH documents (`second_pass_sample.json`). It had only the sources and the §3 rulebooks, and its output is `second_pass_blind.csv`. It agreed with my first pass (`mkh_amounts_firstpass.csv`) on 17 of 19 documents, so agreement on inclusion was 0.895.

**The two disagreements:**
1. **KJ 001 (list of names with ש n / ר n).**
   - My first pass took both ש and ר as money abbreviations and included 21 items plus the total ש 21.
   - The blind pass included the ש items, left out the ר items as an unresolved unit, and coded the total 21 as a total.
   - The blind coder pointed out that the total equals 13 (intact ש items) + 6 (ר items) + 2 (lost line 3) = 21. So the scribe added the ש and ר items together. They are therefore not two currencies, and neither letter is a resolved money unit.
2. **KJ 007 "ו 5 זוזין".**
   - The blind pass included it.
   - I excluded it, because the "and" follows a lost passage, so the larger-unit part of the sum is lost.

**Reconciled coding (`mkh_amounts.csv`, applied to all 95 documents):**
- The KJ 001 items are excluded, because no money unit is stated (A2 §3.1–3.2). The total 21 is a derived total (total=1), so it is excluded too.
- The KJ 007 sum is excluded, because its lead is not intact.

Both SENS rows above show that the KJ 001 choice changes nothing that matters. Even the first-pass coding adds only one sum ≥ 10 (21), and the class stays thin at 23.

## 3. Predictions

| | Prediction | Outcome |
|---|---|---|
| P-am4 | MKH adds ≥ 8 sums ≥ 10, reaching 30 | **Failed** (0 added; 22) |
| P-am5 | New ≥ 10 sums at least 0.6 round | Not testable (none) |
| P-am6 | No myriads | Held |
| P-am7 | G1d split persists | **Held** |

## 4. What this rules out, and what would break the tie

- **The held Judaean material is exhausted for this question.** Every held Semitic and Greek documentary source from 50 BCE–135 CE gives 22 money sums ≥ 10. Re-screening held material will not cross 30.
- **The remaining sources that could add sums ≥ 10 are not held:**
  - the Hebrew Masada ostraca (Yadin & Naveh 1989, *Masada I*), which are outside CAL;
  - DJD XXXVIII (Ketef Jericho and Naḥal Ḥever miscellanea), to resolve the ש/ר abbreviation in KJ 001;
  - the excluded 4Q342–359 accounts (Q1). These are held, but are mostly commodity accounts.
- **The single most useful next source is DJD XXXVIII's edition of the Ketef Jericho list,** because it settles whether ש is sela. Even so, the most it adds is one sum ≥ 10.
- **The G1d question will probably stay split on any Judaean baseline of this size.** The ≥ 10 interval is wide (0.04–0.32) because N = 22. A Judaean class would need about 80 sums ≥ 10 to shrink that interval below 0.2 if the rate stays near 3/22.
