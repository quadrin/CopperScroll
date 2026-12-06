# Sprint 2 follow-up (b): topographic synthetic-scroll null — results

Run 2026-12-06 under `LIKELIHOOD_PLAN_v3b_TOPOGRAPHIC_NULL.md` (sha256 `6b4a3efa…2131e`, frozen 02:48:48Z) and `LIKELIHOOD_PLAN_v3b_AMENDMENT_1_SYNONYM_MAP.md` (sha256 `2eb579fd…e729c`, frozen 03:13:34Z, committed alone before check 2). No adopted rating, status, coordinate or earlier frozen hash is changed.

Scripts: `scripts/s3b_*.py`. Outputs: `outputs/sprint2_followup_b/`. Context windows are not committed (the Onomasticon English is Brill's text); `mentions.csv` gives name, place, coordinates, region and atoms for every mention.

## Short answer

1. **Feature matches at named places are worth little.** At the 51 named places that fall on ASI online sheets, the single-feature clause sets match within 2.5 km almost always (pool 0.90, cave 0.85, tomb + monumental 0.63, pool + twin pools 0.50). The plan's own π_null estimate is near 1.0 for the same sets but rests on only 1–4 distinct places (§3). Either way, every Sprint 1 F ≥ 2 row except E25 has LR′ < 3 and is flagged **"explainable by real-place composition"**.
2. **E25 (Cave of the Column) is the exception.** cave + pillar + two openings matches near 2.6% of named places, below the random-district q* of 0.087–0.089. Its bound is not loosened (LR′ = 0.367/0.026 ≈ 14 post-hoc; the plan's estimate gives no match at all in the null).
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

A post-hoc sensitivity, **not in the plan**, asks the same question of every named place a composer draws (whatever the source text says about it): π_name(S) = share of C3 name tokens on an ASI sheet with S matched within 2.5 km (51 distinct places, 24,691 tokens; `pi_name_posthoc.csv`).

| Entry | Candidate | S | q* (Sprint 1) | LR_upper (Sprint 1) | π_null (plan; places) | π_name (post-hoc) | LR′ = p_d/π_name | Flag (LR′ < 3) |
|---|---|---|---|---|---|---|---|---|
| E11 | tell_es_sultan | (pool or cistern) + tomb | 0.524 | 1.91 | 1.00 (1; reduced) | 0.852 | 1.17 | yes |
| E16 | hyrcania | pool | 0.587 | 1.70 | 1.00 (1) | 0.897 | 1.11 | yes |
| E25 | four candidates | cave + pillar + two openings | 0.087–0.089 | 11.2–11.5 | 0 of 111 tokens (4; reduced to cave) | 0.026 | 14.3 (p_d 0.367) | no |
| E26 | x35_cave13 | cave | 0.570 | 1.75 | 1.00 (4) | 0.853 | 0.59 (p_d 0.5) | yes |
| E27 | jer_tombs_kings | tomb + monumental | 0.125 | 7.99 | 1.00 (2) | 0.626 | 1.60 | yes |
| E29 | jericho_palaces, hyrcania | pool | 0.324, 0.587 | 3.09, 1.70 | 1.00 (1) | 0.897 | 1.11 | yes |
| E48 | jer_kidron_mon | tomb + monumental | 0.125 | 7.99 | 1.00 (2) | 0.626 | 1.60 | yes |
| E55 | jer_bethesda | pool + twin pools | 0.096 | 10.44 | 1.00 (1; reduced) | 0.505 | 1.98 | yes |

p_d is 1 where Sprint 1 had no estimable p_d (flagged in `lr_prime.csv`). Sprint 1's LR_upper is 1/q*; `lr_prime.csv` also gives 1/π for a like-for-like comparison.

What this changes: the v2 §2.6 bound used q* from random districts. At named places the same clause sets are 1.5–5 times more likely to be matched (tomb + monumental 5.0×, pool + twin pools 5.3×). For every row except E25, the best a feature match can do against a real-name composer is to move the a:b odds by a factor of about 2 or less. The v2 "n* matches needed to overturn BF(a:b)" figure therefore rises. Against log10 BF(a:b) = 7.44 (Sprint 2 primary; Plan (a) may revise it), matches at the best non-E25 LR′ of 1.98 would need 25 independent matches; at the median LR′ of about 1.2, more than 90. Matches as strong as E25 (LR′ ≈ 14) would need 7. E25 alone keeps a bound near its Sprint 1 value.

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

- P-b1 (single-atom π 2–5 × q*): partly. π_name / q* is 1.5–2.8 for pool and 1.5 for cave; the plan's π_null is capped at 1.0.
- P-b2 (rare multi-atom sets < 0.05): mixed. Holds for E25 (0.026). Fails for tomb + monumental (0.63) and pool + twin pools (0.50): named places on the sheets are mostly Jerusalem, Jericho and towns with large ASI records.
- P-b3 (scroll repeat share below the C1 median 0.36): yes (0.28).

## 7. Limits

- The pool of named places on ASI online sheets is small (51 places). Jerusalem dominates the JOS pool (about a quarter of mentions).
- The plan's π_null is not informative here (1–4 places). The π_name sensitivity is post-hoc and answers a slightly different question (any named place, not one the source describes with that feature).
- Josephus synonym map below threshold; T4 mixes and every JOS-derived π inherit this.
- ONO lemma geocoding is 14%, because the gazetteer allowed by the plan (atlas, Pleiades, N&S notes) has no point for most biblical villages. OpenBible coordinates would raise this but are not in the plan's gazetteer list; that would need a new frozen amendment.
- Search allowance N = 1 (median `ratings.csv` rows per entry, 99 rows / 61 entries), so no extra same-name places were searched.
