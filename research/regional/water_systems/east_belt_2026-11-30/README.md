# Water inventory, east belt: Peraea (30 November 2026)

Exploratory. It identifies nothing and changes no registered outcome. The frozen inventory (`../water.csv`) and its tables are not changed.

- **Belt (a project choice):** 31.40–32.35 N, 35.52–35.85 E: the east bank of the Jordan and the Dead Sea from the Mujib latitude to the Ajlun foothills. Script: `scripts/build_east_belt.py` (it reuses `build_north_belt.py`). Scored with `scripts/score_a1.py`.
- **Survey source:** MEGA-Jordan (Department of Antiquities of Jordan), public endpoints, read on 30 November 2026. In the belt are 1,583 sites, 161 of them with a water element. The per-site element reports give 283 water elements at 159 sites, each with a type and a period; they are in `mega_water_elements.json`. One row per element. MEGA records no attributes (head, side, size, shape, feed), so every attribute is unknown. MEGA periods are survey or legacy labels: they never fail a row.
- **Literature rows:** 8, in `scripts/literature_data_east.py`.
  - Machaerus: Qadmoniot 160 (2020), pp. 110 and 116 (Hebrew; read by OCR and checked on the page images; the author's name was read from the OCR and must be checked before citation). Six rows: the flood-water aqueduct from two dams to the north-east, the 24 m reservoir of the lower city, the reservoir north of it, the row of lower reservoirs, the reservoir under the peristyle court (570 m³) and the Hasmonean cistern.
  - ʿAin az-Zara (Kallirhoe): Creasman et al., Archaeology in Jordan 5. One row: a possible basin and a rock-cut outlet channel, not dated.
  - Tell Hesban: Boraas and Horn 1973 season, Area B. One row: the plastered reservoir of Iron II/Persian date, filled in the Hellenistic period (stratified, outside the window).
- **Not held:** the Machaerus final reports (Vörös, *Machaerus* I–III, 2013–2019), Clamer 1997 on ʿAin ez-Zara/Callirhoe, Will and Larché 1991 on ʿIraq al-Amir, and any Livias (Tell er-Rameh) report.

## Result

291 installations (283 MEGA, 8 literature): 146 cisterns, 53 aqueducts (10 of them qanats), 48 reservoirs or pools, 26 wells, 13 dams, 4 unspecified systems, 1 outlet. Date codes: 141 undated, 107 out, 28 in (hedged), 13 partly, 2 in. The in-window MEGA labels are mostly at Mukawir (7) and Kharrar (4).

- **MEGA rows:** no match and no fail. Every clause is unknown.
- **Entry 21 (S-open, F-flow).** The Machaerus aqueduct matches: a head is recorded (the two dams) and the water comes from the north-east, δ = 45°, the edge of the match class. The dam point is placed from the text (about 800 m north-east), not from a plan. No stone or marker at the head is described, so the stone branches stay near-matches.
- **Entry 32 (O-built, T-none).** The Machaerus aqueduct and the ʿAin az-Zara rock-cut outlet match. The ʿAin az-Zara feature is undated.
- **Entry 46.** The Machaerus 24 m reservoir and the row of lower reservoirs match (side entrance).
- **Entry 29.** The Machaerus 24 m reservoir has three of the four attributes (conduit, great, four sides), but north fails: the text puts a second reservoir slightly north of it. The Hesban reservoir also fails north (south shelf).
- **Entry 45.** The Machaerus Hasmonean cistern fails the wadi clause: it is fed by roof and court channels.

## Next

The records that would move this belt are measured, dated plans: the dams, aqueduct head and lower-city reservoirs in Vörös (with the American expedition's survey); the ʿAin ez-Zara installations in Clamer 1997; the pool and channels at ʿIraq al-Amir in Will and Larché 1991.
