# Addendum 1 to PREDICTIONS_v1 (5 December 2026)

Written 5 December 2026 (UTC), after the freeze of `PREDICTIONS_v1.md` (00:41:07Z, SHA-256 `8dbf71aea23afec1e0f93292c5afe9dfc0986f2632353cde6f4bde39e133dfdb` in `FREEZE.txt`). The frozen file is not edited. Its original numbers stand as written. This addendum only changes which predictions count in the primary score. Approved by Alex on 5 December 2026.

## What was missed at freeze time

P09–P11 name Zissu 2001, *Mehkarei Yehuda ve-Shomron* (MYS) 10 pp. 119–136 (Hebrew). That article is not held. But the project already held the English twin of the same study before the freeze. It was catalogued and read on 12 November 2026: Zissu, B. 2001, "Kaḥelet" at ʿEin Samiya, *Palestine Exploration Quarterly* 133: 145–158 (catalogue row "Zissu 2001 – PEQ 133 pp 145-158 (Ein Samiya, Kochlit).pdf"). That paper was not consulted when P09–P11 were written.

On the page, the PEQ paper shows the following:

- **Fig. 2** (after Finkelstein 1990 fig. 1; 500 m scale; no north arrow, with "to Shechem" at the top) marks "ancient graveyard" clusters with no period. One cluster is about 250 m **NE** of Kh. Samiya. Others are 0.7–1.2 km **N**, around Dhahr Mirzbâneh (Lapp's MB I cemeteries). Further clusters lie S/SW, SE and SSE.
- **p. 155 and Fig. 4** summarise Baramki's 1942 file ATQ/895. Tomb 1 is an Early Roman kokh tomb with 9 kokhim and an entrance in the east wall. Tomb 2 has arcosolia. Neither tomb is placed on a map.
- No pool or cistern at Kh. Samiya is dated by finds or by a construction phase.

## Effect on each prediction

**P09: contaminated. Excluded from the primary out-of-sample Brier score.** The basis of P09 says the tombs lie "S, SE and W" of Kh. Samiya (2014 survey). A source held at freeze time already put graveyards N and NE of the site. So P09's p (0.125) was not built from all held data, and its outcome is no longer an unseen test. When MYS 10 arrives, P09 is still resolved by its own rule and recorded. It is reported only in a separate "contaminated" line, and it is not counted in the primary mean or in the calibration bins.

**P10 and P11: held-English-twin caveat. Still open for Hebrew MYS 10.** The English PEQ paper has no dated water installation (P10) and no map of individual tomb positions (P11). If MYS 10 is a close translation of the PEQ paper, both will resolve 0, and that outcome was partly predictable from held material. P10 and P11 stay in the primary score, and they are resolved only on MYS 10. When they are reported, add a flag that a held twin of the source existed at freeze time. If MYS 10 differs from the PEQ paper on either point (a dated installation, or a tomb map), note that difference beside the result.

**The PEQ paper resolves nothing.** None of P09–P11 is scored on Zissu 2001 PEQ 133, which is an already-held English version and not the source named. A second copy of the PEQ paper arrived on Drive on 5 December 2026 (file `1CT-dZQ4CVHPBIGw527GwUOnjh_jBSEi2`). It is a duplicate and is not catalogued.

## Process lesson

Before a prediction is frozen on an unheld source, search the catalogue for held translations, summaries or twin papers of that source, and state in the Basis column what the held version shows.

## Record added alongside

Baramki 1942, file ATQ/895 (Kh. Samiya Tombs 1–2), is added to `research/assessments/kohlit_chain/chain.json` as record `REC-BARAMKI-1942-ATQ895` on link `MARJAMA-3-pit-north` (archive order, not requested). It would place the tombs.
