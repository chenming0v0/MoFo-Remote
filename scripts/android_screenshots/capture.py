# SPDX-License-Identifier: AGPL-3.0-only
"""在本地 Docker 中启动一次性 Android 模拟器并采集原生界面。"""
import argparse
from datetime import datetime
import os
from pathlib import Path
import subprocess
import uuid
from zipfile import BadZipFile, ZipFile

from gallery import write_gallery

HERE = Path(__file__).resolve().parent
IMAGE = 'ghcr.io/cirruslabs/android-sdk:36'
SYSTEM = Path('system-images/android-35/google_apis/x86_64')


def mount(source, target, writable=False):
    spec = f'type=bind,src={source},dst={target}'
    return ['--mount', spec if writable else spec + ',readonly']


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('apk', type=Path, help='含 x86_64 引擎的辰夕易达 APK')
    parser.add_argument('--source', default='', help='记录截图包来源，如界面和原生库的提交版本')
    parser.add_argument('--sdk', type=Path, default=os.getenv('ANDROID_HOME') or os.getenv('ANDROID_SDK_ROOT'))
    parser.add_argument('--out', type=Path, default=HERE.parents[1] / '.local' / 'android-screenshots')
    parser.add_argument('--orientation', choices=['portrait', 'landscape', 'both'], default='both')
    parser.add_argument('--shard', type=int, default=1, help='当前截图分片编号，从 1 开始')
    parser.add_argument('--shards', type=int, default=1, help='截图分片总数')
    parser.add_argument('--timeout', type=int, default=600, help='容器采集超时秒数')
    args = parser.parse_args()
    if not args.apk.is_file() or args.apk.suffix.lower() != '.apk':
        parser.error('请指定本地 APK 文件')
    if not 1 <= args.shard <= args.shards:
        parser.error('--shard 必须在 1 到 --shards 之间')
    if args.timeout <= 0:
        parser.error('--timeout 必须为正数')
    try:
        with ZipFile(args.apk) as apk:
            if 'lib/x86_64/liboreach_engine.so' not in apk.namelist():
                parser.error('请使用 x86_64 截图包。当前模拟器无法可靠运行仅含 ARM64 原生库的发布包。')
    except BadZipFile:
        parser.error('无法读取 APK，请检查文件是否完整')
    if not args.sdk or not (args.sdk / SYSTEM / 'system.img').is_file():
        parser.error(f'请用 --sdk 指定含 {SYSTEM.as_posix()} 的 Android SDK')
    batch = datetime.now().strftime('%Y%m%d-%H%M%S-') + uuid.uuid4().hex[:8]
    output = args.out.resolve() / batch
    output.mkdir(parents=True)
    if os.name != 'nt':
        output.chmod(0o777)
    print(f'截图目录 {output}', flush=True)
    name = 'oreach-shots-' + batch
    cmd = ['docker', 'run', '--rm', '--init', '--name', name, '--pull=never',
           '--network=none', '--device=/dev/kvm', '--shm-size=1g',
           '--cap-drop=ALL', '--security-opt=no-new-privileges',
           *mount((args.sdk / SYSTEM).resolve(), '/opt/android-sdk-linux/' + SYSTEM.as_posix()),
           *mount(args.apk.resolve(), '/input/app.apk'), *mount(HERE / 'device.py', '/input/device.py'),
           *mount(output, '/out', writable=True), IMAGE, 'python3', '-u', '/input/device.py',
           args.orientation, batch, args.apk.name, IMAGE, args.source,
           str(args.shard), str(args.shards)]
    try:
        result = subprocess.run(cmd, timeout=args.timeout, env={**os.environ, 'MSYS_NO_PATHCONV': '1'})
    except (KeyboardInterrupt, subprocess.TimeoutExpired):
        # 只清理本次创建的容器，不影响本机的其他模拟器或 adb 服务。
        subprocess.run(['docker', 'stop', '-t', '5', name], timeout=25, check=False)
        raise
    if result.returncode:
        raise SystemExit(f'采集失败，诊断目录 {output}')
    write_gallery(output)
    print(f'截图索引 {output / "index.html"}')


if __name__ == '__main__':
    main()
