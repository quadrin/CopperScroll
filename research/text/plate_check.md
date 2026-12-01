# Plate check: disputed readings against Puech's photographs and radiographs

29 September 2026. This addresses Q11 and the [independent reading packet](../sites/feature_investigation.md#independent-reading-packet--ready-not-yet-reviewed). It compares the lines where the editions disagree with the column plates in Puech 2006, vol. II.

**Result.** Of the 30 lines checked, the plates support or lean to one of the competing readings on 9 and cannot decide 11. The other 10 were not located securely, not analysed, or not in dispute between the editions. A verification pass against the same plates corrected several first-draft statements; they are worded below as corrected. Three results bear on site identifications:

- **Entry 49 (Siloam), X 15.** The letter after של is a single curved stroke with no head bar. That is the form Puech describes as a cursive *waw* (2006 p. 200). Earlier project files said Puech "reads the engraved ר as ו"; that misstates his argument. The Siloam reading still needs the particle that Puech supplies, and it still needs a period trough.
- **Entry 31 (Doq), VII 11.** The landmark word ends in two letters after המש, the second of them ח. This leans to Puech's *hmšṭḥ* ("drying place") and away from המשמרה ("guard post"). The plates do not decide it.
- **Entry 40, IX 7.** The direction word shows a short vertical and a closed final mem. In the space before them, by the saw cut, neither the copy nor the radiograph shows a clear stroke, though the zone is cracked and washed out. This leans to ים ("the Sea, west": Milik, Lefkovits) and away from Puech's דרום.

No site confidence changes on the plates alone. The reading axis changes for entries 7, 12a, 31, 32, 39, 40, 49, 52, 55 and 60; see [the table](../../tables/plate_check.csv).

## What was checked

**Images.** Puech 2006, vol. II (the local PDF parts 9–11):

| Series | Plates | What it shows | Use here |
|---|---|---|---|
| Radiographs of the original segments | CCCXXXIII–CCCLVI (two per column) | engraving depth through the metal; several strips per plate, often overlapping | primary for stroke presence |
| Colour photograph of the galvanoplastic copy | CCCLIX–CCCLXXXI (odd numbers) | surface relief of the electrotype copy made during the EDF conservation | primary for letter shapes |
| Puech's facsimile drawing | CCCLX–CCCLXXXII (even numbers) | an editorial drawing | used only after the blind pass, to locate letters |
| Second photograph of the copy | CCXCVI–CCCVII | — | excluded: after registration it correlates 0.94–0.96 with the first series, so it is the same photograph |

The copy photographs are about 1,400 × 1,800 px per column; the radiographs about 400–800 px per strip. These are printed reproductions, not the metal or the original negatives. The DJD III plates (Milik's drawings and the 1950s photographs) are not in the repository; they were not re-examined.

**Lines.** 30 lines, one or more per disputed reading in `text/readings.json` where the dispute concerns letters, signs or spacing rather than meaning. They cover Q8, Q9, Q12, Q14, Q15, Q26, Q27, Q35 and Q41, plus the restored words in entries 16 and 21.

**Blind protocol.** [`tools/plate_extract.py`](../../tools/plate_extract.py) extracts the plates; [`tools/plate_check_items.py`](../../tools/plate_check_items.py) cuts each line from the copy and both radiograph plates and labels it with a random code (P01–P30). Two independent readers (separate model sessions, R1 and R2, each split into two halves) had only the crops and [the instructions](../../registration/plate_check/INSTRUCTIONS.md). They saw no line numbers, editions or site proposals.

- **Stage 1:** each reader transcribed every line letter by letter with a grade.
- **Stage 2:** only after saving Stage 1, each reader answered one targeted question per line ([questions](../../registration/plate_check/QUESTIONS.md)). A question names the competing letter shapes but not which edition or site they belong to.
- **Reconciliation:** I compared their answers with the editions and made my own non-blind check against the same plates and Puech's commentary.

Outputs, code key and crop coordinates are in [`registration/plate_check/`](../../registration/plate_check). No image or crop is committed.

**Limits.**

- The readers recognised the object as the Copper Scroll. They report that they did not use remembered readings, but that cannot be verified.
- Their letter-level readings of whole lines are poor. Most letters are graded "possible", and word division was rarely visible. The protocol is useful for specific shape questions, not as a new transcription. The DSS workstream's warning about reading worn script by eye applies here (repository `CLAUDE.md`).
- Several crops cut the line at the wrong height, because the copy and the radiograph strips are offset or the line slopes. Where a reader examined the wrong stroke, that answer is not counted (noted below).
- The script distinguishes some letters poorly. Puech notes a cursive reš that looks like waw (2006 p. 196) and ḥet and he drawn alike (p. 200). A shape that fits one letter does not exclude the other.
- This is a check of published images. It is not a new reading of the manuscript and does not replace a specialist's inspection of the metal, the copy or the original radiographs.

## Results that bear on sites

### X 15, entry 49: Siloam (Q35)

**Plates.** On the copy (pl. CCCLXXVII) and the first radiograph (pl. CCCLI), the letter after the ש-ל group is a single curved stroke of full letter height. It has no horizontal head and is spaced like a letter within a word. The ר in עסר (X 6, same plate) has a short head bar. Next comes one roof over three legs (ח with a following yod or waw, in Puech's šlwḥ w-), then a ל.

**Readers.** R2 described the stroke independently as "a single curved vertical from the top line to the baseline … no horizontal roof or head bar", though it did not recognise the ש before the ל. R1 took the roofed group for a ש and answered about the next ל (a location error), so its answer is not counted.

**Editions.** Puech 2006 p. 200 reads the sequence as *šlwḥ* "with the first waw cursive … preferable to reš for rḥyl". He then supplies a genitive [[של]], lost by haplography: "the source of the waters [[of]] Siloam and under". He does not correct an engraved reš. He calls "of Jehu" (Lefkovits) "far from compelling, though materially possible".

**Verdict: leans to ו (Puech, Milik), not decisive.** The plates show no reš head. Because the script has a waw-like cursive reš, the shape cannot exclude ר.

**Effect.** The Siloam reading depends on the supplied particle and on the competing word division, not on emending a letter. The earlier wording in `phase5_summary.md`, `site_identification_review.md` and `readings.json` is corrected here. Site confidence stays **medium**: the particular trough is still unestablished (F6.5).

### VII 11, entry 31: Doq landmark word (Q24)

**Plates.** On the copy (pl. CCCLXXI) the word begins ה-מ-ש. Two letter-spaces follow:

- an arch-topped letter whose lower half is damaged (מ or ט);
- a roofed letter whose two legs both reach the roof (ח; a ה would show a gap at the left leg).

A vertical crack runs between them. Both exposures of the first radiograph plate (CCCXLV) show the same arch and roof. No third letter is confirmed: faint uprights appear on the copy against the crack and just left of the ח, but not on the radiograph.

**Readers.** Both independently:

- the last letter is ח ("probable");
- a separate ו or other letter in the crack is not confirmed (R1 noted a short vertical against the crack, not seen on the radiograph);
- the arch letter is undecided between מ and ט.

**Editions.** המשמרה (Milik, Lefkovits, Eshel) needs three letters after ש: מ-ר-ה. Puech's המשט<ו>ח needs two, with a waw inserted by the engraver; he calls ṭet and ḥet "indisputable" (2015 p. 67).

**Verdict: leans to Puech's *hmšṭḥ*, not decisive.** A narrow ר could hide in the crack, and ḥet and he are drawn alike in this hand.

**Effect.** The "guard post / fortress" reading loses its textual advantage. The Hasmonean summit fortress remains the site-level candidate on the name Doq. The feature test in [dok_achor_feature_tests.md](../sites/dok_achor_feature_tests.md) should now lead with the drying-place reading, and it still must not use the archaeology to choose the word.

### IX 7, entry 40: west or south (Q14)

**Plates.**

- **Copy (pl. CCCLXXV).** The direction word stands on the far side of a saw cut. It shows two signs: a short vertical, shorter than the letter beside it, and a closed pentagonal final mem. About two letter-widths of corroded surface separate them from the cut.
- **First radiograph (pl. CCCXLIX).** It shows the same two signs. Towards the strip edge there are faint marks, a crack and a washed-out band, but no clear stroke.

**Readers.** Both: two letters, a ו/י and a ם. In the gap R1 found "only indistinct traces" and left a four-letter word undecided; R2 saw one low curved stroke, which it assigned to the line below.

**Editions.** Puech 2006 p. 196 reads דרום: "traces of dalet, reš followed by waw/yod and certain mem". His facsimile (pl. CCCLXXVI) draws the ד and ר as dashed traces in exactly this gap. Milik and Lefkovits read ים; Milik's drawing shows two signs (see `readings.json`).

**Verdict: leans to ים, not decisive.** Puech's dalet and reš are not clearly visible in these reproductions. He worked from better images, and the metal by the saw cut is damaged.

**Effect.** Milik's Upper Beth-Horon placement keeps its textual basis. Puech's statement that "the certain reading drwm removes the main support for Ḥoron" is not borne out by these plates, though they do not refute it.

### XI 12, entry 55: Bethesda (Q26)

**Plates.** The copy (pl. CCCLXXIX) shows the word after בית clearly. In order:

1. a Γ-shaped letter (ה without a visible left leg, or א);
2. א;
3. ש;
4. a letter with a head bar and a right vertical (ו or ד);
5. a two-legged roofed letter with no foot;
6. י;
7. a long final stroke.

The same line ends באשוח.

**Readers.** Both: the fifth letter is ח rather than ת (graded "possible"). R2 read the fourth letter as ד; R1 could not decide between ו and ד. Neither confirmed the final ן: R1 had "ן?", R2 "-חיו or run on".

**Verdict: leans to ח, not ת.** If it is ח, Milik's "Bet Eshdatain = Bethesda" needs at least one emendation, ח to ת, and possibly two. Puech's and Lefkovits's "house of the (two) reservoirs" fits the letters. The ending is unclear.

**Effect.** The twin-pool description stands. The name reading is weaker than before. Bethesda stays **medium**, on the double pool alone, with the Sisters of Sion twin pool as a rival (unchanged).

### XII 10, entry 60: Janoah (Q12)

**Plates.** On the copy (pl. CCCLXXXI), after בשית:

- a word that begins with ש and a box letter (ב or כ);
- then a letter like נ;
- then a letter at a fold in the copy (ה or ח);
- then a clear בצפון;
- no צ between the ש-group and בצפון.

**Readers.** Both saw a ב/כ-type letter followed by a נ-like letter, with no yod between them. At the fold R2 allows a possible י/ו, and R1 hatching that "could be a cancelled letter".

**Verdict: leans against Milik's "Smooth Rock" (שבצח) and against a yod between ב and נ.** The sequence fits Puech's שכנה or שבנה ("situated") best. Lefkovits's שבינח ("in Janoah") needs a yod between ב and נ, which neither reader saw, and a ח that the fold cannot confirm. Not decisive.

**Effect.** A second place name beside Koḥlit is not supported by the plates. Q12 stays open, narrowed.

## Results on sums, Greek letters and restorations

| Line | Question | What the plates show | Verdict |
|---|---|---|---|
| IX 6 (39), Q8 | ½, 1–2 or 24? | After ככ: one numeral sign, three unit strokes, then a distinct sign with a curled head and a long descender, like ף. Both readers and my check agree on the last three. Puech's facsimile draws the first sign as a double '3' (20); both readers describe a single hook (10). | **Supports** a special final sign (Puech, Milik: ½). It is not a unit stroke, which Allegro's 24 and Lefkovits's 1–2 options would need. The value ½ comes from the editors' sign table. Whether the first sign is 20 or 10 (23½ or 13½) is unresolved on these images. |
| VII 16 (32) | 80 or 60? | Radiograph pl. CCCXLVI, two of its three exposures: ככ followed by **four** arch-shaped numeral signs, the first larger and peaked (also so drawn in Puech's facsimile). Both readers counted four; R2 could not fully exclude a fifth. The copy is too damaged. | **Supports four signs.** That gives Puech's 80, against Milik and Lefkovits's 60, only if all four are 20-signs. |
| XI 7 (52), Q9 | cancelled letters or a sum? | At the line end, a box letter and a ק-like letter (R1: finely incised, lighter than the punched letters). No ככ, no unit strokes (both readers, graded "possible"). | **Leans to Puech** ({בק}, no sum) against Lefkovits's ככ + numeral. |
| II 4 (7), Q27 | ΘΕ or ΞΕ? | A closed ring with a central bar (both readers, copy only). The second sign is three-barred and closed on one side for R2; R1 could not identify it. | **Supports Θ, not Ξ.** The ΞΕ = 65 coincidence falls away. |
| III 7 (12a), Q27 | ΤΡ or ΤΡΙ? | Τ, a small Ρ-loop, then a vertical stroke longer than a letter, directly after it. A blank of about five letter-widths separates it from the two 20-signs. R1 saw it independently; Puech's facsimile also draws it. | **A third stroke is present.** Whether it is an Ι (Allegro, the Baker drawing, Lefkovits's option) is not established. Puech rejects a third letter. A unit stroke would make 41, which no edition reads. |
| IV 2 (15), Q27 | first Greek letter; cancelled Ι | The Greek group lies on a separate, corroded fragment. Neither reader found any Greek letter. | **Cannot decide.** |
| X 6, X 13 (46, 48), Q15 | cubits or feet? | The unit word begins with a gimel-shaped, Λ-with-foot letter, as in the drawings. At X 13 no ר-shaped letter precedes it. At X 6 the preceding stroke can end the previous word. | **Cannot decide the unit.** The engraved form is confirmed: Lefkovits's printed אמות normalises it. Puech explains it as a cursive alef "close to gamma" (2006 p. 199). Milik's extra ר (רגמות) is not seen at X 13. |
| X 16 (49) | השקת or השקות | No letter between ק and ת (both readers). | Engraved **השקת**, as all editions read; not a dispute between the editions. The web text's השקות comes from the ETCBC dataset. |
| X 16 (49) | the sum, 17 | The copy shows a tens sign and three clear unit strokes, then corroded surface. Radiograph pl. CCCLI shows the same tens sign followed by at least five evenly spaced grooves, and possibly a sixth. | **Compatible with 17.** The first draft's doubt (Q43) came from the copy alone and is withdrawn. |
| V 1–3 (21) | restored link, "stone", depth | The line breaks into a smooth, filled lacuna on the copy and in all radiograph strips. No traces. | These are **pure restorations**. The Qumran constraints stay restoration-dependent (unchanged). |
| IV 3–4 (16) | 14, 40 or 41 cubits | A lacuna with no traces after ארבע. | **Cannot decide.** |
| V 8–9 (23), Q41 | Solomon or Shallum | V 9 begins with a ו written close against עד. Word spacing in this hand is irregular. | **Cannot decide.** It fits either שלומ\|ו עד or שלום \| ועד. |
| VII 14 (32) | Koziba or Buz | The readers split: R1 leans to כ, R2 to ב. Both were unsure the crop showed the right row of the sloping line. | **Not resolved.** |
| VII 15 (32) | הטור or Eshel's הסור | R1 leans to ט over ס (possible); R2 could not follow the line past a seam in the copy. | **Not resolved.** |
| IV 6 (17) | kynyn / bynyn / btyn | Word boundaries not located. | **Not resolved.** |
| XI 13 (55) | the smallest basin (לימומית) | Neither reader found a ימ…ית sequence; a crease crosses the word. | **Not resolved.** |
| V 6 (22) | אשיח שלומו | Included for context; the editions agree on the letters. | **No change.** |
| VIII 9, VIII 13, X 11 | 4/7; 66/67; 10/20 cups | The sums were not located securely in the crops. | **Not resolved; re-crop.** |
| XII 6 (58) | final letter of בית שם | Possibly a closed box (R1); R2 could not locate the word. | The final mem is not in dispute between the editions; **no change**. |

## What this changes

- **Reading axis.** The feature register now records the plate evidence for entries 49, 31, 55, 17 and 40. See [feature_constraints.csv](../../tables/feature_constraints.csv).
- **Site confidence.** It stays where it was:
  - Siloam (49) and Doq (31) remain medium and conditional;
  - Bethesda (55) remains medium, on the twin pool;
  - Upper Beth-Horon (40) remains a candidate, as before.
- **Corrections.** The characterisation of Puech's Siloam reading is corrected in `phase5_summary.md`, `site_identification_review.md` and `text/readings.json`.

## Next

1. **Re-crop** VIII 9, VIII 13, X 11 and VII 14 with the line fixed on Puech's facsimile, not by height. Then repeat the blind questions on those four lines with two fresh readers.
2. **Specialist review of the leaning results.** Send the unlabelled crops and questions for X 15, VII 11, IX 7 and XII 10 to a human specialist, with the DJD III pl. XLIII.3 pre-cutting photograph for X 15–16. These results lean one way but are not decisive.
3. **Obtain DJD III pls. XLVIII–LXXI at full resolution,** or the IAA 3Q15 images, for an independent image source. Every result here comes from one publication's reproductions.


## Original-photo reading audit — 6 October 2026 UTC

The user requested parallel follow-up on entries 31, 40 and 49. All three bounded original-photo reading claims end **not identifiable from available evidence**. No target word was authenticated with neighboring original Hebrew. Original target boxes, new disputed-stroke transcriptions and new reading verdicts remain null. The earlier P22/P28/P11 plate assessments and their surviving alternatives remain unchanged.

### Sources and inspection limits

Research baseline is `6a38348c`; images come from the fixed [PR10 acquisition commit](https://github.com/quadrin/CopperScroll/commit/7ebd8a4c57463f5b32621f327f067913ddfc42ef). [Structured results and deduplicated source records](../../registration/plate_check/original_photo_audit_2026-10-06.json) give every catalog ID, durable item URL, image path, hash, dimensions, inspection role and stopping condition. Selected source bytes were independently checked for hash, size, dimensions and complete strict JPEG decoding. This validates the selected files, not all942 indexed previews.

Across the three lanes, 36 distinct1988 original previews were reviewed:25 at native full-frame display and11 only in labelled overviews. Four distinct2013 replica previews were viewed natively for layout. Original frame sets overlap between entries40/49 and are deduplicated. The three assigned threads are not three independent archaeological campaigns or two complete readers per entry. The entry40 thread was interrupted before a final per-ID ledger; its final scope uses the integrator's explicit20-original overview,5-original native and2-replica native views. Entry49's reader inspected11 full originals and2 partial local copies; the integrator later reviewed complete replacements for those two IDs.

DJDIII columnVII handcopy/photo platesLX/LXI (viewers72/73), columnIX photographLXV (viewer77), and columnX handcopy/photoLXVI/LXVII (viewers78/79) were directly reviewed. The interrupted entry40 thread also reported contextual handcopyLXIV/viewer76 review. ColumnX is reused from the [cycle8 inspection](../measurements/cycle8/entry49_constraints.md); it is not a new source scope. The [archived plates volume](../assets/plans/djdIII1962/plates-volume.pdf), SHA256 `b7a52c275ad42a333f4d825efd12425e11574aa00bdd76e72e41656de86a2eb2`, supersedes the old pass's unavailable-DJD statement for these selected pages. Edition handcopies and2013 replicas supply layout aids, with no original-stroke or chronology inference.

### Entry31, VII11

Cut13 center top/bottom views and cut14 side views share the columnVII assembly's stepped losses and tall tongue/aperture profile in their displayed unrotated orientation. A separate reviewer found that physical scaffold compatible. No securely read target-plus-neighboring-Hebrew window follows. Both guard-post and drying-place readings survive; the earlier printed-plate leaning toward hmšṭḥ remains unchanged. Initial cut15/16 frames are exploratory context with different profiles. Existing2020 museum-photo tracing metadata was read, but its image was not reinspected or its coordinates transferred.

### Entry40, IX7

Cuts17–20 and the columnIX replica/photograph scaffold were compared. Initial17/18 and later19/20 proposals remain unverified. Sequential cut numbering, isolated losses and different visible curved faces cannot establish IX7. The separate entry49 cut18/columnX proposal is also provisional; no shared cut-to-column map is assigned. The original directional word and neighboring Hebrew remain unauthenticated. Both ים and דרום survive, with the historical west/sea leaning unchanged.

### Entry49, X15

Cut18 center views supply a provisional numeric-layout/lower-right-loss lead. No unique original neighboring phrase, column-line transform or name target is secured. Siloam's cursive-waw/supplied-genitive branch, Rachel's possible cursive-resh/word-division branch and the Jehu alternative survive. The old R1 wrong-lamed answer remains excluded; the historical R2/printed-plate leaning stays unchanged.

### Source recovery and stopping decision

Two initial local JPEG copies, UC15246874 andUC15246041, were only16384bytes and failed their recorded hashes and strict decoding. Fresh fixed-commit repository downloads matched the acquisition hashes, sizes and dimensions and decoded fully; both complete files were visually reviewed by the integrator. The source-corruption inference was withdrawn. These local transfer failures establish no defect in the stored acquisition images.

Close all three unchanged-preview reading passes. Reopen only with a legible original VII11, IX7 orX15–16 image and neighboring Hebrew plus labeled cut/component placement, or a documented correction that secures that registration on an existing source. Then inspect the registered paired-light target windows. No current photograph supplies a new vote on the disputed strokes. Original TIFFs and their placement metadata remain specific source dependencies; the durable catalog links for the selected cuts are in the structured source records.

Activity adds three scoped source groups: expanded1988 originals, expandedDJD VII/IX (X reused), and2013 IX/X replica layouts; three completed entry-level registration checks bring totals to69 source scopes /5 cartographic intakes /75 bounded checks. View counts, downloads and reviewer repeats add no additional scopes. No decisive candidate test, question closure, identification, confidence, coordinate, independent archaeological campaign or outcome-ledger change. No new source images are republished.

## Round 2 — 16 October 2026

Nine lines named in the ratings' `decisive_next` fields: I 12, II 3, III 1, III 8, III 11, VIII 14, IX 10, XI 8 and XI 9. The questions and decision rule were [frozen and committed](../../registration/plate_check/round2/PREREGISTRATION.md) (8d9d2cd) before any image was captured.

**Images.** Puech 2006 vol. II, the owner's Drive copy A. The PDF is too large for the Drive connector, so each plate was captured from the Drive viewer's 3200-px page render, in tiles at half scale (about 1,350–1,550 px across a column, close to the round-1 extraction), and stitched. The copy photograph (A) and the column's two radiograph plates (B, C) were used; the facsimile was not shown. A non-blind locator session placed each line and recorded per-strip offsets ([key](../../registration/plate_check/round2/key.json)); the radiograph bands are 1.6 line-spacings high to absorb the offsets. Crops: [`tools/plate_check_round2_items.py`](../../tools/plate_check_round2_items.py). No image is committed.

**Readers.** Two fresh sessions, R3 and R4, each with only its own crops, the round-1 instructions and, after Stage 1 was saved, the round-2 questions ([outputs](../../registration/plate_check/round2/readers)). Both found every target line. Both said they recognised the object as the Copper Scroll and did not use remembered readings.

| Line (entry) | Dispute | Readers | Verdict |
|---|---|---|---|
| IX 10 (41) | קומעה / Qobʿeh / Qovaʿ | Both: ב, ק (possible), ו, a second vertical (ו/ז), a closed box (R3 probable, R4 possible), ע, ה (probable / certain) | **Leans to מ (Puech) against ב.** Final ה supported. My non-blind check sees the same sequence; the extra vertical is unresolved. |
| II 3 (7) | המדה / המרה / חמדה / המדח | 4th letter ה (R3 possible, R4 probable); 1st ה (R3 probable) vs ח (R4 possible); 3rd ר (R4 possible), R3 cannot tell | **Leans to ה at the 4th letter** (against Wolters's ח). 1st and 3rd: cannot decide. |
| III 1 (12, 12a) | the court's name | Smooth patch on the copy, missing metal on the radiographs, 6–9 letter-spaces, no traces | **Cannot decide**: every edition's name is a restoration. |
| I 12 (4) | ניקרת / מקרת | One letter before ק (R3) vs נ + י (R4), both possible | **Cannot decide.** |
| III 8, III 11 (13, 14) | שבמלה / שבמלח(ם) | Split on ה/ח and on a final ם; III 11 is under a blister | **Cannot decide.** |
| VIII 14 (37) | ברוי / בדין / בדור; בצויח | Both see ו after בצ (possible) | **Cannot decide**; the ו fits the engraved בצויח. |
| XI 8 (53) | הסבין / הסכין | ב (R4, weak) vs כ/נ (R3); last letter ן vs ק | **Cannot decide.** |
| XI 9 (54) | העמ / העבט; ירחו / טהור | Both: the owner word ends in a small closed loop, ט possible | **Cannot decide**; both lean ט, only at "possible". |

**Effect.** No R level changes. Entry 41's basis now records the lean to Puech's letters; entries 4, 7, 12, 12a, 13, 14, 37, 53 and 54 record the round-2 result and their `decisive_next` now asks for original-photograph readings of the undecided letters. As in round 1, these are printed reproductions; whole-line transcriptions by the readers were poor, and the method is good only for the targeted shape questions.

## Round 3 — 17 October 2026: the same nine lines on the DJD III photographs

[Frozen](../../registration/plate_check/round3/PREREGISTRATION.md) in 13a52a8 before any crop was made. Images: the DJD III (1962) photographs of the cut segments (pls. XLIX, LI, LIII, LXIII, LXV, LXIX), saved from an Internet Archive loan on the owner's account at about 2,660 × 3,670 px per plate (owner's Drive; not in Git). These photographs predate the EDF conservation and are independent of Puech's plates. Milik's hand copies were not shown. A non-blind locator placed each line by matching strip edges against Puech's copy ([key](../../registration/plate_check/round3/key.json)); two fresh readers, R5 and R6, read one crop per line ([outputs](../../registration/plate_check/round3/readers)).

**Result: cannot decide on all nine lines.** The halftones are faint. Neither reader graded any discriminating letter above "possible", several anchor words could not be located, VIII 14 was unreadable, and IX 10's letter tops are lost at a break between the rows of strips. Where both answered, they often split (II 3 first letter ה vs ח; XI 8 ב vs cannot tell).

**Combined with round 2** (rule fixed in the round-3 pre-registration):

| Line (entry) | Round 2 (Puech plates) | Round 3 (DJD photos) | Combined |
|---|---|---|---|
| IX 10 (41) | leans to מ | cannot decide | **leans to מ** (one source) |
| II 3 (7), 4th letter | leans to ה | cannot decide (R5 ח, possible) | **leans to ה** (one source) |
| III 1 (12, 12a) | no traces | metal missing, no traces | gap confirmed on both sources |
| the other six | cannot decide | cannot decide | cannot decide |

**Effect.** No rating changes. The DJD photographs at this resolution do not settle letter-level questions; the remaining independent source is the full-resolution West Semitic Research Project masters of 1988 (request drafted for the owner).

## Round 4 — 17 October 2026: the four lines round 1 could not locate

[Frozen](../../registration/plate_check/round4/PREREGISTRATION.md) in 57ffb1b before any crop was made ([questions](../../registration/plate_check/round4/QUESTIONS.md)).
- **Images.** Puech 2006 vol. II copy A, read from the PDF in the owner's synced Drive folder (embedded images at 150 dpi), plus the DJD III photographs.
- **Locating.** A non-blind locator fixed each line on Puech's facsimile, then placed it on each image by counting lines and matching word shapes ([key](../../registration/plate_check/round4/key.json)). It found that VII 14 ends with הכוז on the facsimile; בא opens VII 15. Images it could not place at "probable" or better were withheld, as the protocol requires: the second radiograph for VIII 9, VIII 13 and X 11, and the DJD photo for VIII 9 and X 11.
- **Readers.** Two fresh readers, R7 and R8 ([outputs](../../registration/plate_check/round4/readers)). Both found the target line in every item.

**Result: cannot decide on all four lines.** Round 1's answers on these lines are set aside, as fixed in the pre-registration.

| Line (entry) | Question | R7 | R8 | Verdict |
|---|---|---|---|---|
| VII 14 (32) | כ vs ב after ה | square base, no projecting stroke; neither form fits; כ/ב possible | square base, no projecting stroke; slight lean to כ, not decided | **cannot decide** |
| VIII 9 (35) | 7 vs 4 unit strokes | no ככ found; cannot count | no ככ found; cannot count | **cannot decide** |
| VIII 13 (36) | 66 vs 67 | two or three arch signs; about 4 units | curled sign, two arch signs; units: 3 clear + 2 doubtful | **cannot decide** |
| X 11 (47) | the number word after the vessel word | כ-פ possible; ending cannot tell | no כ-פ found; ending possibly ין | **cannot decide** |

- **Evidence.** Both readers describe the VII 14 letter the same way: a flat base flush with the right vertical, with a square corner. The question's criterion (whether the base projects) does not separate כ from ב in this hand. Neither reader sees a ז in the word; the word runs into a crack.
- **Evidence.** For VIII 13, both readers count about four unit strokes, not six or seven, and both report damage that could hide strokes. Under the frozen count rule this decides nothing.
- **Effect.** No rating changes. Entry 32's `decisive_next` now points to higher-resolution images (the WSRP 1988 masters). Rounds 1, 3 and 4 show that these plates do not settle VII 14, the sums or the cups.

## WSRP 1988 colour scans: first exploratory reading (29–30 October 2026)

The owner received 93 of the 1988 WSRP colour drum scans (cuts 2–8, 10, 11 and 16–23, recto) as a private study copy from USC/WSRP. They are not published here: no image, crop or figure from them is in the repository, and frames are cited by file name ([what arrived](../sources/books_usc_2026-10-30/wsrp_usc_plan_2026-10-29.md)). Cuts 19–23 (columns XI–XII) were hashed only and never viewed. Cuts 1, 9 and 12–15 were not sent, so entries 32 (VII 14–15) and 37 (VIII 14) have no image.

One reader read crops from every lighting of the relevant frames ([first pass](../sources/books_usc_2026-10-30/wsrp_letters_2026-10-30.md), [follow-ups](../sources/books_usc_2026-10-30/wsrp_followups_2026-10-30.md)). The reader knew the competing readings beforehand, so **every result is exploratory**, not a frozen round: none counts as confirmation.

| Line (entry) | Result (exploratory) |
|---|---|
| I 12 (4) | One closed box immediately before ק on CT3 (probable); the CT2 left edge is illegible, so a preceding נ/י is not excluded. **Undecidable** (the first pass's "probable מקרת" is withdrawn). |
| II 3–4 (7) | Θ supported (closed ring with a bar, four lightings of CT6); fourth letter of the house word ה-like (possible); first and third letters undecidable. |
| III 1 (12) | Gap is lost metal; edge letter ט-like (possible); restorations undecidable. |
| III 8, III 11–13 (13, 14) | Corroded; undecidable (III 13 start ת-like, non-blind, one lighting). |
| V 1–9 (21–23) | V 1 link word and V 3 depth on lost metal; V 8/9 division illegible. Undecidable. |
| IX 7 (40) | Closed ם, at most one vertical before it, no ד/ר stroke: leans to ים; דרום not excluded. |
| IX 10 (41) | The round-2 "extra vertical" is very probably IX 11's ל ascender (WSRP CT16 and Milik pl. LXIV). ב/מ undecidable. CT17 (30 Oct, [note](../sources/books_usc_2026-10-30/ix10_left_ct17_2026-10-30.md)): the line ends in ב (probable), no ם, so the engraved ending is …רב (Puech's מנחה רב); the word division stays open. CT16 left edge ([note](../sources/books_usc_2026-10-30/ix10_left_ct16_2026-10-30.md)): ח/ה then a ר-type letter cut by the edge; the flange is illegible; still open. |
| X 15–16 (49) | Undecidable. |

No rating changes. The notes are in `text/readings.json` (e4, e7, e12, e13, e21, e23, e40, e41) and in the P53 row of the [table](../../tables/plate_check.csv).

## Round 5: anchor and place-name letters of the P ≥ 2 rows (30 November 2026)

Images: STDJ 55 copy A (the single PDF from the project bucket; owner's approval of 30 November 2026). Two fresh blind readers (R9, R10). Protocol, verdicts and reader outputs: [round 5 results](../../registration/plate_check/round5/RESULTS.md); rows R5-P1xx in the [table](../../tables/plate_check.csv).

| Line (entry) | Verdict |
|---|---|
| VII 11 (31), place name ד or ר | Blind: leans to ר. Non-blind check: cannot decide. Both kept on record. |
| VIII 8 (35) | Cannot decide on ביגר (ג; final ר/ד), on ה before the last word, and on its last letter (ן, ת or other). |
| IX 1 (38) | Cannot decide on the final ך of the first word, or on ט and the final ף of the name. Both readers read ב where the name has נ. |
| IV 9–10 (18) | The end of IV 9 (העצ): cannot decide. IV 10 opens ל-א: leans. The pit word leans to ב-ש-ו-ח. |
| XII 4 (57) | Cannot decide on the second letter of the name. Neither reader sees ג. |
| XII 8 (59) | ב supports; the third letter leans to ו, against ז in הבזך; the final ך leans. |

**Rating changes (owner decision, 30 November 2026).** R open (provisional) → 1 for entries 18, 35 (Mar Saba, Hyrcania), 38, 57 (Gerizim, Jericho–Gerizim) and 59 (Kh. Ibziq, Kh. Salhab); entry 31 stays at R 1. P is unchanged; flags are recorded for 59, 57 and 31 in [ratings.json](../assessments/evidence_components/ratings.json).
