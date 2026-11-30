"""Hand-coded literature rows for the north belt of the water inventory (30 November 2026).

Every row codes what the cited pages say; an author's interpretation has label CLAIM and a project inference has
label INFERENCE, with the reason in `notes`. Attribute values follow PLAN.md §5. No text beyond 12-word quotes.
Positions: ('itm', easting, northing, precision_m) or ('oig', easting, northing, precision_m) as printed in the
source, or ('ll', lat, lon, precision_m).

Sources read for these rows:
  AHOS25  read in full from the owner's PDF (open access).
  AMI89S  Fig. 2 and p. 216 read on the page image for these rows; the rest as audited in
          research/measurements/cycle6/sartaba_amit.md.
  ZB17, GP94S  as recorded in research/assessments/sartaba_hydraulic_control/README.md (page images inspected
          there on 2 October 2026); not re-read here.
  ZB19    Zertal & Bar 2019 (Manasseh V): read from the text extraction held in a session folder. The extraction is
          partly damaged, so printed pages are given only where they survive; Appendix D is cited by section and figure.
  HIZ16   Hizmi 2016: read through a text reader from the journal's PDF, not on page images. Each coded fact was
          checked against a short quotation. Check the pages before any use beyond this count.
  ZID14, HAR15, BRO16  HA-ESI reports, read from the owner's PDFs in Drive (verified by the owner).
  LEC     H. Hizmi, lecture "Phasaelis - Herod's last building project", second Western Benjamin conference
          (speaker, title and conference from the Daniel Ventura Family Wiki page that hosts the recording and six
          slide photographs; year not stated there). The excavator reports the first season, directed by him for the
          Staff Officer of Archaeology. Read from a machine transcript (Whisper medium, Hebrew) of 8:20-9:45 and from
          the slide photographs on that page. An oral statement by the excavator, not a publication.
"""

SOURCES = {
    'AHOS25': 'Aharonovich, Hizmi, Orenshtein & Shkolnik 2025, "Revisiting the ʿAujah Aqueducts", ʿAtiqot 119, art. 3 '
              '(printed pp. 21-60; doi 10.70967/2948-040X.2359)',
    'AMI89S': 'D. Amit, "Water supply to the Alexandrion fortress", in Amit, Hirschfeld & Patrich (eds) 1989: 215-221 '
              '(Hebrew; repo extract research/assets/plans/aqueducts1989/amit-sartaba-pp215-221.pdf)',
    'ZB17': 'Zertal & Bar 2017, The Manasseh Hill Country Survey IV, pp. 454-456, 470-471 (as recorded in '
            'research/assessments/sartaba_hydraulic_control/README.md)',
    'ZB19': 'Zertal & Bar 2019, The Manasseh Hill Country Survey V: site 34 Kh. Fusayil (pp. 165-168), site 111 Kh. '
            'el-Beiyudhat, Archelais North-West (pp. 308-309), Appendix D (the Fasael and ʿAujah aqueducts)',
    'HIZ16': 'H. Hizmi 2016, "The Toparchy of Salome ... Archelais, Phasaelis, and Livias", Judea and Samaria '
             'Research Studies 25/2: 137-170',
    'ZID14': 'O. Zidan 2014, "Bet Sheʽan (Northeast)", HA-ESI 126 (permit A-6838; doi 10.69704/jhaesi.116.2004.13697)',
    'HAR15': 'Y. Harʾel 2015, "Bet Sheʾan, Hamadya Farmland", HA-ESI 127 (permit A-6757; doi 10.69704/jhaesi.116.2004.24858)',
    'BRO16': 'H. (E.) Bron 2016, "Bet Sheʾan, Hamadya Farmland", HA-ESI 128 (permit A-6975)',
    'LEC': 'H. Hizmi, lecture on Phasaelis, second Western Benjamin conference (recording and slides on the Daniel '
           'Ventura Family Wiki); transcript 8:20-9:45 and the slide "Phasaelis - the site area"',
    'GP94S': 'Garbrecht & Peleg 1994, Biblical Archaeologist 57.3: 168-169 (as recorded in the same README)',
}

