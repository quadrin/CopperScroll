# Sprint 2 follow-up (b): topographic synthetic-scroll null — results

Run 2026-12-06 under `LIKELIHOOD_PLAN_v3b_TOPOGRAPHIC_NULL.md` (sha256 `6b4a3efa…2131e`, frozen 02:48:48Z) and `LIKELIHOOD_PLAN_v3b_AMENDMENT_1_SYNONYM_MAP.md` (sha256 `2eb579fd…e729c`, frozen 03:13:34Z, committed alone before check 2). No adopted rating, status, coordinate or earlier frozen hash is changed.

Scripts: `scripts/s3b_*.py`. Outputs: `outputs/sprint2_followup_b/`. Context windows are not committed (the Onomasticon English is Brill's text); `mentions.csv` gives name, place, coordinates, region and atoms for every mention.

## Short answer

1. **E55 depends on one place in the planned comparison.** All 45 covered pool mentions refer to Jerusalem. No other place contributes a covered pool mention. In the wider exploratory sample, the twin-pool query matches 8,524/8,524 Jerusalem draws (one place) and 3,940/16,167 draws of other names (50 places, 24.37%). Repeating one name cannot establish the frequency of paired reservoirs across sites.
2. **E25 has the fewest matches in the wider comparison.** The cave, pillar and two openings query matches 0/8,524 Jerusalem draws and 632/16,167 draws of other names (3.91%). The planned sample gives 0/17 in Jerusalem and 0/94 at three other places. Neither sample counts individual caves.
3. **Name-level votes split.** T1 (repeat share) votes (b). T2 (biblical share) votes (a). T3 (region runs) votes (a) on the v2 regions but is inside the route-ordered range, so it cannot separate (a) from a (b) composer who orders by district; on the plan's coordinate regions it does not vote (a).
4. **The Josephus synonym map failed its check twice** (precision and recall 0.67 on check 2, from only 3 features in 100 mentions). The Onomasticon passed (4 of 4). Everything that uses landmark words from Josephus carries this flag.

## 1. Sources and extraction

| Item | Value |
|---|---|
| Josephus files | `pg2850.txt`, `pg2848.txt`, `pg2846.txt`; all three SHA-256 match the frozen values. Copies: `/mnt/project-files/plan-b-run-2026-12-06/josephus-whiston/` (the bucket key is read-only, so they are not in `gs://`) |
| JOS text used | *War* 1–7, *Antiquities* 13–20, *Life*; Whiston's footnote blocks and endnotes removed |
| ONO text used | Notley & Safrai 2005, `gs://copper-scroll-cog-1030/pdf/Notley-Safrai-2005-Eusebius-Onomasticon-ff45f8f0/`, English column split from the three-column layout (pp. 1–195 of the translation, PDF p0041–p0233); 929 lemmas parsed of 983 |
| Gazetteer | Atlas places (47) + Pleiades `isawnyu/pleiades-datasets` commit `0b608c0` (633 places in the Sprint 1 AOI with precise location and accuracy ≤ 2 km; regions, provinces, peoples, rivers, lakes, valleys and plains dropped). N&S identification notes used as the third step |
| Biblical names | OpenBible.info Bible Geocoding Data commit `7eb18a5`, `data/ancient.jsonl` sha256 `b8187aa4…c8f2` |
| Regions | Plan §3.3 rules. Elevation: AWS/Mapzen Terrarium tiles z10 (SRTM-derived here), as in `deep_analysis/dem.py` |
| Mentions kept | JOS 1,640 (after a stoplist of 34 name forms that matched people, months, Egypt's Alexandria or another place: `jos_name_stoplist.json`). ONO 601 (133 lemma mentions + 468 places named inside lemmas) |
| Geocoding rate | ONO lemmas: 133 of 929 (14%). Most lemmas are unidentified, outside the AOI, or have no Pleiades point. This is the main limit on the ONO pool: it is dominated by the reference cities Eusebius measures from (Eleutheropolis, Jerusalem, Neapolis, Diospolis) |

Interpretation used for ONO additional mentions (§3.1 is ambiguous): the lemma's own mention gets the whole lemma text; a place named inside the lemma gets only its own sentence, so "eight miles from Diocaesarea" does not give Diocaesarea the lemma's tomb.

## 2. Synonym-map check (plan §3.2)

| Check | Source | Map gave a feature | Hand-coded features | Correct | Precision | Recall |
|---|---|---|---|---|---|---|
| 1 (seed 20261206) | ONO | 4 | 4 | 4 | 1.00 | 1.00 |
| 1 | JOS | 4 | 6 | 3 | 0.75 | 0.50 |
| 2 (seed 20261207, fresh) | ONO | 0 | 0 | 0 | — | — |
| 2 | JOS | 3 | 3 | 2 | 0.67 | 0.67 |

Check 1 errors drove Amendment 1 (adverbial "well"; "buried at the pyramids"; "vault under ground"). Check 2 errors: "costly fountains" built at Ascalon coded as a spring; "the utmost origin of Jordan" (Panium) missed. The map is now fixed (plan: one change only). Both checks are small: 100 Josephus windows hold only 3–6 landmark features. Codings: `synonym_check1.csv`, `synonym_check2.csv`.

## 3. π_null(S) and LR′ (plan §4.3, §5.2)

Feature-bearing mentions are rare: 22 of 601 ONO and 60 of 1,640 JOS (3.6% of C3 tokens). On ASI online sheets they reduce to very few distinct places, so the plan's π_null rests on 1–4 places per clause set (`pi_null.csv`, column `n_distinct_places`). Several sets were reduced (§4.3 rule) and E25 fell back to feature atom only.

### 12 December 2026 check by place ID

The 6 December plan samples mentions carrying a relevant feature. The wider exploratory test samples every covered name. Both ask whether a survey record within 2.5 km satisfies the full query. Report the two groups separately for each test. Jerusalem means the single ID `pleiades:687928`, including name variants. Other IDs can have overlapping search areas. This split does not trace a municipal boundary or reproduce the plan’s out-of-corridor filter.

Each cell gives matches / covered draws. The planned columns give the number of distinct covered IDs in parentheses. A dash means zero covered draws and no rate.

| Entry and query | Planned Jerusalem | Planned other IDs | All names, Jerusalem (1 ID) | All names, other IDs (50 IDs) |
|---|---:|---:|---:|---:|
| E55 pool + twin pools | 45/45 (1) | — (0) | 8,524/8,524 | 3,940/16,167 (24.37%) |
| E11 pool or cistern, plus tomb | 62/62 (1) | — (0) | 8,524/8,524 | 12,510/16,167 (77.38%) |
| E16 and E29 pool | 45/45 (1) | — (0) | 8,524/8,524 | 13,630/16,167 (84.31%) |
| E25 cave + pillar + two openings | 0/17 (1) | 0/94 (3) | 0/8,524 | 632/16,167 (3.91%) |
| E26 cave | 17/17 (1) | 94/94 (3) | 8,524/8,524 | 12,532/16,167 (77.52%) |
| E27 and E48 tomb + monumental | 22/22 (1) | 25/25 (1) | 8,524/8,524 | 6,927/16,167 (42.85%) |

**How to verify the split.** Run `python3 analysis/likelihood/scripts/s3b_strata.py` from the repository root. The [replay](scripts/s3b_strata.py) checks the [separate counts](outputs/sprint2_followup_b/pi_jerusalem_strata.csv) against the saved inputs. It reproduces the [original sampler](scripts/s3b_run.py) with seed 20261206. Repeated-name statistics and feature shares agree with all six [run summaries](outputs/sprint2_followup_b/synthetic_summary.json). The script holds the original geographic matches fixed.

In the mixed C3-O1 sample of 50,000 draws, 45 pool mentions have the Jerusalem ID and 19 have the Jericho ID. The [planned E55 result](outputs/sprint2_followup_b/pi_null.csv) has 45 covered draws and exactly one ID, so that ID must be Jerusalem. Under the recorded search allowance of one point per ID, coverage and each full query’s result stay fixed for that ID. Every planned query included Jerusalem and matched either every covered draw or none. That determines the Jerusalem contribution in both samples. Subtracting its counts from the [archived all-name totals](outputs/sprint2_followup_b/pi_name_posthoc.csv) gives the other-ID counts.

**What changes.** The exploratory rates weight each place by its frequency in the sampled texts. They cannot estimate the share of distinct places with a feature or the probability that Bethesda fits the scroll. The 6 December pooled ratio and implied independent-match thresholds depend on mixing these groups. Retire those thresholds for current interpretation. The [original ratios and flags](outputs/sprint2_followup_b/lr_prime.csv) remain historical outputs. For E55 the original calculation substituted 1 for an unmeasured detection probability. Neither stratum resolves entry, relative size or date. This check changes no grade or identification.

## 4. Scroll-level match count M (plan §5.2)

| Version | Entries with a candidate on an ASI sheet | M | Null (C3, same n of codable tokens) | Vote |
|---|---|---|---|---|
| Literal (Amendment 1 file, out-of-corridor records) | 7 | 0 | mean 5.6, 5th pct 4 | none: see note |
| All-sheets Sprint 1 file (sensitivity) | 7 | 6 | mean 5.5, 90% range 4–7, P(≥6) = 0.53 | (b): inside the central 90%; (a) needs > 7 |

Note: the Amendment 1 file counts only out-of-corridor ASI records. The all-sheets file finds a matching record near 6 of these 7 entries' candidates, so every Amendment 1 "no" comes from excluding corridor records, not from an absent feature. The literal M = 0 is therefore not a usable observation.

## 5. Name-level votes (plan §5.1)

| Test | Scroll | Null | (a) holds | (b) holds |
|---|---|---|---|---|
| T1 repeat share | 0.28 (50 tokens, 36 names) | C3-O1 5th–95th pct 0.28–0.48; scroll at the 2nd–6th pct | no | **yes** (at the lower edge) |
| T2 biblical share (OpenBible) | 0.50 (18/36) | C2 (Josephus) 95th pct 0.65; C1 (Onomasticon) 5th pct 0.60 | **yes** | no (scroll below 99.8% of C1 scrolls) |
| T3 region runs, v2 regions (17 entries) | excess +3.40 (10 vs 6.60) | C3-O1 95th pct +2.73 (scroll at 97.9th pct); C3-O2 range +2.94 to +7.81 | **yes** | no |
| T3, plan §3.3 coordinate regions (9 entries with a consensus point) | excess +1.45 (3 vs 1.55) | C3-O1 95th pct +1.79 (scroll at 90.5th pct); C3-O2 range 0.0 to +3.57 | no | yes |

- T3 on the v2 regions sits inside the route-ordered (O2) range, so it cannot separate (a) from a (b) composer who orders by district (reported, not voted).
- Under the coordinate rules Masada falls in "Other": it is 54 m above sea level and more than 3 km from today's Dead Sea shore. Achor, Secacah, Kozeba and Shaveh have no consensus point and drop out. That is why the coordinate version differs.
- T2's (b) criterion is the Onomasticon pool, which is biblical by construction. A composer drawing real Second Temple names would look like C2, where 0.50 is ordinary. So T2 rules out only a composer working from a biblical onomasticon.
- These votes replace the v2 G3a (0.30) and G3b (0.50) thresholds. Under the old thresholds G3a voted (b) and G3b voted (b); now T1 votes (b) and T2 votes (a).

## 6. Predictions (plan §6)

- P-b1 (single-atom π 2–5 × q*). Jerusalem matches all wider pool and cave draws. The other IDs match 84.31% for pools and 77.52% for caves. The ratio to q* varies with the candidate.
- P-b2 (rare multi-atom sets < 0.05). The wider E25 result falls below 5% in both groups. The monumental-tomb and twin-pool results exceed 5% in both groups. Jerusalem contributes one place to each result.
- P-b3 (scroll repeat share below the C1 median 0.36): yes (0.28).

## 7. Limits

- The pool of named places on ASI online sheets is small (51 places). Jerusalem dominates the JOS pool (about a quarter of mentions).
- The plan's π_null is not informative here (1–4 places). The π_name sensitivity is post-hoc and answers a slightly different question (any named place, not one the source describes with that feature).
- Josephus synonym map below threshold; T4 mixes and every JOS-derived π inherit this.
- ONO lemma geocoding is 14%, because the gazetteer allowed by the plan (atlas, Pleiades, N&S notes) has no point for most biblical villages. OpenBible coordinates would raise this but are not in the plan's gazetteer list; that would need a new frozen amendment.
- Search allowance N = 1 (median `ratings.csv` rows per entry, 99 rows / 61 entries), so no extra same-name places were searched.
