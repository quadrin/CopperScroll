# Likelihood framework, Sprint 1: analysis plan v1

Written 5 December 2026 (UTC), before any detection pair was matched, any background rate was computed for a clause set, any synthetic scroll was drawn, or any candidate was scored. Freeze record: `FREEZE.txt` (SHA-256 of this file and UTC time). The file is committed alone before any analysis code or output.

## 0. Scope and rules

- This framework sits beside the R/P/F/D/U rubric (`research/assessments/evidence_components/RUBRIC.md`, with Amendment A1 and the D date class). It does not replace any grade and changes no rating, status, coordinate or atlas value. Where a number here disagrees with an adopted grade, the disagreement is listed for Alex's review (§6). Nothing is applied.
- **No priors on locations.** Every location quantity is a likelihood ratio (LR) against an explicit background model, or a false-match probability. No probability that "entry X is at place Y" is computed.
- Detection parameters use the Jeffreys reference prior Beta(½, ½) for interval estimates only. This is a convention for binomial intervals, not a belief about any place.
- **`m ≠ no` is kept.** Silence is never coded as absence. Silence enters only through a detection probability: if a survey of a given class records a feature with probability p_d, then silence multiplies the likelihood of "present" by (1 − p_d). It never sets it to 0.
- Quarantine rule of `09 Base-rate` holds: nothing out of corridor becomes a candidate.
- **Copyright.** ASI text, sheet-introduction quotations, the Adler table and Mishnah text are not committed to the public repo. Code reads them from `/mnt/project-files/base-rate/…` (mirror of `gs://copper-scroll-cog-1030/base-rate/…`) and from the Sefaria public export. Committed outputs hold ids, codes, counts and rates only.
- Anything done after the freeze that this plan does not specify is labelled **exploratory** in the results.

## 1. Inputs (SHA-256 at freeze)

| Input | Path | SHA-256 (first 16) |
|---|---|---|
| ASI online dump, all 153 sheets | `base-rate/asi-online-2026-12-04/asi_online_all_maps_2026-12-04.json.gz` | 8703ceef3d118a99 |
| ASI sheet list (in/out of corridor) | `base-rate/asi-online-2026-12-04/maps.csv` | read at run |
| Section B coded records (out of corridor), regression target | `base-rate/asi-sectionB/asi_records_coded.csv` | ef837ceeb51fd4c7 |
| Section B rules | `base-rate/asi-sectionB/scripts/section_b.py` | 5100929729b7fbd9 |
| Adler 2011 Table 1 coded | `base-rate/miqwaot/adler2011_table1.csv` | 0f2cb2a87bb2dee6 |
| Hachlili 2005 units | `base-rate/tombs/hachlili2005_units.csv` | 29df22e0f78012f6 |
| Shivtiel 2019 units | `base-rate/hiding/shivtiel2019_units.csv` | 310f96138a3c8881 |
| Caves lane (ʿAtiqot 41 and others) | `research/regional/caves_entry25/caves.csv` | 16ab5e3437f317fc |
| HA-ESI features | `research/regional/haesi_features/features.csv` | 85af61f824dcedde |
| Kloner & Zissu 2003 observations | `research/sources/kloner_zissu2003_targeted_2026-10-12/tomb_observations.csv` | 31b5a972a67c04b0 |
| Adopted ratings | `research/assessments/evidence_components/ratings.csv` | dd18b029430dc683 |
| Landmark lexicon | `tables/landmark_lexicon_index.csv` | 5a2020c5962c653d |
| Candidate points | `atlas/app/atlas-data.json` (`places`) | 58a73d4ed1d2f6df |
| Land mask | Natural Earth 10 m land (same file as Section B) | 1ac90796408bc6ad |
| Mishnah, Hebrew, 63 tractates | Sefaria public export `gs://sefaria-export/json/Mishnah/Seder */*/Hebrew/merged.json` | per-file hashes in `outputs/corpus_manifest.csv` |

## 2. Shared coding

- Every ASI record on all 153 sheets (corridor sheets included) is coded with the Section B functions `code()` and `intensity2()` copied unchanged from `section_b.py`. **Regression check:** the copy must reproduce `asi_records_coded.csv` exactly for the 18,127 out-of-corridor records (all feature, clause and window columns). If it does not, the run stops.
- Survey-intensity class (`full`, `systematic`, `partial`, `unknown`) is assigned to the 12 corridor sheets by the same `intensity2()` rule. The rule is not changed.
- Codable atoms (Section B columns): `cave` (= cave_natural or chamber_rockcut), `tomb` (tomb_rockcut), `kokhim` (tomb_kokhim), `cistern`, `pool` (pool_reservoir), `miqveh`, `spring`, `spring_tunnel`, `pillar` (pillar_m), `two_openings`, `facing`, `porch` (porch_col), `monumental`, `twin_pool`, `spring_mouth`.
- Distances use a local equirectangular approximation (110.6 km per degree latitude, 94.7 km per degree longitude, as in Section B).

