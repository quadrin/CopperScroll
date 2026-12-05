# Hadashot Arkheologiyot (Hebrew series, HA 1–108) sweep, 5 Dec 2026 — no grade change

Scope: the 85 HA PDFs in `gs://copper-scroll-cog-1030/google-filetype-sweep-2026-12-05/ha-hebrew-series/`, minus HA 36, 37 and 107 (done in the filetype-sweep thread). 82 issues, 5,185 PDF pages. Run in the cloud container only; nothing on the Mac.

No rating, status, coordinate or base-rate count changed. Everything below comes from short HA notices, which are first reports and often preliminary. Treat each as a pointer to the final report, not as the final word.

## Method

1. **Text layer, not OCR.** Every issue has a usable Hebrew text layer in logical order (about 800–1,900 Hebrew letters per page). No Hebrew OCR was needed. I stripped bidi control marks and kept one record per PDF page, with the printed page number where the page carries one (3,234 of 5,185 pages).
2. **Terms.** Hebrew regexes with optional prefixes (ו ב ה ל מ ש כ) for the 8 rare entries and the corridors (Jerusalem/Kidron, Samaria/Kaḥelet, Judean Desert/Shephelah), plus feature terms (miqveh, two openings, pillar, two pools/partition, kokhim, aqueduct, ossuaries, salvage). Full list: `scripts/terms.py`. Noisy terms were tightened after a first pass: דוק matched לבדוק/הדוק; אבשלום matched people's names; גבעתי matched Giv'atayim; קדרון matched a person (א׳ קדרון); הלני matched "Hellenistic".
3. **Ranking.** A place hit counts only where a window-period or feature term sits within ±450 characters. Those windows were read by eye. Rare-feature co-occurrences (miqveh + two openings, miqveh + pillar, cave + two openings, cave/cistern + rock pillar, cistern/pool + partition) were run over every page as a separate pass for the base rate.
4. **Checks.** The top item (Alon Shevut) was checked on the page image: printed pp. 96–97, NIG 1625/1188, D. Amit, fig. 111a–b. Other printed page numbers are from the text layer and the issue indexes. Where neither gives one, the index shows `m`.
5. **Coding.** Silence is `m`, never `no`. Dating basis is given as stratified / coin / glass / pottery / palaeography / architectural / surface. A coin on the surface or in a fill is not a construction date.

## Files (this folder)

- `ranked_index.csv`: 23 curated rows. Columns: issue, printed and PDF pages, site, NIG as printed, fieldwork date, excavator, features, window status, dating basis, corridor, project status, VoI.
- `place_hits_by_page.csv`: 404 pages with any corridor or entry place-name hit (machine, unreviewed except where the index cites it).
- `feature_cooc.csv`: 281 rare-feature co-occurrence snippets (machine). **Base-rate quarantine:** rows outside the corridor are for base-rate use only and are not entry evidence.
- `scripts/`: corpus build, term list, sweep, context reader.

## Results, highest value first

### 1. Alon Shevut: a pillar-and-two-openings reservoir 10 m from a double-entrance miqveh (E25 base rate, corridor)
HA 101–102 (1993): 96–97, fig. 111. D. Amit; miqveh found 1986; probe and survey Oct 1990; NIG 1625/1188, next to the 12th milestone of the Roman Jerusalem–Hebron road.
- Miqveh (25 m³): two cut stair rows, each ending in its own opening into a trapezoidal immersion room. Inside, the two stair rows continue and are separated by a partition that once reached the ceiling. Grey plaster. Already coded as Adler 2011 nos. 704–705 (DE; Div).
- **New to the project:** about 10 m east is a large rock-cut reservoir, about 250 m³. **Two openings** are cut in its short south wall. A **rock pilaster** projects 2 m from the north wall, and a **rock pillar** was left in the centre. A 2 m shaft from the surface ends west of the pillar. Its plaster is the same grey plaster as in the miqveh. Amit suggests it fed the miqveh and was perhaps used as one.
- Dating: 22 glass vessels on an entrance step of the miqveh, dated to the second half of the 1st c. CE to the early 2nd c. This dates use up to the Bar Kokhba revolt. The construction date is `m`. The reservoir is dated only by matching plaster (architectural).
- Why it matters: this is the only place in HA 1–108 where a double-entrance bath and a cave with a pillar and two openings sit side by side. It shows that the "pillar + two openings" pattern occurs in an ordinary rural water installation on the Hebron road. That pattern is otherwise the reason E25 is rare. **What would settle it:** Amit's full publication and the fig. 111b plan and section, read by eye for the orientation of the openings and the width of the pillar. Do not add it to any count until then.

