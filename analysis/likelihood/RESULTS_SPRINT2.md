# Sprint 2 results: generator test and chain model

5 December 2026. Plan: [LIKELIHOOD_PLAN_v2.md](LIKELIHOOD_PLAN_v2.md), sha256 `2e277980…`, frozen 00:53:52Z and committed alone before any Sprint 2 statistic was computed (see [FREEZE.txt](FREEZE.txt)). Plan §0 discloses what was already known. No adopted rating, status or coordinate was changed.

Scripts: `scripts/s2_generator.py`, `scripts/s2_bound.py`, `scripts/s2_chain.py`. Run each with `python3 -I`; the chain script needs `BASE_RATE` and the Sprint 1 cache. Outputs are in `outputs/sprint2/`.

## Summary

1. **The numbers count against a purely literary list, but do not decide between an authentic and a mixed list.**
   - Roundness and the absence of myriads give log10 BF(a:b) = 7.4 with the frozen method.
   - The frozen method lets three literary documents that happen to agree set a very tight prior. If literary documents are allowed to vary as much as the documentary ones do (a post-hoc check), the figure is 2.4. Either way it is ≥ 1, so (b) is disfavoured.
   - log10 BF(a:c) = 0.92, below the frozen threshold of 1, so (a) against (c) is unresolved. The mixed model's literary share is about 0.14 (0.16 in the post-hoc check), which is 8–10 of the 61 entries.
2. **On the threshold votes, none of the three pure models fits.** Each fails at least 3 of the tests where its prediction differs from its rivals:
   - (a) fails on typological numbers, name repeats, biblical share and amount–specificity coupling.
   - (b) fails on capacity coupling, direction spread, depth variety and region runs.
   - (c) fails on typological numbers, the L–S association and region runs.
   - Read together: the scroll's numbers are written like documents, but it uses 7, 12, 40 and 70 at a literary-list rate. Its large sums sit in large places, but with less locational detail than its small sums.
3. **Bound on location-match weight.**
   - A place-name (P) match carries no weight on the generator question, because a composer can use real names.
   - A feature match moves the a:b odds by at most its Sprint 1 LR_upper. The best is 11.5 and the median is 8.0.
   - Overturning the frozen a:b result in favour of (b) would take about 7 independent best-quality feature matches pointing that way. The a:c result (0.92) is smaller than one good feature match, so single entries remain testable.
   - Under (c), about 8–10 entries are expected to have no real-ground referent. So a failed or weak match on one entry says little about the scroll as a whole.
   - The 12 codable F ≥ 2 candidate rows in Sprint 1 already carry an expected 3.3 matches by chance.
4. **Chains.**
   - No text-defined chain has two matched, codable members at any anchor. So a shared anchor nowhere beats independent placement. Every text chain rests on name repetition alone.
   - Shared anchors would also gain less than the naive product suggests, because the features co-occur. At 2.5 km, joint matches are 1.3–4.8 times more common than independence predicts (42 times for Koḥlit at 1 km).
   - Upper limit: if all five Koḥlit members were matched at one point, the LR would be at most 9.3.
   - Propping: E20 and E22 (Secacah, at Qumran) are propped up by one neighbour, E21. E21's F2 cannot be measured against the ASI. In Jerusalem, E50–E52 (Zadok) rest on two neighbours, E48 (feature LR 9.0) and E49 (F2, not codable), so they do not meet the single-neighbour flag. Every Koḥlit, Achor, Shaveh and Solomon member is "unsupported by any neighbour".

## Step 1: generator test

### Amount list checked against the SQE line text

The amount list is in `outputs/sprint2/amount_text_check.csv`.

- E06, E14 and E36: the SQE digits match the edition values (42, 14 and 66), not the T08 figures (41, 13 and 65). They stay in the primary list (edition-supported); branch B1 uses the edition values.
- Three amounts are dropped from the primary list under the frozen rule (§1.2), because neither the SQE line nor any recorded edition gives the T08 value:

