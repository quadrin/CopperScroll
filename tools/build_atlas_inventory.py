"""Inventory source rows against a pinned public Git tree. A register path is explicit and read-only."""
import argparse
import csv
import hashlib
import io
import json
import re
import subprocess
from collections import Counter
from pathlib import Path

BASE = '1fa3ad82c2e36b96b3b8eda19eb75e878e0f95a9'
CAVES = 'research/regional/caves_entry25/'
TOMBS = 'research/regional/tombs/'
IAA = 'research/sources/iaa_gis_2026-10-30/spatial/data/'
IMAGES = 'research/sources/hexagon_registration_2026-11-11/'
CAVE_PLACES = {'A41:IV/17':'abu_saraj_iv17', 'A41:XII/53':'xii53','A41:X/35':'x35_cave13'}
PATTERN = r'cave|tomb|necropolis|survey|gazetteer|cartograph|georef|historic.{0,8}map|map sheet|topograph|orthophoto|CORONA|HEXAGON|Ordnance Survey|cadastr|site plan'


def generate(repo, register):
    def git(*args):
        return subprocess.check_output(['git','-C',str(repo),*args])
    def source(path):
        return git('show',f'{BASE}:{path}').decode('utf-8-sig')
    def table(path):
        return list(csv.DictReader(io.StringIO(source(path))))
    def document(path):
        return json.loads(source(path))

    atlas = document('atlas/app/atlas-data.json')
    place_entries = {p['id']:[e['id'] for e in atlas['entries'] if any(c['placeId']==p['id'] for c in e['candidates'])] for p in atlas['places']}
    review = json.loads((repo/'atlas/research/register-v102.json').read_text())
    records = []
    def add(family, path, locator, outcome, basis, place='', entries='', ref=''):
        if place and not entries:
            entries = ','.join(place_entries[place])
        records.append([family, path, str(locator), outcome, basis, place, entries, str(ref)])

    for e in review['entries']:
        if not e['candidates']:
            add('Register entries','Register v102',e['entry'],'Unresolved','No adopted candidate.',entries=e['entry'])
        for c in e['candidates']:
            add('Register entries','Register v102',e['entry'],'Excluded for entry' if c.get('decision') else 'Already covered',
                'Retained decision '+c['decision'] if c.get('decision') else 'Adopted entry–place relationship; candidate only.',
                c['placeId'],e['entry'])
    path=CAVES+'caves.csv'
    units=table(path)
    known={r['cave_id'] for r in units}
    for i,r in enumerate(units,1):
        key=r['cave_id']; pid=CAVE_PLACES.get(key,'')
        eid='26' if key=='A41:X/35' else '25'
        if pid:
            basis='Concordant named survey identifier and adopted candidate. Location withheld.'
        elif r['row_kind']=='cluster':
            basis='Cluster record. Its members cannot be counted as individually identified caves.'
        else:
            basis='Screened survey unit. A candidate-place identity has not been established.'
        add('Regional cave survey',path,i,'Already covered' if pid else 'Survey comparison',basis,pid,eid,key)
    for n,k in [('iaa_units','IAA cave supplement'),('phase4_units','Phase 4 cave supplement')]:
        path=CAVES+n+'.csv'
        for i,r in enumerate(table(path),1):
            key=r['cave_id']; duplicate=key in known;known.add(key)
            add(k,path,i,'Repeated record' if duplicate else 'Survey comparison','Repeated unit ID in the cumulative tables.' if duplicate else 'Additional survey record; no verified place assignment.',entries='25',ref=key)
    for i,r in enumerate(table(CAVES+'duplicates.csv'),1):
        add('Cave duplicate review',CAVES+'duplicates.csv',i,'Possible duplicate','Source flags a pair; no identity merge assumed.',entries='25',ref=r['row_a']+' / '+r['row_b'])
    for name,outcome in [('excluded','Excluded by survey'),('iaa_excluded','Excluded by survey'),('phase4_excluded','Excluded by survey'),('phase4_unplaced','Unresolved')]:
        path=CAVES+name+'.csv'
        for i,r in enumerate(table(path),1):
            add('Cave intake decisions',path,i,outcome,'Source selection or placement limit. Retained for audit.',entries='25',ref=r.get('record_id') or r.get('row_uid'))
    for name in ('coded/a41_index_crosswalk','coordinate_errata_2026-12-05','intake/wbadb_crosswalk'):
        path=CAVES+name+'.csv'
        for i,r in enumerate(table(path),1):
            key=r.get('pub_id') or r.get('cave_id') or ''
            add('Cave source crosswalks',path,i,'Source cross-reference','Index, erratum or intake crosswalk; no additional candidate.',CAVE_PLACES.get(key,''),ref=key)
    historic='research/history/djd3_text_cave_list_extracted.md'
    layer='atlas/app/atlas-landscape-cave-survey.json'
    dots={f['properties']['point']:f['properties']['label_confidence'] for f in document(layer)['features']}
    for num in sorted(set(int(n) for n in re.findall(r'^\| (?:\*\*)?(\d+)(?=\s|\*)',source(historic),re.M))):
        add('1952 numbered catalogue',historic,num,'Historical layer' if num in dots else 'Unresolved',
            ('Plate label confidence: '+str(dots[num])+'. Public location withheld.' if num in dots else 'Catalogue number has no digitized plate point in the historical layer.') + (' The catalogue describes a non-cave or shelter here.' if num in (2,12,24,35) else ''),
            ref='DJD3:'+str(num))
    path=IAA+'cave_crosswalk.csv'
    for i,r in enumerate(table(path),1):
        key=r['repo_cave_id'];match=r['match_type']
        add('IAA cave crosswalk',path,i,'Source cross-reference' if match!='none' else 'Unresolved',
            f"{match} comparison, {r['confidence']} confidence; independent coordinate basis." if match!='none' else 'No documented identity match. Nearest-neighbour distances excluded.',
            CAVE_PLACES.get(key,''),ref='IAA '+r['iaa_objectid']+(' / '+key if key else ''))
    seen=set()
    for name in ('tombs','iaa_units','phase4_units','amendment2_akeldama_units'):
        path=TOMBS+name+'.csv'
        for i,r in enumerate(table(path),1):
            key=(r.get('source',''),r.get('record_id','')); pid='jericho_tomb_h' if key[:2]==('HK','HK H') else ''
            outcome='Already covered' if pid else 'Repeated record' if key in seen else 'Possible duplicate' if r.get('possible_duplicate_of','').strip() not in {'','0','no','n','none'} else 'Survey comparison'
            seen.add(key)
            add('Regional tomb inventory',path,i,outcome,'Excavation catalogue concordance; individual tomb withheld.' if pid else 'Source unit or cumulative supplement. No new tomb candidate inferred.',pid,ref=r.get('unit_id') or r['record_id'])
    notes=IMAGES+'notes/20_other_methods_2026-11-13/tables_2026-11-14/'
    for f,label in [(notes+'kz2003_tomb_grids_sectors_3-11.csv','Tomb-sector extraction'),(notes+'chamber_tombs_scroll_entries_join.csv','Tomb-sector entry join'),('research/sources/kloner_zissu2003_targeted_2026-10-12/tomb_observations.csv','Tomb catalogue observations')]:
        for i,r in enumerate(table(f),1):
            add(label,f,i,'Source cross-reference','Source extraction or bounded sector comparison. No geographic reassignment.',entries=r.get('entry','').lstrip('E0'))
    for f,label in [('analysis/likelihood/outputs/asi_sheets_all.csv','ASI sheet inventory'),('research/regional/asi_jerusalem/maps_used.csv','ASI Jerusalem subset'),('research/regional/asi_jerusalem/coverage_statements.csv','ASI coverage statements'),('research/regional/mandate_maps/items_base.csv','Mandate map observations'),(IMAGES+'sites.csv','Film-registration observations'),(IMAGES+'entry_places_location_assessment_2026-11-12.csv','Image place assessments')]:
        for i,r in enumerate(table(f),1):
            pid=r.get('place_id','');pid=pid if pid in place_entries else ''
            add(label,f,i,'Source cross-reference' if pid or 'subset' in label or 'statements' in label else 'Context only','Source footprint or mapped observation. Independent field coverage requires survey-method evidence.',pid,ref=r.get('asi_map_id') or r.get('item_id') or '')
    for key in document('research/regional/mandate_maps/windows.json'):
        add('Mandate study windows','research/regional/mandate_maps/windows.json',key,'Context only','A study window can contain many observations.')
    authorized=json.loads((Path(__file__).resolve().parents[1]/'atlas/app/atlas-public-models.json').read_text())
    for p in document('atlas/app/atlas-site-plans.json'):
        matches=[e for e,models in authorized.items() if p['id'] in models]
        add('Site plans','atlas/app/atlas-site-plans.json',p['id'],'Supported public view' if matches else 'Excluded from public geometry','Reviewed plan in public model matrix.' if matches else 'See individual plan assessment. Bibliographic coverage only.',
            entries=','.join(matches),ref=' / '.join(p['placeIds']))
    for f,label,items in [('atlas-geographic-plans','Registered plan sheets','plans'),('atlas-traced-plans','Traced plan families',None),('atlas-archive-frames','Archive film frames',None),('atlas-landscape-roads','Landscape road records','features'),('atlas-landscape-features','Landscape feature records','features')]:
        path='atlas/app/'+f+'.json';d=document(path);items=d[items] if items else d.keys()
        for i,item in enumerate(items,1):
            key=item if isinstance(item,str) else item.get('id',i)
            pids=item.get('siteIds',[]) if isinstance(item,dict) else []
            add(label,path,key,'Historical layer','Catalogue coverage in the interactive index. Raw geometry excluded from the public artifact.',entries=','.join(sorted({e for pid in pids for e in place_entries.get(pid,[])})))
    for path,pattern,label in [('atlas/app/atlas-archive-imagery.ts',r'(?:id: "(raf-1940s|corona-pass-1101)"|filmFrame\("([^"]+)"|geomolg\("(\d{4})")','Imagery services and frames'),('atlas/app/atlas-landscape-data.ts',r'id: "([^"]+)"','Landscape map timeline')]:
        for m in re.finditer(pattern,source(path)):
            key=next(k for k in m.groups() if k)
            add(label,path,key,'Historical layer','Public metadata only. Archive service or epoch availability does not establish archaeological coverage.')
    for i,r in enumerate(table(IAA+'megila_survey_points.csv'),1):
        add('Megila survey inventory',IAA+'megila_survey_points.csv',i,'Survey comparison','Survey point only; nearest-place geometry cannot establish an identity.',ref=r['fid'])
    cross={r['iaa_objectid'] for r in table(IAA+'cave_crosswalk.csv')}
    for i,r in enumerate(table(IAA+'cave_atlas.csv'),1):
        add('IAA cave source records',IAA+'cave_atlas.csv',i,'Repeated record' if r['objectid'] in cross else 'Unresolved','Same IAA object ID in the comparison table; count this object once.',ref=r['objectid'])
    for path,family,field in [
        ('research/regional/asi_jerusalem/sites.csv','ASI feature descriptions','feature_classes'),
        ('research/regional/haesi_features/merged_2026-10-12/features_all.csv','HA–ESI feature reports','feature_type'),
        ('research/regional/peraea/features.csv','East-bank feature reports','feature_type')]:
        for i,r in enumerate(table(path),1):
            if re.search(r'cave|tomb|burial|necropolis',r.get(field,'')+' '+r.get('feature_class','')+' '+r.get('classes','')+' '+r.get('class',''),re.I):
                add(family,path,i,'Survey comparison','Source class or description. No match to a place ID on proximity alone.',ref=r.get('record_id') or r.get('report_id') or r.get('feature_id'))
    path='registration/entry17_cave_leads.json'
    for i,r in enumerate(document(path)['leads'],1):
        add('Named cave comparisons',path,i,'Unresolved','Publication lead in E17 research; no adopted individual-cave assignment.',entries='17',ref=r['name'])
    for path,basis in [
        ('registration/christmas_cave_objects_2026-09-30.json','Catalogue and object provenance conflict. Source requires a missing independent join.'),
        ('registration/salvadora_cave_features_2026-09-30.json','Named research comparison; original records still required.'),
        ('registration/entry25_twin_cave_features_2026-10-01.json','Named comparison retained in research. No adopted place ID or new public geometry.')]:
        add('Named cave comparisons',path,'record','Unresolved',basis,entries='25' if 'entry25' in path else '')
    # Tree-level recovery for published maps, scans, catalogues and references outside structured tables.
    tree=git('ls-tree','-rz',BASE).split(b'\0')
    files={}
    for line in tree:
        if not line:continue
        spec,name=line.split(b'\t',1);path=name.decode()
        if re.search(r'private|protected|encrypted|\.enc$',path,re.I):continue
        files[path]=spec.split()[-1].decode()
    for path in files:
        if path.startswith('atlas/research/assets/plans/') and path.endswith('manifest.json'):
            data=document(path)
            if not isinstance(data,dict): continue
            assets=[]
            for key in ('assets','images','figures','sheets','files','maps','plates'):
                group=data.get(key)
                if isinstance(group,(list,dict)):
                    assets.extend(f'{key}/{i}' for i in (range(1,len(group)+1) if isinstance(group,list) else group.keys()))
            for locator in assets or ['manifest']:
                add('Plan and sheet manifests',path,locator,'Source cross-reference','Recorded asset or manifest. Dating, registration, permission and suitability must be verified before reproducing a sheet.')
    content=git('grep','-Ilz','-i','-E',PATTERN,BASE,'--','*.md','*.txt','*.csv',':(exclude,icase)**/*private*',':(exclude,icase)**/*protected*',':(exclude)private-media/**')
    hits={x.decode().partition(':')[2] for x in content.split(b'\0') if x}
    pattern=re.compile(PATTERN+r'|(?:^|[/_. -])maps?(?:$|[/_. -])|(?:^|/)plans?[/_. -]|\.geojson$|\.kml$|sheet|ortho',re.I)
    paths={p for p in files if pattern.search(p)} | (hits & files.keys())
    handled={r[1] for r in records}
    seen_blobs={}
    for path in sorted(paths,key=lambda p:(p.startswith(('atlas-site/','atlas/research/')),p)):
        sha=files[path];dup=seen_blobs.get(sha)
        state='Repeated file' if dup else 'Indexed source' if path in handled else 'Review lead'
        add('Public source discovery',path,sha[:12],state,'Identical Git blob: '+dup if dup else 'Structured source indexed above.' if path in handled else 'Path or public text mentions a survey, cave, map or related subject. Item identity and reproduction rights require review.')
        seen_blobs.setdefault(sha,path)
    raw=register.read_bytes()
    if hashlib.sha256(raw).hexdigest()!=review['registerSha256']: raise ValueError('Register differs from verified v102')
    eid=''; pattern=re.compile(PATTERN+r'|\b(?:maps?|plans?|sheets?|SWP|PEF|RAF)\b',re.I)
    for n,line in enumerate(raw.decode().splitlines(),1):
        if line.startswith('## '):eid=''
        if m:=re.match(r'^### E(\d+a?) ',line):eid=m[1].lstrip('0')
        if pattern.search(line):
            # A named reference only supplies a bibliographic link within its own
            # register slot. It never creates a new candidate or changes a rating.
            for alias,pid in [(r'(?<![IVX])IV/17\b','abu_saraj_iv17'),(r'(?<![IVX])XII/53\b','xii53'),
                              (r'(?<![IVX])X/35\b','x35_cave13'),(r'el.Masiya','el_masiya'),
                              (r'(?:Ḥorvat|Horvat) Geres','horvat_geres_miqveh')]:
                if eid in place_entries[pid] and re.search(alias,line,re.I):
                    add('v102 named cave references','Register v102',n,'Already covered','Named reference in an adopted slot; no independent observation inferred.',pid,eid)
            for family,marker in [('SWP',r'\bSWP\b|Survey of Western Palestine'),('RAF',r'\bRAF\b'),
                                  ('CORONA',r'\bCORONA\b'),('HEXAGON',r'\bHEXAGON\b'),('Ordnance Survey',r'Ordnance Survey'),
                                  ('Mandate cartography',r'Mandate.{0,18}(?:sheet|map)'),('TIR',r'\bTIR\b')]:
                if re.search(marker,line,re.I):
                    add('v102 map-series references','Register v102',n,'Source cross-reference',
                        family+' series mentioned. Sheet or exposure identity requires an edition-level join.',entries=eid,ref=family)
            add('v102 reference leads','Register v102',n,'Review lead','Matching register passage. Original map or survey identity awaits source-level adjudication.',entries=eid)
    return records


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('register',type=Path)
    parser.add_argument('--repo',type=Path,default=Path(__file__).resolve().parents[1])
    parser.add_argument('--output',type=Path,required=True)
    args=parser.parse_args()
    rows=generate(args.repo,args.register)
    with args.output.open('w',newline='') as stream:
        writer=csv.writer(stream,lineterminator='\n')
        writer.writerow(['family','source','locator','disposition','basis','place_id','entries','source_id'])
        writer.writerows(rows)
    print(len(rows),'audit rows;',len(Counter(r[0] for r in rows)),'source families')
