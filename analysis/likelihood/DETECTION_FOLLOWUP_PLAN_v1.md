# Detection-rate follow-ups to Sprint 1: plan v1

Written 6 December 2026 (UTC) on Alex's brief of 02:29Z (item 1), before any Kloner & Zissu 2003 point was converted or matched to an ASI record, before any ʿAtiqot 41 cave was compared with an ASI record, and before any Nikrot Tzurim cave was coded. Freeze record: a line in `FREEZE.txt` (SHA-256 of this file and UTC time). The file is committed alone before any code or output.

This plan extends `LIKELIHOOD_PLAN_v1.md` §3 (Step 2) and its Amendment 1. Everything there holds unless changed here. It changes no grade, status, coordinate, `ratings.csv` row or earlier frozen hash. Nothing out of corridor becomes a candidate.

## 0. Exposure before the freeze (disclosed)

- I read `RESULTS_SPRINT1.md` (all of it), `step2_detection.py`, `asi_common.py`, `asi_rules.py`, `code_all_asi.py` and the Sprint 1 row of `entry_clause_sets_background.csv` for E25, E02, E27, E48, E51 and E56.
- **Kloner & Zissu 2003.** I read the bucket OCR (`pages.jsonl`) of PDF pp. 151–153 and saw that grid lines carry two five-digit numbers. A regex count gave 511 grid lines on PDF pp. 85–307. I converted three already-crosswalked points (KZ 5-1, 6-1 and the Shimon ha-Tsaddiq cave) with EPSG:28191 to check the CRS; the first two land within about 20 m of ASI 102/320 and 102/410, which Sprint 1 already used as identity pairs. No other KZ point was converted or compared.
- **ʿAtiqot 41.** I listed the 26 caves with n_openings ≥ 2 in `caves.csv` and checked which online ASI sheet rectangle, if any, contains each point. I did not open any ASI record near them.
- **Nikrot Tzurim.** The three PDFs (NT 18, NT 12–11, NT 15) have no usable text layer. I OCR'd one test page (NT 18, PDF p. 20: a title page and two panorama captions for a Naḥal Yahel cave survey). No cave was coded.
- **ASI.** I opened ASI 102/320 and 102/410 (both already Sprint 1 identity pairs) to see the record layout.

## 1. Inputs

| Input | Path |
|---|---|
| ASI online dump and sheet list | `gs://copper-scroll-cog-1030/base-rate/asi-online-2026-12-04/` (sha 8703ceef… as in v1) |
| ASI coding | Section B `code()` and `intensity2()`, as copied in `scripts/asi_rules.py` (unchanged) |
| Kloner & Zissu 2003 OCR | `gs://copper-scroll-cog-1030/pdf/Kloner-Zissu-2003-The-Necropolis-of-Jerusalem-in-the-Second--5d652413/pages.jsonl` (source PDF sha 21c0dcdb…); page images `p0NNN.pdf` in the same prefix |
| ʿAtiqot 41 caves | `research/regional/caves_entry25/caves.csv` (sha 16ab5e34… as in v1); ʿAtiqot 41 PDFs at `gs://copper-scroll-cog-1030/atiqot/pdf/vol-041/` |
| Nikrot Tzurim 18, 12–11, 15 | `gs://copper-scroll-cog-1030/open-sources/malham.info/2026-12-03/Nikrot Tzurim {18 – Judea [5f760def], 12-11 – Judean Shephelah [833afe8e], 15 – Judean Shephelah B [fd8dc10b]}.pdf` |
| Sprint 1 E25 background | `outputs/a1_out_of_corridor/entry_clause_sets_background.csv`, row E25 |

SHA-256 of each file is recorded in the results at run time.

## 2. Part A: Kloner & Zissu 2003 against ASI sheets 101, 102, 105, 106

### A1. Units

