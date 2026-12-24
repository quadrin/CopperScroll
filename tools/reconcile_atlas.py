"""Second pass over the pinned inventory. No raw register prose or geometry in outputs."""
import argparse
import csv
import hashlib
import io
import json
import re
import subprocess
import sys
from xml.etree import ElementTree
import tempfile
from collections import Counter, defaultdict
from pathlib import Path

BASE = 'e10ae10b5e935fd1e5658f897993db3e40379425'
CAVES = 'research/regional/caves_entry25/'
ASI = 'research/regional/asi_jerusalem/'
HA = 'research/regional/haesi_features/'
MANDATE = 'research/regional/mandate_maps/'
IAA = 'research/sources/iaa_gis_2026-10-30/spatial/data/'
ASSETS = 'research/assets/plans/'
HISTORY = 'research/history/devaux1952_cave_points/'
TOMBS = 'research/regional/tombs/'


def reconcile(root, register, out):
    atlas = root/'atlas'
    meta = json.loads((atlas/'research/register-v102.json').read_text())
    raw = register.read_bytes()
    lines = raw.decode().splitlines()
    if hashlib.sha256(raw).hexdigest() != meta['registerSha256'] or not lines[2].startswith('Register v102 · 15 December 2026'):
        raise ValueError('Expected verified v102, 15 December 2026')
    def git(*args):
        return subprocess.check_output(['git','-C',root,*args])
    tree = {}
    for item in git('ls-tree','-rz',BASE).split(b'\0'):
        if not item:
            continue
        spec, path = item.split(b'\t',1)
        path = path.decode()
        if not re.search(r'private|protected|encrypted|\.enc$',path,re.I):
            tree[path] = spec.split()[-1].decode()

    def blob(path):
        return git('cat-file','blob',tree[path])

    def table(path):
        return list(csv.DictReader(io.StringIO(blob(path).decode('utf-8-sig'))))

    def doc(path):
        return json.loads(blob(path))

    with (atlas/'research/map-cave-inventory.csv').open() as f:
        first = list(csv.DictReader(f))
    audit = []
    def log(group, source, ref, state, basis, entry='', place='', original=''):
        audit.append([original,group,source,ref,state,basis,entry,place])

    def amend(i, state, basis):
        row = first[i-1]
        log(row['family'], row['source'],row['locator'],state,basis,row['entries'],row['place_id'],i)

    # Compare actual reviewed inputs to distribution blobs, never execute legacy JS.
    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run([sys.executable,'-B',atlas/'scripts/reviewed-inputs.py',tmp],check=True)
        public = Path(tmp)/'public'
        copies = {}
        for f in public.rglob('*'):
            if f.is_file():
                b=f.read_bytes()
                copies[f.relative_to(public).as_posix()] = hashlib.sha1(b'blob %d\0'%len(b)+b).hexdigest()
        plans = json.loads((Path(tmp)/'app/atlas-site-plans.json').read_text())
        data = json.loads((Path(tmp)/'app/atlas-data.json').read_text())
    places = {p['id']:p for p in data['places']}
    def display(pid):
        p=places[pid]
        if p['lat'] is None:
            return 'Withheld' if p.get('locationStatus')=='withheld' else 'Unresolved'
        return 'Regional' if p.get('locationStatus')=='regional' else 'Mapped'
    pairs={(e['id'],c['placeId']):c['status'] for e in data['entries'] for c in e['candidates']}
    assert set(pairs)=={(e['entry'],c['placeId']) for e in meta['entries'] for c in e['candidates']}
    old=doc('atlas/app/atlas-data.json')
    legacy=next(k for k in tree if k.startswith('atlas-site/assets/atlas-data-') and k.endswith('.js'))
    compiled=blob(legacy).decode()
    grouped=re.findall(r'\{id:`(\d+a?)`,title:.*?candidates:\[(.*?)\]',compiled)
    assert [(e['id'],[c['placeId'] for c in e['candidates']]) for e in old['entries']]==[
        (key,re.findall(r'placeId:`([^`]+)`',body)) for key,body in grouped]
    oldpairs={(e['id'],c['placeId']):c['status'] for e in old['entries'] for c in e['candidates']}
    assert pairs.keys()==oldpairs.keys()
    print('pair changes',Counter((oldpairs[k],v) for k,v in pairs.items() if oldpairs[k]!=v))
    print('places',Counter(map(display,places)), 'pair display',Counter(display(p) for e,p in pairs))
    print('reuse',Counter(Counter(p for e,p in pairs).values()))
    dist={}
    for path,sha in tree.items():
        if not path.startswith('atlas-site/'):
            continue
        name=path[len('atlas-site/'):]
        if tree.get('atlas/public/'+name)==sha:
            state='Retained asset' if copies.get(name)==sha else 'Legacy asset only'
            basis='Exact distribution copy of a public source asset. '+('Also present in the reviewed inputs.' if state=='Retained asset' else 'Not copied unchanged into this edition.')
        else:
            state='Build output'
            basis='Compiled distribution or shell, not an independent source.'
        dist[path]=state
        log('Historical distribution',path,sha[:12],state,basis)
    assert all(k=='atlas-site/index.html' or k.startswith('atlas-site/assets/') for k,v in dist.items() if v=='Build output')
    print('distribution',Counter(dist.values()))

    # Verify multipart maps against per-part and whole-object SHA-256.
    parts={}
    assets={}
    manifests=set()
    for path in tree:
        if not path.startswith(ASSETS) or not path.endswith('manifest.json'):
            continue
        manifests.add(path)
        manifest=doc(path)
        if isinstance(manifest,dict) and '/tir-michigan/' in path:
            obj=manifest.get('native_resolution_derivative') or manifest['original_churches']
            h=hashlib.sha256()
            for item in obj['parts']:
                name=str(Path(path).parent/item['filename'])
                chunk=blob(name)
                assert hashlib.sha256(chunk).hexdigest()==item['sha256']
                h.update(chunk)
                parts[name]=path
            assert h.hexdigest()==obj['sha256']
            log('TIR map objects',path,obj['sha256'][:12],'Verified file',
                f"{len(obj['parts'])} parts verified against one manifest. No georeferencing or reuse permission inferred.")
        def descend(obj):
            if isinstance(obj,list):
                for v in obj:
                    descend(v)
            if isinstance(obj,dict):
                for v in obj.values():
                    descend(v)
            if isinstance(obj,str) and obj.startswith(ASSETS) and obj in tree and obj!=path:
                assets[obj]=path
            elif isinstance(obj,str) and len(obj)<240 and '/' not in obj and '.' in obj:
                key=str(Path(path).parent/obj)
                if key in tree and key!=path:
                    assets[key]=path
        descend(manifest)
        if isinstance(manifest,list):
            for n in range(1,len(manifest)+1):
                log('List manifest entries',path,n,'Source cross-reference',
                    'List-form asset or source row missed by the dictionary-only pass. No sheet identity inferred.')
    print('manifest files, named siblings, parts',len(manifests),len(assets),len(parts))

    # Scope versus identity. These screens use exact pairs, never spatial proximity.
    checks=defaultdict(lambda:defaultdict(Counter))
    looked=set()
    indexed=set()
    for path,label in [(ASI+'looks_asi.csv','ASI'),(HA+'looks_haesi.csv','HA–ESI'),
                       (HA+'phase2_2026-10-10/looks_haesi_phase2.csv','HA–ESI phase 2')]:
        indexed.add(path)
        for i,x in enumerate(table(path),1):
            pair=x['entry_id'],x['place_id']
            assert x['look_id'] not in looked and x['result'] in ('silent','reported')
            looked.add(x['look_id'])
            state='Outside pair list'
            if pair in pairs:
                state='Excluded pair' if pairs[pair]=='eliminated' else 'Pair screen'
                checks['|'.join(pair)][label][x['result']]+=1
            log('Report screens',path,i,state,label+' · '+x['result']+'. A screening judgment, not a field visit or a verified identification.',
                pair[0] if pair[0] in {e['id'] for e in data['entries']} else '',pair[1] if pair in pairs else '')
    print('screens',len(checks),Counter(r[4] for r in audit if r[1]=='Report screens'))
    versions=['research/models/search_effectiveness/looks'+suffix+'.csv' for suffix in ('','_v2')]
    assert {x['look_id'] for x in table(versions[0])}=={x['look_id'] for x in table(versions[1])}
    indexed.update(versions)

    # The two Mandate tables are views of the same set of item IDs.
    features=table(MANDATE+'features.csv')
    names=table(MANDATE+'names.csv')
    feature_ids={x['item_id'] for x in features}
    name_ids={x['item_id'] for x in names}
    drawn={f['properties']['item_id'] for f in doc('atlas/app/atlas-landscape-features.json')['features']}
    assert feature_ids|name_ids=={x['item_id'] for x in table(MANDATE+'items_base.csv')}
    assert drawn<=feature_ids
    print('Mandate',len(feature_ids&name_ids),feature_ids-drawn)
    indexed.update([MANDATE+'features.csv',MANDATE+'names.csv'])
    sheets={x['asi_map_id'] for x in table(ASI+'maps_used.csv')}
    statements={x['asi_map_id'] for x in table(ASI+'coverage_statements.csv')}
    assert statements<=sheets
    site_classes=defaultdict(set)
    for x in table(ASI+'features.csv'):
        if x['feature_class'] in ('cave','tomb'):
            site_classes[x['record_id']].add(x['feature_class'])
    print('ASI',Counter(tuple(sorted(v)) for v in site_classes.values()))
    indexed.add(ASI+'features.csv')
    geo='atlas/app/atlas-geographic-plans.json'
    for i,x in enumerate(doc(geo)['features']['features'],1):
        log('Historical plan observations',geo,i,'Geometry excluded',
            'Historical sheet footprint.' if x['properties']['status']=='Sheet footprint' else 'Historical research observation. No new place link.')
    film='research/sources/hexagon_registration_2026-11-11/sites.csv'
    assert [x['name'] for x in table(film)]==[x['properties']['name'] for x in doc('atlas/app/atlas-image-sites.json')['features']]

    # Reconcile IDs across the frozen table, scores and cumulative supplements.
    units=table(CAVES+'caves.csv')
    known={x['cave_id'] for x in units}
    p4=table(CAVES+'phase4_units.csv')
    earlier={x['cave_id']:x for x in table(CAVES+'iaa_units.csv')}
    assert set(earlier)<={x['cave_id'] for x in p4} and known.isdisjoint(x['cave_id'] for x in p4)
    for name,ids in [('scores',known),('aspect',known),('iaa_scores',set(earlier)),('phase4_scores',{x['cave_id'] for x in p4})]:
        path=CAVES+name+'.csv'
        assert {x['cave_id'] for x in table(path)}==ids
        indexed.add(path)
    flags={x['cave_id'] for x in units if x['possible_duplicate_of']}
    suspects={x[k] for x in table(CAVES+'duplicates.csv') for k in ('row_a','row_b')}
    print('duplicate flags, pair endpoints, differences',len(flags),len(suspects),len(flags-suspects),len(suspects-flags))
    numbered={int(x.split(':')[1]) for x in known if re.fullmatch(r'DJD3:\d+',x)}
    points={int(x['point']) for x in table(HISTORY+'devaux1952_cave_points.csv')}
    assert points=={x['properties']['point'] for x in doc('atlas/app/atlas-landscape-cave-survey.json')['features']}
    picks=table(HISTORY+'devaux1952_cave_points_measurements.csv')
    assert {int(x['point']) for x in picks if x['point'].isdigit()}==points
    indexed.update(HISTORY+f for f in ['devaux1952_cave_points.csv','devaux1952_cave_points_measurements.csv'])
    print('DJD numbered, overlap with plate, missing points',len(numbered),len(numbered&points),sorted(set(range(1,41))-points))
    iaa={x['repo_cave_id']:x for x in table(IAA+'cave_crosswalk.csv') if x['repo_cave_id']}
    print('IAA matches, outside units',len(iaa),len(iaa.keys()-known))
    print('source status',Counter((x['row_kind'],x['excavation_status']=='surveyed') for x in units))
    for name,prefix,target in [('hk','HK ','tombs'),('kenyon_ii','Kenyon II ','tombs'),('akeldama','AK ','amendment2_akeldama_units')]:
        path=TOMBS+'data/'+name+'_units.csv'
        ids={x['record_id'] for x in table(TOMBS+target+'.csv')}
        found=[prefix+x['record_id'] in ids for x in table(path)]
        print('tomb',name,len(found),sum(found))
        if all(found):
            indexed.add(path)
    phase=table(TOMBS+'phase4_units.csv')
    prior={x['record_id'] for x in table(TOMBS+'iaa_units.csv')}
    assert all((x['record_id'] in prior)==(x['new_row']=='no') for x in phase)

    # Check derivatives as well as the manifest names recognized in pass one.
    for path in tree:
        if not path.startswith(ASSETS) or not path.endswith('.json') or path in manifests:
            continue
        catalogue=doc(path)
        before=len(assets)
        descend(catalogue)
        if len(assets)>before:
            indexed.add(path)
    for k in ('features','names','landscape_change','swp_comparison','g2_controls'):
        path=MANDATE+k+'.csv'
        if all(x.get('item_id') in feature_ids|name_ids for x in table(path)):
            indexed.add(path)
    assert {x['cave_id'] for x in table(CAVES+'exposure_audit.csv')}<=known
    indexed.add(CAVES+'exposure_audit.csv')
    film_prefix=film.rsplit('/',1)[0]+'/'
    names=[x['name'] for x in table(film)]
    assert names==[x['properties']['name'] for x in doc(film_prefix+'sites.geojson')['features']]
    assert names==[x.findtext('{*}name') for x in ElementTree.fromstring(blob(film_prefix+'sites.kml')).findall('.//{*}Placemark')]
    indexed.update([film_prefix+'sites.geojson',film_prefix+'sites.kml'])
    frames=film_prefix+'beth_shean_frame_footprints_usgs_2026-11-12.csv'
    for n,_ in enumerate(table(frames),1):
        log('USGS film footprint list',frames,n,'Catalogue only','Frame metadata only. No image alignment, field coverage or licence inferred.')
    indexed.add(frames)
    # Source file and row IDs, never the nearest-place column.
    report_path=HA+'merged_2026-10-12/features_all.csv'
    reports=table(report_path)
    by_uid={x['row_uid']:x for x in reports}
    assert len(by_uid)==len(reports)
    inputs={x['source_file'] for x in reports}
    for name in inputs:
        records=table(HA+name)
        selected=[x for x in reports if x['source_file']==name]
        if all(x['row_uid'].startswith(name+'#') and
               records[int(x['row_uid'].split('#')[-1])-1]['report_id']==x['report_id'] for x in selected):
            indexed.add(HA+name)
    print('source tables matched',len({HA+n for n in inputs}&indexed))
    source_ids={x['cave_id'][4:] for x in p4}
    assert source_ids<=by_uid.keys()
    unlocated=HA+'features_unlocated.csv'
    for n,x in enumerate(table(unlocated),1):
        if re.search('tomb|cave',x['feature_type']):
            log('Unlocated report rows',unlocated,n,'Unresolved','Unlocated report in an earlier extraction. Later identity or overlap unresolved.')
    indexed.add(unlocated)
    asi_records=table(ASI+'sites.csv')
    assert {x['record_id'] for x in asi_records if re.search('tomb|cave',x['feature_classes'])}==site_classes.keys()
    asi_keys={(x['map_num'],x['site_num']) for x in asi_records}
    # Index published figure references without copying captions, scans or private links.
    # Exact row repeats include segment tables incorporated in full-volume lists.
    def row_key(row):
        return tuple(sorted((k,v) for k,v in row.items() if v))
    figure_index={}
    kinds=Counter()
    for path in sorted(tree,key=lambda k:('/segments/' in k,k)):
        if not path.startswith('research/sources/') or not path.endswith('/figures_access.csv'):
            continue
        indexed.add(path)
        for n,row in enumerate(table(path),1):
            key=row_key(row)
            indicator=re.compile(r'\b(?:maps?|plans?|cartograph\w*|topograph\w*|sheets?|aerials?)\b',re.I)
            kind=' '.join(row.get(k,'') for k in ('kind','type','figure_type'))
            caption=' '.join(row.get(k,'') for k in ('caption_paraphrase','figure_caption_or_description','subject','figure','original_caption'))
            if indicator.search(kind):
                state='Map or plan type'
            elif indicator.search(caption):
                state='Caption lead'
            else:
                continue
            if key in figure_index:
                state='Repeated figure row'
            else:
                figure_index[key]=(path,n)
            kinds[state]+=1
            log('Figure catalogues',path,n,state,'Exact repeat in the figure tables.' if state=='Repeated figure row' else
                'Source description only. A figure can contain multiple images. Original, scale, rights and registration require review.')
    print('figure rows',kinds)
    for name,target in [('iaa_scores','iaa_units'),('phase4_scores','phase4_units'),('scores','tombs')]:
        path=TOMBS+name+'.csv'
        if {x['unit_id'] for x in table(path)}<={x['unit_id'] for x in table(TOMBS+target+'.csv')}:
            indexed.add(path)
    # Keep direct citations separate from series mentions and generic keywords.
    references=defaultdict(set)
    for x in first:
        if x['family'] in ('v102 map-series references','v102 named cave references'):
            references[x['locator']].add(x['family'])
    tracked={p for p in tree if p.startswith(('research/','atlas/','analysis/','registration/'))}
    print('named assets after intake indexes',len(assets))
    source_blobs={tree[p] for p in indexed|manifests|set(assets) if p in tree}
    pointers={}

    public_models=json.loads((atlas/'app/atlas-public-models.json').read_text())
    sources_by_family={'Regional cave survey':units,'Phase 4 cave supplement':p4,'IAA cave supplement':list(earlier.values())}
    for i,x in enumerate(first,1):
        family,path,key=x['family'],x['source'],x['locator']
        if family=='Register entries' and x['place_id']:
            pid=x['place_id']
            status=pairs[key,pid]
            state='Excluded for entry' if status=='eliminated' else display(pid)
            model=any(pid in plan['placeIds'] and plan['id'] in public_models.get(key,[]) for plan in plans)
            amend(i,state,f'{display(pid)} location. {status.capitalize()} in this entry. '+('Reviewed site model.' if model else 'No model for this pair.'))
        elif family in ('Regional cave survey','Phase 4 cave supplement','IAA cave supplement'):
            item=sources_by_family[family][int(key)-1]
            cid=item['cave_id']
            assert cid==x['source_id']
            state='Repeated record' if family=='Phase 4 cave supplement' and cid in earlier else 'Adopted comparison' if x['place_id'] else 'No adopted ID'
            kind='Cluster' if item['row_kind']=='cluster' else 'Cave unit'
            field=item['excavation_status'].strip()
            # Only report the exact one-word status as such. Preserve qualified cases.
            detail='Source says surveyed.' if field=='surveyed' else 'Other or qualified source status.' if field else 'Field status not supplied.'
            notes=[kind+'.',detail,'Location withheld.']
            if cid in iaa:
                notes.append('IAA '+iaa[cid]['match_type']+' cross-reference, '+iaa[cid]['confidence']+' confidence.')
            if cid in suspects or item['possible_duplicate_of']:
                notes.append('Possible duplicate. No merge.')
            if cid in ('REPO:TwinCave','Z23:Salvadora','WB:S4216'):
                notes.append('Named comparison also mentioned in v102. No adopted individual site.')
            if state=='Repeated record':
                notes.append('Cumulative ID. Annotations can differ.')
            amend(i,state,' '.join(notes))
        elif family=='1952 numbered catalogue':
            amend(i,x['disposition'],x['basis']+(' Same numeric DJD3 key in the frozen table.' if int(key) in numbered else ' No identical numeric key in the frozen table.'))
        elif family=='Mandate map observations':
            ident=x['source_id']
            role='Feature and name' if ident in feature_ids&name_ids else 'Feature only' if ident in feature_ids else 'Name only'
            amend(i,'Geometry excluded' if ident in drawn else 'Catalogue only',role+' · '+ident+'. '+('In historical overlay.' if ident in drawn else 'Absent from historical overlay.')+' No public point.')
        elif family=='ASI sheet inventory':
            sid=x['source_id']
            amend(i,'Sheet outline' if sid in sheets else 'Catalogue only',
                  ('In Layers. Source bounds only.' if sid in sheets else 'Outside selected 18 sheets.')+
                  (' Separate method statement indexed.' if sid in statements else ''))
        elif family=='HA–ESI feature reports':
            feature=reports[int(key)-1]
            assert feature['row_uid'] in by_uid and feature['feature_type'] in ('cave_with_finds','tomb_burial_cave')
            label='Cave class' if feature['feature_type']=='cave_with_finds' else 'Burial class'
            if feature['row_uid'] in source_ids:
                label+=' · also in the cumulative cave supplement'
            label+=' · '+feature['version_role']+' version. Entry tags are screening scope only.'
            amend(i,'Report metadata' if feature['counted']=='yes' else 'Excluded by source',label)
            audit[-1][6]=feature['candidate_entries'].replace(';',',')
        elif family=='ASI feature descriptions':
            item=asi_records[int(key)-1]
            label=' and '.join(sorted(site_classes[item['record_id']]))
            amend(i,'Record fetched' if item['record_fetched']=='yes' else 'Index only',
                  'ASI '+label+' classification. Record availability does not establish survey completeness or identity.')
        elif family=='Film-registration observations':
            amend(i,'Geometry excluded','Same name and ordinal in atlas-image-sites.json. No public point.')
        elif family in ('Registered plan sheets','Landscape road records','Archive film frames','Imagery services and frames','Landscape map timeline'):
            amend(i,'Interactive context','Layer or source option in the reviewed Atlas. Online availability and archaeological identity are separate checks.')
        elif family=='v102 reference leads':
            line=lines[int(key)-1]
            paths={p.rstrip('.') for p in re.findall(r'(?:research|registration|atlas|analysis)/[\w./-]+',line)}&tracked
            reasons=[]
            if paths:
                pointers[i]=' | '.join(sorted(paths))
                reasons.append('Explicit baseline path. File existence only.')
            if 'v102 named cave references' in references[key]:
                reasons.append('Adopted slot reference already indexed.')
            if 'v102 map-series references' in references[key]:
                reasons.append('Series reference already indexed.')
            if re.search(r'\b(?:SWP|PEF) sheet XVIII\b',line,re.I):
                reasons.append('Sheet XVIII named. Edition and reuse unresolved.')
            if set(re.findall(r'\bASI (\d+)/(\d+)\b',line)) & asi_keys:
                reasons.append('ASI sheet and item number recur in sites.csv. No site identification.')
            if re.search(r'\b(Twin Cave|Christmas Cave|Salvadora)\b',line,re.I):
                reasons.append('Name recurs in a regional comparison. No adopted individual site.')
            if reasons:
                amend(i,'Reference overlap',' '.join(reasons))
            else:
                amend(i,'Review lead','Register mention without a checked document or catalogue join.')
        elif family=='Public source discovery' and x['disposition']=='Review lead':
            sha=tree[path]
            if path in parts:
                pointers[i]=parts[path]
                amend(i,'Map file part','TIR component verified against a multipart manifest. Count the assembled file once.')
            elif path in versions:
                amend(i,'Versioned analysis','Both exploratory versions use the same 46 look IDs. No independent field observations.')
            elif path in indexed or sha in source_blobs or path in assets or path in manifests:
                if path in assets:
                    pointers[i]=assets[path]
                amend(i,'Source cross-reference','Indexed source, version, manifest or named asset. File linkage only.')
            elif path in dist or path.startswith('atlas/public/'):
                amend(i,'Distribution check',dist.get(path) or ('Present in reviewed assets.' if copies.get(path[13:])==sha else 'Not retained unchanged.'))
            elif Path(path).suffix in ('.py','.mjs','.tsx','.ts','.sh','.css','.js'):
                amend(i,'Implementation','Code or styling hit. Not counted as an independent sheet or survey.')
            else:
                amend(i,'Review lead','Unresolved '+('asset or document' if Path(path).suffix.lower() in ('.jpg','.png','.webp','.pdf','.svg') else 'source or text hit')+'. Requires item-level review.')
    print('initial leads',Counter((r[1],r[4]) for r in audit if r[0] and first[r[0]-1]['disposition']=='Review lead'))
    print('edits',len(audit),Counter(r[1] for r in audit if not r[0]))
    with (out/'atlas/research/coverage-review.csv').open('w',newline='') as f:
        w=csv.writer(f,lineterminator='\n')
        w.writerow('original_row family source locator disposition basis entries place_id evidence'.split())
        w.writerows(r+[pointers.get(r[0],'')] for r in audit)
    # Aggregate the same row view used by the public inventory.
    display_rows=[[x['family'],x['disposition'],x['entries']] for x in first]
    for original,family,_,_,state,_,scope,_ in audit:
        if original:
            display_rows[original-1]=[family,state,scope]
        else:
            display_rows.append([family,state,scope])
    counts=defaultdict(lambda:defaultdict(Counter))
    for family,state,scope in display_rows:
        for entry in filter(None,scope.split(',')):
            counts[entry][family][state]+=1
    (out/'atlas/app/atlas-inventory-counts.json').write_text(json.dumps(counts,ensure_ascii=False,indent=2)+'\n')
    (out/'atlas/app/atlas-pair-screens.json').write_text(json.dumps(checks,ensure_ascii=False,sort_keys=True,indent=2)+'\n')


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('register',type=Path)
    p.add_argument('--repo',type=Path,default=Path(__file__).resolve().parents[1])
    p.add_argument('--out',type=Path)
    args=p.parse_args()
    reconcile(args.repo,args.register,args.out or args.repo)
