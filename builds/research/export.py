"""Export the public web data from a reviewed, local, offline BD snapshot.

Run with Python 3.10+. Only the client assets enumerated below leave the archive.
A changed snapshot needs another review before its digest is accepted here.
"""
import hashlib
import io
import json
from pathlib import Path
import re
import sys
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parent
SNAPSHOT = 'e4f17bcde9be1961faf7ed0c945476e5ee7d7ba4b32e8fafe044c1b0a391c743'
ENTRY = '原创BD研究台/'
EVIDENCE = (
    '第十六阶段/武器大师自走地震熊.html',
    '第十六阶段/结果/地震熊证据.json',
    '第十六阶段/结果/升华分支.json',
    '第十六阶段/结果/临时天赋核对.json',
    '第十六阶段/结果/作者拆测/正序.json',
    '第十六阶段/结果/作者拆测/同槽正序.json',
    '第十七阶段/结果/双解放与龙卷对照.json',
    '第十七阶段/结果/大狂风核验.json',
    '第十八阶段/结果/侍从试验.json',
    '第十八阶段/结果/十条候选.json',
    '第十九阶段/三套原型与九档指引.zip',
    '第二十阶段/结果/动作账.json',
    '第二十阶段/结果/场景对照.json',
    '第二十阶段/结果/地震熊负抗换孔.json',
    '第二十阶段/结果/增助与反转.json',
    '第二十一阶段/数据/单人和组队实测空表.csv',
    '第二十一阶段/数据/队伍及指纹.csv',
    '第二十一阶段/结果/压力明细.csv',
    '第二十二阶段/结果/拆测.json',
    '第二十二阶段/结果/装备联想.json',
    '第二十三阶段/证据/本期官方核对.json',
    '第二十四阶段/研究结论.md',
    '第二十四阶段/数据/灌注冻结.json',
    '第二十四阶段/结果/孔位试验.json',
    '第二十四阶段/结果/冰电试作.json',
    '第二十四阶段/结果/冰电成品.json',
    '第二十四阶段/结果/持续边界.json',
    '第二十五阶段/结果/公告逐项.json',
    '第二十五阶段/结果/热修对照.json',
    '第二十五阶段/结果/逐套选型.csv',
    '第二十五阶段/结果/配装与缺项.csv',
    '第二十五阶段/结果/核心机制.csv',
)


def check(ok, message):
    if not ok:
        raise ValueError(message)


def digest(data):
    return hashlib.sha256(data).hexdigest()


def encode(obj):
    return (json.dumps(obj, ensure_ascii=False, separators=(',', ':')) + '\n').encode()


def export(source):
    raw = source.read_bytes()
    check(digest(raw) == SNAPSHOT, '请先核对离线包的内容、来源及导出范围')
    out = {}
    with ZipFile(io.BytesIO(raw)) as archive:
        page = archive.read(ENTRY + '原创BD研究台.html').decode()
        data = json.loads(page.split('<script id="payload" type="application/json">', 1)[1].split('</script>', 1)[0])
        w = data['watch']
        profiles = {p['id'] for p in w['profiles']}
        check(len(profiles) == len(w['profiles']) == 36 and profiles == set(data['shelf']), 'BD 编号不一致')
        check(data['latestAudit']['scope'] == w['scope'] and w['stats']['game_runs'] == 0, '核对版本或实测状态')
        check(len(data['pool']['records']) == 21453, '联动记录不完整')
        out['data/pool.json'] = encode(data.pop('pool'))
        # 入口只需要档位名称和可用状态，原始内容随具体 BD 详情一起读取。
        pack = {}
        for key, rows in data['shelf'].items():
            check(re.fullmatch('[A-Za-z0-9_-]+', key), key)
            for row in rows:
                check(key == row['id'], key)
                for item in row['files']:
                    name = item['file']
                    check(re.fullmatch(r'[A-Za-z0-9_-]+\.(?:txt|build)', name), name)
                    content = archive.read(ENTRY + '配装/' + key + '/' + name)
                    check(content == item['raw'].encode() and digest(content) == item['hash'], name)
                    check(len(content) == item['bytes'] and name not in pack, name)
                    pack[name] = (key, content)
            if rows:
                out['data/builds/' + key + '.json'] = encode(rows)
            data['shelf'][key] = [
                {k: row[k] for k in ('uid', 'label', 'author', 'name')} |
                {'files': [f['file'] for f in row['files']]} for row in rows
            ]
        check(len(pack) == 178 and sum(k.endswith('.build') for k in pack) == 115, '配装数量变化')
        # 保留联动检索所需的完整别名。差异及原始证据由站内链接单独提供。
        data['kits'] = [{k: row[k] for k in ('id', 'gear')} for row in data['kits']]
        data['change'] = {'count': len(data['change']['changes'])}
        for unused in ('proof', 'topics'):
            w.pop(unused)
        for p in w['profiles']:
            p['current'].pop('options', None)
        data['sourceDigest'] = SNAPSHOT
        out['data/catalog.json'] = encode(data)
        for name in EVIDENCE:
            blob = archive.read(ENTRY + name)
            if name.endswith(('.html', '.md')):
                blob = blob.decode().replace('../原创BD研究台.html', '../../../index.html').replace(
                    '../知识库/README.md', '../../../index.html#season/sources').encode()
            if name.endswith('.html'):
                blob = blob.decode().replace(
                    '</html>', '<script src="../../../../assets/site-footer.js?v=20260805-icp"></script></html>'
                ).encode()
            if name.endswith('.csv'):
                blob = blob.replace(b'\r\n', b'\n')
            out['evidence/' + name] = blob

        hints = (
            '流放之路 2 · BD 研究台\n'
            '国际 PC 1.0.0c Hotfix 5 · 2026-12-22 研究快照\n'
            '用逐套选型表找编号，再看配装与缺项表。各档的来源、警告和限制以原表为准。\n'
            '.build 放入游戏文档目录 My Games/Path of Exile 2/BuildPlanner。\n'
            '.txt 是 Path of Building 2 的导入码。游戏指引不会自动穿装。\n'
            '历史参考、作者说法和离线计算均未经过本站游戏实测。\n'
            '佣兵冰喷使用单独的国服 1.0 开荒网页，未编造对应导入档。\n'
            'http://niou126.cn/builds/index.html\n'
        )
        buf = io.BytesIO()
        with ZipFile(buf, 'w') as z:
            def put(path, value):
                entry = ZipInfo('BD研究台/' + path, (2026, 12, 22, 11, 55, 0))
                entry.compress_type = ZIP_DEFLATED
                entry.external_attr = 0o100644 << 16
                z.writestr(entry, value)
            put('使用说明.txt', hints.encode())
            for path in EVIDENCE:
                if path.startswith('第二十五阶段/') and path.endswith('.csv'):
                    put(Path(path).name, archive.read(ENTRY + path))
            for name, (key, content) in sorted(pack.items()):
                put(key + '/' + name, content)
        out['downloads/loadouts.zip'] = buf.getvalue()
    return out


if __name__ == '__main__':
    if len(sys.argv) != 2:
        sys.exit('用法  python export.py <已核对的原创BD研究台离线包.zip>')
    assets = export(Path(sys.argv[1]))
    for path, blob in assets.items():
        file = ROOT / path
        file.parent.mkdir(parents=True, exist_ok=True)
        file.write_bytes(blob)
    print(f'已生成 {len(assets)} 个公开静态文件。')
