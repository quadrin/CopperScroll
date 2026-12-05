# Pre-registered predictions v1 (Sprint 1)

Written 5 December 2026 (UTC), after the Sprint 1 detection and look-elsewhere runs and before any source below has arrived. Frozen in `FREEZE.txt` (SHA-256 and UTC time). Do not edit. Corrections go in a dated addendum file, and the original numbers are scored.

**Scoring.** Each prediction resolves to 1 (yes) or 0 (no) by its rule, or "void" if the source is obtained but does not address it (void is recorded, not scored). Brier score = (p − outcome)². Report the mean over resolved predictions and, beside it, the mean Brier score of the reference-class baseline (column "base").

**Where the numbers come from.** Each p is a reference-class frequency from held data (named), or 0.5 marked *uninformed*, or a stated judgement marked *J*. No prediction is a probability that an entry is at a place.

| # | Source | Proposition (resolves yes if…) | p | base | Basis |
|---|---|---|---|---|---|
| P01 | Dagan 1992, printed *Map of Lakhish (98)*, site 157 | The volume prints a plan, section or photograph of the site 157 cave | 0.06 | 0.06 | ASI cave records citing a figure or plan: 160 of 2,870 (0.056) |
| P02 | same | The printed text states the facing of at least one opening of the site 157 cave | 0.05 | 0.12 | The 2013 online card (same text) states none; base = ASI cave records with a facing coded, 347 of 2,870 (J: the online text is the printed text, so lowered) |
| P03 | same | Given a figure or facing statement (else void): at least one opening faces the north sector (NW, N or NE) | 0.26 | 0.26 | Facing stated in ASI cave records: north sector 33 of 128 |
| P04 | same | Given a figure (else void): both openings face the east sector (NE, E or SE) and one of them is the northern one, i.e. the full E25 clause set | 0.18 | 0.18 | East sector 45 of 128 (0.35) × 0.5 (uninformed for the northern member) |
| P05 | Reich 2013, *Miqwaot* | Among corridor baths with a double or divided entrance and a readable facing on Reich's plans (needs at least 8 such baths, else void), the east-sector share is above 0.25 by a one-sided exact binomial test at 0.05 | 0.10 | 0.05 | Null rate 0.05 under uniform facing; J: doubled for downslope facings on the desert-edge slopes |
| P06 | Reich 2013 | Same set: the east-sector share (point estimate) is 0.25 or more | 0.50 | 0.50 | uninformed |
| P07 | Reich 2013 | Reich's catalogue has at least 35 corridor baths with a double entrance or a divided stair | 0.50 | 0.50 | uninformed (Adler lists 54 DE-or-divided, y+partly, in corridor; Reich may count differently) |
| P08 | Reich 2013 or Reich 1990 | Ḥorvat Geres has a bath whose two openings face east | 0.35 | 0.35 | East-sector share of stated facings, ASI caves, 45 of 128 (no held miqveh facing distribution large enough) |
| P09 | Zissu 2001, *MYS* 10 pp. 119–136 | The article's map or text places at least one burial cave in the north sector (NW, N or NE) of the Kh. Samiya pool/cistern or settlement | 0.125 | 0.25 | The 2014 survey (session note on Kh. Marjama/Samiya) puts the ~30 tombs S, SE and W: Jeffreys (0 + 0.5)/(3 + 1); base = uniform direction |
| P10 | same | The article dates at least one water installation (pool or cistern) at Kh. Samiya to the window by finds or a construction phase (not by site occupation alone) | 0.26 | 0.17 | HA-ESI features dated in window by the report, 23 of 89; base = ASI cistern records window-dated, 644 of 3,867 |
| P11 | same | The article gives a map with individual tomb positions (not only "tombs S, SE and W") | 0.50 | 0.50 | uninformed |
| P12 | Corbo 1989, *Herodion I* pp. 29–30 | The pages name Allegro, the Copper Scroll or a treasure search as the cause of the 1964–66 digging | 0.50 | 0.50 | uninformed (Herodium I p. 17 and Foerster say so; Corbo may not) |
| P13 | same | The pages, or a plan they cite, locate the illicit digging precisely enough to put it on a plan (wall or locus numbers, or a drawn outline) | 0.50 | 0.50 | uninformed |
| P14 | same | The pages state a depth or a level reached by that digging | 0.25 | 0.50 | J: unrecorded digging rarely gets a depth in a later report |
| P15 | Amit 1994, *MYS* 3 pp. 157–189 | Amit describes at least 5 Hebron-hills baths with a closed chamber entered by two openings | 0.60 | 0.50 | J: Ben-Shlomo 2017 (pp. 54, 58) says "many" |
| P16 | Hamilton 1935 | Hamilton dates installation W (Gobat cisterns) to the window by stratified finds | 0.26 | 0.17 | HA-ESI features dated in window, 23 of 89; base as P10 |
| P17 | Avni & Zissu 1999 or 2016 | The semicircular gallery tomb (Tombs of the Prophets) is dated as cut before 70 CE | 0.44 | 0.27 | Region A tomb units with a strict window date, 197 of 444; base = ASI tomb records window-dated, 985 of 3,628 |
| P18 | Conder 1875 | Conder's own text gives a find or construction evidence (not only an architectural opinion) for dating the Mount Zion baths 63 BCE–70 CE | 0.50 | 0.50 | uninformed |

**Calibration check.** Once 10 or more predictions have resolved, compare the mean Brier score with the baseline column and plot p against the observed frequency in bins of 0–0.2, 0.2–0.5 and 0.5–1. A framework whose predictions do no better than the baseline column adds nothing over the base rates it was built from.
