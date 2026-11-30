# Water inventory, north belt (30 November 2026)

Exploratory. It identifies nothing and changes no registered outcome. The frozen inventory (`../water.csv`) and its tables are not changed.

- **Belt (a project choice):** 31.90–32.55 N, 35.05–35.60 E: the Samaria hills and the Jordan valley up to Beth Shean.
- **Sources:** `WBADB_data1.xlsx` (hash-pinned) and the 13 ASI online maps whose centre is in the belt (49, 54, 58, 61, 62, 63, 64, 66, 67, 83, 83/1, 83/2, 83/12). The coding rules are those of `scripts/build_survey.py`. Script: `scripts/build_north_belt.py`. Scored with `scripts/score_a1.py` (no place clause, no date FAIL, three direction classes).
- **Not included yet:** literature rows, HA-ESI rows, the Manasseh Hill Country Survey volumes. The ASI online maps cover only the north and west edges of the belt; the interior rests on WBADB alone.

## Result

997 installations (770 WBADB, 227 ASI): 584 cisterns, 124 reservoirs or pools, 95 springs, 91 aqueducts, 49 basins, 22 wells, 21 dams.

The survey records are short. Of 91 aqueducts, one has a recorded head and none has a marker, a side or a flow direction. No reservoir has the Solomon name or a recorded fissure. So no row matches entry 21, 22, 29 or 42 in any branch, and nothing fails either.

What the records do state:

- **Entry 29** (conduit, great, northern, four sides): no reservoir has three of the four. Five records have two: Kh. Bir Isir (S) (ASI 54/37: northern, four sides), Hephzibah 2 (ASI 63/22: great, northern), the Aujeh fortress (two WBADB records: great, four sides; dated outside the window by the source) and Beit el-Khirbeh (WBADB S1049: great, four sides).
- **Entry 32** (outlet or spring with a wall): one spring, Ḥamadiyah (ASI 64/13).
- **Entry 45** (cistern fed by channels from a wadi): one, Ḥorbat Bareqet (ASI 49/177).
- **Dated in the window by the source:** the cistern and reservoir at Qarn Ṣarṭaba (Herodian), and the aqueducts of Kh. Faṣayil and Kh. el-Beyadat (early Roman).

## What this means

Survey data alone cannot test these entries in the north belt: the relations the entries need (the head of a conduit, the side of a marker, "northern" among several reservoirs) are in excavation reports and plans, not in survey lists. The useful next step is literature rows for the few systems that the survey rows point to: Qarn Ṣarṭaba, Faṣayil (Phasaelis), el-Beyadat and the ʿAujeh aqueducts, and the Beth Shean valley systems.