| Entry | Line | T08 value | SQE digits |
|---|---|---|---|
| E45 | X 4 | 11 | `21` |
| E53 | XI 8 | 41 | `04`, which is 40 if reversed |
| E57 | XII 5 | 61 | `06`, which is 60 if reversed |

- ETCBC prints no sign numeral on these lines.
- E54's "14 vessels" (XI 10) does not appear in SQE, which reads `א<ר>ז דמע` there. It is a count, not a weight, so it does not enter the weight tests.
- **These three figures should be read on the plate before anyone relies on them.**
- Branch `T08all` keeps them. It moves log10 BF(a:b) from 7.4 to 8.5, and no vote changes.

> **Plate check, 2026-12-06 (added after the run; no Sprint 2 figure above is changed).** The three amounts were read on the Puech 2006 plates: **E45 = 12, E53 = 40, E57 = 60**. Puech's index (p. 219) and translations (pp. 198, 200, 204), Lefkovits 2000 (Appendix A, pp. 487–488) and the SQE digits read in reverse all agree. Puech's galvanoplastic cast of col. X (pl. CCCLXXVII) shows two strokes after the 10-sign at X 4. Milik's DJD III drawing gives 11 at X 4, and 40 and 60 at the other two lines. No held source gives 41 or 61.
> - **Branch `T08all` is retired.** It kept T08's 11, 41 and 61, which are misreadings. Its figure of 8.5 should not be cited.
> - T08 `data/scroll_amounts.csv` now holds 12, 40 and 60 (approved by Alex, 2026-12-06 02:45Z). The files in `outputs/sprint2/` were made from the earlier file and are not regenerated. Re-running `s2_generator.py` on the corrected file would keep the three amounts in the primary list, and the outputs would differ.
> - By hand, the corrected amounts change roundness from 14/35 to 16/38 and the typological share from 8/41 to 10/44. The G1d votes do not change. The BF is recomputed under frozen plan v3a (run R1), not here.
> - Session note: Drive Session Notes, "2026-12-06 Generator follow-ups – E45, E53, E57 amounts read on Puech 2006 plates …".
>
> **Regenerated, 2026-12-06 (flag-pass PR; no frozen plan or hash changed).** `s2_generator.py` and `s2_bound.py` were re-run unchanged (same seed) on the corrected `scroll_amounts.csv`. The tables above keep the original run's figures; the files in `outputs/sprint2/` now hold the corrected run. Changes:
> - The three amounts now enter the primary list (`amount_text_check.csv`: E45 12, E53 40, E57 60, all `kept_in_primary = True`). Milik's 11 at X 4 is recorded as a variant.
> - G1a+b, primary: roundness 16/38, myriads 0/45, log10 BF a:b 7.33 (was 7.44), a:c 0.92, c:b 6.41; ŵ 0.144. B1 7.23, B2 7.25.
> - G1d typological share, primary 10/44 = 0.227 (was 8/41); B1 9/44.
> - G2a ρ = 0.24, p = 0.093, n = 31 (was 0.28, p = 0.071, n = 28). G4b ρ = −0.33, n = 42.
> - No vote in any branch changes, so the tally above stands.
> - `T08all` now gives the same amounts as the primary list. It stays in the files only because the frozen script still writes it; it is retired, as noted above.
> - `location_bound_summary.json`: primary n* (a:b) 6.91 at best and 8.12 at median (was 7.02 and 8.24); expected literary entries 8.8 (was 8.4). `location_bound.csv` is unchanged.
> - The chain files (`chain_*.csv`) and `kidron_local_background.json` do not read the amounts and were not re-run.

### Results (primary; branches B1, B2 and T08all agree unless noted)

