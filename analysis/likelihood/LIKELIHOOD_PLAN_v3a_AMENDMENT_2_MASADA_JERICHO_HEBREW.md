# Plan v3a, Amendment 2: Masada, Ketef Jericho and Hebrew deeds (stratum MKH) — DRAFT, not frozen, not run

Drafted 2026-12-06, at Alex's request of 05:27Z. **Status: draft.** Once Alex approves it, its SHA-256 and UTC time are added as a new line to `FREEZE.txt`, with this file committed alone. No amount from the new sources is extracted or scored before that.

This amendment does not change `LIKELIHOOD_PLAN_v3a_JUDAEAN_BASELINE.md`, Amendment 1 (`LIKELIHOOD_PLAN_v3a_AMENDMENT_1_BABATHA_HEVER.md`), their frozen hashes or their results. It adds one stratum and new runs.

**Purpose.** Amendment 1 left the pooled AJ+BH class with 22 money sums of 10 or more, below the floor of 30 (A1 §4). This amendment adds only sources that are already held, to try to cross that floor.

## 0. Exposure disclosure

- **Earlier results.** I know every v3a and Amendment 1 result (`RESULTS_SPRINT2_FOLLOWUP_A.md`, `RESULTS_SPRINT2_FOLLOWUP_A1.md`). In particular:
  - AJ+BH among sums of 10 or more: round 17/22, typological 3/22;
  - full list: typological 3/56.
- **XḤev/Se 49.** I have seen its sum. While locating sections in the DJD XXVII scan, I read its translation: "four silver zuzin, (equivalent to) one sela'". So its lead value is 1 and it is below 10. Amendment 1 §7.2 already reports it.
- **DJD XXVII titles.** I have read the table of contents, including the "alleged Qumran" appendix texts 4Q342–4Q359. I have read none of their transcriptions or numerals.
- **Masada and Ketef Jericho CAL files.** I have listed the file names (77 Masada items and one Ketef Jericho file) and the Ketef Jericho file header. I have not read any of their text.
- **DJD II.** I know the Murabbaʿat amounts coded in v3a: Mur 22 = 50 and 40, Mur 30 = 22 and 30, Mur 32 = 100, plus the v3a exclusions. I have not read Mur 29 or Mur 36–40 for amounts.
- **What I expect from memory.** Masada ostraca are mostly names, letters and jar tags, with few money sums. The Ketef Jericho group, as I recall, includes an Aramaic list of loans with several sums. These are expectations, not readings.

## 1. Scroll side

The scroll side is unchanged from Amendment 1 §1:

| List | Typological share, full list | Typological share, leads ≥ 10 | Leads ≥ 10 |
|---|---|---|---|
| L-plate | 10/44 | 8/38 | 38 |
| L-plate-Milik | 9/44 | 7/38 | 38 |

## 2. New sources and strata

| Code | What | Held copy | Edition it stands in for | Grade available |
|---|---|---|---|---|
| MKH_mas | Masada ostraca, jar inscriptions and letters in CAL (Masada 391–698 as CAL lists them, including the Nabataean Masada 514–515) | CAL, `open-sources/judean-documentary-2026-12-06/cal/` (copy in project files `plan-a-amendment-1/sources/cal/`) | Yadin & Naveh 1989, *Masada I* (not held) | T |
| MKH_kj | Documents from Ketef Jericho (the CAL file) | same | Eshel, Misgav et al. in DJD XXXVIII (2000) (not held) | T |
| MKH_heb27 | Hebrew-language documents in the held DJD XXVII: XḤev/Se 49; the Hebrew copy of XḤev/Se 8 (dedup §3.1); any other DJD XXVII document the editors call Hebrew ("heb") | DJD XXVII scan, `plan-a-amendment-1/sources/` | — (printed edition) | P |
| MKH_heb2 | Hebrew deeds and Hebrew documentary texts in DJD II not already coded in AJ: Mur 7, 24, 29, 36–40, 42–44, 46 and any other Hebrew deed the editors list, all re-screened | DJD II page images (`/tmp/djd2`; bucket path as in v3a) | — (printed edition) | P |

**Already counted.** Mur 22 and Mur 30 are Hebrew deeds already coded in AJ. Amounts already in `aj_amounts.csv` are **not coded again**. A new DJD II amount enters only if it is not an AJ row. The DJD II pooling key stays as in v3a: `DJD2:contracts-Hebrew`.

