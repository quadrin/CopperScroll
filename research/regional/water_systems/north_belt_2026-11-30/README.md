# Water inventory, north belt (30 November 2026)

Exploratory. It identifies nothing and changes no registered outcome. The frozen inventory (`../water.csv`) and its tables are not changed.

- **Belt (a project choice):** 31.90–32.55 N, 35.05–35.60 E: the Samaria hills and the Jordan valley up to Beth Shean.
- **Sources:** `WBADB_data1.xlsx` (hash-pinned) and the 13 ASI online maps whose centre is in the belt (49, 54, 58, 61, 62, 63, 64, 66, 67, 83, 83/1, 83/2, 83/12). The coding rules are those of `scripts/build_survey.py`. Script: `scripts/build_north_belt.py`. Scored with `scripts/score_a1.py` (no place clause, no date FAIL, three direction classes).
- **Literature rows (added 30 November 2026):** 22 hand-coded rows in `scripts/literature_data_north.py`, for the ʿAujah–Archelais system, Sartaba, the Fasael springs and reservoir, Phasaelis, Archelais and the pipeline north-east of Beth Shean. See "Literature rows" below.
- **Not included yet:** HA-ESI rows other than the three Beth Shean reports.

## Result

Survey rows: 997 installations (770 WBADB, 227 ASI): 584 cisterns, 124 reservoirs or pools, 95 springs, 91 aqueducts, 49 basins, 22 wells, 21 dams.

The survey records are short. Of 91 aqueducts, one has a recorded head and none has a marker, a side or a flow direction. No reservoir has the Solomon name or a recorded fissure. So no row matches entry 21, 22, 29 or 42 in any branch, and nothing fails either.

What the records do state:

- **Entry 29** (conduit, great, northern, four sides): no reservoir has three of the four. Five records have two: Kh. Bir Isir (S) (ASI 54/37: northern, four sides), Hephzibah 2 (ASI 63/22: great, northern), the Aujeh fortress (two WBADB records: great, four sides; dated outside the window by the source) and Beit el-Khirbeh (WBADB S1049: great, four sides).
- **Entry 32** (outlet or spring with a wall): one spring, Ḥamadiyah (ASI 64/13).
- **Entry 45** (cistern fed by channels from a wadi): one, Ḥorbat Bareqet (ASI 49/177).
- **Dated in the window by the source:** the cistern and reservoir at Qarn Ṣarṭaba (Herodian), and the aqueducts of Kh. Faṣayil and Kh. el-Beyadat (early Roman).

## Literature rows

Sources: Aharonovich, Hizmi, Orenshtein and Shkolnik 2025, ʿAtiqot 119 (ʿAujah; read in full); Amit 1989 (Sartaba; Fig. 2 and p. 216 read on the page image, the rest from the repository audit); Zertal and Bar 2017 and Garbrecht and Peleg 1994 (Sartaba; from the repository record, not re-read).

With these rows the belt has its first matches and near matches. They are exploratory counts, not identifications.

