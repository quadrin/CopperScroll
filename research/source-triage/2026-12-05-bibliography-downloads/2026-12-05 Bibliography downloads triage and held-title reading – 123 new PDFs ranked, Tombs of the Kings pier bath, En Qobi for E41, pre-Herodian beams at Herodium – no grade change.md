# Bibliography downloads triage and held-title reading – no grade change

Date: 5 December 2026. Work done only in the bucket, Drive and repo. No rating, status or coordinate changed. No catalogue rows written (the bibliography thread owns those).

Inputs:
- `bibliographies-2026-12-05/` (project files) and `gs://copper-scroll-cog-1030/bibliographies/` (267 PDFs under `pdfs/`, pass 1 + pass 2).
- `00 Source catalogue – merged 2026-12-05e.csv` (2,779 rows; 123 rows tagged `bibliography-download`, 137 tagged `bibliography-flagged-atiqot-copy`).
- Full bucket listing made today (45,731 objects).

Triage table: `triage_123_new_downloads.csv` (this folder). Scripts: `scripts/triage.py`, `scripts/table.py`.

Lecture-free, secondary-free: every finding below comes from the article named. Where an article only reports someone else's claim, I say so.

---

## Part 1. Entry-flagged titles already held under other filenames

The bibliography thread matched 11 of its 56 entry-flagged rows to 6 held files. Status and what I did:

| Rows (bibliography list) | Held file | Catalogue read status before today | Done today |
|---|---|---|---|
| #4 Netzer 1999, Goliath tomb mourning enclosure | Hachlili & Killebrew 1999, IAA Reports 7 | F2, all pages | nothing new; already read in full |
| #5 Netzer & Garbrecht 2002, Jericho channels; #7 Patrich & Amit 2002 intro | JRA Suppl. 46, *Aqueducts of Israel* | P2; pp. 366–377 by OCR only, "originals not recovered" | **page images found and read by eye** (below) |
| #21–24 "Small Caves of Qumran" (1969 metadata variants) | DJD III | F3 | nothing new |
| #36 Porat et al. 2022, Christmas Cave | `gs://copper-scroll-cog-1030/open-sources/misc/files/doaj_pdfs/076_Defining multiple inhabitations of a cave environment using interdisciplinary ar.pdf` | **no catalogue row; unread** | read (below) |
| #44, #46 Porat et al. 2010, Bar Kokhba coins from Herodium | `gs://copper-scroll-cog-1030/copper-scroll-sources/herodium-org/Bar_cochva_coins_herodium.pdf` | **no catalogue row; unread** | read in full (below) |
| #55 Gibson 2005, Pool of Bethesda | Gibson 2005 (POC 55) [Academia] | F3 | nothing new |

### 1a. Netzer & Garbrecht 2002, pp. 366–377 (E29–E31, E33; Jericho channels and palaces)

Full-resolution page photos are in the bucket: `gs://copper-scroll-cog-1030/open-sources/book-photos/unsorted-source-scans/NLI 10 26/NLI 21 Oct photos (formerly protected)/Aqueducts 2002 p. 366–367 – IMG_0670.HEIC` through `… p. 376–377 – IMG_0678.HEIC` (9 files). The 27 JPEGs under `Unsorted book photos/Aqueducts of Israel 2002 – Jericho, Wadi Qelt & Qumran pages (formerly protected)/` are 360 × 480 thumbnails and cannot be read. The catalogue note "366–377 originals not recovered" is out of date: the HEICs are the originals.

Read by eye: pp. 367, 370, 371 (fig. 6 plan), 372–373, 376–377.

On the page:
- Qelt channel: 50 cm wide, 50–60 cm deep, side walls 60 cm wide, foundation ≥15–20 cm, 2–3 cm lime plaster (p. 367).
- Na'aran channel: 12.3 km long, 1.15 m wide, 0.60 m deep, built like the Qelt channel; slope 0.00210–0.00247 (p. 372).
- Fig. 11 (p. 373): a stepped immersion pool ("ritual bath") cut beside the Qelt channel at the large wine-press, at the W edge of the royal estate.
- Swimming-pool complex: two pools added "in the early days of Alexander Jannaeus"; combined under Herod into one pool 32 × 18.3 m (p. 376 and n. 14).
- Appendix, Birket Musa (p. 377): c. 180 × 150 m, at least 3 m deep, two building phases, capacity ≥ 80,000 m³.