**Decision for Alex (Q1): the "alleged Qumran" texts.** DJD XXVII prints 4Q342–4Q359 as an appendix (deeds and accounts "ar or heb", e.g. 4Q348 Deed B heb?, 4Q352–358 accounts). The editors doubt that they come from Qumran, and many are accounts with numerals. They are held, but Alex's list did not name them. **Draft default: excluded.** If Alex says yes, they are coded as a separate labelled sub-stratum, MKH_4q. Every run that uses them is then repeated without them.

**Decision for Alex (Q2): Bar Kosiba letters.** Amendment 1 excluded the Bar Kosiba letters from BH (A1 §2.1). Here the Masada letters (CAL "Letters from Masada" 554–556) are inside the v3a class definition ("letters with sums"), but the Bar Kosiba letters stay out. **Draft default:** Masada letters in, Bar Kosiba letters out, so that the scope Alex named is kept. If Alex wants consistency, the alternative is to add the Bar Kosiba letters as MKH_bk.

**Language.** Everything in MKH is Semitic (Aramaic, Hebrew, Nabataean). The Greek sub-stratum stays BH_grk from Amendment 1. CAL is Aramaic only, so any Hebrew Masada ostraca are outside CAL and are **not** held. Their absence is a coverage limit (§7).

### 2.1 Strata and classes

- **MKH** = MKH_mas + MKH_kj + MKH_heb27 + MKH_heb2 (+ MKH_4q only if Q1 is yes).
- **New primary class: AJ+BH+MKH.**
- **Semitic-only class beside it: AJ+BH_sem+MKH.**
- **MKH standalone**, and each sub-stratum reported alone.
- **Pre-70 slice (reported, not decisive).** This slice takes the amounts whose document is dated by its edition, or by find context, to before 74 CE: the Masada items, and any Ketef Jericho or other item the editors date before the fall of Masada. It falls inside the window for 3Q15 (50 BCE–70 CE). Its rates are reported with intervals beside the pooled class. With pre-70 AJ items (none known) it is also run as a class. It enters no decision rule.
- **E (Elephantine)** stays separate and enters only R4e″.

## 3. Coding rules

Amendment 1 §3.1–3.8 apply **unchanged**: double documents, copies, non-amount exclusions, intact numerals, notation, P/I/T text check, dossiers and blind second pass. The additions below cover only the new kinds of text.

### 3.1 Ostraca and jar inscriptions (Masada)

- **What counts.** A number on a jar tag or ostracon is an amount only if it gives a money or weight unit, or is written in a money list that names the unit at the top or in the same entry.
- **What does not count.** Bare numbers on jars, with no unit, are capacity or count marks and are excluded. So are letter-numerals that are owner or batch marks, and numbers in name lists. Commodity measures (seah, log, qab, kor, bat) go in the commodity group (R7″, optional).
- **Repeated tags.** Identical jar tags with the same name and number are separate objects but not separate sums. A tag text that repeats on several jars counts once, and the number of copies is recorded.

### 3.2 Lists and accounts (Ketef Jericho, Masada lists)

- Each line item that gives a money sum is one amount.
- A stated **total** is one more amount only if it is intact and is not a sum the scribe derived from the items. A total that equals the sum of intact items is recorded with `total=1` and excluded from the statistics, so that no value is counted twice. An unexplained total is included.

### 3.3 Hebrew numerals

These are coded as for Aramaic: Hebrew number words are `word`; numeral signs and letter-numerals are `sign`. For DJD II and DJD XXVII the transcription is read on the page image (grade P), as in v3a for DJD II.

### 3.4 Dossiers

Documents with fewer than 5 qualifying amounts pool into these dossiers:
- `MKH:Masada-ostraca`;
- `MKH:Masada-letters`;
- `MKH:Ketef-Jericho`;
- `MKH:DJD27-Hebrew`;
- `DJD2:contracts-Hebrew` (the v3a key).

The key is written to `outputs/sprint2_followup_a2/mkh_dossiers.csv` before extraction.

### 3.5 Second pass

