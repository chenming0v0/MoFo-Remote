# SPDX-License-Identifier: AGPL-3.0-only
"""为单次采集生成离线原图索引。"""
from html import escape
import json


STYLE = '''
* { box-sizing:border-box }
body { max-width:1240px; margin:auto; padding:32px 4%; font:15px/1.6 system-ui,sans-serif;
       color:#182336; background:#f2f5f9 }
header,article { background:white; border:1px solid #dfe5eb; border-radius:16px; padding:16px }
header { padding:24px; overflow-wrap:anywhere }
h1,h2,p { margin:0 0 8px } h1 { font-size:25px } h2 { margin-top:25px; font-size:19px }
a { color:#285db0; text-underline-offset:3px } small,p { color:#455671 }
section { display:grid; gap:12px; grid-template-columns:repeat(4,1fr) }
.landscape { grid-template-columns:repeat(2,1fr) }
article { min-width:0; padding:12px } img { display:block; width:100%; height:auto; margin-bottom:12px }
small { display:block; margin-top:4px; overflow-wrap:anywhere }
@media(max-width:840px) { section { grid-template-columns:repeat(2,1fr) } .landscape { grid-template-columns:1fr } }
@media(max-width:480px) { section { grid-template-columns:1fr } }
'''


def write_gallery(folder):
    report = json.loads((folder / 'manifest.json').read_bytes())
    pages = report['screens']
    if not report['complete'] or [p['file'] for p in report['planned']] != [p['file'] for p in pages]:
        raise ValueError('批次采集不完整，请查看 manifest.json')
    if any((folder / p['file']).stat().st_size != p['bytes'] for p in pages):
        raise ValueError('原图大小和截图记录不一致')
    title = '辰夕易达 · Android ' + escape(report['version'])
    html = [f'''<!doctype html><html lang="zh-CN"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><title>{title}</title><style>{STYLE}</style>
<header><h1>{title}</h1><p>Android 15 · {escape(report['apk_abi'])} · 未登录 · 应用默认主题 · {len(pages)} 张原图</p>
<p>{escape(report['apk'])}<br>{escape(report['source'])}</p>
<a href="manifest.json">查看采集清单</a>　点击图片可打开完整 PNG</header>''']
    for mode, label in [('portrait', '竖屏'), ('landscape', '横屏')]:
        group = [p for p in pages if p['orientation'] == mode]
        if not group:
            continue
        width, height = group[0]['size']
        html.append(f'<h2>{label}　{width} × {height}</h2><section class="{mode}">')
        for page in group:
            filename = escape(page['file'])
            state = '上滑后' if page['action'] == 'swipe' else '首屏'
            caption = escape(page['label']) + ' · ' + state
            html.append(f'<article><a href="{filename}"><img alt="{caption}" src="{filename}">{caption}</a>'
                        f'<small>{escape(page["marker"])}</small></article>')
        html.append('</section>')
    (folder / 'index.html').write_text('\n'.join(html) + '\n</html>\n', encoding='utf-8')