The dating basis, kept separate from the description:
- The estate and Qelt channel are put under John Hyrcanus "or perhaps his father Simon" by historical attribution (p. 372). No coin or stratified deposit is cited on these pages.
- The Na'aran channel is later than the Qelt channel by relative sequence (the Qelt channel's buried face, p. 376). That is a sequence, not a date.
- "The estate appears to have been in constant use … until the destruction of the Temple in 70" (p. 377) is an assertion with no deposit cited.

So for E29–E31 this source gives feature dimensions and a relative sequence. It gives no stratified window-period date. The tie-breaker would be Netzer's excavation reports for the estate (Hasmonean and Herodian Palaces at Jericho, vols. I–V, held in part; check which volume publishes the wine-press and fig. 11 pool with loci and finds).

### 1b. Rasmussen, Porat et al. 2022, Christmas Cave (*Heritage Science* 10:18) – E35, base-rate refuge caves

- Location given as NIG 239887/621095, eastern lower Naḥal Qidron, about 3 km W of the Dead Sea and 8 km SSW of Qumran (p. 2). This is not the Mar Saba stretch of the Kidron that E35's preferred candidate uses.
- Dated material: about two thirds of the 14C and TL dates fall between 45 BCE and 320 CE (2σ) (p. 17). Coins of Agrippa I and of Pontius Pilate came from the 2007 survey (p. 18, citing their ref. [6]). The 1960s excavation found a Bar Kokhba year-2 coin.
- Interpretation by the authors, not observation: a First Revolt refuge episode (c. 68 CE) is "likely" (p. 18). They see "no material connection to Qumran" (abstract).
- Negative coverage claim by the authors: "no other large caves are known anywhere along the course of Naḥal Qidron" (p. 17).
- The cave has no stratigraphy. Dates are on individual objects. No feature (cistern, pillar, built structure) is described.

What it means for E35: a dated window-period use of a lower-Kidron cave, but no physical feature that E35's text needs. It does not move E35. It is a base-rate item for "window-period refuge use of a desert cave", and it should get a catalogue row (the bibliography thread can add it).

### 1c. Porat, Netzer, Kalman & Chachy 2010, "Bar Kokhba Coins from Herodium", INJ 17: 98–105 – E39, E42–E45

Read in full (text layer; Plan 1 not viewed, page image did not render).
- Room 38 cistern, beside the Eastern Round Tower: installed inside a cellar room once entered from Room 39, "either in a late phase of the original building (perhaps even in the time of the Procurators) or during the Jewish War" (p. 100). Corbo found it "totally empty" and blocked during the Second Revolt (p. 100, citing Corbo 1989 figs. 53–54).
- A small closed cistern beside it was cut through by the Bar Kokhba stairway (Locus H35). The authors float, as a hypothesis, that it could be "a third ritual bath from the Jewish War".
- Coins 2–4 lie in collapse layers with "reversed stratigraphy": Jewish War coins over a Bar Kokhba coin (p. 102). Layer order at the palace-fortress is not a safe guide to deposit date.

Layers: the cistern's existence and its emptiness are observations (Corbo). The window date of its installation is the authors' estimate. A hollow, empty, sealed-then-blocked cistern at a candidate site in the window is the kind of feature the Tekoa–Herodium entries need. It is still a palace cistern, so it does not single out any one entry. No grade change.

---

## Part 2. Triage of the downloaded PDFs

### Deduplication

| | files |
|---|---|
| PDFs under `bibliographies/pdfs/` (pass 1 + pass 2) | 267 |
| byte-identical (md5) to a file already in `gs://copper-scroll-cog-1030/atiqot/pdf/` | 144 |
| left (= the 123 rows tagged `bibliography-download` in catalogue 05e) | 123 |
| same article already held under another name (content, not bytes) | 4 |
| **genuinely new** | **119** |

