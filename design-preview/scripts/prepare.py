# SPDX-License-Identifier: AGPL-3.0-only
"""CI 下载固定字体并验证 Wrapper；不运行构建。"""
import hashlib
from pathlib import Path
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[1]
FONT_URL = ('https://raw.githubusercontent.com/notofonts/noto-cjk/Sans2.004/'
            'Sans/OTF/SimplifiedChinese/NotoSansCJKsc-Regular.otf')
FONT_SHA = '2c76254f6fc379fddfce0a7e84fb5385bb135d3e399294f6eeb6680d0365b74b'
WRAPPER_SHA = '7a9ce74cff467ca1bf60a4fcd9f05185acceda4d0f382434d393e17864262c5d'
DIST_SHA = '84fbba45c7f4c64abc77460e1c00f541e9f960e3c7ed2538f1ede19eacd873ae'


def verify_wrapper():
    wrapper = ROOT / 'gradle/wrapper'
    assert hashlib.sha256((wrapper / 'gradle-wrapper.jar').read_bytes()).hexdigest() == WRAPPER_SHA
    properties = (wrapper / 'gradle-wrapper.properties').read_text()
    assert f'distributionSha256Sum={DIST_SHA}' in properties
    assert 'gradle-9.7.0-bin.zip' in properties
    print('Gradle 9.7.0 Wrapper 和分发校验值一致。')


def main():
    verify_wrapper()
    target = ROOT / 'build/generated/preview-resources/fonts/NotoSansCJKsc-Regular.otf'
    if target.is_file() and hashlib.sha256(target.read_bytes()).hexdigest() == FONT_SHA:
        return
    with urlopen(FONT_URL, timeout=60) as response:
        content = response.read()
    assert hashlib.sha256(content).hexdigest() == FONT_SHA, '中文字体 SHA-256 不匹配'
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes(content)
    print('固定版本中文字体已准备。')


if __name__ == '__main__':
    main()
