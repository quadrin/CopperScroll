# Evidence components

Rated 15 October 2026 (Los Angeles). Every atlas candidate is rated on five parts of its case — reading (R), place (P), feature (F), date (D), each 0–3, and uniqueness (U) — under the [rubric](RUBRIC.md), which was committed before any rating (`6200ece`). The weakest of R, P, F and D sets the label. The ratings replace the atlas's single low/medium label in the atlas view.

This is a description of the evidence. It identifies nothing and excludes nothing; the [outcome ledger](../../progress/outcome_ledger.json) is unchanged.

## Re-rating under amendment A1 (30 November 2026)

All 93 candidates were re-rated under [rubric amendment A1](RUBRIC.md#amendment-a1--30-november-2026-owner-decision) (owner decisions of 30 November 2026). A component is now **u** (open) when the record is silent. The counts in "Result" below are the record of the ratings before A1.

| Label | Candidates |
|---|---|
| strong | 0 |
| partial | 0 |
| weak | 69 |
| open | 23 |
| none | 1 |

- **R** comes from the plate only. 23 rows have R 1: the plate check examined an anchor word and found a lacuna, an ambiguity or a lean against the reading. The other 70 are open and provisional. No row has R 2 or R 3.
- **P** has a level in 8 rows: 31 Doq, 31 ʿAin Duk, 35 Mar Saba, 35 Hyrcania and 57 Gerizim (P 3); 18 ʿAṣla, 38 ʿAin en-Naṭuf and 59 Kh. Ibziq (P 2, surviving names, not exclusive). The other 85 are open. At entry 31 the name Doq is not disputed; the disputed landmark word is rated under R (R 1). Each open P has a `metadata` record: no place name (31), editors only (29), unproven anchor (10: Koḥlit, Sekakah), conditional toponym (5: 32 Choziba, 40 Beth-Horon, 47 Bir Ayyub, 49 Siloam, 58 Beth Shean), ancient testimony without a surviving name (6), restored name (4).
- **F** is open in 19 rows where no feature of the kind is reported. One row keeps F 0 and is the only "none": 43 Tell el-Ful, where the entry needs the mouth of a gorge and the land has none (no cliff or scarp within 1 km on the 1:20,000 sheet; steepest slope 27 degrees on the 30 m model).
- **D** is open in 17 rows where the only date is a survey label, surface pottery or nothing.
- Each row keeps its old basis text. Each changed component has `previous_level` and a short `a1` reason, and each row has a dated line in `review`.
- **The atlas reads the new ratings.** `atlas/app/atlas-components.json` holds an open component as `null` and lists it in `open`. The atlas shows it as a dashed ring with the word "open", in grey, apart from "none" (a recorded contradiction, red).

## Result

92 candidates, plus entry 41 (no candidate) (counts as of 17 October 2026):

| Label | Candidates |
|---|---|
| strong | 0 |
| partial | 0 |
| weak | 46 |
| none | 46 |

- **No candidate has every part at 2 or better.** No feature is rated 3 (all described elements present) and no date is rated 3 (the feature itself dated in the window). 16 candidates have a specific recorded feature (F 2).
- **Place and feature are the commonest weak links**: P limits 65 rows and F 56 (alone or with others), against D 25 and R 23. 32 candidates rest on no place evidence at all, only entry order or landscape.
- **U:** 72 untested, 18 not unique (a documented rival meets the same tested subset), 1 conditionally excluded (Siloam, entry 49: the ledger's two L103 exclusions).
- **Former "medium" ratings:** 16 are weak and 3 are none — 9 East Gate (F 0: no cistern within 18 m), 18 ʿAṣla (F 0), 59 Kh. Ibziq (F 0: no conduit). 17 Buqeia and 35 Mar Saba rose to weak on 17 October.
- **Highest sums** (each still weak): 16 Hyrcania, 29 Jericho palaces, 31 Doq and 49 Siloam (R1 P3 F2 D2: only the disputed word is weak), 58 Beth Shean (R3 P2 F1 D2). 57 Gerizim fell to none on 17 October (D 0).

## Later changes

- **16 October 2026** (Perlego reads, [findings log](../../logs/findings_log.md#16-october-2026--perlego-reads-folded-in-eleven-books)): D rises from 1 to 2 for 51 and 53 at the south wall and for 51 at the SE corner. *The Southern Wall* (Baruch & Reich 2023) records a stratified Herodian stratum in Areas A–B (Tables 4.1–4.2 pp. 68, 80). No label changes; D now limits 25 rows, not 26. Entry 1's F and D basis now records the Early Roman houses and stepped cistern in Wadi Nuʿeima (Taha 2020 pp. 277–278); its levels do not change. Each changed row has a `review` note.
- **16 October 2026, later** (Lefkovits 2000 read from the owner's copy, [extraction](../../../registration/lefkovits2000_items3_5_7_extracted.md)): R rises from 2 to 3 for entry 3 (both candidates; all three editions read the court of the peristyle, the cistern and the upper entrance, p. 64) and from 1 to 2 for entry 5 (Puech and Lefkovits read samekh, the staircase; Milik dissents, pp. 90–93). Entry 7 keeps R 1; Lefkovits reads חמדה but calls every letter ambiguous (p. 110). No label changes; R now limits 23 rows, not 24. Entry 29's `decisive_next` now points to Plan 14, after Netzer 2001 pp. 74–84 were read ([extraction](../../../registration/netzer2001_pp74-84_extracted.md)).
- **16 October 2026, later still:** a new candidate for entry 27, the Givati monumental building (jer_givati), added at the owner's request as the dwelling-reading candidate (Unearthing Jerusalem ch. 13). Rated R 2, P 0, F 1, D 2, untested; label none. There are now 92 candidates plus entry 41: 47 none, 45 weak.
- **16 October 2026, JSTOR reads** ([Bethesda extraction](../../../registration/bethesda_jstor_2026-10-16_extracted.md); [Siloam extraction](../../../registration/siloam_jstor_2026-10-16_extracted.md); [Guil 2017](../../../registration/guil2017_siloam_extracted.md); [Bull, BASOR 190](../../../registration/bull_tell_er_ras_1965_1968_extracted.md)): F rises from 0 to 1 for entry 56 at Bethesda. Von Wahlde 2009 p. 128 reports a central cistern and grottoes with steps east of the twin pools, dated by coins to 68 CE, but no threshold or west entrance. The label stays none (P 0); F now limits 56 rows, not 57. Entry 55's D basis adds the pools' dates. Entries 49 and 57 keep their levels; their `decisive_next` now names the two Siloam channel junctions and BASOR 190.
- **17 October 2026** (Amit 1989 read from the owner's copy, [extraction](../../../registration/amit1989_doq_extracted.md)): D rises from 1 to 2 for 31 Doq. Herodian rooms were excavated on the fortress's north-east spur (Netzer 1982, reported by Amit), and the Hasmonean water system stayed in use. The label stays weak (R 1). Calibration example 31 in RUBRIC.md records the earlier value. Also: Duprez 1970 read for 55 and 56 (no level change).
- **17 October 2026, new Drive sources** ([frozen tests](../../../registration/new_sources_2026-10-17_tests.md), committed before reading): 35 Hyrcania F 1→0 (Patrich 1989 p. 244: no diversion dam at the southern intake; label none); 57 Gerizim D 1→0 (the 2021 coin volume treats every coin of 50 BCE–70 CE as a chance loss and has the site unsettled until the late 3rd c.; label none); 49 Siloam F 1→2 under Milik's 'pipe' sense (Channel IV, the Second Temple feed channel of the stepped pool; label stays weak). No level change for 3, 5, 8, 9, 10, 16, 29, 30 or 38.
- **17 October 2026, round-2 sources** ([frozen tests](../../../registration/new_sources_round2_2026-10-17_tests.md), committed before reading; [results](../../../registration/new_sources_round2_2026-10-17_results.md)): Patrich's *Map of Deir Mar Saba* raises 35 Mar Saba F 0→1 (three undated cairns on the Kidron gorge below the monastery) and 1 and 17 Buqeia D 0→1 (Hellenistic and undivided Roman survey sherds at Kh. Abu Ṭabaq and two other valley fortresses). All three go from none to weak. Yadin, Gibson 2005/2011, Gibson and Jacobson 1994, Arie 2023, Bar-Adon 1989 and HA 85 change no level.- **22 October 2026, NLI photo reads of 21 Oct** ([records](../../sources/nli_photos_2026-10-21/)): no level changes. Basis text added for 3, 5, 8, 9, 10 (Gibson & Jacobson 1996), 16, 20, 21, 29, 35 (Patrich 2002, Feldman, Ilan & Amit 2002, Netzer 1978, Netzer & Garbrecht 2002, Netzer 2001 plan sheets), 51, 54 (Avigad 1954), 55, 56 (Pierre & Rousée 1981) and 57 (Gerizim I). Corrected: entry 3's D basis said Gibson and Jacobson 1996 was unread, and its `decisive_next` used Wilson's "No. 8" for their numbering; their Great Sea is No. 3 (W8), and their Cistern 8 is W9, the Well of the Leaf (G&J pp. 5, 33–39, 54–55). Flag for review: Avigad p. 61 names no Zadok at Bene Ḥezir (51/jer_kidron_mon keeps F 2).

- **30 October 2026** (books and USC images of 29–30 October, [records](../../sources/books_usc_2026-10-30/README.md)): no level changes. Basis and `decisive_next` text only: 57 Gerizim (JSP 8: later use of summit staircases and cisterns is Late Roman or Byzantine only; staircase record corrected; Magen 2005 named for the Tell er-Ras branch); 40 Beth-Horon (both HA locators explained, no tomb drawing in either survey); 38 ʿAin en-Naṭuf (Kochavi 1972 places Netophah at Kh. Bad Faluḥ: recorded as the named alternative; P kept at 2, the more conservative of the two proposals, and the P 2→1 or new-candidate choice left to the owner); 31 Doq (the 2002 Fig. 2 legend calls the double line a siege wall, EXPOSED); 1 (stale TIR p. 197 note corrected; TIR p. 93 rejects Achor = Buqeiʿa, an editors' judgement); 24 Wadi Kuteif (primary citation JSP 10 pp. 257–258 for E508); 5 Temple (Kh. el-Ḥanzir spiral-stair cistern as a type comparandum); 42 Tekoa–Herodium (a dam near a conduit bend exists in the sector but is Byzantine).
- **12 November 2026** (three checks on held sources, [findings log](../../logs/findings_log.md)): no level changes. Basis and `decisive_next` text only: 59 Ibziq and Salhab (Gophna and Porat 1972, sites 51, 52 and 65: no channel, no Roman sherds); 43 Tell el-Ful (no gorge within 2 km on the 1:20,000 sheet and the 30 m elevation model); 43 Tekoa–Herodium and 40 Naṭuf (Hirschfeld 1985 searched: no pit at a gorge mouth, no burial chamber with a channel). `decisive_next` corrected where the step was already done: 38 Naṭuf, 12a (two rows), 16 Tell es-Sultan, 17 (two rows), 23. The atlas columns of 51 `jer_se_corner` changed the same day (owner decision on C63/C65).
- **14 November 2026** (owner decision; [sources](sources/entry57_jericho_gerizim_2026-11-14.md)): a second candidate for entry 57, the Jericho "Gerizim" (`jericho_gerizim`): one place for the two mounds at the outlet of Wadi Qelt, Cypros (Tell el-ʿAqaba) and Nuseib ʿUweishira, after Allegro 1960 and Eshel 2002, 2015. Status possible, confidence low. Rated R 3, P 1, F 1, D 2, untested; label weak (P, F). Jebel et-Tur stays preferred (none, D). There are now 93 candidates plus entry 41: 47 weak, 46 none.
- **2 December 2026** (owner decision; D-grade audit): a descriptive column, `D_class` (A / A- / B / C / E / N; [RUBRIC](RUBRIC.md), "D date class"), stored as `D.date_class` in `ratings.json`, rendered in `ratings.csv` and passed to the atlas as `dateClass`. No levels changed.
- **2 December 2026** (owner decision, option b): E46 `ramat_rahel` F and D bases re-pointed from the pre-window garden pool to the Area B2 Plastered Reservoir (*Ramat Raḥel IV* ch. 6 pp. 91–100). Floor deposit L10226 mainly ca. 1st c. BCE; roof collapse not before the Late Hellenistic/Early Roman period. Levels unchanged (F 1, D 2); D_class A-.
- **2 December 2026** (owner decision): entry 54 gains a third candidate, `jericho_tomb_h` (Jericho Tomb H, the Goliath family tomb; Hachlili & Killebrew 1999), under the Jericho (ירחו) reading. R 1 (as the other E54 rows), P u (reading-dependent), F 1, D 2 (D_class A), U untested: weak — R, F; open P. No coordinate is assigned. Its 14 pottery vessels are recorded as a coincidence, not a match. The atlas place and candidate are added in `atlas/research/build_atlas.py`. Rows: 95.
- **4 December 2026** (owner decision): entry 25 gains a third candidate, `el_masiya` (el-Masiya cave, upper Naḥal Darga, NE of Herodium; Frumkin and Patrich in *Nikrot Tzurim* 13, 1986, pp. 71–87; [sources](sources/entry25_el_masiya_2026-12-04.md)). R u, P u (as the other E25 rows), F 2 (two mouths, a pillar between them, the second mouth on the north; facing "east" in the text, about ESE on the plan), D 2 (D_class C: excavated Jannaeus prutot and 1st–early 2nd c. CE pottery in a robbed cave; mouths and pillar undated), U untested: weak — F, D; open R, P. Flagged: the MALHAM survey form is needed to confirm whether the main mouth faces E or ESE. Map position (owner approval): 31.67292 N, 35.27082 E, an approximate conversion of the published Palestine grid 175.75/120.05 (EPSG:28191), not a surveyed mouth.
- **4 December 2026** (owner decision): fairness pass on rows the A1 re-rating left uneven. Entry 29, all four rows: R u → 1 after a non-blind plate check of VII 3 ([note](../../text/plate_check_vii3_2026-12-04.md)); the place word is a lacuna, as at 16 and 21. Entry 27 `jer_tombs_kings`: D u → 2 (class B) from Kloner–Zissu 2003 pp. 133–136, the same standard as 48; label open → weak. Entry 25 `el_masiya`: U untested → not unique (named rivals IV/17, Twin Cave, XII/53). Entry 55 `jer_bethesda`: Devillers 1999 vs Reich logged in the D basis as an open conflict; D 2 kept. Entry 31 `doq`: F 1 → u (owner approved 4 Dec): no drying installation is recorded under the adopted drying-place reading. Edit-log rows B460–B464.

## Files

- [ratings.json](ratings.json) — one row per candidate, with the anchor words, a basis and repository sources for each part, the observation that would most change the weakest part (`decisive_next`), and the raters' flags.
- [ratings.csv](ratings.csv) — the same, flat.
- [record_conflicts.md](record_conflicts.md) — 79 places where the atlas text or a table disagreed with a newer or more specific record, each resolved on 15 October: 51 corrected, 1 clarified, 15 not a conflict or needing no change, 12 left for owner decisions (candidate lists, statuses, confidence labels, one ledger question).
- `atlas/app/atlas-components.json` — the compact copy the atlas reads.

Rebuild after editing `ratings.json`: `python3 tools/build_evidence_components.py` (`--check` fails if an output is stale or a row is missing).

## Method

Five raters each took a block of entries (1–12a, 13–28, 29–37, 38–48, 49–60) from one brief, citing repository files for every level; background knowledge could only lower a level. All three calibration examples in the rubric came back with the same values. The 1,095 citations name 88 repository files; all exist. Five were checked against their text (feature constraints line 26, findings F12.4 and F11.3, the L103 ledger records, Phase 5 assessments line 4).

Integrator review, for consistency across raters (each change is noted in the row's basis and `review` field):

- **P = 0 where the entry names no place** (the rubric's level 0), in 13 rows the raters had put at 1 for an order-derived location: 3 (both), 12, 12a (both), 16 Tell es-Sultan, 23, 25 Qumran, 26, 27 (both), 28, 33. Also 40 ʿAin en-Naṭuf: the name read (Horon) points to Beth-Horon.
- **P = 3 under a restored name**, as the raters did for Beth-Horon (40), when the restored name is independently located: 16 Hyrcania, 29 Jericho (three candidates). The restoration is rated under R. 29 Hyrcania stays 1: its restored name is Kidron, tied to Hyrcania by one editor.
- **R = 1, not 0, for 12 and 12a**: the court name is lost but restored by each edition.
- **R may differ between candidates of one entry** when they rely on different words: 35 Hyrcania needs the minority sense "dam" (R 1), Mar Saba the agreed letters (R 2). The rubric's sentence that R repeats per entry is superseded on this point.
