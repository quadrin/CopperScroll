# Koḥlit rarity, Stage 2: geometry-only re-run under the amendment of 30 November 2026

Run on 30 November 2026 with `../match_a1.py`, the hash-pinned `WBADB_data1.xlsx` and `nigro_geom.json`. Exploratory. No registered result changes; `../results/` and `../addendum_s4/results/` stay as the frozen record.

`nigro_geom.json` holds the grid points of the 83 catalogue entries of Nigro, Sala and Taha 2011 (ROSAPAT 07) that give coordinates, converted as `build_packets.parse_nigro` does. The PDF used is the owner's copy; its SHA-256 (982b9b4c…) differs from the frozen copy (0c7fefdf…). The check below shows that the catalogue points agree.

## Check of the rebuilt geometry (`frozen_rule/`)

The frozen quadrant rule on the rebuilt geometry reproduces the stored addendum results exactly: all 499 units, all five variants, with and without Nigro.

## Result under the three direction classes (`a1/`)

Primary variant with Nigro, 499 units: C1 21 MATCH; C2 60 MATCH; C3s 38 MATCH and no FAIL; branch B 5 MATCH.

The counts hardly move, and the reason is in the rule itself: the amendment's MATCH class (0–45 degrees) is the old quadrant. The amendment changes what can FAIL, and it makes the quadrant-edge words (NE, NW, SE) count as a match. Three units change against the frozen rule:

- S676 Kh. ʿAṭuf: C3s FAIL to UNKNOWN.
- E96 Balata (Shechem): C2 UNKNOWN to MATCH.
- S1845 Rammun: C1 UNKNOWN to MATCH.

## Raw distance and angle (`a1/features.csv`)

3,871 positioned features, each with its bearing, its angle from the named direction (delta) and its distance in metres. Classes of the features that have a bearing:

| | in quadrant, within 1 km | in quadrant, beyond 1 km | side quadrant | opposite |
|---|---|---|---|---|
| pools (east) | 40 | 67 | 191 | 108 |
| pits (north) | 141 | 413 | 1,084 | 444 |
| graves (north) | 100 | 201 | 541 | 240 |

Beyond 1 km and in a side quadrant are UNKNOWN under the amendment, not FAIL. The table lets a reader tell a feature at 1.1 km from one at 2 km.

## Tell es-Sultan (E334), from the catalogue points

C1 MATCH and C3s MATCH, as in the stored result; C2 UNKNOWN. North of the tell the catalogue gives a Roman burial cave at Kh. el-Mafjar (cat. 53: 935 m, 39 degrees from north) and Roman rock-cut tombs (cat. 96: 1,350 m, 2 degrees). The Roman cistern of cat. 90 is at 1,662 m and 44 degrees: in the north quadrant, beyond the 1 km limit. The kokhim cemetery of cat. 61 is at 628 m in a side quadrant (96 degrees).