- A **KZ unit** is one grid pair in the OCR on PDF pp. 80–362: a line with one five-digit number in 12000–14999 (north, hectometres ×10) and one in 15000–17999 (east), in either order. Identical pairs are merged. The unit text runs from its grid line to the next grid line (across page breaks).
- **OCR check.** 25 units drawn at random (seed 20261206) are checked against the page image. The digit error rate is reported. Units whose converted point falls outside all four sheet rectangles are listed and dropped. No other correction.
- **CRS.** Old Israeli (Palestine 1923 Cassini) grid, EPSG:28191, metres = value × 10. Converted to WGS84 with pyproj.
- **Coding** from the unit text (Hebrew, OCR):
  - `tomb`: קבר, קבור, כוך, מקמר, ארקוסול, גלוסקמ, מערת קבורה.
  - `kokhim`: כוך, כוכים, כוכי.
  - `porch` (candidate): עמוד, עמודים, דיסטיל, בין אנט, אנטות, אכסדר, פרוסטיל, סטיו, פילסטר. **Every candidate hit is read by hand** (OCR text, and the page image where the OCR is unclear). It is kept as `porch` only if the text describes columns or pilasters in the entrance façade or a porch/vestibule in front of the entrance. Columns elsewhere (inside a chamber, on a nefesh, loose drums) are not `porch`.

### A2. Matching

- For each unit inside a sheet rectangle, ASI records on sheets 101, 102, 105 and 106 within r = 75, 150 and 300 m. **Primary r = 150 m** (KZ grids are printed to 10 m; ASI points match the two crosswalked KZ tombs to about 20 m).
- `site_detected` = at least one ASI record within r. `feature_described` = at least one ASI record within r whose Section B atom for the feature is y (`tomb` → tomb_rockcut; `kokhim` → tomb_kokhim; `porch` → porch_col). Sensitivity for porch: porch_col or pillar_m.
- **Chance correction (new).** Jerusalem sheets are dense, so a radius match can be chance. For each unit, 200 displaced copies: random direction, distance uniform 1–3 km, kept only if inside the union of the four rectangles (redraw up to 50 times; else dropped). p_chance = mean `feature_described` over displaced copies. Corrected p_d = (p_obs − p_chance) / (1 − p_chance). 95% interval by bootstrap over units (2,000 replicates, seed 20261206), with the displacement draw redone in each replicate.
- **Porch identity check.** For each verified `porch` unit, I identify the ASI record by name and description where one exists (same tomb), and report porch p_d by identity as well as by radius.

### A3. Reporting

- By sheet and pooled. **Sheet 101 is reported apart**, because its authors (Feldstein et al.) differ from KZ. Sheets 102, 105 and 106 are Kloner's own ASI survey, so KZ and ASI are not independent captures there. Their p_d is an upper bound for a dedicated tomb survey by the same team, and is not carried to out-of-corridor sheets.
- Status rules as v1 §3.2: estimate if n ≥ 10, else too few.
- **Sensitivity only (exploratory):** the tomb-entry q* (E02, E27, E48, E51, E56) recomputed with q* = 1 − (1 − q)^(1/p_d) using the corrected p_d for the entry's most detectable atom, at q25 full+systematic from Sprint 1. LR_upper = 1/q*. Reported beside the uncorrected values; nothing applied.

## 3. Part B: qualifier detection for caves (E25)

### B1. The 26 multi-opening ʿAtiqot 41 caves

