import csv,sys,re
raw=[x for x in csv.DictReader(open(sys.argv[1])) if not x['dup_of']]
CONTENT_DUP={'Plasters from Jewish ritual':'Bonnie et al 2025 – Plasters from Jewish ritual purification baths.pdf (catalogue, read P1)',
 'Horvat Maskana':'Osband and Shivtiel 2024 – Horvat Maskana (catalogue, read Y)',
 'MIDDLE BRONZE AGE JERUSALEM':'Regev et al 2021 – Middle Bronze Age Jerusalem (catalogue, read C)',
 'Nahal Qidron (12-03-2023)':'Toledano et al. 2026 – Naḥal Qidron (HA-ESI 138) (catalogue, read F1)'}
# rank, period, relevance, entries, note
M={
'Purpose of the Ritual Baths in the Tombs':(1,'in-window','candidate entry','E27; E25 (comparandum)','Read in full. Two rock-cut miqvaʾot at the entrance; Bath B has a double entrance and a rock-cut pillar that is both support and divider; 7.95 × 8.4 m, 3.6 m deep. Dating is historical/architectural (Helena d. 50s CE), not stratified. Names a second large double-entrance bath beside a road and tombs on Shemuel Hanavi St (Zissu 1994, ESI 14:144) that is not in Adler 2011 Table 1.'),
'En Qobi in the Jerusalem Highlands':(2,'mixed (ER + later)','candidate entry','E41 (Milik Qobʿeh reading)','Read in part. First field report on the site Milik and Avi-Yonah tied to IX 10. Spring tunnel + reservoir "apparently" Early Roman (no stratified date); refuge cave 1st–2nd c. CE; LHell/ER sherds at H. Tasit and Kh. Qobi; ER rock-cut tombs. Zissu: the Second Temple settlement of Quba has not been found.'),
'wooden beams at Herodium':(3,'in-window','candidate entry','E39, E42–E45 (Tekoa–Herodium sector)','Read in part. 24 14C dates on 11 beams. Phase 1b building A2063 on the NE slope, buried by the artificial mound: felling 100–90 to 70 BCE (68%), i.e. pre-Herodian (Jannaeus). Phase 3c beam 10 BCE–66 CE. Felling dates are TPQ for construction.'),
'Traces of Conflict':(4,'in-window','09 base-rate + desert entries','E16, E29, E35; base-rate hiding/refuge','Unread. Survey of 63–37 BCE material: hoards, Antigonus coins, hiding complexes, refuge caves, siege works. Directly on the window; may give dated refuge-cave and hoard lists for desert entries.'),
'Radiocarbon dating and microarchaeology untangle':(5,'in-window','candidate entry','E59 (W Wall drain cisterns), E12–E14','Unread. Stratified 14C under Wilson\'s Arch: arch begun by Herod, enlarged under the procurators; theatre-like structure Hadrianic. Gives absolute dates for features beside the Western Wall drain area.'),
'Monumental Building Pro':(6,'in-window','candidate entry','E49, E51','Unread. Cornerstone (popular) version of the Siloam–Temple Mount stepped street dated by coins to the procurators (Pilate). The primary article (Szanton et al. 2019, Tel Aviv 46) is not held.'),
'Legal Ostraca from Herodium':(7,'in-window','candidate entry','E39, E42–E45; scroll language','Read in part. Two Hebrew legal (sale) ostraca, one on a floor of the First Revolt (66–71 CE). Documentary Hebrew from the window at a candidate site; check terms against the scroll\'s vocabulary.'),
'BEIT ʿATAB':(8,'mixed','09 base-rate','base-rate: refuge caves / hiding','Unread. 104 m natural karst cave adapted for refuge; kokhim tomb shows late Second Temple settlement; Iron Age to Ottoman. Out of the Jerusalem–Jericho corridor (Jerusalem Hills W).'),
'Khuwweikha':(9,'in-window + later','09 base-rate','base-rate: hiding complexes (Galilee)','Unread. Two hiding complexes; 53% of rims Early Roman (mid-1st c. BCE–mid-1st c. CE). Code under CODING_PLAN_v1 + A1.'),
'FINAL DWELLING':(10,'out-of-window (Hellenistic)','09 base-rate','base-rate: tombs (columned porch check)','Unread. Maresha (Hellenistic) funerary architecture, 60 pp. Use only to test whether any columned-porch tomb exists outside Jerusalem (Hachlili 2005 base-rate found none).'),
'Tomb of the Shroud':(11,'in-window','candidate entry (weak)','E52–E54 (Silwan/Hinnom tombs)','Unread. 1st-c. CE Akeldama tomb, plaster-sealed loculus, >20 ossuaries; aDNA paper, little architecture.'),
'calcite-alabaster bathtubs by':(12,'in-window','candidate entry (weak)','E29 (Jericho palaces), E39','Unread. Provenance of Herod\'s bathtubs (Jericho, Herodium, Cypros, Masada). Finds-level only.'),
'Cassius Dios figures':(13,'post-window (132–136 CE)','09 base-rate','base-rate context','Unread. Bar Kokhba demography; context for refuge caves after 135 CE.'),
'Kiriath-jearim from the Ptolemaic':(14,'mixed','09 base-rate','none direct','Unread. Settlement history to Bar Kokhba at a hill site outside the corridor.'),
'Camp of the Legion X':(15,'post-window','noise for entries; negative coverage','E03, E51 (post-70 overprint)','Unread. Post-70 Jerusalem; useful only for what Legion X work overprinted.'),
'Underground Rock-Cut Shrine near Amatsya':(16,'out-of-window (Persian–Hellenistic)','09 base-rate','base-rate: pillared underground hall','Unread. Pillared rock-cut hall; out of window and corridor.'),
'Wilsons Arch Innovat':(17,'in-window','candidate entry (weak)','E12–E14, E59','Unread. Popular (Cornerstone) version of rank 5.'),
'Khirbat Khuwweikha':None,
}
out=[]
for x in raw:
    t=x['title']; m=None
    for k,v in M.items():
        if v and k.lower() in t.lower(): m=v
    cd=next((v for k,v in CONTENT_DUP.items() if k.lower() in t.lower()),'')
    inw=int(x['inwindow_hits']); bk=int(x['barkokhba_hits']); o=max(int(x[k]) for k in ['prehist_hits','iron_hits','late_hits','helle_hits'])
    if m: rank,period,rel,ent,note=m
    else:
        rank=''
        period='in-window' if inw>=8 and inw>=o/2 else ('mixed' if inw>=3 else ('post-window (Bar Kokhba)' if bk>=5 else 'out-of-window'))
        feat=re.search(r'hiding complex|refuge cave|ritual bath|miqv|tomb|cistern',x['features'])
        ent=''
        rel='09 base-rate' if any(k in t for k in ('Horbat Huqoq','siege system of Masada')) else 'noise'
        note='auto-tagged from full text (keyword counts); not read'
    if cd: rel='duplicate of held item'; note=f'Same article already held: {cd}. '+note; rank=''
    out.append(dict(rank=rank,scholar=x['scholar'],author_in_filename=x['author'],year=x['year'],title=t,pages=x['pages'],period=period,relevance=rel,entries=ent,note=note,
      inwindow_hits=inw,barkokhba_hits=bk,prehist_hits=x['prehist_hits'],iron_hits=x['iron_hits'],hellenistic_hits=x['helle_hits'],late_hits=x['late_hits'],place_hits=x['places'],feature_hits=x['features'],md5=x['md5'],bucket_path=x['path']))
out.sort(key=lambda r:(r['rank']=='' , int(r['rank']) if r['rank'] else 0, {'candidate entry':0,'09 base-rate':1,'duplicate of held item':2,'noise':3}.get(r['relevance'],1), -r['inwindow_hits']))
w=csv.DictWriter(open(sys.argv[2],'w'),fieldnames=list(out[0].keys())); w.writeheader(); w.writerows(out)
from collections import Counter
print(len(out),Counter(r['relevance'] for r in out),Counter(r['period'] for r in out))
for r in out:
  if not r['rank'] and r['relevance']!='noise': print(r['relevance'][:12],r['period'][:10],r['inwindow_hits'],'|',r['title'][:80])