## 3. Step 2: detection probability for `m`

### 3.1 Pairs

A **pair** is a feature documented by a reference source (the "first capture") at a point that lies inside the rectangle of an online ASI sheet (the "second capture"). Reference sources and feature classes:

| Ref. source | Units used | Feature class tested in ASI | How the ASI record is found |
|---|---|---|---|
| Adler 2011 Table 1 | one unit per distinct site point (rows with lat/lon) | `miqveh` | radius r |
| ʿAtiqot 41 caves (caves lane rows with lineage containing "Atiqot 41", coord_ok = yes) | each cave row; clusters excluded | `cave`; and, for rows with n_openings ≥ 2, `two_openings`; for rows with pillar = yes, `pillar` | radius r |
| HA-ESI features | each located feature row | its `feature_type` mapped: cistern→`cistern`; pool/reservoir→`pool`; ritual bath→`miqveh`; tomb/burial cave→`tomb`; cave→`cave` (other types not used) | radius r |
| Hachlili 2005 units + Kloner & Zissu 2003 observations | units with an ASI crosswalk (`dup_of` or `existing_crosswalk_and_exposure` naming an ASI sheet/site) | porch_columned→`porch`; kokhim = yes→`kokhim` | the crosswalked record (identity), not radius |
| Hachlili 2005 out-of-corridor kokhim units; Shivtiel 2019 units | name match: the unit's site name (normalised: lower case, diacritics and hyphens removed, "Ḥorvat/Horvat/H." and "Kh./Khirbet" stripped) equals an ASI English site name on a sheet of the right region | `kokhim` (Hachlili); `cave`, `pillar`, `two_openings` (Shivtiel, where the unit codes y) | identity if exactly one ASI name matches; otherwise "unmatched" and reported, not counted |

- **Radius r = 300 m** primary (ASI and Adler points are printed to 100 m; HA-ESI precision 100 m). Sensitivity: 150 m and 600 m.
- **Two stages.** (a) *Site detection*: at least one ASI record within r (or the crosswalked record exists). (b) *Feature description*: among detected units, at least one ASI record within r (or the crosswalked record) codes the feature class `y`. Overall p_d = (b) over all pairs.
- ASI date is not required. Detection is about the physical feature.

### 3.2 Estimates

- For each feature class × intensity class: k/n and Jeffreys 95% interval. Cells with n < 10 are reported as **too few to estimate**, with the number of pairs needed for a 95% half-width of 0.10 at the observed p (or at p = 0.5 if k/n is 0 or 1).
- Also pooled over intensity per feature class (labelled pooled), and a logistic model `detect ~ feature_class + intensity_class` fitted only on cells with n ≥ 10 and only if at least two intensity classes qualify; report coefficients with profile-likelihood 95% CIs and the likelihood-ratio test for intensity.
- **Silence factor** per class: (1 − p_d) with its interval. This is the factor by which ASI silence multiplies the likelihood that the feature is present.

### 3.3 Known biases (stated now, measured where possible)

- Adler 2011 compiled some rows from ASI volumes. Those pairs are not independent and push p_d up. Adler's per-row sources are not in the coded table, so the miqveh p_d is an **upper bound**.
- Excavated features (HA-ESI, many Adler rows) can be buried and invisible to a surface survey. That is part of the real detection process for the kind of feature the entries describe and is kept, but the result is reported by reference source so the two processes can be told apart.
- The Hachlili/KZ tomb units are famous Jerusalem tombs. Detection of famous features overstates detection of ordinary ones.

### 3.4 Negative observations

