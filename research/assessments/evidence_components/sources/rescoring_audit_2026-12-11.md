# 2026-12-11 Re-scoring audit proposal – E16, E29, E31, E57, E25, E48, E55 (owner-gated; nothing edited)

## Corrections

---

**Scope.** Proposal only. Register v76, Catalogue 06av, READINGS, `ratings.csv` and `ratings.json` were read and not edited. Every item below needs Alex's yes or no on its own.

**What was read.**
- Rubric: `research/assessments/evidence_components/RUBRIC.md` (frozen 15 Oct text, **Amendment A1 of 30 Nov**, D date class of 2 Dec), and the README "Re-rating under amendment A1" section. Repo `main` at `07c99fe` (7 Dec 2026, PR 226 merge); A1 re-rate commit `a8ce0165` (30 Nov); [ratings.json on main](https://github.com/quadrin/CopperScroll/blob/main/research/assessments/evidence_components/ratings.json).
- Open branches checked for edits to these rows: `ratings-fairness-a1-2026-12-04` (B464, already on main), `edit-log-b517-b520-v53-f-grades` (PR 228: E12, E12a, E21 only), `e25-e59-jerusalem-rows-2026-12-04` (merged). None touches the target rows.
- Register v76: the Drive file [00 PROJECT STATUS — Copper Scroll.md](https://drive.google.com/file/d/1mUnniwJolDPCv1PF0gGqcy8B27wFnPDB/view) is v76 (same byte size as the staged copy in `~/CopperScroll/register-v76-upload/`). Entries E16, E25, E29, E31, E48, E55, E57 read in the staged copy.
- [Nikrot Tzurim 2–7, 20–22 note](https://drive.google.com/file/d/1LmTGqmBaxDpMnHhU7yyQMoCswfqN27Yd/view) (Corrections section empty), the repo's XII/53 records (`research/history/gutfeld2020_xii53_finds_and_timothy_2026-10-24.md`; `research/regional/caves_entry25/README.md` line 92; `ERRATA 2026-12-05 – XII-53 coordinate.md`).

## 0. The main finding: the Register shows pre-A1 grades

The grade brackets in Register v76 for these entries are the **18 November snapshot** (Register "Global state": "live repository file checked 18 November"). The adopted file was re-rated under A1 on 30 November and changed again on 30 Nov – 4 Dec. Several premises in the audit request come from the stale brackets:

| Row | Register v76 bracket | Adopted on `main` now | What changed it |
|---|---|---|---|
| E16 Hyrcania | 1/3/2/2 weak | **1/u/2/2** weak (open P) | A1, 30 Nov: restored name → P u |
| E16 Tell es-Sultan | 1/0/1/1 none | 1/u/1/1 weak (eliminated B379, levels kept) | A1 |
| E29 Jericho palaces | 1/3/2/2 | **1/u/2/2** | A1 |
| E29 ʿAin Duk / Tell es-Sultan | 1/3/1/1 | 1/u/1/1 | A1 |
| E29 Hyrcania | 1/1/2/2 | 1/u/2/2 | A1 |
| E31 Doq summit | 1/3/1/2 | **1/3/u/2** | B464, 4 Dec: F 1 → u |
| E57 Jebel et-Tur | 3/3/1/0 **none** | **1/3/1/u weak** (open D) | A1 (D 0 → u); round-5 plate check (R 3 → 1) |
| E57 Jericho "Gerizim" | 3/1/1/2 | 1/u/1/2 | A1; round 5 |
| E25 IV/17 | 2/0/2/1 none | u/u/2/1 weak | A1 |
| E25 Kh. Qumran | 2/0/2/2 none | u/u/2/**1** weak | A1 (Twin Cave finds unstratified) |
| E25 el-Masiya, Ḥ. Geres | not listed | u/u/2/2 weak (both) | added 4 Dec (owner decision) |
| E48 Kidron monuments | 2/1/2/2 | u/u/2/2 | A1 |
| E55 Bethesda | 1/2/2/2 | 1/u/2/2 | A1 (editors only → P u) |

**Proposal 0 (text only, Register):** replace the grade brackets of these entries with the `main` values and replace "checked 18 November" in Global state. This changes no adopted rating; it only stops the Register contradicting `ratings.csv`. Other entries were not checked here and probably have the same drift.

## 1. E16 Hyrcania (Kh. el-Mird) – the B263 question

**Answer.** The question is already settled by A1. The rubric now says: "An identification proposed by editors, with no surviving name and no independent tie, is u" and lists restored names under open P (README, A1 section: "restored name (4)"). The row's P is u, with `metadata.kind = restored_name`. P is no longer "conditional on R"; it has no level. **Hold 1/u/2/2.**

**Clean-up proposal 1a (text only):** the B263 flag on all seven rows (16 hyrcania; 29 jericho_palaces, ain_duk, tell_es_sultan; 40 beth_horon; 49 jer_siloam; 55 jer_bethesda) still says "the place level assumes the doubtful reading". All seven now have P u, so the flag describes a level that no longer exists. Reword to: "B263 superseded by A1 (30 Nov): P open; the level that would apply if the reading holds is in metadata." Add `level_if_reading_holds` (3) to 16 hyrcania and the three 29 rows, as 40 and 49 already have.

**Cascade check 1b (the real question).** Applying the B263 logic as a rule ("P has no level when the name itself depends on a reading the plate leans against or an edition rejects") to the rows that still have a P level:

| Row | P now | Name evidence on the plate / in the editions | Rule result | Label effect |
|---|---|---|---|---|
| 59 Ibziq | 2 | Round 5: third letter **leans to ו, not ז**; last leans to final ך; "R 1: the plate leans against הבזך" | **P 2 → u** (`conditional_toponym`, level_if 2) | stays weak (R, D) |
| 35 Mar Saba | 3 | Round 5 and owner's own WSRP inspection (1 Dec): last letter of VIII 8 is **ת or ח, not final ן**; Wolters/Pixner read הקדרות | **P 3 → u** (level_if 3) | stays weak |
| 35 Hyrcania (eliminated B382) | 3 | same | P 3 → u (history row) | none |
| 38 ʿAin en-Naṭuf | 2 | Round 5: ט and final ף "cannot decide"; both blind readers read **ב where the name has נ**; Allegro and Luria read a tank, not a place | **P 2 → u** (level_if 2) | stays weak (R, F, D) |
| 18 ʿAṣla | 2 | Lefkovits divides העצ / לא with no place name; round 5 "cannot decide" at the end of IV 9 | **P 2 → u** (level_if 2) | **weak → open** (only R levelled) |
| 31 Doq, 31 ʿAin Duk | 3 | Round 5: second letter "leans to ר" blind, "cannot decide" non-blind; all editions read דוק | Rule bites on the blind result only. **Owner already kept P 3 on 30 Nov** ("the dispute is in the landmark word"). Hold unless the rule is adopted strictly. | — |
| 57 Jebel et-Tur | 3 | Owner's inspection: ג clear; middle letters corroded, not leaning against; all editions agree | Rule does not bite. Hold P 3. | — |

So a B263 rule cascades to **five rows** (59 Ibziq, 35 Mar Saba, 35 Hyrcania, 38 Naṭuf, 18 ʿAṣla). It is the same rule A1 already applied to 40 Beth-Horon and 49 Siloam (`conditional_toponym`), so adopting it is a consistency fix, not a new rule. Only 18 ʿAṣla changes label. **Recommend: adopt for 59, 35 (both) and 38; 18 at Alex's choice** (its trouble is an edition dispute, not a plate lean). What would reverse any of them: a blind plate reading that supports the name's letters.

## 2. E29 Jericho palaces (plus ʿAin Duk, Tell es-Sultan)

- **B263 check:** same as E16. All three rows have P u since A1 (`restored_name`: Jericho is Puech's restoration of VII 4; the VII 3 place word has no visible letters, plate check 4 Dec). Hold.
- **F 2 holds.** Rubric F 2: "a specific recorded feature has the landmark's kind plus at least one described relation or attribute; the others are unknown and none is contradicted." The feature is the northern of the two early pools (c. 18 × 13 m; Netzer & Garbrecht 2002 p. 376) – kind (reservoir) plus "northern". The missing surveyed wall tie at A(B)171, the undocumented pool-wall inlet (Plans 14, 15, 23) and the bath-drain junction (Netzer 2001 p. 108) all bear on the **conduit relation**, which is *unknown*, not contradicted. Unknown relations cannot lower F 2; only a contradiction could. The pools are observed walls (the common wall survives, lowered c. 2 m), not a reconstruction, so the one-level discount does not apply. F 3 is out of reach (the conduit link and "great" are not shown).
- **What would defeat F 2:** a plan or section showing the conduit enters the southern pool only, or that the "northern" pool is the later merged basin.
- **D 2 holds** (class A-): complex in use 50 BCE onward; the separate northern pool existed until Herod merged the pools, so it stood in the opening decades of the window.
- ʿAin Duk and Tell es-Sultan rows: F 1 and D 1 (class E) are district-level; no change.
- **Proposal: hold all three rows.**

## 3. E31 Doq (Jebel Qarantal) – does D 2 still hold?

**Current:** 1/3/u/2, D_class C. D basis: (a) Amit 1989 pp. 225, 227 nn. 5, 8 reports Herodian rooms on the NE spur from Netzer's December 1982 test excavation, second-hand, with no pottery or coins given; (b) Amit judges that the Hasmonean water system stayed in use.

**What the v76 reads remove.** Nikrot Tzurim 2–3 ([note](https://drive.google.com/file/d/1LmTGqmBaxDpMnHhU7yyQMoCswfqN27Yd/view) §1a–1b) give a second field description of the aqueduct and nine cisterns and **no date**; "Hasmonean" is the club's label. Applebaum (NT 2 p. 29) has Byzantine monks re-using cistern 2 only (amateur, unsourced). Netzer's round columbarium (*Davar* 14 May 1982, NT 6 PDF 80) is undated. So support (b) now has no dated observation behind it. The only dated phase of the fortress is Hasmonean (1 Macc 16:15, 135/134 BCE), before the window.

**Rubric test.** F is u, so D rates the site (fortress). D 2 needs "the site or complex … occupied in the window". D 1 covers "the site's evidence for the window is thin or doubtful". What is left is one second-hand period attribution of an unpublished test trench, with no finds cited. That is thin. The rubric says take the lower level when between two.

**Proposal 3: D 2 → 1** (D_class stays C). Label: weak — R, D (was weak — R); open F.
- *Defeats the proposal (restores D 2):* Netzer's 1982 Dok test-excavation records (IAA licence file) or a publication of the NE-spur rooms or the columbarium with Early Roman finds.
- *Would push further down:* a published date for the NE-spur rooms after 135 CE.
- Lower confidence than items 1b and 0: D 2 was raised by the owner on 17 Oct after reading Amit, and nothing new contradicts Amit; the change rests on applying "thin" strictly.

## 4. E57 Mount Gerizim (Jebel et-Tur) vs Jericho "Gerizim"

**Is D 0 strictly required?** No. Under A1, "Level 0 only if stratified evidence puts the feature outside the window. 'No evidence of date' … is u." The coin volume (Magen, Bijovsky & Tzionit 2021 pp. 59, 106, 129) treats window coins as chance losses; that is an interpretation, not a stratified context dating Cistern 2 or the stair out of the window. The adopted row has **D u since 30 Nov** (class N). The Register's "[3/3/1/0; none]" is stale (also R is now 1 after round 5, and the label is weak, not none).

**New angle, not in the D basis.** Josephus *BJ* 3.307–315: in summer 67 CE the Samaritans gathered on Mount Gerizim and were besieged there by Cerealis; Josephus says they lacked water (3.312) and 11,600 were killed. The repo cites *BJ* 3.307 only in `tables/landmark_lexicon_index.csv` line 108 (for the name), not as date evidence. *Ant.* 18.85–89 (c. 36 CE) is not occupation: Pilate blocked the ascent.
- **Option 4a: D u → 1** (class E): a dated, mountain-level presence in the window; thin, no archaeology on the summit. Label stays weak (R, F, D).
- **Option 4b: hold D u** if Alex reads the rubric's D levels as archaeological only.
- I lean to 4a, because the rubric's own D 1 examples include "a later tradition", and this is a contemporary report. The lack of water in 67 CE is itself a test worth noting: it fits summit cisterns not in working use, which agrees with Magen's later-use dates (JSP 8 p. 125).
- *Defeater for 4a:* a reading of *BJ* 3.307–315 that puts the gathering on the slopes or at Tell er-Ras rather than the summit plateau (Josephus says "the mountain called Gerizim").

**Consistency with Jericho "Gerizim" (1/u/1/2, D_class C).** Consistent: both rows have F 1, so D rates the site in both. Cypros was a garrisoned fortress in the window (destroyed 66 CE, *War* 2.484), so D 2 there; the Jebel et-Tur summit has no shown occupation, so D u (or 1 under 4a). P differs for a rubric reason (named mountain fixed by geography vs ancient testimony with no surviving name). R is the same anchor set (1 for both). **One stale text fix:** the jericho_gerizim P basis still ends "…so 1" although the level is u; reword to match A1.

Not proposed, noted: Jebel et-Tur's F basis describes a specific cistern at the head of the stair (kind + relation), which reads like F 2. The rubric's calibration example fixes this case at F 1 ("identity as the upper pit unresolved"), so it stays 1.

## 5. E25 Cave of the Column – promote XII/53?

**Precedent.** On 4 Dec Alex added el-Masiya and Ḥ. Geres as formal E25 rows on feature grounds (both u/u/2/2, weak, not unique). XII/53 is the stronger case on the frozen coding: the **sole in-region all-match** at cave level under B-PILLAR (A-ICCP: 1/215/422 of 638 in region; Register E25). Leaving it as an ungraded branch while weaker caves are graded is inconsistent.

**Proposal 5: add row `xii53`** – "Cave XII/53 (Cave 53A), Naḥal Qumran south bank", ITM 243182/627162, −293 m (coordinate already corrected by B513; the atlas point is a separate owner decision).

| Component | Proposed | Basis |
|---|---|---|
| R | **u** (provisional) | Same anchor words as the other E25 rows (cave, two entrances, column, north); no plate check. |
| P | **u** (`no_place_name`) | The entry names no place. Under A1 there is no P 0 for this case; 0 needs a contradiction. Puech's placement of the cave south of Cave 11 in the Qumran/Sokokah area happens to cover XII/53 (c. 1 km S of the Qumran park), but an editor's placement gives no level. |
| F | **2** | Cohen & Israel 2002 (*ʿAtiqot* 41 pp. 207–210, Plan 3): cave in conglomerate; 4.5 m opening facing east (Plan 3 chord 61° ± 11°), divided into north and south parts by pillar W2; south part blocked by a boulder. Gutfeld 2020 p. 71 and ICRC 2017 Fig. 2 (p. 73): opening NE, split by a built wall. Kind, two openings, divider, northern member – facing passes the 45°–135° sector only. Not 3: W2 is described as built "probably to stabilise" and is undated; whether it is masonry or rock is open (B512); the deposit point is unknown. |
| D | **2** (class C) | Excavated layers include Early Roman (Cohen & Israel); Gutfeld 2017 dig: scroll-jar and lid fragments 2nd–1st c. BCE, linen, two iron pickaxes; 53B: Late Hellenistic–Early Roman sherds (Gutfeld 2020 pp. 75–76). The cave was in use around the window; W2 and the mouth are undated. **Caveat:** I did not re-read Cohen & Israel's pages this session; if their "Early Roman" material is only 2nd–1st c. BCE jar types, take D 1 (rubric: take the lower). |
| U | **not unique** | Named rivals meet the same subset: Twin Cave (both-mouths level), IV/17, el-Masiya, Ḥ. Geres; out of region BR26:Fig22. Maresha IV (Amendment 8, "not unique (base rate)") applies only to the hewn-chamber reading; XII/53 is a natural cave, so A8 is not its basis. |

Label: **weak — F, D; open R, P** (A1: with P open the row cannot be above weak).

**Defeaters to record in the row:** (1) W2 founded on or above the Early Islamic layer (the cave then had one wide opening in the window, no column); (2) the ICRC NE bearing confirmed against "east" on a stricter sector. **Test:** Cohen & Israel's section through W2 and the threshold, or the 2017 excavation records for the entrance (Gutfeld's report has no foundation contact, pp. 71, 73–80).

**Cascade:** none to levels. The IV/17 and Kh. Qumran U bases already name XII/53. Register E25 should then list four or five adopted rows, not two (see item 0).

Note: XII/53's features are exposed, so it stays a named control in any future E25 test, whatever its row status.

## 6. E48 Absalom's monument

**Hold u/u/2/2** (the Register's 2/1/2/2 is pre-A1).
- R u: A1 rates R from the plate only; no plate check of X 12.
- P u (`editors_only`): Kidron placement rests on entry order and tradition; 2 Sam 18:18 and *Ant.* 7.243 do not fix it in the Kidron; King's Valley unresolved (Q22). Rogem Gannim's elimination (B383) removes a rival, but a removed rival cannot raise P.
- F 2: a specific free-standing monument with a west side (ASI 102/410; Kloner–Zissu 6-2). Fonck & Mallon 1924 ([note](https://drive.google.com/file/d/14_BYFar1-BT1uabz1QacNx2TZSdMT6QB/view)) give no depth, side or dated deposit, so they neither raise nor lower F.
- D 2 (class B): dated by style (Zias 2023; Kloner–Zissu pp. 142–143), not by stratified finds.
- **Optional item 6a (U):** Barkay's rival (*Sefer Yerushalayim: Biblical Period* pp. 251–255; Register v61): the Silwan monoliths ("Pharaoh's Daughter" etc.) stood in the window and are free-standing monuments with west sides. Under the named-rival rule used for E25 and E55, U would go **untested → not unique**. Hold if Alex treats Barkay's suggestion as a reading of the name only.

## 7. E55 Pools of Bethesda

**R 1 holds.** Under A1, R is from the plate. The anchor name needs Milik's emendation בית אשדתין, and the plate check finds the fifth letter looks like ח, not ת (a correction against the engraved letters → R 1 by definition). Gurevich 2012's Ben Sira *kym* support for ימומית is a lexical argument on meaning; it cannot raise R. It also meets an opposing lexical view: Qimron 2018/19 (READINGS e55-smallest-basin, alternative 5) reads ימומית as "pool / body of water", not a diminutive. Even if "smaller basin" were settled, R stays 1 because of the name.
- **P u** (`editors_only`; Register's 2 is pre-A1). Hold.
- **F 2 holds:** double reservoir with a smaller northern basin on published estimates (Gibson 2011 p. 23: N 53 × 40 m, S 47 × 52 m; van der Vliet 1938 via Bieberstein & Bloedhorn III p. 163: N c. 50 × 40, S c. 58–66 × 48–49 m). The way into the smaller basin is unknown, not contradicted.
- **D 2 holds** (class B; Duprez, Gibson, Pierre & Rousée all have the pools standing in the window; Devillers vs Reich open).
- **Proposal 7 (U basis text):** U is "not unique" but its basis still names the **Strouthion pools**, eliminated 29 Nov (B381). Birkat Israʾil is one basin and undated (Gurevich 2012), so it is no rival. The value stays **not unique**, because **Givati Area 60** (two plastered pools divided by a built wall, 1st-c. CE pottery to the bottom of the south pool; Shalom et al. 2021, Hebrew; Register E55 7 Dec lines) meets the tested subset "two reservoirs, in use in the window". Re-point the basis to Givati Area 60 (and the Siloam + Adan's pool pair as a second, weaker rival). If Alex rules Area 60 too thin (no sizes, no entry), U becomes **untested**.

## Decision list (approve or reject each)

| # | Item | Change | Type |
|---|---|---|---|
| 0 | Register brackets for these entries → `main` values; drop "checked 18 November" | Register text | sync |
| 1a | Reword B263 flag on 7 rows; add `level_if_reading_holds` to 16 hyrcania and 29 ×3 | ratings text/metadata | no level change |
| 1b | Conditional-toponym rule: P → u for 59 Ibziq, 35 Mar Saba, 35 Hyrcania, 38 Naṭuf (and 18 ʿAṣla, optional) | P levels | 4–5 rows; 18 → open |
| 2 | E29: hold all three rows | none | — |
| 3 | E31 Doq D 2 → 1 | D level | label weak — R, D |
| 4a | E57 Jebel et-Tur D u → 1 (class E) from *BJ* 3.307–315 | D level | label stays weak |
| 4c | E57 jericho_gerizim P basis text ("so 1") → A1 wording | text | — |
| 5 | E25 new row `xii53` u/u/2/2 (C), not unique | new row | atlas point separate |
| 6 | E48 hold; 6a optional U → not unique (Barkay) | U only | — |
| 7 | E55 hold R/P/F/D; U basis re-pointed Strouthion → Givati Area 60 | U basis text | — |

If any level change is approved it gets a B row and a PR against `main` (not merged without Alex's word).
