"""Assemble a standalone public Atlas from reviewed fields and five local-frame views."""
import argparse
import base64
import csv
import hashlib
import re
import gzip
import struct
import json
import os
from pathlib import Path

ATLAS = Path(__file__).resolve().parents[1]
MODELS = {'qumran-settlement', 'siloam-receiver', 'gerizim-precinct', 'bethesda-pools', 'jericho-early'}


def load(relative):
    return json.loads((ATLAS / relative).read_text())


def payload():
    review = load('research/register-v102.json')
    catalogue = load('app/atlas-data.json')
    plans = {p['id']: p for p in load('app/atlas-site-plans.json')}
    approved = load('app/atlas-public-models.json')
    places = {}
    for p in catalogue['places']:
        state = p.get('locationStatus')
        if state is None:
            state = 'unresolved' if p['lat'] is None else 'regional' if p['kind'] == 'area' else 'public'
        decision = review['locationReview'].get(p['id'], {})
        row = {'label': p['shortName'], 'state': state, 'reason': decision.get('reason', ''),
               'extent': review['extentAudit']['polygonsByPlaceId'].get(p['id'])}
        if state in {'regional', 'public'} and p['lat'] is not None:
            # Even a public landmark is only a landscape reference on this overview.
            row['point'] = [round(p['lon'], 2), round(p['lat'], 2)]
        places[p['id']] = row
    entries = []
    titles = {e['id']: e['title'] for e in catalogue['entries']}
    for entry in review['entries']:
        eid = entry['entry']
        candidates = []
        for c in entry['candidates']:
            row = {k: c[k] for k in ('placeId', 'label', 'components', 'decision') if k in c}
            for key in approved.get(eid, []):
                if key not in MODELS:
                    raise ValueError(f'Unreviewed public model {key}')
                if c['placeId'] in plans[key]['placeIds']:
                    row['model'] = {'id': key, 'source': plans[key]['source']}
            candidates.append(row)
        dispute = ('The register gives F1; the Atlas evidence table gives F2. Both retain weak overall. '
                   'The source conflict remains open.' if eid in {'12','12a','21'} else '')
        entries.append(dict(entry=eid, title=titles[eid], candidates=candidates, dispute=dispute,
                            note=review['entryNotes'].get(eid, ''),
                            tags=review['asiScreen']['recordsExplicitlyTaggedByEntry'].get(eid, 0)))
    with (ATLAS.parent / 'research/regional/asi_jerusalem/maps_used.csv').open() as f:
        sheets = [dict(number=r['map_num'], name=r['name'], method=r['coverage_statement_type'],
                       bounds=[float(r[k]) for k in ('lon_lo','lat_lo','lon_hi','lat_hi')])
                  for r in csv.DictReader(f)]
    return {'places': places, 'entries': entries, 'sheets': sheets}


def public_mesh(key):
    # Strip world offsets, geographic registration, feature names and other metadata.
    data = gzip.decompress((ATLAS / 'public/minecraft' / f'{key}.bin.gz').read_bytes())
    length, = struct.unpack_from('<I', data)
    header = json.loads(data[4:4+length])
    offset = 4 + length
    mesh = bytearray(struct.pack('<f', header['half'] / header['size']))
    for group in header['groups']:
        end = offset + 12 * group['quads']
        for quad in struct.iter_unpack('<6H', data[offset:end]):
            mesh.extend(struct.pack('<7H', group['material'], *quad))
        offset = end
    if offset != len(data):
        raise ValueError(f'Unexpected source mesh length: {key}')
    return gzip.compress(mesh, compresslevel=9, mtime=0)


def reconciled_inventory():
    with (ATLAS / 'research/map-cave-inventory.csv').open() as f:
        rows = list(csv.DictReader(f))
    seen = set()
    size = len(rows)
    with (ATLAS / 'research/coverage-review.csv').open() as f:
        for change in csv.DictReader(f):
            if not change['original_row']:
                rows.append(dict(change, source_id=''))
                continue
            n = int(change['original_row'])
            if n in seen or not 1 <= n <= size:
                raise ValueError(f'Invalid inventory row {n}')
            seen.add(n)
            row = rows[n-1]
            if any(row[k] != change[k] for k in ('source','family','locator','place_id')):
                raise ValueError(f'Inventory mismatch at row {n}')
            for key in ('disposition','basis','entries'):
                row[key] = change[key]
    return rows