DEFAULT = dict(aggregate='no', count='1', feed='unknown', feed_wadi='unknown', flow_from='unknown', dims='',
               capacity_m3='', shape='unknown', plaster='unknown', entrance='unknown', great='unknown',
               north='unknown', head='unknown', head_marker='', marker_side='', bend='unknown',
               wall_at_outlet='unknown', fissure_east='unknown', solomon='unknown', named_wadi='', qelt='no',
               kidron_feed='unknown', cypros='no', jericho_oasis='no', qumran='no', period_as_given='',
               date_code='undated', excavated='no', label='EVIDENCE', quote='', notes='', group_id='', site_key='',
               pt=None, dest_pt=None)
ROWS = []


def R(rid, src, loc, name, site, typ, **kw):
    r = dict(DEFAULT); r.update(kw)
    r.update(id='LIT-N-' + rid, src=src, locator=loc, name=name, site_key=site, type=typ)
    ROWS.append(r)


SPRING = ('itm', 236740, 651400, 20)        # ʿEin el-ʿAujah, AHOS25 p. 23
INST2 = ('itm', 238187, 650405, 10)         # distribution Installation II, AHOS25 p. 27
ARCHELAIS = ('ll', 31.9608, 35.4640, 500)   # WBADB E233 Kh. el-Beyadat (Archelais)
SARTABA = ('ll', 32.0960, 35.4623, 300)     # WBADB E151 Qarn Sartaba

# ----------------------------------------------------------------------------- ʿAujah system (AHOS25)
R('AUJ-EIN-AQ', 'AHOS25', 'pp. 25-26, 38-39', 'Main ʿAujah aqueduct, spring to Installation II (Qanat el-ʿEin)',
  'aujah', 'aqueduct', pt=SPRING, dest_pt=INST2, head='yes', head_marker='any', marker_side='W', flow_from='W',
  feed='spring', named_wadi='ʿAujah', period_as_given='Hasmonean, developed under Herod', date_code='in_hedged',
  quote='begins at the ʿEin el-ʿAujah spring',
  notes='Head: the spring, on the north bank of the stream; the aqueduct runs west to east on the south bank. '
        'No remains of the original retention system are visible; Porath reconstructs a dam there. Marker coded: a '
        'structure of medium and large stones bounded by two walls about 10 m west of the springhouse, undated '
        '(p. 39). It is not a single great stone. About 1,840 m long.')
R('AUJ-INST2-POOL', 'AHOS25', 'pp. 27-31', 'Installation II, square Pool C (regulating, then distribution pool)',
  'aujah', 'reservoir_pool', pt=INST2, shape='four_sides', dims='3.9 x 3.9 m, 0.9 m deep', plaster='yes',
  feed='aqueduct', period_as_given='Early Roman: Herod to the First Revolt (excavated pottery)', date_code='in',
  excavated='yes', quote='a large stone was installed to regulate the flow',
  notes='Excavated. Phases 1-3 are Early Roman by pottery from Pools B and C and Space E. The aqueduct enters '
        'above a bedrock step in the north-western corner. In Phase 2 the east wall was breached for Channel D '
        '(Qanat el-Manil) and a large stone was set at that exit to regulate the flow. A small pool: "great" not '
        'coded.')
R('AUJ-INST2-CIS', 'AHOS25', 'p. 33', 'Installation II, round cistern F (Phase 4)', 'aujah', 'cistern', pt=INST2,
  shape='not_four_sides', dims='diam. 2.3 m, c. 0.8 m deep', plaster='yes', feed='channel',
  period_as_given='Abbasid sherd; Early Islamic or Ottoman', date_code='out', excavated='yes',
  notes='Built into the Phase 3 stepped base; fed by unplastered channels from the west and north.')
R('AUJ-INST1', 'AHOS25', 'pp. 39-41', 'Installation I, rectangular two-part deceleration installation with a bridge',
  'aujah', 'basin_tank', pt=('itm', 236740, 651400, 600), shape='four_sides', dims='7.5 x 9.5 m', feed='aqueduct',
  date_code='undated',
  notes='About 570 m from the spring. The printed map reference (237233/652232) does not agree with that distance, '
        'so the spring point is used with a precision of 600 m. Three walls on its north side are probably a bridge.')
