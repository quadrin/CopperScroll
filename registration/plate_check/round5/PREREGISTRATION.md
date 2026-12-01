# Plate check, round 5: anchor and place-name letters of the P ≥ 2 rows (frozen 30 November 2026, before any crop was made)

**Purpose.** Under rubric A1, R is graded from the plate and the photographs only. Six rows hold P ≥ 2 while R is open (provisional) or rests on an earlier plate check of one word only. This round checks the anchor and place-name letters of those lines. The owner approved the round and a read-only download of STDJ 55 copy A on 30 November 2026. Questions: [QUESTIONS.md](QUESTIONS.md).

**Images.**
- **Brizemeure, Lacoudre and Puech 2006 (STDJ 55), copy A**, the single 706-page PDF (SHA-256 `c3d824a1…57cb6e`), read from the project bucket into temporary storage. Embedded images are extracted at their native size. For each line:
  - image A: the photograph of the galvanoplastic copy (pl. CCCLXV col. IV, CCCLXXI VII, CCCLXXIII VIII, CCCLXXV IX, CCCLXXXI XII);
  - images B and C: the column's two radiograph plates (CCCXXXIX–CCCXL, CCCXLV–CCCXLVI, CCCXLVII–CCCXLVIII, CCCXLIX–CCCL, CCCLV–CCCLVI).
- **DJD III, image D (optional):** the photograph plate from the held plates volume (pl. LV col. IV, LXI VII, LXIII VIII, LXV IX, LXXI XII). The held scan is heavily compressed; D is shown only where the locator can place the line, and it is expected to be poor.
- No facsimile and no hand copy (Puech's or Milik's) is shown to readers. Crops stay out of Git, in temporary storage only.

**Locating (non-blind).** The locator (the main session) finds each line on Puech's facsimile plate for the column. Then they mark it on each photograph and radiograph by counting lines and matching word shapes, not by height alone. Each crop shows the target line with one line above and below, and green triangles mark the target row. The locator records a confidence. A crop the locator cannot place with at least "probable" confidence is not shown, and that image counts as missing.

**Key (code → line, letters in question).**

| Code | Line | Entry | Words checked | Discriminating letters |
|---|---|---|---|---|
| P114 | IV 9 (with the start of IV 10) | 18 | the pit word and its qualifier; שולי; the word divided over the line end (העצ / לא) | is the last word of IV 9 ה-ע-צ with no further letter; does IV 10 open with ל-א |
| P127 | VII 11 | 31 | the first word (the place name); פנת | second letter of the first word: ד or ר |
| P133 | VIII 8 | 35 | the first word; the gorge word; the last word | the letters of the first word (ג; final ר); whether ה opens the last word; its last letter: ן, ת or other |
| P108 | IX 1 | 38 | the first word; the second; the third (the place name) | first word ש-ו-ב-ך (last letter final ך?); third word: ט, final ף |
| P146 | XII 4 | 57 | the mountain name; the step word; the pit word; the last word | second letter of the name (ר or ו/י); third letter of the pit word (ו or י) and its last letter (ח, ה or ת) |
| P121 | XII 8 | 59 | the conduit word and its qualifier; the place name (two occurrences) | second letter of the name (ב or כ); third letter (ז, ו, ר or other); last letter (final ך or other) |

**Readers.** Two fresh subagent sessions (R9, R10), each with only the crops, the [reader instructions](../INSTRUCTIONS.md) and, after Stage 1 is saved, the questions. They are not told the column, entry, editions, earlier rounds or this file. Item codes are not in line order.

**Decision rule (the same as rounds 2 and 4).**
- **Supports X:** both readers report the discriminating letter as X, graded at least "probable" on some image in Stage 1 or Stage 2, and neither grades the alternative "probable" or "certain".
- **Leans to X:** one reader reports X at "probable" or better, and the other reports X at "possible" or cannot tell; no one grades the alternative "probable" or better.
- **Cannot decide:** anything else, including split readers.
- An answer about the wrong line is not counted; if that leaves one reader, the best verdict is "leans".
- After the blind pass, a non-blind check against the same crops may downgrade a verdict, never upgrade it.

**Effect on ratings under A1 (fixed now; applied only after the owner sees the results).**
- R is set from this round only for words the round checks. A word is "clear on the plate" when every discriminating letter in it is "supports" for the reading the candidate needs, and the other letters of the word are read by both readers at "possible" or better with no conflict.
- **R 3:** every anchor word of the candidate is clear, and the kind of thing the words name is not in dispute.
- **R 2:** every anchor word is clear, but the meaning is disputed in a way that changes the landmark looked for (the rubric's examples: יגר cairn/dam, שובך).
- **R 1:** an anchor letter is "cannot decide", or the round leans or supports against the reading the candidate needs, or the word needs a restoration or correction.
- **R 0:** both readers find an anchor word lost or unread on all images.
- Where an earlier round already checked a word (VII 11, the landmark word: "leans to *hmšṭḥ*"), that verdict stands with this round's.
- **P does not move on a plate result.** If the place-name letters are "supports" or "leans" against the name (for example ר in VII 11), the row is flagged for the owner with the evidence, and P stays until the owner decides.
