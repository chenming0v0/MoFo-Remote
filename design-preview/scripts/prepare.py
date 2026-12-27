# SPDX-License-Identifier: AGPL-3.0-only
"""为预览站点下载中文字体。"""
from pathlib import Path
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[1]
FONT_URL = ('https://raw.githubusercontent.com/notofonts/noto-cjk/Sans2.004/'
            'Sans/OTF/SimplifiedChinese/NotoSansCJKsc-Regular.otf')


def main():
    target = ROOT / 'build/generated/preview-resources/fonts/NotoSansCJKsc-Regular.otf'
    if target.is_file() and target.stat().st_size:
        return
    with urlopen(FONT_URL, timeout=60) as response:
        content = response.read()
        expected_size = response.headers.get('Content-Length')
    assert content and (expected_size is None or int(expected_size) == len(content)), '中文字体下载不完整'
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes(content)
    print('固定版本中文字体已准备。')


if __name__ == '__main__':
    main()
