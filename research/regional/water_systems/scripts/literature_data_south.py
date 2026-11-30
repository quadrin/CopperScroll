"""Hand-coded literature rows for the south belt of the water inventory (30 November 2026): ʿEin Gedi and Masada.

Same conventions as literature_data_north.py. Labels: EVIDENCE (the source states it), CLAIM (an author's
interpretation or a secondary report), INFERENCE (project reasoning, reason in `notes`).

Sources read for these rows:
  MAZ64, MAZ67  Mazar & Dunayevsky, the ʿEin Gedi preliminary reports in IEJ, read in full from the owner's PDFs.
  MAG19   Magness 2019, read from the owner's PDF (ch. 3 text on the Masada water system and its notes 10-12). A
          synthesis: it reports Netzer 1991, Ben-Tor 2009 and Eshel 2009, which are not held. Rows from it are CLAIM.
  GP94S   Garbrecht & Peleg 1994, summary table p. 169, as transcribed in registration/garbrecht_peleg1994_extracted.md.
Not held: the Masada final reports (Yadin; Netzer 1991, Masada III) and Hirschfeld 2007 / Stern 2007 on ʿEin Gedi.
The ASI map of ʿEin Gedi (147) is in the survey rows and records the oasis pools and aqueducts one by one.
"""

SOURCES = {
    'MAZ64': 'B. Mazar & I. Dunayevsky 1964, "En-Gedi: third season of excavations", IEJ 14: 121-130',
    'MAZ67': 'B. Mazar & I. Dunayevsky 1967, "En-Gedi: fourth and fifth seasons of excavations", IEJ 17: 133-143',
    'MAG19': 'J. Magness 2019, Masada: From Jewish Revolt to Modern Myth (Princeton), ch. 3 pp. 67-69 (index pages) '
             'and nn. 10-12; reports Netzer 1991a, Ben-Tor 2009 and Eshel 2009',
    'GP94S': 'Garbrecht & Peleg 1994, Biblical Archaeologist 57.3, table p. 169 (repo extraction '
             'registration/garbrecht_peleg1994_extracted.md)',
}

DEFAULT = dict(aggregate='no', count='1', feed='unknown', feed_wadi='unknown', flow_from='unknown', dims='',
               capacity_m3='', shape='unknown', plaster='unknown', entrance='unknown', great='unknown',
               north='unknown', head='unknown', head_marker='', marker_side='', bend='unknown',
               wall_at_outlet='unknown', fissure_east='unknown', solomon='unknown', named_wadi='', qelt='no',
               kidron_feed='no', cypros='no', jericho_oasis='no', qumran='no', period_as_given='',
               date_code='undated', excavated='no', label='EVIDENCE', quote='', notes='', group_id='', site_key='',
               pt=None, dest_pt=None)
ROWS = []


def R(rid, src, loc, name, site, typ, **kw):
    r = dict(DEFAULT); r.update(kw)
    r.update(id='LIT-S-' + rid, src=src, locator=loc, name=name, site_key=site, type=typ)
    ROWS.append(r)


MASADA = ('ll', 31.3156, 35.3536, 400)          # summit; the cisterns lie on its slopes
MASADA_NW = ('ll', 31.3180, 35.3500, 300)       # INFERENCE: below the northern palace, north-west slope
MASADA_S = ('ll', 31.3110, 35.3540, 200)        # INFERENCE: near the southern tip of the summit
EG_BATH = ('ll', 31.463679, 35.394790, 50)      # ASI 147/302 "A Roman period bathhouse"

# ----------------------------------------------------------------------------- Masada
R('MAS-AQ', 'GP94S', 'p. 169 table; MAG19 ch. 3 text and n. 11', 'Masada, two aqueducts diverting flood water from two wadis',
  'masada', 'aqueduct', pt=MASADA_NW, aggregate='yes', count='2', feed='wadi_diversion', feed_wadi='yes',
  flow_from='W', dims='about 350 m and 200 m (GP94)', period_as_given='Herodian', date_code='in_hedged', label='CLAIM',
  notes='GP94: diversion from two wadis, conveyance canals of about 350 m and 200 m, lift about 40 m and 80 m. MAG19: '
        'the aqueducts brought flash-flood water from the riverbeds on the cliffs opposite (west) of Masada, ran at '
        'the level of the cisterns and were buried by the Roman assault ramp. The diversion points (heads) are not '
        'described in the sources read, so head is unknown. The wadis are not named in them.')
