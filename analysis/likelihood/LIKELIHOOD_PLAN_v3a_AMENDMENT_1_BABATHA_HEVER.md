# Plan v3a, Amendment 1: Babatha and Naḥal Ḥever stratum (BH) — DRAFT, not frozen, not run

Drafted 2026-12-06, at Alex's request of 04:55Z. **Status: draft.** It will be frozen once Alex approves it. The freeze is its SHA-256 and UTC time, added as a new line to `FREEZE.txt` with this file committed alone. No amount from the new sources is extracted or scored before that.

This amendment does not edit `LIKELIHOOD_PLAN_v3a_JUDAEAN_BASELINE.md` or its frozen hash. Everything in v3a stands unless a section below replaces it. The v3a results (`RESULTS_SPRINT2_FOLLOWUP_A.md`, merged in #219) stay as they are. This amendment adds runs; it does not re-run the old ones.

Purpose: v3a's AJ class has only 9 money amounts of 10 or more, and 5 of those 9 are Bar Kokhba contract prices. This amendment adds the Babatha, Salome Komaise and other Naḥal Ḥever documents (c. 93–135 CE), mainly to enlarge that subset of 10 or more.

## 0. Exposure disclosure

- **v3a results.** I know all of them: AJ round 7/9, typological 1/36, R3 log10 BF(a:b) 6.49 and a:c 1.14, and the rest of `RESULTS_SPRINT2_FOLLOWUP_A.md`.
- **What I have handled from the new sources.** I downloaded the papyri.info EpiDoc XML for P.Babatha 5, 11–35 (including 28–30tpl and 32A) and P.Hever 60–73. From those files I read only:
  - identifiers;
  - `div` structure (inner and outer textparts);
  - the total count of `<num>` tags (121 across the files).

  I read no numeral value and no amount. I have not opened the CAL files.
- **What I recall from general reading.** These are memories, not checked, and they will be coded only from the texts:
  - P.Yadin 17: a deposit of 300 denarii.
  - P.Yadin 18: a dowry of 200 denarii.
  - P.Yadin 11: a loan of 60 denarii.
  - P.Yadin 10 (Aramaic ketubba): 400 zuz.

  All four are round. So I expect BH roundness to be high (§6, P-am1).

## 1. Scroll side (unchanged from v3a)

The lists are L-plate, L-plate-Milik and L-S2, exactly as in v3a §1, built by `s3a_run.scroll()`. The 10-or-more slice is new here:

| List | Weight amounts | Typological share (all integer leads) | Leads ≥ 10 | Typological share among leads ≥ 10 |
|---|---|---|---|---|
| L-plate | 45 | 10/44 | 38 | 8/38 (12, 12, 40, 40, 40, 70, 70, 70) |
| L-plate-Milik | 45 | 9/44 | 38 | 7/38 |

The two 7s drop out of the ≥ 10 slice.

## 2. New sources and strata

### 2.1 Sources

| Code | What | Held copy | Edition it stands in for |
|---|---|---|---|
| BH_grk_yadin | P.Babatha (= P.Yadin) 5, 11–27, 31–35, 32A, 37, Greek | papyri.info EpiDoc XML, CC BY 3.0. Bucket `open-sources/papyri/` and `open-sources/judean-documentary-2026-12-06/papyri/`; copy in project files `plan-a-amendment-1/sources/ddbdp/` (43 files with INDEX.txt) | Lewis 1989, JDS 2 (not held) |
| BH_grk_hever | P.Hever 60–73, Greek (DJD XXVII part II) | same | Cotton & Yardeni 1997, DJD XXVII (not held) |
| BH_sem | XḤev/Se 7–37 and 50 (Aramaic and Hebrew-script docs that CAL includes); P.Yadin 1–4 and 6–10 (Nabataean and Aramaic, JDS 3); the Aramaic and Nabataean subscriptions to Greek P.Yadin | CAL transcriptions in bucket `open-sources/judean-documentary-2026-12-06/cal/` | DJD XXVII part I; Yadin et al. 2002, JDS 3 (not held) |

**Excluded or missing.**
- P.Babatha 28–30 ("tpl") are three copies of one Greek judicial formula, and P.Babatha 36 is not in papyri.info. All four are left out.
- P.Hever 65 is the same document as P.Babatha 37. It is coded once, as P.Babatha 37.
- Hebrew-language documents are not in CAL, so they are missing. These include P.Yadin 44–46 and XḤev/Se 49.
- Bar Kosiba letters, Murabbaʿat deeds and Masada ostraca in the CAL set are **not** part of BH. Murabbaʿat is already coded from DJD II in AJ, so adding it again would count it twice. Masada and Ketef Jericho are left for a later amendment.

**The archive.org link for DJD XXVII** (`aramaichebrewgre00unse`) could not be tested from this session. The network proxy refused archive.org. The acquisition search found no free DJD XXVII scan on archive.org, so this item may be lending-only. If Alex can open it, it becomes the print check for BH_sem and BH_grk_hever (§3.6).

**Language.** v3a §2.1 limited AJ to Aramaic, Hebrew and Nabataean. This amendment adds Greek documents from the same archives as a labelled sub-stratum. The reason is that the Babatha and Salome Komaise archives mix Greek and Aramaic deeds of the same Jewish parties and the same transactions. Every run that uses Greek is repeated without it (§4).

### 2.2 Strata

- **BH** = BH_grk_yadin + BH_grk_hever + BH_sem: the new Babatha / Naḥal Ḥever stratum.
- **BH_sem** = Semitic only; **BH_grk** = Greek only.
- **AJ36** = the 36 v3a amounts, unchanged (TAO, DJD II).
- **AJ+BH** = pooled. This is the **new primary class**.
- **AJ+BH_sem** = pooled, Semitic only. This is the language sensitivity class.
- **E** (Elephantine, G_eleph) stays a separate stratum. It enters only R4e′.

## 3. Coding rules (v3a §3 plus the following)

### 3.1 Double documents (scriptura interior / exterior)

- **One count per sum per contract.** Each distinct sum in a contract is counted once, however many times it appears in the interior text, the exterior text, the subscriptions or the restatements.
- **Which copy supplies the value.** Use the exterior text if the numeral there is intact (§3.4). Otherwise use the interior text if it is intact there. If both copies are intact and differ, exclude the sum and log both readings. If neither copy is intact, exclude the sum.
- **Subscriptions.** A sum repeated in an Aramaic or Nabataean subscription to a Greek deed counts once, under the deed. A subscription supplies the value only if neither the inner nor the outer text has it intact. The subscription's language then sets that amount's language stratum (for the Semitic-only runs).
- **Restatements are not new sums.** These do not add a new amount: "the aforesaid sum", receipts that restate the principal, penalties stated as "double" the principal, and repeats of the sum in a guarantee clause.
- **Equivalences are one amount.** If the same sum is given in two units (e.g. "x denarii, which are y tetradrachms"), it is one amount. Its lead value is the number in the largest unit (v3a §3.3, as for Mur 30). Sensitivity S-unit codes it in the first-written unit instead.
- **Distinct sums are separate amounts.** Examples: a dowry and a separately stated gift; a loan and a fixed penalty sum stated as a number.

### 3.2 Copies and duplicates across documents

- A text that the editors call a copy, draft or duplicate of another held text is not coded. Examples are the "tpl" items and P.Hever 65 = P.Babatha 37.
- Separate deeds for separate transactions are separate documents, even when they have the same parties and the same sum. Examples are monthly maintenance receipts and two parallel date-crop sales.

### 3.3 Non-amount exclusions

These numbers are not amounts and are never coded:

- dates: day, month, regnal year, consular year, provincial-era year (e.g. "year x of the province of Arabia"), and Bar Kosiba era years;
- ages and durations (years, months, days of a term);
- counts of witnesses, signatories or persons;
- interest rates and rates per hundred or per month (a rate is not a sum; the principal it applies to is coded if stated);
- line, column, fragment, parcel and document numbers; boundary or plot numbers; any number inside a personal or place name;
- counts of items that are not money or weight (e.g. "two date orchards").

Commodity and land measures (seah, kor, saton, beth-seah, area) go in the commodity group, as in v3a §3.2. They run only in the R7′ branch, which is optional.

### 3.4 Intact numerals

**EpiDoc (Greek).** A numeral is excluded if any of its characters is inside, or partly inside, any of the following:
- `<supplied>`, of any reason;
- `<gap>` next to the numeral within the same word;
- `<unclear>`;
- `<choice>` where `<corr>` or `<reg>` changes the numeral's value. If the change is only orthographic, the numeral is included.

A numeral is coded from `<num value>` when the tag is present. When it is absent, the numeral is read from the Greek letter-numerals or number words.

**CAL (Aramaic and Nabataean).** CAL gives numeral signs as Arabic digits. A numeral is excluded if any digit or letter of it is inside `[ ]`, under a dot or circle, or marked uncertain.

### 3.5 Notation

- **Greek.** Alphabetic numerals, with or without a keraia or the `<num>` tag, are coded `sign`. Spelled-out number words are coded `word`. Many Babatha deeds give a sum both ways, e.g. "δηνάρια διακόσια, (δην.) σ". In that case the amount is coded `both`. In R8′, sign-only, it counts as a sign amount.
- **Semitic.** As in v3a: CAL digits are `sign`, number words are `word`.

### 3.6 Text check: how numerals are checked against the printed edition

No printed edition and no plates are held. The DDbDP and CAL files are editors' transcriptions: layer 2 in the project's terms, not the papyrus. So each included amount is graded:

- **P (print).** The value was read on a page of the printed edition: Lewis 1989, Yadin et al. 2002, DJD XXVII, or the archive.org copy if it can be opened. Page and line are recorded.
- **I (image).** The numeral was read on a Leon Levy Dead Sea Scrolls Digital Library image (deadseascrolls.org.il; free to view, not to republish) or an IAA plate image. The image ID is recorded. This needs the numeral visible and legible on the image. Reading the ink of a Greek or Aramaic papyrus is harder than reading a printed transcription, so an image check only confirms the value. A sum that cannot be confirmed on the image stays at grade T.
- **T (transcription only).** The value comes from DDbDP or CAL alone.

All runs are reported twice: with all graded amounts (P + I + T), and with **P + I only**. A result that holds only with T amounts is reported as "transcription-dependent". The Leon Levy and CAL sites could not be reached from this session, so grades I and P are done in a session or on a device that can reach them.

### 3.7 Dossiers

The document unit is one papyrus, after the merges of §3.1–3.2. Documents with fewer than 5 qualifying amounts are pooled by archive:

- `BH:Babatha` (P.Yadin);
- `BH:Salome-Komaise` (P.Hever 60–65 and XḤev/Se 12, as DJD XXVII assigns them);
- `BH:Hever-other` (the rest of XḤev/Se).

The key is written to `outputs/sprint2_followup_a1/bh_dossiers.csv` before extraction.

### 3.8 Second pass

A random 20% of BH documents (seed 20261207) are coded a second time. The second coder is a separate session that is given only the document list, the source files and this amendment, and not the first-pass table. The v3a second pass was not blind, so this one must be.

Agreement on inclusion and on value is reported. If agreement on inclusion is below 0.90, the full BH set is re-coded before any statistic is computed.

## 4. Runs

Statistics and code are as in v3a §4.1 (`s2_generator` functions through `s3a_run.g1x`, unchanged). New code goes in `scripts/s3a1_*.py`. Outputs go in `outputs/sprint2_followup_a1/`.

| Run | Scroll list | Documentary class | Purpose |
|---|---|---|---|
| R0′ | L-S2 / A | — | Regression: must reproduce 7.441 / 0.922 / 6.519, and v3a R3 must reproduce 6.494 / 1.138 / 5.356. Otherwise stop |
| R3s | L-plate | BH | New stratum, standalone |
| **R3p** | **L-plate** | **AJ+BH** | **Primary** |
| R3sem | L-plate | AJ+BH_sem | Language sensitivity (Semitic only) |
| R4′ | L-plate | A∪AJ∪BH | Sensitivity |
| R4e′ | L-plate | AJ+BH+E | Elephantine added; E is reported alone as before |
| R5′ | L-plate | AJ+BH, Class B capped to the AJ+BH round concentration | Pre-registered cap |
| R6′ | L-plate-Milik | AJ+BH | X 4 = 11 |
| R8′ | L-plate, sign only | AJ+BH, sign and both | Notation-matched |
| R-PI | each of R3s, R3p, R3sem | P + I amounts only | Print and image check (§3.6) |
| S-unit | R3p | first-written unit as lead | Equivalence rule |
| R7′ | L-plate | AJ+BH commodity and count | Optional; runs only if commodity amounts are extracted, otherwise reported as not run |

**Slice of amounts ≥ 10.** For R3s, R3p, R3sem and R-PI, report:

- **Roundness.** log10 BF(a:b) from roundness alone (`log10BF_ab_round_only`; its denominator is already amounts ≥ 10). Also report the combined G1a+b value. List the number of documentary amounts ≥ 10, and how many come from each stratum and each language.
- **Typological share among amounts ≥ 10.** The scroll's 8/38 (Milik 7/38) against the class's share among amounts ≥ 10, with the pooled Jeffreys 95% interval for both. This sits beside the full-list comparison: the scroll's 10/44 against the class's share among all integer amounts.

**Size flag.** If the pooled AJ+BH class has fewer than 30 amounts ≥ 10 after the exclusions, every G1a result is labelled "thin", and no decision rule is applied to it.

## 5. Decision rules

The thresholds are those of v3a §4.3, applied to **R3p**:

- **Robust.** A result is robust if R3p, R3sem, R4′, R4e′ and R5′ agree on which side of ±1 it falls (or on the G1d vote). Otherwise it is baseline-dependent, and the runs that flip it are named.
- **Notation.** If R3p and R8′ disagree, the result is notation-dependent.
- **Transcription.** If R3p and R-PI (R3p) disagree, the result is transcription-dependent.
- **G1d failure of (a).** This v3a result is withdrawn only if R3p places the scroll's typological share (10/44) inside the AJ+BH interval **and** the ≥ 10 slice (8/38) is inside the ≥ 10 interval. Otherwise it stands.

## 6. Predictions, written before extraction

- **P-am1.** BH roundness among amounts ≥ 10 is at least 0.6, because deeds state prices, dowries and loans in round hundreds of denarii (§0 memory). If so, R3p log10 BF(a:b) stays at or above 1.
- **P-am2.** BH has no myriads.
- **P-am3.** The BH typological share among amounts ≥ 10 is below 0.10. If so, the scroll's 8/38 (0.21) stays outside the AJ+BH ≥ 10 interval, and the G1d failure of (a) stands.

## 7. Limits

- **Date.** BH is 60–100 years after the latest proposed date for 3Q15 (68 CE). Its sums are Roman-provincial private-law sums (denarii and tetradrachms), not temple or deposit lists.
- **Transcriptions only.** All BH values are editors' transcriptions until graded P or I.
- **Missing documents.** Hebrew-language documents are missing (CAL is Aramaic only). The coverage of DJD XXVII's Aramaic part is CAL's, not the volume's.
- **Archives.** Pooling small documents into three archive dossiers hides variation between documents in the same archive.