### 2. Kaḥlat ed-Danabiya, Wadi Makukh: a living "Kaḥ(e)lat" toponym (E60 / Kaḥelet)
HA 84 (1984): 38. H. Goldfus, March 1983, church at NIG 1807/1444, "in the area marked on the map as כחלת א-דנביה". It belongs to a laura that runs over 1.5 km: natural and cut caves, cisterns, channels, cut steps and terraces. Under the church is a burial cave with two plastered compartments split by a plastered stone partition. A second cave with the same partitions lies 5 m south. Everything reported is Byzantine; Early Roman material is `m`.
- This toponym is not in any project note (checked across `/mnt/project-files/` and the catalogues). It is a name lead only, about 10 km SE of ʿEin Samiya, and it does not test Kaḥelet = ʿEin Samiya either way. **What would settle it:** what feature the name attaches to (wadi, spring or cliff) and whether the ASI/KMT survey sheet for Wadi Makukh records any Early Roman sherds there.

### 3. el-ʿAliliyat, Wadi Suweinit (E25, el-Jai branch)
HA 82 (1983): 40–41. J. Patrich with R. Rubin, 1981–82. Two hiding complexes on the north cliff about 1.5 km SE of Mukhmas. The east complex has a living cave and a rock-cut stepped miqveh with a carefully cut rectangular opening. Its cistern carries two abecedaries in a late Herodian formal hand (Cross: 20–70 CE) and an Aramaic text naming Yoʿezer and the entry of "guards". The date rests on palaeography and plaster; there is no coin or stratified deposit. This is the first notice of Patrich's RB 1985 paper, which is held and read. HA adds no plan.

### 4. Kh. Marjama and the ʿEin Samiya basin (E60), beyond HA 36–37 and 76
- HA 57–58 (1976): PDF pp. 24–25. A. Mazar, Oct 1975: an Iron II tower on a 5 m podium; a 4 m wall plus revetments on the cliff facing ʿEin Samiya; a rock surface with cupmarks.
- HA 65–66 (1978): PDF p. 29. A. Mazar, Apr 1978, 4 days: three more rooms inside the wall, destroyed in the 8th c. BCE.
- HA 92 (1988): 31. el-Qasr monastery and a farmhouse on the south edge of the ʿEin Samiya basin, NIG 1823/1544 (Birger, Huli, Hirschfeld, Feb 1987). Byzantine.
- None of them reports Roman or Herodian material (`m`). They add nothing to the tomb-position question for `MARJAMA-3-pit-north`.

### 5. Phasaelis and Archelais
- HA 50 (1974): PDF pp. 10–11. Salvage at a large enclosure north of the Naḥal Faṣael bed, NIG 1914/1623, by KMT staff with Y. Porat. Finds: a few 1st c. BCE jars and cooking pots, and one Jannaeus coin **on the surface**. An aqueduct south of the wadi led to Kh. Faṣael. The reporter reads it as a short-lived Hasmonean farm that Herod did not renew; he built Phasaelis further south instead. Window: overlapping, dated by pottery. The coin is not stratified.
- HA 46 (1973): PDF pp. 10–13. The 1972–73 Faṣael salvage (Chalcolithic), plus Porat's survey of spring-fed irrigation. The irrigation is dated only by association.
- HA 89 (1987): 35. Kh. el-Beiyudat (Archelais?), Hizmi 1986, NIG 1945/1522. Only the 6th–7th c. CE church is reported; earlier phases are `m`.