The 144 md5 matches were checked against bucket md5 hashes, not only size. The bibliography thread confirmed them and tagged 137 rows in 05e. The other 7 are Re'em and Billig ʿAtiqot articles that had no row. The 144 ʿAtiqot files were already in the corpus that the 5 Dec coverage audit swept by keyword (`coverage-audit-2026-12-05/sweep_candidates_atiqot_haesi.csv`). Examples: 1739 Triple Gate, 2412 Stepped Podium, 1964 Siloam Road plastered pool, 2373 Great Causeway 14C. So "ʿAtiqot issues the earlier scrape missed" is wrong for nearly all of them.

The 4 content duplicates:
- Zissu 2025, "Plasters from Jewish ritual baths": same as Bonnie et al. 2025 (P1).
- Shivtiel 2023, Horvat Maskana: same as Osband & Shivtiel 2024 (Y).
- Uziel 2021, "Middle Bronze Age Jerusalem": same as Regev et al. 2021 (C).
- Ganor 2026, Naḥal Qidron: same as Toledano et al. 2026, HA-ESI 138 (F1).

### Tagging method

- I extracted the text of every PDF. Period and place counts are keyword counts on the full text: window terms (Second Temple, Herodian, Hasmonean, Early Roman, first century, Jewish War, First Revolt, procurator, Herod, Late Hellenistic), Bar Kokhba terms counted separately, and out-of-window terms (prehistoric/Bronze, Iron/Persian, Hellenistic, Late Roman to Ottoman). Place counts use the same entry patterns as the bibliography thread.
- Then I read the abstract, or more, of every item with entry or feature hits, and set the period, relevance and entry by hand for the 17 ranked items.
- Unranked items keep the automatic period tag and are marked `noise` unless listed. Hebrew and Arabic text is not counted, so a Hebrew-only report can be under-tagged. Two Arabic Cornerstone items were checked by hand.

Result for the 123: 10 candidate-entry items (6 strong, 4 weak), 9 base-rate items, 4 duplicates, 100 noise. Most of the noise is Finkelstein's Iron Age, Megiddo and archaeometry papers, Frumkin's prehistoric and planetary-cave papers, obituaries and book reviews.

### Ranked reading list (read first)

| # | Item | Period | Relevance | Status |
|---|---|---|---|---|
| 1 | Abadi & Zissu 2019, "The Purpose of the Ritual Baths in the Tombs of the Kings", *Electrum* 26: 97–108 | in-window | **E27**; E25 comparandum | read in full, below |
| 2 | Zissu 2023, "Archaeological explorations at ʿEn Qobi … identification of Qube/Qubi", *Cercetări Arheologice* 30.1: 263–284 | ER + later | **E41** | read in part, below |
| 3 | L. Regev, Porat et al. 2026, "Radiocarbon dating of wooden beams at Herodium palace-fortress", *PLoS One* 21(10): e0352580 | in-window | **E39, E42–E45** | read in part, below |
| 4 | Raviv 2026, "Traces of Conflict: … the Hasmonean–Herodian Transition (63–37 BCE)" | in-window | base-rate hoards, hiding complexes and refuge caves; E16, E29, E35 | unread |
| 5 | J. Regev, Uziel et al. 2020, "Radiocarbon dating and microarchaeology untangle the history of Jerusalem's Temple Mount: a view from Wilson's Arch", *PLoS One* 15(6): e0233307 | in-window | E59 (W Wall drain cisterns), E12–E14 | unread |
| 6 | Szanton, Hagbi, Uziel & Ariel 2022, "Monumental Building Project in Jerusalem in the time of the Roman Governors", *Cornerstone* 10 | in-window | E49, E51 | unread (popular version; Szanton et al. 2019 *Tel Aviv* 46 is not held) |
| 7 | Porat et al. 2023, "Legal Ostraca from Herodium", *SCI* 42 | in-window | E39, E42–E45; scroll vocabulary | read in part: two Hebrew sale ostraca, one on a First Revolt floor |
| 8 | Zissu et al. 2026, "Khirbet Beit ʿAtab and the Mughâret Bir el Hasûtah cave complex" | mixed | base-rate refuge caves | unread |
| 9 | Shivtiel et al. 2026, "Khirbat Khuwweikha (Kafr Kanna) hiding complexes" | in-window + later | base-rate hiding complexes (Galilee) | unread; 53% of rims Early Roman |
| 10 | "The Final Dwelling: funerary architecture … Hellenistic-period Maresha", *JAHA* (2025), Zissu among the authors | out-of-window | base-rate tombs | unread; use only to test for a columned porch outside Jerusalem |
| 11 | Matheson, Zissu et al. 2009, Tomb of the Shroud, Akeldama, *PLoS One* | in-window | E52–E54, weak | unread |
| 12 | Zissu et al. 2022, Herod's calcite-alabaster bathtubs, *Sci. Rep.* | in-window | E29, E39, weak | unread |
| 13 | Raviv 2021, Cassius Dio's figures for the Bar Kokhba War | post-window | base-rate context | unread |
| 14 | Finkelstein et al. 2021, Kiriath-jearim from the Ptolemaic period to Bar Kokhba | mixed | base-rate | unread |
| 15 | Weksler-Bdolah 2022, Camp of Legion X and Aelia | post-window | negative coverage, E03, E51 | unread |
| 16 | Zissu et al. 2023, rock-cut shrine near Amatsya | out-of-window | base-rate pillared hall | unread |
| 17 | Uziel 2022, Wilson's Arch (*Cornerstone*) | in-window | popular version of #5 | unread |