| Test | Result | (a) | (b) | (c) |
|---|---|---|---|---|
| G1a+b roundness and myriads | 14 of 35 integer amounts ≥ 10 are multiples of 10; 0 myriads in 42 amounts. log10 BF a:b 7.44, a:c 0.92, c:b 6.52; ŵ 0.14 | favoured | **disfavoured** | — |
| G1c sub-unit share (not scored) | 0.048 (Class A 0.39, Class B 0.03) | | | |
| G1d typological numbers (7, 12, 40, 70 …) | 0.195 (8 of 41). Class A 0.026 [0.017–0.039]; Class B 0.158 [0.095–0.241] | fails | holds | fails |
| G2a log amount vs capacity class | ρ = 0.28, p = 0.071, n = 28 | holds | fails | — |
| G3a name repeat share | 0.28 (50 tokens, 36 names); 0.23–0.27 without the restorations | fails | holds | — |
| G3b biblical share of names | 0.50 (18 of 36), exactly at the threshold | fails | holds | — |
| G3c shared-name adjacency (exposed) | entries 1–19: p = 0.53–0.68; entries 20–59: p = 3.6 × 10⁻⁶ (Solomon at 23) or 1.0 × 10⁻⁴ (Shallum) | | | consistent with "one block only" |
| G4a direction shares | east 14, north 12, west 7, south 3; largest share 0.39 | holds | fails | — |
| G4b specificity vs log amount | ρ = −0.36; one-sided p for ρ > 0 is 0.99 | fails | holds | — |
| G4c depth modal share | 0.28 (mode 3 cubits; 18 depths, 10 distinct) | holds | fails | — |
| G5a L_j vs S_j | ρ = −0.04, p = 0.36 | holds | holds | fails |
| G5b L_j across blocks | H = 8.4, p = 0.030 (B1: 0.058) | fails | fails | holds |
| G5c region runs | all: 10 vs 6.6 expected, p = 0.044; within A–B: p = 1.0; within C–D: p = 0.53 | holds | fails | fails |

Counting only tests where a model's prediction differs from every rival that makes one, the failures are: (a) 4 (G1d, G3a, G3b, G4b); (b) 4 (G2a, G4a, G4c, G5c); (c) 3 (G1d, G5a, G5c). Under the frozen rule (§2.5), all three are disfavoured by vote.

The plan's text says "9 threshold tests", but its table has 10. I applied the rule to all 10. With only 9 tests, (a) and (b) still fail at least 3. (c) drops to 2 if the dropped test is one of its three failures (G1d, G5a or G5c), so its vote result depends on which test is left out.

Notes on reading the results:

- **G1 comparison sets.** The G1 classes are Greek and Egyptian documentary lists, against the Treatise of the Vessels, the biblical Temple lists and the Chronicles/Kings figures. None is a Judaean deposit list. G1 measures number-writing habit, not authenticity.
  - The frozen Class B prior is Beta(107, 16). That is three documents with roundness 0.83–0.89, and it is the main reason the BF is so large.
  - The post-hoc check caps Class B's dispersion to Class A's, giving log10 BF(a:b) = 2.4 (2.1 with the Kanz added). That is still above 1.
- **G1d.** The typological rate is high because of 70 (three times), 40 (twice), 7 (twice) and 12. Athenian documents are a weak baseline for Semitic typological numbers. This is the result most likely to change with a Judaean documentary comparison set.
- **G4b (post-hoc look, not scored).** Large sums sit in entries with fewer locational details: E03 900, E18 200, E47 300 and E58 600 all have S = 0. Specificity also falls with capacity class (ρ = −0.43), so "a large landmark needs no measurement" explains part of this. It does not explain all of it: within capacity class 3, ρ = −0.52 (n = 18). My (a) prediction for G4b did not allow for unique landmarks, so I would weight this failure less than the others.
- **G5b.** The difference comes mostly from block D (E57–E60, mean L = 1.25 against 0.30 in block A). Block D has 4 entries, and with B1 values the p-value is 0.058.
- **G5c.** The excess of region runs comes from the order of the blocks: Jordan Valley/Dead Sea names come early, Jerusalem names late and northern names last. Within either half there is no excess. This fits a list ordered by district. Such an order is possible both for a route and for a composed list.
- **G2b (descriptive).**
  - E01: the chest (שדת) holds 17 talents of silver. That is 581 kg at 34.2 kg a talent (347–697 kg over the 20.4–41 kg range): 55 L solid, about 92 L loosely packed. That is heavy, but it fits in one chest. Read as 17 karsh, it is about 1.9 kg.
  - E25: the amount is "under it" (תחתו), not in the קלל, so this entry gives no container test.

