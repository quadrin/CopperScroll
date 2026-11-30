"""Hand-coded literature rows for the north belt of the water inventory (30 November 2026).

Every row codes what the cited pages say; an author's interpretation has label CLAIM and a project inference has
label INFERENCE, with the reason in `notes`. Attribute values follow PLAN.md §5. No text beyond 12-word quotes.
Positions: ('itm', easting, northing, precision_m) as printed in the source, or ('ll', lat, lon, precision_m).

Sources read for these rows:
  AHOS25  read in full from the owner's PDF (open access).
  AMI89S  Fig. 2 and p. 216 read on the page image for these rows; the rest as audited in
          research/measurements/cycle6/sartaba_amit.md.
  ZB17, GP94S  as recorded in research/assessments/sartaba_hydraulic_control/README.md (page images inspected
          there on 2 October 2026); not re-read here.
Not yet read for this belt: Faṣayil (Phasaelis) and the Beth Shean valley systems. See the README.
"""

SOURCES = {
    'AHOS25': 'Aharonovich, Hizmi, Orenshtein & Shkolnik 2025, "Revisiting the ʿAujah Aqueducts", ʿAtiqot 119, art. 3 '
              '(printed pp. 21-60; doi 10.70967/2948-040X.2359)',
    'AMI89S': 'D. Amit, "Water supply to the Alexandrion fortress", in Amit, Hirschfeld & Patrich (eds) 1989: 215-221 '
              '(Hebrew; repo extract research/assets/plans/aqueducts1989/amit-sartaba-pp215-221.pdf)',
    'ZB17': 'Zertal & Bar 2017, The Manasseh Hill Country Survey IV, pp. 454-456, 470-471 (as recorded in '
            'research/assessments/sartaba_hydraulic_control/README.md)',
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
