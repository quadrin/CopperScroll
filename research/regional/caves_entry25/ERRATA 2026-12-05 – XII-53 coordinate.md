# Erratum 2026-12-05: coordinate of cave XII/53 (Cave 53)

Approved by Alex, 5 Dec 2026, 21:44 UTC. Edit log B513.

**`caves.csv` is not edited.** It is pinned in `analysis/likelihood/LIKELIHOOD_PLAN_v1.md` §1 (sha256 16ab5e3437f317fc…). It also belongs to the October freeze of this lane. Any later run should apply `coordinate_errata_2026-12-05.csv` on top of `caves.csv`. Runs under the frozen plans keep the old values.

## Change
- **Old:** the printed OIG grid 19125/12725 (ITM 241249.6/627251.8). The row already flagged it `coord_ok = no`, because the leading "191" is a misprint for "193".
- **New:** ITM 243182/627162, at −293 m. This is the ICRC survey point (Davidovich & Ullman 2017), published in Freikman, Gutfeld & Ovadia 2020, *JIPS* 50: 93–103:
  - p. 93 gives "Cave 53/XII (243182/627162, NIG)".
  - Fig. 3, p. 94 gives "243182/627162 (ITM), 293 m BSL".
- Converted with pyproj (EPSG:2039 to EPSG:28193 and EPSG:4326):
  - OIG 193182/127160
  - 31.736813 N, 35.454808 E
- **Check:** Cohen & Israel's grid read as 19325/12725 lies about 110 m from the new point. The new point is about 1.93 km east of the old stored one.

## What this settles
- **Identity.** Cave 53 of the 2017 excavation is XII/53. That gives the "proposed XII/53 crosswalk" in README line 9 a published basis.
- **What it does not settle.** Whether the mouth pillar W2 is built or natural stays open (B512).

## Effect
- No rating, status or atlas point changes. XII/53 is not an atlas place.
- The row's facing, opening and pillar codes do not depend on the coordinate.
- The scores stay as frozen, because the in-region test was already passed "by description".

Source: `gs://copper-scroll-cog-1030/pdf/Freikman-Gutfeld-and-Ovadia-2020-A-Stamp-Seal-from-Cave-53-n-4de45e87/` pp. 93–94.