def inventory_page():
    # Source paths and detailed source IDs stay in the audit ledger. The public view
    # exposes bibliographic references and catalogue serials, never GIS fields.
    families, states, bases, rows = {}, {}, {}, []
    for r in reconciled_inventory():
        family, state, basis = r['family'], r['disposition'], r['basis']
        ref = r['locator']
        if family == 'Historical distribution':
            ref = 'Historical Git blob ' + ref
        elif 'original_row' in r:
            ref = family + ' · ' + hashlib.sha256(r['source'].encode()).hexdigest()[:8] + ' · ' + ref
        elif family == 'Public source discovery':
            ref = 'Public Git blob ' + ref
            if state == 'Repeated file':
                basis = 'Identical Git blob elsewhere in the baseline. Count this file once.'
        elif family == 'v102 reference leads':
            ref = 'Register v102, line ' + ref
        elif family == 'Plan and sheet manifests':
            # Stable audit reference. Only bibliographic series names are public.
            folder = Path(r['source']).parent.name
            series = re.match(r'(swp|tir|netzer|trumper|siloam|gerizim|bethesda|qumran|historical-landscapes)', folder, re.I)
            ref = (series.group().upper() if series else 'Plan manifest') + ' · ' + hashlib.sha256((r['source']+ref).encode()).hexdigest()[:10]
        else:
            filename = Path(r['source']).name
            ref = filename + ' · ' + ref
            if family in {'Regional cave survey','1952 numbered catalogue','IAA cave crosswalk','Cave duplicate review','ASI sheet inventory'} and re.fullmatch(r'[A-Za-z0-9: ./_-]{1,65}', r['source_id']):
                ref += ' · ' + r['source_id']
        rows.append([families.setdefault(family,len(families)),states.setdefault(state,len(states)),
                     bases.setdefault(basis,len(bases)),ref,r['place_id'],r['entries']])
    data=dict(families=list(families),states=list(states),bases=list(bases),rows=rows)
    text=json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c')
    return (ATLAS / 'scripts/inventory.html').read_text().replace('__INVENTORY__',text).encode()


def assemble():
    template = (ATLAS / 'scripts/public-map.html').read_text()
    records = json.dumps(payload(), ensure_ascii=False, separators=(',', ':')).replace('<', r'\u003c')
    meshes = {k: base64.b64encode(public_mesh(k)).decode('ascii') for k in sorted(MODELS)}
    template = template.replace('__MESHES__', json.dumps(meshes,separators=(',',':')))
    page = template.replace('__RECORDS__', records).replace('__MODEL_VIEWER__', (ATLAS / 'scripts/public-model.js').read_text()).encode()
    register = (ATLAS / 'public/candidate-register.html').read_bytes()
    files = {'index.html': page, 'reviewed-map.html': page, 'candidate-register.html': register, 'inventory.html': inventory_page()}
    for key in sorted(MODELS):
        name = f'register-models/{key}.png'
        files[name] = (ATLAS / 'public' / name).read_bytes()
    return files


def export(destination):
    files = assemble()
    if destination.is_symlink():
        raise ValueError("Public output must be a dedicated directory")
    destination.mkdir(parents=True, exist_ok=True)
    for path in destination.rglob('*'):
        name = path.relative_to(destination).as_posix()
        if path.is_symlink() or (name not in files and name != 'register-models'):
            raise ValueError(f'Use a separate public output directory. Unexpected path: {name}')
    for name, content in files.items():
        path = destination / name
        path.parent.mkdir(exist_ok=True)
        path.write_bytes(content)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--out', type=Path, default=os.environ.get('ATLAS_SITE_OUT', ATLAS / 'dist-public'))
    args = parser.parse_args()
    export(args.out)
