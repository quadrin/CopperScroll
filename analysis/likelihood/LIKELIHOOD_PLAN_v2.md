# Likelihood framework, Sprint 2: frozen plan v2

Written 2026-12-05 on branch `likelihood-sprint2`, before any Sprint 2 statistic was computed. Its SHA-256 and UTC time go in `FREEZE.txt`, and it is committed alone before any script in `scripts/s2_*` is run.

Scope: Step 1 (generator test) and Step 5 (hierarchical chain model) of Alex's brief of 2026-12-05 00:45Z. No adopted rating, candidate status or map coordinate is changed. Code goes in `analysis/likelihood/scripts/s2_*.py`; outputs go in `analysis/likelihood/outputs/sprint2/`. Sprint 3 is not started.

## 0. Exposure disclosure

The 3Q15 text has been read many times in this project. Before this plan was written I had seen these results:

- T08, `research/agent_review_2026-10-07/wave1/T08_real_or_legend/REPORT.md`: the amount roundness (m10 = 0.37), the rarity of sub-unit remainders (2 of 45), no myriads, the word-numeral vs sign-numeral roundness gap, the block roundness test (p = 0.15 per amount), and 13 distinct depths with median 7.
- `research/text/ordering_audit_2026-10-06.md`: the shared-name adjacency excess in entries 20–59 (p ≈ 3.6 × 10⁻⁶ with Solomon at 23) and none in entries 1–19.
- The Sprint 1 per-entry q values and the register F grades at each candidate.

So no Sprint 2 test is confirmatory in the sense of an unseen-data test. The freeze fixes the statistics, the thresholds, the comparison classes, the branches and the decision rules before computation. It controls analytic flexibility, not exposure. Each test below is tagged **exposed** (its outcome was known or nearly known) or **new** (not computed before in any form I have seen).

## 1. Text basis and branches

### 1.1 Text

- Line text: the SQE line table `research/sources/hexagon_registration_2026-11-11/notes/20_other_methods_2026-11-13/tables_2026-11-14/sqe_3q15_lines.csv`, with the Puech-agreement flags in `3q15_lines_etcbc_sqe_with_puech_agreement_flags.csv` in the same folder.
- Entry boundaries: Puech, from `tables/entry_concordance.csv` (`col_line`), with the I 6 mid-line split.
- Place names: `tables/landmark_lexicon_index.csv`, category `place name`, column `entries_puech`.
- Reading branches: `text/readings.json`.

### 1.2 Amounts

- **Primary amount list:** T08 `data/scroll_amounts.csv`, with doubtful amounts excluded. This is T08's own rule, which I keep.
- **Cross-check:** every amount is checked against the SQE line text named in its `line` field. Word numerals are parsed. Digit strings are compared both as written and reversed, because SQE stores sign numerals in an order that is not consistent. The script writes the result as `amount_text_check.csv`. An amount whose value does not appear in its line under either digit order is reported. It stays in the primary list only when at least one edition named in `variants` or `readings.json` gives it.
- **Branch B1 (edition values):** each amount takes the Puech 2006 value when `variants` gives one as a number. Otherwise it takes the value agreed by all editions listed.
- **Branch B2:** doubtful amounts are included.
- **Branch B3 (unit):** ככ is read as talents (primary) or as karsh (1 karsh = 10 shekels, so 300 karsh = 1 talent). This branch affects only the capacity test G2.

### 1.3 Restorations

These restorations are run as on/off branches in the chain model and in G3:

- Koḥlit at E15 (`e15-kohlit`).
- Jericho at E29 (restored, VII 4).
- Zadok at E50 (Puech only).
- Shallum or Solomon at E23 (`e23-shallum`).

### 1.4 Reporting rule

A prediction **holds** when it holds on the primary text and amounts. It is **robust** when it holds on every branch. It is **branch-dependent** otherwise, and the branches that flip it are named.

## 2. Step 1: generator test

### 2.1 The three generator models

- **(a) Authentic deposit inventory.** Each entry was written to find a real deposit at a real feature. Numbers record what was put there. Locational detail serves retrieval.
- **(b) Literary or Temple-ideal list.** The entries are composed, as in the Treatise of the Vessels, the biblical Temple and treasure lists, or treasure-legend manuals. Real names can appear, but amounts, measurements and directions are not tied to physical deposits.
- **(c) Mixed.** Some entries follow (a) and some follow (b). The share of (b) entries is w, with 0 < w < 1. The mixed model makes its own predictions: (b)-type markers should cluster in the same entries, and the scroll should not be homogeneous.

### 2.2 Comparison classes for amounts

These are the T08 amount-level corpora, already exposed and used unchanged:

