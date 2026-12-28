# SPDX-License-Identifier: AGPL-3.0-only
"""合并并校验多个 Android 截图分片，生成完整离线索引。"""
import argparse
import json
from pathlib import Path
import shutil

from device import SIZES, plan
from gallery import write_gallery

METADATA = (
    'apk', 'apk_bytes', 'source', 'image', 'android_image', 'scenario', 'density',
    'package', 'version', 'apk_abi', 'abis', 'locale', 'system_night_mode', 'app_theme',
)


def read_batch(folder):
    manifest_path = folder / 'manifest.json'
    report = json.loads(manifest_path.read_text(encoding='utf-8'))
    planned = report.get('planned', [])
    screens = report.get('screens', [])
    if not report.get('complete') or [item['file'] for item in planned] != [item['file'] for item in screens]:
        raise ValueError(f'截图分片不完整：{folder}')
    for screen in screens:
        image = folder / screen['file']
        if not image.is_file() or image.stat().st_size != screen['bytes']:
            raise ValueError(f'截图文件和清单不一致：{image}')
    return report


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--out', type=Path, required=True, help='完整截图输出目录')
    parser.add_argument('--orientation', choices=['portrait', 'landscape', 'both'], default='both')
    parser.add_argument('batches', type=Path, nargs='+', help='包含 manifest.json 的分片目录')
    args = parser.parse_args()

    modes = list(SIZES) if args.orientation == 'both' else [args.orientation]
    expected = list(plan(modes))
    expected_by_name = {item['file']: item for item in expected}
    reports = [read_batch(folder) for folder in args.batches]
    base = reports[0]
    for report in reports[1:]:
        for field in METADATA:
            if report.get(field) != base.get(field):
                raise ValueError(f'分片元数据不一致：{field}')

    screens = {}
    sources = {}
    for folder, report in zip(args.batches, reports):
        for screen in report['screens']:
            filename = screen['file']
            if filename not in expected_by_name:
                raise ValueError(f'截图不在计划内：{filename}')
            if filename in screens:
                raise ValueError(f'截图重复：{filename}')
            screens[filename] = screen
            sources[filename] = folder / filename

    if set(screens) != set(expected_by_name):
        missing = sorted(set(expected_by_name) - set(screens))
        raise ValueError(f'缺少截图：{", ".join(missing)}')
    if args.out.exists() and any(args.out.iterdir()):
        raise ValueError(f'输出目录必须为空：{args.out}')
    args.out.mkdir(parents=True, exist_ok=True)

    ordered_screens = []
    for item in expected:
        filename = item['file']
        shutil.copyfile(sources[filename], args.out / filename)
        ordered_screens.append(screens[filename])

    merged = dict(base)
    merged.update(
        batch=base['batch'] + '-merged',
        planned=expected,
        screens=ordered_screens,
        complete=True,
        shards=len(args.batches),
    )
    merged.pop('shard', None)
    (args.out / 'manifest.json').write_text(
        json.dumps(merged, ensure_ascii=False, indent=2) + '\n', encoding='utf-8'
    )
    write_gallery(args.out)
    print(f'已合并 {len(ordered_screens)} 张截图到 {args.out}')


if __name__ == '__main__':
    main()