R('AUJ-MUSA-AQ', 'AHOS25', 'pp. 26, 41-49', 'Qanat Musa (north), Installation II to the Naʿaran springs', 'aujah',
  'aqueduct', pt=INST2, dest_pt=('itm', 238370, 648050, 20), head='yes', head_marker='any;pool', flow_from='N',
  feed='aqueduct', named_wadi='ʿAujah', period_as_given='Hasmonean and Early Roman', date_code='in_hedged',
  quote='Qanat Musa turns south',
  notes='Its head is the distribution pool of Installation II, from which it runs south for about 4.8 km. The '
        'destination point is Culvert VI on its course, used for the bearing only. Bridges III and IV and culverts V '
        'and VI are on this section.')
R('AUJ-MANIL-AQ', 'AHOS25', 'pp. 26, 30-31, 53', 'Qanat el-Manil, Installation II to Archelais', 'aujah', 'aqueduct',
  pt=INST2, dest_pt=ARCHELAIS, head='yes', head_marker='any;stone;pool', flow_from='W', feed='aqueduct',
  named_wadi='ʿAujah', period_as_given='Early Roman (Phase 2 of Installation II); Archelaus', date_code='in',
  excavated='yes', quote='a large stone was installed to regulate the flow',
  notes='Head: the breach in the east wall of Pool C (Channel D, about 1 m wide), excavated. A large stone stood at '
        'this exit point. Its side relative to the head is not stated: it is in the channel mouth. The channel runs '
        'east along Wadi ʿAujah.')
R('AUJ-ARCH-N-AQ', 'AHOS25', 'pp. 52-54', 'Archelais aqueduct on the north bank of Wadi ʿAujah', 'aujah', 'aqueduct',
  pt=('itm', 238529, 650712, 20), dest_pt=ARCHELAIS, flow_from='W', named_wadi='ʿAujah',
  period_as_given='days of Archelaus (Josephus, Ant. 17.339-341)', date_code='in_hedged', label='CLAIM',
  notes='Visible only from the printed point eastward; where it begins is not known. Upper wall rock-cut, lower '
        'wall built.')
R('AUJ-ARCH-POOL', 'AHOS25', 'p. 54, Fig. 34', 'Storage pool south-west of Archelais', 'aujah', 'reservoir_pool',
  pt=ARCHELAIS, date_code='undated',
  notes='Named and photographed; no dimensions read. Placed at the Archelais point with a precision of 500 m.')
R('AUJ-CULV5-DAMS', 'AHOS25', 'p. 46', 'Two walls damming the wadi west of Culvert V', 'aujah', 'dam',
  pt=('itm', 238023, 649221, 20), count='2', named_wadi='Taiybat el-Ism (tributary)', date_code='undated',
  notes='About 3,700 m from the spring. With rock shelters on the north bank they form one group of remains.')

# ----------------------------------------------------------------------------- Sartaba / Alexandrion
R('SAR-AQ', 'AMI89S', 'pp. 216-217, Fig. 2', 'Sartaba runoff aqueduct: Ras Kuneitra loop, saddle crossing, fortress',
  'sartaba', 'aqueduct', pt=SARTABA, head='yes', flow_from='W', feed='runoff', feed_wadi='no',
  period_as_given='Hasmonean embankment, Herodian siphon (author, tentative)', date_code='in_hedged',
  notes='A channel encircles the Ras Kuneitra plateau, west of the fortress, and collects its runoff (about 400 '
        'dunams; loop about 5 km). Its highest and farthest point (A on Fig. 2) is at the west end. It crosses the '
        'saddle on an embankment (187 m) and later a siphon (192 m, 60 x 80 cm) and reaches the cisterns on the '
        'north side of the fortress hill. No marker at the head is described. Zertal & Bar 2017 give about 250 m '
        'and 60 x 60 cm for the siphon; not reconciled.')