### Bound on location-match weight (plan §2.6)

The figures are in `outputs/sprint2/location_bound_summary.json` and per candidate in `location_bound.csv`.

1. **Names cannot discriminate.** P (name) anchoring carries no generator weight. The chance-level F2 rows from Sprint 1 (E11 at Tell es-Sultan, E16 and E29 at Hyrcania, E26 at Cave 13, and E29 at the Jericho palaces) already rest on P or chain structure. They therefore say nothing about whether the scroll lists real deposits.
2. **Matches needed.** n* = |log10 BF| / log10(LR):
   - against (b), frozen: 7.0 matches at the best LR (11.5) and 8.2 at the median (8.0);
   - against (b), post-hoc check: 2.2 and 2.6;
   - against (c): 0.87.

   So one feature match of LR ≥ 9 outweighs everything the text's internal regularities say about (a) against (c).
3. **Under the mixed model.** About 8–10 entries are expected to be composed. The expected number of chance matches among the 12 codable F ≥ 2 candidate rows is 3.3. For a single entry, a match raises the odds that it describes a real feature by its LR. Only under (a), or the (a) part of (c), does that become evidence of a deposit there.
4. **Referent against deposit.** Every Sprint 1 F ≥ 2 match reaches at most the referent claim. None reaches the deposit claim without the generator question being settled.

## Step 5: chain model

The background is the Sprint 1 Amendment 1 primary background (out-of-corridor, full + systematic). The regression check reproduced all 35 Sprint 1 per-entry q values (0 mismatches).

### Dependence: joint vs independent chance (codable members)

| Chain | Codable members | R | q_joint | Π q_i | ratio | LR_upper if all matched | naive Π LR |
|---|---|---|---|---|---|---|---|
| Koḥlit | E04 E11 E15 E19 E60 | 1 km | 0.0009 | 0.00002 | 42 | 150 | 6,450 |
| Koḥlit | same | 2.5 km | 0.0152 | 0.0041 | 3.7 | 9.3 | 37 |
| Koḥlit | same | 5 km | 0.099 | 0.045 | 2.2 | 1.9 | 4.2 |
| Koḥlit without E15 | E04 E11 E19 E60 | 2.5 km | 0.021 | 0.0084 | 2.5 | 7.0 | 18 |
| Secacah | E22 E24 | 2.5 km | 0.54 | 0.43 | 1.3 | 1.85 | 2.3 |
| Jericho | E24 E29 E54 | 2.5 km | 0.54 | 0.31 | 1.7 | 1.85 | 3.2 |
| Kidron cluster (scholar-defined) | E48 E51 | 2.5 km | 0.0079 | 0.0017 | 4.8 | 127 | 603 |

Achor, Shaveh, Solomon and Zadok have fewer than 2 codable members. Full table: `chain_dependence.csv`.

What this shows:

- **Multiplying per-entry LRs overstates the evidence.** The overstatement is 1.3–5 times at 2.5 km, and up to 40 times at 1 km. This is because sites with cisterns also tend to have pools and tombs.
- **The Koḥlit chain has a low ceiling.** Even fully matched at one point, its LR is at most 9.3, which is less than one E25-quality single match. Most of that potential comes from E04 (miqveh, LR_upper 4.25 alone), which is F1 at Tell es-Sultan.
- **Secacah and Jericho are near chance.** Their joint chance is 0.54 because tombs, pools and cisterns are everywhere in the background.
- **The Kidron cluster has the highest potential.** It is the only cluster with real potential (LR up to 127), but only E48 is matched, so at present it delivers 9.0.

### Anchors with current register states (`chain_anchor_scores.csv`)