- **Entry 21, water from the north (place-free).** Qanat Musa matches three branches: its head is the distribution pool of Installation II, and it runs south from there to the Naʿaran springs. Two cautions. Its "head" is a distribution point in the middle of a system, not a source. And it is the upper part of the Naʿaran aqueduct that already matched this branch in the frozen inventory, so it is the same system counted from its other end.
- **Entry 21, a stone at the head.** Qanat el-Manil (to Archelais) has a recorded head and a large stone at it: the excavators found a large stone set at the exit from Pool C to regulate the flow (Phase 2, Early Roman by excavated pottery). No other head in either inventory has a stone recorded. The side of the stone is not stated, and the channel runs east, so no branch matches.
- **Entry 21, main ʿAujah aqueduct.** Head recorded at the spring, which is on the north bank. The only marker is an undated structure of large stones about 10 m west of the springhouse. The aqueduct runs west to east.
- **Entry 29.** The open rectangular pool at Sartaba has three of the four attributes: fed by a conduit (the author's interpretation), northern (from Amit's Fig. 2) and four-sided. "Great" is not recorded and the pool is not dated by a contact. It is the only reservoir in either inventory with conduit, northern and four sides together.
- **Entry 29, second reading (Hizmi 2016; Zertal and Bar 2019).** Three reservoirs now have three of the four attributes, each lacking a different one:

  | Reservoir | conduit | great | northern | four sides | date |
  |---|---|---|---|---|---|
  | Phasaelis, Area N cistern (30 × 41 m; 7 m deep in the 2012 report, 9 m in 2016) | open | yes | yes (excavator's text and site map: north-east part of the site) | yes | Second Temple period, evidence not given |
  | Fasael reservoir at Tell esh-Sheikh Diyab (about 42–44 m a side) | yes | yes | open | yes | not investigated |
  | Sartaba, open pool by cistern 4 | yes (author) | open | yes (Fig. 2) | yes | not dated |

  - Phasaelis Area N: an aqueduct 1 m wide passes along the outer side of its east wall, but no inlet is described and no plan shows a connection, so the conduit stays open (owner decision).
  - Fasael reservoir: the aqueduct from the Fasael Springs feeds it from the south side. It lies 2.3 km from the Phasaelis point at a bearing of 328 degrees: north-north-west of the city, but no source calls it northern, and it is beyond 1 km.
- **Fasael aqueduct.** Head recorded at the springs (Fig. 4.1 plans the inlet); it runs east. No marker at the head is described.
- **Archelais.** The plastered pool near the tower is filled by a conduit on its north-west side and overflows east (Hizmi p. 144); it is a different pool from the storage pool south-west of the site. The principal aqueduct lies north-south along the ridge west of the city; that is its orientation, not its flow, because the water comes from the south-west. A 40 × 40 m courtyard about 120 m above it has one especially large boulder; the surveyors call a link to the aqueduct probable but not certain.
- **Phasaelis, the excavator's lecture.** The recording is a lecture by Hananya Hizmi, the excavator, at the second Western Benjamin conference (identified from the Daniel Ventura Family Wiki page that hosts it with six slide photographs). A machine transcript of 8:20–9:45 describes the Area N pool as about 40 m a side, 6–7 m deep and plastered, with an aqueduct along and around its east side. His site map points "pool and miqveh" to the north-eastern part of the site: qualitative evidence for "northern", with his 2016 text. It marks an "aqueduct or wall" north-west of the site, not joined to the pool. No inlet is described or drawn, so the conduit stays open. The dimensions differ from the written reports: the 2012 first-season report (Hebrew, *In the Highlands' Depth* II; abstract only, as read by the owner; not held) gives 30 × 41 m and 7 m deep, and the 2016 paper cites it and gives 9 m. The same map marks a separate "pool" north to north-north-west of the site, between it and the Fasael springs; that is probably the Fasael reservoir (an inference, not coded).
- **Beth Shean, north-east of Scythopolis (Zidan 2014; Harʾel 2015; Bron 2016).** Two rows:
  - A terra-cotta pipeline: Harʾel's Area A and Zidan's Area B, about 100 m apart, with the same pipe sections, probably one installation (Harʾel). The excavated section carried water north-east from a vertical feed pipe. The system's source is not identified (Nahal Harod or a city aqueduct), so its direction from the source is left open. The 4th–5th century sherds lie above the pipe, so they give a latest date only; the authors' "Byzantine" is coded as a claim, and the window is not excluded.
  - Zidan's Area A inspection compartment over an east–west channel, kept separate. Its construction date cannot be determined; its fill shows use until the Early Islamic period.
  - Bron 2016 cites these waterworks; his own two areas, about 50 m apart, gave only Middle Bronze I domestic remains and no water installation. No row.
- Sartaba's aqueduct collects slope runoff from the west, not a wadi, and its 15 cisterns are fed by it: entry 45's wadi clause fails for them.

## What this means

Survey data alone cannot test these entries in the north belt: the relations the entries need (the head of a conduit, the side of a marker, "northern" among several reservoirs) are in excavation reports and plans, not in survey lists. Literature rows are now in place for Sartaba, ʿAujah–Archelais, the Fasael system and Phasaelis. The records that would settle entry 29 here are the excavation plan of Phasaelis Area N (is the east-wall aqueduct connected?) and a dated contact for any of the three reservoirs.
