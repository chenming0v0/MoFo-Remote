# SPDX-License-Identifier: AGPL-3.0-only
"""复制 index.html 实际引用的资源，原始文件字节不变；默认只核对快照。"""
import argparse
import hashlib
import json
import re
from pathlib import Path
from html.parser import HTMLParser

ROOT = Path(__file__).resolve().parents[1]
REFERENCE = ROOT / 'reference'


class Dependencies(HTMLParser):
    def __init__(self):
        super().__init__()
        self.paths = ['index.html']

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'script' and attrs.get('src'):
            self.paths.append(attrs['src'])
        if tag == 'link' and attrs.get('rel') == 'stylesheet':
            self.paths.append(attrs['href'])


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def collect(source):
    parser = Dependencies()
    parser.feed((source / 'index.html').read_text(encoding='utf-8'))
    names = set(parser.paths)
    # 只抽取带引号的图片路径；不把注释中的素材制作来源视为浏览器依赖。
    for name in tuple(names):
        text = (source / name).read_text(encoding='utf-8')
        for image in re.findall(r'''["']([^"'\s]+\.(?:png|jpg|jpeg|webp))["']''', text):
            names.add(((Path(name).parent / image) if name.endswith('.css') else Path(image)).as_posix())
        if name.endswith('.css'):
            for image in re.findall(r'url\(([^()\s]+\.(?:png|jpg|webp))\)', text):
                names.add((Path(name).parent / image).as_posix())
    paths = {(source / name).resolve() for name in names}
    assert all(path.is_relative_to(source.resolve()) and path.is_file() for path in paths)
    return sorted(path.relative_to(source.resolve()).as_posix() for path in paths)


def copy_snapshot(source):
    source = source.resolve()
    names = collect(source)
    target = REFERENCE / 'prototype'
    for name in names:
        output = target / name
        output.parent.mkdir(parents=True, exist_ok=True)
        output.write_bytes((source / name).read_bytes())
    manifest = {'source': str(source), 'entry': 'index.html', 'files': {n: sha(source / n) for n in names},
                'policy': 'byte-identical HTML dependencies; entry adaptation is outside prototype/'}
    (REFERENCE / 'source-manifest.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + '\n', encoding='utf-8', newline='\n')
    entry = (source / 'index.html').read_text(encoding='utf-8')
    entry = entry.replace('<head>', '<head>\n  <base href="prototype/">\n  <link rel="stylesheet" href="../viewport.css">\n  <script src="../preferences.js"></script>')
    entry = entry.replace('</body>', '  <script src="../adapter.js"></script>\n</body>')
    (REFERENCE / 'index.html').write_text(entry, encoding='utf-8', newline='\n')


def verify_reference():
    manifest = json.loads((REFERENCE / 'source-manifest.json').read_text(encoding='utf-8'))
    target = REFERENCE / 'prototype'
    actual = {p.relative_to(target).as_posix(): sha(p) for p in target.rglob('*') if p.is_file()}
    assert actual == manifest['files'], '原型快照或来源 hash 不符'
    assert set(collect(target)) == set(actual), '原型依赖不完整或多复制了无关文件'
    print(f'原型快照依赖/hash通过：{len(actual)}份原始文件')
    return manifest


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--copy-from', type=Path)
    args = parser.parse_args()
    if args.copy_from:
        copy_snapshot(args.copy_from)
    verify_reference()