R('MAS-CIS-NW', 'MAG19', 'ch. 3 text; n. 12 (Ben-Tor 2009: 68-72)', 'Masada, two rows of large cisterns on the north-west slope',
  'masada', 'cistern', pt=MASADA_NW, aggregate='yes', count='12', great='yes', feed='aqueduct', feed_wadi='yes',
  capacity_m3='about 36,000 (Ben-Tor); GP94: 12 cisterns, about 38,500', period_as_given='Herodian',
  date_code='in_hedged', label='CLAIM',
  notes='Below the northern palace, in two rows one above the other; the upper row reached through the "Water Gate", '
        'the lower by a path round the north end. Fed by the two wadi aqueducts (MAS-AQ). Count: GP94 gives 12; MAG19 '
        'says at least fourteen large cisterns at Masada in all. Plaster not stated for these in the pages read. '
        'Position: north-west of the summit, the northernmost storage of the complex (INFERENCE from the text).')
R('MAS-CIS-S', 'MAG19', 'ch. 3 text, fig. 26; n. 12 (Ben-Tor 2009)', 'Masada, large rock-cut cistern near the southern tip',
  'masada', 'cistern', pt=MASADA_S, great='yes', plaster='yes', feed='channel', feed_wadi='no',
  capacity_m3='about 2,500 (Ben-Tor)', entrance='yes', date_code='undated', label='CLAIM',
  notes='Hewn in hard limestone; a narrow, steeply descending staircase on one side; thick plaster on the stairs, '
        'walls and floor. Too high to be filled by the aqueducts: plastered channels led rainwater to the summit '
        'cisterns, and most water was carried up (MAG19). Date not stated in the pages read.')
R('MAS-CIS-E', 'MAG19', 'ch. 3 text', 'Masada, cisterns on the eastern and south-eastern sides and on the summit',
  'masada', 'cistern', pt=MASADA, aggregate='yes', feed='channel', feed_wadi='no', date_code='undated', label='CLAIM',
  notes='One is by the top of the Snake Path. Filled by plastered rainwater channels and by hand, not by an aqueduct. '
        'Count and dimensions not stated.')
R('MAS-POOL-625', 'MAG19', 'ch. 3 text, fig. 25; n. 10 (Netzer 1991a: 329-334)', 'Masada, stepped plastered pool L625 in a quarry, south of the western palace',
  'masada', 'reservoir_pool', pt=MASADA, great='yes', plaster='yes', entrance='yes',
  period_as_given='Herod or the First Revolt (debated)', date_code='in_hedged', label='CLAIM',
  notes='Large, wide and deep; stepped; enclosed by walls with square niches. Function debated: swimming pool or '
        'miqveh. Both proposed dates fall in the window. Dimensions and feed not stated in the pages read.')
R('MAS-POOL-711', 'MAG19', 'ch. 3 text; n. 10 (Netzer 1991a: 482-483)', 'Masada, large swimming pool L711 near the southern tip',
  'masada', 'reservoir_pool', pt=MASADA_S, great='yes', period_as_given='Herod', date_code='in_hedged', label='CLAIM',
  notes='Compared by MAG19 with the swimming pools of the Jericho and Herodium palaces. Dimensions and feed not '
        'stated in the pages read.')

# ----------------------------------------------------------------------------- ʿEin Gedi
R('EG-BATH-POOL', 'MAZ67', 'pp. 142-143', 'ʿEin Gedi Roman bath, square plastered pool 19 of the frigidarium',
  'ein_gedi', 'reservoir_pool', pt=EG_BATH, shape='four_sides', plaster='yes', entrance='yes', dims='0.80 m deep',
  period_as_given='between 70 CE and the Bar Kokhba revolt (coins from Titus to 117/8 CE)', date_code='in',
  excavated='yes', quote='square plastered pool (19) forms an integral part of the frigidarium',
  notes='Two steps lead down from a wide opening into the pool, which a paved strip 1.50 m wide surrounds. The bath, '
        'about 40 m long and 5 m wide, is dated by six coins in a reused door frame (Titus to Ascalon 117/8 CE, '
        'MAZ64 pp. 128-129). Inside the extended window (to 135 CE). A bath pool: "great" not coded. Placed at the '
        'ASI point of the Roman bathhouse (147/302).')
R('EG-MIQVEH', 'MAZ67', 'p. 143', 'ʿEin Gedi, earlier bath with two adjoining pools beneath the Roman bath',
  'ein_gedi', 'reservoir_pool', pt=EG_BATH, aggregate='yes', count='2', entrance='yes',
  period_as_given='before the destruction of the Second Temple (coins of Agrippa I and year 2 of the First Revolt)',
  date_code='in', excavated='yes',
  notes='Found in a sounding at the north-east corner of the bath (June 1966). The southern pool is the larger and has '
        'a flight of wide steps; whether the two were connected cannot be decided. The excavators propose a miqveh.')
