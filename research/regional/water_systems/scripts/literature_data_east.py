"""Hand-coded literature rows for the east belt (Peraea) of the water inventory (30 November 2026).

Same conventions as literature_data_north.py.
Sources read for these rows:
  LEI20   Qadmoniot 160 (2020), "The fortress of Machaerus in Transjordan" (Hebrew), read by OCR (tesseract heb) of the
          owner's scan, with the key pages checked on the page image (pp. 110, 116). Author's name read from the OCR
          as Leibner (Hebrew University); check before citing. The article summarises the Hungarian excavations
          (Vörös) and the survey of the American expedition.
  CRE25   Creasman, Haron, Hughes, Oweidi and Vincent, "ʿAin az-Zara (Kallirhoe), 2023 and 2025", Archaeology in
          Jordan 5 (2024-2025 seasons), read in full (4 pages).
  BOR75   Boraas & Horn, "Heshbon Expedition: the third campaign at Tell Hesban (1973)", Andrews University Seminary
          Studies (offprint, 166 pp.), Area B section read.
Not held: the Machaerus final reports (Vörös 2013, 2015, 2019), any Livias (Tell er-Rameh) report, Iraq al-Amir.
"""

SOURCES = {
    'LEI20': 'Qadmoniot 160 (2020), "The fortress of Machaerus in Transjordan" (Hebrew), pp. 106-118; author per OCR: '
             'Leibner',
    'CRE25': 'Creasman et al., "ʿAin az-Zara (Kallirhoe), 2023 and 2025", Archaeology in Jordan 5',
    'BOR75': 'Boraas & Horn, Heshbon Expedition: the third campaign at Tell Hesban (1973), Area B',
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
    r.update(id='LIT-E-' + rid, src=src, locator=loc, name=name, site_key=site, type=typ)
    ROWS.append(r)


MACH = ('ll', 31.5617, 35.6262, 150)          # Machaerus summit (Qasr el-Mishneqa)
MACH_DAMS = ('ll', 31.5670, 35.6330, 400)     # INFERENCE: about 800 m north-east, from the text only
ZARA = ('ll', 31.6050, 35.5560, 500)
HESBAN = ('ll', 31.8015, 35.8090, 100)

# ----------------------------------------------------------------------------- Machaerus
R('MACH-AQ', 'LEI20', 'p. 116', 'Machaerus flood-water aqueduct from two dams north-east of the site', 'machaerus',
  'aqueduct', pt=MACH_DAMS, dest_pt=MACH, head='yes', head_marker='', flow_from='NE', feed='wadi_diversion',
  feed_wadi='yes', period_as_given='Herodian (Vörös) or Hasmonean (author); no dating finds', date_code='in_hedged',
  label='CLAIM',
  notes='The system begins at two dams about 800 m from Machaerus on tributaries of the wadi to the north-east; the '
        'aqueduct follows the spur down from the plateau to the east onto the saddle, where a plastered basin caught '
        'sediment. On the saddle (182 m) two aqueducts: the upper on a wide wall about 20.5 m high, the lower at the '
        'base of its north face. The head (the dams) is recorded; no marker at it is described. Water comes from the '
        'north-east: 45 degrees from north, the edge of the north class. The dam point is placed from the text, not '
        'from a plan. Date: no finds date the system.')
R('MACH-RES-1', 'LEI20', 'p. 116', 'Machaerus lower city, rectangular reservoir 24 m long at the end of the upper aqueduct',
  'machaerus', 'reservoir_pool', pt=MACH, shape='four_sides', feed='aqueduct', entrance='yes', great='yes', north='no',
  dims='24 m long', capacity_m3='more than 1,250 (estimate)', date_code='in_hedged', label='CLAIM',
  notes='Rock-cut on the slope with a side entrance, like the Masada system. Great: the largest stated capacity at the '
        'site (the reservoir under the peristyle court holds 570 m³, p. 110). North: no, because the text places a '
        'second reservoir slightly north of it.')
R('MACH-RES-2', 'LEI20', 'p. 116', 'Machaerus lower city, second reservoir slightly north of the first', 'machaerus',
  'reservoir_pool', pt=MACH, feed='aqueduct', date_code='in_hedged', label='CLAIM',
  notes='"Probably" also fed by the upper aqueduct. North of reservoir 1, but the row of lower reservoirs at the foot '
        'of the lower-city wall and one west of the site have no stated positions relative to it, so "northern" is '
        'not coded. No dimensions.')
R('MACH-RES-LOW', 'LEI20', 'p. 116', 'Machaerus, row of lower reservoirs at the foot of the lower-city wall, and one west of the site',
  'machaerus', 'reservoir_pool', pt=MACH, aggregate='yes', count='3', feed='aqueduct', entrance='yes',
  date_code='in_hedged', label='CLAIM',
  notes='Fed by the lower aqueduct; two documented by the American expedition, one more west of the site; air '
        'photographs show further openings. Total capacity at least several thousand m³.')
R('MACH-COURT-RES', 'LEI20', 'p. 110 (no. 3)', 'Machaerus fortress, rectangular reservoir under the peristyle court',
  'machaerus', 'reservoir_pool', pt=MACH, shape='four_sides', feed='channel', feed_wadi='no', dims='9.5 m deep',
  capacity_m3='570', period_as_given='Herodian; fill with finds of the First Revolt', date_code='in', excavated='yes',
  notes='Vaulted; the courtyard floor formed its ceiling. Fed by channels draining rain from roofs and courts.')
R('MACH-HAS-CIS', 'LEI20', 'p. 110 (no. 4)', 'Machaerus fortress, Hasmonean cistern under the southern stoa', 'machaerus',
  'cistern', pt=MACH, feed='channel', feed_wadi='no', dims='15.5 m deep', capacity_m3='more than 100',
  period_as_given='Hasmonean, still used in the Herodian period', date_code='in', excavated='yes')

# ----------------------------------------------------------------------------- ʿAin az-Zara (Kallirhoe)
R('ZARA-OUTLET', 'CRE25', 'abstract and text', 'ʿAin az-Zara, possible basin and rock-cut outlet channel', 'kallirhoe',
  'outlet', pt=ZARA, feed='spring', excavated='yes', period_as_given='site: late Hellenistic, Nabataean/early Roman, '
  'Byzantine; not tied to the features', date_code='undated',
  notes='Test trenches: mineral water deposits, a possible basin, a rock-cut outlet channel and a potential conduit. '
        'The pottery could not be tied to individual architectural phases.')

# ----------------------------------------------------------------------------- Hesban
R('HES-RES', 'BOR75', 'Area B, Strata 16-18', 'Tell Hesban, plastered open-air reservoir on the south shelf', 'hesban',
  'reservoir_pool', pt=HESBAN, plaster='yes', dims='east wall exposed for 16 m; floor of three cement layers',
  period_as_given='Iron II/Persian; filled by Hellenistic settlers', date_code='out', excavated='yes', north='no',
  notes='Stratified date outside the window: in use in Iron II/Persian times and filled in the Hellenistic period. '
        'On the south shelf of the tell. Some identify it with the "pools of Heshbon" (Cant 7:5), an identification '
        'the report mentions only.')