- **Units:** the 26 rows of `caves.csv` with lineage containing "Atiqot 41", row_kind = cave and n_openings ≥ 2: II/2, II/3, III/3, III/11, IV/1, IV/17, IV/21, V/12, V/19, V/49, V/50, V/64, VI/43, VI/45, VI/47, VI/52, VI/53, VII/3, VIII/3, VIII/29, VIII/36, VIII/46, VIII/47, X/51, XII/53, XIV/12. Secondary units: the ʿAtiqot 41 rows with pillar = yes that are not already listed.
- **Coverage:** each unit is placed on the online ASI sheet whose rectangle contains it, or coded `no online sheet`.
- **Hand match:** for each covered unit, every ASI record within 1,000 m is read (English and Hebrew). Identity is coded `same` (the ASI record names or describes this cave: matching name, number, or a specific detail such as finds, size, position on the cliff), `possible` (an ASI cave record nearby with nothing that contradicts or confirms), or `none`. The ʿAtiqot 41 report text may be read to compare details.
- For each `same` or `possible` pair, the ASI record is read by hand for: cave named (y/n), two or more openings stated (y/n), pillar stated (y/n). Hand reading, not the regex, decides; the regex value is reported beside it.
- **Estimates:** p_d(two openings | cave identified) and p_d(pillar | cave identified), Jeffreys 95% intervals, first with `same` only, then with `same` + `possible`.

### B2. Nikrot Tzurim 18, 12–11 and 15

- **OCR:** tesseract 5 (heb+eng), 300 dpi greyscale, every page. OCR text stays in private scratch, not the repo.
- **Unit:** a cave or cave complex given its own description (its own heading, number or paragraph) in an article. Caves only listed in a table without description are counted but not coded.
- **Coding per unit** (from text; plan or section on the page image read only where the text does not state the count):
  - `n_openings`: number of separate openings to the outside that a person can pass (entrances, passable shafts). Unpassable cracks and light holes are not counted. Values: number, or `m` if neither text nor plan shows it.
  - `pillar`: rock pillar or support left standing, or a built pillar (y / n / m). Kind recorded.
  - `built_partition` (y / n / m).
  - `period`: as stated; `window` = y if the text names Hellenistic, Hasmonean, Early Roman, Herodian, Second Temple or the Bar Kokhba revolt period finds; `partly` if "Roman" unqualified; else n/m.
  - `place`: name and, if printed, grid (Old Israeli or ITM, by value range), converted to WGS84; else the named place.
  - `article`, `page`.
- **ASI match:** units with a point or a named place on an online sheet are matched by hand as in B1 (all ASI records within 1,000 m of the point, or ASI records with the same name). Same identity grades and the same per-pair coding.
- **Outputs:** (a) qualifier p_d from NT pairs, alone and pooled with B1; (b) out-of-corridor base rates among described caves: share with ≥ 2 openings, with a pillar, with both, and with both and window-dated finds, by volume and region (corridor box as in `09 Base-rate` README rule 5).

### B3. E25 bounds

Using Sprint 1's E25 q25 (full+systematic, 0.0338) and its cave p_d (0.37):

1. Sprint 1 rule: q* = 1 − (1 − q)^(1/p_cave).
2. Joint detection: p_joint = p_cave × p_2op × p_pillar (B1+B2 pooled, `same` + `possible`), q* = 1 − (1 − q)^(1/p_joint), at the point estimate and at both ends of the interval (product of lower ends, product of upper ends). q* is capped at 1.
3. Read correction from Section B (1 of 16 out-of-corridor E25 rule hits held on reading): the same three values with q × 1/16 as a lower variant.
4. A direct base-rate route that does not use ASI: expected count of caves with both qualifiers per 2.5 km district = (caves per km² in the dedicated survey area) × (share with both qualifiers) × π·2.5². Converted to P(at least one) by Poisson. Cave density uses the ʿAtiqot 41 survey area if a surveyed area is printed in the volume; otherwise this item is reported as not computable.

LR_upper = 1/q* for each. All E25 numbers are reported as bounds, not as a measured LR.

## 4. Rules

- Outputs hold ids, codes, counts and rates only. No ASI, KZ or NT text in the repo.
- Anything not specified here is labelled exploratory in the results.
- Nothing here changes `ratings.csv`, a status, a coordinate, a frozen file or a hash. Disagreements with adopted grades are listed for Alex only.
- One dated session note goes to Drive Session Notes.
