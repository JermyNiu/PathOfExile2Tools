"""Read-only consistency checks for the 1.0 public BD pages. No API or game login."""
from hashlib import sha256
from html.parser import HTMLParser
import json
from pathlib import Path
import re
from urllib.parse import unquote, urlsplit
from zipfile import ZipFile

HERE = Path(__file__).resolve().parent
GUIDES = HERE.parent
ROOT = GUIDES.parent


def require(value, message):
    if not value:
        raise ValueError(message)


def read(path):
    return json.loads(path.read_text(encoding='utf-8'))


class Links(HTMLParser):
    def __init__(self, source):
        super().__init__()
        self.source = source
        self.paths = set()

    def handle_starttag(self, tag, attrs):
        for attr, value in attrs:
            if attr not in ('href', 'src', 'data-src') or not value:
                continue
            link = urlsplit(value)
            if link.scheme or link.netloc or not link.path:
                continue
            path = unquote(link.path)
            file = (ROOT / path.lstrip('/') if path.startswith('/') else self.source.parent / path).resolve()
            require(file.is_relative_to(ROOT), path)
            if file.is_dir():
                file = file / 'index.html'
            require(file.is_file(), f'{self.source.name} -> {path}')
            self.paths.add(file)


def check_site():
    paths = set()
    pages = [ROOT / 'index.html', GUIDES / 'index.html', ROOT / 'games/index.html',
             ROOT / 'game/poe2-filter/index.html', *GUIDES.glob('mercenary-ice-crossbow*.html'),
             *HERE.glob('evidence/**/*.html')]
    for source in pages:
        probe = Links(source)
        probe.feed(source.read_text(encoding='utf-8'))
        paths.update(probe.paths)
    header = (ROOT / 'assets/site-header.js').read_text(encoding='utf-8')
    for link in re.findall("href: '([^']+)'", header):
        file = ROOT / link
        require((file / 'index.html' if file.is_dir() else file).is_file(), link)
    require(header.count("text: 'BD 库', href: 'builds/index.html'") == 1, 'BD navigation')
    campaign = (GUIDES / 'mercenary-ice-crossbow.html').read_text(encoding='utf-8')
    for anchor in [f'act-{i}' for i in range(1, 7)] + ['maps']:
        require(f"id: '{anchor}'" in campaign, anchor)
    endgame = (GUIDES / 'mercenary-ice-crossbow-endgame.html').read_text(encoding='utf-8')
    for level in (59, 80, 92):
        require(f'data-tree-level="{level}"' in endgame, f'level {level}')
    app = (HERE / 'app.js').read_text(encoding='utf-8')
    for link in re.findall(r"""['"](第[一二三四五六七八九十]+阶段/[^'"\n]+\.(?:json|html|csv|zip|md))['"]""", app):
        require((HERE / 'evidence' / link).is_file(), link)
    return len(paths)


def check_data():
    catalog = read(HERE / 'data/catalog.json')
    profiles = catalog['watch']['profiles']
    by_id = {p['id']: p for p in profiles}
    require(len(by_id) == len(profiles) == 36, 'research snapshot')
    require(catalog['watch']['scope'] == catalog['latestAudit']['scope'], 'version mismatch')
    require(catalog['watch']['stats']['game_runs'] == 0, 'update verification text')
    require(set(by_id) == set(catalog['shelf']), 'shelf IDs')
    require(len(read(HERE / 'data/pool.json')['records']) == 21453, 'mechanism rows')
    for source in catalog['public']:
        for ref in source['refs']:
            if not ref.startswith('https://'):
                require((HERE / 'evidence' / ref).is_file(), ref)
    forms = set()
    downloads = set()
    starters = set()
    with ZipFile(HERE / 'downloads/loadouts.zip') as bundle:
        require(bundle.testzip() is None, 'broken ZIP')
        for key, index in catalog['shelf'].items():
            if not index:
                continue
            rows = read(HERE / 'data/builds' / (key + '.json'))
            require([x['uid'] for x in rows] == [x['uid'] for x in index], key)
            for item, entry in zip(rows, index):
                uid = item['uid']
                require(item['id'] == key and item['label'] == entry['label'], uid)
                require([x['file'] for x in item['files']] == entry['files'], uid)
                if not item['files']:
                    continue
                if re.match(r'^(第一章|1[–—-]\d+ 级)', item['label']):
                    starters.add(key)
                require(uid not in forms and catalog['advice'][uid]['id'] == key, uid)
                case = catalog['mechanisms']['byVariant'][uid]
                require(case in catalog['mechanisms']['cases'], case)
                forms.add(uid)
                for file in item['files']:
                    name = file['file']
                    require(Path(name).name == name and name not in downloads, name)
                    payload = file['raw'].encode()
                    require(len(payload) == file['bytes'] and sha256(payload).hexdigest() == file['hash'], name)
                    require(bundle.read('BD研究台/' + key + '/' + name) == payload, name)
                    if name.endswith('.build'):
                        json.loads(payload)
                    downloads.add(name)
        require(len(bundle.infolist()) == len(downloads) + 4, 'unexpected files in ZIP')
    require((len(starters), len(forms), len(downloads)) == (8, 115, 178), 'snapshot counts')
    return len(forms), len(downloads), len(starters)


if __name__ == '__main__':
    from verify_live import verify
    forms, files, starters = check_data()
    print('Live publication', verify())
    print(f'PASS · frozen 36 research profiles + 1 CN guide · {starters + 1} starters · '
          f'{forms} forms · {files} downloads · {check_site()} local HTML targets')