- **Class A (documentary):** G_inventory, G_accounts, G_tribute, G_eleph. These are Athenian inventories, accounts and tribute lists, plus the Elephantine collection list.
- **Class B (literary or Temple-ideal):** L_kelim (Treatise of the Vessels), B_admin (the biblical Tabernacle and Temple administrative lists in Exod 38, Num 7 and Ezra 1–2) and L_bibchr (Chronicles and Kings treasure figures).
- **Sensitivity:** L_kanz (*Kitab al-Durr al-Maknuz*) is added to Class B.

Amount inclusion and the "lead value" follow T08 `scripts/analysis.py`, copied unchanged.

### 2.3 Statistics and predictions

Each test has a pre-set threshold or a computed likelihood. The data are the primary scroll amounts (weight amounts unless stated) and the per-entry features coded by script from the SQE text (§2.4).

| ID | Regularity | Statistic | (a) predicts | (b) predicts | (c) predicts | Status |
|---|---|---|---|---|---|---|
| G1a | amount distribution | Roundness: the share of integer lead values ≥ 10 that are multiples of 10 (k of n) | Likelihood under the Class A document-level beta-binomial | Likelihood under the Class B beta-binomial | Mixture, with w integrated over U(0,1) | exposed |
| G1b | amount distribution | Myriads: the number of amounts ≥ 10,000 (k of N) | As G1a, Class A | As G1a, Class B | Mixture | exposed |
| G1c | amount distribution | Sub-unit remainders (k of N) | Reported, **not scored** (see note) | | | exposed |
| G1d | amount distribution | Typological numbers: the share of amounts in {7, 12, 40, 70, 700, 7000, 12000, 70000} | Rate within the Class A pooled 95% interval | Rate within the Class B pooled interval | Rate between the two | new |
| G2a | container–amount coupling | Spearman ρ between log10(amount) and the capacity class of the place where the amount lies (§2.4); one-sided permutation p (10,000 permutations) | ρ > 0 and p < 0.10 | \|ρ\| < 0.15, or p ≥ 0.10 | ρ > 0 in non-(b) entries only (see G5a) | new |
| G2b | container–amount coupling | E01 chest (שדת) and E25 קלל: stated mass against container capacity under branch B3. Talent = 34.2 kg (a 20.4–41 kg range is reported). Solid silver = 10.5 g/cm³; loose packing = 60%. | Mass fits inside a portable container | No constraint | — | new, descriptive |
| G3a | toponym recurrence | Repeat share: (place-name tokens − distinct names) / tokens | ≥ 0.30 (a few districts revisited) | < 0.30 (famous places named once each) | — | new |
| G3b | toponym recurrence | Biblical share: the share of distinct place names with lexicon `bible_relevant` > 0 | < 0.50 | ≥ 0.50 | — | new; no reference corpus, so a weak threshold |
| G3c | toponym recurrence | Shared-name adjacency within blocks (reproduced from the ordering audit, all four E15/E23 branches) | Excess in both blocks | No excess | Excess in one block only | exposed |
| G4a | directional specificity | Cardinal-word shares (מזרח, צפון, דרום, מערב and suffixed forms), counted per entry; the largest share | Largest share < 0.50 | East share ≥ 0.50 (Temple and Ezekiel orientation) | — | new |
| G4b | directional specificity | Spearman ρ between the specificity score S_j (§2.4) and log10(total weight amount of the entry); one-sided permutation p | ρ > 0 and p < 0.10 | p ≥ 0.10 | — | new |
| G4c | directional specificity | Depth values (cubits after חפור/חפר): the modal share | < 0.50 | ≥ 0.50 (Kanz depths: 0.81 are "one" unit) | — | partly exposed |
| G5a | heterogeneity / mixed | Spearman ρ between the literary-marker score L_j and the specificity score S_j across entries; one-sided permutation p for ρ < 0 | p ≥ 0.10 | p ≥ 0.10 | ρ < 0 and p < 0.10 | new |
| G5b | heterogeneity / mixed | Kruskal–Wallis of L_j across T08 blocks A–D; permutation p | p ≥ 0.10 | p ≥ 0.10 | p < 0.10 | new |
| G5c | spatial coherence | Region runs: the number of adjacent same-region pairs among entries with a region-assigned name (§2.4), against 10,000 permutations of those entries among their own slots; one-sided p | Excess runs, p < 0.05 | No excess, p ≥ 0.05 | Excess in one block only | new (overlaps G3c) |

Note on G1c. Sub-unit remainders are not scored, because they are confounded with genre. Class A documents weigh single objects, and that produces remainders. A list of bullion lots need not. The count is reported with both readings.