| Chain | Anchor | Members placed (F, P) | Matched codable | LR_shared | Beats independent? |
|---|---|---|---|---|---|
| Achor | Nuweiʿimeh / ʿAin Duk; Buqeia | E01 F1, E17 F1 | none | 1 | no: names only |
| Koḥlit | Tell es-Sultan | E04 F1, E11 F2, E15 Fu, E19 F1, E60 F1 | E11 | 1.9 | no |
| Secacah | Kh./W. Qumran | E20 F1, E21 F2 (not codable), E22 F1 | none | 1 | no |
| Solomon | Kh. Qumran | E22 F1, E23 F1 | none | 1 | no |
| Jericho | five separate anchors, never 2 members together | — | E29 only (F2) | 1.67 | no |
| Shaveh | Baqa | E36 F1, E37 Fu | none | 1 | no |
| Zadok | SE corner / Kidron (one region) | E50 Fu, E51 F1, E52 F1 | none | 1 | no |
| Kidron (scholar-defined) | Jerusalem: Kidron monuments, Siloam, SE corner | E48 F2, E49 F2 (not codable), E50 Fu, E51 F1, E52 F1 | E48 | 9.0 (p_LE 0.30) | no: only 1 matched codable member |
| Kidron (scholar-defined) | Mar Saba; Hyrcania | E35 F1/Fu, P3 | none | 1 | E35 alone |

The restoration branches (without E15, E29, E50 or E23) change no "beats" result.

### Propping flags (`chain_propping_flags.csv`)

- **Propped up by a single strong neighbour:** E20 and E22 at Qumran, both by E21. E21's strength is its F2 grade, which cannot be measured against the ASI because E21's landmark has no codable atom. Removing E21 leaves nothing at the Qumran anchor.
- **Resting on two neighbours (not flagged by the rule, reported for the record):** E50, E51 and E52 in Jerusalem rest on E48 (Yad Absalom, feature LR 9.0) and E49 (Siloam, F2, not codable).
  - E51 is the scroll's rarest clause set (tomb + porch + pillar; q 0.015, LR_upper 67 if matched). It sits at F1, so its own potential is unused.
- **Unsupported by any neighbour** (weak, placed, and no strong member at the anchor):
  - every Koḥlit member, including E11, matched but at LR 1.9;
  - E01 and E17 (Achor);
  - E22 and E23 (Solomon);
  - E36 and E37 (Shaveh);
  - E50–E52 within the text-defined Zadok chain.

  These placements rest on the shared name alone.

### What would change these results

| Result | Test that would change it |
|---|---|
| Koḥlit | One observation: a dated miqveh within 2.5 km of the Tell es-Sultan anchor would move E04 from F1 to matched. That alone gives LR ≤ 4.25, and with E11 a joint LR of 6.4. Nothing else in the chain can reach 3 alone. |
| Kidron cluster | A match for E51's porch + pillar tomb at the SE corner/Kidron anchor. With E48 that gives a joint LR of up to 127, the only chain test in the scroll that could be strong. |
| Secacah | E21's landmark cannot be scored against the ASI. A coded comparison set for its feature is needed before the Qumran anchor can carry any measured weight. |
| Generator | A Judaean or Nabataean documentary deposit or account list coded for roundness and typological numbers. It would replace the Athenian baseline in G1 and G1d. Plate readings of E45, E53 and E57 would settle the three dropped amounts. |

## Limits

- **Exposure.** The text was fully known before the freeze. The freeze fixes methods, not ignorance.
- **Inherited selection.** The chain scores use register F grades, which were reached with the chain hypotheses in view.
- **Coding.** The per-entry features are coded by regex on SQE text, with lexicon terms. A spot check of all 61 entries' S, depth and place-name coding against the line text found and fixed two script errors before these results: bracket removal split words, and a Milik-only Siloam reading was attributed to E07 and E50/E52. Both were coding errors found by checking the feature table against the text; the first-run results are superseded and not used.
- **Conditional independence.** G1a and G1b are combined as if independent given the class.

Sprint 3 is not started.