### 6. Jerusalem: the E51 / E48 / E55 / E27 strips
- **E51 (SE corner, 150 m clause): nothing new.** No HA notice in 1961–1998 (excluding 107) reports a dig in the strip below the SE angle. The nearest items are (a) HA 54–55 (1975), PDF pp. 18–19: Ben-Dov's salvage west of the Dung Gate. A plastered cistern held Herodian pottery and First Revolt coins, which the excavators assign to its blocking (TAQ for the blocking c. 66–70; construction `m`). (b) HA 57–58 (1976), PDF p. 31: Y. Gat's 1975 check of the drainage trench in Wadi Tilwa. Both are south-west, not south-east.
- **E48/E02:** HA 31–32 (1969): 18–19 (Oren, Kidron monuments) is the only dig notice. The filetype-sweep note has already logged it.
- **E55: clean negative.** No HA notice of any dig or probe at Bethesda, St Anne or the Probatica, under any spelling tried (בית חסדא, סנט/סנטה אנה, אנה הקדושה, בזתא, בריכת הצאן). The Lions' Gate appears only as wall conservation (HA 29: 29). For the base rate: HA 90 (1987): 47 has a double pool at Givat Ram (narrow east pool, wide west pool, partition wall with a connecting channel). It is undated ("no way to know the date"), so window = `m`.
- **E27:** HA 41–42 (1972): PDF p. 25, and HA 43 (1972): PDF p. 17. Vitto's salvage on Salah ed-Din St / Nablus Rd beside the Tombs of the Kings found cist tombs and a decorated lead coffin of the 3rd c. CE (post-window), with reuse in the 5th–6th c.
- Base rate, corridor: HA 85 (1984): 33, Mount Zion. A rock-cut miqveh with a plastered pillar on its floor. Two First Revolt year-2 prutot were found in a tabun in the next row of buildings, not in the miqveh.

### 7. E58 (Beth Sham): clean negative
No hit for ʿAin el-Melʿab or ʿAin et-Tine under any spelling.

### 8. E25 (Ḥorvat Geres)
HA 100 (1993): 80. The Nes Harim map (104) survey by Weiss, Solimany and Zissu gives Ḥorvat Geres at NIG 15802/12478. It records rock-cut tombs, five of them opening onto a shared court, and a branching hiding complex at the summit. Periods: Hellenistic, Early Roman, Byzantine. The notice does not mention the double-entrance bath (`m`). Next step: the ASI site entry for map 104.

## What this rules out, and what it opens

- **Rules out:** HA 1–108 (minus 36, 37, 107) as a source for any unpublished dig at the E51 SE-corner strip, the E55 pools or the E58 springs. For those three, the literature search in the Hebrew HA series is now closed.
- **Opens:** (1) the Alon Shevut reservoir as the one corridor case where the E25 feature set (pillar + two openings) sits next to a double-entrance bath; (2) the Kaḥlat ed-Danabiya toponym in Wadi Makukh.
- **Single next test:** get Amit's full Alon Shevut report (probably in *Judea and Samaria Research Studies* or ʿAtiqot; not identified yet) and read fig. 111b by eye. That one plan decides whether the reservoir belongs in the E25 base-rate count.

## Limits

- Notices that name a site only in a figure caption or a map may be missed. Grid references are given as printed. The scale of five-digit NIG values is not checked here.
- `place_hits_by_page.csv` and `feature_cooc.csv` are machine outputs. Only the rows cited above were read by eye. In particular, 118 partition/twin-pool hits on window-period pages were not all read.
- The relay that started this thread also carried a separate request about the video-lecture transcripts. That is outside this thread and was not done here.
