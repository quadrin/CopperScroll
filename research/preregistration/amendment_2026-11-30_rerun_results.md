# Re-runs under the amendment of 30 November 2026

Run on 30 November 2026. Each lane has a new script `score_a1.py` beside its frozen `score.py`, and a new folder `a1_2026-11-30/` for the output. The frozen scripts and their stored tables are not changed. These are exploratory counts. They identify nothing and change no registered outcome.

What changed in every lane: no place clause and no region gate; editors' placements and raw distances are descriptive columns; a date never fails a row; directions use the three classes of the amendment.

A limit that the scripts cannot remove: each inventory was collected inside a box or polygon that was drawn around the editors' places. Removing the gate from the score does not add records from outside that area.

## Water lane (`research/regional/water_systems/a1_2026-11-30/`)

1,489 installations (duplicates removed), 8,156 scored rows.

| Entry | Place-free clauses | MATCH | FAIL | UNKNOWN |
|---|---|---|---|---|
| 21 | head recorded + marker on the north side (any marker) | 1 | 2 | 293 |
| 21 | head recorded + water comes from the north | 2 | 4 | 290 |
| 21 | head + a stone on the north side | 0 | 0 | 296 |
| 22 | reservoir named Solomon's + fissure to the east within 1 km | 0 | 0 | 280 |
| 29 | reservoir: fed by a conduit, great, northern, four sides | 0 | 53 | 227 |
| 32 | built outlet with a wall recorded | 7 | 0 | 306 |
| 32 | spring with a wall recorded | 3 | 0 | 60 |
| 42 | waterfall near a conduit bend (1 km) | 3 | 0 | 3 |
| 45 | cistern fed by channels from a wadi | 5 | 8 | 650 |
| 45 | the same, plastered | 2 | 8 | 653 |
| 46 | reservoir with an entrance recorded | 28 | 0 | 252 |

- Entry 21. The one aqueduct with a recorded head and a marker on its north side is ʿEin Qelt (ASI 109/4/16; the marker is a pool, not a stone; dated in the window). The two with water from the north are the two records of the Naʿaran aqueduct. No head has a stone recorded on any side. The Qumran aqueduct (Ilan–Amit record) has its marker on the south side: FAIL for the north-side branch.
- Entry 29. No reservoir has all four attributes. Eight have three of four. Seven lack only "northern": Bir el-Qaṭṭar, Wadi el-ʿEidharawi, Solomon's lower pool, Qumran L71, Chariton's great reservoir, the Lower Herodium great pool and Birket Musa. One lacks only the conduit: Kh. Umm el-ʿAmad.
- Entry 22. Seven near rows: five reservoirs named Solomon's with no fissure recorded (el-Khadr, the three Solomon's Pools, Birket el-Hamra) and two with a fissure to the east but no Solomon name (ʿEin Fawwar spring pool; the basin below the waterfall in Wadi Qumran).
- Entry 32. Ten outlets or springs have a wall recorded. Four are in the Qelt model (Wadi Qelt 3; Netzer's outlets on the Prat) or near it; six are not: ʿEin el-Hanniya, Kh. Khureitun spring, the Naḥal Qidron outlet and Mar Saba (S), ʿEin el-Ghuweir, the Birket el-ʿArrub outlet and the collecting installation near the upper pool.
- Entry 45. The channel-fed cisterns with a wadi feed are at Doq (two records), Hyrcania (two records) and El-ʿEizariya north-west.
- Entry 46. Without Beth ha-Kerem the only clause is "an entrance is recorded", which 28 reservoirs meet. The entry does not discriminate without its place name.
- 40 installations are dated outside the window by a literature source (`date_out_literature.csv`). They are not failed; they need a check by hand for a stratified date.

## Columbaria lane (`research/regional/columbaria/a1_2026-11-30/`)

179 columbaria. Entry 38 has no clause in this lane other than "a columbarium", so every row is equal for it without the Netophah gate.

Entry 44 (fort or tower, two storeys, way down from above): 3 MATCH, all at Masada (two square towers and the round tower; dated in the window). With three storeys: 0. With "in the southern part of its site": 0; the two square Masada towers are in another named part of the site. The nearest other row is Ḥ. Qazra (fort, way down from above, southern part; storeys not recorded).

## Hoard match (`research/agent_review_2026-10-07/wave1/T02_hoard_match/a1_2026-11-30/`)

Leader proximity removed: S_a1 = L + C + K + P + D, with the distance to the nearest atlas candidate as a descriptive column. 3,843 pairs. The top pair is still the Qumran Cave 1 scroll jars with entry 25 (7; frozen 9). The next three (6) had R 0 in the frozen score: the Murabbaʿat Cave II hoard with entries 30 and 57, and the Cave of Letters bronze cache with entry 56. Four frozen top pairs at 7 (H36, H40, H41 with entries 37 and 56; H39 with entries 8 and 12) fall out of the top group: their rank came from the region component. The location-permutation null test does not apply without R.

## Koḥlit rarity: not re-run

`stage2/match.py` needs the unit packets (built by `build_packets.py` from the WBADB database and source PDFs). The packets are not in the repository. 3,806 of the 4,170 coded features take their bearing and distance from a packet reference, so the three direction classes cannot be applied without them. Of the 18 features that carry their own bearing, 8 or 9 are in a side quadrant for east or north.

## Composite screen

The joint-entry composite screen and its leader centres are in a session folder outside the repository. Not re-run.