Held negative excavations and searches (for example the Gobat School work in HA-ESI 125, the 1960 Allegro expedition footprints, the Jerusalem coverage ledger's "reached" targets) do not estimate ASI detection, because no feature is known to exist at them. They are listed in `outputs/negative_observations.csv` with the spot, method, depth reached and the entry branch, as high-detection absence observations for Sprints 2–3. No number is fitted to them in Sprint 1.

## 4. Step 4: look-elsewhere calibration

### 4.1 Entry clause sets (the matching rules)

- **Section B sets, exactly as in `run_b.py`:** E25 cave ∧ pillar ∧ two_openings; E51 tomb ∧ porch ∧ pillar; E27 tomb ∧ monumental; E55 pool ∧ twin_pool; E58 spring_tunnel ∨ (spring ∧ spring_mouth); E11/E60 (pool ∨ cistern) ∧ tomb.
- **Every other entry:** atoms from its lexicon terms (`entries_puech` column; Lefkovits/Puech numbering), by this fixed term → atom map: mearah→cave; qever, beit_mishkav, mishkan→tomb; kokh→tomb ∧ kokhim; nefesh, yad→tomb ∧ monumental; bor, shit, shuhah→cistern; berekhah, ashiah, yam_basin→pool; miqveh_tevilah→miqveh; mayan, mabbua→spring; amud→pillar; stoa, exedra, peristylon→porch. All other terms carry no ASI atom. An entry's set is the conjunction of its atoms. An entry whose terms give no atom, or only `pillar`/`porch` with no feature atom, is **not ASI-codable** and is listed.
- **Entry type** = the entry's feature atom, in the order miqveh > spring > tomb > cave > pool > cistern (first present).
- **Date variant:** primary = any ASI date (candidate matches do not require an ASI date). Secondary = ASI window `y` or `partly`.

### 4.2 Background (false-match) probability

For a clause set S and an intensity class c:
- **Record rate** λ_S,c = matching ASI records per km² of land on sheets of class c (out-of-corridor and corridor sheets reported separately and together).
- **District false-match probability** q_R(S, c) = the share of random points that have at least one matching ASI record within R. Points: 20,000 per class, uniform over sheet rectangles of class c intersected with the land mask; seed 20261205. **R = 2.5 km** primary (the rubric's P component rates a district); sensitivity R = 1 km and 5 km. This empirical q keeps the clustering of real records; the Poisson value 1 − exp(−λ πR²) is reported beside it.
- **Detection-corrected** q*_R: λ* = −ln(1 − q_R) / p_d, q* = 1 − exp(−λ*), using the Step 2 p_d of the entry's feature atom and the class c (pooled p_d if the class cell is too small; uncorrected and flagged if the feature class has no estimable p_d). For the multi-atom sets the correction uses the feature atom only; qualifier detection (pillar, openings, porch) is lower still, so q* is a lower bound on the true background for those sets.

### 4.3 Null 1: shuffled entries

The multiset of atoms over all codable entries is permuted among those entries, keeping each entry's number of atoms and requiring each pseudo-entry to keep exactly one feature atom (cave, tomb, cistern, pool, miqveh, spring, spring_tunnel); qualifier atoms are shuffled among pseudo-entries. 1,000 permutations. For each pseudo-entry, q_R is computed in `full` + `systematic` sheets pooled (the classes where survey coverage is stated). Report: the distribution of mean q_R per scroll under shuffling, and the rank of the real scroll's mean q_R in it, overall and per entry type.

### 4.4 Null 2: 100 synthetic scrolls from real period phrases

- **Corpus.** The Hebrew Mishnah (63 tractates, Sefaria export). It is c. 200 CE, but it codifies Second Temple practice and describes Second Temple installations (Middot, Tamid, Shekalim, Eruvin, Mikvaot, Ohalot, Bava Batra). It is the largest held corpus of period Hebrew landmark phrases. Its limits (legal, not topographic, register) are stated with the results.
- **Normalisation.** Remove HTML, niqqud and cantillation; split segments into tokens on whitespace and maqaf; allow up to three proclitic letters from ו ה ב ל מ ש כ before a lexeme.
- **Landmark lexemes** (unpointed): cave: מערה, מערת, מערות; tomb: קבר, קברו, קברים, קברות, כוך, כוכין, כוכים (the last three also set kokhim); cistern: בור, בורות, שיח, שיחין; pool: בריכה, בריכת, בריכות; miqveh: מקוה, מקואות, מקווה, מקוואות; spring: מעין, מעיין, מעיינות, מעינות.
- **Qualifiers**, within ±6 tokens of the landmark in the same segment: pillar: עמוד, עמודים, עמודין; facing: צפון, צפונה, צפונית, דרום, דרומה, דרומית, מזרח, מזרחה, מזרחית, מערב, מערבה, מערבית; two_openings: שני or שתי or שנים or שתים within 2 tokens of פתח, פתחים, פתחין, פתחי; porch: אכסדרה, סטיו, אסטווא; monumental: ציון, or נפש within 3 tokens of a tomb lexeme; twin_pool: שתי or שני within 2 tokens of בריכות; spring_mouth: פי or מוצא within 2 tokens of a spring lexeme.
- **Phrase** = one landmark occurrence with its qualifier atoms. Its type is its landmark atom.
- **Synthetic scroll.** For each entry type t with n_t real codable entries (§4.1), draw n_t phrases of type t at random without replacement within a scroll. 100 scrolls, seed 20261205. If a type has no Mishnah phrases (spring_tunnel), the real set is kept and flagged.
- **Report per entry type:** false-match rate = mean q_R(S) over synthetic entries of that type (with the 2.5–97.5 percentile range over scrolls), and per scroll the number of entries with q_R ≥ 0.5 (an entry that a random district would "match" more often than not).

### 4.5 Where the current best candidates sit

- **Rows scored:** every `ratings.csv` row with F = 2 or 3 (a specific recorded feature). Candidate point from `atlas-data.json` places.
- For each row, using its entry's clause set S: (a) q_R and q*_R in the sheet class of the candidate's point (corridor sheets included; if the point is on no online sheet, use pooled `full` + `systematic`); (b) the percentile of q_R among the 100 synthetic scrolls' entries of the same type; (c) **LR_upper = 1 / q*_R**: the largest LR that a match on the codable clauses can carry against a random district of the same survey class, assuming the feature is documented at the true site. It covers only the codable clauses; relations that ASI cannot code (side, neighbour, depth, count) could raise the real LR, but that is unmeasured; (d) **look-elsewhere p**: p_LE = 1 − (1 − q*_R)^N, where N = the number of candidate rows for that entry in `ratings.csv` (a lower bound on districts searched).
- Also reported: whether an ASI record within R of the candidate itself matches S (yes / no ASI coverage / no record matches). This is descriptive.

## 5. Step 7 and part of Step 6

### 5.1 Value of information

For each item on the acquisition list (Corbo 1989 pp. 29–30; Reich 2013; Dagan 1992 *Map of Lakhish* print; Zissu 2000/2001 MYS 10; Avni & Zissu 1999/2016; Hamilton 1935; Schultz 2004; Conder 1875; Amit 1994):
- State the question it settles, the rows it touches, and the outcomes o (binary unless stated).
- P(o): from a held reference-class frequency where one exists (named); otherwise 0.5, flagged **uninformed**.
- Δ(o) = |change in log10 LR| for the affected quantity under outcome o, computed from Sprint 1 numbers (q*_R, p_d, k/n base rates). Where the item settles a negative observation, Δ uses the detection logic of §3: settling that a search reached the target with detection p changes log10 LR by log10(1/(1 − p)).
- P(settle) = probability that the source contains the needed datum (plan, page, figure, stratum), from a reference class where held, else 0.5 flagged **uninformed**.
- **Score** = P(settle) × Σ_o P(o) Δ(o), in log10 LR units ("expected shift in bans"). Access type and cost are listed but not in the score.
- **Sensitivity:** recompute ranks with every uninformed probability set to 0.25 and to 0.75; report Kendall's τ against the primary rank.

### 5.2 Pre-registered predictions

A separate file `PREDICTIONS_v1.md` is written after the Step 2 and Step 4 numbers exist and before any listed source arrives, then frozen with its own SHA-256 and UTC time. Each prediction gives: the source, a yes/no proposition with an exact resolution rule, a probability, the reference class it came from, and what each outcome would change. Minimum: Dagan 1992 north-facing opening at ASI 98/157; Reich 2013 east-facing share among corridor double-entrance baths. Scoring: Brier score per prediction and for the set, against the climatological baseline (all p = base rate), when sources arrive.

## 6. Disagreements with adopted grades (listed, not applied)

A row is listed when any of these holds:
1. F ≥ 2 and LR_upper < 3: the documented match is on clauses that a random district of the same survey class matches often.
2. F ≥ 2 and p_LE > 0.5: given the number of candidates tried for the entry, a match this good was more likely than not by chance.
3. U = "not unique" while q*_R < 0.05, or U = "untested" while q*_R > 0.5: the background measured here points the other way from the U value.
4. Step 2 gives p_d with an upper 95% bound < 0.5 for a feature class whose silence a row's basis text treats as informative.
Each listed row gives the grade, the number, and the single test that would decide between them.

## 7. Outputs

`analysis/likelihood/`: `LIKELIHOOD_PLAN_v1.md`, `FREEZE.txt`, `scripts/`, `outputs/*.csv` (ids, codes, counts, rates only), `RESULTS_SPRINT1.md`, `PREDICTIONS_v1.md` and its freeze line. One dated session note in Drive Session Notes. Delivered through a draft PR. Sprint 1 stops there for Alex's review.
