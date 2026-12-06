# Likelihood framework, Sprint 2 follow-up (b): topographic synthetic-scroll null — frozen plan v3b

Drafted 2026-12-06 in the thread "Check generator readings on Puech plates". Approved by Alex 2026-12-06 02:45Z with one change (a frozen synonym map for Whiston's archaic landmark words, §3.2), which is made here. **Status: frozen, not run.** The freeze is its SHA-256 and UTC time written to `analysis/likelihood/FREEZE.txt`, with this file committed alone on a branch before any extraction or script runs. No adopted rating, status, coordinate or existing frozen hash is changed by this plan.

Code goes in `analysis/likelihood/scripts/s3b_*.py`; outputs go in `analysis/likelihood/outputs/sprint2_followup_b/`.

## 0. Why this null

Sprint 2 (§2.6) set two bounds:

1. A place-name (P) match carries no weight on the generator question, because a composer can use real names.
2. A feature match moves the a:b odds by at most LR_upper = 1/q*, where q* is the chance that a **random district** of the same survey class contains the clause set.

The second bound uses the wrong null for a composer who uses real names. A composer who writes "the tomb at X" or "the pool at Y" for a real, named place picks a place that is a settlement or a landmark. Such places have tombs, pools and cisterns more often than a random district does. So, under (b) with real names, the chance of a feature match at the named place is higher than q*, and 1/q* overstates what a match is worth.

This plan builds synthetic scrolls from real period place mentions with their real landmark words, and measures two things:

- **Name-level regularities** (repeat share, biblical share, region runs) under a composer who draws from a period gazetteer. This gives G3a, G3b and G5c the reference distributions that v2 lacked ("no reference corpus, so a weak threshold").
- **π_null(S)**: the chance that an entry composed from a real place mention with clause set S has an ASI record matching S near that place. This is the right null for a P-anchored feature match. It gives LR′_upper = 1/π_null(S) for each Sprint 1 F ≥ 2 row.

## 1. Exposure disclosure

- I know all Sprint 1 and Sprint 2 results: the scroll's repeat share 0.28, biblical share 0.50 (lexicon definition), region runs 10 against 6.6 expected, direction shares, the 12 codable F ≥ 2 rows, their q* and LR_upper, and Sprint 1 Null 2 (Mishnah phrases).
- `tables/landmark_lexicon_index.csv` has `onomasticon_relevant` and `josephus_relevant` columns. These record whether each scroll landmark term occurs in the two works. I have seen that table. I have not tabulated place mentions, landmark co-occurrences or geocodes from either work.
- No synthetic scroll of this kind has been drawn.

## 2. Sources

| Code | Source | Access | Use |
|---|---|---|---|
| ONO | Notley & Safrai 2005, *Eusebius, Onomasticon* (Brill) | Held: `gs://copper-scroll-cog-1030/pdf/Notley-Safrai-2005-Eusebius-Onomasticon-ff45f8f0/` (252 pp., text layer on every page) | Lemmas with the English translation column; Notley & Safrai's numbered notes give modern identifications |
| JOS | Josephus, Whiston translation: *Jewish War* 1–7, *Life*, *Antiquities* 13–20 | Project Gutenberg plain-text files, fetched 2026-12-06 ~02:50Z through the Claude browser on Alex's Mac (the container's proxy blocks gutenberg.org): `pg2850.txt` *The Wars of the Jews*, 1,342,785 bytes, SHA-256 `9a72663aefa6b22bb4398d5f878bb027c6b6de839e7cbe744a34240505fd8d20`; `pg2848.txt` *Antiquities of the Jews*, 3,067,150 bytes, SHA-256 `bb2e32da8ba3adc109b7694e6a8f2f11570462af2bedd55798da70b754c6e440`; `pg2846.txt` *The Life of Flavius Josephus*, 168,495 bytes, SHA-256 `7c4408526f781f67bf2c6a0af43e0b207d6aaeddb1051636b3cb4186d02c2894`. URLs `https://www.gutenberg.org/cache/epub/N/pgN.txt`. The run checks these hashes before parsing and stops on a mismatch | Place mentions with landmark words, 1st c. CE |
| JOS-he | Simchoni 1923 Hebrew *Jewish War* (Daʿat PDFs) | Held in Drive (catalogue row "Josephus – The Jewish War, Simchoni trans. 1923 – Daat source PDFs.zip", read U) | Cross-check only: Hebrew landmark words for the *War* mentions |
| GAZ | Coordinates: (1) the project atlas places (`atlas/app/atlas-data.json`); (2) Pleiades (public, CC-BY) for names not in the atlas; (3) Notley & Safrai's identification notes, mapped to a modern site name and then to (1) or (2) | Held / public | Geocoding |

ONO is c. 290–325 CE and every lemma is biblical by construction. JOS is contemporary with the scroll's window but literary. That is why they run as separate pools (§4.1).

## 3. Extraction rules (fixed now)

### 3.1 Mentions