Also base-rate but low: Gross 2024 (Masada siege system) and Shivtiel 2026 (Horbat Huqoq survey).

---

## Part 3. What the reading shows

### E27 (VI 11–13) and E25 (VI 1–6): Tombs of the Kings baths (Abadi & Zissu 2019)

On the page, citing Kon 1947 and Reich 2013 for the measurements:
- Two rock-cut baths open off the foot of the monumental stair, separate from the tomb courtyard. A rock-cut wall with a single gate divides the two areas (pp. 103–104).
- Bath B (east) has a double entrance and "is divided inside by means of a rock-cut pillar that serves as both a supporting column and a means of separating the two parts of the bath". It is 7.95 m long, up to 8.4 m wide and c. 3.6 m deep: "the largest stepped installation in the Jerusalem area" (p. 104).
- Bath A (south) has a single entrance and is 5.4 × 4.6 m, 2.25 m deep. Both are fed by two channels cut in the south wall of the compound.
- Date: no stratified date. The authors tie the baths to Helena's burial (she died in the 50s CE) through Josephus and the identification of the tomb. This is a historical and architectural attribution.
- The authors' proposal: the baths served pilgrims on the road north of the city, not mourners. This is their reconstruction.

New lead: a second large double-entrance bath (c. 4.5 × 6 m) "next to an ancient road and in the vicinity of tombs" on Shemuel Hanavi St, Jerusalem (Zissu 1994, *ESI* 14: 144). It is not in Adler 2011 Table 1 as coded in `base-rate/miqwaot/adler2011_table1.csv` (no Shemuel Hanavi row).

Base-rate coding point (approved by Alex 5 Dec and applied as erratum `base-rate/miqwaot/ERRATA 2026-12-05b – Tombs of the Kings Bath B divider (Adler row 376).md`): Adler row 376 (Tombs of the Kings) is coded `DE;Div`, `entrance_divider = staircase_partition`. Abadi & Zissu describe a rock-cut pillar that both supports the ceiling and divides the bath. That is the pier/pillar form that the E25 "Ḥorvat Geres (rock-cut pier type)" candidate depends on. If the plan (Kloner & Zissu 2007 fig., or Kon 1947) confirms it, the corridor count of pillar-divided double-entrance baths goes up by one. That makes the feature less singular for E25, not more. The coded CSV itself is not edited. The erratum records the correction. The Shemuel Hanavi bath is added as `base-rate/miqwaot/additions_2026-12-05_shemuel-hanavi.csv`, outside the Adler tally.