A random 20% of MKH documents (seed 20261208) are coded again by a separate session. That session gets only the source files and the rulebooks (v3a §3, A1 §3, this §3). Agreement is reported. Below 0.90 on inclusion, everything is re-coded before any statistic is computed.

## 4. Runs

Code goes in `scripts/s3a2_*.py`, which imports `s3a1_run`; outputs go in `outputs/sprint2_followup_a2/`.

| Run | Scroll | Documentary class | Purpose |
|---|---|---|---|
| R0″ | L-S2 / A, then v3a R3, then A1 R3p | — | Regression. Must reproduce 7.441 / 0.922 / 6.519, v3a R3 6.494 / 1.138 / 5.356 and A1 R3p 5.902 / 1.234 / 4.668, with the same call order as those runs. Otherwise stop |
| R3m | L-plate | MKH | New stratum, standalone |
| **R3q** | **L-plate** | **AJ+BH+MKH** | **Primary** |
| R3qsem | L-plate | AJ+BH_sem+MKH | Semitic only |
| R4″ | L-plate | A∪AJ∪BH∪MKH | Sensitivity |
| R4e″ | L-plate | AJ+BH+MKH+E | Elephantine added; E reported alone |
| R5″ | L-plate | AJ+BH+MKH, Class B capped to its round concentration | Cap |
| R6″ | L-plate-Milik | AJ+BH+MKH | X 4 = 11 |
| R8″ | L-plate, sign only | AJ+BH+MKH, sign and both | Notation |
| R-PI | R3m, R3q, R3qsem | P + I amounts only | Run **only if** the P + I set is non-empty |
| S-unit″ | R3q | first-written unit as lead | Equivalence rule |
| R-pre70 | L-plate | pre-70 slice (§2.1) | Reported only |
| R-4q | R3q ± MKH_4q | — | Only if Q1 is yes |
| R7″ | L-plate | commodity and count | Optional; runs only if commodity amounts are extracted |

**Both G1d comparisons** are reported for every run:
- the full list: the scroll's 10/44 against the class share among all integer amounts;
- the ≥ 10 slice: the scroll's 8/38 against the class share among amounts of 10 or more.

Each comes with the pooled Jeffreys 95% interval. The number of documentary amounts ≥ 10 is listed by stratum and language.

**Size flag.** The floor is unchanged: 30. If AJ+BH+MKH still has fewer than 30 amounts of 10 or more, every G1a result is labelled thin, and no decision rule is applied to it.

## 5. Decision rules

These are as in Amendment 1 §5, applied to **R3q**:

- **Robust:** R3q, R3qsem, R4″, R4e″ and R5″ agree on the side of ±1, or on the G1d vote. Otherwise the result is baseline-dependent, and the flipping runs are named.
- **Notation-dependent:** R3q and R8″ disagree.
- **Transcription-dependent:** R3q and R-PI (R3q) disagree.
- **G1d failure of (a):** withdrawn only if R3q places **both** 10/44 inside the full-list interval **and** 8/38 inside the ≥ 10 interval. Otherwise it stands.
- **Comparison disagreement:** if the two G1d comparisons disagree again, as in Amendment 1, the result is reported as "fails on the full list, fits among sums ≥ 10". Both intervals are given.

## 6. Predictions, written before extraction

- **P-am4.** MKH adds at least 8 money sums of 10 or more, so that AJ+BH+MKH reaches at least 30. I am not confident of this: Masada may add few money sums.
- **P-am5.** Among new sums of 10 or more, roundness is at least 0.6.
- **P-am6.** No myriads.
- **P-am7.** With MKH added, the scroll's 8/38 stays inside the AJ+BH+MKH ≥ 10 interval, and its 10/44 stays outside the full-list interval. So the G1d split of Amendment 1 persists.

## 7. Limits

- **Transcriptions only.** Masada and Ketef Jericho values are transcriptions only (T), because *Masada I* and DJD XXXVIII are not held.
- **Hebrew Masada ostraca.** These are not in CAL and not held.
- **Date and genre.** Masada (66–74 CE) falls inside 3Q15's window, and its ostraca come from a besieged community's stores and administration. They are not deposit lists. Ketef Jericho spans several periods, as the editors date them.
- **DJD II re-screen.** Mur 24 and the other leases mostly give rents in produce (commodity), so the DJD II re-screen may add few money sums.
