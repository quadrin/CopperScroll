# Water inventory, north belt (30 November 2026)

Exploratory. It identifies nothing and changes no registered outcome. The frozen inventory (`../water.csv`) and its tables are not changed.

- **Belt (a project choice):** 31.90–32.55 N, 35.05–35.60 E: the Samaria hills and the Jordan valley up to Beth Shean.
- **Sources:** `WBADB_data1.xlsx` (hash-pinned) and the 13 ASI online maps whose centre is in the belt (49, 54, 58, 61, 62, 63, 64, 66, 67, 83, 83/1, 83/2, 83/12). The coding rules are those of `scripts/build_survey.py`. Script: `scripts/build_north_belt.py`. Scored with `scripts/score_a1.py` (no place clause, no date FAIL, three direction classes).
- **Literature rows (added 30 November 2026):** 14 hand-coded rows in `scripts/literature_data_north.py`, for the ʿAujah–Archelais system and for Sartaba. See "Literature rows" below.
- **Not included yet:** HA-ESI rows, the Manasseh Hill Country Survey volumes, Faṣayil (Phasaelis) and the Beth Shean valley systems. The ASI online maps cover only the north and west edges of the belt; the interior rests on WBADB alone.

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
- Sartaba's aqueduct collects slope runoff from the west, not a wadi, and its 15 cisterns are fed by it: entry 45's wadi clause fails for them.

## What this means

Survey data alone cannot test these entries in the north belt: the relations the entries need (the head of a conduit, the side of a marker, "northern" among several reservoirs) are in excavation reports and plans, not in survey lists. Literature rows are now in place for Sartaba and ʿAujah–Archelais. Still to read: Faṣayil (Phasaelis) and the Beth Shean valley systems.
