# Public Atlas review, register v102

The location decisions in `register-v102.json` name each of the 28 reviewed place IDs, its display status, rationale and source record in the pinned baseline. An unresolved crossing lacks a geographic fix. Withheld records have an editorial disclosure decision. Regional records use a tenth-degree display grid. A public site anchor identifies the established complex. These are independent of candidate scores.

## Source boundaries

The 17 November 2026 extent audit intersected 34 historical anchor points with the Villages to Empires v1.2 source index. The current display cells must never be used to recompute that historical result. The 19 November screen tagged descriptions drawn from 210 distinct ASI survey IDs. A record can bear on multiple entries. Neither operation establishes site identity, excavation date or negative field coverage. The source hashes and aggregate counts are retained in the register crosswalk.

The nomination submitted by the Palestinian delegation describes the conservation and documented Hellenistic and Roman phases of the Jericho palace complex. The restored anchor represents the complex. E29 retains its weak assessment. The early-phase view uses Trümper 2018, fig. 20, after Netzer 2001, plan 17. Tell es-Sultan is a separate managed park, and the palace model must never stand in for it. [Palace nomination](https://whc.unesco.org/en/tentativelists/6947/) · [Tell es-Sultan park](https://whc.unesco.org/en/list/1687/)

## Review of the 16 plan records

| Plan IDs | Public assessment |
|---|---|
| qumran-settlement | Settlement view from Magen and Peleg 2018, fig. 9. E20–23 only. Nearby cave comparisons receive no model. |
| siloam-receiver | E49. Receiving basin based on Greenhut and Mazor 2020, plan 1. |
| bethesda-pools | E55. Duprez 1970, pl. II, Gibson 2011, and Pierre and Rousée 1981. The reconstruction is conditional on the selected phase. |
| gerizim-precinct | E57. Precinct based on Magen 2008. Applies only to the summit candidate. |
| jericho-early | E29. Early palace phase as cited above. |
| jericho-late, jericho-ac | Related records depict a different phase and a separate excavation area. Keep them out of the selected E29 view. |
| qumran-ilan, qumran-reeder | Survey plans document different observations. Their correspondence and field footprint remain uncertain. |
| gerizim-swp-context | Historical survey sheet supplies regional context only. |
| doq-waterworks, hyrcania-waterworks | Infrastructure plans concern individual exposed features. The public locator does not license a feature model. |
| abu-saraj-iv17, kidron-bene-hezir | The plans depict vulnerable cave or burial structures. No public view. |
| east-gate-warren, temple-great-sea | Historic plans concern subsurface features. Public landmarks do not establish a safe model of the candidate feature. |

Other entries and places have no approved entry–plan pair. The protected source inventory remains separate. The Parks Authority identifies Qumran, Mount Gerizim and Bet She’an as visitor sites. There is no matching Bet She’an plan among these 16. [Parks Authority visitor inventory](https://en.parks.org.il/%D7%94%D7%96%D7%9E%D7%A0%D7%95%D7%AA-%D7%9C%D7%90%D7%AA%D7%A8%D7%99%D7%9D/)

## Reviewable public output

From `atlas/`, `python3 -B scripts/build-public-atlas.py` writes the reviewed interactive map, register and five cited models with local-frame rotation and still views to `dist-public/`. An empty or previously reviewed directory may be supplied with `--out`. Serve only that directory. The interactive map can also open offline. Model payloads contain material IDs and local voxel faces, without geographic origins or source annotations. The full research app, its historical layer files, the repository root and the historical `atlas-site/` distribution contain material outside the public review. The public Pages build produces a detached artifact and does not rewrite either historical entry point.

## Source inventory

`map-cave-inventory.csv` records source family, pinned file, row or object locator, disposition, evidence basis, and any supported Atlas entry and place IDs. CSV locators are one-based data-row ordinals excluding the header. Entry tags can denote a screening scope. A source row, cluster, repeated publication and excavation are different counting units. The interactive inventory publishes selected identifiers and disposition metadata; the source-discovery list is represented by blob fingerprints.

The inventory generator reads the public baseline at the recorded SHA and accepts only the exact v102 register hash. It checks explicit catalogue joins against the baseline place IDs. Its discovery pass looks at tracked filenames and cartographic and survey terms in public Markdown, text and CSV documents. Identical Git blobs are flagged as copies. Other filename or text hits remain review leads. A matching register paragraph can also contribute a named reference to a series or adopted cave; the line numbers resolve against the verified original. References to a series do not establish sheet identity.

The published B01 summary counts 226 extracted positions; the public grid extraction has 230 rows including flagged or incomplete records. Those denominators must remain separate. The 151 IAA raw rows recur in the 151-row comparison file. Neither 302 observations nor 151 new scroll candidates follow. Possible duplicates and overlapping source versions remain explicit. The 18 source-sheet envelopes come from the selected ASI Jerusalem table, which includes comparison sheets outside Jerusalem. The source-introduction reading is displayed with each sheet; the broader ASI sheet catalogue is available in the inventory.

Open evidence needs include original plate images or reliable control points for the 13 undigitized historical catalogue numbers, survey numbering and concordance evidence for the 135 unmatched IAA objects, full descriptions and phase evidence for competing cave reports, an original survey form for the el-Masiya comparison, source coverage outside the selected tomb sectors, and publication-level provenance for named caves. For cartography, original sheets and marginalia must resolve edition, sheet bounds, date and reuse conditions. Referenced but unavailable originals, ambiguous acronyms, maps embedded in unindexed documents, and purely graphical labels cannot be settled by a tree or text search. No private library or external protected service is required to open the public artifact.