R('SAR-POOL-N', 'AMI89S', 'p. 220, Fig. 2', 'Sartaba open rectangular pool by northern cistern 4', 'sartaba',
  'reservoir_pool', pt=SARTABA, shape='four_sides', dims='about 20 m of one long side preserved', north='yes',
  feed='channel', date_code='undated', label='CLAIM',
  notes='North coded from Fig. 2: the pool symbol is at point D by cisterns 1-4, on the north side of the fortress '
        'hill, where the aqueduct arrives. Feed is the author\'s interpretation: a first collecting basin for the '
        'Ras Kuneitra runoff before the cisterns. Not dated by a contact.')
R('SAR-CIS', 'AMI89S', 'p. 216, Fig. 2', 'Sartaba cisterns on the slopes of the fortress (15)', 'sartaba', 'cistern',
  pt=SARTABA, aggregate='yes', count='15', feed='channel', feed_wadi='no', plaster='yes',
  period_as_given='Hasmonean to Herodian (fortress)', date_code='in_hedged',
  notes='Fed by the runoff aqueduct, not by a wadi. Fig. 2 numbers 14 around the hill: 1-4 north, 5-8 east, 9-14 '
        'south. Garbrecht & Peleg 1994 give the storage volume in their table.')
R('SAR-EXP', 'ZB17', 'p. 455, Fig. 325', 'Sartaba 20 x 7 m divided expansion beside the west part of the siphon',
  'sartaba', 'reservoir_pool', pt=SARTABA, shape='four_sides', dims='20 x 7 m, divided by an inner wall',
  date_code='undated', label='CLAIM',
  notes='The survey leaves its function open: a pool or a structure. Survey sherds nearby are Hellenistic and Early '
        'Roman; they do not date it.')
R('SAR-EAST-POOL', 'ZB17', 'p. 471', 'Sartaba small pool and cistern on the east side of the fortress', 'sartaba',
  'reservoir_pool', pt=SARTABA, period_as_given='Hasmonean, Herodian and first century CE (excavation summary)',
  date_code='in_hedged', excavated='yes',
  notes='From the summary of the Tsafrir-Magen excavations, which are not published in full. Not tied to the '
        'saddle siphon.')

# ----------------------------------------------------------------------------- Fasael springs, reservoir, Phasaelis
FAS_SPRINGS = ('oig', 188300, 162000, 100)   # ZB19 site list, site 183 Fasael Springs
FAS_POOL = ('oig', 190700, 161400, 100)      # ZB19 site list, site 171 Fasael Pool
PHASAELIS = ('ll', 32.0284, 35.4420, 500)    # WBADB E200 Kh. Faṣayil

R('FAS-AQ', 'ZB19', 'App. D §1.3, Figs 4.1-4.3, 4.9-4.11, 4.17; site 34 §B',
  'Ancient stone aqueduct from the Fasael Springs to the reservoir and to Phasaelis', 'fasael', 'aqueduct',
  pt=FAS_SPRINGS, dest_pt=FAS_POOL, head='yes', flow_from='W', feed='spring', named_wadi='Fasael',
  date_code='undated',
  notes='Fig. 4.1 plans the springs and the inlet; the ancient aqueduct starts about 60 m east of the join of the '
        'modern concrete ducts and runs east on the south bank of Nahal Fasael, about 2.5 km and 40 m down to the '
        'reservoir. At least two stone aqueducts run side by side; their order is not known. It continues to the '
        'western part of the city centre of Phasaelis. No marker at the head is described. Not dated: survey sherds '
        'only.')