Predicate for E27 at the Tombs of the Kings: a large stepped bath or cistern beside a monumental tomb, cut and in use between 50 BCE and 70 CE. What would defeat it: a construction date after 70 CE for the baths, or evidence that the bath area and the tomb are not one complex. The single linking gate is the weak point. The source that settles the plan is Kon 1947, *The Tombs of the Kings* (Hebrew); held status not checked.

### E41 (IX 10): ʿEn Qobi (Zissu 2023)

- This is the first field report I have seen on the place that Milik (DJD III, p. 269) and Avi-Yonah linked to the scroll's "Qobʿeh". The repo's `readings.json` (id `e41-qomaah`) follows Puech's reading "hole" and treats Milik's place name as an emendation, rated weak.
- On the ground (pp. 263–284): a spring tunnel, an underground reservoir and an open pool. The system is "apparently" Early Roman, but Zissu says it cannot be dated without dismantling it. There is no stratified date. Other finds: a refuge cave used in the 1st–2nd c. CE (west of the spring); Late Hellenistic and Early Roman sherds at H. Tasit and Kh. Qobi; Early Roman rock-cut tombs on the slopes of Kh. Qobi.
- Zissu's own negative: "we have yet to find any significant remains of buildings, facilities, caves or quarries typical of settlements of that period" for Second Temple Quba (pp. 276–277).

What this does: if Milik's place-name reading were right, the predicate is a named place with window-period activity and a hiding feature. The site has window-period sherds, tombs and a refuge cave, but no settlement located and no dated waterwork. The reading question, a box letter (מ or ב) before ע-ה, is not settled by archaeology. E41 stays unmapped. A date would come from plaster 14C on the reservoir (the method Yechezkel et al. 2021 used at Wadi Biar).

### E39, E42–E45 (IX 4 – X 4): Herodium (L. Regev, Porat et al. 2026)

- Building A2063 on the NE slope, buried by Herod's artificial mound (phase 1b): two beams with outer rings at 90–70 BCE. Modelled felling is 100–90 to 70 BCE (68.3%) and 110 to 70–60 BCE (95.4%) (pp. 10–11, fig. 3).
- The authors read this as a felling event possibly as early as Alexander Jannaeus, "a period not currently identified in the archaeological record at the site" (abstract). Felling dates are a TPQ for construction (p. 6). Reused or stockpiled wood would make the building later.
- Phase 3c (10 BCE – 66 CE) has a single beam. The Bar Kokhba tunnel beams were felled decades before 132–136 CE.

This is the first absolute date for a structure at Herodium before Herod. That matters for any entry that assumes the Herodium hill had no pre-37 BCE built features. It does not move a grade, because no entry predicate is tied to building A2063.

---

## Grades

No R, P, F, D or U value changed. Nothing above moves a documentation grade. The E25 recoding point and the Shemuel Hanavi bath were approved on 5 Dec and are logged as a versioned erratum and an additions file in `base-rate/miqwaot/` (project files). The frozen `CODING_PLAN_v1.md` hash is untouched. Unread rows stay `m` (not checked); none is a "no".

## Next tests

1. Kon 1947, or the Kloner & Zissu 2007 plan of the Tombs of the Kings: confirm that Bath B's divider is a rock-cut pillar and not a staircase partition. This decides the Adler row 376 recode.
2. *ESI* 14 (1994), p. 144, Shemuel Hanavi St (Zissu): code it under CODING_PLAN_v1 + A2. The Hebrew HA equivalent may be in the HA Hebrew series copied on 5 Dec.
3. Read ranks 4–6 in full: Raviv 2026 for a dated list of 63–37 BCE refuge caves and hoards, and the two Jerusalem 14C and coin papers for E49, E51 and E59.
4. Add catalogue rows (bibliography thread) for the Christmas Cave PDF and the Herodium coins PDF, and correct the JRA Suppl. 46 note about pp. 366–377.
