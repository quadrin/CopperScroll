"""Entry 47 (X 8–11): the basin in the valley, a black stone beside its spring.

Sources: text/translation_en.json X 8–11; text/readings.json e47-basin, e47-valley, e47-west-or-spring, e47-cups;
tables/landmark_lexicon_index.csv (yam_basin, mayan, gay, tseriah, even, petah, gay_ikh);
research/phases/phase1_summary.md; research/logs/findings_log.md F1.24.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "lib"))
import schematic as S  # noqa: E402

P = S.P
c, L = S.page("47", "the basin in the valley, beside its spring", "X 8–11",
              "Schematic plan. The text gives no direction, so the orientation is arbitrary. "
              "One arrangement the text allows; not a reconstruction of any real site.")
mx, my, mw, mh = L["main"]


def black_stone(c, x, y, w, h):
    c.rect(x - w / 2, y - h / 2, w, h, fill="#1f1b18", stroke="#000000", width=1, rx=2)


# ---------------- main panel ----------------
ix, iy, iw, ih = S.panel(
    c, mx, my, mw, mh, "Project text: a black stone beside the spring",
    ["The shown text has בצדו המעינו, “beside its(?) spring”, an alternative that Puech lists (2015 p. 88).",
     "It gives no direction and no underground chamber. How the spring and the basin join is not said."],
    "Project text · spring, no direction", "counted")

px0, py0, pw, ph = ix + 10, iy + 6, 450, ih - 12
c.rect(px0, py0, pw, ph, fill="url(#rockfill)", fill_opacity=0.5, stroke=P["border"], width=0.8)
c.text(px0 + 12, py0 + 22, "PLAN", 12, P["ink"], 700)

# the valley: a broad floor with its bed (course drawn N-S for convenience)
c.path(f"M{px0 + 150},{py0 + 1} C{px0 + 120},{py0 + 200} {px0 + 110},{py0 + 380} {px0 + 140},{py0 + ph - 1} "
       f"L{px0 + 330},{py0 + ph - 1} C{px0 + 360},{py0 + 380} {px0 + 350},{py0 + 200} {px0 + 320},{py0 + 1} Z",
       fill="#efe6d6", stroke="#c2ae8a", width=1)
S.wadi(c, [(px0 + 236, py0 + 2), (px0 + 228, py0 + 160), (px0 + 236, py0 + 330), (px0 + 230, py0 + ph - 2)])
S.label(c, px0 + 344, py0 + 470, ["valley of […]", "גי ◦◦◦", "name not read"], "#7d6a4a", 12, 700)

# basin in the valley, with the spring that feeds it
bcx, bcy, bw, bh = px0 + 262, py0 + 290, 130, 90
spx, spy = px0 + 190, py0 + 180
c.line(spx + 6, spy + 10, bcx - bw / 2 + 14, bcy - bh / 2, P["water_d"], 1.6, dash="4 3")
S.pool(c, bcx, bcy, bw, bh)
S.spring(c, spx, spy, 10)
S.label(c, bcx + 10, bcy + bh / 2 + 18, ["basin · ים", "size not given"], P["water_d"], 12, 700, anchor="middle")
S.label(c, spx + 26, spy - 22, ["spring · מעין", "link to basin not stated"], P["water_d"], 12, 700)

# black stone beside the spring, the entrance, the deposit
stx, sty = spx - 40, spy + 6
black_stone(c, stx, sty, 9, 30)
S.deposit(c, stx - 22, sty, size=6)
S.leader(c, stx - 28, sty + 8, px0 + 76, sty + 74, P["red_d"])
S.label(c, px0 + 18, sty + 90, ["300 talents of gold,", "twenty cups"], P["red_d"], 11.5, 700)
S.leader(c, stx, sty - 16, px0 + 96, sty - 70, P["ink"])
S.label(c, px0 + 18, sty - 96, ["black-stone marker", "entrance relation varies"], P["ink"], 11.5, 700)
c.text(px0 + pw - 12, py0 + ph - 12, "Not to scale; no direction is given.", 10.5, P["muted"], anchor="end")

# detail inset: the two cubits
dx0, dy0, dw0, dh0 = px0 + pw + 20, py0, iw - pw - 40, 330
c.rect(dx0, dy0, dw0, dh0, fill=P["paper"], stroke=P["border"], width=0.8)
c.text(dx0 + 12, dy0 + 22, "DETAIL · the two cubits", 12, P["ink"], 700)
c.text(dx0 + 12, dy0 + 38, "axis illustrative, not surveyed", 10.5, P["muted"], italic=True)
cub = 55                                     # px per cubit in the detail
sy_mid = dy0 + 170
ex = dx0 + 220
black_stone(c, ex - 2 * cub, sy_mid, 18, 30)
c.rect(ex - 7, sy_mid - 20, 14, 40, fill=P["paper"], stroke=P["grave_d"], width=1, dash="3 3")
c.text(ex + 14, sy_mid + 4, "entrance", 11, P["grave_d"], 600)
S.dim(c, ex - 2 * cub, sy_mid + 40, ex, sy_mid + 40, "2 cubits: distance", P["ink"])
S.label(c, dx0 + 12, dy0 + 84, ["stone → entrance: one Lefkovits branch", "stone dimensions are unknown"], P["ink"], 11.5, 700)
S.label(c, dx0 + 12, sy_mid + 82, ["Alternative: two cubits to the", "stone / entrance; origin unknown."], P["muted"], 10.5)
S.label(c, dx0 + 12, dy0 + dh0 - 14, ["What the entrance leads to is not said."], P["muted"], 10.5)

ny = dy0 + dh0 + 26
c.text(dx0, ny, "Reading the words", 12.5, P["ink"], 700)
ny = c.wrap(dx0, ny + 20, "ים here is a basin or pool, not “sea” or “west” as at IX 7 (lexicon: medium).", 46, 11.5)
ny = c.wrap(dx0, ny + 6, "On the metal the end of the line fits ינו, as in “its spring”. No roof is seen for the ב of “western”. "
            "“Its” is doubtful: the word would have both an article and a pronoun.", 46, 11.5)
c.wrap(dx0, ny + 6, "Lefkovits p. 345 gives two offset alternatives. Puech 2015 pp. 85, 89–90 leaves the measuring origin "
       "unspecified. Neither fixes stone length.", 46, 11.5)

# ---------------- side panels ----------------
sx, sy, sw, sh = L["side"]
gap = 10
ph1, phw, ph2 = 210, 170, 215
ph3 = sh - ph1 - phw - ph2 - 3 * gap

# V1: Puech's spring and chamber
ix, iy, iw, ih = S.panel(c, sx, sy, sw, ph1, "Puech: the underground chamber near its spring",
                         ["Puech 2006 and 2015 (pp. 85, 88): בצריח מעינו. The spring fits the metal;",
                          "the chamber does not: its last letter has the ה form."],
                         "Alternative reading · not the text shown", "neutral")
spx, spy = ix + 70, iy + ih / 2 - 6
S.spring(c, spx, spy, 9)
c.text(spx, spy + 34, "spring · מעין", 11, P["water_d"], 600, anchor="middle")
chx, chy, chw, chh = ix + 150, iy + 12, 130, 88
c.rect(chx, chy, chw, chh, fill="#efe6d6", stroke=P["grave_d"], width=1.5, dash="5 3")
c.text(chx + chw / 2, chy + 18, "chamber", 11, P["grave_d"], 600, anchor="middle")
c.text(chx + chw / 2, chy + 32, "(underground)", 10.5, P["grave_d"], anchor="middle")
black_stone(c, chx, chy + chh / 2 + 8, 8, 26)
S.deposit(c, chx + 40, chy + chh / 2 + 18, size=5)
c.line(spx + 22, spy, chx - 8, chy + chh / 2 + 8, P["water_d"], 1, dash="3 3")
S.label(c, chx + chw + 14, chy + 30, ["black stone at", "its entrance", "(one choice)"], P["ink"], 11.5)

# V1b: the west side
ix, iy, iw, ih = S.panel(c, sx, sy + ph1 + gap, sw, phw, "Milik, Lefkovits: on its west side",
                         ["The text shown until 27 December 2026: בצדו המערבי.", "Poorly supported on the metal."],
                         "Alternative reading · not the text shown", "neutral")
wx, wy = ix + 200, iy + ih / 2
S.quarters(c, wx, wy, 44, highlight={"W": "ochre"}, ring=False)
S.pool(c, wx, wy, 50, 32)
black_stone(c, wx - 31, wy, 6, 18)
S.label(c, ix + 8, wy - 2, ["black stone on the", "WEST side of the basin"], P["ochre_d"], 11.5)
S.north_arrow(c, ix + iw - 40, wy)

# V2: the valley's name
ix, iy, iw, ih = S.panel(c, sx, sy + ph1 + phw + 2 * gap, sw, ph2, "The valley's name: the setting, not the plan",
                         ["Not read in the text shown. Of its three signs, the second is too narrow for ר."],
                         "Changes the setting only", "neutral")
yy = iy + 12
for who, what in (("Wolters, Abegg", "Valley of Zered · גי זרד (shown until 27 Dec 2026)"),
                  ("Puech 2006, 2015", "valley of Job, south-east of Jerusalem"),
                  ("Milik 1962 Addenda", "Vale of Job = Bîr Ayyûb · גי איך for איב"),
                  ("Milik 1956–57", "Gihon · גיחן"),
                  ("Milik 1960", "name left open"),
                  ("Lefkovits 2000", "Pure Valley")):
    c.text(ix + 8, yy, who, 11.5, P["ink"], 700)
    c.text(ix + 150, yy, what, 11.5, P["sub"])
    yy += 17

# V3: cups
ix, iy, iw, ih = S.panel(c, sx, sy + ph1 + phw + ph2 + 3 * gap, sw, ph3, "Twenty cups or ten?",
                         None, None)
c.wrap(ix + 8, iy + 14, "Puech 20, Lefkovits 10; the facsimile drawings themselves show 10 or 20. "
       "The text shown has twenty · עסרין.", 70, 11.5)

# ---------------- footer ----------------
S.footer(c, L["footer_y"], [
    ("Text (X 8–11)", "“In the basin of the valley of […], beside its(?) spring, a black stone, two cubits; "
     "that is the entrance: three hundred talents of gold, and twenty cups.”"),
    ("What the plan assumes", "A basin in the valley floor with a spring beside it; the stone by the spring marks the entrance "
     "and the deposit lies just behind it. Basin size, direction and what the entrance leads to are not given."),
    ("Project placement", "Possible only, low: Bir Ayyub (En-Rogel), Kidron–Hinnom junction, on the “Vale of Job” "
     "readings. The atlas names no individual feature."),
    ("What the records show", "No phase-5 assessment or feature-constraint row is recorded for this entry. The atlas "
     "keeps Bir Ayyub for comparison only (Phase 3 site index)."),
])
print(c.save(S.out_path("47")))