### 2.4 Coding rules (by script, from SQE text and the lexicon)

- **Capacity class of the place (G2a).** Take the entry's lexicon terms and use the highest class that applies.
  - 3 (large): cistern, pool, cave, reservoir or tomb chamber. Lexicon terms: bor, shit, shuhah, berekhah, ashiah, yam_basin, mearah, beit_mishkav, mishkan, qever.
  - 2 (medium): a built structure or installation part. Lexicon terms: tseriah, migreh, ammah_conduit, mazqa, pinnah, amud, madaf, millo, kokh.
  - 1 (small): a crack, a stone, the ground, under a step or threshold, or a hole. Lexicon terms: sedeq, even, saf, shen_sela, sela, regel, tsuq.
  - Entries with no mapped term are left out.
- **Specificity score S_j (0–4).** One point each for:
  - a dig instruction (חפור or חפר);
  - a cubit measure (אמה, אמות or אמת followed by a number);
  - a cardinal-direction word;
  - a named container (שדה/שדת, דוד/דודין, קלל).
- **Literary-marker score L_j (0–2).**
  - +1 if the entry has an amount ≥ 100 that is an exact hundred, or an amount ≥ 10,000.
  - +1 if the entry names a place with `bible_relevant` > 0.
  - Sacred-object words (דמע, חרם, ספר, אפודה) are **not** literary markers. An authentic Temple deposit would contain them too.
- **Regions for G5c.** These are coarse consensus regions, used only where the region is not disputed:
  - Jerusalem: absalom, siloam, bethesda, shaveh.
  - Jordan Valley and Dead Sea: achor, sekakah, jericho, kozeba, masada.
  - North: gerizim, beth_shean.
  - Left out because the region is uncertain or the name runs across regions: kidron (it runs from Jerusalem to the Dead Sea), kohlit, zadok, solomon, netofah and all others.

### 2.5 Combination rule and verdict

- **BF_G.** log10 BF(a:b), log10 BF(a:c) and log10 BF(c:b) are computed from G1a + G1b only. These are the only tests with a likelihood under every model. They are treated as conditionally independent given the class, and this assumption is stated with the result.
- **Vote table.** All other tests are scored as votes: each prediction holds or fails for each model. No BF is invented for them.
- **Verdict on the generator:**
  - A model is **disfavoured** if |log10 BF| ≥ 1 against it, or if it fails at least 3 of the 9 threshold tests in which its prediction differs from both rivals.
  - The generator is **unresolved** if no model is disfavoured.

### 2.6 How the outcome bounds location-match weight

These statements are fixed now and filled in with numbers after the run.

1. **Feature matches against name matches.** Under (b), an author can use real place names. A name (P) match therefore has about the same probability under (a) and (b), and it carries no weight on the generator question. Only a feature or measurement match (F with a codable clause set) can discriminate. For that match, P(match | b) = q* and P(match | a) ≤ p_d. So a feature match moves the a:b odds by at most LR_upper = 1/q*, from Sprint 1.
2. **Matches needed to overturn BF_G.** The number of independent feature matches at the scroll's best LR_upper (Sprint 1: E25 or E55, about 11) needed to offset BF_G is n* = |log10 BF_G| / log10(LR_upper). I also report n* at the median LR_upper of the F ≥ 2 codable candidates.
3. **Mixed model.** Under (c), with ŵ estimated from the G1 mixture (the posterior mean of w under U(0,1)), ŵ × 61 entries are expected to be literary. For those, any feature match has LR = 1. A single entry's match LR is unchanged, but the chance that the entry is a real-ground description at all is bounded by 1 − ŵ. I report the expected number of chance-level F ≥ 2 matches as Σ q*_j over F ≥ 2 codable candidates, against ŵ.
4. **Referent claim against deposit claim.** A match supports "the entry refers to feature X". Only under (a) does it also support "a deposit was placed at X". The results file states, for each Sprint 1 F ≥ 2 candidate, which of these claims its support reaches.

## 3. Step 5: hierarchical chain model

### 3.1 Chains

**Text-defined chains** are place names that occur in at least 2 entries in the lexicon. The restoration branches are those of §1.3.

| Chain | Entries |
|---|---|
| Achor | 1, 17 |
| Koḥlit | 4, 11, 15†, 19, 60 |
| Secacah | 20, 21, 22, 24 |
| Solomon | 22, 23 |
| Jericho | 24, 29†, 54 |
| Shaveh | 36, 37 |
| Zadok | 50†, 51, 52 |

† marks a restoration branch.

