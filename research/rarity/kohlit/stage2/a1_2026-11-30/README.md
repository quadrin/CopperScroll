# Koḥlit rarity, Stage 2: geometry-only re-run under the amendment of 30 November 2026

Run on 30 November 2026 with `../match_a1.py` and the hash-pinned `WBADB_data1.xlsx`. The Nigro 2011 catalogue was not available, so a feature placed by a Nigro entry has no position here. Exploratory. No registered result changes; `../results/` and `../addendum_s4/results/` stay as the frozen record.

## Check of the rebuilt geometry (`frozen_rule/`)

The frozen quadrant rule on the rebuilt geometry reproduces the stored addendum results for 498 of 499 units in the "without Nigro" variant. The one difference is S2589 (C1: stored MATCH, here UNKNOWN); the cause is not found. In the "with Nigro" variant two more units differ, as expected without the catalogue: E334 Tell es-Sultan (C3s) and S2811 (C2).

## Result under the three direction classes (`a1/`)

Primary variant, 499 units: C1 20 MATCH; C2 59 MATCH; C3s 37 MATCH and no FAIL.

The counts hardly move, and the reason is in the rule itself: the amendment's MATCH class (0–45 degrees) is the old quadrant. The amendment changes what can FAIL, and it makes the quadrant-edge words (NE, NW, SE) count as a match. Three units change against the frozen rule on the same geometry:

- S676 Kh. ʿAṭuf: C3s FAIL to UNKNOWN.
- E96 Balata (Shechem): C2 UNKNOWN to MATCH.
- S1845 Rammun: C1 UNKNOWN to MATCH.

## Raw distance and angle (`a1/features.csv`)

3,727 positioned features, each with its bearing, its angle from the named direction (delta) and its distance in metres. Classes of the features that have a bearing:

| | in quadrant, within 1 km | in quadrant, beyond 1 km | side quadrant | opposite |
|---|---|---|---|---|
| pools (east) | 37 | 63 | 176 | 95 |
| pits (north) | 135 | 408 | 1,063 | 440 |
| graves (north) | 85 | 189 | 532 | 235 |

Beyond 1 km and in a side quadrant are UNKNOWN under the amendment, not FAIL. The table lets a reader tell a feature at 1.1 km from one at 2 km.