R('FAS-RES', 'ZB19', 'App. D §1.6, Figs 4.15-4.16B; site 171', 'Fasael reservoir at the foot of Tell esh-Sheikh Diyab',
  'fasael', 'reservoir_pool', pt=FAS_POOL, shape='four_sides', great='yes', feed='aqueduct', plaster='yes',
  dims='N and S sides 43.75 m, W 41.75 m, E 42 m; walls 2.5 m', capacity_m3='6800 (at 5 m depth)',
  named_wadi='Fasael', date_code='undated',
  notes='Fed by the aqueduct from the Fasael Springs, which lies on its south side: the order from south to north is '
        'aqueduct, reservoir, tell, Nahal Fasael. Great: Hizmi 2016 p. 158 calls it a large cistern (45 x 45 m, 7-8 m '
        'deep, about 15,000 cu m) connected to the Fasael springs. A staircase descends on the west side; one exit '
        'of about 80 x 80 cm. Date not investigated: the authors say the proposed dates are not founded on fact, and '
        'suggest an Iron Age origin as a hypothesis. Not called northern. INFERENCE, not coded: Hizmi\'s lecture slide '
        '"Phasaelis - the site area" marks a separate "pool" north to north-north-west of the site, beyond a modern '
        'camp, between the site and the Fasael springs; it is probably this reservoir. It is a separate site about '
        '2 km away, so "northern" (of its own site complex) stays open.')
R('PHA-N-RES', 'HIZ16', 'pp. 151-152, Fig. 11', 'Phasaelis Area N, large rectangular cistern', 'phasaelis',
  'reservoir_pool', pt=PHASAELIS, shape='four_sides', great='yes', north='yes', plaster='yes',
  dims='30 x 41 m, 9 m deep; walls about 2.8 m', period_as_given='Second Temple period', date_code='in_hedged',
  excavated='yes', quote='a large rectangular cistern was found',
  notes='North: qualitative evidence from the excavator. Hizmi 2016 p. 151 puts Area N north-east of the site, '
        'and his lecture slide "Phasaelis - the site area" points "pool and miqveh" into the north-eastern part of the '
        'outlined site. Feed left open by owner decision: a 1 m wide aqueduct passes along the outer side of the east '
        'wall, but the text describes no inlet, and Fig. 11 is a view from above, not a plan that shows a connection. '
        'An eight-step stairway is in the north-eastern corner. Dated with two other structures to the Second Temple '
        'period; the evidence for the cistern itself is not given. First-season report: Hizmi 2012, in the Hebrew '
        'volume In the Highlands\' Depth II (Ariel), a separate report; its abstract gives 30 x 41 m and 7 m deep '
        '(owner\'s reading; the report itself is not held). The 2016 paper cites it and gives 9 m. A lecture recording (LEC, 8:40-9:20) describes '
        'the same pool as about 40 m a side, 6-7 m deep and plastered, with an aqueduct running along and around its '
        'east side and plaster marks on the steps; the speaker (Hizmi, the excavator) calls its capacity very large. '
        'His slide "Phasaelis - the site area" (north arrow, air photograph) points the label "pool and miqveh" to the '
        'north-eastern part of the outlined site, which agrees with "Area N, north-east of the site". The same slide '
        'marks an "aqueduct or wall" north-west of the site, not joined to the pool. No inlet is described or drawn, '
        'so the conduit stays open. The lecture dimensions differ from the article (30 x 41 m, 9 m).')

# ----------------------------------------------------------------------------- Archelais (Kh. el-Beiyudat)
R('ARCH-POOL-C', 'HIZ16', 'p. 144', 'Archelais, plastered sunk pool near the tower ("temple" in the text)', 'archelais',
  'reservoir_pool', pt=ARCHELAIS, feed='channel', plaster='yes', period_as_given='plaster typical of the Herodian period',
  date_code='in_hedged', excavated='yes', quote='filled by a conduit on its northwestern side',
  notes='The conduit enters on the north-west side; the overflow drains east to the fields; two steps by the east '
        'wall. No dimensions. This is not the storage pool south-west of Archelais (LIT-N-AUJ-ARCH-POOL): that one '
        'is outside the site.')
