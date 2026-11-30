# Water inventory, south belt (30 November 2026)

Exploratory. It identifies nothing and changes no registered outcome. The frozen inventory (`../water.csv`) and its tables are not changed.

- **Belt (a project choice):** 31.20–31.60 N, 35.05–35.45 E, south of the frozen box: the Dead Sea shore from ʿEin Gedi to Masada and the hills west of it. Script: `scripts/build_south_belt.py` (it reuses `build_north_belt.py`). Scored with `scripts/score_a1.py`.
- **Survey sources:** WBADB (West Bank only, so it does not reach ʿEin Gedi or Masada) and the seven ASI online maps whose centre is in the belt: 108/2 Herodium (rows south of 31.60 only), 136 Yattir, 140 Qasif, 144 Tel Malḥata, 145 Ḥorbat ʿUza, 146 Naḥal Ḥemar and 147 ʿEin Gedi. No ASI map of Masada is online.
- **Literature rows:** 8, in `scripts/literature_data_south.py`.
  - ʿEin Gedi: Mazar and Dunayevsky 1964 and 1967 (IEJ), read in full.
  - Masada: Magness 2019, a synthesis that reports Netzer 1991, Ben-Tor 2009 and Eshel 2009, and the Garbrecht and Peleg 1994 table. The Masada rows are coded as CLAIM because the excavation reports themselves are not held.
- **Not held:** the Masada final reports (Yadin; Netzer 1991, *Masada III*), Hirschfeld 2007 and Stern 2007 on ʿEin Gedi. These are the measured plans the belt still needs.

## Result

523 installations (395 ASI, 120 WBADB, 8 literature): 235 cisterns, 127 aqueducts, 45 basins, 36 reservoirs or pools, 27 springs, 18 dams, 16 outlets, 12 wells, 6 waterfalls.

- **Entry 21.** No aqueduct in the belt has a recorded head with a marker, a side or a flow from the north. At Masada the diversion points in the wadis are not described in the sources read.
- **Entry 22.** No reservoir has the Solomon name or a recorded fissure.
- **Entry 29.** No reservoir or pool has three of the four attributes. Three survey cisterns have three: Bir el-Waʿar (ASI 108/2/87: conduit, northern, four sides), Lutzifer 3 (ASI 136/135) and Naḥal Beʾer Shevaʿ 1 (ASI 140/180) (conduit, great, four sides). All are undated.
- **Entry 32.** Two built outlets with a wall recorded, both in the ʿEin Gedi oasis (ASI 147/200, a sluice with seven steps in a terrace wall below Pool 3; ASI 147/280).
- **Entry 45.** The two rows of cisterns on the north-west slope of Masada match the place-free branch: fed by aqueducts that divert flood water from two wadis. Plaster is not stated for them in the pages read. They are the same type as the Doq and Hyrcania matches in the frozen inventory.
- **Masada, other rows.** The large rock-cut cistern near the southern tip (about 2,500 m³) and the summit cisterns were filled by rainwater channels and by hand, not by a wadi. The pools L625 (Herod or the First Revolt) and L711 (Herod) are large, but their dimensions and feed are not in the pages read.
- **ʿEin Gedi.** The Roman bath's square plastered pool (0.80 m deep) dates between 70 CE and the Bar Kokhba revolt, inside the extended window. Beneath the bath lie two earlier pools with steps, dated before 70 CE by coins of Agrippa I and year 2 of the First Revolt. The ASI map records the oasis system pool by pool and aqueduct by aqueduct (for example Pool 12, "the largest pool in the ʿEin Gedi oasis", about 990 m³); those rows are in the survey lineage.

## Next

The records that would test entries 21, 29 and 45 here are measured plans: the Masada cistern and aqueduct plans in Netzer 1991, and the ʿEin Gedi oasis water system in Hirschfeld 2007.