**Scholar-defined cluster.** The Kidron cluster is 35 (Kidron), 48 (Yad Absalom), 49 (Siloam) and 50–52 (Zadok). Placing these monuments in the Kidron is an identification, not a text fact, and the cluster is reported separately.

### 3.2 Background and per-member quantities

- **Background:** the Sprint 1 Amendment 1 primary background. That is out-of-corridor ASI records, the full + systematic sheets, 40,000 random land points and seed 20261205. Setup code is copied from `step4_lookelsewhere.py`, and the regression check is that every per-entry q25 reproduces `outputs/a1_out_of_corridor/entry_clause_sets_background.csv` exactly. R = 2.5 km is primary; 1 and 5 km are sensitivity.
- **Members:** the codable members of each chain use their Sprint 1 clause sets S_i. Non-codable members are carried, with LR not computable.
- **q_i:** the Sprint 1 per-member q.
- **q_J(M):** the joint q for a set of members M. It is the share of background points where every member of M has a matching record within R of the same point.
- **Dependence ratio:** q_J(M) / Π q_i.
- **Detection correction:** as in Sprint 1. q* = 1 − (1 − q)^(1/p_d), applied with the p_d of the most detectable feature in M where it can be estimated, and not applied otherwise. This is stated with each row.

### 3.3 Anchors and observed states

- **Anchors:** every register candidate (from `research/assessments/evidence_components/ratings.csv` and its atlas point) of any chain member that has an atlas point. Candidates within R of each other count as one anchor region.
- **Placement:** a member is placed at the anchor if any of its register candidates lies within R of the anchor point.
- **Observed state** of a placed member, from its adopted grades at that candidate:
  - matched if F ≥ 2;
  - partial if F = 1;
  - contradicted if F = 0;
  - unknown if F = u or the member is not placed.
- These grades are read, not changed.

### 3.4 Models and scores

- **Independent placement.** Each member is scored alone at its own candidate: LR_i = 1/q*_i if matched and codable, otherwise 1. The chain total is Π LR_i. This is the naive product. It double-counts when features co-occur.
- **Shared anchor.** The matched codable set M at one anchor is scored jointly: LR_shared = 1/q*_J(M). Chain look-elsewhere: p_LE = 1 − (1 − q*_J(M))^N_anchor, where N_anchor is the number of anchor regions tried for that chain.
- **Shared anchor beats independent placement at an anchor** only when all three of these hold:
  - LR_shared ≥ 3;
  - p_LE < 0.5;
  - LR_shared > max_i LR_i, that is, the chain adds evidence beyond its best single member.
- **No-feature chain.** A chain whose matched codable set is empty at every anchor is reported as "rests on name repetition only: no feature evidence for a shared anchor". The look-elsewhere rate for a hypothetical full match of all codable members, 1/q*_J(all), is reported as the most the chain could deliver if every member were matched.

### 3.5 Propping flag

A member j at anchor a is **propped up by a single strong neighbour k** when all of these hold:

1. **j is weak at a.** It is not codable, or its state is partial or unknown, or it is matched but LR_j < 3.
2. **j is placed at a.**
3. **Exactly one other member k placed at a is strong.** Strong means one of:
   - matched, codable and LR_k ≥ 3; or
   - P ≥ 2 at its candidate; or
   - matched with F ≥ 2 but not codable. This third kind is flagged as "strength not measurable".
4. **Removing k leaves no evidence at a.** Without k, the chain at a has LR_shared < 3 and no other P ≥ 2 member.

Members that meet conditions 1 and 2 at an anchor where **no** member is strong are reported as "unsupported by any neighbour". The output is a table of chain, anchor, j, k, k's strength type and the reason, for every branch.

### 3.6 Output files

All in `outputs/sprint2/`:

- `chain_members.csv`
- `chain_anchor_scores.csv`
- `chain_propping_flags.csv`
- `chain_dependence.csv`
- generator outputs: `amount_text_check.csv`, `entry_features.csv`, `generator_tests.csv`, `generator_bf.json`, `location_bound.csv`
- `RESULTS_SPRINT2.md` in `analysis/likelihood/`

## 4. What this sprint cannot do

- **G1 comparanda.** These are Greek and Egyptian documentary lists and three literary or Temple-ideal lists. None is a Judaean deposit list. G1 therefore measures resemblance in number-writing habits, not authenticity.
- **Chain scores.** These use the register's F grades as observations. Those grades were reached with knowledge of the chain hypotheses (Koḥlit at Tell es-Sultan in particular), so the chain scores inherit that selection.
- **Restorations.** A restoration (E15, E29, E50) that creates a chain link is itself a scholar's choice. The branch results show how much rests on it.
- **Grades.** Nothing here changes a grade. Any disagreement goes in the results file for Alex.