- **ONO:** one mention per lemma, plus one per additional place named in the lemma's description (e.g. "eight miles from Diocaesarea" gives a mention of Diocaesarea). Text = the English column of that lemma.
- **JOS:** one mention per occurrence of a place name from GAZ in the text. Context window = the sentence, extended to ±30 words if the sentence is shorter.
- A mention is kept if its place can be geocoded to within 2 km (GAZ order of preference as listed). Mentions that cannot be geocoded are counted and reported by source, not used.

### 3.2 Landmark atoms: frozen synonym map

Whiston's English is 18th-century and Notley & Safrai's is modern. One map covers both. It is matched case-insensitively on word boundaries, plurals and possessives included, in the mention's context window only. Atoms are the Section B atoms used in Sprint 1 (LIKELIHOOD_PLAN_v1 §4.1 line "Codable atoms").

| Atom (Section B column) | Words and phrases that set it |
|---|---|
| cave (cave_natural / chamber_rockcut) | cave, cavern, den, grotto, "hole(s) in the rock(s)", "hollow of the rock", "chamber(s)" or "room(s)" within 4 words of hewn / cut / rock |
| tomb (tomb_rockcut) | tomb, sepulchre, sepulcher, sepulture, grave, "burying-place", "burial place", "place of burial", mausoleum, "monument(s)" only when followed within 3 words by "of" + a personal name |
| kokhim (tomb_kokhim) | none in either translation; not coded |
| cistern | cistern, pit (not pitch / pitched), well, "receptacle(s) for water", "receptacle(s)" within 6 words of water / rain |
| pool (pool_reservoir) | pool, "fish-pool", pond, reservoir, basin (only within 6 words of water), "pool(s) of water". Not "lake" or "sea" |
| spring | spring (not as a season: excluded when within 3 words of season / winter / summer / time), fountain, "fountain-head", "spring-head", "source" (only within 6 words of water / river / brook) |
| spring_tunnel | "subterranean / underground passage(s)", "mine(s)", "cavity / cavities" — each only within 6 words of water / fountain / spring |
| miqveh | none; not coded |
| pillar (pillar_m) | pillar, column |
| porch (porch_col) | porch, portico, cloister (Whiston's usual word for a stoa), colonnade, piazza, stoa, "row(s) of pillars / columns" |
| two_openings | "two" within 3 words of entrance(s), entry, mouth(s), door(s), gate(s), opening(s), passage(s) |
| facing | north, south, east, west, and northern / -ward / -wards, "toward(s) the north" etc. |
| monumental | monument, memorial, pyramid(s) (Whiston uses this for Helena's tomb), "sepulchral monument" |
| twin_pool | "two" within 3 words of pool(s) / reservoir(s) / fish-pool(s) |
| spring_mouth | mouth, head, "fountain-head", "spring-head" within 4 words of a spring word |

Words with no Section B atom are recorded but give no ASI atom, as with the scroll's own terms (v1 §4.1): conduit, aqueduct, "water-course", channel, pipe, trough, tower, gate, wall, valley, brook, torrent. This keeps the synthetic entries coded in the same way as the scroll, where אמה (conduit) carries no ASI atom.

- A mention's clause set S = its feature atom (the first feature atom in the window) plus any qualifier atoms. A mention with no feature atom is a **name-only** mention.
- **Synonym-map check before any statistic:** 100 mentions per source (seed 20261206) are coded by hand. If precision or recall of the feature atom is below 0.85 in either source, the map may be changed once. The change is written as a dated amendment, hashed and committed alone before the check is repeated on a fresh 100 mentions. After that the map is not changed again.

### 3.3 Regions (coordinate rules, fixed now)

- **Jerusalem:** within 5 km of the Temple Mount centre.
- **Jordan Valley and Dead Sea:** ground elevation below −150 m at the point (SRTM), or within 3 km of the Dead Sea shoreline polygon.
- **North:** latitude north of 32.05° N (Gerizim and Beth Shean fall here).
- **Other:** everything else.

The same rules are applied to the scroll's place names that have a consensus point in the atlas. This gives a **coordinate-region** version of G5c for the scroll, reported beside the v2 consensus-region value.

### 3.4 Biblical share (external definition)

A place name is biblical if it appears in the OpenBible.info Bible Geocoding dataset (public, CC-BY; download and record SHA-256 before use). The scroll's biblical share is recomputed under this definition and reported beside the v2 lexicon value of 0.50.

## 4. Synthetic scrolls

### 4.1 Composer models

- **Pools:** C1 = ONO only; C2 = JOS only; **C3 = mixed** (each draw from ONO or JOS with probability 0.5). C3 is primary.
- **Draw:** each synthetic scroll has 50 place-name tokens, the scroll's own count (v2 G3a). Each token is drawn from the pool weighted by mention frequency (so famous places recur as often as the source mentions them). The token's mention brings its clause set S, or none.
- **Order:** O1 = random order; O2 = route order (nearest-neighbour tour from a random start). O1 is primary for the name statistics; both are reported for region runs.
- **Number:** 1,000 scrolls per model × order, seed 20261206.

### 4.2 Statistics per synthetic scroll

| ID | Statistic | Definition |
|---|---|---|
| T1 | Repeat share | (tokens − distinct names) / tokens, as v2 G3a |
| T2 | Biblical share | §3.4 definition |
| T3 | Region runs | Adjacent same-region pairs among tokens with a region, §3.3; and the permutation expectation within the scroll |
| T4 | Landmark-type mix | Share of tokens with each feature atom; descriptive |
| T5 | Feature match at the named place | For each token with a codable S whose point lies on an ASI online sheet: does any ASI record matching S lie within 2.5 km of the point? |

T5 uses the same ASI record coding and the same atom-matching function as Sprint 1 (`asi_records_coded.csv`, Amendment 1 rules). Primary: all ASI sheets, because a composer would name corridor places too. Sensitivity: out-of-corridor sheets only.

**Search allowance in T5.** The register's candidates were found by searching more than one place per entry. To match that, a synthetic token counts as matched if S is matched within 2.5 km of any of up to N places that carry the same name in GAZ, where N = the median number of `ratings.csv` candidate rows per entry (computed from `ratings.csv` at run time and logged).

### 4.3 The key output: π_null(S)

For each clause set S that occurs in a Sprint 1 F ≥ 2 codable row: π_null(S) = the share of synthetic tokens with clause set S (pooled over the 1,000 C3 scrolls) that match under T5. If fewer than 30 synthetic tokens carry S, the set is reduced to its feature atom plus its rarest qualifier, and this is flagged.

Then, for each Sprint 1 F ≥ 2 row: **LR′_upper = p_d / π_null(S)**, with p_d as used in Sprint 1 (1 where Sprint 1 had no estimable p_d, flagged). It is reported beside the Sprint 1 LR_upper.

## 5. Predictions and decision rules

### 5.1 Name-level (votes, as v2 §2.5)

| Test | (a) predicts | (b) predicts |
|---|---|---|
| T1 | Scroll repeat share above the C3-O1 95th percentile (districts revisited for retrieval) | Inside the C3-O1 central 90% |
| T2 | Scroll biblical share at or below the C2 (Josephus) 95th percentile | At or above the C1 (Onomasticon) 5th percentile |
| T3 | Scroll region runs above the C3-O1 95th percentile | Inside the C3-O1 central 90% |

T3 is also compared with C3-O2. If the scroll's runs sit inside the O2 range, its order is as geographic as a route-ordered composed list, and T3 cannot separate (a) from a (b) composer who orders by district. This is reported, not voted.

These votes **replace** the v2 thresholds for G3a (0.30) and G3b (0.50) in the v2 vote table. The v2 thresholds are kept in a second column for comparison.

### 5.2 Feature matches (the bound)

- For each Sprint 1 F ≥ 2 row: if LR′_upper < 3, the row is flagged **"explainable by real-place composition"**. Its match then says little about whether the entry describes a feature, beyond what the name already says.
- The v2 §2.6 statement "n* matches needed to overturn BF(a:b)" is recomputed with LR′_upper in place of LR_upper (best and median).
- **Scroll-level test.** M = the number of the scroll's codable entries whose register candidate has `asi_record_within_2_5km_matches` = yes in Sprint 1 Amendment 1 `candidates_vs_background.csv` (taken as frozen, not recomputed). The null distribution of M is the number of matched tokens among the same number of codable tokens in each C3-O1 scroll. (a) predicts M above the null 95th percentile; (b) predicts M inside the central 90%.

### 5.3 What would change the reading

- If π_null(S) is close to q* for the rare clause sets (tomb + porch + pillar; cave + pillar + two openings): real-place composition does not make rare matches easier, and the Sprint 1 LR_upper values stand.
- If π_null(S) is several times q*: Sprint 1 and Sprint 2 overstate what feature matches at named places are worth, and the bound in v2 §2.6 is loosened by that factor.

## 6. My predictions, written before extraction

These do not enter any decision rule.

- P-b1. π_null(S) for single-atom sets (tomb, cistern, pool) will be 2–5 times the random-district q, because named places are sites.
- P-b2. π_null(S) for the rare multi-atom sets will stay below 0.05, because porch, pillar and two-openings qualifiers are rarely recorded by the ASI even at major sites.
- P-b3. The scroll's repeat share (0.28) will sit below the C1 median, because the Onomasticon repeats famous cities often.

## 7. Limits

- ONO and JOS are not deposit lists. They model a writer who knows real places and their landmarks, not one who is inventing a treasure list.
- English landmark words come from translations. JOS-he is a check for the *War* only.
- Geocoding errors move T3 and T5. Each mention's geocode source is logged, and T5 is re-run with only GAZ (1) atlas points as a sensitivity.
- The ASI records what surveyors saw, not what existed in the 1st century. This bias affects the scroll and the null in the same way only if both point at the same kinds of places.
