# Likelihood plan v1, Amendment 1 (Alex's revised Sprint 1 brief)

Written 5 December 2026 after Alex re-sent the Sprint 1 brief (00:37Z) with additions. Plan v1 (`LIKELIHOOD_PLAN_v1.md`, sha256 3e8187e7…, frozen 00:31:21Z) is not edited.

**Disclosure.** Before this amendment was written, the v1 Step 2 run (detection pairs and estimates) and the v1 Step 4 run (clause sets, shuffles, synthetic scrolls, candidates) had already been executed on all 153 ASI sheets. Their outputs stand as the v1 results. Everything below is run after this amendment is frozen and is labelled A1 in the outputs. Nothing in this amendment was chosen after looking at a result it changes, except that I knew, from the v1 run, the v1 pooled miqveh and cave detection numbers.

## A1.1 Step 2: more miqveh pairs and negative results
- Add the Tel Hebron and Beit Nattif units in `base-rate/miqwaot/benshlomo2017_tal2019_controls_coded.csv` as miqveh reference units (one unit per distinct `lat_approx`/`lon_approx` point, same radius rule, r = 300 m; the points are approximate, so 600 m is also reported). They join the Adler pairs under source label `BenShlomo2017+Tal2019`.
- `outputs/negative_observations.csv` must include the Gobat School excavation (HA-ESI 125, Kagan 2013) and Warren's Double Gate niche probe, plus the other held negative searches listed in v1 §3.4, each with spot, method, reach and branch, from the session notes that record them.

## A1.2 Step 4: out-of-corridor primary, and the miqveh table
- **Primary background = out of corridor.** q_R and λ are recomputed using only the 18,127 records on the 141 out-of-corridor sheets and random points on those sheets (same seed, 20,000 points per class). The v1 all-sheet values are kept as a secondary column. Shuffles (1,000) and the 100 synthetic scrolls are re-run on the out-of-corridor background, same seed and same draws.
- **Miqveh table.** A second background for miqveh-type clauses uses the Adler 2011 Table 1 points (850 rows) plus the Tel Hebron/Beit Nattif units. For random points on out-of-corridor `full` + `systematic` sheets, q_R = share with at least one bath within R (2.5 km; 1 and 5 km sensitivity), for (a) any miqveh and (b) a double entrance or divided entrance (`double_entrance` = y or `entrance_divider` ≠ m). These lists are compilations, not surveys, so no detection correction is applied; the result is "k of n listed". The E25 Ḥorvat Geres miqveh branch is placed against (b).

## A1.3 Step 7 list
Add Reich 1990 (PhD) and Gibson & Lewis 2019 to the VOI list. Amit 1994 is listed as *MYS* 3.

## A1.4 Predictions
`PREDICTIONS_v1.md` must also hold predictions for Zissu 2001 *MYS* 10 (tomb positions around Kh. Samiya) and Corbo 1989 pp. 29–30.

## A1.5 VOI implementation details (fixed before computing any score)
- Date questions: Δ(in window) = log10(1 / s), where s is the share of ASI records of the feature class whose own record is window-dated (`y`), all sheets. Δ(outside window) is capped at 1 ban (a tenfold change) so that a single exclusion does not swamp the ranking; sensitivity with a cap of 2.
- Coverage questions (did a search reach the target): Δ = log10(1 / (1 − p)), p = 0.5 (uninformed) for the chance that a reached excavation records a deposit of the scroll's kind, since no held data estimate it.
- Where the source is a secondary account of material the project already holds through a later citation, P(settle) is still 0.5 unless a held reference class gives a number.