R('ARCH-RIDGE-AQ', 'ZB19', 'p. 309 (Archelais North-West); site 111 §C', 'Principal aqueduct along the et-Tulul ridge, west of Archelais',
  'archelais', 'aqueduct', pt=ARCHELAIS, feed='aqueduct', named_wadi='ʿAujah', period_as_given='Herodian (Archelaus)',
  date_code='in_hedged', label='CLAIM',
  notes='The line lies north-south at the foot of the ridge. That is its orientation, not its flow: the water comes '
        'from ʿEin el-ʿAujah to the south-west, so flow direction is not coded. Hizmi 2016 p. 146: about 1.5 m wide '
        'and 0.6 m deep, plastered, visible for 1.2 km, with two branches to the site. It is the end of the system '
        'of LIT-N-AUJ-MANIL-AQ and LIT-N-AUJ-ARCH-N-AQ. No head here. About 120 m west of and above it is a 40 x 40 m '
        'courtyard with one especially large boulder; a link to the aqueduct is "probable, but is not certain".')
R('ARCH-CIS', 'HIZ16', 'p. 146', 'Archelais, two cisterns at the ends of the aqueduct branches', 'archelais', 'cistern',
  pt=ARCHELAIS, aggregate='yes', count='2', feed='channel', feed_wadi='no', date_code='in_hedged',
  notes='One near the tower of hewn stone, one near the road station north of the site. Fed by spring water from '
        'ʿEin el-ʿAujah, not by a wadi.')

# ----------------------------------------------------------------------------- Beth Shean, north-east of Scythopolis
# Map references are New Israel Grid short form (ITM / 10): 24873-903/71254-87 = ITM 248730-249030 / 712540-712870.
R('BSH-PIPE', 'HAR15', 'Area A, Figs 3-7; with ZID14 Area B, Figs 6-9', 'Terra-cotta pipeline north-east of Scythopolis '
  '(Harʾel Area A and Zidan Area B, probably one installation)', 'bet_shean_ne', 'aqueduct',
  pt=('itm', 248880, 712700, 200), head='unknown', flow_from='unknown', feed='unknown',
  dims='pipe sections 0.28 m long, 0.23 m outer diameter, in a brick-lined plastered channel 0.5 x 0.35 m',
  period_as_given='Byzantine (authors); HAR15: installed by the 5th c. CE at the latest', date_code='undated',
  excavated='yes', label='CLAIM', quote='The source of the water that fed the channel is not known',
  notes='HAR15 Area A: a horizontal pipe running north-east, its male connectors facing north-east, and at its south-'
        'west end a vertical pipe that fed a lost inspection compartment; water flowed from there north-east. ZID14 '
        'Area B, about 100 m to the south-west: the same pipe type (0.28 m sections, 0.23 m diameter, bricks and '
        'pinkish-orange plaster), on a north-east to south-west line, sloping gently north-east. HAR15 judges the two '
        'to be one installation (owner concurs). Source unknown: Nahal Harod to the south, or one of the city\'s '
        'aqueducts (HAR15); a nearby spring or a city aqueduct (ZID14). Date: the 4th-5th c. CE sherds lie above the '
        'pipe, so they give a latest date, not a construction date; the window is not excluded by stratified '
        'evidence, so date_code is undated. Flow: the excavated section carried water north-east (HAR15: the flow '
        'through that section). The direction from the system\'s source is open, because the source is not '
        'identified, so flow_from is not coded.')
R('BSH-INSP', 'ZID14', 'Area A, Figs 2-4', 'Inspection and cleaning compartment L19 over channel L24, north-east of Scythopolis',
  'bet_shean_ne', 'basin_tank', pt=('itm', 248890, 712750, 100), shape='not_four_sides', plaster='yes',
  feed='channel', dims='three U-shaped walls 0.6 m wide, 1.5 m high; channel 0.7 m wide, covered with basalt slabs',
  period_as_given='construction date not determinable; used until the Early Islamic period', date_code='undated',
  excavated='yes', quote='It is impossible to date its construction',
  notes='Kept separate from the pipeline (owner decision). Basalt ashlars with grey hydraulic plaster, built west of '
        'a travertine outcrop; the channel below runs roughly east-west on travertine bedrock. Fill: Intermediate '
        'Bronze Age and Early Islamic jars and an Umayyad fals (697-750 CE), which date its use, not its building.')
