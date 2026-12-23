"""Read-only check for data releases, on top of the frozen 1.0 baseline."""
import csv
from hashlib import sha256
import io
import json
import re
from pathlib import Path
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parent
BASE = '0dc88f213ea677fc1eb0addcde369d48c5732a4eb6915446e42ac64a1f517c98'


def check(ok, label):
    if not ok:
        raise ValueError(label)


def canonical(val):
    return (json.dumps(val, ensure_ascii=False, sort_keys=True, separators=(',', ':'), allow_nan=False) + '\n').encode()


def verify(root=ROOT):
    original = (root/'data/catalog.json').read_bytes()
    check(sha256(original).hexdigest() == BASE, 'frozen baseline changed')
    catalog = json.loads(original)
    path = root/'live'
    raw = (path/'manifest.json').read_bytes()
    m = json.loads(raw)
    check(raw == canonical(m) and m['schema'] == 1 and m['base'] == BASE, 'manifest')
    if not m['parent']:
        check(m['counts'] == {'profiles': 36, 'forms': 115, 'files': 178} and
              not any(m[k] for k in ('records', 'judgments', 'index', 'exports', 'objects')), 'empty release')
        return m['counts']
    check(re.fullmatch('[0-9a-f]{64}', m['parent']), 'parent')
    assets = {}
    for name, length in m['objects'].items():
        check(re.fullmatch(r'[0-9a-f]{64}\.(?:csv|json|zip)', name), name)
        f = path/'objects'/name
        check(f.resolve() == f and f.is_file(), 'not a regular file')
        blob = f.read_bytes()
        check(len(blob) == length and sha256(blob).hexdigest() == name[:64], name)
        assets[name] = blob
    seen = {m['index'], m['judgments'], *m['exports'].values()}
    index = json.loads(assets[m['index']])
    verdicts = json.loads(assets[m['judgments']])
    profiles = {p['id']:p for p in catalog['watch']['profiles']}
    check(set(index) == set(m['records']), 'revision map')
    base_keys = set(profiles)
    slots = {}
    for k, data in index.items():
        p = data['profile']
        check(re.fullmatch('[A-Za-z][A-Za-z0-9_-]{1,47}', k) and k == p['id'] and not k.startswith('me_')
              and k != 'ICE-CN' and p['group'] != '个人记录', k)
        check(data['scope'] == data['release']['scope'] and data['verdict'] == verdicts[k], k)
        check(all(data['scope'][key] == catalog['watch']['scope'][key] for key in ('tree','realm','league')), k)
        check(all(p['current'][key] == data['scope'][key] for key in ('realm','league','patch')), 'edition')
        if data['asset'] not in ('base',''):
            seen.add(data['asset'])
            slots[k] = json.loads(assets[data['asset']])
        elif data['asset'] == 'base':
            check(k in profiles, 'missing original record')
        else:
            slots[k] = []
        profiles[k] = p
    check(seen == set(assets), 'unreferenced objects')
    check(profiles.keys() == verdicts.keys(), 'verdict coverage')
    names, forms, listed, available, packed = set(), set(), set(), set(), set()
    with ZipFile(io.BytesIO(assets[m['exports']['loadouts']])) as bundle:
        check(bundle.testzip() is None, 'ZIP CRC')
        for k, p in profiles.items():
            c, v = p['current'], verdicts[k]
            public = p['group'] != '自研原型'
            check(v['research'] is (not public), 'wrong library')
            if public: listed.add(k)
            if 'review' in v:
                check(public and re.fullmatch(r'[0-9a-f]{40}', v['rulePob']) and v['review']['parts'] and
                      v['review']['links'] and v['sourceSeason'] == v['review']['display']['season'], 'mechanics review')
            check(v['status'] in ('能玩','待确认','不能玩') and v['reason'] and v['scene']
                  and v['sourceSeason'] == v.get('review',{}).get('display', c)['season'] and v['variant'] == c['selected'], k)
            path = root/'data/builds'/(k+'.json')
            prior = json.loads(path.read_bytes()) if k in base_keys and path.is_file() else []
            rows = slots.get(k, prior)
            check(rows[:len(prior)] == prior, 'lost an original loadout')
            choices = set()
            if k in index:
                data = index[k]
                rec = {key:item for key,item in data.items() if key not in ('asset','shelf')}
                rec['forms'] = rows
                check(sha256(canonical(rec)).hexdigest() == m['records'][k], 'record digest')
                check(data['shelf'] == [{key: r[key] for key in ('uid','label','author','name')} |
                      {'files': [f['file'] for f in r['files']]} for r in rows], 'index drift')
            for row in rows:
                u = row['uid']
                if not row['files']:
                    continue
                check(row['id'] == k and u not in forms and u not in choices, 'duplicate form')
                forms.add(u)
                choices.add(u)
                if public: available.add(u)
                if k in index:
                    advice = index[k]['detail'][u]['advice']
                    check(advice['id'] == k and advice['default'] == (u == c['selected']), 'advice or default')
                    check(set(index[k]['detail'][u]['mechanism']['needs']) <=
                          {a[1] for g in row['skills'] for a in g}, 'wrong mechanic')
                for spec in row['files']:
                    name = spec['file']
                    check(name not in names and re.fullmatch(r'[\w-]+\.(?:build|txt)', name), name)
                    names.add(name)
                    raw = spec['raw'].encode()
                    check(sha256(raw).hexdigest() == spec['hash'] and len(raw) == spec['bytes'], name)
                    if public:
                        packed.add(name)
                        check(bundle.read('BD研究台/配装/'+k+'/'+name) == raw, 'download differs from single file')
            check(len(choices) == c['branches'] and (c['selected'] in choices if choices else not c['selected']), k)
        check(len(bundle.infolist()) == len(packed)+4, 'unexpected ZIP contents')
        for title in ('逐套选型','配装与缺项','核心机制'):
            table = assets[m['exports'][title]]
            check(bundle.read('BD研究台/'+title+'.csv') == table, 'CSV mismatch')
            all_rows = list(csv.reader(io.StringIO(table.decode('utf-8-sig'))))
            head, body = all_rows[0], all_rows[1:]
            check(all(len(row) == len(head) for row in body), 'CSV column count')
            if title == '逐套选型':
                check(len(body) == len(listed) and {r[0] for r in body} == listed, 'all profiles')
                for row in body:
                    check(row[5] == verdicts[row[0]]['status'] and row[6] == verdicts[row[0]]['scene'], 'verdict CSV')
            elif title == '配装与缺项':
                check(all(r[1] in listed for r in body) and available == {r[4] for r in body if r[13]}, 'forms CSV')
            else:
                check(available <= {r[3] for r in body} <= available | listed, 'mechanisms CSV')
    check(m['counts'] == {'profiles':len(profiles), 'forms':len(forms), 'files':len(names)}, 'published totals')
    return m['counts']


if __name__ == '__main__':
    print(json.dumps(verify()))
