# Erratum 2026-12-26: point of HAESI-26493 (Khirbat Mazin)

Approved by Alex, 26 Dec 2026, 00:15 UTC. Edit log B550.

**The tables are not edited.** `merged_2026-10-11/` and `merged_2026-10-12/` pin the SHA-256 of `phase2_2026-10-10/reports.csv`, and the caves, columbaria, tombs and water views pin both `report_groups.csv` files. Any later run should apply `point_errata_2026-12-26.csv` on top of these three files:
- `phase2_2026-10-10/reports.csv`
- `merged_2026-10-11/report_groups.csv` (latitude and longitude only)
- `merged_2026-10-12/report_groups.csv` (latitude and longitude only)

## Change
- **Old:** ITM 242030/621054, the printed map reference (31.68175 N, 35.44251 E). It falls inside the main hall.
- **New:** ITM 242056/621058 (31.68179 N, 35.44279 E; old grid about 192056/121056). This is the centre of the slipway, about 26 m east.
- **Check:** two readings agree within 4 m: 242055/621057 on the grid of Fig. 1, and 242057/621060 on the GeoMOLG 2023 orthophoto. Fig. 1 misprints the middle easting as 243050; it should be 242050.

The printed map reference stays in `map_ref_as_given`.

## Effect
- The report has no coded feature rows, so no count, score or rating changes.
- It stays in zone Z3 and in the 2–5 km band from ʿEin Feshkha (3.776 km before, 3.765 km after).
- It is not a place on the published atlas map.
- The Khirbet Mazin row of the HEXAGON checklist (idx2069; 31.6819 N, 35.4429 E) is a separate, rounded point and is not changed.

Source: Traubman 2024, "Khirbat Mazin", HA-ESI 136, report 26493, Figs. 1–2, `gs://copper-scroll-cog-1030/hadashot/pdf/en/vol-136/26493_khirbat-mazin.pdf`; `gs://copper-scroll-cog-1030/open-sources/geomolg/b44ext-2026-11-22/kh_mazin_2023_50cm.tif`; reading note of 8 December 2026, "Traubman 2024 Khirbat Mazin read in full on page images".
