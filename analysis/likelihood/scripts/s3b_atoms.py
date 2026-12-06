"""Frozen synonym map, LIKELIHOOD_PLAN_v3b §3.2, implemented literally."""
import re, os
AMEND1 = os.environ.get("AMEND1", "1") == "1"
FEATURES = ['cave', 'tomb', 'cistern', 'pool', 'spring', 'spring_tunnel']  # kokhim and miqveh: not coded (plan)
QUALS = ['pillar', 'porch', 'two_openings', 'facing', 'monumental', 'twin_pool', 'spring_mouth']
def W(p): return r"\b(?:" + p + r")(?:s|es|'s|s')?\b"
def near(a, b, n):  # a within n words of b (either order)
    g = r"(?:\W+\w+){0,%d}\W+" % n
    return r"(?:\b(?:%s)\b%s\b(?:%s)\b|\b(?:%s)\b%s\b(?:%s)\b)" % (a, g, b, b, g, a)
WATER = r"waters?"
R = {
 'cave': [W(r"cave|cavern|den|grotto"), (near(r"vaults?|chambers?|rooms?", r"under\s+ground|underground|subterranean", 4) if AMEND1 else r"(?!x)x"), r"\bholes?\s+in\s+the\s+rocks?\b", r"\bhollow\s+of\s+the\s+rock\b", near(r"chambers?|rooms?", r"hewn|cut|rock|rocks", 4)],
 'tomb': [W(r"tomb|sepulchre|sepulcher|sepulture|grave" + (r"|burial|pyramid" if AMEND1 else "")), (r"\b(?:buried|bury|burial)\b" if AMEND1 else r"(?!x)x"), r"\bburying-places?\b", r"\bburial[ -]places?\b", r"\bplaces?\s+of\s+burial\b", W(r"mausoleum"), r"\bmonuments?\s+(?:\w+\s+){0,2}of\s+[A-Z][a-z]+"],
 'cistern': [W(r"cistern|pit") if not AMEND1 else W(r"cistern|pit"), (W(r"well") if not AMEND1 else r"\bwells\b|\bwell\s+of\b|\b(?:a|an|the|this|that|his|her|their|its|one|two|three|four|five|six|seven|eight|nine|ten|deep|great|old|dry)\s+well\b"), r"\breceptacles?\s+for\s+water\b", near(r"receptacles?", r"water|waters|rain", 6)],
 'pool': [W(r"pool|fish-pool|pond|reservoir"), near(r"basins?", WATER, 6), r"\bpools?\s+of\s+water\b"],
 'spring': [W(r"spring|fountain|fountain-head|spring-head"), near(r"source|sources", r"water|waters|river|rivers|brook|brooks", 6)],
 'spring_tunnel': [near(r"(?:subterranean|underground)\s+passages?|mines?|cavity|cavities", r"water|waters|fountain|fountains|spring|springs", 6)],
 'pillar': [W(r"pillar|column")],
 'porch': [W(r"porch|portico|cloister|colonnade|piazza|stoa"), r"\brows?\s+of\s+(?:pillars|columns)\b"],
 'two_openings': [near(r"two", r"entrances?|entry|mouths?|doors?|gates?|openings?|passages?", 3)],
 'facing': [r"\b(?:north|south|east|west)(?:ern|ward|wards)?\b"],
 'monumental': [W(r"monument|memorial|pyramid"), r"\bsepulchral\s+monuments?\b"],
 'twin_pool': [near(r"two", r"pools?|reservoirs?|fish-pools?", 3)],
 'spring_mouth': [near(r"mouths?|heads?", r"springs?|fountains?", 4), r"\bfountain-heads?\b", r"\bspring-heads?\b"],
}
SEASON = re.compile(r"\bspring\b(?:\W+\w+){0,3}?\W+\b(?:season|winter|summer|time)\b|\b(?:season|winter|summer|time)\b(?:\W+\w+){0,3}?\W+\bspring\b", re.I)
PITCH = re.compile(r"\bpitch(?:ed|es|ing)?\b", re.I)
def code(ctx):
    """Returns (feature atom or None, set of qualifier atoms, dict atom->first position)."""
    pos = {}
    for a, pats in R.items():
        for p in pats:
            for m in re.finditer(p, ctx, re.I if a != 'tomb' else 0) if a == 'tomb' else re.finditer(p, ctx, re.I):
                if a == 'spring':
                    span = ctx[max(0, m.start() - 40): m.end() + 40]
                    if re.match(r'(?i)spring\b', m.group(0)) and SEASON.search(span): continue
                pos[a] = min(pos.get(a, 10**9), m.start()); break
    # tomb pattern needs case-insensitive words but case-sensitive personal name in the monument clause
    for p in R['tomb'][:-1]:
        m = re.search(p, ctx, re.I)
        if m: pos['tomb'] = min(pos.get('tomb', 10**9), m.start())
    feats = sorted([a for a in FEATURES if a in pos], key=lambda a: pos[a])
    f = feats[0] if feats else None
    q = {a for a in QUALS if a in pos}
    return f, q, pos
